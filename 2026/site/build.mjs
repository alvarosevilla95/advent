import { existsSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { days, total, time, pad, stamp, tilt, dial } from './shared/edition.mjs';
import { pack } from './shared/pack.mjs';
import { essay } from './day12/chapter.mjs';
import { chapters } from './chapters.mjs';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const read = file => readFileSync(file, 'utf8');
const standalone = process.argv[2] === '--standalone';
if (process.argv.length > (standalone ? 3 : 2)) throw Error('Usage: node site/build.mjs [--standalone]');
const output = '../.blood/site/' + (standalone ? 'standalone' : 'public');
const source = 'https://github.com/alvarosevilla95/advent/blob/master/2026';
const id = i => 'day-' + pad(i + 1);

function postcard([name, ns, story], i) {
  const [file, detail] = chapters[i];
  const day = pad(i + 1);
  const next = i === days.length-1 ? '<a href="#run">The run →</a>' :
    `<a href="#${id(i+1)}">Day ${pad(i+2)} →</a>`;
  const body = i === 11 ? essay(source, standalone) : `<p>${story}</p>
    <p>${detail}</p>`;
  return `<article class="page postcard" tabindex="-1" id="${id(i)}" aria-labelledby="title-${day}">
    <div class="letterhead">
      <div class="eyebrow">Day ${day} &nbsp; / &nbsp; December 2026</div>
      <h1 id="title-${day}">${name}</h1>
      <div class="postage" style="--tilt:${tilt(i)}deg">
        ${stamp(i)}
        <svg class="cancel" viewBox="0 0 150 92" aria-hidden="true">
          <g stroke="currentColor" fill="none" stroke-width="2">
            <circle cx="46" cy="46" r="43"/><circle cx="46" cy="46" r="38"/>
            <path d="M12 33H80M12 58H80M89 32q14-10 30 0t30 0M89 44q14-10 30 0t30 0M89 56q14-10 30 0t30 0"/>
          </g>
          <text x="46" y="50" fill="currentColor" text-anchor="middle" font-size="13">${day} DEC</text>
          <text x="46" y="73" fill="currentColor" text-anchor="middle" font-size="11">2026</text>
          <text x="46" y="27" fill="currentColor" text-anchor="middle" font-size="14">✳</text>
        </svg>
      </div>
    </div>
    ${body}
    <div class="links">
      <a href="${source}/day${day}/${file}">Blood source ↗</a>
      <a href="#run">${time(ns)} <span class="unit">µs</span> in the run</a>
    </div>
    <nav class="rule" aria-label="Chapter navigation">
      ${i ? `<a href="#${id(i-1)}">← Day ${pad(i)}</a>` : '<a href="#cover">← Cover</a>'}
      <a href="#chapters">All stamps</a>${next}
    </nav>
  </article>`;
}

const stamps = days.map(([name],i) => `<a href="#${id(i)}" style="--tilt:${tilt(i)}deg" aria-label="Day ${i+1}, ${name}">
  ${stamp(i)}<span class="label">${name}</span></a>`).join('');
const longest = Math.max(...days.map(([,ns]) => ns));
const times = days.map(([name, ns],i) => `<a href="#${id(i)}" data-ns="${ns}">
  <span>${pad(i+1)}</span><strong>${name}</strong><span class="track"><span style="width:${100*ns/longest}%"></span></span>
  <span>${time(ns)}</span></a>`).join('');
const page = read('index.html')
  .replaceAll('<!-- total -->', time(total))
  .replace('<!-- stamps -->', () => stamps)
  .replace('<!-- postcards -->', () => days.map(postcard).join('\n'))
  .replace('<!-- dial -->', () => dial())
  .replace('<!-- times -->', () => times);
const html = pack(page, read('site.css') + '\n' + read('day12/essay.css'),
  read('player.js') + '\n' + read('day12/walk.js'));

mkdirSync(output, {recursive:true});
if (!standalone) {
  const file = '../.blood/day12/browser/public/index.html';
  const puzzle = '../inputs/day12.txt';
  if (!existsSync(file) || !existsSync(puzzle)) {
    throw Error('Build day12/workshop/web/build.sh with inputs/day12.txt first, or run node site/build.mjs --standalone from 2026/.');
  }
  const workshop = read(file);
  const input = readFileSync(puzzle).toString('base64');
  if (!input || !workshop.includes(`const input = decode("${input}")`)) {
    throw Error('Rebuild the workshop with the current real Day 12 input.');
  }
  writeFileSync(output + '/workshop.html', workshop);
}
writeFileSync(output + '/index.html', html);
console.log(fileURLToPath(new URL(output + '/index.html', import.meta.url)));
