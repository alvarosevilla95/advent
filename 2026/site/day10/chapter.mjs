import { winter, pines, grain } from '../day01/winter.mjs';

const mast = `<svg viewBox="0 0 760 162" aria-hidden="true" class="aerial">
  ${winter('d10',523,76,66)}
  <path fill="#494746" d="M0 90L99 65L126 72L224 39L341 103L454 77L509 98L632 41L760 65V145H0Z"/>
  <path fill="url(#d10-cut)" d="M0 90L99 65L126 72L224 39L330 120L373 101L454 77L508 112L632 41L760 124V145H0Z"/>
  <path fill="#eeeae4" d="M107 81L224 39L276 67L237 54L245 70L216 48L161 79L177 63ZM571 71L632 41L688 53L628 51L608 70L611 59Z"/>
  ${pines('d10',4,145,29,27,.8,'#090909')}
  <path fill="#090909" d="M0 133L171 121H480L760 109V162H0Z"/>
  <g stroke="#eeeae4" fill="none" stroke-width="4">
    <path d="M327 135L352 32L379 135M333 109L369 94L342 76L361 64L349 49M343 65L364 79L335 95L374 113L331 128L375 135"/>
    <path d="M352 34V17M308 62L351 32L396 62" stroke-width="1.5"/>
  </g>
  <path d="M335 9q-10 10 0 20m34-20q10 10 0 20M322 3q-15 16 0 33m61-33q15 16 0 33" stroke="#ff4258" stroke-width="3" fill="none"/>
  <circle cx="352" cy="19" r="6" fill="#ff4258"/>
  <path fill="#eeeae4" d="M392 132V87L421 64H505L535 87V132Z"/>
  <path fill="#090909" d="M421 70H504L532 89H452ZM454 95H532V132H454ZM410 101H431V132H410Z"/>
  <path fill="#ff4258" d="M466 103h21v14h-21zM499 103h21v14h-21zM414 104h13v11h-13z"/>
  <path stroke="#aaa7a4" d="M13 133H744M110 144H287m66 0h98m50 0h193" stroke-width="3"/>
  ${grain('d10',149)}
</svg>`;

// Two invented tree mazes. The shelter on A has an exit to the right.
function maze(name, cells) {
  const tiles = Array.from(cells, (cell, i) => {
    const symbol = cell === '#' ? 'wall' : cell === 'S' ? 'home' : 'ice';
    return `<use href="#d10-${symbol}" x="${i % 4 * 50}" y="${Math.floor(i / 4) * 50}"/>`;
  });
  return `<div data-cells="${cells}">
    <div class="radio-label">Rover ${name} <span>${name === 'A' ? 'R R D' : 'R D R'}</span></div>
    <svg viewBox="0 0 200 100" aria-hidden="true">
      ${tiles.join('')}
      <path class="tracks" stroke="#ff4258" stroke-width="2.8" fill="none" stroke-dasharray="5 3"/>
      <use class="vehicle" href="#d10-rover"/>
    </svg>
  </div>`;
}

export function render(html) {
  return html.replace('<!-- radio -->', `<figure class="radio">
    <svg width="0" height="0" aria-hidden="true" style="position:absolute">
      <defs>
        <g id="d10-ice">
          <rect width="50" height="50" fill="#090909" stroke="#494746"/>
          <path d="M2 7V2H7M43 48H48V43M22 25H28M25 22V28" stroke="#aaa7a4" fill="none"/>
        </g>
        <g id="d10-wall">
          <rect x="1" y="1" width="48" height="48" fill="#494746"/>
          <rect x="1" y="1" width="48" height="48" fill="url(#d10-cut)"/>
          <path fill="#aaa7a4" d="M4 38L19 12 24 21 30 8 46 38Z"/>
          <path fill="#090909" d="M19 12L24 21 16 38H10ZM30 8L46 38H32Z"/>
          <path fill="#eeeae4" d="M12 24L19 12 24 21 19 19ZM23 24L30 8 38 23 31 17 31 21Z"/>
        </g>
        <g id="d10-home">
          <rect x="1" y="1" width="48" height="48" fill="#090909" stroke="#eeeae4" stroke-width="2"/>
          <path fill="none" stroke="#eeeae4" stroke-width="3" d="M7 24L25 9L43 24M13 21V38H37V21M25 38V27"/>
        </g>
        <g id="d10-rover">
          <path fill="#090909" d="M3 12H47V44H3Z"/>
          <path stroke="currentColor" stroke-width="2" d="M16 15V7"/>
          <circle cx="16" cy="7" r="2.8" fill="currentColor"/>
          <path fill="currentColor" d="M6 18L12 13H37L44 18V32H6Z"/>
          <path fill="#090909" d="M13 17H37V27H13Z"/>
          <path stroke="#eeeae4" stroke-width="3" d="M20 19V25M30 19V25"/>
          <rect x="4" y="33" width="42" height="10" rx="5" fill="#090909" stroke="currentColor" stroke-width="2"/>
          <path stroke="currentColor" stroke-width="4" d="M11 36V40M20 36V40M30 36V40M39 36V40"/>
        </g>
      </defs>
    </svg>
    ${mast}
    <div class="fields">
      ${maze('A', '...###S.')}
      ${maze('B', '..###.S#')}
    </div>
    <div class="keys" hidden>
      <button type="button" data-key="R">Right →</button>
      <button type="button" data-key="D">Down ↓</button>
      <button type="button" data-key="undo">Undo</button>
      <button type="button" data-key="reset">Reset</button>
    </div>
    <figcaption aria-live="polite" aria-atomic="true">Striped ice blocks the way. A can drive right past home. B has a wall there.</figcaption>
  </figure>`);
}
