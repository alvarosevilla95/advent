
// Route mask in map-local coordinates. The CPU supplies the contiguous
// range of path instances, so neither the grid nor the HUD can glow.
@vertex fn mask_vertex(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Pixel {
    let q = quads[i];
    let uv = tight_uv(q,vec2f(f32(v%2u),f32(v/2u)),0.5*screen.w);
    let pos = (q.rect.xy + uv*q.rect.zw - vec2f(48,80))/620.;
    return Pixel(vec4f(pos*vec2f(2,-2)+vec2f(-1,1),0,1),uv,i);
}

@fragment fn mask_coverage(f: Pixel) -> @location(0) vec4f {
    let q = quads[f.index];
    let p = (f.uv-0.5)*q.rect.zw;
    // Measure a straight stroke's overlap with a mask texel. The cap
    // keeps sub-texel strokes from getting brighter at texel centres.
    let texel = screen.w;
    let radius = q.color.x;
    let fraction = 0.5 + (radius-route_distance(p,q.rect.zw))/texel;
    let covered = clamp(fraction,0.,min(1.,2.*radius/texel));
    return vec4f(1,1,1,covered*q.color.a);
}

@group(0) @binding(2) var image: texture_2d<f32>;
@group(0) @binding(3) var linear_sampler: sampler;
struct Layer {
    @builtin(position) clip: vec4f,
    @location(0) uv: vec2f,
}
@vertex fn surface(@builtin(vertex_index) v: u32) -> Layer {
    let uv = vec2f(f32(v%2u),f32(v/2u));
    return Layer(vec4f(uv*vec2f(2,-2)+vec2f(-1,1),0,1),uv);
}
@vertex fn map_layer(@builtin(vertex_index) v: u32) -> Layer {
    let uv = vec2f(f32(v%2u),f32(v/2u));
    let scale = min(screen.x/1280,screen.y/800);
    let pos = (vec2f(48,80)+uv*620.-vec2f(640,400))*scale;
    return Layer(vec4f(pos/screen.xy*vec2f(2,-2),0,1),uv);
}

// exp(-i² / (2 * 2.4²)) normalized over [-7,7]. The UV step is one
// output pixel even on the smaller texture, where it spans half a texel.
fn gaussian(uv: vec2f, axis: vec2f) -> f32 {
    let weight = array<f32,8>(.166500017,.152656433,.117656951,.076229263,
                              .041517147,.019007935,.007315500,.002366763);
    let delta = axis/(620.*min(screen.x/1280,screen.y/800));
    var sum = weight[0]*textureSampleLevel(image,linear_sampler,uv,0.).r;
    for (var i=1u; i<=7u; i++) {
        let offset = f32(i)*delta;
        sum += weight[i]*(textureSampleLevel(image,linear_sampler,uv-offset,0.).r
                         +textureSampleLevel(image,linear_sampler,uv+offset,0.).r);
    }
    return sum;
}
@fragment fn horizontal(f: Layer) -> @location(0) f32 {
    return gaussian(f.uv,vec2f(1,0));
}
@fragment fn vertical(f: Layer) -> @location(0) f32 {
    return gaussian(f.uv,vec2f(0,1));
}
@fragment fn composite(f: Layer) -> @location(0) vec4f {
    let intensity = textureSampleLevel(image,linear_sampler,f.uv,0.).r;
    return vec4f(1,.37,.046,intensity*.92);
}
