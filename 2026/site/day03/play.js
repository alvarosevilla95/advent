;(() => {
  const grove = document.querySelector('#day-03 .grove');
  const get = selector => grove.querySelector(selector);
  const grid = get('.plots');
  get('figcaption span:first-child').hidden = true;
  get('figcaption > span:last-child').hidden = false;
  const cells = [...grid.querySelectorAll('button')];
  const presets = [...grove.querySelectorAll('[data-plot]')];
  const filters = [...grove.querySelectorAll('.filters button:not(.rays)')];
  const slider = get('input');
  const undo = get('.undo');
  const rays = get('.rays');
  const paint = get('.paint');
  paint.onclick = () => {
    paint.setAttribute('aria-pressed',grid.classList.toggle('painting'));
  };
  const snapshots = [];
  let plot = [...presets[0].dataset.plot];
  let index = 0, filter = 0, focus = 10, gesture = null;
  let squares = [], showRays = false;
  const inside = ([x,y]) => x>=0 && y>=0 && x<9 && y<9;
  const tree = p => inside(p) && plot[p[0]+9*p[1]]==='#';
  const point = i => [i%9,Math.floor(i/9)];
  const coords = p => '('+p.join(', ')+')';
  const svg = p => p.map(v=>20+40*v);
  function corners([x,y],dx,dy) {
    return [[x+dx,y+dy],[x+dx-dy,y+dy+dx],[x-dy,y+dx]];
  }
  function refresh(retain = true) {
    const previous = retain && squares[index]?.key;
    squares = [];
    let trees = 0, aligned = 0, tilted = 0;
    for (let i=0;i<81;i++) {
      const planted = plot[i]==='#';
      cells[i].setAttribute('aria-pressed', planted);
      if (!planted) continue;
      trees++;
      const a = point(i);
      for (let dy=0;dy<=a[0];dy++) {
        for (let dx=1;dx+a[0]<9 && dy+dx+a[1]<9;dx++) {
          const rest = corners(a,dx,dy);
          if (!rest.every(tree)) continue;
          if (dy) tilted++; else aligned++;
          if (filter && filter !== (dy ? 2 : 1)) continue;
          squares.push({a,dx,dy,rest,key:[i,dx,dy].join()});
        }
      }
    }
    index = Math.max(0,squares.findIndex(s=>s.key===previous));
    get('.tally').textContent = trees+(trees===1?' tree':' trees')+' · '+aligned+' aligned · '+tilted+' tilted';
    filters.forEach((b,i)=>b.setAttribute('aria-pressed',i===filter));
    const preset = presets.find(b=>b.dataset.plot===plot.join(''));
    presets.forEach(b=>b.setAttribute('aria-pressed',b===preset));
    grid.setAttribute('aria-label','Nine by nine tree grid');
    undo.disabled = !snapshots.length;
    draw();
  }
  function draw() {
    const sq = squares[index];
    const inspect = showRays && !!sq;
    const length = squares.length;
    slider.max = Math.max(1,length);
    slider.value = index+1;
    slider.disabled = get('.prev').disabled = get('.next').disabled = length<2;
    get('.outlines').style.display = sq ? '' : 'none';
    get('.guides').style.display = inspect ? '' : 'none';
    get('.matches').hidden = get('.masks').hidden = !inspect;
    rays.setAttribute('aria-pressed',showRays);
    if (!sq) {
      slider.removeAttribute('aria-valuetext');
      get('.description').textContent = filter ? 'No squares in this selection.' : 'Plant four corners to make a square.';
      return;
    }
    const {a,dx,dy,rest} = sq;
    const vertices = [a,...rest];
    get('polygon').setAttribute('points',vertices.map(svg).join(' '));
    get('.first-edge').setAttribute('d','M'+svg(a)+'L'+svg(rest[0]));
    get('.anchor').setAttribute('cx',svg(a)[0]);
    get('.anchor').setAttribute('cy',svg(a)[1]);
    const label = 'Square '+(index+1)+' of '+length;
    slider.setAttribute('aria-valuetext',label);
    get('.description').textContent = label+' · First side '+coords([dx,dy])+'\n'+vertices.map(coords).join(' → ');
    if (!inspect) return;
    const start = corners(a,0,dy);
    const ends = [...start];
    const matched = [];
    for (let reach=1;reach<=8;reach++) {
      const candidates = corners(a,reach,dy);
      candidates.forEach((p,i)=>{ if (inside(p)) ends[i]=p });
      const hits = candidates.map(tree);
      const match = hits.every(Boolean);
      if (match) matched.push(reach);
      get('.masks').rows[0].cells[reach].classList.toggle('selected',reach===dx);
      [...hits,match].forEach((hit,row)=>{
        const cell = get('.masks').rows[row+1].cells[reach];
        cell.textContent = hit ? '●' : '·';
        cell.classList.toggle('selected',reach===dx);
        cell.setAttribute('aria-label',hit?'yes':'no');
      });
    }
    get('.guides').querySelectorAll('path').forEach((path,i)=>path.setAttribute('d','M'+svg(start[i])+'L'+svg(ends[i])));
    get('.matches').textContent = 'From '+coords(a)+' · dy = '+dy+' · Matching dx = '+matched.join(', ');
  }
  function save() { snapshots.push(plot.slice()) }
  presets.forEach(b=>b.onclick=()=>{
    if (b.dataset.plot!==plot.join('')) save();
    plot = [...b.dataset.plot];
    filter = 0;
    refresh(false);
  });
  undo.onclick = () => {
    if (!snapshots.length) return;
    plot = snapshots.pop();
    refresh();
  };
  filters.forEach((b,i)=>b.onclick=()=>{ filter=i; refresh(false) });
  rays.onclick = () => { showRays=!showRays; draw() };
  slider.oninput = () => { index=slider.valueAsNumber-1; draw() };
  get('.prev').onclick = () => { index=(index+squares.length-1)%squares.length; draw() };
  get('.next').onclick = () => { index=(index+1)%squares.length; draw() };

  function select(i) {
    cells[focus].tabIndex=-1;
    focus=i;
    cells[i].tabIndex=0;
    cells[i].focus({preventScroll:true});
  }
  function flip(i) {
    save();
    plot[i] = plot[i]==='#' ? '.' : '#';
    refresh();
  }
  cells.forEach((b,i)=>{
    b.disabled=false;
    b.tabIndex=i===focus ? 0 : -1;
    b.onclick = e => { if (e.detail===0) flip(i) };
    b.onkeydown = e => {
      const delta = {ArrowLeft:-1,ArrowRight:1,ArrowUp:-9,ArrowDown:9}[e.key];
      if (!delta) return;
      e.preventDefault();
      if (Math.abs(delta)===1 && Math.floor(i/9)!==Math.floor((i+delta)/9)) return;
      if (cells[i+delta]) select(i+delta);
    };
  });
  function hit(e) {
    const box = grid.getBoundingClientRect();
    const x = Math.floor(9*(e.clientX-box.left)/box.width);
    const y = Math.floor(9*(e.clientY-box.top)/box.height);
    return inside([x,y]) ? x+9*y : -1;
  }
  grid.onpointerdown = e => {
    if (gesture || !e.isPrimary || e.button!==0) return;
    const i = hit(e);
    if (i<0) return;
    // Wait for the end of a tap. Scrolling and zooming cancel the pointer.
    if (e.pointerType==='touch' && !grid.classList.contains('painting')) {
      gesture = {id:e.pointerId,tap:i};
      return;
    }
    e.preventDefault();
    grid.setPointerCapture(e.pointerId);
    select(i);
    flip(i);
    gesture = {id:e.pointerId,brush:plot[i],last:i};
  };
  grid.onpointermove = e => {
    if (gesture?.id!==e.pointerId || gesture.tap!=null) return;
    const i=hit(e);
    if (i<0 || i===gesture.last) return;
    const [x,y]=point(gesture.last);
    const [u,v]=point(i);
    const steps=Math.max(Math.abs(x-u),Math.abs(y-v));
    for(let k=1;k<=steps;k++) {
      const j=Math.round(x+(u-x)*k/steps)+9*Math.round(y+(v-y)*k/steps);
      plot[j]=gesture.brush;
    }
    gesture.last=i;
    refresh();
  };
  grid.onpointerup = e => {
    if (gesture?.id!==e.pointerId) return;
    const {tap} = gesture;
    if (tap==null) grid.onpointermove(e);
    else if (hit(e)===tap) { select(tap); flip(tap); }
    gesture=null;
  };
  grid.onlostpointercapture = grid.onpointercancel = e => {
    if (gesture?.id!==e.pointerId) return;
    if (gesture.tap==null && snapshots.length) {
      plot = snapshots.pop();
      refresh();
    }
    gesture=null;
  };
  for (const name of ['.presets','.filters','.select-square']) get(name).hidden=false;
  refresh();
})();
