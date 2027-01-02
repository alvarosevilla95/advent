;(() => {
  const farm = document.querySelector('#day-02 .farm');
  const slider = farm.querySelector('input');
  const play = farm.querySelector('.play');
  const caption = farm.querySelector('figcaption');
  const sails = farm.querySelector('.sails');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const lanes = Array.from(farm.querySelectorAll('.lane'), lane => ({
    lane, stops:lane.dataset.stops.split(',').map(Number),
    steps:lane.querySelector('.steps'), cost:lane.querySelector('.cost'),
    letters:Array.from(lane.querySelectorAll('.letters span')),
    wheels:lane.querySelectorAll('.bot use')
  }));
  let progress = 1;
  let frame = 0;
  let lastMove = -1;
  function draw(t) {
    progress = Math.max(0, Math.min(6, t));
    const at = reduced.matches ? Math.floor(progress) : progress;
    const move = Math.floor(at);
    if (reduced.matches && frame && lastMove === move) return;
    lastMove = move;
    const f = at - move;
    const fraction = f * f * (3 - 2 * f);
    for (const { lane, stops, steps, cost, letters, wheels } of lanes) {
      const distance = move === 6 ? 0 : stops[move+1] - stops[move];
      const d = stops[move] + fraction * distance;
      lane.style.setProperty('--position', d * 100 / 32 + '%');
      for (const wheel of wheels) wheel.setAttribute('transform', 'rotate('+d*225+')');
      const total = Math.round(d);
      steps.textContent = total + (total === 1 ? ' step' : ' steps');
      cost.textContent = distance ? letters[move].textContent + ' +' + distance : 'Done';
      letters.forEach((letter,i) => letter.className = i === move ? 'due' : i > move ? 'upcoming' : 'done');
    }
    sails.setAttribute('transform', 'rotate('+(31+at*80)+')');
    slider.value = at;
    const label = 'Move '+(f ? move+1 : move)+' of 6'+(f ? ' in progress' : '');
    slider.setAttribute('aria-valuetext', label);
    const summary = frame ? label : label+' · '+lanes.map(l=>l.steps.textContent).join(' / ');
    if (caption.textContent !== summary) caption.textContent = summary;
  }
  function seek(at) {
    cancelAnimationFrame(frame);
    frame = 0;
    draw(reduced.matches ? Math.round(at) : at);
    play.textContent = progress === 6 ? 'Replay' : 'Play';
  }
  function toggle() {
    if (frame) return pause();
    if (progress === 6) seek(0);
    play.textContent = 'Pause';
    const start = performance.now() - progress*1000;
    const offset = progress;
    function tick(now) {
      const at = Math.max(offset,(now - start) / 1000);
      if (at >= 6) return seek(6);
      draw(at);
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }
  const back = () => seek(Math.ceil(progress)-1);
  const next = () => seek(Math.floor(progress)+1);
  play.onclick = toggle;
  farm.querySelector('.back').onclick = back;
  farm.querySelector('.next').onclick = next;
  slider.oninput = () => seek(slider.valueAsNumber);
  farm.onkeydown = event => {
    const actions = { ArrowLeft:back, ArrowRight:next, Home:()=>seek(0), End:()=>seek(6) };
    if (event.key === ' ' && event.target === slider) actions[' '] = toggle;
    if (Object.hasOwn(actions,event.key)) {
      event.preventDefault();
      actions[event.key]();
    }
  };
  function pause() { if (frame) seek(reduced.matches ? Math.floor(progress) : progress) }
  document.addEventListener('visibilitychange', pause);
  window.addEventListener('hashchange', pause);
  new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) pause() }).observe(farm);
  farm.querySelector('.transport').hidden = false;
  seek(1);
})();
