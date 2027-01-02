
struct Quad {
    rect: vec4f,
    color: vec4f,
    mask: vec4f,
}
@group(0) @binding(4) var<storage,read> quads: array<Quad>;
struct Label {
    @builtin(position) clip: vec4f,
    @location(0) uv: vec2f,
    @location(1) @interpolate(flat) index: u32,
}
@vertex fn hud_vertex(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Label {
    let uv = vec2f(f32(v%2u),f32(v/2u));
    let scale = min(cam.screen.x/1280,cam.screen.y/800);
    let rect = quads[i].rect;
    if quads[i].mask.z > 0 {
        let at = project(vec3f(rect.x,0.55,rect.y)).clip;
        let offset = (uv-0.5)*rect.zw*scale*2.0/cam.screen.xy;
        return Label(vec4f(at.xy+at.w*offset,0,at.w),uv,i);
    }
    let pos = mix(round(rect.xy*scale), round((rect.xy+rect.zw)*scale), uv);
    return Label(vec4f(pos/cam.screen.xy*vec2f(2,-2)+vec2f(-1,1),0,1),uv,i);
}
@fragment fn hud(f: Label) -> @location(0) vec4f {
    let q = quads[f.index];
    if q.mask.z > 0 {
        let d = abs(f.uv*2-1);
        let r = length(d);
        let white = vec3f(.933,.918,.894);
        var ink = mix(q.color.rgb, vec3f(.035), smoothstep(.50,.59,r));
        if q.mask.w > 0 {
            let cross = max(max(d.x,d.y)-.52,min(d.x,d.y)-.15);
            ink = mix(white,vec3f(.035),smoothstep(-.04,.04,cross));
        }
        return vec4f(mix(ink,white,smoothstep(.75,.83,r)),1-smoothstep(.9,1.,r));
    }
    if q.mask.x+q.mask.y > 0 {
        let p = min(vec2u(clamp(f.uv,vec2f(0),vec2f(1))*vec2f(5,7)),vec2u(4,6));
        let bits = u32(q.mask[p.y/4u]);
        if ((bits >> ((p.y%4u)*5u+4u-p.x)) & 1u) == 0u { discard; }
    }
    return q.color;
}
