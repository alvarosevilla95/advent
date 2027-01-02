// Run after the build. Check the artifact against the recorded run and source tree.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';

import { checkTrains } from './day01/check.mjs';

checkTrains();
const root = new URL('../', import.meta.url);
const read = file => readFileSync(new URL(file, root), 'utf8');
const standalone = process.argv.includes('--standalone');
const folder = '.blood/site/'+(standalone ? 'standalone/' : 'public/');
const files = readdirSync(new URL(folder, root)).sort();
const extras = ['pier.html','midnight.html','airfield.jpg','airfield.mp4','caldera-public.html',
  'word-pass.html','continuity.html','relay.jpg','relay.mp4','counting-backwards.html','workshop.html'];
assert.deepEqual(files, standalone ? ['index.html'] : ['index.html',...extras].sort());
for (const file of files) {
  const stat = statSync(new URL(folder+file, root));
  assert(stat.size>0 && stat.size<25*1024*1024, file);
}
const page = read(folder+'index.html');
const matches = pattern => Array.from(page.matchAll(pattern), m=>m[1]);
for (const file of extras) {
  assert.equal(page.includes('"'+file+'"'), !standalone, file);
}
assert(!page.match(/<!-- (?:blood|[a-z-]+ -->)|@src\/|@root\//));
const ids = matches(/\bid="([^"]+)"/g);
const targets = new Set(ids);
assert.equal(ids.length, targets.size);
for (const hash of matches(/href="#([^"]+)"/g)) assert(targets.has(hash), hash);
const filesLinked = matches(/href="https:\/\/github.com\/alvarosevilla95\/advent\/blob\/master\/2026\/([^"#]+)/g);
for (const file of filesLinked) assert(existsSync(new URL(file, root)), file);
for (let day = 1; day <= 12; day++) {
  const folder = 'day'+String(day).padStart(2,'0')+'/';
  assert(filesLinked.some(file => file.startsWith(folder) && file.endsWith('.blood')), folder);
}
assert.equal(ids.filter(id=>/^day-\d+$/.test(id)).length, 12);
assert.equal(matches(/class="(essay)"/g).length, 12);

// Check the printed route independently of the generator. A turn in one
// room and a step across a seam both have to move by exactly one tile.
const points = page.match(/id="walk-path" points="([^"]+)"/)[1]
  .split(' ').map(pair => pair.split(',').map(Number));
assert.equal(points.length, 41);
assert.deepEqual(points[0], [5,125]);
assert.deepEqual(points.at(-1), [245,125]);
const starts = [0];
for (let i = 1; i < points.length; i++) {
  const [x,y] = points[i];
  const [u,v] = points[i-1];
  assert.equal(Math.abs(x-u)+Math.abs(y-v), 10);
  if (Math.floor(x/50) !== Math.floor(u/50) || Math.floor(y/50) !== Math.floor(v/50)) starts.push(i);
}
assert.deepEqual(starts, [0,7,14,19,24,29,34]);
assert.deepEqual(matches(/data-start="(\d+)"/g).map(Number), starts);
const pairs = matches(/data-points="([^"]+)"/g);
assert.deepEqual(pairs.map(pair => pair.split(' ').length - 1), [6,6,8,4,4,4]);
assert.equal(pairs[0], points.slice(0,7).map(([x,y])=>[x,y-100].join(',')).join(' '));
assert.equal(matches(/href="(workshop.html)"/g).length, standalone ? 0 : 3);
const excerpts = [...page.matchAll(/class="source"><figcaption>.*?master\/2026\/([^"#]+)#L(\d+)".*?<pre><code>([\s\S]*?)<\/code><\/pre>/g)];
assert.equal(excerpts.length, matches(/class="(source)"/g).length);
assert.equal(new Set(excerpts.map(m=>m[1].split('/')[0])).size,12);
for (const [,file,line,excerpt] of excerpts) {
  const original=read(file).split('\n');
  const lines=excerpt.replace(/<\/?span(?: class="\w+")?>/g, '').replaceAll('&lt;','<').replaceAll('&amp;','&').split('\n');
  lines.forEach((text,i) => assert.equal(text.trimStart(),original[Number(line)-1+i].trimStart(),file));
}
const recorded = read('SECOND_ADVENT.md').split('## The whole Advent')[1]
  .match(/^\d+(?: \d+){11}$/m)[0].split(' ').map(Number);
const splits = matches(/data-ns="(\d+)"/g).map(Number);
assert.deepEqual(splits, recorded);
assert.equal(splits.reduce((a,b)=>a+b), 896833);
assert(page.includes('id="counter">896.833</span>'));

assert(!page.includes('const input = decode('));
if (!standalone) {
  const workshop = read(folder+'workshop.html');
  assert.equal(workshop, read('.blood/day12/browser/public/index.html'));
  const input = readFileSync(new URL('inputs/day12.txt',root)).toString('base64');
  for(const file of files.filter(f=>f.endsWith('.html')&&f!=='workshop.html')){
    const document = read(folder+file);
    assert(!document.includes(input), file);
    assert(!/<(?:script|link|img)\b[^>]*(?:href|src)="https?:/i.test(document),file);
  }
  assert(workshop.includes(`const input = decode("${input}")`));
}
console.log(`Passed: twelve chapters, both train recordings, 41 tiles, six door pairs, ${excerpts.length} Blood excerpts, recorded splits and `+files.join(', '));
