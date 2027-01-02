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
      <use class="vehicle" href="#d10-rover"/>
    </svg>
  </div>`;
}

export function render(html) {
  return html.replace('<!-- radio -->', `<figure class="radio">
    <svg width="0" height="0" aria-hidden="true" style="position:absolute">
      <defs>
        <g id="d10-ice">
          <rect x="1" y="1" width="48" height="48" rx="3" fill="#24485d"/>
          <path d="M6 20L20 6M7 27L13 21M35 44L44 35" stroke="#386079" stroke-width="1.6"/>
          <circle cx="25" cy="25" r="2" fill="#90c8db"/>
        </g>
        <g id="d10-wall">
          <path fill="#4e86a2" d="M1 8L6 1H45L49 7V45L45 49H6L1 44Z"/>
          <path fill="#b8dcee" d="M1 8L6 1H45L49 7V37L43 42H7L1 37Z"/>
          <path fill="none" stroke="#e5f9ff" stroke-width="3" d="M4 17V9L8 4H42"/>
          <path fill="#8bbbd7" d="M21 30L31 14L38 24L32 33ZM8 24L14 15L20 20L16 27Z"/>
          <path fill="#d6f4ff" d="M21 30L31 14L32 24ZM8 24L14 15L15 21Z"/>
        </g>
        <g id="d10-home">
          <rect x="2" y="2" width="46" height="46" rx="5" fill="#164845" stroke="#73f5c8" stroke-width="2"/>
          <path fill="none" stroke="#73f5c8" stroke-width="3" d="M9 25L25 11L41 25M15 23V37H35V23M25 37V28"/>
        </g>
        <g id="d10-rover">
          <ellipse cx="25" cy="41" rx="19" ry="5" fill="#122432"/>
          <path fill="#0a1922" d="M8 22H42V41H33V36H17V41H8Z"/>
          <path stroke="#ffe19c" stroke-width="2" d="M19 15V6"/>
          <circle cx="19" cy="6" r="3" fill="#ffe19c"/>
          <path fill="currentColor" d="M10 18L15 12H34L40 18V35L36 38H14L10 35Z"/>
          <path fill="#ffefd6" d="M22 12H28L30 19H20Z"/>
          <rect x="12" y="20" width="26" height="13" rx="4" fill="#101f2c"/>
          <path stroke="#d3ffff" stroke-width="4" d="M19 24V29M31 24V29"/>
        </g>
      </defs>
    </svg>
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
    <figcaption aria-live="polite" aria-atomic="true">Light blue ice blocks the way. A can drive right past home. B has a wall there.</figcaption>
  </figure>`);
}
