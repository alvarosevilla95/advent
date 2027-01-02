import { recording } from './recording.mjs';
import assert from 'node:assert/strict';

// Read both leaderboards from the recording. Crop the key legend and let
// the browser fit the panels to the reader's screen, including phones.
export function inventory(name) {
  return recording(name).map(({at,lines}, i) => {
    const [,scan,total,last] = lines[8].match(/(\d+)\/(\d+) scanned.*Last (\S+)/);
    assert.equal(Number(scan), i);
    assert.equal(Number(total), name==='ties' ? 4 : 21);
    const boards = [4,43].map(start => {
      const part = n => lines[n].slice(start, start+33).trim();
      const rows = [13,14,15].map(n=>{
        const text = part(n);
        if (text==='···') return null;
        const [,id,count] = text.match(/^(#\d+)\s+\S+\s+(\d+)$/);
        return [id, Number(count)];
      });
      return {rows, answer: part(17).split(/\s+/).at(-1)};
    });
    return {at, last, boards, column:lines[5].indexOf('▐')-2};
  });
}

function panel(name) {
  const frames = inventory(name);
  const tie = name === 'ties';
  const initial = tie ? 3 : 13;
  const {last, boards, column} = frames[initial];
  const max = frames.length-1;
  const columns = boards.map(({rows,answer},k) => `<div class="ranking">
    <b>${k?'Least':'Most'} common</b>
    ${rows.map(([id,count])=>`<div class="entry"><span>${id}</span><i style="width:${100*count/boards[0].rows[0][1]}%"></i><span>${count}</span></div>`).join('')}
    <div>Part ${k+1}<b>${answer}</b></div>
  </div>`).join('');
  return `<figure class="express destination" id="${tie?'try-01':'sample-01'}" data-reel="${name}">
    <script type="application/json">${JSON.stringify(frames).replaceAll('<','\\u003c')}</script>
    <div class="manifest"><b>North Pole Express</b><span>${initial}/${max} scanned</span></div>
    <svg aria-hidden="true" viewBox="0 0 760 66">
      <path d="M0 58H760" stroke="#374358" stroke-width="6" stroke-dasharray="4 4"/>
      <path class="rail" d="M0 58H760" pathLength="${max}" stroke="#76debe" stroke-width="6" stroke-dasharray="${initial} ${max}"/>
      <g class="engine" transform="translate(${10*column},0)" fill="#ffbe76">
        <path d="M5 21h40v16H5zM65 21h40v16H65zM120 14h30v23h-30zM150 25h23l7 12h-30zM165 12h10v14h-10z"/>
        <path d="M130 19h10v8h-10z" fill="#101317"/>
        <path d="M45 31h20m40 0h15" stroke="#ffbe76" stroke-width="2"/>
        <g fill="#abb0b8">${[15,35,75,95,125,145,165].map(x=>`<circle cx="${x}" cy="43" r="4"/>`).join('')}</g>
      </g>
    </svg>
    <div class="boards">${columns}</div>
    <div class="transport" hidden>
      <button class="play" type="button">${tie?'Scan #405':'Play from start'}</button>
      <input type="range" aria-label="Containers scanned, ${tie?'tie':'public example'}" min="0" max="${max}" value="${initial}">
      <button class="reset" type="button">Back to ${initial}</button>
    </div>
    <figcaption>Last ${last} · ${tie?'One container left':'The same ID appears on both boards'}</figcaption>
  </figure>`;
}

export function render(html) {
  return html.replace('<!-- ties -->',()=>panel('ties')).replace('<!-- express -->',()=>panel('express'));
}
