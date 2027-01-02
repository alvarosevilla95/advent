import { recording } from './recording.mjs';
import { winter, pines, grain, repeat } from './winter.mjs';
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

function train(name, column, initial, max) {
  const id = 'd01-' + name;
  const slope = 'M0 104L79 68l51 14 52-33 99 58 105-31 19 9 107-29 47 38 101-36 36 11 65-18v93H0Z';
  const wheel = x => `<g transform="translate(${x} 149)">
    <circle r="11" fill="#090909" stroke="#eeeae4" stroke-width="3"/>
    <path class="spokes" d="M0-10V10M-10 0H10M7-7L-7 7M-7-7L7 7" stroke="#aaa7a4" stroke-width="1.8"/>
    <circle r="4" fill="#ff4258"/>
  </g>`;
  return `<svg aria-hidden="true" viewBox="0 0 760 183">
    ${winter(id,name==='ties'?284:569,83,65)}
    <path fill="#494746" d="${slope}"/>
    <path fill="url(#${id}-cut)" d="${slope}"/>
    ${pines(id,0,148,22,36,.91)}
    ${pines(id,4,156,36,22,1.07,'#090909')}
    <g transform="translate(108 0)">
      <path fill="#090909" d="M0 144V75h25V46h8v30h64v68z"/>
      <path fill="#eeeae4" d="M-12 80L21 51l51 4 27 22-57 4-21-22L0 80z"/>
      <path stroke="#aaa7a4" stroke-width="3" d="M-4 79l25-23 26 24h52M8 98h26m17 0h37"/>
      <path stroke="#494746" stroke-width="2" d="M0 103h96M0 109h96M0 115h96M0 121h96M0 127h96M0 133h96M0 139h96"/>
      <path stroke="#aaa7a4" stroke-width="2" d="M0 78v65h96v-65M44 80v64M7 141v-32h23v32" fill="none"/>
      <path fill="#ff4258" d="M8 84h12v10H8zm15 0h11v10H23zm28 0h11v10H51zm16 0h11v10H67z"/>
    </g>
    <path d="M0 143L97 139L146 144L183 141L306 145L531 138L760 144v32H0Z" fill="#090909"/>
    <path d="M0 143L97 139L146 144L183 141L306 145L531 138L760 144" fill="none" stroke="#aaa7a4" stroke-width="3"/>
    <path stroke="#aaa7a4" stroke-width="3" d="M0 161H760"/>
    <path stroke="#494746" stroke-width="6" stroke-dasharray="7 6" d="M0 166H760"/>
    <path class="rail" d="M0 174H760" pathLength="${max}" stroke="#ff4258" stroke-width="3" stroke-dasharray="${initial} ${max}"/>
    <g class="engine" transform="translate(${8*column},0)">
      <path fill="none" stroke="#aaa7a4" stroke-width="5" d="M8 140H286"/>
      ${repeat(2,i=>`<g transform="translate(${5+i*82} 0)">
        <path fill="${i?'#eeeae4':'#ff4258'}" d="M0 102H72V138H0z"/>
        <path stroke="#090909" stroke-width="3" opacity=".65" d="${repeat(11,j=>`M${6+j*6} 106V135`)}"/>
        <path stroke="#eeeae4" stroke-width="4" d="M-1 101h74"/>
        <path fill="#090909" d="M27 113h18v12H27z"/>
      </g>`)}
      <path fill="#090909" stroke="#eeeae4" stroke-width="3" d="M170 88H218V105H272L278 134H170Z"/>
      <path fill="#ff4258" d="M167 81h54v8h-54zM173 113h42v19h-42zM219 107h54v16h-54zM252 106V86h-5V75h25v11h-5v20zM276 136l18 17h-17z"/>
      <path fill="#eeeae4" d="M179 94h12v15h-12zM195 94h12v15h-12zM228 101V94h10v7zM248 78h23v4h-23z"/>
      <path stroke="#090909" stroke-width="4" d="M225 106v18m22-18v18m16-18v18"/>
      ${[19,62,101,144,188,216,243,266].map(wheel).join('')}
      <path stroke="#ff4258" stroke-width="4" d="M188 149l28-4h27l23 4"/>
      <path fill="#aaa7a4" d="M259 71l-8-12-24-2-16-10 22-3-35-5-21-15 33 7-11-12 40 15-9 5 29 10 5 12z"/>
      <path fill="url(#${id}-cut)" d="M264 63l-58-12-32-25 38 6-18-19 53 14-7 14 24 5z"/>
    </g>
    ${grain(id,163)}
  </svg>`;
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
    ${train(name, column, initial, max)}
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
