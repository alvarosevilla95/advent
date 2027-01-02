import { copyFileSync, existsSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { days, total, time, pad, stamp, tilt, dial } from './shared/edition.mjs';
import { pack } from './shared/pack.mjs';
import { apps, films, application } from './shared/experiences.mjs';
import { gallery, print } from './shared/playroom.mjs';
import { chapter } from './chapters.mjs';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const read = file => readFileSync(file, 'utf8');
const standalone = process.argv[2] === '--standalone';
if (process.argv.length > (standalone ? 3 : 2)) throw Error('Usage: node site/build.mjs [--standalone]');
const output = '../.blood/site/' + (standalone ? 'standalone' : 'public');
const source = 'https://github.com/alvarosevilla95/advent/blob/master/2026';
const id = i => 'day-' + pad(i + 1);

const chapters = await Promise.all(days.map((_,i) => chapter(pad(i+1),source,standalone)));

function postcard([name, ns], i) {
  const { file, body } = chapters[i];
  const day = pad(i + 1);
  const next = i === days.length-1 ? '<a href="#run">The run →</a>' :
    `<a href="#${id(i+1)}">Day ${pad(i+2)} →</a>`;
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
  .replace('<!-- night -->', () => print(11))
  .replace('<!-- gallery -->', () => gallery(standalone))
  .replace('<!-- postcards -->', () => days.map(postcard).join('\n'))
  .replace('<!-- dial -->', () => dial())
  .replace('<!-- times -->', () => times);
const html = pack(page,
  [read('site.css'), read('shared/essay.css'), read('shared/experiences.css'), ...chapters.map(c=>c.css)].join('\n'),
  [read('player.js'), read('shared/experiences.js'), ...chapters.map(c=>c.script)].join('\n')
);

mkdirSync(output, {recursive:true});
if (!standalone) {
  const file = '../.blood/day12/browser/public/index.html';
  const puzzle = '../inputs/day12.txt';
  const required = [file, puzzle,
    ...Object.entries(apps).filter(([day])=>day !== '04').map(([day,[,slug]])=>'../.blood/day'+day+'/'+slug+'.html'),
    ...Object.values(films).flatMap(([,slug])=>['jpg','mp4'].map(ext=>'../.blood/site/films/'+slug+'.'+ext))
  ];
  const missing = required.filter(path=>!existsSync(path));
  if (missing.length) {
    throw Error('Missing '+missing.join(', ')+'. Run site/prepare.sh with inputs/day12.txt, or node site/build.mjs --standalone from 2026/.');
  }
  const workshop = read(file);
  const input = readFileSync(puzzle).toString('base64');
  if (!input || !workshop.includes(`const input = decode("${input}")`)) {
    throw Error('Rebuild the workshop with the current real Day 12 input.');
  }
  for (const [day, [,slug]] of Object.entries(apps)) {
    writeFileSync(output+'/'+slug+'.html', application(day));
  }
  for (const [,slug] of Object.values(films)) {
    for (const ext of ['mp4','jpg']) {
      const name = slug+'.'+ext;
      copyFileSync('../.blood/site/films/'+name, output+'/'+name);
    }
  }
  writeFileSync(output + '/workshop.html', workshop);
}
writeFileSync(output + '/index.html', html);
console.log(fileURLToPath(new URL(output + '/index.html', import.meta.url)));
