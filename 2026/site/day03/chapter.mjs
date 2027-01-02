import { winter, pines, grain, repeat } from '../day01/winter.mjs';
import { readFileSync } from 'node:fs';

// Use the native editor’s nine-row literals so the two editions share plantings.
const model = readFileSync(new URL('../../day03/grove/model.blood',import.meta.url),'utf8');
const plots = [...model.matchAll(/\d => (\["[.#]{9}"[^\]]*\])/g)].map(m => JSON.parse(m[1]).join(''));
if (plots.length !== 3 || plots.some(p=>p.length !== 81)) throw Error('Missing grove preset');
const sky = `<svg class="skyline" viewBox="0 0 760 188" aria-hidden="true">
  ${winter('d03',490,88,66)}
  <defs>
    <g id="d03-fir">
      <path d="M-2 8h4v9h-4z" fill="#aaa7a4"/>
      <path fill="#eeeae4" stroke="#090909" stroke-width="1.2" d="M0-19l9 15H6l6 8H8l7 8L0 9l-15 3 7-8h-4l6-8h-3z"/>
      <path fill="#aaa7a4" d="M0-17L7-5l-5-1 8 9-5-1 8 9L0 8z"/>
      <path stroke="#090909" stroke-width="1.6" d="M-7-4l6-4m-10 12 10-5m2-4 5 3M2 1l7 4"/>
    </g>
  </defs>
  <path fill="#494746" d="M0 121L115 72L160 82L239 34L364 96L412 85L483 110L598 55L642 78L759 61V180H0Z"/>
  <path fill="url(#d03-cut)" d="M75 137L239 34L364 96L272 67L311 126L412 85L483 110L598 55L709 117V167H0Z"/>
  <path fill="#eeeae4" d="M165 79L239 34L301 65L258 52L273 70L236 47L217 69L218 56Z"/>
  ${pines('d03',2,145,18,43,.72)}
  ${pines('d03',6,154,28,28,.93,'#090909')}
  <path fill="#090909" d="M0 137L237 144L339 132L452 153L710 124H760V188H0Z"/>
  ${pines('d03',12,179,32,7,1.38,'#090909')}
  ${pines('d03',478,177,33,10,1.24,'#090909')}
  <path fill="#eeeae4" d="M39 179L294 153L366 162L653 170L727 156L658 178L367 168L289 160Z"/>
  <path stroke="#ff4258" stroke-width="5" d="M291 154v-27h16v10h-15M421 166v-26h16v10h-16"/>
  ${grain('d03',180)}
</svg>`;
function grid() {
  const tree = i => plots[1][i]==='#';
  return `<div class="plots" id="d03-trees" role="group" aria-label="Nine by nine orchard" aria-describedby="d03-help">
    <svg viewBox="0 0 360 360" class="outlines" aria-hidden="true">
      <polygon points="60,60 180,60 180,180 60,180" fill="currentColor" fill-opacity=".1" stroke="currentColor" stroke-width="3"/>
      <path class="first-edge" d="M60 60H180" stroke="currentColor" stroke-width="7"/>
      <g class="guides" stroke-width="2" stroke-dasharray="5 5" fill="none">
        <path stroke="#eeeae4" d="M60 60H340"/><path stroke="#eeeae4" stroke-dasharray="2 5" d="M60 60L340 340"/><path stroke="#eeeae4" stroke-dasharray="10 4 2 4" d="M60 60V340"/>
      </g>
      <circle class="anchor" cx="60" cy="60" r="20" fill="#090909" stroke="currentColor" stroke-width="2"/>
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
        <button class="paint" aria-pressed="false" aria-controls="d03-trees">Paint</button>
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
    <figcaption id="d03-help"><span>Orchard · Nine trees, six squares</span><span hidden>Tap to plant or erase. <span class="touch-help">Turn on Paint to drag a line. Turn it off to scroll over the grid.</span><span class="mouse-help">Drag to paint a line.</span> Use the arrow keys and Space on the grid. Undo takes back a whole stroke.</span></figcaption>
  </figure>`);
}
