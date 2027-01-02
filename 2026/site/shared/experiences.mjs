import { readFileSync } from 'node:fs';
import { app as pier } from '../day04/chapter.mjs';
import { workshop, projects } from './workshop/index.mjs';
import { stamp } from './edition.mjs';

export const apps = {
  '04': ['Repair desk', 'pier', 'web', '#101f30', '#ffbd8d'],
  '05': ['Midnight Diner', 'midnight', 'lab', '#231622', '#fab5bc'],
  '07': ['Caldera', 'caldera-public', 'caldera', '#221816', '#f19265'],
  '08': ['Follow the fold', 'word-pass', 'trace', '#231618', '#ff8880'],
  '09': ['Continuity', 'continuity', 'continuity/web', '#102422', '#8ae3c9'],
  '11': ['Counting backwards', 'counting-backwards', 'desk', '#241a1c', '#f6dda4']
};
export const films = {
  '06': ['Obscured Airfield','airfield','film','22 seconds · Stereo'],
  '10': ['Polar Relay','relay','relay','15 seconds · Silent']
};

export function experience(day, standalone) {
  const [title,slug,path,ink,accent] = apps[day] || films[day];
  if (films[day] && !standalone) {
    return `<figure class="screening destination" id="try-${day}">
      <video preload="none" controls playsinline poster="${slug}.jpg" src="${slug}.mp4" aria-label="${title}, ${ink}"></video>
      <figcaption>${ink}${day==='10'?'<button hidden type="button">Pause at move 12</button>':''}
        <a href="${slug}.mp4" target="_blank" rel="noopener">Open film ↗</a></figcaption>
    </figure>`;
  }
  const link = standalone
    ? `<a href="https://github.com/alvarosevilla95/advent/tree/master/2026/day${day}/${path}">View the project ↗</a>`
    : `<button type="button" ${projects[day]?'class="bench-launch" ':''}aria-expanded="false" aria-controls="stage-${day}" hidden>Open here</button>
       <a href="${slug}.html" target="_blank" rel="noopener">New tab ↗</a>`;
  return `<figure class="showcase" style="--back:${apps[day]?ink:'#131b2a'};--light:${accent || '#b1ddec'}">
    <figcaption>
      ${stamp(Number(day)-1)}
      <div><span class="eyebrow">${standalone?'Source edition': 'Interactive'} · ${day}</span>
        <h2>${title}</h2>
        ${standalone ? '<p>The full edition includes this '+(films[day]?'film':'interactive demo')+'.</p>' : ''}
        <div class="launch">${link}</div>
      </div>
    </figcaption>
    <div id="stage-${day}"></div>
  </figure>`;
}

// An iframe opened directly from disk has an opaque origin. The child
// reports its height so the outer page can keep one scrollbar.
const resize = `<script>
if (parent !== window) addEventListener('load', () => {
  document.body.style.display = 'flow-root';
  document.body.style.minHeight = '0';
  // A reader scrolling over Caldera should not get stuck zooming its map.
  const map = document.querySelector('canvas#map');
  if (map) {
    map.style.touchAction = 'pan-y pinch-zoom';
    map.setAttribute('aria-label','Equation graph. Select a node or loop. Use the zoom controls or Ctrl or Command with the wheel.');
    map.addEventListener('wheel', event => {
      if (!event.ctrlKey && !event.metaKey) event.stopImmediatePropagation();
    }, {capture:true, passive:true});
  }
  new ResizeObserver(() => parent.postMessage({adventHeight:document.body.offsetHeight+2}, '*')).observe(document.body);
});
</script>`;
export function application(day) {
  const slug = apps[day][1];
  const html = day === '04' ? pier() : workshop(day, readFileSync('../.blood/day'+day+'/'+slug+'.html','utf8'));
  if (!html.includes('</title>')) throw Error('Missing app title for '+day);
  return html.replace('</title>', () => '</title>'+resize);
}
