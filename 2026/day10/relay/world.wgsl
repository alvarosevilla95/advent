struct Camera {
    screen: vec4f, // width, height, time, aspect
    focus: vec4f,  // target xyz, camera distance
    orbit: vec4f,  // yaw, pitch, shadow radius, focal length
}
struct Piece {
    origin: vec4f,
    size: vec4f,
    paint: vec4f,
    profile: vec4f,
}
@group(0) @binding(0) var<uniform> cam: Camera;
@group(0) @binding(1) var<storage,read> pieces: array<Piece>;
@group(0) @binding(2) var shade: texture_depth_2d;
@group(0) @binding(3) var comparison: sampler_comparison;

// A bevelled box, cut across its four corners. Each of the eight sides
// has a wall quad, a sloping rim quad and one triangle of the lid.
fn point(p: Piece, id: u32) -> vec3f {
    let f = id % 15u;
    let k = p.size.w;
    let corners = array<vec2f,8>(vec2f(-1+k,-1),vec2f(1-k,-1),vec2f(1,-1+k),
        vec2f(1,1-k),vec2f(1-k,1),vec2f(-1+k,1),vec2f(-1,1-k),vec2f(-1,-1+k));
    let offset = array<u32,15>(0,1,0,0,1,1, 0,1,0,0,1,1, 0,1,0);
    let ring = array<u32,15>(0,0,1,1,0,1, 1,1,2,2,1,2, 2,2,3);
    let level = ring[f];
    let bevel = p.profile.x;
    let heights = vec4f(0,p.size.y-bevel,p.size.y,p.size.y);
    var extent = p.size.xz;
    if level > 0u { extent *= p.profile.y; }
    if level > 1u { extent -= vec2f(bevel); }
    if level == 3u { extent = vec2f(0); }
    let local = corners[(id/15u+offset[f])%8u] * extent;
    let c = cos(p.origin.w);
    let s = sin(p.origin.w);
    return p.origin.xyz + vec3f(c*local.x+s*local.y,heights[level],c*local.y-s*local.x);
}

fn sunlight(world: vec3f) -> vec4f {
    // Orthographic sunlight. Shear XZ by height so a shadow lands
    // east and slightly south of its caster.
    let uv = world.xz - cam.focus.xz + vec2f(0.68,0.43)*world.y;
    return vec4f(uv.x / cam.orbit.z, -uv.y / cam.orbit.z, 0.5-world.y*0.1, 1);
}
@vertex fn shadow_vertex(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> @builtin(position) vec4f {
    return sunlight(point(pieces[i],v));
}

struct Surface {
    @builtin(position) clip: vec4f,
    @location(0) world: vec3f,
    @location(1) eye: vec3f,
    @location(2) @interpolate(flat) piece: u32,
}
struct Projection { clip: vec4f, eye: vec3f }
fn project(world: vec3f) -> Projection {
    let yaw = cam.orbit.x;
    let pitch = cam.orbit.y;
    let right = vec3f(cos(yaw),0,-sin(yaw));
    let back = vec3f(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch));
    let up = cross(back,right);
    let eye = cam.focus.xyz + cam.focus.w*back;
    let delta = world-eye;
    let z = -dot(delta,back);
    let xy = cam.orbit.w * vec2f(dot(delta,right)/cam.screen.w,dot(delta,up));
    // WebGPU clip depth is [0,w]. Infinite far plane and near = 0.1.
    return Projection(vec4f(xy,z-0.1,z),eye);
}

@vertex fn vertex(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Surface {
    let world = point(pieces[i],v);
    let camera = project(world);
    return Surface(camera.clip,world,camera.eye,i);
}

fn hash(p: vec2f) -> f32 {
    let a = fract(vec3f(p.xyx)*vec3f(0.1031,0.1030,0.0973));
    let b = a+dot(a,a.yzx+33.33);
    return fract((b.x+b.y)*b.z);
}
@fragment fn fragment(f: Surface) -> @location(0) vec4f {
    let p = pieces[f.piece];
    let view = normalize(f.eye-f.world);
    let raw = normalize(cross(dpdx(f.world),dpdy(f.world)));
    let n = select(raw,-raw,dot(raw,view)<0);
    let light = normalize(vec3f(-0.68,1,-0.43));
    let sun = sunlight(f.world+n*0.009);
    let uv = 0.5+sun.xy*vec2f(0.5,-0.5);
    var lit = 0.0;
    for (var i=0; i<4; i++) {
        let shift = vec2f(f32(i%2)-0.5,f32(i/2)-0.5)/2048.0;
        lit += 0.25*textureSampleCompareLevel(shade,comparison,uv+shift,sun.z-0.001);
    }
    if any(abs(sun.xy) > vec2f(1)) { lit = 1.0; }
    let direct = max(dot(n,light),0.0)*lit;
    let rim = pow(1.0-clamp(dot(n,view),0.0,1.0),3.0);
    let spec = pow(max(dot(n,normalize(view+light)),0.0),32.0);
    let ambient = vec3f(0.39,0.54,0.77)+n.y*0.2+n.x*0.06;
    var color = p.paint.rgb*(ambient+vec3f(0.62,0.48,0.32)*direct);
    color += vec3f(0.25,0.6,0.86)*rim*0.45+spec*0.26*lit;
    if p.profile.z == 1 {
        let band = sin(17*f.world.y+f.world.x+sin(f.world.z));
        color += vec3f(0.04,0.19,0.22)*(band*0.18+smoothstep(-0.6,0.3,f.world.y));
        color *= smoothstep(-2.35,0.24,f.world.y);
    }
    if p.profile.z == 2 {
        let edge = max(abs(f.world.x-p.origin.x),abs(f.world.z-p.origin.z));
        color += vec3f(0.03,0.23,0.28)*(1.0-smoothstep(0.34,0.5,edge));
        color += 0.045*sin(f.world.x*8+f.world.z*3.2);
    }
    color = mix(color,p.paint.rgb,p.paint.w);
    let haze = smoothstep(0.22,1.12,(distance(f.eye,f.world)-cam.focus.w)/cam.focus.w);
    return vec4f(mix(color,vec3f(0.13,0.29,0.5),0.86*haze),1);
}

@vertex fn sky_vertex(@builtin(vertex_index) id: u32) -> @builtin(position) vec4f {
    return vec4f(vec2f(f32((id<<1u)&2u),f32(id&2u))*2.0-1.0,1,1);
}
@fragment fn sky(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    let uv = pixel.xy/cam.screen.xy;
    let t = cam.screen.z;
    let x = uv.x+0.14*cam.orbit.x;
    let wave = 0.20+0.055*sin(x*8+t*0.26)+0.037*sin(x*16-t*0.15);
    let ribbon = exp(-abs(uv.y-wave)*10)*(0.75+0.25*sin(90*x+2*sin(x*115+t)));
    let tint = mix(vec3f(0.2,0.16,0.46),vec3f(0.03,0.56,0.58),0.5+0.5*sin(5*x+t*0.25));
    var rgb = vec3f(0.025,0.056,0.147)+tint*ribbon*0.63;
    rgb += vec3f(0.07,0.18,0.28)*exp(-length(uv-0.5)*3.0);
    let stars = pixel.xy/34;
    let rnd = hash(floor(stars));
    rgb += (1.0-smoothstep(0.0,0.045,length(fract(stars)-vec2f(rnd,fract(rnd*99)))))*rnd*rnd;
    return vec4f(rgb,1);
}
