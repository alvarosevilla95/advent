// Continuity • The whole panel is drawn in a single pass, in 960 × 640 design units.
struct Frame {
    screen: vec2f,
    seconds: f32,
    age: f32,
    connected: f32,
    lit: f32,
    selected: f32,
    pitch: f32, // Zero selects the single-switch panel.
    moves: f32,
    par: f32,
}
@group(0) @binding(0) var<uniform> frame: Frame;

// Four floats per instance. Only the tile that was turned needs a write.
struct Tile {
    start: f32,
    targetTurns: f32,
    startedAt: f32,
    straight: f32,
}
@group(0) @binding(1) var<storage, read> tiles: array<Tile>;

struct Varyings {
    @builtin(position) position: vec4f,
    @location(0) local: vec2f,
    @location(1) rotated: vec2f,
    @location(2) @interpolate(flat) info: vec4f,
}

@vertex fn vertex_main(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
    let corner = vec2f(f32((i << 1u) & 2u), f32(i & 2u));
    return vec4f(2.0 * corner - 1.0, 0.0, 1.0);
}

const GOLD = vec3f(1.0, 0.63, 0.29);
const MINT = vec3f(0.30, 1.0, 0.78);
const PAPER = vec3f(0.90, 0.97, 0.92);
const INK = vec3f(0.016, 0.046, 0.062);
const HALF_PI = 1.570796327;

fn mask(d: f32) -> f32 {
    let aa = max(0.34, 0.56 * fwidth(d));
    return 1.0 - smoothstep(-aa, aa, d);
}
fn box(p: vec2f, b: vec2f, r: f32) -> f32 {
    let q = abs(p) - b + r;
    return length(max(q, vec2f(0.0))) + min(max(q.x, q.y), 0.0) - r;
}
fn segment(p: vec2f, a: vec2f, b: vec2f) -> f32 {
    let arm = b - a;
    return length(p - a - arm * clamp(dot(p-a, arm)/dot(arm, arm), 0.0, 1.0));
}
fn turn(p: vec2f, a: f32) -> vec2f {
    return vec2f(p.x*cos(a)-p.y*sin(a), p.x*sin(a)+p.y*cos(a));
}
fn grain(p: vec2f) -> f32 {
    let q = fract(vec3f(p.xyx) * 0.1031);
    let v = q + dot(q, q.yzx + 33.33);
    return fract((v.x + v.y) * v.z) - 0.5;
}
fn pulse(d: f32) -> f32 {
    let t = fract(d / 600.0 - frame.seconds * 0.5);
    return exp(-abs(t - 0.5) * 24.0);
}
fn conductor(base: vec3f, d: f32, radius: f32, power: f32, wave: f32) -> vec3f {
    let beam = mix(GOLD, MINT, power);
    var c = mix(base, INK, mask(d - radius - 4.0));
    c += beam * (0.13 + 0.26 * power + 0.4 * wave) * exp(-0.058 * d);
    let edge = mask(d - radius);
    c = mix(c, beam * 0.55, edge);
    c = mix(c, beam * (0.89 + 0.11 * cos(0.5*d)), mask(d - radius + 1.8));
    return c + (vec3f(0.13) + 0.7 * wave) * mask(d - 0.32 * radius);
}

fn terminal(base: vec3f, p: vec2f, power: f32, lit: f32) -> vec3f {
    let d = length(p);
    let tint = mix(GOLD, MINT, power);
    var c = mix(base, INK, mask(d - 33.0));
    c = mix(c, tint * (0.55 + 0.45 * lit), mask(d - 29.0));
    c = mix(c, INK, mask(d - 26.0));
    c = mix(c, tint * 0.38, mask(d - 20.0));
    c = mix(c, INK, mask(d - 16.0));
    c += lit * tint * 0.65 * exp(-d/21.0);
    return mix(c, mix(tint*0.22, tint + vec3f(0.22), lit), mask(d - 10.0));
}

