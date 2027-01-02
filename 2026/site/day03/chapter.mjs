import { readFileSync } from 'node:fs';

// Use the native editor’s nine-row literals so the two editions share plantings.
const model = readFileSync(new URL('../../day03/grove/model.blood',import.meta.url),'utf8');
const plots = [...model.matchAll(/\d => (\["[.#]{9}"[^\]]*\])/g)].map(m => JSON.parse(m[1]).join(''));
if (plots.length !== 3 || plots.some(p=>p.length !== 81)) throw Error('Missing grove preset');
const repeat = (n,draw) => Array.from({length:n}, (_,i)=>draw(i)).join('');
const sky = `<svg class="skyline" viewBox="0 0 520 100" aria-hidden="true">
  <defs>
    <g id="d03-fir">
      <path fill="#cd9356" d="M-2 2h4v14h-4z"/>
      <path fill="#228976" d="M0-19l9 15H6l6 8H8l7 8L0 9l-15 3 7-8h-4l6-8h-3z"/>
      <path fill="#a4ebcc" d="M0-19v9l-9 6zM0-8v7l-12 5L-6-5zM0 2v7l-15 3 8-9z"/>
    </g>
    <path id="d03-distant" d="M0-50l10 24-4-2 10 17-6-2 12 16h-44l12-16-6 2 10-17-4 2Z"/>
  </defs>
  ${repeat(47,i=>`<circle fill="#c0efd9" cx="${(i*127)%520}" cy="${(i*i*7)%67}" r="${i%3===1?1.2:.6}"/>`)}
  <circle cx="379" cy="46" r="40" fill="#ffcc7112"/><circle cx="379" cy="46" r="30" fill="#ffcc7133"/>
  <circle cx="379" cy="46" r="24" fill="#ffe3a6"/>
  <path fill="#325260" d="M0 66L87 39 125 59 199 27 283 66 326 44 397 72 460 37 520 64V100H0Z"/>
  <path fill="#6a8d95" d="M145 50l54-23 40 19-30-9 6 6-19-8-9 8 1-7z"/>
  <path fill="#213e48" d="M0 44Q168 82 215 67T401 71L520 36V100H0Z"/>
  ${repeat(26,i=>`<use href="#d03-distant" fill="#122e38" transform="translate(${i*21} 87) scale(${.4+(i*47%11)/16})"/>`)}
  ${repeat(19,i=>`<use href="#d03-distant" fill="#0c1d26" transform="translate(${i*29} 98) scale(${.35+Math.abs(i-10)/9+(i%3)*.16})"/>`)}
  <path fill="#0c1d26" d="M0 89Q190 74 271 89T520 81V100H0Z"/>
</svg>`;
function grid() {
  const tree = i => plots[1][i]==='#';
  return `<div class="plots" role="group" aria-label="Nine by nine orchard" aria-describedby="d03-help">
    <svg viewBox="0 0 360 360" class="outlines" aria-hidden="true">
      <g class="guides" stroke-width="2" stroke-dasharray="5 5" fill="none">
        <path stroke="#8ed7ff" d="M60 60H340"/><path stroke="#cdb1ff" d="M60 60L340 340"/><path stroke="#ffac92" d="M60 60V340"/>
      </g>
      <polygon points="60,60 180,60 180,180 60,180" fill="currentColor" fill-opacity=".1" stroke="currentColor" stroke-width="3"/>
      <path class="first-edge" d="M60 60H180" stroke="currentColor" stroke-width="7"/>
      <circle class="anchor" cx="60" cy="60" r="20" fill="#0c1d26" stroke="currentColor" stroke-width="2"/>
    </svg>
    ${repeat(81,i=>`<button disabled tabindex="-1" aria-label="Tree at (${i%9}, ${Math.floor(i/9)})" aria-pressed="${tree(i)}"><svg viewBox="-20 -20 40 40" aria-hidden="true"><use href="#d03-fir"/></svg></button>`)}
    ${repeat(9,i=>`<span style="left:${(i+.5)/9*100}%;top:-5%">${i}</span><span style="top:${(i+.5)/9*100}%;left:-5%">${i}</span>`)}
  </div>`;
}
export function render(html) {
  return html.replace('<!-- grove -->', `<figure class="grove destination" id="try-03">
    <div class="wood">${sky}${grid()}</div>
    <div class="inspector">
      <div class="presets" role="group" aria-label="Plantings" hidden>
        ${['Orchard','Tilted','Grove','Clear'].map((name,i)=>`<button data-plot="${plots[[1,2,0][i]] ?? '.'.repeat(81)}">${name}</button>`).join('')}
        <button class="undo" disabled>Undo</button>
      </div>
      <div class="tally">9 trees · 5 aligned · 1 tilted</div>
      <div class="filters" role="group" aria-label="Square filters and guides" hidden><button>All</button><button>Aligned</button><button>Tilted</button><button class="rays" aria-pressed="false">Rays</button></div>
      <div class="select-square" hidden>
        <button class="prev" aria-label="Previous square">←</button>
        <input type="range" min="1" max="6" value="1" aria-label="Square">
        <button class="next" aria-label="Next square">→</button>
      </div>
      <div class="description" aria-live="polite">Square 1 of 6 · First side (3, 0)<br>(1, 1) → (4, 1) → (4, 4) → (1, 4)</div>
      <table class="masks" hidden>
        <thead><tr><th>dx</th>${repeat(8,i=>`<th>${i+1}</th>`)}</tr></thead>
        <tbody>${['Right','Diagonal','Down','Match'].map(name=>`<tr><th>${name}</th>${'<td></td>'.repeat(8)}</tr>`).join('')}</tbody>
      </table>
      <div class="matches" aria-live="polite">From (1, 1) along level sides, the three rays meet trees at distances 3 and 6.</div>
    </div>
    <figcaption id="d03-help"><span>Orchard · Nine trees, six squares</span><span hidden>Tap to plant or erase. Drag to paint a line. Use the arrow keys and Space on the grid. Undo takes back a whole stroke.</span></figcaption>
  </figure>`);
}
