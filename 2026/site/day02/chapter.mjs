const colors = { r:'#ff6252', o:'#ff9a42', y:'#ffdc55', g:'#73df8c', b:'#62b7ff', v:'#bd94ff' };
const track = Object.keys(colors);
const order = 'rvbgyo';
const original = [...'rybryb'];
const programs = [original, original.toSorted((a,b) => order.indexOf(a) - order.indexOf(b))];
const stops = programs.map(route => {
  let step = 0;
  return [0, ...route.map(letter => {
    do { step++ } while (track[step % 6] !== letter);
    return step;
  })];
});
const repeat = (n, draw) => Array.from({length:n}, (_,i)=>draw(i)).join('');

const landscape = `<svg class="sky" aria-hidden="true" viewBox="0 0 960 165">
  <defs>
    <g id="d02-cloud" fill="#fff8df"><circle r="17"/><circle cx="20" cy="5" r="12"/><circle cx="-19" cy="5" r="11"/><rect x="-45" y="6" width="91" height="11" rx="6"/></g>
    <g id="d02-tree"><path stroke="#714b35" stroke-width="5" d="M0 0v-45"/><rect x="-16" y="-67" width="32" height="55" rx="16" fill="#205647"/><rect x="-16" y="-67" width="21" height="44" rx="11" fill="#398157"/></g>
    <g id="d02-wheel"><circle r="6.3" fill="#719187"/><circle r="2.3" cx="2.7" fill="#ffefc1"/></g>
  </defs>
  <path fill="#96d6db" d="M0 0h960v165H0z"/>
  <circle fill="#ffdf91" cx="265" cy="82" r="65"/><circle fill="#fff1b5" cx="265" cy="82" r="57"/>
  <use href="#d02-cloud" x="130" y="40"/><use href="#d02-cloud" transform="translate(374 37) scale(.7)"/><use href="#d02-cloud" x="665" y="30"/>
  <path fill="#609c88" d="M0 93Q90 20 190 87Q276 32 384 100Q504 0 610 94Q710 55 820 110L960 74V165H0Z"/>
  <path fill="#387c61" d="M0 68Q150 64 205 122Q344 55 493 115Q637 80 775 120Q844 52 960 63V165H0Z"/>
  <path fill="#aec859" d="M0 129Q280 105 460 125T960 112V165H0Z"/>
  <path fill="#f0c465" d="M0 136H960V165H0Z"/>
  <path stroke="#c98c46" stroke-width="6" d="${repeat(26,i=>`M${i*39} 139l${(i-12)*9} 29`)}"/>
  ${[64,103,437,469,878,911].map((x,i)=>`<use href="#d02-tree" transform="translate(${x} 136) scale(${i % 2 ? .72 : 1})"/>`).join('')}
  <path fill="#565043" d="M610 136V58a17 17 0 0 1 34 0v78Z"/><path fill="#ffebbe" d="M610 60h34v76h-34z"/>
  <path fill="#bb4936" d="M513 136V80l30-30h51l32 30v56z"/><path fill="#e56644" d="M513 136V80l30-30 30 30v56z"/>
  <path fill="#173733" d="M573 81l-30-30h55l31 30z"/><path stroke="#173733" stroke-width="6" fill="none" d="M507 84l36-36 34 34"/>
  <path fill="#844331" stroke="#ffefc8" stroke-width="4" d="M528 136V101h30v35m0-34-30 33m0-33 30 33"/><path fill="#ffce7d" d="M581 98h14v16h-14zM604 98h14v16h-14z"/>
  <path fill="#fff3cf" d="M743 136l9-79h17l9 79z"/><path fill="#765441" d="M755 136v-18h11v18z"/>
  <g transform="translate(760 58)"><g class="sails" transform="rotate(31)">${repeat(4,i=>`<g transform="rotate(${i*90})"><path stroke="#78492d" stroke-width="4" d="M0 0h54"/><path fill="#fff3cf" d="M18 0h36v10H18z"/></g>`)}<circle fill="#703d2a" r="7"/></g></g>
</svg>`;
const robot = `<svg class="bot" viewBox="-30 -72 60 72" aria-hidden="true">
  <ellipse cy="-3" rx="29" ry="3" fill="#ac7742"/>
  <g fill="#173733"><path stroke="#173733" stroke-width="4" d="M-9-60v12"/><circle cx="-9" cy="-61" r="6"/>
    <circle cx="-9" cy="-61" r="3.5" fill="currentColor"/>
    <rect x="-23" y="-53" width="46" height="42" rx="10"/>
    <rect x="-20" y="-50" width="40" height="31" rx="8" fill="#fff5d8"/>
    <rect x="-12" y="-45" width="29" height="18" rx="7"/>
    <path stroke-linecap="round" stroke="#c6ffde" stroke-width="3.5" d="M0-39v6m10-6v6"/>
    <rect x="-20" y="-24" width="40" height="7" rx="2" fill="currentColor"/>
    <rect x="-24" y="-20" width="48" height="18" rx="9"/>
    ${[-14,0,14].map(x=>`<g transform="translate(${x} -11)"><use href="#d02-wheel"/></g>`).join('')}
  </g>
</svg>`;
const tile = (c,state="") => `<span class="${state}" style="--colour:${colors[c]}">${c}</span>`;
function lane(program, i) {
  return `<div class="lane" data-stops="${stops[i].join(',')}">
    <div class="readout">
      <b>${i ? 'Greedy' : 'In order'}</b>
      <div class="letters" aria-label="${program.join(' ')}">${program.map((c,n)=>tile(c, n === 1 ? 'due' : n > 1 ? 'upcoming' : 'done')).join('')}</div>
      <span class="cost">${i ? 'r +6' : 'y +2'}</span>
      <span class="steps">6 steps</span>
    </div>
    <div class="road" aria-hidden="true">
      <div class="rail">
        <div class="trail"></div>
        ${repeat(33,j=>`<i style="left:${j/32*100}%;background:${colors[track[j%6]]}"></i>`)}
        ${robot}
      </div>
    </div>
  </div>`;
}
export function render(html) {
  return html.replace('<!-- farm -->', `<figure class="farm destination" id="try-02">
    ${landscape}${programs.map(lane).join('')}
    <div class="transport" hidden>
      <button class="play">Play</button>
      <button class="back" aria-label="Previous move">←</button>
      <input type="range" aria-label="Completed moves" min="0" max="6" step="0.01" value="1">
      <button class="next" aria-label="Next move">→</button>
    </div>
    <figcaption aria-live="polite">Move 1 of 6 · Both on red after six steps</figcaption>
  </figure>`)
    .replace('<!-- penalties -->', [...order].map((c,i)=>`<div>${tile(c)}${i}</div>`).join(''))
    .replace('<!-- itinerary -->', `<table class="itinerary">
      <caption>Letter and cost → total steps</caption><thead><tr><th>Move</th><th>In order</th><th>Greedy</th></tr></thead>
      <tbody>${repeat(6,i=>`<tr><th>${i+1}</th>${programs.map((p,j)=>`<td>${p[i]} +${stops[j][i+1]-stops[j][i]} → ${stops[j][i+1]}</td>`).join('')}</tr>`)}</tbody>
    </table>`);
}
