struct Quad { rect: vec4f, color: vec4f, mask: vec4f }
@group(0) @binding(0) var<uniform> screen: vec4f;
@group(0) @binding(1) var<storage,read> quads: array<Quad>;
struct Pixel {
    @builtin(position) clip: vec4f,
    @location(0) uv: vec2f,
    @location(1) @interpolate(flat) index: u32,
}
fn project_quad(uv: vec2f, i: u32) -> Pixel {
    let scale = min(screen.x/1280,screen.y/800);
    let rect = quads[i].rect;
    let pos = (rect.xy+uv*rect.zw-vec2f(640,400))*scale;
    return Pixel(vec4f(pos/screen.xy*vec2f(2,-2),0,1),uv,i);
}
@vertex fn vertex(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Pixel {
    return project_quad(vec2f(f32(v%2u),f32(v/2u)),i);
}
// Crop the rasterized rectangle while preserving the original
// distance field. The antialiased core reaches zero at radius + 0.45.
fn tight_uv(q: Quad, uv: vec2f, fringe: f32) -> vec2f {
    let inset = (7.0 - (q.color.x + fringe)) / q.rect.zw;
    return mix(inset, vec2f(1)-inset, uv);
}
@vertex fn tight(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Pixel {
    let uv = vec2f(f32(v%2u),f32(v/2u));
    let q = quads[i];
    if u32(q.mask.z)==4u {
        return project_quad(tight_uv(q,uv,0.5),i);
    }
    return project_quad(uv,i);
}
fn hash(p: vec2f) -> f32 {
    let a = fract(vec3f(p.xyx)*vec3f(.1031,.103,.0973));
    let b = a + dot(a,a.yzx+33.33);
    return fract((b.x+b.y)*b.z);
}
fn route_distance(p: vec2f, size: vec2f) -> f32 {
    return length(max(abs(p)-(size*.5-7.),vec2f(0)));
}
fn coverage(radius: f32, dist: f32) -> f32 {
    return 1.-smoothstep(radius-.45,radius+.45,dist);
}
fn shade(f: Pixel, halo: bool) -> vec4f {
    let q = quads[f.index];
    let kind = u32(q.mask.z);
    let uv = f.uv;
    let xy = uv*q.rect.zw;
    if (kind>=2u && kind<=4u) || kind==6u {
        let pos = q.rect.xy + xy;
        if any(pos<vec2f(48,80)) || any(pos>=vec2f(668,700)) { discard; }
    }
    let p = (uv-0.5)*q.rect.zw;
    let d = length(p);
    let edge = min(xy, q.rect.zw-xy);
    let side = min(edge.x,edge.y);
    if kind==7u {
        let grain = hash(floor(xy*1.6));
        let wear = smoothstep(.05,1.9,side+grain*1.35);
        return vec4f(1.,.21,.31,wear*(.88+.12*grain));
    }
    if kind==8u { return vec4f(press(xy,q.color.x,q.color.y),1.); }
    if kind==1u {
        let ink = hash(floor(xy));
        let rim = exp(-length(p+vec2f(495,294))*.005);
        let col = vec3f(.033+.009*ink)+vec3f(.105,.014,.02)*rim*ink;
        return vec4f(col,q.color.a);
    }
    if kind==2u {
        let seed = hash(vec2f(q.color.x,17));
        let hatch = smoothstep(.42,.5,abs(fract((xy.x+xy.y)/6.)-.5));
        var col = vec3f(.058+.065*seed+.024*hatch);
        col += .19*(1.-smoothstep(.1,.78,side));
        col += .21*(1.-smoothstep(.35,1.25,length(edge-vec2f(2.5))));
        // Bits 4*a+b describe reachable door pairs N,E,S,W.
        let mask = u32(q.color.y);
        var lane = 2.;
        if (mask & 2u)!=0u  { lane=min(lane,abs(length(uv-vec2f(1,0))-.5)); }
        if (mask & 4u)!=0u  { lane=min(lane,abs(uv.x-.5)); }
        if (mask & 8u)!=0u  { lane=min(lane,abs(length(uv)-.5)); }
        if (mask & 64u)!=0u { lane=min(lane,abs(length(uv-vec2f(1,1))-.5)); }
        if (mask & 128u)!=0u { lane=min(lane,abs(uv.y-.5)); }
        if (mask & 2048u)!=0u { lane=min(lane,abs(length(uv-vec2f(0,1))-.5)); }
        col += vec3f(.245,.235,.23)*(1.-smoothstep(.017,.042,lane));
        col += vec3f(.04)*(1.-smoothstep(0.,.12,lane));
        return vec4f(col,q.color.a);
    }
    if kind==3u {
        if q.color.x<.5 {return vec4f(.05,.05,.05,q.color.a);}
        var col = mix(vec3f(.16,.15,.15),vec3f(.31,.30,.29),1.-uv.y);
        col += .13*(1.-smoothstep(.3,2.0,xy.y));
        col *= .65+.35*smoothstep(0.,1.2,side);
        col += .14*(1.-smoothstep(.2,1.35,length(edge-vec2f(4.))));
        return vec4f(col,q.color.a);
    }
    if kind==4u {
        let dist = route_distance(p,q.rect.zw);
        let core = coverage(q.color.x,dist);
        let ink = mix(vec3f(1,.06,.18),vec3f(1,.218,.315),core);
        if !halo { return vec4f(ink,core*q.color.a); }
        let glow = exp(-max(0.,dist-q.color.x)*.58);
        return vec4f(ink,(core+.4*glow*(1.-core))*q.color.a);
    }
    if kind==5u || kind==6u {
        let pulse = 10.5+1.5*sin(3.*screen.z);
        let star = (1.-smoothstep(0.,1.,min(abs(p.x),abs(p.y))))*(1.-smoothstep(4.,20.,d));
        let ring = 1.-smoothstep(.14,1.,abs(d-pulse));
        let core = 1.-smoothstep(3.,5.,d);
        return vec4f(mix(vec3f(1.,.09,.22),vec3f(1.,1.,.86),max(core,max(ring,star))),
            min(1.,ring+star+core+exp(-d*.15)));
    }
    if q.mask.x+q.mask.y>0 {
        let cell = min(vec2u(clamp(uv,vec2f(0),vec2f(1))*vec2f(5,7)),vec2u(4,6));
        let bits = u32(q.mask[cell.y/4u]);
        if ((bits >> ((cell.y%4u)*5u+4u-cell.x)) & 1u) == 0u { discard; }
    }
    return q.color;
}

@fragment fn paint(f: Pixel) -> @location(0) vec4f { return shade(f,true); }
@fragment fn core_only(f: Pixel) -> @location(0) vec4f { return shade(f,false); }
