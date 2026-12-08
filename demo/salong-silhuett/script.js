/* Salong Silhuett, demo site. Plain ES5/ES2015, no dependencies.
   Everything here is enhancement: without JS the pages still read, and the
   booking and price calculator say plainly that they need JS. Nothing is ever
   sent anywhere. */

(function () {
  'use strict';

  document.documentElement.classList.add('js');

  /* =========================================================
     1. Shared data. Prices and times are example values for the demo.
     ========================================================= */

  var TREATMENTS = [
    { id: '01', name: 'Klippning, dam', cat: 'klippning', catLabel: 'Klippning', price: 595, min: 45, max: 60,
      desc: 'Konsultation, tvätt och klippning formad efter hur håret faller. Vi pratar igenom hur mycket tid du vill lägga på morgonen innan vi börjar.',
      img: 'img/klippning.webp', w: 1100, h: 733,
      alt: 'Frisör formar håret med en locktång, med kunden sedd bakifrån.' },
    { id: '02', name: 'Klippning, kort', cat: 'klippning', catLabel: 'Klippning', price: 445, min: 30, max: 45,
      desc: 'Kort modell där maskin eller sax går över hela huvudet. Kanter och nacke avslutas för hand.',
      img: 'img/verktyg.webp', w: 1100, h: 733,
      alt: 'Saxar och kammar i en verktygsväska.' },
    { id: '03', name: 'Klippning, långt hår', cat: 'klippning', catLabel: 'Klippning', price: 745, min: 60, max: 75,
      desc: 'För dig som behåller längden. Vi arbetar i sektioner och tar bort det som tynger utan att formen försvinner.',
      img: 'img/salong.webp', w: 1600, h: 1200,
      alt: 'Tom salong med stolar och speglar.' },
    { id: '04', name: 'Helfärg', cat: 'farg', catLabel: 'Färg', price: 995, min: 120, max: 150,
      desc: 'En jämn ton över hela håret, upplagd i sektioner. Nyansen väljs efter din utgångsfärg och hur mycket grått som ska täckas.',
      img: 'img/farg.webp', w: 1100, h: 733,
      alt: 'Frisör behandlar hår vid en spegel.' },
    { id: '05', name: 'Slingor, halva huvudet', cat: 'farg', catLabel: 'Färg', price: 1195, min: 150, max: 180,
      desc: 'Ljusare partier kring ansiktet och i sidorna, med mjuk övergång mot din egen färg. Vi lägger folie i tunna partier.',
      img: 'img/klippning.webp', w: 1100, h: 733,
      alt: 'Frisör formar håret med en locktång, med kunden sedd bakifrån.' },
    { id: '06', name: 'Balayage', cat: 'farg', catLabel: 'Färg', price: 1695, min: 180, max: 240,
      desc: 'Frihandsmålad övergång från mörkare rot till ljusare längder. Arbetet görs i flera steg och kräver att du har tid.',
      img: 'img/farg.webp', w: 1100, h: 733,
      alt: 'Frisör behandlar hår vid en spegel.' },
    { id: '07', name: 'Föning och styling', cat: 'styling', catLabel: 'Styling', price: 395, min: 40, max: 60,
      desc: 'Tvätt, föning och form med borste eller tång. Passar före en middag eller ett fototillfälle.',
      img: 'img/borstar.webp', w: 1100, h: 733,
      alt: 'Hårborstar och kam på en handduk.' },
    { id: '08', name: 'Uppsättning', cat: 'styling', catLabel: 'Styling', price: 695, min: 60, max: 90,
      desc: 'Håret sätts upp för fest eller tillfälle. Vi provar formen och nålar upp den innan vi fäster något permanent.',
      img: 'img/salong.webp', w: 1600, h: 1200,
      alt: 'Tom salong med stolar och speglar.' },
    { id: '09', name: 'Djupvårdande kur', cat: 'vard', catLabel: 'Vård', price: 495, min: 30, max: 45,
      desc: 'Inpackning som får verka under värme och sköljs ur kallt. Håret blir mjukare att reda ut och lättare att föna.',
      img: 'img/borstar.webp', w: 1100, h: 733,
      alt: 'Hårborstar och kam på en handduk.' }
  ];

  var CATEGORIES = [
    { key: 'alla', label: 'Alla' },
    { key: 'klippning', label: 'Klippning' },
    { key: 'farg', label: 'Färg' },
    { key: 'styling', label: 'Styling' },
    { key: 'vard', label: 'Vård' }
  ];

  /* Opening hours as minutes from midnight, keyed by weekday (0 = Sunday).
     Example values for the demo. */
  var OPEN = {
    2: [600, 1080],
    3: [600, 1080],
    4: [600, 1080],
    5: [600, 1080],
    6: [600, 840]
  };
  var CLOSED_TEXT = { 0: 'Stängt på söndag', 1: 'Stängt på måndag' };
  var SLOT_STEP = 30;
  var BOOKING_DAYS = 14;

  /* =========================================================
     2. Small helpers
     ========================================================= */

  function kr(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' kr';
  }

  function durText(m) {
    if (m < 60) return m + ' min';
    var h = Math.floor(m / 60);
    var r = m % 60;
    return r ? h + ' tim ' + r + ' min' : h + ' tim';
  }

  function durRange(a, b) {
    return a === b ? durText(a) : durText(a) + ' till ' + durText(b);
  }

  function clock(min) {
    var h = Math.floor(min / 60);
    var m = min % 60;
    return (h < 10 ? '0' : '') + h + '.' + (m < 10 ? '0' : '') + m;
  }

  function byId(id) {
    return TREATMENTS.filter(function (t) { return t.id === id; })[0] || null;
  }

  function stockholmNow() {
    var parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Stockholm', weekday: 'short', year: 'numeric', month: '2-digit',
      day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var DAYS = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return {
      dow: DAYS[parts.weekday],
      minutes: (parseInt(parts.hour, 10) % 24) * 60 + parseInt(parts.minute, 10),
      y: parseInt(parts.year, 10),
      m: parseInt(parts.month, 10),
      d: parseInt(parts.day, 10)
    };
  }

  var now = stockholmNow();

  function isoOf(d) {
    var m = d.getMonth() + 1;
    var day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }

  function shortDay(d) {
    return new Intl.DateTimeFormat('sv-SE', { day: 'numeric', month: 'short' })
      .format(d).replace('.', '');
  }

  function weekdayShort(d) {
    return new Intl.DateTimeFormat('sv-SE', { weekday: 'short' }).format(d);
  }

  function longDay(d) {
    var s = new Intl.DateTimeFormat('sv-SE', { weekday: 'long', day: 'numeric', month: 'long' }).format(d);
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  /* Deterministic pseudo random from a string. The same date always gives the
     same example times, so the demo behaves the same on every reload. */
  function seedOf(str) {
    var h = 7;
    for (var i = 0; i < str.length; i++) {
      h = (h * 31 + str.charCodeAt(i)) % 2147483647;
    }
    return h;
  }

  function pseudo(seed, index) {
    var x = (seed + index * 2654435761) % 2147483647;
    x ^= x >>> 13;
    x = (x * 1274126177) % 2147483647;
    return (x >>> 0) / 2147483647;
  }

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function scrollToTop(el) {
    if (!el) return;
    try {
      el.scrollIntoView({ block: 'start' });
    } catch (e) {
      el.scrollIntoView(true);
    }
  }

  /* =========================================================
     3. Mobile navigation
     ========================================================= */

  (function navigation() {
    var head = document.querySelector('.masthead');
    if (!head) return;
    var toggle = head.querySelector('.nav-toggle');
    if (!toggle) return;

    function setOpen(open, returnFocus) {
      head.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      if (open) {
        var first = head.querySelector('.nav a');
        if (first) first.focus();
      } else if (returnFocus) {
        toggle.focus();
      }
    }

    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true', false);
    });

    document.addEventListener('keydown', function (e) {
      if ((e.key === 'Escape' || e.key === 'Esc') && head.classList.contains('is-open')) {
        setOpen(false, true);
      }
    });

    document.addEventListener('click', function (e) {
      if (head.classList.contains('is-open') && !head.contains(e.target)) setOpen(false, false);
    });

    head.addEventListener('focusout', function (e) {
      if (head.classList.contains('is-open') && e.relatedTarget && !head.contains(e.relatedTarget)) {
        setOpen(false, false);
      }
    });

    if (window.matchMedia) {
      var mq = window.matchMedia('(min-width: 881px)');
      var onChange = function (m) { if (m.matches) setOpen(false, false); };
      if (mq.addEventListener) mq.addEventListener('change', onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }
  }());

  /* =========================================================
     4. Treatment filter (behandlingar.html)
     ========================================================= */

  (function filter() {
    var group = document.querySelector('[data-filter]');
    var list = document.querySelector('[data-gallery]');
    var status = document.querySelector('[data-filter-status]');
    if (!group || !list) return;

    var buttons = Array.prototype.slice.call(group.querySelectorAll('button'));
    var items = Array.prototype.slice.call(list.children);

    function apply(key) {
      var shown = 0;
      var label = 'Alla';
      buttons.forEach(function (b) {
        var on = b.getAttribute('data-cat') === key;
        b.setAttribute('aria-pressed', String(on));
        if (on) label = b.textContent.trim();
      });
      items.forEach(function (li) {
        var match = key === 'alla' || li.getAttribute('data-cat') === key;
        li.hidden = !match;
        if (match) shown++;
      });
      if (status) {
        status.textContent = shown === items.length
          ? 'Visar alla ' + items.length + ' behandlingar.'
          : 'Visar ' + shown + ' av ' + items.length + ' behandlingar i ' + label.toLowerCase() + '.';
      }
    }

    buttons.forEach(function (b) {
      b.addEventListener('click', function () { apply(b.getAttribute('data-cat')); });
    });

    apply('alla');
  }());

  /* =========================================================
     5. Price calculator (priser.html)
     ========================================================= */

  (function calculator() {
    var box = document.querySelector('[data-calc]');
    if (!box) return;

    var fields = box.querySelector('[data-calc-fields]');
    var priceOut = box.querySelector('[data-calc-price]');
    var timeOut = box.querySelector('[data-calc-time]');
    var countOut = box.querySelector('[data-calc-count]');
    var go = box.querySelector('[data-calc-go]');
    var live = box.querySelector('[data-calc-status]');

    var chosen = [];

    TREATMENTS.forEach(function (t) {
      var label = document.createElement('label');
      label.className = 'choice';
      label.setAttribute('for', 'c-' + t.id);

      var input = document.createElement('input');
      input.type = 'checkbox';
      input.id = 'c-' + t.id;
      input.value = t.id;

      var text = document.createElement('span');
      var name = document.createElement('span');
      name.className = 'choice__name';
      name.textContent = t.name;
      var meta = document.createElement('span');
      meta.className = 'choice__meta';
      meta.textContent = t.catLabel + ', ' + durRange(t.min, t.max) + ', från ' + kr(t.price);
      text.appendChild(name);
      text.appendChild(meta);

      label.appendChild(input);
      label.appendChild(text);
      fields.appendChild(label);

      input.addEventListener('change', function () {
        chosen = input.checked
          ? chosen.concat([t.id])
          : chosen.filter(function (id) { return id !== t.id; });
        update();
      });
    });

    function update() {
      var picks = chosen.map(byId).filter(Boolean);
      var price = 0;
      var min = 0;
      var max = 0;
      picks.forEach(function (t) {
        price += t.price;
        min += t.min;
        max += t.max;
      });

      priceOut.textContent = picks.length ? 'från ' + kr(price) : '0 kr';
      timeOut.textContent = picks.length ? durRange(min, max) : '0 min';
      countOut.textContent = picks.length === 1 ? '1 behandling' : picks.length + ' behandlingar';

      if (picks.length) {
        go.removeAttribute('aria-disabled');
        go.setAttribute('href', 'boka.html?vald=' + chosen.join(','));
        live.textContent = picks.length + ' valda. Uppskattat pris från ' + kr(price) + ', tid ' + durRange(min, max) + '.';
      } else {
        go.setAttribute('aria-disabled', 'true');
        go.setAttribute('href', 'boka.html');
        live.textContent = 'Inga behandlingar valda.';
      }
    }

    go.addEventListener('click', function (e) {
      if (go.getAttribute('aria-disabled') === 'true') {
        e.preventDefault();
        live.textContent = 'Välj minst en behandling först.';
      }
    });

    update();
  }());

  /* =========================================================
     6. Booking simulation (boka.html)
     ========================================================= */

  (function booking() {
    var root = document.querySelector('[data-book]');
    if (!root) return;

    var stepsNav = Array.prototype.slice.call(root.querySelectorAll('.steps__item'));
    var panels = Array.prototype.slice.call(root.querySelectorAll('[data-panel]'));
    var stepFields = {
      1: root.querySelector('[data-panel="1"]'),
      2: root.querySelector('[data-panel="2"]'),
      3: root.querySelector('[data-panel="3"]'),
      4: root.querySelector('[data-panel="4"]')
    };
    var step1Box = root.querySelector('[data-step1]');
    var dayBox = root.querySelector('[data-days]');
    var slotBox = root.querySelector('[data-slots]');
    var slotHint = root.querySelector('[data-slot-hint]');
    var summaryBox = root.querySelector('[data-summary]');
    var confirmBox = root.querySelector('[data-confirm]');
    var confirmLines = root.querySelector('[data-confirm-lines]');
    var form = root.querySelector('[data-book-form]');
    var live = root.querySelector('[data-book-status]');
    var preselectedNote = root.querySelector('[data-preselected]');

    var state = { step: 1, chosen: [], date: null, time: null };

    /* ---- read preselection from priser.html ---- */
    /* A malformed percent sequence must not break the booking form, so an
       unreadable value is ignored and the visitor simply starts with no pick. */
    function decodeParam(raw) {
      try {
        return decodeURIComponent(raw);
      } catch (e) {
        return '';
      }
    }

    function readPreselection() {
      var raw = '';
      var q = location.search.replace(/^\?/, '');
      q.split('&').forEach(function (pair) {
        var bits = pair.split('=');
        if (bits[0] === 'vald') raw = decodeParam(bits[1] || '');
      });
      if (!raw && location.hash.indexOf('#vald=') === 0) {
        raw = decodeParam(location.hash.replace('#vald=', ''));
      }
      if (!raw) return [];
      return raw.split(',').map(function (s) { return s.replace(/\D/g, ''); })
        .filter(function (id) { return !!byId(id); });
    }

    state.chosen = readPreselection();

    /* ---- step 1: treatments ---- */
    TREATMENTS.forEach(function (t) {
      var label = document.createElement('label');
      label.className = 'choice';
      label.setAttribute('for', 'b-' + t.id);

      var input = document.createElement('input');
      input.type = 'checkbox';
      input.id = 'b-' + t.id;
      input.value = t.id;
      input.checked = state.chosen.indexOf(t.id) !== -1;

      var text = document.createElement('span');
      var name = document.createElement('span');
      name.className = 'choice__name';
      name.textContent = t.name;
      var meta = document.createElement('span');
      meta.className = 'choice__meta';
      meta.textContent = t.catLabel + ', ' + durRange(t.min, t.max) + ', från ' + kr(t.price);
      text.appendChild(name);
      text.appendChild(meta);

      label.appendChild(input);
      label.appendChild(text);
      step1Box.appendChild(label);

      input.addEventListener('change', function () {
        state.chosen = input.checked
          ? state.chosen.concat([t.id])
          : state.chosen.filter(function (id) { return id !== t.id; });
        state.time = null;
        buildSlots();
        updateSummary();
      });
    });

    if (state.chosen.length && preselectedNote) {
      preselectedNote.hidden = false;
      preselectedNote.textContent = state.chosen.length === 1
        ? '1 behandling är förvald från prissidan.'
        : state.chosen.length + ' behandlingar är förvalda från prissidan.';
    }

    /* ---- step 2: days ---- */
    var today = new Date(now.y, now.m - 1, now.d);

    function buildDays() {
      dayBox.innerHTML = '';
      for (var i = 0; i < BOOKING_DAYS; i++) {
        var d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
        var dow = d.getDay();
        var open = OPEN[dow];
        var closed = !open;
        var lateToday = false;
        if (!closed && i === 0 && now.minutes > open[1] - SLOT_STEP * 2) lateToday = true;
        var off = closed || lateToday;

        var label = document.createElement('label');
        label.className = 'slot' + (off ? ' is-off' : '');
        label.setAttribute('for', 'd-' + isoOf(d));

        var input = document.createElement('input');
        input.type = 'radio';
        input.name = 'dag';
        input.id = 'd-' + isoOf(d);
        input.value = isoOf(d);
        if (off) input.disabled = true;

        var face = document.createElement('span');
        face.className = 'slot__face';
        face.appendChild(document.createTextNode(shortDay(d)));
        var small = document.createElement('small');
        if (closed) small.textContent = CLOSED_TEXT[dow] || 'Stängt';
        else if (lateToday) small.textContent = 'Dagen är slut';
        else small.textContent = weekdayShort(d) + ', ' + clock(open[0]) + ' till ' + clock(open[1]);
        face.appendChild(small);

        label.appendChild(input);
        label.appendChild(face);
        dayBox.appendChild(label);

        input.addEventListener('change', function (ev) {
          var val = ev.target.value;
          var bits = val.split('-');
          state.date = new Date(parseInt(bits[0], 10), parseInt(bits[1], 10) - 1, parseInt(bits[2], 10));
          state.time = null;
          buildSlots();
          updateSummary();
        });
      }
    }

    /* ---- step 3: example time slots ---- */
    function totals() {
      var picks = state.chosen.map(byId).filter(Boolean);
      var min = 0, max = 0, price = 0;
      picks.forEach(function (t) { min += t.min; max += t.max; price += t.price; });
      return { picks: picks, min: min, max: max, price: price };
    }

    function buildSlots() {
      slotBox.innerHTML = '';
      if (!state.date) {
        slotHint.textContent = 'Välj en dag först, så visas exempeltider här.';
        return;
      }
      var dow = state.date.getDay();
      var open = OPEN[dow];
      if (!open) {
        slotHint.textContent = 'Salongen har stängt den här dagen. Välj en annan dag i steg 2.';
        return;
      }

      var t = totals();
      var need = t.max || 60;
      var seed = seedOf(isoOf(state.date));
      var isToday = isoOf(state.date) === isoOf(today);
      var count = 0;
      var index = 0;

      for (var start = open[0]; start + SLOT_STEP <= open[1]; start += SLOT_STEP) {
        var fits = start + need <= open[1];
        var passed = isToday && start < now.minutes + SLOT_STEP;
        var taken = pseudo(seed, index) < 0.42;
        var off = !fits || passed || taken;
        var reason = !fits ? 'Hinner inte' : (passed ? 'Passerat' : 'Upptaget');

        var label = document.createElement('label');
        label.className = 'slot' + (off ? ' is-off' : '');
        label.setAttribute('for', 't-' + start);

        var input = document.createElement('input');
        input.type = 'radio';
        input.name = 'tid';
        input.id = 't-' + start;
        input.value = clock(start);
        if (off) input.disabled = true;

        var face = document.createElement('span');
        face.className = 'slot__face';
        face.appendChild(document.createTextNode(clock(start)));
        var small = document.createElement('small');
        small.textContent = off ? reason : 'Ledig';
        face.appendChild(small);

        label.appendChild(input);
        label.appendChild(face);
        slotBox.appendChild(label);

        if (!off) {
          count++;
          input.addEventListener('change', function (ev) {
            state.time = ev.target.value;
            updateSummary();
          });
        }
        index++;
      }

      slotHint.textContent = count
        ? 'Exempeltider, exempel. ' + count + ' tider visas som lediga den här dagen. Tiderna är påhittade och bokar ingenting.'
        : 'Inga lediga exempeltider den här dagen. Prova en annan dag.';
    }

    /* ---- summary ---- */
    function updateSummary() {
      var t = totals();
      summaryBox.innerHTML = '';

      if (!t.picks.length) {
        var empty = document.createElement('p');
        empty.className = 'summary-empty';
        empty.textContent = 'Inget valt än. Välj behandling i steg 1.';
        summaryBox.appendChild(empty);
      } else {
        var ul = document.createElement('ul');
        ul.className = 'summary-list';
        t.picks.forEach(function (p) {
          var li = document.createElement('li');
          var a = document.createElement('span');
          a.textContent = p.name;
          var b = document.createElement('span');
          b.textContent = kr(p.price);
          li.appendChild(a);
          li.appendChild(b);
          ul.appendChild(li);
        });
        var totalRow = document.createElement('li');
        var sa = document.createElement('span');
        sa.textContent = 'Pris, exempelsumma';
        var sb = document.createElement('span');
        sb.textContent = kr(t.price);
        totalRow.appendChild(sa);
        totalRow.appendChild(sb);
        ul.appendChild(totalRow);
        summaryBox.appendChild(ul);
      }

      var dl = document.createElement('dl');
      dl.className = 'confirm__lines';
      addLine(dl, 'Antal', t.picks.length === 1 ? '1 behandling' : t.picks.length + ' behandlingar');
      addLine(dl, 'Tid i salongen', t.picks.length ? durRange(t.min, t.max) : '0 min');
      addLine(dl, 'Dag', state.date ? longDay(state.date) : 'Inte vald');
      addLine(dl, 'Klocka', state.time || 'Inte vald');
      summaryBox.appendChild(dl);
    }

    function addLine(dl, label, value) {
      var row = document.createElement('div');
      var dt = document.createElement('dt');
      dt.textContent = label;
      var dd = document.createElement('dd');
      dd.textContent = value;
      row.appendChild(dt);
      row.appendChild(dd);
      dl.appendChild(row);
      return row;
    }

    /* ---- steps ---- */
    function goTo(step, isInitial) {
      state.step = step;
      panels.forEach(function (p) {
        p.hidden = String(p.getAttribute('data-panel')) !== String(step);
      });
      stepsNav.forEach(function (li) {
        var n = parseInt(li.getAttribute('data-step'), 10);
        if (n === step) li.setAttribute('aria-current', 'step');
        else li.removeAttribute('aria-current');
        li.classList.toggle('is-done', n < step);
      });
      var titles = {
        1: 'Steg 1 av 4, välj behandling.',
        2: 'Steg 2 av 4, välj dag.',
        3: 'Steg 3 av 4, välj tid.',
        4: 'Steg 4 av 4, fyll i namn och kontakt.'
      };
      if (isInitial) return;
      live.textContent = titles[step] || '';
      var panel = stepFields[step];
      if (panel) panel.focus();
      scrollToTop(root);
    }

    function problem(msg) {
      live.textContent = msg;
    }

    Array.prototype.forEach.call(root.querySelectorAll('[data-next]'), function (btn) {
      btn.addEventListener('click', function () {
        var from = state.step;
        if (from === 1 && !state.chosen.length) {
          problem('Välj minst en behandling innan du går vidare.');
          return;
        }
        if (from === 2 && !state.date) {
          problem('Välj en dag innan du går vidare.');
          return;
        }
        if (from === 3 && !state.time) {
          problem('Välj en tid innan du går vidare.');
          return;
        }
        goTo(from + 1);
      });
    });

    Array.prototype.forEach.call(root.querySelectorAll('[data-back]'), function (btn) {
      btn.addEventListener('click', function () {
        if (state.step > 1) goTo(state.step - 1);
      });
    });

    Array.prototype.forEach.call(root.querySelectorAll('[data-restart]'), function (btn) {
      btn.addEventListener('click', function () {
        form.reset();
        Array.prototype.forEach.call(step1Box.querySelectorAll('input[type="checkbox"]'), function (cb) {
          cb.checked = false;
        });
        Array.prototype.forEach.call(dayBox.querySelectorAll('input[type="radio"]'), function (rb) {
          rb.checked = false;
        });
        state.chosen = [];
        state.date = null;
        state.time = null;
        if (preselectedNote) preselectedNote.hidden = true;
        confirmBox.hidden = true;
        confirmLines.innerHTML = '';
        buildSlots();
        updateSummary();
        clearErrors();
        goTo(1);
        live.textContent = 'Ny bokning påbörjad. Steg 1 av 4, välj behandling.';
      });
    });

    /* ---- step 4 validation ---- */
    var fName = form.querySelector('#f-namn');
    var fContact = form.querySelector('#f-kontakt');
    var errorSummary = form.querySelector('[data-errors]');

    function validate() {
      var errors = [];
      if (fName.value.trim().length < 2) {
        errors.push([fName, 'Skriv ett namn med minst två tecken.']);
      }
      var contact = fContact.value.trim();
      var looksMail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contact);
      var looksPhone = /^[0-9 +()\-]{6,}$/.test(contact);
      if (!contact) {
        errors.push([fContact, 'Skriv ett telefonnummer eller en e-postadress.']);
      } else if (!looksMail && !looksPhone) {
        errors.push([fContact, 'Skriv ett telefonnummer eller en e-postadress.']);
      }
      return errors;
    }

    function clearErrors() {
      [fName, fContact].forEach(function (el) {
        el.removeAttribute('aria-invalid');
        var err = document.getElementById(el.id + '-err');
        if (err) err.textContent = '';
      });
      errorSummary.hidden = true;
      errorSummary.querySelector('ul').innerHTML = '';
    }

    [fName, fContact].forEach(function (el) {
      el.addEventListener('input', function () {
        if (el.getAttribute('aria-invalid') === 'true') {
          el.removeAttribute('aria-invalid');
          var err = document.getElementById(el.id + '-err');
          if (err) err.textContent = '';
        }
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearErrors();
      var errors = validate();
      if (errors.length) {
        var ul = errorSummary.querySelector('ul');
        errors.forEach(function (pair) {
          pair[0].setAttribute('aria-invalid', 'true');
          var err = document.getElementById(pair[0].id + '-err');
          if (err) err.textContent = pair[1];
          var li = document.createElement('li');
          var a = document.createElement('a');
          a.href = '#' + pair[0].id;
          a.textContent = pair[1];
          a.addEventListener('click', function (ev) {
            ev.preventDefault();
            pair[0].focus();
          });
          li.appendChild(a);
          ul.appendChild(li);
        });
        errorSummary.hidden = false;
        errorSummary.focus();
        live.textContent = 'Formuläret har ' + errors.length + (errors.length === 1 ? ' fel.' : ' fel.');
        return;
      }

      var t = totals();
      confirmLines.innerHTML = '';
      addLine(confirmLines, 'Behandlingar', t.picks.map(function (p) { return p.name; }).join(', '));
      addLine(confirmLines, 'Tid i salongen', durRange(t.min, t.max));
      addLine(confirmLines, 'Pris, exempelsumma', kr(t.price));
      addLine(confirmLines, 'Dag', state.date ? longDay(state.date) : 'Inte vald');
      addLine(confirmLines, 'Klocka', state.time || 'Inte vald');
      addLine(confirmLines, 'Namn', fName.value.trim());
      addLine(confirmLines, 'Kontakt', fContact.value.trim());

      confirmBox.hidden = false;
      confirmBox.focus();
      live.textContent = 'Exempel. Ingen tid har bokats och inga uppgifter har skickats.';
      scrollToTop(confirmBox);
    });

    buildDays();
    buildSlots();
    updateSummary();
    goTo(1, true);
  }());
}());
