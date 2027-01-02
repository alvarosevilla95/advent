// For the illustration we can afford the thing the solver can't do on the
// real input. Unroll one layer of the public example and walk every tile.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const example = readFileSync(new URL('../../day12/example.blood', import.meta.url), 'utf8');
const rooms = new Map();
for (const block of example.split('Room "').slice(1)) {
  const [name, ...lines] = block.trim().split(/\s+/);
  rooms.set(name[0], { children: lines.slice(0,5), floor: lines.slice(5,10) });
}
const plan = rooms.get('T').children;
const floor = plan.flatMap(row =>
  Array.from({length:5}, (_,y) => [...row].map(name => rooms.get(name).floor[y]).join(''))
);
const side = floor.length;
const middle = Math.floor(side/2);
const cell = ([x,y]) => [Math.floor(x/5), Math.floor(y/5)];
const points = path => path.map(([x,y])=>[x*10+5,y*10+5].join(',')).join(' ');

function crossing(tiles, start, finish) {
  const queue = [start];
  const previous = new Map([[String(start), null]]);
  for (const point of queue) {
    const [x,y] = point;
    if (x === finish[0] && y === finish[1]) {
      const path = [];
      for (let p = point; p; p = previous.get(String(p))) path.push(p);
      return path.reverse();
    }
    for (const [a,b] of [[x+1,y],[x,y+1],[x-1,y],[x,y-1]]) {
      const next = [a,b];
      if (tiles[b]?.[a] !== '.' || previous.has(String(next))) continue;
      previous.set(String(next), point);
      queue.push(next);
    }
  }
  throw Error('No crossing in the illustration');
}

const path = crossing(floor, [0,middle], [side-1,middle]);
const visits = [];
for (const [step, point] of path.entries()) {
  const [x,y] = cell(point);
  const last = visits.at(-1);
  if (!last || last.x !== x || last.y !== y) {
    visits.push({name: plan[y][x], x, y, start: step});
  }
  visits.at(-1).end = step+1;
}
// The printed arithmetic and the seam experiment rely on this particular walk.
assert.deepEqual(visits.map(v=>v.end), [7,14,19,24,29,34,41]);
assert.equal(visits.map(v=>v.name).join(''), 'TTtt22T');

function walls(tiles) {
  return tiles.flatMap((row,y) => [...row].map((tile,x) =>
    tile === '#' ? `M${10*x+1} ${10*y+1}h8v8h-8Z` : ''
  )).join('');
}

export function plate() {
  const grid = [50,100,150,200].map(d=>`M${d} 0v250M0 ${d}h250`).join('');
  const ledger = visits.map(({name,start,end},i)=>
    `<button type="button" disabled data-start="${start}" aria-pressed="${i===0}" aria-label="Visit ${i+1}, room ${name}, steps ${start} to ${end-1}">
      <span>0${i+1}</span><b>${name}</b><span>${start}–${end-1}</span></button>`).join('');
  return `<figure class="walk" aria-label="Walk the public example">
    <div class="blueprint">
      <svg viewBox="-12 -10 274 270" role="img" aria-labelledby="maze-title">
        <title id="maze-title">The shortest route enters at the left, dips one room south, then turns north again on its way to the right edge.</title>
        <path d="${walls(floor)}" fill="#595d54"/>
        <path d="${grid}" stroke="#ded3b7" stroke-width=".9" stroke-dasharray="2 2"/>
        <rect x="0" y="0" width="250" height="250" fill="none" stroke="#ded3b7"/>
        <rect id="visit-box" x="0" y="100" width="50" height="50" fill="#fff0c9" fill-opacity=".15" stroke="#ffe4a1" stroke-width="1.6"/>
        <path d="M-10 122l6 3-6 3z M254 122l6 3-6 3z" fill="#ff6261"/>
        <polyline id="walk-path" points="${points(path)}" stroke="#ff5150" stroke-width="4.4" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
        <g id="walker" transform="translate(45 125)">
          <circle r="10" fill="#ffa956" opacity=".28"/><circle r="6" fill="#ffdf8c" stroke="#1c1c19" stroke-width="1.3"/><circle r="3.5" fill="#fffbea"/>
        </g>
      </svg>
    </div>
    <div class="ledger">
      <div class="eyebrow"><span>Visit</span><span>Room</span><span>Steps</span></div>
      ${ledger}
    </div>
    <div class="walk-controls" hidden>
      <button type="button" id="back-tile" aria-label="Previous step">−</button>
      <input id="walk-step" type="range" min="0" max="40" value="6" aria-label="Step through the crossing">
      <button type="button" id="next-tile" aria-label="Next step">+</button>
    </div>
    <figcaption aria-live="polite" aria-atomic="true">Step 6 · Visit 1 · Local offset 6 − 0 = 6</figcaption>
  </figure>`;
}

// The room inside the first two squares of the walk, at its original scale.
export function doors() {
  const tiles = rooms.get('T').floor;
  const door = {N:[2,0], E:[4,2], S:[2,4], W:[0,2]};
  const pairs = ['WE','NS','WN','ES','WS','EN'];
  const routes = pairs.map(([a,b]) => crossing(tiles,door[a],door[b]));
  const buttons = routes.map((route,i) => {
    const [a,b] = pairs[i];
    return `<button type="button" disabled aria-pressed="${i===0}" data-points="${points(route)}">
      <span>${a} ↔ ${b}</span><b>${route.length-1}</b></button>`;
  }).join('');
  return `<figure class="doorways" aria-label="The six distances in the first T">
    <svg viewBox="-10 -10 70 70" aria-hidden="true">
      <path d="${walls(tiles)}" fill="currentColor"/>
      <polyline points="${points(routes[0])}" stroke="var(--accent)" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <g text-anchor="middle" font-family="monospace" font-weight="bold" font-size="6" fill="currentColor">
        <text x="25" y="-3">N</text><text x="55" y="27">E</text>
        <text x="25" y="57">S</text><text x="-5" y="27">W</text>
      </g>
    </svg>
    <div><figcaption>Room T &nbsp; / &nbsp; Steps between doors</figcaption>
      <div class="pairs">${buttons}</div>
    </div>
  </figure>`;
}
