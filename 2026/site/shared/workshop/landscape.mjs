// A band of winter scenery in the same five inks as the workshop press.
// The title plates share the sky and paper texture, each scene gets its
// own machinery. Coordinates are in a 480 by 126 printing area.
const repeat = (n, draw) => Array.from({length:n}, (_,i)=>draw(i)).join('');
const red='#ed273f', black='#090909', paper='#eeeae4', grey='#494746';
const rect = (x,y,w,h,c) => `<path fill="${c}" d="M${x} ${y}h${w}v${h}h-${w}Z"/>`;
const windows = (x,y,n) => repeat(n,i=>rect(x+11*i,y,7,8,i%3===1?paper:red));
const pine = (x,y,h,c) => `<g transform="translate(${x} ${y}) scale(${h/100})">
  <path d="M0-100L-12-65H-7L-20-34H-11L-28 0H28L11-34H20L7-65H12Z" fill="${c}" stroke="#787471" stroke-width="1"/>
  <path d="M0-99L-12-65M-7-64L-19-35M-11-33L-27-1" stroke="${paper}" opacity=".65" stroke-width="2"/></g>`;

function harbour() {
  return `<path fill="${black}" d="M0 85H480V126H0Z"/>
    ${repeat(84,i=>rect(i*43%480,89+i*13%35,3+i%23,1,i%7?grey:red))}
    <path fill="${grey}" d="M0 86V68L29 49L59 68V86M54 86V59L78 41L104 58V86"/>
    <path d="M0 68L29 49L58 68M49 62L78 41L110 62M0 86H111" stroke="${paper}" stroke-width="3" fill="none"/>
    ${windows(6,71,4)}${windows(63,64,3)}
    <path d="M375 89L386 34H405L417 89Z" fill="${paper}"/>
    <path d="M380 61L407 45L410 59L376 78Z M392 87V72H401V87" fill="${red}"/>
    <path fill="${black}" stroke="${paper}" stroke-width="2" d="M378 35H413V18H378Z"/>
    <path fill="${red}" d="M373 18L395 4L418 18Z"/>
    <path class="beam" fill="${paper}" opacity=".34" d="M395 26L165 6V45Z"/>
    <circle cx="395" cy="26" r="5" fill="${paper}"/>
    <path d="M344 90L366 80H419L438 87H480" stroke="${paper}" stroke-width="3" fill="${black}"/>
    <g class="vessel"><path d="M134 88H315L298 103H150Z" fill="${black}" stroke="${paper}" stroke-width="2"/>
      <path d="M151 98H302L297 104H156Z" fill="${red}"/>
      ${rect(151,68,37,19,paper)}${rect(158,58,22,10,grey)}${rect(162,51,12,9,red)}
      ${repeat(4,i=>rect(155+i*8,72,5,6,black))}${rect(194,42,2,46,paper)}
      <path d="M182 49H207M195 53L220 83" fill="none" stroke="${paper}"/>
      <g id="cargo"></g></g>`;
}

function diner(letters) {
  return `<path fill="#252423" stroke="${paper}" d="M65 104V61H335V104Z"/>
    ${repeat(9,i=>`<g transform="translate(${78+i*24} 65)">
      ${rect(0,0,21,24,i%3===0?red:paper)}${rect(9,0,2,24,grey)}${rect(0,6,21,2,grey)}
      ${rect(1,17,6,7,black)}${rect(14,17,6,7,black)}</g>`)}
    ${rect(298,63,23,41,red)}${rect(302,67,15,22,black)}
    <path d="M50 59L76 40H325L350 59Z" fill="url(#score)" stroke="${paper}" stroke-width="3"/>
    ${rect(50,57,300,5,red)}${rect(65,93,227,3,red)}
    <path d="M95 40V20H104V40" fill="${grey}"/>${rect(93,17,13,4,paper)}
    <path d="M125 40V12H258V40Z" fill="${black}" stroke="${red}" stroke-width="3"/>
    <path transform="translate(149 16) scale(3)" fill="${paper}" d="${letters('DINER')}"/>
    ${rect(386,36,5,70,grey)}${rect(350,37,77,31,red)}
    <path transform="translate(366 45) scale(2)" fill="${black}" d="${letters('OPEN')}"/>
    <path fill="${paper}" d="M350 74H417V78H350V85L336 76L350 67Z"/>
    ${rect(14,104,430,2,paper)}${repeat(19,i=>rect(5+i*25,116,13,2,grey))}
    <path d="M27 107V91L42 88L55 74H91L106 87L131 92V107Z" fill="${red}" stroke="${black}" stroke-width="2"/>
    <path fill="${black}" d="M47 88L58 78H72V88ZM76 78H88L99 88H76Z"/>
    ${[48,109].map(x=>`<circle cx="${x}" cy="106" r="9" fill="${black}" stroke="${paper}" stroke-width="2"/>`).join('')}`;
}

