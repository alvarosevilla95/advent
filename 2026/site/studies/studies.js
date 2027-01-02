// Each split is from the same complete pass in SECOND_ADVENT.md, in nanoseconds.
const days = [
  ['Dusty Shed', 4458, 'Three crates are tied. A fourth arrives with a smaller ID. Does it get a place on the leaderboard? Blood’s map remembered arrival order. When I swapped it for a thousand counters I had to remember that order myself.'],
  ['Fulminating Farmland', 84, 'The robot runs around six colours. To find the distance, nearly every stop cancels out of the arithmetic. Then I wanted to animate the trip and needed every single one of them back.'],
  ['Foggy Forest', 51041, 'I split a million pairs of trees across worker threads. Then I packed the forest into bits. One thread could check 64 possible squares at once by intersecting three lines of trees.'],
  ['Perilous Pier', 16500, 'Two different colours six stripes apart rule out four printer programs at once. Their lengths are 1, 2, 3 and 6. Each would put both colours in the same slot. That observation grew into a barcode repair desk with its own HTTP server.'],
  ['Rhythmic Factory', 11375, 'The microwave has four digits and a very strange keypad. Which numbers can it ever show? I took a detour through model checking, then built a diner where you can play back the proof.'],
  ['Obscured Airfield', 34375, 'A thousand tests passed when I replaced every rotation with a function that did nothing. Turning back still put each light exactly where it started. The airfield eventually became a short film made with Bloodshot.'],
  ['Lava Flows', 47125, 'I could move whole groups of landmarks without breaking a single equation. Somehow the one point I needed always stayed put. Drawing the loops on the GPU made that freedom visible.'],
  ['Word Pass', 542, 'Find a password a hundred trillion characters into a growing string. Instead of writing out all those letters, I followed a handful of positions backwards through the folds.'],
  ['Peaceful Parlor', 130292, 'A local repair can close a circuit too early. Before joining two wires I needed to know whether they already shared a path. Keeping track of just the two ends turned out to be enough.'],
  ['Icy Expanse', 530791, 'One instruction moves every robot. Even after a robot gets home, the next command can send it straight back out. A wall in the right place lets it wait. This puzzle ate more than half the millisecond.'],
  ['Sprawling Warehouse', 6959, 'How many starting values finish at 2026? There were over 134 trillion of them. I ran the question backwards through a tiny language, counting values below a moving threshold.'],
  ['Unfathomable Workshop', 63291, 'A journey of nearly a quadrillion steps fits into 720 shared routes. Nine turns down the hierarchy find any step. In the workshop the same journey that moves the light plays the music box.']
];
const total = days.reduce((sum, day) => sum + day[1], 0);
const $ = id => document.getElementById(id);
const pad = n => String(n).padStart(2,'0');
const time = ns => (ns/1000).toFixed(3);
const ink = ['#a32c29','#254945','#343d4c','#a32c29','#8b4c2c','#224d45'];
// One engraved emblem per puzzle. Coordinates are local to the postage plate.
const emblems = [
  'M17 66H84L76 55H46V34H18ZM22 40H39V53H22ZM53 54V44H70V54M56 44L53 34H69L66 44M13 80H87M41 73a6 6 0 1 1-12 0 6 6 0 1 1 12 0M71 73a6 6 0 1 1-12 0 6 6 0 1 1 12 0M61 28Q54 19 41 23T23 17',
  'M50 74V41M50 43L38 24M50 43L73 42M50 43L37 64M47 37L30 20 39 18 49 35M56 40L80 34V43H56M49 50L39 71 32 66 45 47M17 78Q37 65 83 80M18 84Q37 73 70 85M59 71L54 50',
  'M19 72L31 52 23 55 38 33 30 36 42 16 55 36 47 33 61 55 53 52 65 72ZM42 35V82M50 76H83L73 60 80 63 68 43 74 46 65 30 58 42M65 55V81M12 84H86',
  'M32 69H66L57 36H41ZM37 36H61V24L49 15 37 24ZM38 47L58 38M36 59L61 48M33 69L63 58M31 27L13 22M31 30L14 35M67 27L84 22M67 30L84 35M11 77Q22 70 32 77T53 77T74 77T91 77M14 84Q24 78 34 84T54 84T74 84T86 84',
  'M13 35H87V76H13ZM20 42H61V69H20ZM68 36V75M75 45H80M75 53H80M75 62H80M28 60Q40 65 53 60M32 54Q40 43 48 54M32 29C26 25 37 23 33 18M44 29C38 25 49 23 45 18M56 29C50 25 61 23 57 18M21 80H29M70 80H78',
  'M50 14L55 38 85 54 85 60 55 53 53 71 64 79 64 83 50 80 36 83 36 79 47 71 45 53 15 60 15 54 45 38ZM20 68L12 76M30 32L24 26M73 34L84 23M78 67L88 77',
  'M12 78L30 59 42 40H59L68 56 86 78ZM29 77L43 53 49 60 55 46 67 77M39 39Q21 35 28 26Q30 21 39 25Q39 10 51 14Q64 8 67 22Q83 29 61 36M50 33L47 26 53 23M15 38L24 44M76 44L85 37',
  'M15 36H85V78H15ZM15 36L50 63 85 36M15 78L42 57M85 78L58 57M31 29L50 15 69 29M26 45V31H74V45M37 39H63M44 46H56',
  'M18 36Q18 22 32 22H67Q82 22 82 36V64Q82 79 67 79H32Q18 79 18 64V57H32V64H66V36H34V48H51V57M44 65H56M50 44V32M46 53H55V62H46ZM14 42H22V50H14Z',
  'M50 15V30M45 15H55M28 30H72L77 36V62L72 68H28L23 62V36ZM32 40H68V57H32ZM42 47V51M58 47V51M16 44V55M84 44V55M33 69V80H42V69M58 69V80H67V69M16 84H84',
  'M50 15L82 33V68L50 85 18 68V33ZM18 33L50 52 82 33M50 52V85M34 25L66 43V58L58 63V48L26 29M26 54L41 63M26 61L35 66',
  'M13 81V50L31 60V50L46 60V42L60 17 74 42V58L85 50V81ZM42 43H78M60 24V10H70L60 15M20 54V30H26V57M54 55a6 6 0 1 0 12 0 6 6 0 1 0-12 0M22 68V74M31 68V74M40 68V74M55 81V69H65V81M78 68V74'
];
function stamp(name,i) {
  const color = ink[(i+2*Math.floor(i/6))%ink.length];
  return `<button data-day="${i+1}" style="--tilt:${[1,-3,2,-2,2,-1,-2,3,-2,1,-1,3][i]}deg">
    <span class="print"><svg viewBox="0 0 118 144" aria-hidden="true">
      <path fill="${color}" d="M7 7H111V137H7Z"/>
      <g stroke="#fff2d4" fill="none"><path d="M11 11H107V133H11Z"/>
        <path d="M16 34H102M16 113H102" stroke-dasharray="2 2"/>
        <path d="${emblems[i]}" transform="translate(9,24)" stroke-width="2.6" stroke-linejoin="round"/>
      </g>
      <g fill="#fff2d4" font-family="Fraunces, Georgia,serif" font-weight="700">
        <text x="17" y="29" font-size="18">${pad(i+1)}</text><text x="98" y="28" text-anchor="end" font-size="12">✦ ✦</text>
        <text x="59" y="127" font-size="10" text-anchor="middle" letter-spacing="1.2">BLOOD • 26</text>
      </g>
    </svg></span><span class="label">${name}</span></button>`;
}
$('stamps').innerHTML = days.map(([name],i)=>stamp(name,i)).join('');

