// The run is a recording. Each chart row carries its original length in ns.
const rows = [...document.querySelectorAll('#times a')];
const ends = [];
for (const row of rows) ends.push((ends.at(-1) ?? 0) + Number(row.dataset.ns));
const finish = ends.at(-1);
const byId = id => document.getElementById(id);
const replay = byId('replay');
const step = byId('step');
let elapsed = finish;
let frame;
let activeDay;
let completedDays;

function seek(ns) {
  elapsed = ns;
  byId('arc').setAttribute('stroke-dasharray', ns+' 1200000');
  byId('hand').setAttribute('transform', 'rotate('+(120+ns*.0003)+' 250 250)');
  byId('counter').textContent = (ns / 1000).toFixed(3);
  // The hand can be in Day 10 while only nine days are complete. In that
  // case the next keyboard step must land on the end of Day 10.
  const i = ns ? ends.findIndex(end => ns <= end) : -1;
  const completed = i < 0 ? 0 : ns === ends[i] ? i+1 : i;
  if (completedDays !== completed) {
    completedDays = completed;
    const label = completed ? String(completed).padStart(2, '0')+' · '+
      rows[completed-1].querySelector('strong').textContent : '00 · Start';
    step.value = completed;
    const total = (completed ? ends[completed-1] : 0) / 1000;
    step.setAttribute('aria-valuetext', label + ', ' + total.toFixed(3) + ' microseconds elapsed');
    byId('split').textContent = label;
  }
  if (activeDay !== i) {
    activeDay = i;
    byId('current').textContent = i < 0 ? 'Start' : 'Day '+String(i+1).padStart(2, '0');
    rows.forEach((row,index) => row.classList.toggle('active', index === i));
  }
}

function pause() {
  cancelAnimationFrame(frame);
  frame = undefined;
  replay.textContent = elapsed === finish ? 'Replay the run ↻' : 'Resume run →';
}
replay.addEventListener('click', () => {
  if (frame !== undefined) return pause();
  if (elapsed === finish) seek(0);
  const start = performance.now();
  const offset = elapsed;
  replay.textContent = 'Pause run Ⅱ';
  function tick(now) {
    // At 10,000× slower than real time, 1 ms of playback represents 100 ns.
    seek(Math.min(finish, offset + Math.round(Math.max(0, now-start)*100)));
    if (elapsed === finish) pause();
    else frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
});
step.addEventListener('pointerdown', pause);
step.addEventListener('input', () => {
  seek(ends[step.valueAsNumber - 1] ?? 0);
  pause();
});
const homeTitle = document.title;
function changePage() {
  if (location.hash !== '#run') pause();
  const title = document.getElementById(location.hash.slice(1))?.closest('.page')?.querySelector('h1');
  document.title = title ? title.innerText.replace(/\s+/g, ' ')+' · Advent of Blood' : homeTitle;
}
window.addEventListener('hashchange', changePage);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
});
seek(finish);
changePage();
replay.hidden = false;
step.parentElement.hidden = false;
printWorkshop(document.querySelector('#woodcut canvas'));
