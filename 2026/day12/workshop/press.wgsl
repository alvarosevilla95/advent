// Design pixels. The grain stays on the plate as the clockwork turns.
fn cog(p: vec2f, radius: f32, teeth: f32, turn: f32) -> bool {
    let a = atan2(p.y,p.x)-turn;
    let r = length(p)/radius;
    let rim = select(.85,1.,cos(a*teeth)>.0);
    return r<rim && r>.085 && (r>.67 || r<.25 || abs(sin(3.*a))*r<.085);
}

fn press(xy: vec2f, motion: f32, depth: f32) -> vec3f {
    let x = xy.x;
    let y = xy.y;
    let black = vec3f(.036);
    let red = vec3f(.86,.12,.224);
    let white = vec3f(.93,.91,.88);
    let grain = hash(floor(xy*1.5));
    var col = black;
    let moon = length(xy-vec2f(393,62));
    if moon < 58.+grain { col = red*(.83+.17*grain); }
    // Bands of firs, each tree cut from three overlapping triangles.
    for (var k=0; k<2; k++) {
        let pitch = 14.+f32(k)*10.;
        let u = x/pitch+f32(k)*.4;
        let h = hash(vec2f(floor(u),f32(k)));
        let v = (y-105.+(1.-f32(k))*17.)/(42.+h*35.)+1.;
        let dx = abs(fract(u)-.5);
        let saw = .32*v+.17*fract(v*3.4);
        if v>0. && (dx<saw || v>1.) {
            col = select(vec3f(.25,.23,.22),black,k==1);
            if dx<saw && dx>saw-.045 && v<1. && grain>.43 { col += .35; }
        }
    }
    // Snow-capped sawtooth roofs, flues and lit windows.
    let u = fract((x-92.)/62.);
    let roof = 52.+u*24.;
    let brick = step(.85,fract(y/4.))*.035;
    if x>92. && x<340. && y>=roof && y<114. {
        col = vec3f(.255-brick);
        if y<roof+3. { col = white; }
        if y>80. && y<104. && abs(fract(y/8.)-.5)<.36 && abs(fract(x/12.)-.5)<.32 {
            col = select(red,white,hash(floor(xy/vec2f(12,8)))>.66);
        }
    }
    for (var k=0;k<2;k++) {
        let dx = x-123.-f32(k)*27.;
        let top = 23.+f32(k)*9.;
        if abs(dx)<6.+.035*y && y>top && y<67. {
            col = select(vec3f(.42),white,y<top+3.);
            if fract(y/15.)>.6 { col=red; }
        }
        let rise = top-y;
        if rise>0. && abs(dx-rise*.7+3.*sin(.3*rise+screen.z*2.))<2.+rise*.22 && grain>rise*.024+.2 {
            col = vec3f(.58);
        }
    }
    let tower = abs(x-285.);
    if tower < 24. && y>18.+tower*1.4 && y<113. {
        col = select(vec3f(.14),red,y<51.);
        if y<20.+tower*1.4 { col=white; }
        let clock = xy-vec2f(285,68);
        if length(clock)<14. {
            col=white;
            let hand=vec2f(sin(motion),-cos(motion));
            if (abs(dot(clock,vec2f(-hand.y,hand.x)))<1. && dot(clock,hand)>0.) ||
                (abs(clock.y)<1. && clock.x>0. && clock.x<8.) { col=black; }
        }
    }
    if y>110. { col = black; }
    if y>112. && y<132. && x>28. && x<485. {
        if y<114. || y>130. { col=vec3f(.69); }
        let roller = vec2f(fract((x-motion*12.)/16.)*16.-8.,y-122.);
        if abs(length(roller)-5.)<1.1 { col=vec3f(.5); }
    }
    let gift = vec2f(fract((x-motion*32.)/73.)*73.-36.,y-102.);
    if x>55. && x<470. && abs(gift.x)<12. && abs(gift.y)<10. {
        col = select(red,white,abs(gift.x)<1.7 || abs(gift.y+4.)<1.2);
    }
    // Meshing gears rotate in opposite directions at inverse tooth ratios.
    let turn = motion*.56 + depth*.12;
    let big = xy-vec2f(386,88);
    let small = xy-vec2f(450,88);
    if length(big)<41. || length(small)<29. { col=black; }
    if cog(big,40.,18.,turn) { col=white; }
    if cog(small,28.,12.,-1.5*turn+.262) { col=red; }
    if cog(xy-vec2f(57,103),31.,14.,-turn) { col=red; }
    let snow = (xy+vec2f(2,-6)*screen.z)/16.;
    let s = hash(floor(snow));
    if y<90. && length(fract(snow)-vec2f(s,fract(s*13.)))<.068 { col=white; }
    return mix(black,col,smoothstep(.0,.09,grain))*(.88+.12*grain);
}
