import { readFileSync } from 'node:fs';
import { plate, doors } from './plate.mjs';

export function render(html, standalone) {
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
  return html
    .replace('<!-- invitation -->', standalone ? '' : '<a class="direct" href="workshop.html" target="_blank" rel="noopener">Go straight to the workshop ↗</a>')
    .replace('<!-- plate -->', plate)
    .replace('<!-- doors -->', doors)
    .replace('<!-- workshop -->', () => workshop);
}
