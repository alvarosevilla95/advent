(() => {
  const panel = document.querySelector('.bench');
  const dialog = panel.querySelector('dialog');
  const expand = panel.querySelector('#expand');
  if (window !== parent) dialog.classList.add('embedded');
  const actions = panel.dataset.actions ? panel.dataset.actions.split(' ') : [];
  panel.querySelector('#guide').onclick = () => dialog.showModal();
  if (document.fullscreenEnabled) {
    expand.hidden = false;
    expand.onclick = async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch {
        // Some embedded browsers expose the API but disallow the request.
        expand.hidden = true;
      }
    };
    document.addEventListener('fullscreenchange', () => {
      expand.textContent = document.fullscreenElement ? 'Exit' : 'Fullscreen';
      expand.setAttribute('aria-label', document.fullscreenElement ? 'Exit fullscreen' : 'Fullscreen');
    });
  }
  // Caldera has its own document shortcuts. Handle the shared commands
  // once, leaving native keyboard behaviour on controls and inside dialogs.
  document.addEventListener('keydown', event => {
    if (event.ctrlKey || event.altKey || event.metaKey || event.defaultPrevented ||
        dialog.open || event.target.closest('input,select,textarea,[contenteditable]')) return;
    const i = [' ', 'ArrowLeft', 'ArrowRight'].indexOf(event.key);
    if (event.key === '?') dialog.showModal();
    else if (actions[i] && !event.target.closest('button,summary,a')) {
      const button = document.querySelector(actions[i]);
      if (button?.getClientRects().length && (!event.repeat || i !== 0)) button.click();
    } else return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);
})();
