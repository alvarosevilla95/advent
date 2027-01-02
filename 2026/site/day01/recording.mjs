// Read the two public asciicast v2 recordings written by monitor/record.blood.
// Decode only the cursor operations Blood emitted. The web layout supplies
// colours and replaces the original terminal key hints with playback controls.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

export function recording(name) {
  const data = readFileSync(new URL(name+'.cast', import.meta.url),'utf8');
  const [header, ...events] = data.trim().split('\n').map(line => JSON.parse(line));
  assert.deepEqual([header.version, header.width, header.height], [2,80,24]);
  const rows = Array.from({length:24}, () => Array(80).fill(' '));
  let x = 0, y = 0, last;
  function put(ch) {
    assert(x >= 0 && x < 80 && y >= 0 && y < 24);
    rows[y][x++] = last = ch;
  }
  const frames = [];
  for (const [seconds, type, text] of events) {
    assert.equal(type,'o');
    if (!text) continue;
    for (const [token, args, op] of text.replace('\x1b[?25l','').matchAll(/\x1b\[([\d;]*)([A-Za-z])|[\s\S]/gu)) {
      if (!op) {
        if (token === '\n') y++;
        else if (token === '\r') x=0;
        else if (token === '\b') x--;
        else { assert(token >= ' '); put(token); }
        continue;
      }
      const [n=1,m=1] = args ? args.split(';').map(Number) : [];
      switch(op) {
        case 'm': break;
        case 'H': y=n-1; x=m-1; break;
        case 'G': x=n-1; break;
        case 'd': y=n-1; break;
        case 'C': x+=n; break;
        case 'D': x-=n; break;
        case 'K': rows[y].fill(' ', x); break;
        case 'b': for(let i=0;i<n;i++) put(last); break;
        default: throw Error('Unknown terminal command '+token);
      }
    }
    frames.push({at: Math.round(seconds*1000), lines: rows.map(row=>row.join(''))});
  }
  return frames;
}