// The quiet, unpowered lanes and plated through holes on the carrier board.
fn substrate(p: vec2f) -> vec3f {
    let q = abs(p);
    let dotGrid = length(fract(p/20.0 + 0.5) - 0.5) * 20.0;
    var c = vec3f(0.031,0.091,0.101) + vec3f(0.035,0.107,0.082) * exp(-length(p)*0.0043);
    c += vec3f(0.10,0.17,0.15) * mask(dotGrid-0.95);
    let lane = floor((q.y-58.0)/13.0);
    let end = vec2f(278.0 + lane*9.0, 64.0 + lane*13.0);
    let pad = length(q-end);
    let wire = segment(q,end,end+vec2f(225.0,0.0));
    let lower = step(0.0,p.y) * step(0.0,p.x);
    let show = step(0.0,lane)*step(lane,10.0)*(1.0-lower);
    c += vec3f(0.046,0.104,0.088) * show * (mask(wire-1.15)+mask(pad-3.7));
    c = mix(c, INK, show * mask(pad-1.7));
    let edge = min(segment(q,vec2f(195,72),vec2f(195,123)),segment(q,vec2f(195,123),vec2f(284,212)));
    let track = abs(fract(edge/12.0+0.5)-0.5)*12.0;
    c += vec3f(0.032,0.077,0.068)*mask(track-1.2)*mask(edge-49.0)*step(53.0,q.y)*(1.0-lower);
    return c;
}

