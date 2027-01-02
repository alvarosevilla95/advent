// Run after the build. Check the artifact against the recorded run and source tree.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = file => readFileSync(new URL(file, root), 'utf8');
const standalone = process.argv.includes('--standalone');
const folder = '.blood/site/'+(standalone ? 'standalone/' : 'public/');
const files = readdirSync(new URL(folder, root)).sort();
assert.deepEqual(files, standalone ? ['index.html'] : ['index.html','workshop.html']);
const page = read(folder+'index.html');
const matches = pattern => Array.from(page.matchAll(pattern), m=>m[1]);
const ids = matches(/\bid="([^"]+)"/g);
const targets = new Set(ids);
assert.equal(ids.length, targets.size);
for (const hash of matches(/href="#([^"]+)"/g)) assert(targets.has(hash), hash);
const filesLinked = matches(/href="https:\/\/github.com\/alvarosevilla95\/advent\/blob\/master\/2026\/([^"#]+)/g);
for (const file of filesLinked) assert(existsSync(new URL(file, root)), file);
assert.equal(filesLinked.filter(file => file.endsWith('.blood')).length, 12);
assert.equal(ids.filter(id=>/^day-\d+$/.test(id)).length, 12);

const recorded = read('SECOND_ADVENT.md').split('## The whole Advent')[1]
  .match(/^\d+(?: \d+){11}$/m)[0].split(' ').map(Number);
const splits = matches(/data-ns="(\d+)"/g).map(Number);
assert.deepEqual(splits, recorded);
assert.equal(splits.reduce((a,b)=>a+b), 896833);
assert(page.includes('id="counter">896.833</span>'));
assert.equal(page.includes('href="workshop.html"'), !standalone);
assert(!page.includes('const input = decode('));
if (!standalone) {
  const workshop = read(folder+'workshop.html');
  assert.equal(workshop, read('.blood/day12/browser/public/index.html'));
  const input = readFileSync(new URL('inputs/day12.txt',root)).toString('base64');
  assert(!page.includes(input));
  assert(workshop.includes(`const input = decode("${input}")`));
}
console.log('Passed: twelve postcards, source links, recorded splits and '+files.join(', '));
