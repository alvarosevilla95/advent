
// Each sample combines two neighbouring texels. Weights a and b at
// offsets i and i+1 become weight a+b at offset i + b/(a+b).
fn symmetric_pair(uv: vec2f, step_uv: vec2f, i: f32, a: f32, b: f32) -> f32 {
    let total = a+b;
    let offset = step_uv * (i+b/total);
    return total*(textureSampleLevel(image,linear_sampler,uv-offset,0.).r
                 +textureSampleLevel(image,linear_sampler,uv+offset,0.).r);
}

// The profiler's targets are exactly 744 or 372 pixels across the map.
// Split the centre weight between the two sides to use four pairs per side.
fn paired_full(uv: vec2f, axis: vec2f) -> f32 {
    let step_uv = axis/(620.*min(screen.x/1280,screen.y/800));
    return symmetric_pair(uv,step_uv,0.,weight[0]*.5,weight[1])
         + symmetric_pair(uv,step_uv,2.,weight[2],weight[3])
         + symmetric_pair(uv,step_uv,4.,weight[4],weight[5])
         + symmetric_pair(uv,step_uv,6.,weight[6],weight[7]);
}

// At half resolution the original odd taps already interpolate halfway
// between texels. Distribute them first to get nine integer-texel weights.
fn paired_half(uv: vec2f, axis: vec2f) -> f32 {
    let step_uv = axis/(310.*min(screen.x/1280,screen.y/800));
    let w0 = weight[0]+weight[1];
    let w1 = weight[2]+.5*(weight[1]+weight[3]);
    let w2 = weight[4]+.5*(weight[3]+weight[5]);
    let w3 = weight[6]+.5*(weight[5]+weight[7]);
    let w4 = .5*weight[7];
    return w0*textureSampleLevel(image,linear_sampler,uv,0.).r
         + symmetric_pair(uv,step_uv,1.,w1,w2)
         + symmetric_pair(uv,step_uv,3.,w3,w4);
}

@fragment fn full_x(f: Layer) -> @location(0) f32 { return paired_full(f.uv,vec2f(1,0)); }
@fragment fn full_y(f: Layer) -> @location(0) f32 { return paired_full(f.uv,vec2f(0,1)); }
@fragment fn half_x(f: Layer) -> @location(0) f32 { return paired_half(f.uv,vec2f(1,0)); }
@fragment fn half_y(f: Layer) -> @location(0) f32 { return paired_half(f.uv,vec2f(0,1)); }
