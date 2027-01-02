import { winter, pines, grain, repeat } from '../day01/winter.mjs';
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
const landscape = `<svg class="sky" aria-hidden="true" viewBox="0 0 760 194">
  ${winter('d02',206,89,67)}
  <defs>
    <g id="d02-wheel">
      <circle r="6.4" fill="#090909" stroke="#eeeae4" stroke-width="1.9"/>
      <path stroke="#aaa7a4" stroke-width="2" d="M0-6V6M-6 0H6"/>
      <circle r="2" cx="2.7" fill="#ff4258"/>
    </g>
  </defs>
  <path fill="#494746" d="M0 118Q122 83 240 122T490 106L760 78V156H0Z"/>
  <path fill="url(#d02-cut)" d="M0 135L110 78L232 130L373 77L502 108L646 70L760 118V165H0Z"/>
  ${pines('d02',0,146,24,34,.84)}
  ${pines('d02',12,155,29,7,1.18,'#090909')}
  ${pines('d02',645,155,28,5,1.02,'#090909')}
  <path fill="#090909" d="M0 153Q130 127 277 139T580 139L760 138V194H0Z"/>
  <path fill="#eeeae4" d="M472 145V61a19 19 0 0 1 38 0v84Z"/>
  <path stroke="#090909" stroke-width="3" d="M474 63h36m-36 7h36m-36 42h36m-36 7h36"/>
  <path fill="#494746" d="M495 43q15 3 15 20v82h-15Z"/>
  <path fill="#ff4258" d="M302 144V89l44-44h85l46 44v55Z"/>
  <path fill="#090909" d="M346 45h85l46 44h-86zm46 49h83v50h-83zM325 103h44v41h-44z"/>
  <path fill="url(#d02-cut)" d="M346 45h85l46 44h-86z"/>
  <path stroke="#eeeae4" stroke-width="6" d="M294 92l52-50h87l49 47m-136-47 47 47h89" fill="none"/>
  <path stroke="#eeeae4" stroke-width="3.5" fill="none" d="M325 144V103h44v41m-44 0 44-41m-44 0 44 41M339 79h14v12h-14Z"/>
  ${repeat(3,i=>`<path fill="#ff4258" d="M${402+24*i} 107h16v20h-16Z"/>`)}
  <path fill="#aaa7a4" d="M560 144l15-84h25l14 84z"/>
  <path fill="#090909" d="M587 60h13l14 84h-27zM573 144v-18h10v18z"/>
  <g transform="translate(587 66)"><g class="sails" transform="rotate(31)">
    ${repeat(4,i=>`<g transform="rotate(${i*90})">
      <path stroke="#eeeae4" stroke-width="4" d="M0 0h60"/>
      <path fill="#eeeae4" d="M19 0h41v13H19z"/>
      <path stroke="#090909" stroke-width="2" d="M27 2v11m9-11v11m9-11v11m9-11v11"/>
    </g>`)}
    <circle fill="#ff4258" r="8" stroke="#090909" stroke-width="2"/>
  </g></g>
  <path stroke="#eeeae4" d="M0 155Q225 128 380 146T760 143" stroke-width="4" fill="none"/>
  <path stroke="#aaa7a4" stroke-width="3" d="${repeat(44,i=>`M${i*18} 156l${(i-21)*8} 35`)}"/>
  ${grain('d02',192)}
</svg>`;
const robot = `<svg class="bot" viewBox="-30 -72 60 72" aria-hidden="true">
  <path stroke="#eeeae4" stroke-width="4" d="M-10-61v12"/>
  <circle cx="-10" cy="-63" r="5.5" fill="#ff4258"/>
  <path fill="#eeeae4" d="M-23-18v-31l5-5h34l7 7v29Z"/>
  <path fill="#090909" d="M-10-47h29v15h-29Z"/>
  <path stroke="#ff4258" stroke-width="4" d="M0-44v8m11-8v8"/>
  <path stroke="#494746" stroke-width="2" d="M-19-44h6m-6 4h6m-6 4h6"/>
  <path fill="currentColor" d="M-23-28h46v7h-46Z"/>
  <rect x="-26" y="-20" width="52" height="18" rx="8" stroke="#aaa7a4" stroke-width="2" fill="#090909"/>
  ${[-16,0,16].map(x=>`<g transform="translate(${x} -11)"><use href="#d02-wheel"/></g>`).join('')}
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
