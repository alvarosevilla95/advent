import { existsSync, readFileSync, mkdirSync, writeFileSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const read = name => readFileSync(name, 'utf8');
const output = '../../.blood/site/studies';
mkdirSync(output, { recursive: true });
const css = read('styles.css').replace(/url\((fonts\/[^)]+)\)/g, (_, file) =>
  'url(data:font/woff2;base64,' + readFileSync(file).toString('base64') + ')');
let page = read('index.html')
  .replace('/* styles */', () => css)
  .replace('// code', () => read('woodcut.js') + '\n' + read('studies.js'))
  .replace('<!-- license -->', () => '<!--\n' + read('fonts/OFL.txt') + '\n-->');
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
