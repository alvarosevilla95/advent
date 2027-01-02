// Typeset the two ends of a copy in the same ink, one block at a time.
function impressions() {
  let word = 'abcde';
  const blocks = [word];
  const steps = [];
  const controls = [];
  const inks = ['#9c2826', '#264f4b', '#843e17', '#393e63', '#71405c'];
  for (let n = 1; n <= 5; n++) {
    const block = Array.from(word.slice(n - 1, 2*n - 1));
    const start = word.length + 1;
    const x = i => 250 + (i - (n - 1)/2)*98;
    const tiles = block.map((letter, i) => {
      const j = n - 1 - i;
      return `<g fill="${inks[i]}">
        <text x="${x(i)}" y="26">${n+i}</text>
        <rect x="${x(i)-40}" y="37" width="80" height="68" rx="3"/>
        <rect x="${x(j)-40}" y="194" width="80" height="68" rx="3"/>
        <text x="${x(j)}" y="289">${start+j}</text>
        <g class="imprint"><text x="${x(i)}" y="88">${letter}</text><text x="${x(j)}" y="245">${letter}</text></g>
      </g>`;
    });
    const threads = block.map((_, i) => {
      const from = x(i), to = x(n - 1 - i);
      return `<path stroke="${inks[i]}" d="M${from} 104 C${from} 164 ${to} 135 ${to} 185"/><path fill="${inks[i]}" d="M${to} 195l-8-13h16z"/>`;
    });
    const reversed = block.reverse().join('');
    word += reversed;
    blocks.push(reversed);
    controls.push(`<label><input type="radio" name="d08-step" value="${n}"${n === 4 ? ' checked' : ''} aria-label="Step ${n}"><span>${n}</span></label>`);
    steps.push(`<div class="impression">
      <svg viewBox="0 0 500 300" aria-hidden="true" text-anchor="middle">
        ${tiles.join('')}
        <g fill="none" stroke-width="4">${threads.join('')}</g>
      </svg>
      <div>Step ${n} &nbsp;·&nbsp; Copy ${2*n-1}${n === 1 ? '' : ' → ' + n}<span class="append">Append ${reversed} at ${start}</span></div>
    </div>`);
  }
  return `<figure class="press">
    <div class="settings" role="radiogroup" aria-label="Choose a reversal"><b>Step</b>${controls.join('')}</div>
    <div aria-live="polite">${steps.join('')}</div>
    <figcaption>${blocks.join(" &nbsp;·&nbsp; ")}</figcaption>
  </figure>`;
}

export function render(html) {
  return html.replace('<!-- impressions -->', impressions());
}
