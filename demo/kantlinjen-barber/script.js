'use strict';
const toggle = document.querySelector('.toggle');
const nav = document.querySelector('#nav');
toggle.hidden = false;
nav.classList.add('menu-ready');
toggle.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') !== 'true';
  toggle.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.focus();
  }
});

// A single arrival sequence illustrates how the board calls the next number.
// It stops at 024, matching the next ticket, and never suggests live occupancy.
const board = document.querySelector('[data-board-number]');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
if (board && !reducedMotion.matches) {
  let count = 22;
  board.textContent = String(count).padStart(3, '0');
  const timer = window.setInterval(() => {
    count = reducedMotion.matches ? 24 : count + 1;
    board.textContent = String(count).padStart(3, '0');
    if (count >= 24) window.clearInterval(timer);
  }, 650);
}

const form = document.querySelector('#booking');
if (form) {
  form.hidden = false;
  const day = document.querySelector('#day');
  const times = document.querySelector('#times');
  const ticket = document.querySelector('#ticket');
  const availability = document.querySelector('#availability');
  const services = ['Klippning', 'Skäggform', 'Klippning och skägg', 'Rakning med kniv', 'Maskinklippning'];
  const durations = [40, 25, 60, 30, 20];
  const prices = [420, 280, 620, 350, 240];
  const initialService = Number(new URLSearchParams(window.location.search).get('service'));
  if (Number.isInteger(initialService) && initialService >= 1 && initialService <= services.length) {
    form.elements.service[initialService - 1].checked = true;
  }
  // Deterministic example occupancy. Each full treatment must fit before closing.
  function availableSlots(dayIndex, barber, duration) {
    const opening = dayIndex === 5 ? 600 : 540;
    const closing = dayIndex === 5 ? 900 : 1080;
    const slots = [];
    for (let start = opening; start + duration <= closing; start += 15) {
      let available = true;
      for (let minute = start; minute < start + duration; minute += 15) {
        if ((Math.floor(minute / 15) + dayIndex * 3 + barber * 2) % 13 === 0) {
          available = false;
          break;
        }
      }
      if (available) slots.push(start);
    }
    return slots;
  }
  function make(tag, content, className) {
    const element = document.createElement(tag);
    element.textContent = content;
    if (className) element.className = className;
    return element;
  }
  function resetTicket() {
    ticket.replaceChildren(
      make('p', 'KANTLINJEN / DIN KÖLAPP', 'eyebrow'),
      make('span', '000', 'ticket-placeholder'),
      make('h2', 'Ditt val är uppdaterat.'),
      make('p', 'Välj en tid och ta din kölapp.'),
      make('span', 'EXEMPELDATA / INGET SKICKAS', 'ticket-stub')
    );
  }
  function showTimes() {
    const selected = new FormData(form);
    const slots = availableSlots(day.selectedIndex, Number(selected.get('barber')), durations[services.indexOf(selected.get('service'))]);
    times.replaceChildren();
    slots.forEach((minute, index) => {
      const time = String(Math.floor(minute / 60)).padStart(2, '0') + '.' + String(minute % 60).padStart(2, '0');
      const label = document.createElement('label');
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'time';
      radio.value = time;
      radio.required = true;
      radio.checked = index === 0;
      label.append(radio, make('span', time));
      times.append(label);
    });
    availability.textContent = slots.length + ' exempeltider för ' + selected.get('day').toLowerCase() + '. Första tiden är förvald.';
  }
  form.addEventListener('change', (event) => {
    if (['day', 'barber', 'service'].includes(event.target.name)) showTimes();
    resetTicket();
  });
  showTimes();
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const values = new FormData(form);
    if (!values.get('time')) return;
    const [hour, minute] = values.get('time').split('.').map(Number);
    const queueNumber = 25 + ((hour * 60 + minute - 540) / 15) * 4 + Number(values.get('barber')) - 1;
    const serviceIndex = services.indexOf(values.get('service'));
    const details = document.createElement('p');
    details.className = 'ticket-details';
    [
      values.get('day') + ' kl. ' + values.get('time'),
      values.get('service'),
      'Barberare 0' + values.get('barber'),
      durations[serviceIndex] + ' minuter / ' + prices[serviceIndex] + ' kr'
    ].forEach(line => details.append(make('span', line)));
    ticket.replaceChildren(
      make('p', 'KANTLINJEN / DIN KÖLAPP', 'eyebrow'),
      make('strong', String(queueNumber).padStart(3, '0')),
      make('h2', 'Din stund är vald.'),
      details,
      make('span', 'Exempeldata. Inget sparas eller skickas. Ingen verklig bokning har gjorts.', 'ticket-stub')
    );
    // Bring the receipt into view after an explicit submission at every width.
    ticket.scrollIntoView({ behavior: 'instant', block: 'center' });
  });
}
