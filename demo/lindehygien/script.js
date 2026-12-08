/* Local preview only: no submission, storage or network requests. */
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  const menuButton = document.querySelector('.menu-toggle');
  const menu = document.querySelector('#huvudmeny');
  const pageContent = [document.querySelector('main'), document.querySelector('footer')];
  if (menuButton && menu) {
    menuButton.hidden = false;
    function setMenu(open, restoreFocus) {
      document.body.classList.toggle('menu-open', open);
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', open ? 'Stäng menyn' : 'Öppna menyn');
      pageContent.forEach(el => { if (el) el.inert = open; });
      if (open) menu.querySelector('a').focus();
      else if (restoreFocus) menuButton.focus();
    }
    menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true', false));
    menu.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false, false); });
    document.addEventListener('keydown', event => {
      if (menuButton.getAttribute('aria-expanded') !== 'true') return;
      if (event.key === 'Escape') { event.preventDefault(); setMenu(false, true); }
      if (event.key === 'Tab') {
        const targets = [menuButton, ...menu.querySelectorAll('a')];
        const current = targets.indexOf(document.activeElement);
        if (event.shiftKey && current === 0) { event.preventDefault(); targets[targets.length - 1].focus(); }
        else if (!event.shiftKey && current === targets.length - 1) { event.preventDefault(); menuButton.focus(); }
      }
    });
    window.matchMedia('(min-width: 851px)').addEventListener('change', event => { if (event.matches) setMenu(false, false); });
  }

  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
      });
    }, { threshold: 0.07 });
    document.querySelectorAll('[data-reveal]').forEach(el => { el.classList.add('reveal-ready'); observer.observe(el); });
  }

  /* Illustrative rates, not verified company pricing. See the launch checklist. */
  const rates = { hygien: [3.5, 6], personal: [2.5, 4.5], kontor: [2, 3.5], golv: [1.2, 2.4], storstad: [8, 16] };
  const businessFactors = { livsmedel: 1.15, personal: 1, kontor: 1 };
  const visits = { vecka: 52 / 12, tva: 104 / 12, dagligen: 260 / 12, manad: 1, engang: 1 };
  const oneOff = new Set(['storstad']);
  const format = value => new Intl.NumberFormat('sv-SE', { maximumFractionDigits: 0 }).format(value);
  const keys = ['yta', 'verksamhet', 'tjanst', 'frekvens'];
  function prefill(form, isCalculator) {
    const params = new URLSearchParams(location.search);
    keys.forEach(key => {
      const field = form.elements.namedItem(key);
      const value = params.get(key);
      if (!field || !value) return;
      if (key === 'yta') {
        const area = Number(value);
        if (Number.isInteger(area) && area >= (isCalculator ? 20 : 1) && area <= (isCalculator ? 3000 : 100000)) field.value = String(area);
      } else if ([...field.options].some(option => option.value === value)) field.value = value;
    });
  }
  function fieldError(field, message, suffix) {
    const error = document.getElementById(field.id + suffix);
    field.setAttribute('aria-invalid', String(Boolean(message)));
    if (error) { error.textContent = message; error.hidden = !message; }
  }

  const calc = document.querySelector('[data-calculator]');
  if (calc) {
    const form = calc.querySelector('form');
    const area = form.elements.yta;
    const service = form.elements.tjanst;
    const frequency = form.elements.frekvens;
    const quoteLink = calc.querySelector('[data-quote-link]');
    const price = calc.querySelector('[data-price]');
    const unit = calc.querySelector('[data-unit]');
    const summary = calc.querySelector('[data-summary]');
    prefill(form, true);
    function calculate() {
      const single = oneOff.has(service.value);
      if (single) frequency.value = 'engang';
      frequency.disabled = single;
      document.getElementById('frequency-note').textContent = single
        ? 'Den här insatsen uppskattas per tillfälle. Frekvensen är därför enstaka tillfälle.'
        : 'Återkommande städning visas som ett uppskattat månadspris.';
      let message = '';
      if (!area.value.trim() || area.validity.badInput) message = 'Ange ytan med siffror.';
      else if (!Number.isInteger(Number(area.value)) || Number(area.value) < 20 || Number(area.value) > 3000) message = 'Ange en hel yta mellan 20 och 3 000 m².';
      fieldError(area, message, '-fel');
      if (message) {
        price.textContent = 'Kontrollera ytan';
        unit.textContent = 'Vi räknar när ytan är mellan 20 och 3 000 m².';
        summary.textContent = '';
        quoteLink.hidden = true;
        return;
      }
      const recurring = !single && frequency.value !== 'engang';
      const count = recurring ? visits[frequency.value] : 1;
      const factor = businessFactors[form.elements.verksamhet.value];
      const range = rates[service.value].map(rate => Math.round(Math.max(800, Number(area.value) * rate * factor) * count / 100) * 100);
      price.replaceChildren();
      [format(range[0]) + ' till', format(range[1]) + ' kr'].forEach(text => {
        const span = document.createElement('span'); span.textContent = text; price.appendChild(span);
      });
      unit.textContent = recurring ? 'Uppskattat per månad, exklusive moms' : 'Uppskattat per tillfälle, exklusive moms';
      summary.textContent = format(Number(area.value)) + ' m² · ' + form.elements.verksamhet.selectedOptions[0].text + ' · ' + service.selectedOptions[0].text + ' · ' + frequency.selectedOptions[0].text;
      const params = new URLSearchParams();
      keys.forEach(key => params.set(key, form.elements.namedItem(key).value));
      quoteLink.href = 'kontakt.html?' + params.toString();
      quoteLink.hidden = false;
    }
    form.addEventListener('submit', event => event.preventDefault());
    form.addEventListener('input', calculate);
    form.addEventListener('change', calculate);
    calculate();
  }

  const quote = document.querySelector('[data-quote]');
  if (quote) {
    prefill(quote, false);
    const errors = quote.querySelector('#form-errors');
    const preview = quote.querySelector('.preview-result');
    const live = quote.querySelector('[data-form-live]');
    quote.noValidate = true;
    quote.querySelector('[type=submit]').disabled = false;
    function normalizeFrequency() {
      const single = oneOff.has(quote.elements.tjanst.value);
      if (single) quote.elements.frekvens.value = 'engang';
      quote.elements.frekvens.disabled = single;
    }
    normalizeFrequency();
    quote.elements.tjanst.addEventListener('change', normalizeFrequency);
    function clearErrors() {
      errors.hidden = true;
      errors.replaceChildren();
      ['foretag', 'namn', 'kontakt', 'yta'].forEach(key => fieldError(quote.elements.namedItem(key), '', '-error'));
    }
    quote.addEventListener('input', event => {
      if (event.target.matches('input')) fieldError(event.target, '', '-error');
      preview.hidden = true;
      live.textContent = '';
    });
    quote.addEventListener('change', () => { preview.hidden = true; live.textContent = ''; });
    quote.addEventListener('reset', () => {
      clearErrors();
      preview.hidden = true;
      preview.replaceChildren();
      live.textContent = 'Formuläret är rensat. Ingenting har skickats eller sparats.';
      setTimeout(normalizeFrequency, 0);
    });
    quote.addEventListener('submit', event => {
      event.preventDefault();
      clearErrors();
      preview.hidden = true;
      const issues = [];
      const values = Object.fromEntries([...quote.elements].filter(field => field.name).map(field => [field.name, field.value.trim()]));
      if (values.foretag.length < 2) issues.push(['foretag', 'Skriv företagets namn med minst två tecken.']);
      if (values.namn.length < 2) issues.push(['namn', 'Skriv ditt namn med minst två tecken.']);
      const email = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.kontakt);
      const phone = /^[+\d ()-]+$/.test(values.kontakt) && values.kontakt.replace(/\D/g, '').length >= 6;
      if (!email && !phone) issues.push(['kontakt', 'Skriv ett giltigt telefonnummer eller en e-postadress.']);
      const area = quote.elements.yta;
      if (area.validity.badInput || (values.yta && (!Number.isInteger(Number(values.yta)) || Number(values.yta) < 1 || Number(values.yta) > 100000))) issues.push(['yta', 'Ange en hel yta mellan 1 och 100 000 m², eller lämna tomt.']);
      if (issues.length) {
        const heading = document.createElement('p'); heading.textContent = 'Kontrollera följande uppgifter:';
        const list = document.createElement('ul');
        issues.forEach(([key, message]) => {
          const field = quote.elements.namedItem(key);
          fieldError(field, message, '-error');
          const item = document.createElement('li'); const link = document.createElement('a');
          link.href = '#' + field.id; link.textContent = message;
          link.addEventListener('click', e => { e.preventDefault(); field.focus(); });
          item.appendChild(link); list.appendChild(item);
        });
        errors.append(heading, list); errors.hidden = false; errors.focus();
        return;
      }
      const heading = document.createElement('h3'); heading.textContent = 'Din förfrågan, förhandsgranskning';
      const note = document.createElement('p'); note.textContent = 'Ingenting har skickats eller sparats. Det här är endast en förhandsgranskning.';
      const list = document.createElement('dl');
      [['Företag', values.foretag], ['Namn', values.namn], ['Kontakt', values.kontakt], ['Yta', values.yta ? format(Number(values.yta)) + ' m²' : 'Inte angiven'], ['Verksamhet', quote.elements.verksamhet.selectedOptions[0].text], ['Tjänst', quote.elements.tjanst.selectedOptions[0].text], ['Frekvens', quote.elements.frekvens.selectedOptions[0].text], ['Om ert behov', values.meddelande || 'Inte angivet']].forEach(([label, value]) => {
        const term = document.createElement('dt'); term.textContent = label;
        const description = document.createElement('dd'); description.textContent = value;
        list.append(term, description);
      });
      preview.replaceChildren(heading, note, list); preview.hidden = false; preview.focus();
      live.textContent = 'Förhandsgranskningen är klar. Ingenting har skickats eller sparats.';
    });
  }
}());