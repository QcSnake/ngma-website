/* Lindesbergs Bilservice, demo. Plain ES5, no dependencies.
   Everything here is enhancement: every page is readable and complete without JS.
   Nothing is ever sent anywhere. Forms validate in the browser and then stop. */
(function () {
  'use strict';
  document.documentElement.className += ' js';

  /* =====================================================================
     Constants. All prices are example prices for the demo.
     ===================================================================== */

  var PACKAGES = [
    {
      id: 'basservice',
      name: 'Basservice',
      price: 2450,
      time: 'en arbetsdag',
      unit: 'day',
      blurb: 'Olja, filter och en genomgång av bilen.'
    },
    {
      id: 'fullservice',
      name: 'Fullservice',
      price: 3950,
      time: 'en arbetsdag',
      unit: 'day',
      blurb: 'Basservicen plus kupéfilter och felkoder.'
    },
    {
      id: 'bromsservice',
      name: 'Bromsservice',
      price: 1850,
      time: 'en halvdag',
      unit: 'half',
      blurb: 'Belägg, skivor, ok och bromsvätska.'
    },
    {
      id: 'ac-service',
      name: 'AC-service',
      price: 1450,
      time: 'en halvdag',
      unit: 'half',
      blurb: 'Läckagekontroll och fyllning av köldmedium.'
    },
    {
      id: 'dackbyte',
      name: 'Däckbyte',
      price: 750,
      time: 'under en timme',
      unit: 'hourless',
      blurb: 'Skifte av fyra hjul och kontroll av lufttryck.'
    },
    {
      id: 'felsokning',
      name: 'Felsökning',
      price: 950,
      time: 'en timme',
      unit: 'hour',
      blurb: 'Varningslampa, ljud eller vibrationer. Per timme.'
    }
  ];

  var ADDONS = [
    { id: 'torkarblad', name: 'Torkarblad, par', price: 350, time: 5, blurb: 'Framrutan, byts och provas.' },
    { id: 'bromsvatska', name: 'Bromsvätska', price: 450, time: 20, blurb: 'Byts och luftas ur systemet.' },
    { id: 'kupefilter', name: 'Kupéfilter', price: 320, time: 15, blurb: 'Filtret för luften in i kupén.' },
    { id: 'luftfilter', name: 'Luftfilter', price: 280, time: 10, blurb: 'Motorns luftfilter.' },
    { id: 'tandstift', name: 'Tändstift, fyra', price: 690, time: 40, blurb: 'Fyra stift, standardtyp.' },
    { id: 'spolarvatska', name: 'Spolarvätska, fylld', price: 120, time: 5, blurb: 'Både behållaren och en dunk med hem.' },
    { id: 'hjulskifte', name: 'Skifte av fyra hjul', price: 750, time: 45, blurb: 'Lägg till skiftet i samma besök.' },
    { id: 'tvatt', name: 'Tvätt av fyra hjul', price: 300, time: 20, blurb: 'Hjulen tvättas innan de ställs undan.' }
  ];

  var TIME_WINDOW = {
    fm: 'Förmiddag, 07.00 till 12.00',
    em: 'Eftermiddag, 12.00 till 17.00',
    hela: 'Hela dagen'
  };

  function byId(list, id) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function kr(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  function todayIso() {
    var d = new Date();
    var m = d.getMonth() + 1;
    var day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }

  function niceDate(iso) {
    var p = iso.split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    var out = new Intl.DateTimeFormat('sv-SE', { weekday: 'long', day: 'numeric', month: 'long' })
      .format(d);
    return out.charAt(0).toUpperCase() + out.slice(1);
  }

  /* A malformed percent sequence in the address bar must never stop the page:
     an unreadable value is treated as no preselection at all. */
  function decodeParam(raw) {
    try {
      return decodeURIComponent(raw);
    } catch (e) {
      return '';
    }
  }

  function qs(name) {
    var m = new RegExp('[?&]' + name + '=([^&#]*)').exec(window.location.search);
    return m ? decodeParam(m[1].replace(/\+/g, ' ')) : '';
  }

  /* =====================================================================
     Header: mobile menu with keyboard support.
     ===================================================================== */

  var head = document.querySelector('.head');
  var toggle = head && head.querySelector('.nav-toggle');
  if (head && toggle) {
    var nav = head.querySelector('.nav');
    if (nav) nav.id = nav.id || 'huvudmeny';

    var setOpen = function (open, focusBack) {
      head.classList.toggle('is-open', open);
      document.body.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      if (open) {
        var first = head.querySelector('.nav a');
        if (first) first.focus();
      } else if (focusBack) {
        toggle.focus();
      }
    };

    if (nav) nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false, false);
    });

    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true', false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Tab' && head.classList.contains('is-open')) {
        var items = [toggle].concat(Array.prototype.slice.call(nav.querySelectorAll('a')));
        var firstItem = items[0];
        var lastItem = items[items.length - 1];
        if (e.shiftKey && document.activeElement === firstItem) { e.preventDefault(); lastItem.focus(); }
        else if (!e.shiftKey && document.activeElement === lastItem) { e.preventDefault(); firstItem.focus(); }
      }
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
      var mq = window.matchMedia('(min-width: 900px)');
      var onChange = function (ev) { if (ev.matches) setOpen(false, false); };
      if (mq.addEventListener) mq.addEventListener('change', onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }
  }

  /* Only offscreen elements animate, so the opening view stays immediately visible. */
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.remove('is-pending');
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05 });
    document.querySelectorAll('.sec-head, .job, .pkg, .workshop__image, .workshop__copy, .steps li, .credit').forEach(function (el) {
      el.classList.add('reveal');
      if (el.getBoundingClientRect().top > window.innerHeight) el.classList.add('is-pending');
      revealObserver.observe(el);
    });
  }

  /* =====================================================================
     Sticky booking bar on small screens. Hidden until the hero is passed.
     ===================================================================== */

  var bar = document.querySelector('[data-bookbar]');
  if (bar) {
    var barOn = false;
    var updateBar = function () {
      var trigger = document.querySelector('.hero, .page-head');
      var limit = trigger ? trigger.offsetHeight + 120 : 380;
      var on = (window.pageYOffset || document.documentElement.scrollTop || 0) > limit;
      if (on === barOn) return;
      barOn = on;
      bar.classList.toggle('is-on', on);
    };
    window.addEventListener('scroll', updateBar, false);
    window.addEventListener('resize', updateBar, false);
    updateBar();
  }

  /* =====================================================================
     Package selector (tjanster-priser.html).
     Renders radios and checkboxes from the constants so prices live in one place.
     ===================================================================== */

  var selector = document.getElementById('paketvaljare');
  if (selector) {
    var pkgList = document.getElementById('paket-lista');
    var addList = document.getElementById('tillagg-lista');
    var estTotal = document.getElementById('est-total');
    var estRows = document.getElementById('est-rader');
    var estTime = document.getElementById('est-tid');
    var estCount = document.getElementById('est-antal');
    var estBook = document.getElementById('est-boka');

    var html = '';
    PACKAGES.forEach(function (p, i) {
      html += '<label class="opt">' +
        '<input type="radio" name="paket" value="' + p.id + '"' + (i === 0 ? ' checked' : '') + '>' +
        '<span class="opt__t">' + p.name + '</span>' +
        '<span class="opt__p">' + kr(p.price) + ' kr</span>' +
        '<span class="opt__d">' + p.blurb + '</span>' +
        '</label>';
    });
    pkgList.innerHTML = html;

    html = '';
    ADDONS.forEach(function (a) {
      html += '<label class="opt">' +
        '<input type="checkbox" name="tillagg" value="' + a.id + '">' +
        '<span class="opt__t">' + a.name + '</span>' +
        '<span class="opt__p">' + kr(a.price) + ' kr</span>' +
        '<span class="opt__d">' + a.blurb + '</span>' +
        '</label>';
    });
    addList.innerHTML = html;

    var readChoice = function () {
      var picked = selector.querySelector('input[name="paket"]:checked');
      var chosen = picked ? byId(PACKAGES, picked.value) : null;
      var extras = [];
      Array.prototype.forEach.call(selector.querySelectorAll('input[name="tillagg"]:checked'), function (box) {
        var a = byId(ADDONS, box.value);
        if (a) extras.push(a);
      });
      return { pkg: chosen, extras: extras };
    };

    var update = function () {
      var choice = readChoice();
      var total = choice.pkg ? choice.pkg.price : 0;
      var minutes = 0;
      choice.extras.forEach(function (a) { total += a.price; minutes += a.time; });

      var rows = [];
      if (choice.pkg) {
        rows.push('<li><span>' + choice.pkg.name + '</span><span>' + kr(choice.pkg.price) + ' kr</span></li>');
      }
      choice.extras.forEach(function (a) {
        rows.push('<li><span>' + a.name + '</span><span>' + kr(a.price) + ' kr</span></li>');
      });
      estRows.innerHTML = rows.join('');
      estTotal.textContent = kr(total) + ' kr';

      var time = choice.pkg ? choice.pkg.time : '';
      if (choice.pkg && minutes > 0) {
        if (choice.pkg.unit === 'hourless') time = 'under en timme, plus cirka ' + minutes + ' minuter för tilläggen';
        else if (choice.pkg.unit === 'hour') time = 'cirka ' + (60 + minutes) + ' minuter';
        else time = choice.pkg.time + ' eller mer, beroende på tilläggen';
      } else if (!choice.pkg && minutes > 0) {
        time = 'cirka ' + minutes + ' minuter';
      }
      estTime.textContent = time || 'välj ett paket';
      estCount.textContent = String((choice.pkg ? 1 : 0) + choice.extras.length);

      var url = 'boka.html';
      if (choice.pkg) {
        url += '?paket=' + choice.pkg.id;
        if (choice.extras.length) {
          url += '&tillagg=' + choice.extras.map(function (a) { return a.id; }).join(',');
        }
      }
      estBook.setAttribute('href', url);
    };

    selector.addEventListener('change', update);
    update();
  }

  /* =====================================================================
     Tyre dimension decoder (dackhotell.html).
     Parses the text the visitor types. No lookup, no register, no advice.
     ===================================================================== */

  var decodeForm = document.getElementById('dackform');
  if (decodeForm) {
    var dimInput = document.getElementById('dim');
    var dimErr = document.getElementById('dim-err');
    var out = document.getElementById('dackut');
    var OUT = {
      bredd: document.getElementById('out-bredd'),
      breddTxt: document.getElementById('out-bredd-txt'),
      profil: document.getElementById('out-profil'),
      profilTxt: document.getElementById('out-profil-txt'),
      falg: document.getElementById('out-falg'),
      falgTxt: document.getElementById('out-falg-txt'),
      sida: document.getElementById('out-sida'),
      sidaTxt: document.getElementById('out-sida-txt'),
      ovrigt: document.getElementById('out-ovrigt')
    };
    var DIM = /(\d{3})\s*\/\s*(\d{2})\s*(?:z?r)\s*(\d{2})/i;

    var setError = function (msg) {
      dimErr.textContent = msg || '';
      if (msg) {
        dimInput.setAttribute('aria-invalid', 'true');
        out.hidden = true;
      } else {
        dimInput.removeAttribute('aria-invalid');
      }
    };

    decodeForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var raw = dimInput.value.replace(/\s+/g, ' ').trim();
      if (!raw) {
        setError('Skriv en dimension först, till exempel 205/55 R16.');
        dimInput.focus();
        return;
      }

      var m = DIM.exec(raw);
      if (!m) {
        setError('Vi känner inte igen formatet. Skriv till exempel 205/55 R16 eller 225/45R17, med bredd, profil och fälgdiameter.');
        dimInput.focus();
        return;
      }

      var width = parseInt(m[1], 10);
      var profile = parseInt(m[2], 10);
      var rim = parseInt(m[3], 10);
      var problems = [];
      if (width < 125 || width > 355) problems.push('bredden ' + width + ' mm ligger utanför 125 till 355 mm');
      if (profile < 25 || profile > 85) problems.push('profilen ' + profile + ' ligger utanför 25 till 85');
      if (rim < 10 || rim > 24) problems.push('fälgdiametern ' + rim + ' tum ligger utanför 10 till 24 tum');
      if (problems.length) {
        setError('Kontrollera siffrorna: ' + problems.join(', ') + '. Skriv gärna igen.');
        dimInput.focus();
        return;
      }

      setError('');

      var sidewall = Math.round(width * profile / 100);
      var rest = raw.slice(0, m.index) + ' ' + raw.slice(m.index + m[0].length);
      var extra = rest.replace(/[\s\/\-]/g, '');

      OUT.bredd.textContent = width + ' mm';
      OUT.breddTxt.textContent = 'Däckets bredd i millimeter, mätt över det bredaste stället på däcket.';
      OUT.profil.textContent = profile + ' procent';
      OUT.profilTxt.textContent = 'Sidoväggens höjd i procent av bredden. 55 betyder att sidoväggen är 55 procent av ' + width + ' mm.';
      OUT.falg.textContent = rim + ' tum';
      OUT.falgTxt.textContent = 'Fälgens diameter i tum, alltså själva hjulet innanför gummit. Bokstaven R står för radialdäck.';
      OUT.sida.textContent = sidewall + ' mm';
      OUT.sidaTxt.textContent = 'Räknat som ' + width + ' mm gånger ' + profile + ' procent, avrundat till hela millimeter.';
      OUT.ovrigt.innerHTML = extra
        ? '<b>Övriga tecken:</b> utöver själva dimensionen står det ' + extra.replace(/</g, '&lt;') +
          ' i din text. Det är ofta belastningsindex och hastighetssymbol, och de beskriver däckets bärighet och högsta hastighet. Vilka koder som gäller för din bil står i instruktionsboken.'
        : '<b>Övriga tecken:</b> hittade vi inga i din text. På ett riktigt däck står det oftast också ett belastningsindex och en hastighetssymbol, till exempel 91V.';

      out.hidden = false;
      var outBar = out.querySelector('.decode-out__bar');
      if (outBar) outBar.textContent = 'Avläst dimension: ' + width + '/' + profile + ' R' + rim + ', exempel';
      out.focus();
    });

    dimInput.addEventListener('input', function () {
      if (dimInput.getAttribute('aria-invalid') === 'true') setError('');
    });
  }

  /* =====================================================================
     Simulated forms. Shared field validation, shared honest confirmation.
     ===================================================================== */

  var REG_OK = /^[A-Za-z]{3}\s?\d{2}[A-Za-z0-9]$/;

  function cleanReg(v) {
    return v.replace(/\s+/g, '').toUpperCase();
  }

  function looksLikeEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(v);
  }

  function looksLikePhone(v) {
    var digits = v.replace(/[^\d]/g, '');
    return /^[+\d][\d\s().\-]*$/.test(v.trim()) && digits.length >= 7 && digits.length <= 15;
  }

  /* Generic field error plumbing. */
  var Form = function (form, summaryId, listId) {
    this.form = form;
    this.summary = document.getElementById(summaryId);
    this.list = document.getElementById(listId);
    this.fields = {};
  };

  Form.prototype.add = function (key, inputId) {
    this.fields[key] = { input: document.getElementById(inputId), err: document.getElementById(inputId + '-err') };
    return this;
  };

  Form.prototype.clear = function () {
    var self = this;
    Object.keys(this.fields).forEach(function (k) {
      var f = self.fields[k];
      if (!f.input) return;
      f.input.removeAttribute('aria-invalid');
      if (f.err) f.err.textContent = '';
    });
    if (this.summary) this.summary.hidden = true;
    if (this.list) this.list.innerHTML = '';
    if (this.status) {
      this.status.hidden = true;
      this.status.innerHTML = '';
    }
  };

  Form.prototype.fail = function (errors) {
    var self = this;
    if (this.list) this.list.innerHTML = '';
    errors.forEach(function (e) {
      var f = self.fields[e.key];
      if (!f || !f.input) return;
      f.input.setAttribute('aria-invalid', 'true');
      if (f.err) f.err.textContent = e.msg;
      if (self.list) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = '#' + f.input.id;
        a.textContent = e.msg;
        a.addEventListener('click', function (ev) {
          ev.preventDefault();
          f.input.focus();
        });
        li.appendChild(a);
        self.list.appendChild(li);
      }
    });
    if (this.summary) {
      this.summary.hidden = false;
      this.summary.focus();
    }
  };

  Form.prototype.watch = function () {
    var self = this;
    Object.keys(this.fields).forEach(function (k) {
      var f = self.fields[k];
      if (!f.input) return;
      f.input.addEventListener('input', function () {
        if (f.input.getAttribute('aria-invalid') === 'true') {
          f.input.removeAttribute('aria-invalid');
          if (f.err) f.err.textContent = '';
        }
      });
    });
  };

  /* Booking form on boka.html, and the tyre change request on dackhotell.html.
     Both use the same rules; the booking form carries the selector choice. */

  function setupBooking(form, ids, summaryId, listId, statusId) {
    var f = new Form(form, summaryId, listId);
    f.status = document.getElementById(statusId);
    Object.keys(ids).forEach(function (k) { f.add(k, ids[k]); });
    if (!f.fields.reg || !f.fields.reg.input) return;
    f.watch();

    var dateEl = f.fields.datum && f.fields.datum.input;
    if (dateEl) dateEl.min = todayIso();

    /* Carry the selector choice into the form. */
    var carried = { paket: qs('paket'), tillagg: qs('tillagg') };
    if (carried.paket) {
      var pkg = byId(PACKAGES, carried.paket);
      var pkgSelect = f.fields.paket && f.fields.paket.input;
      if (pkg && pkgSelect) pkgSelect.value = pkg.id;
    }
    var carriedNote = document.getElementById('b-tillagg-rad');
    var carriedText = document.getElementById('b-tillagg-visa');
    if (carriedNote && carriedText && carried.tillagg) {
      var names = [];
      carried.tillagg.split(',').forEach(function (id) {
        var a = byId(ADDONS, id.trim());
        if (a) names.push(a.name + ', ' + kr(a.price) + ' kr');
      });
      if (names.length) {
        carriedText.textContent = 'Tillägg från paketväljaren: ' + names.join('. ') + '.';
        carriedNote.hidden = false;
      }
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      f.clear();
      var errors = [];

      var reg = f.fields.reg.input.value;
      var regClean = cleanReg(reg);
      if (!regClean) {
        errors.push({ key: 'reg', msg: 'Skriv bilens registreringsnummer.' });
      } else if (!REG_OK.test(reg.trim())) {
        errors.push({ key: 'reg', msg: 'Registreringsnumret har fel format. Svenskt format är tre bokstäver och tre tecken, till exempel ABC123 eller ABC12D.' });
      }

      if (f.fields.paket) {
        if (!f.fields.paket.input.value) errors.push({ key: 'paket', msg: 'Välj vilket paket bokningen gäller.' });
      }

      if (dateEl) {
        var d = dateEl.value;
        if (!d) errors.push({ key: 'datum', msg: 'Välj vilket datum du kan lämna bilen.' });
        else if (d < todayIso()) errors.push({ key: 'datum', msg: 'Datumet har redan varit. Välj dagens datum eller senare.' });
      }

      if (f.fields.tid) {
        if (!f.fields.tid.input.value) errors.push({ key: 'tid', msg: 'Välj ett tidsfönster.' });
      }

      if (f.fields.namn) {
        if (f.fields.namn.input.value.trim().length < 2) errors.push({ key: 'namn', msg: 'Skriv ett namn med minst två tecken.' });
      }

      if (f.fields.kontakt) {
        var k = f.fields.kontakt.input.value.trim();
        if (!k) errors.push({ key: 'kontakt', msg: 'Skriv ett telefonnummer eller en e-postadress.' });
        else if (!looksLikeEmail(k) && !looksLikePhone(k)) errors.push({ key: 'kontakt', msg: 'Vi kan inte läsa det som ett telefonnummer eller en e-postadress.' });
      }

      if (errors.length) {
        f.fail(errors);
        return;
      }

      /* Valid, and then we stop. Nothing is sent, nothing is stored. */
      var pkg = f.fields.paket ? byId(PACKAGES, f.fields.paket.input.value) : null;
      var total = pkg ? pkg.price : 0;
      var extraNames = [];
      if (carried.tillagg) {
        carried.tillagg.split(',').forEach(function (id) {
          var a = byId(ADDONS, id.trim());
          if (a) { total += a.price; extraNames.push(a.name); }
        });
      }
      carried.tillagg = '';
      /* The carried add-ons are spent, so the visible row must go too. Otherwise
         the page keeps advertising add-ons that no longer count or cost money. */
      if (carriedNote) carriedNote.hidden = true;
      if (carriedText) carriedText.textContent = '';

      var lines = [];
      lines.push('Paket: ' + (pkg ? pkg.name : 'inget valt'));
      if (extraNames.length) lines.push('Tillägg: ' + extraNames.join(', '));
      lines.push('Registreringsnummer: ' + regClean);
      if (dateEl) lines.push('Datum: ' + niceDate(dateEl.value));
      if (f.fields.tid) lines.push('Tidsfönster: ' + (TIME_WINDOW[f.fields.tid.input.value] || f.fields.tid.input.value));
      if (f.fields.namn) lines.push('Namn: ' + f.fields.namn.input.value.trim());
      if (total) lines.push('Uppskattad summa av valet: ' + kr(total) + ' kr, exempelpris');

      var box = f.status;
      box.innerHTML = '';
      var strong = document.createElement('strong');
      strong.textContent = 'Det här är ett exempel. Ingen tid har bokats.';
      box.appendChild(strong);
      var p = document.createElement('p');
      p.textContent = 'Så här hade din förfrågan sett ut om sidan varit kopplad till verkstaden:';
      box.appendChild(p);
      var ul = document.createElement('ul');
      lines.forEach(function (l) {
        var li = document.createElement('li');
        li.textContent = l;
        ul.appendChild(li);
      });
      box.appendChild(ul);
      var note = document.createElement('p');
      note.className = 'mt-18';
      note.textContent = 'Ingenting har skickats och ingenting har sparats. Ingen slagning i fordonsregistret gjordes, registreringsnumret kontrollerades bara till formatet.';
      box.appendChild(note);
      box.hidden = false;
      box.focus();
      form.reset();
      if (dateEl) dateEl.min = todayIso();
    });
  }

  var bookingForm = document.getElementById('bokaform');
  if (bookingForm) {
    setupBooking(bookingForm, {
      reg: 'b-reg',
      paket: 'b-paket',
      datum: 'b-datum',
      tid: 'b-tid',
      namn: 'b-namn',
      kontakt: 'b-kontakt'
    }, 'boka-errors', 'boka-errors-lista', 'boka-status');
  }

  var tyreForm = document.getElementById('dackbokning');
  if (tyreForm) {
    setupBooking(tyreForm, {
      reg: 'd-reg',
      datum: 'd-datum',
      tid: 'd-tid',
      namn: 'd-namn',
      kontakt: 'd-kontakt'
    }, 'dack-errors', 'dack-errors-lista', 'dack-status');
  }
})();
