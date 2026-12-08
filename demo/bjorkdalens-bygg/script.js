'use strict';
const estimate = document.querySelector('#estimate');
const money = new Intl.NumberFormat('sv-SE', {maximumFractionDigits: 0});
const rates = {
  malning: {min:1, max:300, low:450, high:900, pace:14, label:'Måleri invändigt', task:'Spackling, slipning och målning'},
  fasad: {min:10, max:400, low:700, high:1400, pace:10, label:'Fasad', task:'Tvätt, skrapning, grundning och målning'},
  bad: {min:2, max:25, low:12000, high:22000, pace:0.7, label:'Badrum', task:'Underlag och ytskikt enligt plan'},
  tillbyggnad: {min:5, max:120, low:18000, high:32000, pace:1.8, label:'Tillbyggnad', task:'Grund, stomme och anslutningar enligt plan'}
};
if (estimate) {
  document.querySelector('#estimate-fields').disabled = false;
  const requested = new URLSearchParams(window.location.search).get('arbete');
  if (Object.hasOwn(rates, requested)) estimate.elements.work.value = requested;
  const areaInput = estimate.elements.area;
  const validateArea = () => {
    const rate = rates[estimate.elements.work.value];
    if (!rate) return false;
    areaInput.min = String(rate.min);
    areaInput.max = String(rate.max);
    const area = Number(areaInput.value);
    const valid = areaInput.value.trim() !== '' && Number.isInteger(area) && area >= rate.min && area <= rate.max;
    const message = valid ? '' : rate.label + ': ange en hel yta mellan ' + rate.min + ' och ' + rate.max + ' m² i denna exempelkalkyl.';
    areaInput.setCustomValidity(message);
    areaInput.setAttribute('aria-invalid', String(!valid));
    document.querySelector('#area-error').textContent = message;
    if (!valid) {
      document.querySelector('#result').textContent = 'Ingen kalkyl visas. ' + message;
      document.querySelector('#timeline').replaceChildren();
      document.querySelector('#plan-caption').textContent = 'Ange en giltig yta för att visa projektets veckoplan.';
    }
    return valid;
  };
  const calculate = () => {
    const area = Number(estimate.elements.area.value);
    const scope = Number(estimate.elements.scope.value);
    const rate = rates[estimate.elements.work.value];
    if (!validateArea() || !estimate.checkValidity() || !rate || ![0.8,1,1.3].includes(scope)) return;
    const factor = scope * (estimate.elements.prep.checked ? 1.2 : 1);
    const removal = estimate.elements.removal.checked ? 2500 : 0;
    const low = Math.round(area * rate.low * factor + removal);
    const high = Math.round(area * rate.high * factor + removal);
    const days = Math.max(2, Math.ceil(area / rate.pace * factor) + 2 + (removal ? 1 : 0));
    const upperDays = days + Math.max(2, Math.ceil(days * 0.25));
    const weeks = Math.max(1, Math.ceil(days / 5));
    const upperWeeks = Math.max(weeks + 1, Math.ceil(upperDays / 5));
    const result = document.querySelector('#result');
    result.replaceChildren();
    const summary = document.createElement('p');
    summary.textContent = rate.label + ', ' + area + ' m². ' + estimate.elements.scope.selectedOptions[0].textContent + '.';
    const price = document.createElement('strong');
    price.className = 'result-price';
    price.textContent = money.format(low) + ' till ' + money.format(high) + ' kr';
    const time = document.createElement('p');
    time.textContent = 'Cirka ' + days + ' till ' + upperDays + ' arbetsdagar. Planeringsmall: ' + weeks + ' till ' + upperWeeks + ' veckor. Torktid och leveranser kan förlänga kalendern.';
    result.append(summary, price, time);
    const timeline = document.querySelector('#timeline');
    timeline.replaceChildren();
    const addWeek = (label, title, description) => {
      const item = document.createElement('li');
      const tag = document.createElement('span');
      tag.className = 'week-label';
      tag.textContent = label;
      const heading = document.createElement('h3');
      heading.textContent = title;
      const text = document.createElement('p');
      text.textContent = description;
      item.append(tag, heading, text);
      timeline.append(item);
    };
    addWeek('FÖRE START', 'Mått, material och avgränsning', 'Förutsättningarna kontrolleras innan utförandet börjar. Detta steg ligger utanför den beräknade arbetstiden.');
    for (let week = 1; week <= weeks; week++) {
      const first = week === 1;
      const last = week === weeks;
      addWeek('VECKA ' + String(week).padStart(2,'0') + ' / EXEMPEL',
        first ? 'Förberedelse och arbetsstart' : last ? 'Utförande och genomgång' : 'Arbetet fortsätter',
        (first ? 'Skydd och underarbete. ' : '') + rate.task + '.' + (last ? ' Ytor kontrolleras och justeringar antecknas.' : ' Tid avsätts för nödvändiga tork- och leveransmoment.'));
    }
    addWeek('RESERV / TILL VECKA ' + upperWeeks, 'Utrymme för justeringar', 'Extra arbetsdagar och nödvändiga väntetider kan flytta avslutet.');
    document.querySelector('#plan-caption').textContent = 'Exempelplan för ' + rate.label.toLowerCase() + ', ' + area + ' m². Veckorna visar ordningsföljd och är ingen bokad tid.';
  };
  areaInput.addEventListener('input', validateArea);
  areaInput.addEventListener('invalid', validateArea);
  estimate.elements.work.addEventListener('change', calculate);
  estimate.addEventListener('submit', event => {event.preventDefault(); calculate();});
  calculate();
}
const contact = document.querySelector('#contact');
if (contact) {
  document.querySelector('#contact-fields').disabled = false;
  contact.addEventListener('submit', event => {
    event.preventDefault();
    document.querySelector('#sent').textContent = 'Exemplet är klart. Ingenting har skickats eller sparats. Du kan ändra uppgifterna och prova igen.';
  });
}
