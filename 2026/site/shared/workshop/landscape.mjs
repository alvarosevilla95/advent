// Draw these at build time. The panels share a winter sky, but the light
// on the snow comes from a different source in each scene.
export function landscape(day, letters) {
  const diner = day === '05';
  let seed = Number(day);
  const random = n => Math.floor((seed = seed*16807 % 2147483647) / 2147483647*n);
  const repeat = (n, fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
  const r = (x,y,w,h,c) => `<path fill="${c}" d="M${x} ${y}h${w}v${h}h-${w}z"/>`;
  function pine(x,y,h) {
    return r(x,y-h,1,h,'#100f1c') + repeat(4,i=>{
      const w = 1+Math.floor((i+1)*h/20);
      return `<path fill="#100f1c" d="M${x} ${y-h+Math.floor(i*h/6)}l${w} ${w*2}h-${2*w}Z"/>`;
    });
  }
  const peaks = (base,scale,color) => `<path fill="${color}" d="M0 80${repeat(50,i=>
    'L'+(i*7)+' '+(base+random(scale)))}V80Z"/>`;
  const stars = repeat(135,()=>r(random(320),random(45),1,1,random(3)?'#ffffff55':'#ffebbe'));
  const windows = repeat(6,i=>{
    const x = 147+i*14;
    return r(x,42,12,12,'#ffb880') + r(x,42,12,3,'#f17960') + r(x+5,42,1,12,'#542543') +
      r(x,51,4,3,'#9e425e') + r(x+9,49,2,5,'#763457');
  });
  const cafe = `
    <circle cx="130" cy="23" r="9" fill="#ffedce"/>
    ${peaks(31,18,'#53365e')}${peaks(37,19,'#302949')}
    ${repeat(31,i=>pine(i*11,61,10+random(25)))}
    ${r(0,60,320,20,'#514165')}${r(0,62,320,18,'#1e1c37')}
    <path fill="#38203a" d="M136 39H262V61H136Z"/>
    <path fill="#a05369" d="M138 39H259V59H138Z"/>
    ${r(138,41,121,14,'#44203d')}${windows}
    ${r(235,41,14,19,'#361d39')}${r(237,43,10,11,'#ffd493')}${r(241,43,1,11,'#bc585c')}
    <path fill="#622849" d="M123 40L137 30H257L271 40Z"/>
    <path fill="#ffdae1" d="M125 37L137 29H258L267 35H263L257 32H138L130 37Z"/>
    ${r(123,37,148,2,'#ff5873')}${r(123,39,148,1,'#ffd18f')}
    ${r(166,19,47,15,'#2a1a34')}${r(164,18,51,2,'#f39083')}
    <path transform="translate(175 23)" fill="#ffdf98" d="${letters('DINER')}"/>
    ${r(282,24,3,38,'#151429')}${r(266,17,35,17,'#ff636e')}${r(267,18,33,15,'#23172f')}
    <path transform="translate(272 22)" fill="#79fbe4" d="${letters('OPEN')}"/>
    <path fill="#f75061" d="M268 37H297V39H268V42L261 38L268 34Z"/>
    ${repeat(52,()=>r(134+random(151),62+random(17),random(9)+1,1,random(2)?'#ff896153':'#c3568155'))}
    ${r(92,58,42,5,'#211427')}${r(101,53,21,5,'#251b31')}${r(104,54,8,3,'#e48575')}${r(114,54,6,3,'#e48575')}
    ${r(92,59,3,2,'#ff4c58')}${r(131,59,3,2,'#ffeab9')}
    ${r(99,62,5,3,'#100d1c')}${r(123,62,5,3,'#100d1c')}
    ${pine(313,69,51)}${pine(301,72,30)}
  `;
  const lava = `
    <circle cx="265" cy="26" r="14" fill="#ff7540"/>
    ${peaks(29,21,'#883538')}${peaks(40,14,'#4a2330')}
    <path fill="#1c1823" d="M0 65L94 48L118 55L141 47L165 38L190 19H211L224 32L240 41L270 52L293 41L320 55V80H0Z"/>
    <path fill="#46222d" d="M190 19L154 53L180 39L169 58L191 31L202 23L208 37L226 52L217 32L245 48L211 19Z"/>
    <path fill="#ff5124" d="M187 21L191 18H211L224 33L218 30L213 31L207 23L196 22L184 29L169 39Z"/>
    <path fill="#ffbd51" d="M188 20L192 18H210L215 23L208 20H195L184 24Z"/>
    <path fill="#f54a25" d="M203 20L198 30L201 35L192 43L194 47L176 56L201 61L183 66L230 74L206 80H257L263 73L201 66L215 61L185 56L198 47L196 43L204 35L200 30L208 20Z"/>
    <path fill="#ffc356" d="M201 36L193 43L195 47L182 56L205 61L195 66L241 74L224 80H240L250 74L200 66L210 61L185 56L196 47L194 43Z"/>
    ${repeat(90,()=>r(175+random(51),random(19),1,1+random(2),random(2)?'#ff7038':'#ffdc77'))}
    <path fill="#110f18" d="M0 47L88 53L117 67L146 60L197 80H0ZM320 52L255 67L275 72L250 80H320Z"/>
    ${repeat(18,()=>pine(75+random(83),73,9+random(22)))}${repeat(10,()=>pine(277+random(43),72,10+random(29)))}
  `;
  return `<svg viewBox="0 0 320 80" preserveAspectRatio="xMaxYMid slice" shape-rendering="crispEdges">
    <defs>
      <linearGradient id="sky" x2="0" y2="1">
        <stop stop-color="${diner?'#100f29':'#180f20'}"/>
        <stop offset=".66" stop-color="${diner?'#b36587':'#ed552b'}"/>
      </linearGradient>
      <radialGradient id="haze"><stop stop-color="${diner?'#ff836b':'#ff5620'}" stop-opacity=".38"/><stop offset="1" stop-color="#ff422a" stop-opacity="0"/></radialGradient>
    </defs>
    ${r(0,0,320,80,'url(#sky)')}${stars}${diner?cafe:lava}
    <ellipse cx="200" cy="${diner?40:20}" rx="${diner?90:40}" ry="36" fill="url(#haze)"/>
  </svg>`;
}
