const radio = document.querySelector('#day-10 .radio');
const fields = [...radio.querySelectorAll('[data-cells]')];
const keys = radio.querySelector('.keys');
const status = radio.querySelector('figcaption');
let commands = '';

function draw() {
  const reports = fields.map((field, i) => {
    const cells = field.dataset.cells;
    let tile = 0;
    let blocked = false;
    let trail = 'M25 25';
    for (const key of commands) {
      const next = tile + (key === 'R' ? 1 : 4);
      blocked = (key === 'R' && tile % 4 === 3) || next >= cells.length || cells[next] === '#';
      if (!blocked) {
        tile = next;
        trail += 'L' + (25 + tile % 4 * 50) + ' ' + (25 + Math.floor(tile / 4) * 50);
      }
    }
    field.querySelector('.tracks').setAttribute('d',trail);
    const rover = field.querySelector('.vehicle');
    rover.setAttribute('x', (tile % 4) * 50);
    rover.setAttribute('y', Math.floor(tile / 4) * 50);
    const home = cells[tile] === 'S';
    rover.classList.toggle('home', home);
    const name = i === 0 ? 'A' : 'B';
    if (home) return name + (blocked ? ' waits at home' : ' is home');
    if (tile > cells.indexOf('S')) return name + ' went past home';
    return name + (blocked ? ' waits' : ' moves');
  });
  const result = radio.querySelectorAll('.vehicle.home').length === fields.length
    ? 'Both home in four!'
    : reports.join(' · ');
  status.textContent = commands
    ? commands.split('').join(' ') + ' · ' + result
    : 'Send four commands. Striped tiles are walls. The white cabin marks home.';
  for (const button of keys.children) {
    const move = button.dataset.key.length === 1;
    button.setAttribute('aria-disabled', move ? commands.length === 4 : !commands);
  }
}

keys.addEventListener('click', event => {
  const key = event.target.dataset.key;
  if (!key || event.target.getAttribute('aria-disabled') === 'true') return;
  if (key === 'reset') commands = '';
  else if (key === 'undo') commands = commands.slice(0, -1);
  else commands += key;
  draw();
});
draw();
keys.hidden = false;
