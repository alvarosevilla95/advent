const recipe = document.getElementById('d05-recipe')
const bits = [...recipe.querySelectorAll('button')]
for (const bit of bits) {
  bit.disabled = false
  bit.addEventListener('click', () => {
    bit.textContent = bit.textContent === '0' ? '1' : '0'
    bit.setAttribute('aria-pressed', String(bit.textContent === '1'))
    let value = 0
    for (const key of bits) {
      const digit = Number(key.textContent) * 5
      const intermediate = value * 10 + digit
      value = intermediate / 5
      key.nextElementSibling.textContent = digit + ' \u00a0 ÷5'
      key.parentElement.querySelector('b').textContent = intermediate + ' → ' + value
    }
    const binary = bits.map(key => key.textContent).join('')
    recipe.querySelector('figcaption').textContent = binary + ' in binary \u00a0 · \u00a0 Display ' + String(value).padStart(4, '0')
  })
}
