import { readFileSync } from 'node:fs';
import { plate, doors } from './plate.mjs';

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
const journey = read('../../day12/journey.blood');

// Print actual source, so a change to the player can't silently leave a
// hand-copied version of the code in the essay.
function excerpt(pattern) {
  const match = journey.match(pattern);
  if (!match) throw Error('Update the Day 12 excerpt from journey.blood');
  const line = journey.slice(0, match.index).split('\n').length;
  const text = match[0].trim().replaceAll('&','&amp;').replaceAll('<','&lt;');
  return `<figure class="source"><figcaption><span>Blood</span><a href="@src/journey.blood#L${line}">journey.blood · ${line} ↗</a></figcaption><pre><code>${text}</code></pre></figure>`;
}

export function essay(source, standalone) {
  const skyline = readFileSync(new URL('../../day12/workshop/web/press.jpg', import.meta.url)).toString('base64');
  const destination = standalone ? '@src/workshop/web/bridge.blood.in' : 'workshop.html';
  const workshop = `<aside class="music">
    <img width="516" height="138" alt="" src="data:image/jpeg;base64,${skyline}">
    <div>
      <h2>The Long Way In</h2>
      <p>${standalone ? 'The desktop and browser players share the route, camera and music box. This edition leaves out the personal puzzle input.' :
        'The workshop opens at step zero on my real input. Choose <strong>Take the tour</strong> to jump ahead. About two seconds in, the light passes step 500 trillion. Follow it down to the floor and listen to the bells.'}</p>
      <a class="action" href="${destination}" target="_blank" rel="noopener">${standalone ? 'Read the Wasm bridge' : 'Enter the workshop'} <b>↗</b></a>
    </div>
  </aside>`;
  return read('essay.html')
    .replace('<!-- invitation -->', standalone ? '' : '<a class="direct" href="workshop.html" target="_blank" rel="noopener">Go straight to the workshop ↗</a>')
    .replace('<!-- plate -->', plate)
    .replace('<!-- doors -->', doors)
    .replace('<!-- visit -->', () => excerpt(/@derive\(Copy\)\npriv struct Visit \{[^}]+\}/))
    .replace('<!-- comparison -->', () => excerpt(/if visits\[mid\]\.end <= step [^\n]+/))
    .replace('<!-- workshop -->', () => workshop)
    .replaceAll('@src/', source+'/day12/');
}
