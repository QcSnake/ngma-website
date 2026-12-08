/* Kafé Bryggan demo. Plain ES5, no dependencies. Everything here is enhancement:
   the pages are complete without JS. */
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  /* ---------- time in Stockholm ---------- */
  // Example schedule. Minutes from midnight, keyed by weekday (0 = Sunday).
  var SCHEDULE = {
    0: [540, 960], 1: [420, 1080], 2: [420, 1080], 3: [420, 1080],
    4: [420, 1080], 5: [420, 1080], 6: [540, 960]
  };
  var DAYS = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

  function stockholmNow() {
    var parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Stockholm', weekday: 'short', year: 'numeric', month: '2-digit',
      day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var hour = parseInt(parts.hour, 10) % 24;
    return {
      dow: DAYS[parts.weekday],
      minutes: hour * 60 + parseInt(parts.minute, 10),
      iso: parts.year + '-' + parts.month + '-' + parts.day
    };
  }

  function clock(min) {
    var h = Math.floor(min / 60), m = min % 60;
    return (h < 10 ? '0' : '') + h + '.' + (m < 10 ? '0' : '') + m;
  }

  var now = stockholmNow();

  /* ---------- open status chip ---------- */
  function statusFor(t) {
    var today = SCHEDULE[t.dow];
    if (t.minutes >= today[0] && t.minutes < today[1]) {
      return { state: 'open', text: 'Öppet nu, stänger ' + clock(today[1]) };
    }
    if (t.minutes < today[0]) {
      return { state: 'closed', text: 'Stängt, öppnar idag ' + clock(today[0]) };
    }
    var tomorrow = SCHEDULE[(t.dow + 1) % 7];
    return { state: 'closed', text: 'Stängt, öppnar imorgon ' + clock(tomorrow[0]) };
  }

  var st = statusFor(now);
  Array.prototype.forEach.call(document.querySelectorAll('[data-open-status]'), function (el) {
    el.setAttribute('data-state', st.state);
    var txt = el.querySelector('.status__text');
    if (txt) txt.textContent = st.text;
    el.setAttribute('title', 'Enligt exempeltiderna för exempelsidan');
  });

  /* ---------- today's date + today's row ---------- */
  var todayEl = document.querySelector('[data-today]');
  if (todayEl) {
    var label = new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'Europe/Stockholm', weekday: 'long', day: 'numeric', month: 'long'
    }).format(new Date());
    todayEl.textContent = label.charAt(0).toUpperCase() + label.slice(1);
  }
  var todayRow = document.querySelector('[data-hours] tr[data-day="' + now.dow + '"]');
  if (todayRow) {
    todayRow.classList.add('is-today');
    var th = todayRow.querySelector('th');
    if (th) th.setAttribute('aria-label', th.textContent + ', idag');
  }

  /* ---------- mobile navigation ---------- */
  var head = document.querySelector('.site-head');
  var toggle = head && head.querySelector('.nav-toggle');
  if (toggle) {
    var setOpen = function (open, returnFocus) {
      head.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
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
    });
    document.addEventListener('click', function (e) {
      if (head.classList.contains('is-open') && !head.contains(e.target)) setOpen(false, false);
    });
    // close when focus leaves the header (e.g. tabbing past the last link)
    head.addEventListener('focusout', function (e) {
      if (head.classList.contains('is-open') && e.relatedTarget && !head.contains(e.relatedTarget)) setOpen(false, false);
    });
    window.matchMedia('(min-width: 861px)').addListener(function (mq) { if (mq.matches) setOpen(false, false); });
  }

  /* ---------- menu tabs ---------- */
  var tablist = document.querySelector('[data-tablist]');
  if (tablist) {
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
    var panels = Array.prototype.slice.call(document.querySelectorAll('[data-panel]'));
    tablist.hidden = false;
    panels.forEach(function (p) {
      p.setAttribute('role', 'tabpanel');
      p.setAttribute('tabindex', '0');
    });

    var select = function (tab, focus, updateHash) {
      var key = tab.getAttribute('data-hash');
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      panels.forEach(function (p) {
        p.hidden = key !== 'allt' && p.id !== key;
        // in "Visa allt" each panel is labelled by its own heading, otherwise by the tab
        p.setAttribute('aria-labelledby', key === 'allt' ? 'h-' + p.id : 'tab-' + p.id);
      });
      if (focus) tab.focus();
      if (updateHash && window.history && history.replaceState) {
        history.replaceState(null, '', key === 'allt' ? location.pathname : '#' + key);
      }
    };

    var fromHash = function () {
      var key = (location.hash || '').replace('#', '');
      var match = tabs.filter(function (t) { return t.getAttribute('data-hash') === key; })[0];
      select(match || tabs[0], false, false);
    };

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(tab, false, true); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight' || e.key === 'Right') next = tabs[(i + 1) % tabs.length];
        else if (e.key === 'ArrowLeft' || e.key === 'Left') next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') next = tabs[0];
        else if (e.key === 'End') next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); select(next, true, true); }
      });
    });
    window.addEventListener('hashchange', fromHash);
    fromHash();
  }

  /* ---------- table booking form (simulated) ---------- */
  var form = document.querySelector('[data-book-form]');
  if (form) {
    var f = {
      date: form.querySelector('#f-date'),
      time: form.querySelector('#f-time'),
      guests: form.querySelector('#f-guests'),
      name: form.querySelector('#f-name')
    };
    var summary = form.querySelector('#error-summary');
    var statusBox = form.querySelector('#form-status');
    f.date.min = now.iso;

    var parseTime = function (v) {
      var p = v.split('.');
      return parseInt(p[0], 10) * 60 + parseInt(p[1], 10);
    };

    var validate = function () {
      var errors = [];
      var d = f.date.value;
      var dow = null;
      if (!d) {
        errors.push([f.date, 'Välj ett datum.']);
      } else if (d < now.iso) {
        errors.push([f.date, 'Datumet har redan varit. Välj idag eller senare.']);
      } else {
        var bits = d.split('-');
        dow = new Date(+bits[0], +bits[1] - 1, +bits[2]).getDay();
      }
      if (!f.time.value) {
        errors.push([f.time, 'Välj en tid.']);
      } else if (dow !== null) {
        var t = parseTime(f.time.value);
        var open = SCHEDULE[dow];
        // last booking 30 minutes before closing
        if (t < open[0] || t > open[1] - 30) {
          errors.push([f.time, 'Den dagen tar vi emot bokningar mellan ' + clock(open[0]) + ' och ' + clock(open[1] - 30) + '.']);
        } else if (d === now.iso && t <= now.minutes) {
          errors.push([f.time, 'Den tiden har redan passerat idag.']);
        }
      }
      if (!f.guests.value) {
        errors.push([f.guests, 'Välj hur många ni blir.']);
      } else if (+f.guests.value > 8) {
        errors.push([f.guests, 'Större sällskap än 8 bokas på plats i kaféet.']);
      }
      if (f.name.value.trim().length < 2) {
        errors.push([f.name, 'Skriv ett namn med minst två tecken.']);
      }
      return errors;
    };

    var clearErrors = function () {
      Object.keys(f).forEach(function (k) {
        f[k].removeAttribute('aria-invalid');
        document.getElementById(f[k].id + '-err').textContent = '';
      });
      summary.hidden = true;
      summary.querySelector('ul').innerHTML = '';
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearErrors();
      statusBox.hidden = true;
      var errors = validate();
      if (errors.length) {
        var ul = summary.querySelector('ul');
        errors.forEach(function (err) {
          err[0].setAttribute('aria-invalid', 'true');
          document.getElementById(err[0].id + '-err').textContent = err[1];
          var li = document.createElement('li');
          var a = document.createElement('a');
          a.href = '#' + err[0].id;
          a.textContent = err[1];
          a.addEventListener('click', function (ev) { ev.preventDefault(); err[0].focus(); });
          li.appendChild(a);
          ul.appendChild(li);
        });
        summary.hidden = false;
        summary.focus();
        return;
      }
      var bits = f.date.value.split('-');
      var nice = new Intl.DateTimeFormat('sv-SE', { weekday: 'long', day: 'numeric', month: 'long' })
        .format(new Date(+bits[0], +bits[1] - 1, +bits[2]));
      var guests = +f.guests.value;
      statusBox.innerHTML = '';
      var strong = document.createElement('strong');
      strong.textContent = 'Det här är ett exempel. Ingen bokning har skickats.';
      var p = document.createElement('p');
      p.textContent = 'På en riktig sida hade ett bord för ' + guests + (guests === 1 ? ' person' : ' personer') +
        ' nu bokats ' + nice + ' klockan ' + f.time.value + '. Inga uppgifter har sparats eller skickats någonstans.';
      statusBox.appendChild(strong);
      statusBox.appendChild(p);
      statusBox.hidden = false;
      statusBox.focus();
      form.reset();
    });

    // Clear a field's error while the user corrects it. Uses 'input', not 'change':
    // 'change' fires on blur, i.e. on mousedown on the submit button, and the
    // collapsing error line would move the button away before the click lands.
    Object.keys(f).forEach(function (k) {
      f[k].addEventListener('input', function () {
        if (f[k].getAttribute('aria-invalid') === 'true') {
          f[k].removeAttribute('aria-invalid');
          document.getElementById(f[k].id + '-err').textContent = '';
        }
      });
    });
  }
})();
