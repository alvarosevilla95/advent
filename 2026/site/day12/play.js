{
  const walk = document.querySelector('.walk');
  const slider = walk.querySelector('input');
  const points = walk.querySelector('polyline').points;
  const visits = [...walk.querySelectorAll('[data-start]')];
  const back = walk.querySelector('#back-tile');
  const next = walk.querySelector('#next-tile');

  function moveTo(step) {
    if (step < 0 || step >= points.length) return;
    slider.value = step;
    const {x,y} = points.getItem(step);
    walk.querySelector('#walker').setAttribute('transform', 'translate('+x+' '+y+')');
    const box = walk.querySelector('#visit-box');
    box.setAttribute('x', Math.floor(x/50)*50);
    box.setAttribute('y', Math.floor(y/50)*50);
    const i = visits.findLastIndex(button => Number(button.dataset.start) <= step);
    visits.forEach((button,j) => button.setAttribute('aria-pressed', i===j));
    const start = Number(visits[i].dataset.start);
    walk.querySelector('figcaption').textContent =
      'Step '+step+' · Visit '+(i+1)+' · Local offset '+step+' − '+start+' = '+(step-start);
    slider.setAttribute('aria-valuetext', 'Step '+step+', visit '+(i+1)+', local offset '+(step-start));
    back.setAttribute('aria-disabled', step === 0);
    next.setAttribute('aria-disabled', step === points.length-1);
  }

  for (const button of visits) {
    button.disabled = false;
    button.onclick = () => moveTo(Number(button.dataset.start));
  }
  back.onclick = () => moveTo(slider.valueAsNumber-1);
  next.onclick = () => moveTo(slider.valueAsNumber+1);
  slider.oninput = () => moveTo(slider.valueAsNumber);
  slider.parentElement.hidden = false;
  moveTo(slider.valueAsNumber);
}

{
  const pairs = document.querySelectorAll('.pairs button');
  for (const button of pairs) {
    button.disabled = false;
    button.onclick = () => {
      for (const pair of pairs) pair.setAttribute('aria-pressed', pair === button);
      document.querySelector('.doorways polyline').setAttribute('points', button.dataset.points);
    };
  }
}