function drawDial() {
  const point = (us,radius) => {
    const a = (us*.3+120)*Math.PI/180;
    return [250+radius*Math.cos(a),250+radius*Math.sin(a)];
  };
  let ticks='';
  for(let us=0;us<=1000;us+=5){
    const major=us%100===0;
    const [x,y]=point(us,190);
    ticks+=`<path d="M${point(us,240)}L${point(us,major?208:us%25?229:220)}" stroke="currentColor" stroke-width="${major?4:1.7}"/>`;
    if(major)ticks+=`<text x="${x}" y="${y+6}" font-family="monospace" font-size="17" font-weight="bold" text-anchor="middle" fill="currentColor">${us}</text>`;
  }
  $('dial').innerHTML = ticks + `<circle cx="250" cy="250" r="159" pathLength="1200000" fill="none"
    stroke="currentColor" stroke-width="16" stroke-opacity=".14" transform="rotate(120 250 250)" stroke-dasharray="1000000 200000"/>
    <circle id="arc" cx="250" cy="250" r="159" pathLength="1200000" fill="none" stroke="currentColor" stroke-width="16" transform="rotate(120 250 250)"/>
    <path id="hand" d="M398 250L418 241V259Z M455 250L499 244V256Z" fill="#fff2d4"/>`;
}
function updateDial(ns) {
  $('counter').textContent=time(ns);
  $('arc').setAttribute('stroke-dasharray',ns+' 1200000');
  $('hand').setAttribute('transform','rotate('+(120+ns*.0003)+' 250 250)');
  let elapsed=0;
  const i = days.findIndex(([,split]) => (elapsed+=split)>=ns);
  $('current').textContent=pad(i+1)+' / 12';
}
let frame;
function stopReplay() {
  cancelAnimationFrame(frame);
  frame=undefined;
  $('replay').innerHTML='Replay the run <b>↻</b>';
  updateDial(total);
}
$('replay').onclick=()=>{
  if(frame!==undefined) return stopReplay();
  const start=performance.now();
  $('replay').innerHTML='Finish replay <b>→</b>';
  function tick(now) {
    const ns=Math.max(0, Math.round((now-start)*100));
    if(ns>=total)return stopReplay();
    updateDial(ns);
    frame=requestAnimationFrame(tick);
  }
  tick(start);
};
function show(view) {
  stopReplay();
  $('chapters').after($('note'));
  $('cover').dataset.design=view;
  for(const button of document.querySelectorAll('[data-view]')){
    const selected=button.dataset.view===view;
    button.setAttribute('aria-pressed',selected);
    $(button.dataset.view).hidden=!selected;
  }
  $('indexLink').textContent=view==='post'?'Stamps':'Chapters';
  $('runLink').textContent=view==='clock'?'Cover':'The run';
  $('imprint').textContent=view==='post'?'North Pole Post':'Álvaro Sevilla';
  $('chapters').hidden=view==='post';
  $('rows').innerHTML=days.map(([name,ns],i)=>`<button data-day="${i+1}"><span>${pad(i+1)}</span>${name}
    ${view==='clock'?`<i class="bar" style="--length:${ns/total*63}cqw"></i>`:''}
    <span class="time">${time(ns)}</span><b>↗</b></button>`).join('');
  $('note').hidden=true;
  markSelection();
}
let opener;
function markSelection(n) {
  for(const el of document.querySelectorAll('[data-day]')){
    el.setAttribute('aria-controls','note');
    el.setAttribute('aria-expanded',Number(el.dataset.day)===n);
  }
}
function openNote(n) {
  const [name,ns,excerpt]=days[n-1];
  $('number').innerHTML='Day '+pad(n)+'  /  '+time(ns)+' <span class="unit">µs</span> in this run';
  if (opener.closest('#rows')) $('rows').querySelector('[data-day="'+n+'"]').after($('note'));
  else if (opener.closest('#woodcut')) $('woodcut').after($('note'));
  $('note').querySelector('h2').textContent=name;
  $('note').querySelector('p').textContent=excerpt;
  $('source').href='https://github.com/alvarosevilla95/advent/tree/master/2026/day'+pad(n);
  if($('play')) $('play').hidden=n!==12;
  $('next').hidden=n===12;
  $('next').onclick=()=>openNote(n+1);
  $('note').hidden=false;
  markSelection(n);
  $('note').focus({preventScroll:true});
  $('note').scrollIntoView({block:'nearest'});
}
function closeNote(){
  $('note').hidden=true;
  markSelection();
  opener?.focus();
}
$('close').onclick=closeNote;
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!$('note').hidden)closeNote();
});
document.addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(!button)return;
  if(button.dataset.view)show(button.dataset.view);
  if(button.dataset.day){
    if(button.getAttribute('aria-expanded')==='true')return closeNote();
    opener=button;
    openNote(Number(button.dataset.day));
  }
});
$('indexLink').onclick=()=>{
  const group=$('post').hidden?$('chapters'):$('stamps');
  group.querySelector('button').focus({preventScroll:true});
  group.scrollIntoView({block:'start'});
};
$('runLink').onclick=()=>show($('clock').hidden?'clock':'woodcut');
$('methodLink').onclick=()=>{
  show('clock');
  $('replay').focus();
};
printWorkshop(document.querySelector('canvas'));
drawDial();
show('woodcut');
