const field = document.querySelector('#day-06 .field');
const column = field.querySelector('#d06-x');
const row = field.querySelector('#d06-y');
const plan = field.querySelector('svg');
const [west, east] = field.querySelectorAll('b');

function selectLamp() {
  const x = column.valueAsNumber;
  const y = row.valueAsNumber;
  const left = x + y;
  const right = 6 - x + y;
  west.textContent = left + ' s';
  east.textContent = right + ' s';
  field.querySelector('#d06-left').setAttribute('d', 'M0 0V' + y*42 + 'H' + x*42);
  field.querySelector('#d06-right').setAttribute('d', 'M252 0V' + y*42 + 'H' + x*42);
  field.querySelector('#d06-spot').setAttribute('transform', `translate(${x*42} ${y*42})`);
  const arrival = left === right ? `Both arrive in ${left} seconds.` :
    `Left ${left} s · Right ${right} s`;
  field.querySelector('figcaption').textContent = `Lamp (${x}, ${y}) · ${arrival}`;
}

for (const input of [column, row]) {
  input.disabled = false;
  input.addEventListener('input', selectLamp);
}
plan.addEventListener('click', event => {
  const rect = plan.getBoundingClientRect();
  column.value = Math.floor(7 * (event.clientX - rect.left) / rect.width);
  row.value = Math.floor(7 * (event.clientY - rect.top) / rect.height);
  selectLamp();
});
