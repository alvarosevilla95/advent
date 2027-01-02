// Independently reconstruct every expected leaderboard from the recorded IDs.
import assert from 'node:assert/strict';
import { inventory } from './chapter.mjs';

export function checkTrains() {
  for (const name of ['ties','express']) {
    const frames = inventory(name);
    const ids = name==='ties' ? [951,122,723,405] :
      [57,57,55,57,76,78,57,45,43,78,43,76,43,78,57,45,57,76,43,43,76];
    assert.equal(frames.length, ids.length+1);
    const counts = new Map();
    for (const [i,{at,boards,last,column}] of frames.entries()) {
      assert.equal(column, Math.floor(58*Math.floor(1000*i/ids.length)/1000));
      if (i) {
        assert(at > frames[i-1].at);
        assert.equal(last,'#'+ids[i-1]);
        counts.set(last, (counts.get(last) || 0)+1);
      }
      for (const [k,board] of boards.entries()) {
        const best = [...counts].sort((a,b) => k?a[1]-b[1]:b[1]-a[1]).slice(0,3);
        assert.deepEqual(board.rows.filter(Boolean),best);
        const answer = best.reduce((n,[id])=>n*Number(id.slice(1)),1);
        assert.equal(board.answer,i===ids.length?String(answer):'pending');
      }
    }
  }
}
