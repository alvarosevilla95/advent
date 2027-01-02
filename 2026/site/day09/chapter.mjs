// The six contact pairs in the same north, east, south, west order as Blood.
const tracks = {
   3: 'M30 0V14Q30 30 46 30H60',
   5: 'M30 0V60',
   6: 'M30 60V46Q30 30 46 30H60',
   9: 'M30 0V14Q30 30 14 30H0',
  10: 'M0 30H60',
  12: 'M30 60V46Q30 30 14 30H0'
};

function panel(masks, name) {
  const tiles = masks.map((mask, i) => `
    <g transform="translate(${60*(i%5)} ${60*Math.floor(i/5)})">
      <rect x="1" y="1" width="58" height="58" rx="6" fill="#173534" stroke="#668c7d"/>
      <circle cx="30" cy="30" r="24" fill="#0d2726" stroke="#668c7d" stroke-dasharray="2 4"/>
      <path d="${tracks[mask]}" fill="none" stroke="currentColor" stroke-width="7"/>
    </g>`).join('');
  return `<div><b>${name}</b>
    <svg viewBox="-24 -3 348 186" aria-hidden="true">
      ${tiles}
      <path d="M0 30h-16M300 150h16" stroke="currentColor" stroke-width="7"/>
      <g fill="#112320" stroke="currentColor" stroke-width="4">
        <circle cx="-16" cy="30" r="6"/><circle cx="316" cy="150" r="6"/>
      </g>
    </svg></div>`;
}

export function render(html) {
  // The hand-built first panel in continuity/panel.blood, in reading order.
  const open = [10,10,12,3,6, 12,5,9,10,5, 9,10,5,3,9];
  const linked = [10,10,12,6,12, 6,10,9,5,5, 3,10,10,9,3];
  return html.replace('<!-- wiring -->', `
    <figure class="paper-panel">
      ${panel(open, 'Open')}${panel(linked, 'Linked')}
      <figcaption>From IN go right twice, down, left twice, down, right three times, up twice, right and down twice to OUT.</figcaption>
    </figure>`);
}
