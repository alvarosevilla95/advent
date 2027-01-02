// The ship carries the first twelve instructions from the repaired strip.
(() => {
  const cargo = document.querySelector('#cargo');
  window.loadCargo = colors => {
    const slots = colors.slice(0,12);
    cargo.replaceChildren(...slots.map((color,i) => {
      const box = document.createElementNS('http://www.w3.org/2000/svg','rect');
      const width = 100 / slots.length;
      for (const [key,value] of Object.entries({x:201+i*width,y:71,width:width-2,height:15,fill:color})) {
        box.setAttribute(key,value);
      }
      return box;
    }));
  };
  for (const id of ['strip','grid']) {
    document.getElementById(id).addEventListener('click', event => {
      const index = event.target.dataset.index;
      if (index !== undefined) trace(Number(index) % Number(period.value));
    });
  }
  const motion = document.querySelector('#motion');
  const sky = document.querySelector('.vista');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function pause(paused) {
    sky.classList.toggle('paused',paused);
    motion.title = paused ? 'Animate harbour' : 'Pause harbour animation';
    motion.setAttribute('aria-label',motion.title);
    motion.querySelector('path').setAttribute('d', paused ? 'M6 4L15 10L6 16Z' : 'M7 4v12M13 4v12');
  }
  motion.onclick = () => pause(!sky.classList.contains('paused'));
  reduced.onchange = () => pause(reduced.matches);
  pause(reduced.matches);
})();
