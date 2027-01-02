import { days, dial, stamp, tilt } from '../shared/edition.mjs';
import { pack } from '../shared/pack.mjs';
import { existsSync, readFileSync, mkdirSync, writeFileSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const read = name => readFileSync(name, 'utf8');
const output = '../../.blood/site/studies';
mkdirSync(output, { recursive: true });
const stamps = days.map(([name],i) => `<button data-day="${i+1}" style="--tilt:${tilt(i)}deg">
  ${stamp(i)}<span class="label">${name}</span></button>`).join('');
const html = read('index.html')
  .replace('<!-- stamps -->', () => stamps)
  .replace('<!-- dial -->', () => dial());
const data = `const days = ${JSON.stringify(days)};
const total = days.reduce((sum, day) => sum + day[1], 0);
const pad = n => String(n).padStart(2,'0');
const time = ns => (ns/1000).toFixed(3);
`;
let page = pack(html, read('styles.css'), data + read('studies.js'));
// Keep the real puzzle data confined to the existing Day 12 build.
const workshop = '../../.blood/day12/browser/public/index.html';
if (existsSync(workshop)) {
  copyFileSync(workshop, output + '/workshop.html');
} else {
  page = page.replace(/<a id="play".*?<\/a>/, '');
  console.warn('No workshop link. Run day12/workshop/web/build.sh from 2026 and rebuild to include it.');
}
writeFileSync(output + '/index.html', page);
console.log(fileURLToPath(new URL(output + '/index.html', import.meta.url)));
