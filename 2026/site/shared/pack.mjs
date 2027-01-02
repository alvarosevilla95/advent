import { readFileSync } from 'node:fs';

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');

// The same local fonts, print and styles are used by both editions.
export function pack(html, styles, script) {
  const css = read('base.css').replace(/url\((fonts\/[^)]+)\)/g, (_, file) => {
    const data = readFileSync(new URL(file, import.meta.url)).toString('base64');
    return 'url(data:font/woff2;base64,' + data + ')';
  });
  return html
    .replace('/* styles */', () => css + '\n' + styles)
    .replace('// code', () => read('woodcut.js') + '\n' + script)
    .replace('<!-- license -->', () => '<!--\n' + read('fonts/OFL.txt') + '\n-->');
}
