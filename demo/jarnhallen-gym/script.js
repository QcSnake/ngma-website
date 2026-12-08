/* Järnhallen Gym, demosida. Vanlig JavaScript utan beroenden och utan
   externa anrop. Allt här är förbättring: utan skript går varje sida att
   läsa, schemat ligger som en statisk tabell, och bokningen och formuläret
   säger själva att de kräver JavaScript. Ingenting skickas någonstans. */

(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Rulla bara när målet faktiskt ligger utanför vyn, så att sidan inte
     hoppar i onödan på en bred skärm. */
  function scrollToEl(el) {
    if (!el || reduceMotion) return;
    var r = el.getBoundingClientRect();
    if (r.top >= 0 && r.bottom <= window.innerHeight) return;
    try {
      el.scrollIntoView({ block: 'nearest' });
    } catch (e) {
      el.scrollIntoView();
    }
  }

  /* =========================================================
     1. Meny på mobil
     ========================================================= */

  (function navigation() {
    var head = document.querySelector('.masthead');
    if (!head) return;
    var toggle = head.querySelector('.nav-toggle');
    if (!toggle) return;

    function setOpen(open, returnFocus) {
      head.classList.toggle('is-open', open);
      document.body.classList.toggle('menu-open', open);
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

    head.querySelectorAll('.nav a').forEach(function (link) {
      link.addEventListener('click', function () { setOpen(false, false); });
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
      var mq = window.matchMedia('(min-width: 901px)');
      var onChange = function (m) { if (m.matches) setOpen(false, false); };
      if (mq.addEventListener) mq.addEventListener('change', onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }
  }());

  // Animate only observed content; everything remains readable without JavaScript.
  if ('IntersectionObserver' in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.band__huvud, .story__photo, .story__copy, .wide-photo, .training-notes, .medlemskap-rad, .nivaer li').forEach(function (el) {
      el.classList.add('reveal');
      revealObserver.observe(el);
    });
  }

  /* =========================================================
     2. Schema: filter och simulerad bokning
     ========================================================= */

  (function schema() {
    var table = document.querySelector('[data-schema]');
    if (!table) return;

    var rows = Array.prototype.slice.call(table.querySelectorAll('tbody tr'));
    var filterForm = document.querySelector('[data-filter]');
    var filterStatus = document.querySelector('[data-filter-status]');
    var rensaKnapp = document.querySelector('[data-rensa]');

    var panel = document.querySelector('[data-bokning]');
    var valdNamn = panel ? panel.querySelector('[data-vald-namn]') : null;
    var valdHint = panel ? panel.querySelector('[data-vald-hint]') : null;
    var valdRader = panel ? panel.querySelector('[data-vald-rader]') : null;
    var bekrafta = panel ? panel.querySelector('[data-bekrafta]') : null;
    var avbryt = panel ? panel.querySelector('[data-avbryt]') : null;
    var bokStatus = panel ? panel.querySelector('[data-bok-status]') : null;
    var kvitto = panel ? panel.querySelector('[data-kvitto]') : null;
    var kvittoRader = panel ? panel.querySelector('[data-kvitto-rader]') : null;
    var borjaOm = panel ? panel.querySelector('[data-borja-om]') : null;
    var rubrik = panel ? panel.querySelector('h2') : null;

    var selected = null;
    var narrow = window.matchMedia('(max-width: 900px)');
    table.classList.add('source-schema');
    table.setAttribute('role', 'table');
    table.querySelectorAll('thead, tbody').forEach(function (group) {
      group.setAttribute('role', 'rowgroup');
    });
    table.querySelectorAll('tr').forEach(function (row) {
      row.setAttribute('role', 'row');
    });
    table.querySelectorAll('th').forEach(function (cell) {
      cell.setAttribute('role', cell.scope === 'row' ? 'rowheader' : 'columnheader');
    });
    table.querySelectorAll('td').forEach(function (cell) {
      cell.setAttribute('role', 'cell');
    });

    // Keep the original table as the source and the no-JavaScript view.
    var week = document.createElement('table');
    week.className = 'week-view';
    week.setAttribute('aria-label', 'Veckoschema, veckodag mot tid på dagen');
    table.parentNode.insertBefore(week, table);
    var hint = document.createElement('p');
    hint.className = 'mobile-day-hint';
    hint.textContent = 'Välj en dag ovan. På liten skärm visas en dag i taget.';
    table.parentNode.insertBefore(hint, table);
    var allDays = filterForm.querySelector('input[name="dag"][value="alla"]');
    allDays.parentNode.classList.add('all-days');

    function renderWeek() {
      week.replaceChildren();
      var caption = week.createCaption();
      caption.textContent = 'Veckan i hallen. Tider och platser är exempel.';
      var head = week.createTHead().insertRow();
      ['Tid', 'Mån', 'Tis', 'Ons', 'Tors', 'Fre', 'Lör', 'Sön'].forEach(function (label) {
        var th = document.createElement('th');
        th.scope = 'col';
        th.textContent = label;
        head.appendChild(th);
      });
      var body = week.createTBody();
      [{ name: 'Morgon', from: 5, to: 9 },
       { name: 'Förmiddag', from: 9, to: 12 },
       { name: 'Lunch', from: 12, to: 14 },
       { name: 'Eftermiddag', from: 14, to: 17 },
       { name: 'Kväll', from: 17, to: 24 }].forEach(function (period) {
        var periodRows = rows.filter(function (tr) {
          var hour = parseInt(cellText(tr, 1), 10);
          return !tr.hidden && hour >= period.from && hour < period.to;
        });
        if (!periodRows.length) return;
        var line = body.insertRow();
        var th = document.createElement('th');
        th.scope = 'row';
        th.textContent = period.name;
        line.appendChild(th);
        ['man', 'tis', 'ons', 'tors', 'fre', 'lor', 'son'].forEach(function (day) {
          var cell = line.insertCell();
          var matches = periodRows.filter(function (tr) { return tr.dataset.dag === day; });
          if (!matches.length) {
            cell.className = 'is-empty';
            var empty = document.createElement('span');
            empty.className = 'visually-hidden';
            empty.textContent = 'Inga pass';
            cell.appendChild(empty);
          }
          matches.forEach(function (tr) {
            var item = document.createElement('div');
            item.className = 'week-pass';
            [['week-pass__time', cellText(tr, 1)],
             ['week-pass__name', cellText(tr, 2)],
             ['week-pass__meta', cellText(tr, 3) + ', ' + cellText(tr, 4).toLowerCase()],
             ['week-pass__meta', cellText(tr, 5) + ' platser']].forEach(function (part) {
              var el = document.createElement('span');
              el.className = part[0];
              el.textContent = part[1];
              item.appendChild(el);
            });
            var source = tr.querySelector('[data-valj]');
            var button = source.cloneNode(true);
            button.removeAttribute('data-valj');
            button.dataset.weekPass = tr.dataset.pass;
            button.addEventListener('click', function () { source.click(); });
            item.appendChild(button);
            cell.appendChild(item);
          });
        });
      });
    }

    function cellText(tr, index) {
      return tr.cells && tr.cells[index] ? tr.cells[index].textContent.trim() : '';
    }

    function info(tr) {
      return {
        id: tr.getAttribute('data-pass'),
        dag: cellText(tr, 0),
        tid: cellText(tr, 1),
        namn: cellText(tr, 2),
        typ: cellText(tr, 3),
        niva: cellText(tr, 4)
      };
    }

    /* "Måndag" och "06.30 till 07.15" blir "måndag 06.30". */
    function kortDag(tr) {
      return cellText(tr, 0).toLowerCase() + ' ' + cellText(tr, 1).split(' till ')[0];
    }

    /* Varje bokningsknapp säger bara "Välj" i text. Etiketten nedan ger den
       ett eget namn byggt ur tabellraden, både i HTML och här. */
    function setKnappText(tr, bokad) {
      var btn = tr.querySelector('[data-valj]');
      if (!btn) return;
      var namn = cellText(tr, 2) + ', ' + kortDag(tr);
      btn.textContent = bokad ? 'Valt' : 'Välj';
      btn.setAttribute('aria-label', bokad ? 'Bekräftat exempelval: ' + namn : 'Välj ' + namn);
    }

    /* Fokus får inte hamna på body när en knapp eller ett kvitto göms. */
    function focusPanel() {
      if (rubrik) rubrik.focus();
    }

    function spotsEl(tr) { return tr.querySelector('[data-platser]'); }

    function spots(tr) {
      var el = spotsEl(tr);
      return el ? parseInt(el.getAttribute('data-platser'), 10) : 0;
    }

    function total(tr) {
      var m = /av\s+(\d+)/.exec(cellText(tr, 5));
      return m ? m[1] : '';
    }

    function addRow(list, label, value) {
      var li = document.createElement('li');
      var a = document.createElement('span');
      a.textContent = label;
      var b = document.createElement('span');
      b.textContent = value;
      li.appendChild(a);
      li.appendChild(b);
      list.appendChild(li);
    }

    /* Startläget för antalet exempelplatser, så att Börja om kan återställa. */
    var startPlatser = {};
    rows.forEach(function (tr) {
      startPlatser[tr.getAttribute('data-pass')] = spots(tr);
    });

    /* ---- filter ---- */

    function valt(name) {
      var el = filterForm ? filterForm.querySelector('input[name="' + name + '"]:checked') : null;
      return el ? el.value : 'alla';
    }

    function valtNamn(name) {
      var el = filterForm ? filterForm.querySelector('input[name="' + name + '"]:checked') : null;
      if (!el || !el.parentNode) return '';
      var span = el.parentNode.querySelector('span');
      return span ? span.textContent.trim() : el.value;
    }

    function applyFilter() {
      if (narrow.matches && valt('dag') === 'alla') {
        filterForm.querySelector('input[name="dag"][value="man"]').checked = true;
      }
      var typ = valt('typ');
      var dag = valt('dag');
      var niva = valt('niva');
      var shown = 0;

      rows.forEach(function (tr) {
        var ok = (typ === 'alla' || tr.getAttribute('data-typ') === typ) &&
                 (dag === 'alla' || tr.getAttribute('data-dag') === dag) &&
                 (niva === 'alla' || tr.getAttribute('data-niva') === niva);
        tr.hidden = !ok;
        if (ok) shown++;
      });
      renderWeek();
      var caption = table.querySelector('[data-schema-caption]');
      if (caption) caption.textContent = dag === 'alla' ? 'Veckans pass' : valtNamn('dag') + ', dagens pass';

      if (!filterStatus) return;

      if (shown === rows.length) {
        filterStatus.textContent = 'Visar alla ' + rows.length + ' pass i veckan.';
        return;
      }

      var aktiv = [];
      if (typ !== 'alla') aktiv.push('typ ' + valtNamn('typ').toLowerCase());
      if (dag !== 'alla') aktiv.push('dag ' + valtNamn('dag').toLowerCase());
      if (niva !== 'alla') aktiv.push('nivå ' + valtNamn('niva').toLowerCase());

      filterStatus.textContent = 'Visar ' + shown + ' av ' + rows.length + ' pass' +
        (aktiv.length ? ', filter: ' + aktiv.join(', ') + '.' : '.');
    }

    if (filterForm) {
      filterForm.addEventListener('change', applyFilter);
      filterForm.addEventListener('submit', function (e) { e.preventDefault(); });
    }
    if (narrow.addEventListener) narrow.addEventListener('change', applyFilter);
    else if (narrow.addListener) narrow.addListener(applyFilter);

    if (rensaKnapp && filterForm) {
      rensaKnapp.addEventListener('click', function () {
        Array.prototype.forEach.call(filterForm.querySelectorAll('input[type="radio"]'), function (input) {
          input.checked = input.value === 'alla';
        });
        applyFilter();
      });
    }

    /* ---- bokning ---- */

    function renderVald() {
      if (!valdNamn || !valdHint || !valdRader) return;

      if (!selected) {
        valdNamn.textContent = 'Inget pass valt';
        valdHint.hidden = false;
        valdRader.hidden = true;
        valdRader.innerHTML = '';
        if (bekrafta) bekrafta.disabled = true;
        if (avbryt) avbryt.hidden = true;
        return;
      }

      var i = info(selected);
      valdNamn.textContent = i.namn;
      valdHint.hidden = true;
      valdRader.hidden = false;
      valdRader.innerHTML = '';
      addRow(valdRader, 'Dag', i.dag);
      addRow(valdRader, 'Tid', i.tid);
      addRow(valdRader, 'Typ', i.typ);
      addRow(valdRader, 'Nivå', i.niva);
      addRow(valdRader, 'Lediga exempelplatser', spots(selected) + ' av ' + total(selected));
      if (bekrafta) bekrafta.disabled = false;
      if (avbryt) avbryt.hidden = false;
    }

    if (panel) {
      rows.forEach(function (tr) {
        var btn = tr.querySelector('[data-valj]');
        if (!btn) return;
        btn.addEventListener('click', function () {
          selected = tr;
          if (kvitto && !kvitto.hidden && kvitto.contains(document.activeElement)) focusPanel();
          if (kvitto) kvitto.hidden = true;
          renderVald();
          focusPanel();
          var i = info(tr);
          if (bokStatus) {
            bokStatus.textContent = 'Pass valt: ' + i.namn + ', ' + i.dag.toLowerCase() + ' ' + i.tid +
              '. Kontrollera uppgifterna och bekräfta.';
          }
          scrollToEl(panel);
        });
      });

      if (avbryt) {
        avbryt.addEventListener('click', function () {
          selected = null;
          renderVald();
          focusPanel();
          if (bokStatus) bokStatus.textContent = 'Valet är borttaget. Inget är bokat.';
        });
      }

      if (bekrafta) {
        bekrafta.addEventListener('click', function () {
          if (!selected) return;

          var tr = selected;
          var i = info(tr);
          var kvar = spots(tr);
          if (kvar > 0) {
            kvar = kvar - 1;
            spotsEl(tr).setAttribute('data-platser', String(kvar));
            spotsEl(tr).textContent = String(kvar);
          }

          var btn = tr.querySelector('[data-valj]');
          if (btn) btn.disabled = true;
          setKnappText(tr, true);
          renderWeek();

          if (kvittoRader) {
            kvittoRader.innerHTML = '';
            addRow(kvittoRader, 'Pass', i.namn);
            addRow(kvittoRader, 'Dag', i.dag);
            addRow(kvittoRader, 'Tid', i.tid);
            addRow(kvittoRader, 'Typ och nivå', i.typ + ', ' + i.niva.toLowerCase());
            addRow(kvittoRader, 'Lediga exempelplatser nu', kvar + ' av ' + total(tr));
          }

          selected = null;
          renderVald();

          if (kvitto) {
            kvitto.hidden = false;
            kvitto.focus();
          }
          if (bokStatus) {
            bokStatus.textContent = 'Exempelval bekräftat. Ingen plats är bokad och inget har skickats eller sparats.';
          }
          scrollToEl(kvitto);
        });
      }

      if (borjaOm) {
        borjaOm.addEventListener('click', function () {
          rows.forEach(function (tr) {
            var el = spotsEl(tr);
            var start = startPlatser[tr.getAttribute('data-pass')];
            if (el && typeof start === 'number') {
              el.setAttribute('data-platser', String(start));
              el.textContent = String(start);
            }
            var btn = tr.querySelector('[data-valj]');
            if (btn) btn.disabled = false;
            setKnappText(tr, false);
          });
          renderWeek();
          if (kvitto) kvitto.hidden = true;
          selected = null;
          renderVald();
          focusPanel();
          if (bokStatus) bokStatus.textContent = 'Exempelvalet är återställt. Ingenting har sparats.';
        });
      }
    }

    rows.forEach(function (tr) { setKnappText(tr, false); });
    applyFilter();
    renderVald();
  }());

  /* =========================================================
     3. Kontaktformulär, simulering
     ========================================================= */

  (function kontakt() {
    var form = document.querySelector('[data-kontakt]');
    if (!form) return;

    var namn = form.querySelector('#k-namn');
    var epost = form.querySelector('#k-epost');
    var meddelande = form.querySelector('#k-meddelande');
    var summary = form.querySelector('[data-fel-sammanfattning]');
    var summaryList = form.querySelector('[data-fel-lista]');
    var status = form.querySelector('[data-kontakt-status]');
    var kvitto = form.querySelector('[data-kontakt-kvitto]');
    var rensa = form.querySelector('[data-kontakt-rensa]');

    var falt = [
      { el: namn, fel: 'Skriv ett namn med minst två tecken.', ok: function (v) { return v.trim().length >= 2; } },
      { el: epost, fel: 'Skriv en e-postadress med snabel-a och en punkt.', ok: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); } },
      { el: meddelande, fel: 'Skriv ett meddelande med minst fem tecken.', ok: function (v) { return v.trim().length >= 5; } }
    ].filter(function (f) { return !!f.el; });

    function felText(el) {
      return document.getElementById(el.id + '-fel');
    }

    function rensaFel() {
      falt.forEach(function (f) {
        f.el.removeAttribute('aria-invalid');
        var p = felText(f.el);
        if (p) p.textContent = '';
      });
      if (summary) summary.hidden = true;
      if (summaryList) summaryList.innerHTML = '';
    }

    falt.forEach(function (f) {
      f.el.addEventListener('input', function () {
        if (f.el.getAttribute('aria-invalid') === 'true') {
          f.el.removeAttribute('aria-invalid');
          var p = felText(f.el);
          if (p) p.textContent = '';
        }
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      rensaFel();

      var problem = [];
      falt.forEach(function (f) {
        if (!f.ok(f.el.value)) {
          f.el.setAttribute('aria-invalid', 'true');
          var p = felText(f.el);
          if (p) p.textContent = f.fel;
          problem.push(f);
        }
      });

      if (problem.length) {
        if (summary && summaryList) {
          problem.forEach(function (f) {
            var li = document.createElement('li');
            li.textContent = f.fel;
            summaryList.appendChild(li);
          });
          summary.hidden = false;
          summary.focus();
        }
        if (kvitto) kvitto.hidden = true;
        if (status) status.textContent = 'Formuläret har ' + problem.length + ' fel. Ingenting har skickats.';
        return;
      }

      if (kvitto) {
        kvitto.hidden = false;
        kvitto.focus();
      }
      if (status) status.textContent = 'Förhandsvisningen är klar. Meddelandet har inte skickats eller sparats.';
      scrollToEl(kvitto);
    });

    if (rensa) {
      rensa.addEventListener('click', function () {
        form.reset();
        rensaFel();
        if (kvitto) kvitto.hidden = true;
        if (status) status.textContent = 'Formuläret är tömt. Ingenting har skickats.';
        if (namn) namn.focus();
      });
    }
  }());
}());
