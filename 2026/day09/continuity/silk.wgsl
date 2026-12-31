
// Silkscreen. Each byte stores one row of a five-by-seven letter.
// Letters are read in screen order, from the most significant byte.
const A = vec2u(0x0e111111u,0x1f111100u);
const C = vec2u(0x0f101010u,0x10100f00u);
const D = vec2u(0x1e111111u,0x11111e00u);
const E = vec2u(0x1f10101eu,0x10101f00u);
const I = vec2u(0x0e040404u,0x04040e00u);
const K = vec2u(0x11121418u,0x14121100u);
const L = vec2u(0x10101010u,0x10101f00u);
const N = vec2u(0x11191915u,0x13131100u);
const O = vec2u(0x0e111111u,0x11110e00u);
const P = vec2u(0x1e11111eu,0x10101000u);
const R = vec2u(0x1e11111eu,0x14121100u);
const S = vec2u(0x0f10100eu,0x01011e00u);
const T = vec2u(0x1f040404u,0x04040400u);
const U = vec2u(0x11111111u,0x11110e00u);
const X = vec2u(0x11110a04u,0x0a111100u);
const Y = vec2u(0x11110a04u,0x04040400u);
const GAP = vec2u(0u);
const TYPE = array(
    C,O,N,T,I,N,U,I,T,Y,       // 0
    O,P,E,N,                   // 10
    L,I,N,K,E,D,               // 14
    I,N,O,U,T,                 // 20
    C,L,I,C,K,GAP,T,O,GAP,R,O,T,A,T,E, // 25
    R,E,S,E,T,                 // 40
    E,S,C,                     // 45
    E,X,I,T,                   // 48
    N,E,X,T,                   // 52
    T,U,R,N,S,                 // 56
    P,A,R,                     // 61
    vec2u(0x0e111315u,0x19110e00u), vec2u(0x040c0404u,0x04040e00u), // 0, 1
    vec2u(0x0e110102u,0x04081f00u), vec2u(0x1e01010eu,0x01011e00u),
    vec2u(0x02060a12u,0x1f020200u), vec2u(0x1f10101eu,0x01011e00u),
    vec2u(0x0e10101eu,0x11110e00u), vec2u(0x1f010204u,0x08080800u),
    vec2u(0x0e11110eu,0x11110e00u), vec2u(0x0e11110fu,0x01010e00u),
);

fn text(p: vec2f, x: f32, y: f32, size: f32, first: u32, count: u32) -> f32 {
    let uv = (p - vec2f(x,y)) / size + vec2f(0.0,3.5);
    if (uv.x < 0.0 || uv.x >= 7.0*f32(count) || uv.y < 0.0 || uv.y >= 7.0) { return 0.0; }
    let row = u32(uv.y);
    let col = u32(uv.x) % 7u;
    let pair = TYPE[first + u32(uv.x) / 7u];
    let word = select(pair.x, pair.y, row >= 4u);
    let shift = (3u - row%4u) * 8u + (4u - min(col,4u));
    return select(0.0, f32((word >> shift) & 1u), col < 5u);
}

fn number(p: vec2f, x: f32, value: f32) -> f32 {
    let n = u32(min(value, 999.0));
    let hundreds = text(p,x-14.0,-276.0,2.0,64u+n/100u,1u);
    return select(0.0,hundreds,n>=100u)
        + text(p,x,-276.0,2.0,64u+(n/10u)%10u,1u)
        + text(p,x+14.0,-276.0,2.0,64u+n%10u,1u);
}

fn lettering(p: vec2f, live: f32) -> vec3f {
    let tint = mix(GOLD, MINT, live);
    let gray = vec3f(0.60,0.71,0.70);
    let logo = p - vec2f(-414,-276);
    let arc = abs(length(logo)-15.0);
    let clip = min(logo.x, 9.0-abs(logo.y));
    var ink = tint * mask(max(arc-3.3,clip));
    ink += tint * mask(length(logo)-4.2);
    ink += PAPER * text(p,-375.0,-276.0,3.7,0u,10u);
    let led = length(p-vec2f(310.0,-276.0));
    ink += tint * (mask(led-5.2) + 0.4*exp(-0.12*led));
    ink += tint * mix(text(p,332.0,-276.0,2.3,10u,4u),text(p,332.0,-276.0,2.3,14u,6u),live);
    let solo = frame.pitch == 0.0;
    if (!solo) {
        ink += gray * (text(p,-98.0,-276.0,2.0,56u,5u) + text(p,67.0,-276.0,2.0,61u,3u));
        ink += PAPER * number(p,0.0,frame.moves) + tint * number(p,126.0,frame.par);
        ink += 0.63*gray*mask(abs(box(p-vec2f(31,276),vec2f(15,15),5.0))-0.85);
        ink += PAPER * text(p,26.0,276.0,2.0,52u,1u);
        ink += gray * text(p,61.0,276.0,2.0,52u,4u);
    }
    let socket = select(vec2f(412,140),vec2f(334,0),solo);
    ink += select(MINT,tint,solo) * text(p+socket,-12.0,-51.0,2.0,20u,2u);
    ink += mix(gray,MINT,live) * text(p-socket,-19.0,-51.0,2.0,22u,3u);

    let mouse = p-vec2f(-420.0,276.0);
    ink += tint * (mask(abs(box(mouse,vec2f(9,14),9.0))-1.1) +
                   mask(segment(mouse,vec2f(0,-7),vec2f(0,-2))-1.5));
    ink += PAPER * text(p,-391.0,276.0,2.1,25u,15u);
    let key = min(abs(box(p-vec2f(166,276),vec2f(15,15),5.0)),
                  abs(box(p-vec2f(329,276),vec2f(28,15),5.0)));
    ink += 0.63*gray*mask(key-0.85);
    ink += PAPER * (text(p,161.0,276.0,2.0,40u,1u) + text(p,310.0,276.0,2.0,45u,3u));
    ink += gray * (text(p,196.0,276.0,2.0,40u,5u) + text(p,372.0,276.0,2.0,48u,4u));
    return ink;
}
