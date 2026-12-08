'use strict';
const form = document.querySelector('#pizza-form');
if (form) {
  const size = document.querySelector('#size');
  const base = document.querySelector('#base');
  const cheese = document.querySelector('#cheese');
  const price = document.querySelector('#price');
  const order = document.querySelector('#order');
  const copy = document.querySelector('#copy');
  const status = document.querySelector('#status');
  const choices = document.querySelector('#choices');
  const label = select => select.options[select.selectedIndex].text.split(',')[0];
  function update(announce = true) {
    const extras = [...form.querySelectorAll('input[type="checkbox"]:checked')];
    const total = Number(size.value) + Number(base.value) + Number(cheese.value)
      + extras.reduce((sum, input) => sum + Number(input.value), 0);
    price.textContent = total + ' kr';
    order.value = 'Min pizza: ' + label(size) + '. Bas: ' + label(base)
      + '. Ost: ' + label(cheese) + '. Topping: '
      + (extras.length ? extras.map(input => input.dataset.name).join(', ') : 'inga extra tillbehör')
      + '. Exempelpris: ' + total + ' kr. Simulerad beställning, ingen beställning skickas.';
    if (announce) {
      status.textContent = 'Exempelpris: ' + total + ' kr. Din kombination är uppdaterad. Ingen beställning skickas.';
    }
  }
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('change', () => update());
  form.addEventListener('reset', () => setTimeout(update, 0));
  copy.addEventListener('click', async () => {
    try {
      if (!navigator.clipboard || !window.isSecureContext) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(order.value);
      status.textContent = 'Texten kopierades. Ingen beställning skickas.';
    } catch {
      order.focus();
      order.select();
      order.setSelectionRange(0, order.value.length);
      let copied = false;
      try { copied = document.execCommand('copy'); } catch { /* Keep the selected text available. */ }
      status.textContent = copied
        ? 'Texten kopierades. Ingen beställning skickas.'
        : 'Texten är markerad. Kopiera med Ctrl+C eller håll fingret på texten och välj Kopiera.';
    }
  });
  choices.disabled = false;
  copy.disabled = false;
  update(false);
}
