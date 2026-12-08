/* Klinik Björkäng demo. Plain ES5, no dependencies.
   Everything here is enhancement: every page is complete and readable without JS.
   Nothing is ever sent anywhere. */
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  function toArray(nodes) { return Array.prototype.slice.call(nodes); }

  /* ---------- mobile navigation ---------- */
  var head = document.querySelector('.site-head');
  if (head) {
    var toggle = head.querySelector('.nav-toggle');
    if (toggle) {
      var setOpen = function (open, returnFocus) {
        head.classList.toggle('is-open', open);
        document.body.classList.toggle('menu-open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Stäng menyn' : 'Öppna menyn');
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
          var controls = toArray(head.querySelectorAll('a, button')).filter(function (el) { return el.getClientRects().length > 0; });
          var first = controls[0];
          var last = controls[controls.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      });
      toArray(head.querySelectorAll('.nav a')).forEach(function (link) {
        link.addEventListener('click', function () { setOpen(false, false); });
      });
      document.addEventListener('click', function (e) {
        if (head.classList.contains('is-open') && !head.contains(e.target)) setOpen(false, false);
      });
      head.addEventListener('focusout', function (e) {
        if (head.classList.contains('is-open') && e.relatedTarget && !head.contains(e.relatedTarget)) setOpen(false, false);
      });
      window.matchMedia('(min-width: 880px)').addListener(function (mq) { if (mq.matches) setOpen(false, false); });
    }
  }

  /* ---------- booking chooser: arende -> tidstyp -> forfragan ---------- */
  var chooser = document.querySelector('[data-chooser]');
  if (chooser) {
    var steps = toArray(chooser.querySelectorAll('[data-step]'));
    var navItems = toArray(document.querySelectorAll('[data-step-link]'));
    var arendeRadios = toArray(chooser.querySelectorAll('input[name="arende"]'));
    var typRadios = toArray(chooser.querySelectorAll('input[name="tidstyp"]'));
    var typChoices = toArray(chooser.querySelectorAll('[data-concern]'));
    var step1Err = document.getElementById('steg-1-err');
    var step2Err = document.getElementById('steg-2-err');
    var sumArende = document.getElementById('valt-arende');
    var sumTyp = document.getElementById('vald-typ');

    var current = 1;

    var goTo = function (n, moveFocus) {
      current = n;
      steps.forEach(function (s) {
        s.hidden = Number(s.getAttribute('data-step')) !== n;
      });
      navItems.forEach(function (item) {
        if (Number(item.getAttribute('data-step-link')) === n) {
          item.setAttribute('aria-current', 'step');
        } else {
          item.removeAttribute('aria-current');
        }
      });
      if (moveFocus) {
        var target = chooser.querySelector('[data-step="' + n + '"]');
        if (target) {
          target.focus();
          // keep the whole step in view when the viewport is short
          if (target.scrollIntoView) target.scrollIntoView({ block: 'nearest' });
        }
      }
    };

    var checkedArende = function () {
      for (var i = 0; i < arendeRadios.length; i++) if (arendeRadios[i].checked) return arendeRadios[i];
      return null;
    };
    var checkedTyp = function () {
      for (var i = 0; i < typRadios.length; i++) if (typRadios[i].checked) return typRadios[i];
      return null;
    };

    // Step 2 only offers the appointment types that belong to the chosen concern.
    var filterTypes = function (concern) {
      typChoices.forEach(function (label) {
        var match = !concern || label.getAttribute('data-concern') === concern;
        label.hidden = !match;
        var input = label.querySelector('input');
        if (!match && input && input.checked) input.checked = false;
      });
    };

    var setSummary = function () {
      var arende = checkedArende();
      var typ = checkedTyp();
      if (sumArende) sumArende.textContent = arende ? arende.getAttribute('data-label') : 'Inte valt än';
      if (sumTyp) sumTyp.textContent = typ ? typ.getAttribute('data-label') : 'Inte valt än';
    };

    var clearStepError = function (box, fieldset) {
      if (box) box.textContent = '';
      if (fieldset) fieldset.removeAttribute('aria-invalid');
    };

    var showStepError = function (box, fieldset, message, focusTarget) {
      if (box) box.textContent = message;
      if (fieldset) fieldset.setAttribute('aria-invalid', 'true');
      if (focusTarget && focusTarget.focus) focusTarget.focus();
    };

    arendeRadios.forEach(function (radio) {
      radio.addEventListener('change', function () {
        var step1 = chooser.querySelector('[data-step="1"]');
        clearStepError(step1Err, step1);
        filterTypes(radio.value);
        setSummary();
      });
    });

    typRadios.forEach(function (radio) {
      radio.addEventListener('change', function () {
        var step2 = chooser.querySelector('[data-step="2"]');
        clearStepError(step2Err, step2);
        setSummary();
      });
    });

    toArray(chooser.querySelectorAll('[data-next]')).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var n = Number(btn.getAttribute('data-next'));
        if (n === 2) {
          var arende = checkedArende();
          if (!arende) {
            showStepError(step1Err, chooser.querySelector('[data-step="1"]'),
              'Välj vad besöket gäller innan du går vidare.', arendeRadios[0]);
            return;
          }
          filterTypes(arende.value);
        }
        if (n === 3 && !checkedTyp()) {
          // The first radio belongs to the "Kontroll" option, which filterTypes
          // hides for several concerns. Focus the first radio that is visible now,
          // so focus never lands on a hidden field, and fall back to the summary.
          var focusTyp = null;
          for (var c = 0; c < typChoices.length && !focusTyp; c++) {
            if (!typChoices[c].hidden) {
              var candidate = typChoices[c].querySelector('input');
              if (candidate) focusTyp = candidate;
            }
          }
          if (!focusTyp) {
            for (var v = 0; v < typRadios.length; v++) {
              if (typRadios[v].offsetParent !== null) { focusTyp = typRadios[v]; break; }
            }
          }
          showStepError(step2Err, chooser.querySelector('[data-step="2"]'),
            'Välj vilken typ av tid du vill ha innan du går vidare.', focusTyp || step2Err);
          return;
        }
        setSummary();
        goTo(n, true);
      });
    });

    toArray(chooser.querySelectorAll('[data-back]')).forEach(function (btn) {
      btn.addEventListener('click', function () { goTo(Number(btn.getAttribute('data-back')), true); });
    });

    // "Akut tandvärk?" jumps here and preselects the acute path.
    toArray(document.querySelectorAll('[data-preset]')).forEach(function (link) {
      link.addEventListener('click', function () {
        var want = link.getAttribute('data-preset');
        arendeRadios.forEach(function (r) { r.checked = r.value === want; });
        typRadios.forEach(function (r) { r.checked = false; });
        filterTypes(want);
        setSummary();
        goTo(2, true);
      });
    });

    if (arendeRadios.length) filterTypes(checkedArende() ? checkedArende().value : '');
    setSummary();
    goTo(1, false);
  }

  /* ---------- simulated request form ---------- */
  var form = document.querySelector('[data-request-form]');
  if (form) {
    var fields = {
      namn: form.querySelector('#f-namn'),
      kontakt: form.querySelector('#f-kontakt'),
      dag: form.querySelector('#f-dag'),
      intervall: form.querySelector('#f-intervall'),
      meddelande: form.querySelector('#f-meddelande')
    };
    var demoCheck = form.querySelector('#f-demo');
    var summaryBox = form.querySelector('#error-summary');
    var statusBox = form.querySelector('#form-status');

    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var today = new Date();
    var todayIso = today.getFullYear() + '-' + pad(today.getMonth() + 1) + '-' + pad(today.getDate());
    if (fields.dag) fields.dag.min = todayIso;

    var errFor = function (el) { return document.getElementById(el.id + '-err'); };

    var clearErrors = function () {
      Object.keys(fields).forEach(function (k) {
        var el = fields[k];
        if (!el) return;
        el.removeAttribute('aria-invalid');
        var box = errFor(el);
        if (box) box.textContent = '';
      });
      if (demoCheck) demoCheck.removeAttribute('aria-invalid');
      if (summaryBox) {
        summaryBox.hidden = true;
        var list = summaryBox.querySelector('ul');
        if (list) list.innerHTML = '';
      }
    };

    var validate = function () {
      var errors = [];
      if (!fields.namn.value || fields.namn.value.replace(/\s/g, '').length < 2) {
        errors.push([fields.namn, 'Skriv ett namn eller ett ord vi kan kalla dig, minst två tecken.']);
      }
      if (!fields.kontakt.value || fields.kontakt.value.replace(/\s/g, '').length < 5) {
        errors.push([fields.kontakt, 'Skriv minst fem tecken, till exempel hur vi kan nå dig i en riktig klinik.']);
      }
      if (!fields.dag.value) {
        errors.push([fields.dag, 'Välj en dag.']);
      } else if (fields.dag.value < todayIso) {
        errors.push([fields.dag, 'Dagen har redan varit. Välj idag eller en dag framåt.']);
      }
      if (!fields.intervall.value) {
        errors.push([fields.intervall, 'Välj vilken tid på dagen som passar.']);
      }
      if (demoCheck && !demoCheck.checked) {
        errors.push([demoCheck, 'Bocka i att du förstår att det här är ett exempel.']);
      }
      return errors;
    };

    var niceDay = function (iso) {
      var bits = iso.split('-');
      var d = new Date(Number(bits[0]), Number(bits[1]) - 1, Number(bits[2]));
      try {
        return new Intl.DateTimeFormat('sv-SE', { weekday: 'long', day: 'numeric', month: 'long' })
          .format(d);
      } catch (e) {
        return iso;
      }
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearErrors();
      if (statusBox) statusBox.hidden = true;
      var errors = validate();
      if (errors.length) {
        var list = summaryBox ? summaryBox.querySelector('ul') : null;
        errors.forEach(function (pair) {
          var el = pair[0];
          var message = pair[1];
          el.setAttribute('aria-invalid', 'true');
          var box = errFor(el);
          if (box) box.textContent = message;
          if (list) {
            var li = document.createElement('li');
            var a = document.createElement('a');
            a.href = '#' + el.id;
            a.textContent = message;
            a.addEventListener('click', function (ev) { ev.preventDefault(); el.focus(); });
            li.appendChild(a);
            list.appendChild(li);
          }
        });
        if (summaryBox) {
          summaryBox.hidden = false;
          summaryBox.focus();
        }
        return;
      }

      // The appointment types live in step 2, outside the form element itself.
      var typ = document.querySelector('input[name="tidstyp"]:checked');
      var shortLabel = 'en tid';
      if (typ) {
        var titleEl = typ.parentNode ? typ.parentNode.querySelector('.choice__title') : null;
        shortLabel = titleEl ? titleEl.textContent : typ.getAttribute('data-label');
      }
      var chosenInterval = fields.intervall.options[fields.intervall.selectedIndex];
      var phrase = chosenInterval.value === 'nar'
        ? 'och tiden på dagen spelar ingen roll'
        : 'helst ' + chosenInterval.textContent.toLowerCase();
      if (statusBox) {
        statusBox.innerHTML = '';
        var strong = document.createElement('strong');
        strong.textContent = 'Ingen förfrågan har skickats.';
        var p1 = document.createElement('p');
        p1.textContent = 'Det här är en exempelsida, så ingenting gick iväg och ingenting sparades. ';
        var p2 = document.createElement('p');
        p2.textContent = 'I en riktig klinik hade receptionen fått en förfrågan om ' + shortLabel +
          ' den ' + niceDay(fields.dag.value) + ', ' + phrase +
          '. Du hade då fått ett svar med en föreslagen tid.';
        statusBox.appendChild(strong);
        statusBox.appendChild(p1);
        statusBox.appendChild(p2);
        statusBox.hidden = false;
        statusBox.focus();
      }
      form.reset();
      if (fields.dag) fields.dag.min = todayIso;
    });

    Object.keys(fields).forEach(function (k) {
      var el = fields[k];
      if (!el) return;
      el.addEventListener('input', function () {
        if (el.getAttribute('aria-invalid') === 'true') {
          el.removeAttribute('aria-invalid');
          var box = errFor(el);
          if (box) box.textContent = '';
        }
      });
    });
    if (demoCheck) {
      demoCheck.addEventListener('change', function () {
        if (demoCheck.getAttribute('aria-invalid') === 'true') {
          demoCheck.removeAttribute('aria-invalid');
          var box = errFor(demoCheck);
          if (box) box.textContent = '';
        }
      });
    }
    var submit = form.querySelector('[type="submit"]');
    if (submit) submit.disabled = false;
  }

  /* Animate only elements below the first viewport; all content works without JS. */
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.remove('is-pending');
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    toArray(document.querySelectorAll('.intro, .editorial, .treat-block__grid, .steps li, .credits li')).forEach(function (el) {
      if (el.getBoundingClientRect().top > window.innerHeight) {
        el.classList.add('reveal', 'is-pending');
        observer.observe(el);
      }
    });
  }
})();
