const survey = document.querySelector('#day-07 .survey');
const slider = survey.querySelector('input');
const [a, b, c] = ['a', 'b', 'c'].map(id => survey.querySelector('#d07-' + id));
const [placeA, placeC, placeB] = survey.querySelectorAll('dd');

slider.disabled = false;
slider.addEventListener('input', () => {
  const x = slider.valueAsNumber;
  // The x-axis of the survey starts at 38, with 18 units per column.
  const ax = 38 + 18*x;
  const bx = 38 + 18*(16 - x);
  const cx = ax + 4*18;
  a.setAttribute('transform', `translate(${ax} 90)`);
  b.setAttribute('transform', `translate(${bx} 306)`);
  c.setAttribute('transform', `translate(${cx} 54)`);
  survey.querySelector('#d07-ab').setAttribute('d', `M${ax} 90L${bx} 306`);
  survey.querySelector('#d07-ac').setAttribute('d', `M${ax} 90L${cx} 54`);
  survey.querySelector('#d07-cb').setAttribute('d', `M${cx} 54L${bx} 306`);
  placeA.textContent = `(${x}, 15)`;
  placeC.textContent = `(${x + 4}, 13)`;
  placeB.textContent = `(${16 - x}, 27)`;
  survey.querySelector('figcaption').textContent =
    `A and B are ${16 - 2*x} columns apart. X stays at (8, 21).`;
});
