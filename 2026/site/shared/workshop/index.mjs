import { readFileSync } from 'node:fs';
import { landscape } from './landscape.mjs';

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
// Use exactly the pixels and inks that Blood draws in the Day 12 shader.
const type = read('../../../day12/workshop/type.blood.in');
const glyphs = new Map(Array.from(type.matchAll(/'([A-Z0-9])' => \[([\d,]+)\]/g),
  ([,ch,rows]) => [ch, rows.split(',').map(Number)]));

function letters(text) {
  let path = '';
  for (const [i,ch] of [...text.toUpperCase()].entries()) {
    if (ch === ' ') continue;
    glyphs.get(ch).forEach((bits,y) => {
      for (let x=0;x<5;x++) if (bits & (16 >> x)) path += `M${6*i+x} ${y}h1v1h-1Z`;
    });
  }
  return path;
}

const projects = {
  '04': {
    name:'Perilous Pier', caption:'North Pole Port',
    guide:'A printer repeats a short sequence of colours. Replace a missing stripe with ? and watch the ship take on the repaired cargo. Choose a period to see which stripes would share a slot.',
    keys:[['Space','Play or stop the repaired strip'],['← →','Change the candidate period']],
    actions:['#play','#minus','#plus']
  },
  '05': {
    name:'Midnight Diner', caption:'Rhythmic Factory',
    guide:'Pick the last two digits of a target in the atlas. Play its shortest route from zero or press the microwave keys yourself. Switch to the ÷5 proof to see how pairs of keys build any value up to 1999.',
    keys:[['Space','Play or pause the route'],['← →','Go back or advance one press']],
    actions:['.play','.back','.step-btn']
  },
  '07': {
    name:'Caldera', caption:'Lava Flows',
    guide:'Each point is an equation. Select a loop and change the circulation to see what stays fixed. To follow the whole solution from the first discarded equation, choose Replay. Drag the graph to pan and use + or − to zoom.',
    keys:[['Space','Play or pause the current phase'],['← →','Go back or advance one step']],
    actions:['#play','#back','#next']
  },
  '08': {
    name:'Follow the fold', caption:'Word Pass',
    guide:'Pick a letter and follow the red path down the bars. Each bar holds the letters that travelled together. The diamond marks the seed.',
    keys:[['Tab','Move between examples and letters'],['Space','Select the focused letter']]
  },
  '09': {
    name:'Continuity', caption:'Peaceful Parlor',
    guide:'Turn the switches to make one continuous route through every tile. The powered path lights up in red. Try to match the minimum turn count shown as par.',
    keys:[['← →','Turn a focused switch left or right'],['Shift + click','Reverse the turn']]
  },
  '11': {
    name:'Counting backwards', caption:'Sprawling Warehouse',
    guide:'Work from the target back to the first instruction. The red line counts inputs strictly below the cut. Slide it through the bins to see the rank change.',
    keys:[['← →','Step between instructions'],['Space','Return to the target']],
    actions:['#start','#earlier','#later']
  }
};

function head(day, old) {
  const { name, caption, guide, keys, actions = [] } = projects[day];
  const width = name.length*6-1;
  const picture = landscape(day, letters);
  const motion = day==='04' ? old.match(/<button id="motion"[^]*?<\/button>/)[0] : '';
  const source = day==='07' ? `<div class="recording">${old.match(/<select id="source"[^]*?<\/select>/)[0]}<button id="replay">↻ Replay</button></div>` : '';
  const status = day==='09' ? old.match(/<span id="status"[^]*?<\/span>/)[0] : '';
  return `<header class="bench" data-actions="${actions.join(' ')}">
    <div class="masthead">
      <strong>Advent of Blood</strong><span>${day} / 12</span>
      <small>${caption} / 2026</small>
      ${motion}
      <button id="guide" aria-haspopup="dialog">Guide</button>
      <button id="expand" aria-label="Fullscreen" hidden>Fullscreen</button>
    </div>
    <div class="panorama">
      <div class="nameplate">
        <h1 aria-label="${name}"><svg preserveAspectRatio="xMidYMid meet" viewBox="0 0 ${width} 7" aria-hidden="true" style="max-width:${width*6}px"><path d="${letters(name)}"/></svg></h1>
      </div>
      <div class="vista" aria-hidden="true">${picture}</div>
    </div>
    <dialog aria-labelledby="guide-title">
      <form method="dialog"><button>Close</button></form>
      <h2 id="guide-title">${name}</h2>
      <p>${guide}</p>
      <dl>${[...keys,['?','Open this guide'],['Esc','Close the guide']].map(([key,text])=>`<dt>${key}</dt><dd>${text}</dd>`).join('')}</dl>
      ${actions.length ? '<small>Use shortcuts when no control has focus.</small>' : ''}
    </dialog>
  </header>${source}${status}`;
}

// Only the site edition replaces the original presentation. Keep each
// standalone project's controls, app code, embedded Wasm and licence intact.
export function workshop(day, html) {
  if (!projects[day]) return html;
  const colors = ['INK','PAPER','RED','MUTED','RULE'].map(name=>{
    const hex = type.match(new RegExp('const '+name+': u32 = 0x([0-9a-f]{6})'))[1];
    return '--'+name.toLowerCase()+':#'+hex;
  });
  const style = `:root {${colors.join(';')}}\n${read('bench.css')}\n${read('../../day'+day+'/app.css')}`;
  const original = day==='04' ? /<link rel="stylesheet" href="\/assets\/desk\.css">/ : /<style>[^]*?<\/style>/;
  if (html.search(original)<0 || !html.includes('<header>')) throw Error('Check Day '+day+' app shell');
  if (day==='07' && !html.includes("hasAttribute('data-workshop')"))
    throw Error('Rebuild Caldera with site/prepare.sh for the workshop renderer');
  if (day==='08' || day==='11') html = html.replace(/<h1>.*?<\/h1>/, '');
  if (day==='09') html = html.replace('Powered traces glow mint.', 'Powered traces glow red.')
    .replace('Choose the turn direction below the board', 'Choose the turn direction');
  return html
    .replace('<html lang="en">', `<html lang="en" data-workshop="${day}">`)
    .replace(/<title>.*?<\/title>/, `<title>${projects[day].name} · Advent of Blood</title><meta name="theme-color" content="#090909">`)
    .replace(original, () => `<style>${style}</style>`)
    .replace(/<header>[^]*?<\/header>/, old => head(day, old)+`<script>${read('bench.js')}</script>`);
}
