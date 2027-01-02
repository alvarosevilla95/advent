for (const button of document.querySelectorAll('.launch button')) {
  const stage = document.getElementById(button.getAttribute('aria-controls'));
  const title = button.closest('figcaption').querySelector('h2').textContent;
  let frame;
  function close() {
    frame?.remove();
    frame = null;
    button.textContent = 'Open here';
    button.setAttribute('aria-expanded','false');
  }
  button.hidden = false;
  button.onclick = () => {
    if (frame) return close();
    frame = document.createElement('iframe');
    frame.title = title;
    frame.allowFullscreen = button.classList.contains('bench-launch');
    frame.src = button.nextElementSibling.href;
    stage.append(frame);
    button.textContent = 'Close';
    button.setAttribute('aria-expanded','true');
    button.closest('figure').scrollIntoView({block:'start'});
  };
  window.addEventListener('message', event => {
    if (!frame || event.source !== frame.contentWindow) return;
    const height = event.data?.adventHeight;
    if (Number.isInteger(height) && height > 100 && height <= 4000) frame.height = height;
  });
  window.addEventListener('hashchange', () => { if (!stage.closest(':target')) close(); });
}
for (const film of document.querySelectorAll('.screening video')) {
  window.addEventListener('hashchange', () => { if (!film.closest(':target')) film.pause(); });
  const move = film.closest('figure').querySelector('button');
  if (!move) continue;
  move.hidden = false;
  move.onclick = async () => {
    film.pause();
    // Some static hosts answer Range with the entire film. A non-seekable
    // stream stays at zero in Chrome, even after loadedmetadata.
    const wantBuffer = location.protocol !== 'file:' && !film.src.startsWith('blob:') &&
      (!film.seekable.length || film.seekable.end(0) < 7.6);
    if (wantBuffer) {
      move.disabled = true;
      try {
        const response = await fetch(film.src);
        if (!response.ok || !response.headers.get('content-type')?.startsWith('video/mp4')) {
          throw Error('Missing film');
        }
        film.src = URL.createObjectURL(await response.blob());
      } catch {
        move.textContent = 'Retry move 12';
        return;
      } finally {
        move.disabled = false;
      }
    }
    move.textContent = 'Pause at move 12';
    const seek = () => { film.currentTime = 7.6; };
    if (film.readyState) seek();
    else {
      film.addEventListener('loadedmetadata',seek,{once:true});
      film.preload = 'auto';
      film.load();
    }
  };
}
