// The plates share a set of printing blocks. Give each impression its own
// local fragment IDs so the figures also work on hidden chapters.
export const repeat = (n, fn) => Array.from({length:n}, (_,i) => fn(i)).join('');

export function winter(id, moonX, moonY, radius) {
  const star = i => `M${(i * 97) % 760} ${(i*71+i*i*17)%119}h${i%3+1}`;
  return `<defs>
    <pattern id="${id}-grain" width="71" height="49" patternUnits="userSpaceOnUse">
      <path stroke="#090909" stroke-width="1.3" opacity=".62" d="${repeat(96,i=>`M${(i*13)%71} ${(i*i*19+i*13)%47}h${1+i%4}`)}"/>
      <path stroke="#eeeae4" opacity=".43" d="${repeat(30,i=>`M${(i*31)%71} ${(i*19)%49}h1.5`)}"/>
    </pattern>
    <pattern id="${id}-cut" width="6" height="6" patternUnits="userSpaceOnUse">
      <path stroke="#aaa7a4" stroke-width="1.4" d="M-1 1l2-2M0 6l6-6M5 7l2-2"/>
    </pattern>
    <g id="${id}-pine">
      <path stroke="currentColor" stroke-width="4" d="M0-119V0"/>
      <path fill="currentColor" d="M0-131l8 31-5-3 10 25-8-6 13 31-9-6 15 31-12-7 16 25L0-18l-28 8 15-25-10 6 15-32-9 7 12-31-7 5 9-24-4 2Z"/>
      <path fill="#494746" d="M0-127l6 21-4-1 8 24-7-4 10 28-9-5 14 29-10-5 15 25-23-6Z"/>
      <path stroke="#090909" stroke-width="2" d="M0-104l-8 11m9 5 10 15M0-73l-13 13m14 8 18 18M-2-39l-22 21"/>
      <path stroke="#aaa7a4" stroke-width="2" d="M-2-120l-5 17m4 9-8 13m6 10-11 15m9 8-14 17m10 4-14 15"/>
    </g>
  </defs>
  <circle cx="${moonX}" cy="${moonY}" r="${radius}" fill="#ff4258"/>
  <path stroke="#eeeae4" stroke-width="1.7" d="${repeat(143,star)}"/>
  <path stroke="#eeeae4" stroke-width="1.6" d="M90 25h12m-6-6v12M450 42h10m-5-5v10M674 22h8m-4-4v8"/>`;
}

export function pines(id, x, y, step, count, size=1, ink='#494746') {
  return repeat(count,i => {
    const scale = size*(0.45 + ((i*37+i*i*13+x)%31)/56);
    return `<use href="#${id}-pine" color="${ink}" transform="translate(${x+i*step} ${y}) scale(${scale.toFixed(2)})"/>`;
  });
}

export function grain(id, height) {
  return `<path fill="url(#${id}-grain)" d="M0 0h760v${height}H0z"/>`;
}
