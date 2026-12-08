/* Bergslagens El & Data, demo site. Plain ES5/ES2015, no dependencies, no network.
   Navigation and service information work without JS. The estimator needs JS.

   Sections
     1. mobile navigation (no-JS fallback: the list stays in the DOM and wraps)
     3. the offert estimator: pricing constants, three steps, result, request form

   The estimator is fully static. Nothing is ever sent anywhere. */

(function () {
  'use strict';
  document.documentElement.classList.add('js');

  /* ===========================================================
     1. Mobile navigation
     =========================================================== */
  var head = document.querySelector('.site-head');
  var toggle = head ? head.querySelector('.nav-toggle') : null;
  if (head && toggle) {
    var setOpen = function (open, returnFocus) {
      head.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Stäng menyn' : 'Öppna menyn');
      document.body.classList.toggle('menu-open', open);
      document.querySelectorAll('.sheet, .site-foot').forEach(function (part) {
        if (open) part.setAttribute('inert', '');
        else part.removeAttribute('inert');
      });
      if (open) {
        var first = head.querySelector('.nav a');
        if (first) first.focus();
      } else if (returnFocus) {
        toggle.focus();
      }
    };
    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true', false);
    });
    document.addEventListener('keydown', function (e) {
      if ((e.key === 'Escape' || e.key === 'Esc') && head.classList.contains('is-open')) setOpen(false, true);
      if (e.key === 'Tab' && head.classList.contains('is-open')) {
        var links = Array.prototype.filter.call(head.querySelectorAll('a, button'), function (item) {
          return item.getClientRects().length > 0;
        });
        var first = links[0];
        var last = links[links.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    head.querySelectorAll('.nav a').forEach(function (link) {
      link.addEventListener('click', function () { setOpen(false, false); });
    });
    document.addEventListener('click', function (e) {
      if (head.classList.contains('is-open') && !head.contains(e.target)) setOpen(false, false);
    });
    head.addEventListener('focusout', function (e) {
      if (head.classList.contains('is-open') && e.relatedTarget && !head.contains(e.relatedTarget)) setOpen(false, false);
    });
    if (window.matchMedia && window.matchMedia('(min-width: 1051px)').addListener) {
      window.matchMedia('(min-width: 1051px)').addListener(function (mq) { if (mq.matches) setOpen(false, false); });
    }
  }

  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var reveal = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    document.querySelectorAll('.sec__head, .group__inner, .process-layout, .credits li, .quote-entry__layout').forEach(function (section) {
      section.classList.add('reveal');
      reveal.observe(section);
    });
  }

  /* ===========================================================
     3. Offert estimator
     =========================================================== */

  /* --- PRICING TABLE (exempelpriser, demo). All amounts in SEK, work plus
     standard material, before any tax deduction. Fixed and documented on purpose:
     this is an estimate range for a demo, never a quotation.

       min / max        typical range for one unit at vanlig tid, villa, normal
                        conditions on site
       stages[]         the selectable step 2 variants
         .free{}        free allowance that overrides the job level included[]
                        for this variant, keyed by unit id
         .extraUnits[]  input definitions owned by this variant only
       units[]          inputs for the whole trade: [id, label, unit, min, max, step]
       included[]       how many units are already in the range, indexed the same
                        way as extra[]
       extra[]          [kr per unit, index into units] charged for every unit
                        above included[]
  --- */
  var JOBS = [
    {
      id: 'laddbox',
      name: 'Laddbox',
      meta: '1 box, 11 kW',
      min: 11500, max: 32800,
      hint: 'Väggbox med kabel, med vald kabelväg från elcentralen.',
      stages: [
        { id: 'kort', name: 'Kort kabelväg', meta: '1 till 6 m, ingår', min: 11500, max: 16200, free: { kabel: 6 }, unitLimits: { kabel: [1, 6] } },
        { id: 'lang', name: 'Längre kabelväg', meta: '7 till 60 m, 6 m ingår', min: 11500, max: 16200, free: { kabel: 6 }, unitLimits: { kabel: [7, 60] } },
        { id: 'dubbel', name: 'Två laddpunkter', meta: 'med lastbalansering', min: 21900, max: 32800, free: { kabel: 6 } }
      ],
      units: [
        ['kabel', 'Kabelväg från elcentralen', 'm', 1, 60, 1]
      ],
      included: [6],
      extra: [[620, 0]],
      fixedNote: 'Rör, kabel, klammer, kopplingsmaterial och arbete ingår i spannet.',
      fixedNoteExtra: 'De första 6 metrarna kabelväg ingår. Därefter tillkommer 620 kr per meter, utan separat påslag för valet Längre kabelväg. Grundpriset för två laddpunkter inkluderar också 6 m.'
    },
    {
      id: 'elcentral',
      name: 'Byte av elcentral',
      meta: 'normkapsling',
      min: 18900, max: 32500,
      hint: 'Elcentral med jordfelsbrytare och säkringar för normalt antal grupper.',
      stages: [
        { id: 'small', name: 'Upp till 8 grupper', meta: 'mindre villa', min: 18900, max: 24800 },
        { id: 'normal', name: '9 till 14 grupper', meta: 'normal villa', min: 21500, max: 28400 },
        {
          id: 'stor', name: 'Fler än 14 grupper', meta: 'större hus', min: 26000, max: 32500,
          extraUnits: [['extrauttag', 'Nya uttag som dras samtidigt', 'st', 0, 40, 1]],
          per: [1250, 'extrauttag']
        }
      ],
      units: [],
      fixedNote: 'Elcentral, jordfelsbrytare, säkringar, märkning och arbete ingår i spannet.',
      fixedNoteExtra: 'Demontering och återställning av ytskikt ingår inte.'
    },
    {
      id: 'uttag',
      name: 'Extra uttag och belysning',
      meta: 'per uttag',
      min: 2350, max: 3900,
      hint: 'Vägguttag, takuttag eller ny brytare med kabel i befintlig vägg.',
      stages: [
        { id: 'tat', name: 'Kabel i färdig yta', meta: 'utan ingrepp i vägg', min: 2350, max: 3100 },
        { id: 'oppet', name: 'Öppet väggparti', meta: 'delvis frilagt', min: 2100, max: 2850 },
        { id: 'hjalp', name: 'Samordnat med snickare', meta: 'samma vecka', min: 2500, max: 3900 }
      ],
      units: [
        ['uttag', 'Antal uttag', 'st', 1, 40, 1],
        ['belysning', 'Antal belysningspunkter', 'st', 0, 30, 1],
        ['kabel', 'Kabelväg', 'm', 0, 300, 1]
      ],
      included: [1, 0, 6],
      extra: [[1450, 0], [1690, 1], [95, 2]],
      fixedNote: 'Vägguttag, kabel, dosor, ramar och arbete ingår i spannet.'
    },
    {
      id: 'solceller',
      name: 'Solceller, liten anläggning',
      meta: '4 till 10 kWp',
      min: 58000, max: 118000,
      hint: 'Takmontage på villa med växelriktare och färdig elanslutning.',
      stages: [
        { id: 'liten', name: 'Cirka 4 kWp', meta: 'litet tak', min: 58000, max: 76000 },
        { id: 'mellan', name: 'Cirka 7 kWp', meta: 'normal villa', min: 82000, max: 99000 },
        { id: 'stor', name: 'Cirka 10 kWp', meta: 'stort tak', min: 96000, max: 118000 }
      ],
      units: [],
      fixedNote: 'Paneler, växelriktare, montageskenor, kabel och arbete ingår i spannet.',
      fixedNoteExtra: 'Anmälan till elnätet ingår i arbetet, nätägarens avgifter gör det inte.'
    },
    {
      id: 'natverk',
      name: 'Nätverksdragning',
      meta: 'per uttag',
      min: 1350, max: 2950,
      hint: 'Nätverksuttag, patchpanel eller accesspunkt med kabel i rör.',
      stages: [
        { id: 'synlig', name: 'Synlig kabelväg', meta: 'utan ingrepp i vägg', min: 1350, max: 2100 },
        { id: 'dold', name: 'Dold kabelväg', meta: 'i befintligt rör', min: 1850, max: 2600 },
        { id: 'panel', name: 'Med patchpanel', meta: 'samlad fördelning', min: 2200, max: 2950 }
      ],
      units: [
        ['uttag', 'Antal nätverksuttag', 'st', 1, 40, 1],
        ['kabel', 'Kabelväg', 'm', 0, 300, 1]
      ],
      included: [1, 5],
      extra: [[780, 0], [45, 1]],
      fixedNote: 'Uttag, keystone, kabel, rör och arbete ingår i spannet.'
    }
  ];

  /* --- Multipliers, also part of the documented pricing table. --- */
  var URGENCY = {
    vanlig: { name: 'Vanlig tid', factor: 1.00, note: 'bokas in inom några veckor' },
    snabb: { name: 'Snabb tid', factor: 1.25, note: 'inplanerad med kort varsel' }
  };
  var SITE = {
    villa: { name: 'Villa eller radhus', factor: 1.00 },
    lagenhet: { name: 'Lägenhet', factor: 0.92 },
    lokal: { name: 'Lokal eller kontor', factor: 1.05 }
  };
  var SPREAD_LOW = 0.85;  /* range floor, normal conditions on site */
  var SPREAD_HIGH = 1.18; /* range ceiling, something unforeseen on site */

  var DEMO_NOTE = 'Exempelvärden. Material och arbete före eventuellt skatteavdrag. Spannet är en uppskattning, inte en offert.';
  var DECIMAL = function (n) { return n.toFixed(2).replace('.', ','); };

  /* --- helpers. No innerHTML anywhere: content is built with DOM calls. --- */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }
  function sek(n) {
    return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' kr';
  }
  function findJob(id) {
    for (var i = 0; i < JOBS.length; i++) if (JOBS[i].id === id) return JOBS[i];
    return JOBS[0];
  }
  function findStage(job, id) {
    for (var i = 0; i < job.stages.length; i++) if (job.stages[i].id === id) return job.stages[i];
    return job.stages[0];
  }
  function unitsOf(job, stage) {
    return (job.units || []).concat(stage.extraUnits || []).map(function (unit) {
      var limits = (stage.unitLimits || {})[unit[0]];
      if (!limits) return unit;
      var bounded = unit.slice();
      bounded[3] = limits[0];
      bounded[4] = limits[1];
      return bounded;
    });
  }
  /* Free allowance per unit id: a variant can override the job level included[],
     otherwise included[] is indexed the same way as extra[]. */
  function freeFor(job, stage, unitId) {
    var own = stage.free || {};
    if (own[unitId] !== undefined) return own[unitId];
    var extra = job.extra || [];
    for (var i = 0; i < extra.length; i++) {
      var unit = (job.units || [])[extra[i][1]];
      if (unit && unit[0] === unitId) return (job.included || [])[extra[i][1]] || 0;
    }
    return 0;
  }

  /* --- the calculation, in one place so the fixtures are reproducible. --- */
  function rowsFor(job, stage, values) {
    var rows = [['Utgångspris: ' + job.name + ', ' + stage.name.toLowerCase(), stage.min, stage.max]];
    if (stage.per) {
      /* A variant can charge per unit without a free allowance, such as extra
         outlets installed with the large distribution board replacement. */
      var pn = values[stage.per[1]] || 0;
      if (pn > 0) {
        rows.push([pn + ' x ' + sek(stage.per[0]) + ' ' + (stage.per[2] || 'tillkommande'), pn * stage.per[0], pn * stage.per[0]]);
      }
    }
    var extra = job.extra || [];
    for (var e = 0; e < extra.length; e++) {
      /* extra[e] is [kr per unit, index into job.units]. The values object is keyed
         by the unit id, not by the index, so the index has to be mapped first. */
      var unit = (job.units || [])[extra[e][1]];
      if (!unit) continue;
      var amount = (values[unit[0]] || 0) - freeFor(job, stage, unit[0]);
      if (amount > 0) {
        rows.push([amount + ' x ' + sek(extra[e][0]) + ' utöver det som ingår', amount * extra[e][0], amount * extra[e][0]]);
      }
    }
    return rows;
  }

  function computeQuote(jobId, stageId, values, siteId, urgencyId) {
    var job = findJob(jobId);
    var stage = findStage(job, stageId);
    var urgency = URGENCY[urgencyId] || URGENCY.vanlig;
    var site = SITE[siteId] || SITE.villa;
    var rows = rowsFor(job, stage, values);
    var subMin = 0;
    var subMax = 0;
    for (var i = 0; i < rows.length; i++) {
      subMin += rows[i][1];
      subMax += rows[i][2];
    }
    subMin *= urgency.factor;
    subMax *= urgency.factor;
    return {
      job: job,
      stage: stage,
      urgency: urgency,
      site: site,
      rows: rows,
      subMin: subMin,
      subMax: subMax,
      low: Math.round((subMin * SPREAD_LOW * site.factor) / 100) * 100,
      high: Math.round((subMax * SPREAD_HIGH * site.factor) / 100) * 100
    };
  }
  var est = document.querySelector('[data-estimator]');
  if (est) {
    var stageName = 'stage';
    var panels = Array.prototype.slice.call(est.querySelectorAll('[data-step]'));
    var stepList = Array.prototype.slice.call(est.querySelectorAll('.est__steps li'));
    var btnNext = est.querySelector('[data-next]');
    var btnPrev = est.querySelector('[data-prev]');
    var resultBox = est.querySelector('[data-result]');
    var resultLive = document.querySelector('[data-result-live]');
    var formSection = document.querySelector('[data-request]');
    var stageLegend = est.querySelector('[data-stage-legend]');
    var stageChoices = est.querySelector('[data-stage-choices]');
    var unitFields = est.querySelector('[data-unit-fields]');
    var current = 0;
    var builtFor = null;

    function currentJobId() {
      var checked = est.querySelector('input[name="job"]:checked');
      return checked ? checked.value : JOBS[0].id;
    }
    function currentStageId() {
      var checked = stageChoices.querySelector('input[name="' + stageName + '"]:checked');
      return checked ? checked.value : findJob(currentJobId()).stages[0].id;
    }
    function readValues() {
      var values = {};
      Array.prototype.forEach.call(est.querySelectorAll('input[data-unit-key]'), function (i) {
        values[i.getAttribute('data-unit-key')] = parseFloat(i.value) || 0;
      });
      return values;
    }

    /* Visible selection state without relying on :has(), so the chosen row reads
       the same in every browser. The radios carry the semantics either way. */
    function syncCheckedFamily(name) {
      Array.prototype.forEach.call(est.querySelectorAll('input[name="' + name + '"]'), function (input) {
        var label = input.parentNode;
        if (label && label.classList) label.classList.toggle('is-checked', input.checked);
      });
    }

    /* Step 2 is rebuilt from the chosen trade so the inputs always match the job. */
    function buildStage(jobId, force) {
      if (builtFor === jobId && !force) return;
      builtFor = jobId;
      var job = findJob(jobId);
      stageLegend.textContent = 'Steg 2. ' + job.name + ', storlek';
      stageChoices.textContent = '';
      unitFields.textContent = '';

      job.stages.forEach(function (st, i) {
        var label = el('label', 'choice');
        var input = document.createElement('input');
        input.type = 'radio';
        input.name = stageName;
        input.value = st.id;
        if (i === 0) input.checked = true;
        label.appendChild(input);
        label.appendChild(el('span', 'choice__name', st.name));
        label.appendChild(el('span', 'choice__meta', st.meta));
        stageChoices.appendChild(label);
      });

      unitsOf(job, job.stages[0]).forEach(function (u) {
        unitFields.appendChild(unitField(job, u));
      });
      syncCheckedFamily(stageName);
    }

    function unitField(job, u) {
      var wrap = el('div', 'field');
      var lab = el('label');
      lab.setAttribute('for', 'f-' + job.id + '-' + u[0]);
      lab.textContent = u[1];
      var input = document.createElement('input');
      input.type = 'number';
      input.id = 'f-' + job.id + '-' + u[0];
      input.name = u[0];
      input.setAttribute('data-unit-key', u[0]);
      input.min = String(u[3]);
      input.max = String(u[4]);
      input.step = String(u[5]);
      input.value = String(u[3]);
      input.inputMode = 'numeric';
      wrap.appendChild(lab);
      wrap.appendChild(input);
      wrap.appendChild(el('span', 'unit', u[2]));
      return wrap;
    }

    /* Rebuild when a variant changes the available inputs or their bounds. */
    function syncVariantFields() {
      var job = findJob(currentJobId());
      var stage = findStage(job, currentStageId());
      var wanted = unitsOf(job, stage);
      var present = unitFields.querySelectorAll('input[data-unit-key]');
      var same = present.length === wanted.length && wanted.every(function (u, i) {
        return present[i].getAttribute('data-unit-key') === u[0] &&
          present[i].min === String(u[3]) && present[i].max === String(u[4]) &&
          present[i].step === String(u[5]);
      });
      if (same) return;
      var keep = {};
      Array.prototype.forEach.call(unitFields.querySelectorAll('input[data-unit-key]'), function (i) {
        keep[i.getAttribute('data-unit-key')] = i.value;
      });
      unitFields.textContent = '';
      wanted.forEach(function (u) {
        var field = unitField(job, u);
        var input = field.querySelector('input');
        if (keep[u[0]] !== undefined && keep[u[0]] !== '') {
          input.value = String(Math.max(u[3], Math.min(u[4], Number(keep[u[0]]))));
        }
        unitFields.appendChild(field);
      });
    }

    /* Native constraint validation for the number fields on the step that is
       visible right now. An empty value, a value outside min/max or a value that
       does not sit on the step (for example -1 or 2,5) keeps the wizard on the
       step and lets the browser show its own message. Returns true when the step
       may be left. */
    function stepValid(index) {
      var box = panels[index];
      if (!box || index !== 1) return true;
      var fields = box.querySelectorAll('input[type="number"]');
      for (var i = 0; i < fields.length; i++) {
        var field = fields[i];
        if (String(field.value).trim() === '' || !field.checkValidity()) {
          field.reportValidity();
          field.focus();
          return false;
        }
      }
      return true;
    }

    function showStep(i, focus) {
      current = Math.max(0, Math.min(panels.length - 1, i));
      if (current === 1) buildStage(currentJobId(), false);
      panels.forEach(function (p, n) { p.hidden = n !== current; });
      stepList.forEach(function (li, n) {
        if (n === current) li.setAttribute('aria-current', 'step');
        else li.removeAttribute('aria-current');
        li.classList.toggle('is-done', n < current);
      });
      btnPrev.disabled = current === 0;
      btnNext.disabled = current === panels.length - 1;
      if (current === 1) syncVariantFields();
      if (current === 2) renderResult();
      if (focus) {
        var box = panels[current];
        var heading = box.querySelector('legend, h3');
        if (heading) {
          heading.setAttribute('tabindex', '-1');
          heading.focus();
        }
      }
    }

    function renderResult() {
      var job = findJob(currentJobId());
      var stage = findStage(job, currentStageId());
      var urgencyInput = est.querySelector('input[name="urgency"]:checked');
      var siteSelect = est.querySelector('#f-site');
      var q = computeQuote(job.id, stage.id, readValues(), siteSelect.value,
        urgencyInput ? urgencyInput.value : 'vanlig');

      resultBox.textContent = '';
      var headBox = el('div', 'est__result-head');
      headBox.appendChild(el('span', 'field-label', 'Din uppskattning'));
      var range = el('span', 'est__range');
      range.appendChild(el('span', 'est__range-low', sek(q.low)));
      range.appendChild(el('span', 'est__range-high', 'till ' + sek(q.high)));
      range.appendChild(el('span', null, 'Prisintervall inklusive moms'));
      headBox.appendChild(range);
      headBox.appendChild(el('p', 'note', job.name + ' · ' + stage.name + ' · ' + q.site.name + ' · ' + q.urgency.name));
      resultBox.appendChild(headBox);

      var breakdown = el('div', 'est__breakdown');
      var tbl = el('table', 'tbl');
      tbl.appendChild(el('caption', null, 'Underlag för spannet'));
      var thead = el('thead');
      var headRow = el('tr');
      headRow.appendChild(el('th', null, 'Post'));
      headRow.appendChild(el('th', 'num', 'Lägst'));
      headRow.appendChild(el('th', 'num', 'Högst'));
      thead.appendChild(headRow);
      tbl.appendChild(thead);
      var tbody = el('tbody');
      q.rows.forEach(function (r) {
        var tr = el('tr');
        tr.appendChild(el('td', null, r[0]));
        tr.appendChild(el('td', 'num', sek(r[1])));
        tr.appendChild(el('td', 'num', sek(r[2])));
        tbody.appendChild(tr);
      });
      tbl.appendChild(tbody);
      var tfoot = el('tfoot');
      var footRow = el('tr');
      footRow.appendChild(el('td', null, 'Delsumma efter tidsval'));
      footRow.appendChild(el('td', 'num', sek(q.subMin)));
      footRow.appendChild(el('td', 'num', sek(q.subMax)));
      tfoot.appendChild(footRow);
      tbl.appendChild(tfoot);
      breakdown.appendChild(tbl);
      resultBox.appendChild(breakdown);

      var muted = el('div', 'est__muted');
      muted.appendChild(el('h3', null, 'Antaganden'));
      var ul = el('ul');
      [
        'Exempelvärden. Material och arbete före eventuellt skatteavdrag.',
        'Avdrag kan finnas för arbete i bostad. Villkoren ändras över tid, kontrollera dem hos Skatteverket.',
        q.urgency.name + ': tidsfaktorn ' + DECIMAL(q.urgency.factor) + ' (' + q.urgency.note + ').',
        'Plats: ' + q.site.name + ', platsfaktorn ' + DECIMAL(q.site.factor) + '.',
        'Spannet går från ' + Math.round(SPREAD_LOW * 100) + ' procent vid normala förhållanden på plats till ' +
          Math.round(SPREAD_HIGH * 100) + ' procent när något tillkommer, till exempel dold kabelväg eller äldre material.',
        job.fixedNote + (job.fixedNoteExtra ? ' ' + job.fixedNoteExtra : ''),
        'Fast pris lämnas först efter att vi har sett platsen eller fått bilder.'
      ].forEach(function (t) { ul.appendChild(el('li', null, t)); });
      muted.appendChild(ul);
      resultBox.appendChild(muted);
      resultBox.appendChild(el('p', 'est__note', DEMO_NOTE));
      var requestLink = el('a', 'btn est__request-link', 'Prova en förfrågan');
      requestLink.href = '#forfragan-title';
      resultBox.appendChild(requestLink);

      if (resultLive) {
        resultLive.textContent = 'Uppskattning klar. ' + job.name + ', ' + stage.name + '. Intervall ' +
          sek(q.low) + ' till ' + sek(q.high) + '. Exempelvärden, inget skickas.';
      }
      if (formSection) {
        formSection.hidden = false;
        var sum = document.querySelector('[data-request-summary]');
        if (sum) {
          sum.textContent = job.name + ' · ' + stage.name + ' · ' + q.site.name + ' · intervall ' +
            sek(q.low) + ' till ' + sek(q.high);
        }
      }
    }

    btnNext.addEventListener('click', function () {
      if (!stepValid(current)) return;
      showStep(current + 1, true);
    });
    btnPrev.addEventListener('click', function () { showStep(current - 1, true); });

    function invalidateResult() {
      resultBox.textContent = '';
      if (resultLive) resultLive.textContent = '';
      if (formSection) {
        formSection.hidden = true;
        var sum = formSection.querySelector('[data-request-summary]');
        if (sum) sum.textContent = '';
      }
    }

    est.addEventListener('input', function () {
      if (current !== 2) invalidateResult();
    });

    est.addEventListener('change', function (e) {
      if (e.target.name === 'job') {
        buildStage(currentJobId(), true);
        syncVariantFields();
      }
      if (e.target.name === stageName) syncVariantFields();
      syncCheckedFamily('job');
      syncCheckedFamily(stageName);
      syncCheckedFamily('urgency');
      if (current === 2) renderResult();
      else invalidateResult();
    });

    /* Enter inside the wizard advances a step. Never submits anything (there is
       no form around the wizard). */
    est.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      var t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'SELECT')) {
        e.preventDefault();
        if (current < panels.length - 1) {
          if (stepValid(current)) showStep(current + 1, true);
        } else {
          renderResult();
        }
      }
    });

    showStep(0, false);
  }

  /* ===========================================================
     3b. Simulated request form. Never sends anything.
     =========================================================== */
  var form = document.querySelector('[data-request-form]');
  if (form) {
    var fields = {
      namn: form.querySelector('#f-namn'),
      ort: form.querySelector('#f-ort'),
      beskrivning: form.querySelector('#f-beskrivning'),
      kontakt: form.querySelector('#f-kontakt'),
      epost: form.querySelector('#f-epost')
    };
    var errorSummary = form.querySelector('[data-error-summary]');
    var errorList = errorSummary.querySelector('ul');
    var status = form.querySelector('[data-form-status]');
    var epostWrap = form.querySelector('[data-epost-wrap]');

    function validate() {
      var out = [];
      if (fields.namn.value.trim().length < 2) out.push([fields.namn, 'Skriv ett namn med minst två tecken.']);
      if (fields.ort.value.trim().length < 2) out.push([fields.ort, 'Skriv vilken ort jobbet gäller.']);
      if (fields.beskrivning.value.trim().length < 10) out.push([fields.beskrivning, 'Beskriv jobbet med minst tio tecken.']);
      if (!fields.kontakt.value) out.push([fields.kontakt, 'Välj hur vi skulle höra av oss.']);
      if (fields.kontakt.value === 'epost' && (!fields.epost.value.trim() || !fields.epost.checkValidity())) {
        out.push([fields.epost, 'Skriv en e-postadress om du väljer e-post.']);
      }
      return out;
    }

    function clearErrors() {
      Object.keys(fields).forEach(function (k) {
        fields[k].removeAttribute('aria-invalid');
        var box = document.getElementById(fields[k].id + '-err');
        if (box) box.textContent = '';
      });
      errorList.textContent = '';
      errorSummary.hidden = true;
      status.hidden = true;
    }

    function syncEpost() {
      var needed = fields.kontakt.value === 'epost';
      epostWrap.hidden = !needed;
      fields.epost.required = needed;
    }
    syncEpost();
    fields.kontakt.addEventListener('change', syncEpost);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearErrors();
      var errors = validate();
      if (errors.length) {
        errors.forEach(function (pair) {
          pair[0].setAttribute('aria-invalid', 'true');
          var box = document.getElementById(pair[0].id + '-err');
          if (box) box.textContent = pair[1];
          var li = document.createElement('li');
          var a = document.createElement('a');
          a.href = '#' + pair[0].id;
          a.textContent = pair[1];
          a.addEventListener('click', function (ev) { ev.preventDefault(); pair[0].focus(); });
          li.appendChild(a);
          errorList.appendChild(li);
        });
        errorSummary.hidden = false;
        errorSummary.focus();
        return;
      }
      var label = fields.kontakt.options[fields.kontakt.selectedIndex].textContent;
      status.textContent = '';
      status.appendChild(el('strong', null, 'Klart. Ingen förfrågan har skickats.'));
      status.appendChild(el('p', null, 'Uppgifterna har stannat i webbläsaren. I en riktig version hade en förfrågan ' +
        'gått vidare till firman, med svar via ' + label.toLowerCase() + '. Här skickas ingenting och ingenting sparas.'));
      status.hidden = false;
      status.focus();
      form.reset();
      syncEpost();
    });

    Object.keys(fields).forEach(function (k) {
      fields[k].addEventListener('input', function () {
        if (fields[k].getAttribute('aria-invalid') === 'true') {
          fields[k].removeAttribute('aria-invalid');
          var box = document.getElementById(fields[k].id + '-err');
          if (box) box.textContent = '';
        }
      });
    });
  }
})();
