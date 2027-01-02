const $ = id => document.getElementById(id);
function updateDial(ns) {
  $('counter').textContent=time(ns);
  $('arc').setAttribute('stroke-dasharray',ns+' 1200000');
  $('hand').setAttribute('transform','rotate('+(120+ns*.0003)+' 250 250)');
  let elapsed=0;
  const i = days.findIndex(([,split]) => (elapsed+=split)>=ns);
  $('current').textContent=pad(i+1)+' / 12';
}
let frame;
function stopReplay() {
  cancelAnimationFrame(frame);
  frame=undefined;
  $('replay').innerHTML='Replay the run <b>↻</b>';
  updateDial(total);
}
$('replay').onclick=()=>{
  if(frame!==undefined) return stopReplay();
  const start=performance.now();
  $('replay').innerHTML='Finish replay <b>→</b>';
  function tick(now) {
    const ns=Math.max(0, Math.round((now-start)*100));
    if(ns>=total)return stopReplay();
    updateDial(ns);
    frame=requestAnimationFrame(tick);
  }
  tick(start);
};
function show(view) {
  stopReplay();
  $('chapters').after($('note'));
  $('cover').dataset.design=view;
  for(const button of document.querySelectorAll('[data-view]')){
    const selected=button.dataset.view===view;
    button.setAttribute('aria-pressed',selected);
    $(button.dataset.view).hidden=!selected;
  }
  $('indexLink').textContent=view==='post'?'Stamps':'Chapters';
  $('runLink').textContent=view==='clock'?'Cover':'The run';
  $('imprint').textContent=view==='post'?'North Pole Post':'Álvaro Sevilla';
  $('chapters').hidden=view==='post';
  $('rows').innerHTML=days.map(([name,ns],i)=>`<button data-day="${i+1}"><span>${pad(i+1)}</span>${name}
    ${view==='clock'?`<i class="bar" style="--length:${ns/total*63}cqw"></i>`:''}
    <span class="time">${time(ns)}</span><b>↗</b></button>`).join('');
  $('note').hidden=true;
  markSelection();
}
let opener;
function markSelection(n) {
  for(const el of document.querySelectorAll('[data-day]')){
    el.setAttribute('aria-controls','note');
    el.setAttribute('aria-expanded',Number(el.dataset.day)===n);
  }
}
function openNote(n) {
  const [name,ns,excerpt]=days[n-1];
  $('number').innerHTML='Day '+pad(n)+'  /  '+time(ns)+' <span class="unit">µs</span> in this run';
  if (opener.closest('#rows')) $('rows').querySelector('[data-day="'+n+'"]').after($('note'));
  else if (opener.closest('#woodcut')) $('woodcut').after($('note'));
  $('note').querySelector('h2').textContent=name;
  $('note').querySelector('p').textContent=excerpt;
  $('source').href='https://github.com/alvarosevilla95/advent/tree/master/2026/day'+pad(n);
  if($('play')) $('play').hidden=n!==12;
  $('next').hidden=n===12;
  $('next').onclick=()=>openNote(n+1);
  $('note').hidden=false;
  markSelection(n);
  $('note').focus({preventScroll:true});
  $('note').scrollIntoView({block:'nearest'});
}
function closeNote(){
  $('note').hidden=true;
  markSelection();
  opener?.focus();
}
$('close').onclick=closeNote;
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!$('note').hidden)closeNote();
});
document.addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(!button)return;
  if(button.dataset.view)show(button.dataset.view);
  if(button.dataset.day){
    if(button.getAttribute('aria-expanded')==='true')return closeNote();
    opener=button;
    openNote(Number(button.dataset.day));
  }
});
$('indexLink').onclick=()=>{
  const group=$('post').hidden?$('chapters'):$('stamps');
  group.querySelector('button').focus({preventScroll:true});
  group.scrollIntoView({block:'start'});
};
$('runLink').onclick=()=>show($('clock').hidden?'clock':'woodcut');
$('methodLink').onclick=()=>{
  show('clock');
  $('replay').focus();
};
printWorkshop(document.querySelector('canvas'));
show('woodcut');
