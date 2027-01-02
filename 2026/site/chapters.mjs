import { readFileSync, existsSync } from 'node:fs';
import { experience } from './shared/experiences.mjs';

const sources = ['direct.blood', 'simd.blood', 'rays.blood', 'simd.blood', 'closure.blood', 'compact.blood', 'certificate.blood', 'runs.blood', 'endpoints.blood', 'anchors.blood', 'rank.blood', 'journey.blood'];
const read = file => readFileSync(file, 'utf8');

// A light print treatment for the constructs used in the quoted code.
const tokens = /(?<comment>\/\/[^\n]*)|(?<value>"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])'|\b(?:true|false|\d[\d_]*(?:[iuf]\d+)?)\b)|(?<keyword>@\w+|\b(?:pub|priv|fn|struct|enum|type|impl|let|mut|move|if|else|match|for|in|where|while|loop|continue|break|return|fail|fails|needs|requires|is|const|as)\b)|(?<type>\b(?:[A-Z]\w*|str|bool|[iuf]\d+)\b)/g;
function highlight(text) {
  return text.replace(tokens, (token, ...args) => {
    const groups = args.at(-1);
    const kind = Object.keys(groups).find(k => groups[k] !== undefined);
    return `<span class="${kind}">${token}</span>`;
  });
}

// Pull every code listing from the same checkout as the applications.
function listing(folder, file, start, end) {
  const lines = read('../'+folder+'/'+file).split('\n').slice(start-1, Number(end));
  if (lines.length !== end-start+1) throw Error('Check lines in '+folder+'/'+file);
  const indent = Math.min(...lines.filter(line=>line.trim()).map(line=>line.search(/\S/)));
  const text = lines.map(line=>line.slice(indent)).join('\n')
    .replaceAll('&','&amp;').replaceAll('<','&lt;');
  return `<figure class="source"><figcaption><span>Blood</span><a href="@src/${file}#L${start}">${file} · ${start} ↗</a></figcaption><pre><code>${highlight(text)}</code></pre></figure>`;
}

export async function chapter(day, source, standalone) {
  const folder = 'day'+day;
  const module = folder+'/chapter.mjs';
  const { render } = existsSync(module) ? await import('./'+module) : {};
  const draft = read(folder+'/essay.html');
  const body = (render ? render(draft, standalone) : draft)
    .replace(/<!-- blood:([\w./]+):(\d+)-(\d+) -->/g,
      (_, file, start, end) => listing(folder, file, start, end))
    .replace('<!-- experience -->', () => experience(day, standalone))
    .replaceAll('@src/', source+'/'+folder+'/')
    .replaceAll('@root/', source+'/')
    .replace(/<figure class="race-times">([\s\S]+?)<\/figure>/g, (figure, html) => {
      const [before,after] = Array.from(html.matchAll(/<b>([\d.,]+) /g), m=>Number(m[1].replaceAll(',','')));
      if (!before || !after) throw Error('Missing times for '+day);
      return figure.replace('class="race-times"', `class="race-times" style="--ratio:${after/before*100}%"`);
    });
  const play = folder+'/play.js';
  return {
    body, file:sources[Number(day)-1], css:read(folder+'/essay.css'),
    script:existsSync(play) ? `(() => {\n${read(play)}\n})();` : ''
  };
}