function volcano() {
  return `<path fill="#191818" stroke="${paper}" stroke-width="2" d="M0 113L103 93L182 61L218 33H277L323 72L474 118"/>
    <path fill="url(#score)" d="M106 93L182 62L218 34L167 91L210 68L169 111ZM270 34L306 103L299 75L386 108L316 73Z"/>
    <path fill="${paper}" d="M158 72L218 33H277L324 73L293 57L291 65L267 41L249 58L235 44L209 59L215 47Z"/>
    <path fill="${red}" d="M194 47L218 32H277L309 63L269 39L248 42L236 57L252 68L207 82L291 94L239 123H163L258 96L187 83L242 67L229 58L236 38L217 38Z"/>
    <path d="M247 41L233 58L247 68L198 82L275 95L205 122" stroke="${paper}" fill="none"/>
    ${repeat(55,i=>rect(190+i*37%105,1+i*i*11%30,1+i%3,1+i%4,i%6?red:paper))}
    ${repeat(9,i=>pine(8+i*17,121,22+i*9%38,black))}${repeat(10,i=>pine(331+i*16,120,14+i*17%45,black))}`;
}

function pass() {
  return `<path fill="#242222" d="M0 112L126 9L205 73L247 33L320 114Z"/>
    <path fill="url(#score)" d="M126 9L115 54L35 105L96 71L88 107L215 107ZM247 33L198 84L240 60L315 115Z"/>
    <path fill="${paper}" d="M67 57L126 9L186 57L147 39L150 48L116 27L96 49L101 38ZM202 76L247 33L296 88L252 54L246 61L239 51Z"/>
    <path fill="${red}" d="M0 116L179 88L113 75L408 58L144 76L230 88L80 123Z"/>
    <g transform="translate(318 16) rotate(12)"><path d="M-75 32L63 0L3 78L-12 42Z" fill="${paper}" stroke="${black}" stroke-width="2"/>
    <path d="M-12 42L63 0L-27 31L-30 61Z" fill="${red}" stroke="${black}"/></g>`;
}

function station() {
  const tower = (x,y) => `<g transform="translate(${x} ${y})" stroke="${paper}" stroke-width="2" fill="none">
    <path d="M-28 90L0 0L28 90M-21 69L14 46L-8 24L0 9L8 24L-14 46L21 69L-28 90M-24 25H24L0 9L-24 25ZM-32 46H32L0 30L-32 46Z"/>
    <circle r="4" fill="${red}" stroke="none"/></g>`;
  return `<path d="M0 33Q62 88 123 36Q220 104 310 31Q405 100 480 36M0 58Q62 109 123 57Q220 125 310 52Q405 121 480 57" fill="none" stroke="${red}" stroke-width="2"/>
    ${tower(123,11)}${tower(310,6)}${rect(50,100,344,3,paper)}
    ${rect(182,80,70,20,grey)}${windows(188,85,5)}
    <path d="M175 82L217 63L259 82Z" fill="${red}" stroke="${paper}"/>`;
}

function warehouse() {
  const box = (x,y,c) => `<g transform="translate(${x} ${y})"><path d="M0 0H33V30H0Z M0 0L33 30M33 0L0 30" stroke="${c}" stroke-width="3" fill="${black}"/></g>`;
  return `${rect(96,10,14,100,grey)}${rect(68,17,276,8,paper)}
    <path d="M55 113L102 7L152 113M87 17L101 4L331 17M258 24V51" fill="none" stroke="${paper}" stroke-width="2"/>
    ${rect(91,26,37,27,red)}${rect(98,31,22,10,black)}${box(241,50,red)}
    ${repeat(6,i=>box(174+37*i,81,i===3?red:paper))}${box(322,49,paper)}${box(359,49,red)}
    ${rect(41,114,403,2,grey)}`;
}

const drawings = {'04':harbour,'05':diner,'07':volcano,'08':pass,'09':station,'11':warehouse};
export function landscape(day, letters) {
  return `<svg viewBox="0 0 480 126" aria-hidden="true">
    <defs><pattern id="score" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 4L4 0" stroke="#aaa7a4"/></pattern></defs>
    <circle cx="360" cy="57" r="51" fill="#cb1930"/>
    ${repeat(34,i=>pine(i*15,89,22+i*41%58,grey))}
    ${repeat(22,i=>pine(i*24,104,31+i*17%48,black))}
    ${rect(0,104,480,22,black)}${drawings[day](letters)}
    ${repeat(136,i=>rect(i*89%479,(i*i*19+i*7)%115,i%3?1:2,i%3?1:2,paper))}
  </svg>`;
}