// The same four corners are reused for each instance in a triangle strip.
@vertex fn tile_vertex(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Varyings {
    let corner = 2.0 * vec2f(f32(v & 1u), f32(v >> 1u)) - 1.0;
    let solo = frame.pitch == 0.0;
    let cell = vec2f(f32(i % 5u), f32(i / 5u));
    let centre = (cell - vec2f(2.0, 1.0)) * frame.pitch;
    let halfSize = select(0.5 * frame.pitch, 150.0, solo);
    let scale = min(frame.screen.x / 960.0, frame.screen.y / 640.0);
    let xy = (centre + corner * halfSize) * scale;
    let tile = tiles[i];
    let t = smoothstep(0.0, 0.22, frame.seconds - tile.startedAt);
    let turns = mix(tile.start, tile.targetTurns, t);
    let local = corner * 150.0;
    let live = f32((u32(frame.lit) >> i) & 1u);
    let focus = select(0.0, 1.0, !solo && u32(frame.selected) == i);
    var out: Varyings;
    out.position = vec4f(xy * vec2f(2.0, -2.0) / frame.screen, 0.0, 1.0);
    out.local = local;
    // Rotation is affine in local, so interpolation reconstructs it exactly.
    out.rotated = turn(local, -turns * HALF_PI) * vec2f(1.0, -1.0);
    out.info = vec4f(live, tile.straight, focus, t);
    return out;
}

@fragment fn tile_fragment(in: Varyings) -> @location(0) vec4f {
    let p = in.local;
    let q = in.rotated;
    let live = in.info.x;
    let straight = in.info.y;
    let focus = in.info.z;
    let solo = frame.pitch == 0.0;
    let base = vec3f(0.026,0.079,0.089);
    let r = length(p);
    let housing = box(p,vec2f(143.0),23.0);
    var c = base * (1.0 - 0.64*mask(box(p-vec2f(0,6),vec2f(148.0),28.0)));
    c = mix(c, mix(vec3f(0.26,0.37,0.36), PAPER, focus), mask(housing));
    c = mix(c, vec3f(0.072,0.145,0.155), mask(housing+1.4+3.0*focus));
    c = mix(c, INK, mask(r-132.0));
    let tick = abs(sin(32.0 * atan2(p.y,p.x))) * 4.0;
    c += vec3f(0.19,0.25,0.24) * mask(tick-0.8)*mask(abs(r-126.0)-3.5);
    let screw = abs(p)-vec2f(122.0);
    c = mix(c, INK, mask(length(screw)-8.5));
    c = mix(c, vec3f(0.35,0.45,0.43) - screw.y*0.028, mask(length(screw)-6.4));
    c = mix(c, INK, mask(segment(screw,vec2f(-3,-3),vec2f(3,3))-1.1));
    let rim = mix(vec3f(0.37,0.50,0.49),MINT,live);
    c = mix(c, rim * (0.9-p.y*0.002), mask(r-117.0));
    let disk = vec3f(0.065,0.147,0.154) + (0.48 - p.y/240.0)*vec3f(0.062,0.085,0.091);
    c = mix(c, disk + 0.009*cos(2.8*r), mask(r-114.0));
    c += vec3f(0.072) * mask(abs(r-102.0)-0.65);
    let bend = abs(length(min(q-vec2f(58.0),vec2f(0.0))) - 58.0);
    let dist = mix(bend,abs(q.x),straight);
    let rail = conductor(c,dist,14.0,live,pulse(p.x+p.y)*live);
    if (!solo) {
        let extension = conductor(c,dist,8.0,live,0.0);
        c = mix(c, extension, smoothstep(0.88,1.0,in.info.w));
    }
    c = mix(c,rail,mask(r-117.0));
    let endPad = mix(vec2f(94,0),vec2f(0,-94),straight);
    let tip = min(length(q-vec2f(0,94)),length(q-endPad));
    c = mix(c, mix(GOLD,MINT,live),mask(tip-18.0));
    c = mix(c, INK,mask(tip-10.0));
    c = mix(c, mix(GOLD,MINT,live)*0.7,mask(tip-6.0));
    if (solo) {
        let inputD = segment(p,vec2f(-150,0),vec2f(-119,0));
        let outputD = segment(p,vec2f(0,119),vec2f(0,150));
        c = conductor(c,inputD,8.0,live,pulse(p.x));
        let outColor = conductor(c,outputD,8.0,live,live*pulse(p.y));
        c = mix(outColor, outColor*0.48, (1.0-live)*mask(outputD-9.0));
    }
    return vec4f(c + 0.027*grain(in.position.xy), 1.0);
}

@fragment fn fragment_main(@builtin(position) pos: vec4f) -> @location(0) vec4f {
    let scale = min(frame.screen.x/960.0,frame.screen.y/640.0);
    let p = (pos.xy - 0.5*frame.screen) / scale;
    let live = frame.connected;
    let solo = frame.pitch == 0.0;
    let socket = select(vec2f(412,140),vec2f(334,0),solo);
    let inputD = segment(p,-socket,select(vec2f(-349,-140),vec2f(-119,0),solo));
    let a = segment(p,vec2f(0,119),vec2f(0,168));
    let b = segment(p,vec2f(0,168),vec2f(30,198));
    let c = segment(p,vec2f(30,198),vec2f(257,198));
    let d = segment(p,vec2f(257,198),vec2f(334,121));
    let e = segment(p,vec2f(334,121),vec2f(334,0));
    let outputD = select(segment(p,vec2f(349,140),socket),min(min(a,b),min(c,min(d,e))),solo);
    var col = substrate(p);
    col = conductor(col,inputD,select(4.0,8.0,solo),select(1.0,live,solo),pulse(p.x));
    // The pulse runs down to y = 198, then up to the output terminal.
    let travel = p.x + select(p.y,396.0-p.y,p.x>257.0);
    let outColor = conductor(col,outputD,select(4.0,8.0,solo),live,live*pulse(travel));
    col = mix(outColor, outColor*0.48, (1.0-live)*mask(outputD-9.0));
    col = terminal(col,p+socket,select(1.0,live,solo),1.0);
    col = terminal(col,p-socket,live,live);
    let ripple = clamp((frame.age - 0.22) / 0.56, 0.0, 1.0);
    let wave = length(p) - (118.0 + 320.0*ripple);
    col += MINT * live * (1.0-ripple) * (0.45*exp(-abs(wave)*0.09) + 0.16*mask(abs(wave)-1.5));
    let bars = abs(p.y);
    col = mix(col,vec3f(0.034,0.066,0.077),mask(234.0-bars));
    col += vec3f(0.12,0.20,0.19)*mask(abs(bars-234.0)-0.7);
    col += lettering(p,live);
    col += 0.027*grain(pos.xy);
    return vec4f(col,1.0);
}
