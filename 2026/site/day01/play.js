for (const reel of document.querySelectorAll('#day-01 .express')) {
  const frames = JSON.parse(reel.querySelector('script').textContent);
  const tie = reel.dataset.reel === 'ties';
  const slider = reel.querySelector('input');
  const play = reel.querySelector('.play');
  const initial = slider.valueAsNumber;
  const spokes = reel.querySelectorAll('.spokes');
  const end = frames.length - 1;
  let timer;
  let index;
  let fromStart = true;
  function show(i) {
    const {last, boards, column} = frames[i];
    index = i;
    slider.value = i;
    reel.querySelector('.manifest span').textContent = i+'/'+end+' scanned';
    reel.querySelector('.rail').setAttribute('stroke-dasharray',i+' '+end);
    const distance = 8 * column;
    reel.querySelector('.engine').setAttribute('transform','translate('+distance+',0)');
    const rotation = distance / 11 * 180 / Math.PI;
    for (const axle of spokes) axle.setAttribute('transform','rotate('+rotation+')');
    reel.querySelectorAll('.ranking').forEach((panel,k) => {
      panel.querySelectorAll('.entry').forEach((entry,j) => {
        const [id,count] = boards[k].rows[j] || ['···',0];
        entry.firstElementChild.textContent = id;
        entry.lastElementChild.textContent = count || '';
        entry.classList.toggle('latest', id===last);
        entry.querySelector('i').style.width = count ? 100*count/boards[0].rows[0][1]+'%' : '0%';
      });
      panel.querySelector(':scope > div:last-child > b').textContent = boards[k].answer;
    });
    const note = tie && i===end ? 'Two identical products' :
      i===13 ? 'The same ID appears on both boards' : i===end ? 'Complete' :
      end-i===1 ? 'One container left' : (end-i)+' containers left';
    reel.querySelector('figcaption').textContent = (i?'Last '+last:'Ready')+' · '+note;
    slider.setAttribute('aria-valuetext',i+' of '+end+(i?', last '+last:''));
    play.textContent = tie ? i===end ? 'Rewind' : 'Scan '+frames[i+1].last :
      timer ? 'Pause' : i===end || fromStart ? 'Play from start' : 'Play';
  }
  function stop(i) {
    clearTimeout(timer);
    timer = undefined;
    show(i);
  }
  function advance(i) {
    if (i===end) return stop(end);
    timer = setTimeout(()=>advance(i+1), frames[i+1].at-frames[i].at);
    show(i);
  }
  play.onclick = () => {
    if (tie) return show(index===end ? 0 : index+1);
    if (timer) return stop(index);
    const start = fromStart || index===end ? 0 : index;
    fromStart = false;
    advance(start);
  };
  slider.oninput = () => { fromStart = false; stop(slider.valueAsNumber); };
  reel.querySelector('.reset').onclick = () => { fromStart = true; stop(initial); };
  document.addEventListener('visibilitychange',()=>{ if(document.hidden && timer) stop(index); });
  window.addEventListener('hashchange',()=>{ if(timer) stop(index); });
  reel.querySelector('.transport').hidden = false;
  show(initial);
}
