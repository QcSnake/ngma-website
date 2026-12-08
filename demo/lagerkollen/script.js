  var search = document.getElementById('search');
  var filter = document.getElementById('filter');
  var rows = document.querySelectorAll('#rows > tr');

  function applyFilters() {
    var q = search.value.trim().toLowerCase();
    var cat = filter.value;
    rows.forEach(function (r) {
      var matchesText = !q || r.textContent.toLowerCase().includes(q);
      var matchesCat = !cat || r.dataset.cat === cat;
      r.classList.toggle('is-hidden', !(matchesText && matchesCat));
    });
  }
  search.addEventListener('input', applyFilters);
  filter.addEventListener('change', applyFilters);

  /* "Lågt lager" räknas fram ur varje artikels antal mot tröskeln i
     Inställningar, i stället för att skrivas per rad. Kritiskt är hälften
     av tröskeln, avrundat nedåt, så det inte är ett eget hårdkodat tal. */
  var lowCount = document.getElementById('lowCount');
  var threshold = parseInt(document.getElementById('lowThreshold').textContent, 10);
  var criticalAt = Math.floor(threshold / 2);

  function tierFor(qty) {
    if (qty <= criticalAt) return 'critical';
    if (qty < threshold) return 'low';
    return 'ok';
  }

  function renderRow(tr) {
    var qty = parseInt(tr.dataset.qty, 10);
    var pill = tr.querySelector('.pill');
    var tier = tierFor(qty);
    if (tier === 'critical') {
      pill.className = 'pill pill--bad';
      pill.textContent = qty + ' st, kritiskt';
    } else if (tier === 'low') {
      pill.className = 'pill pill--wait';
      pill.textContent = qty + ' st, lågt';
    } else {
      pill.className = 'pill pill--ok';
      pill.textContent = qty + ' st';
    }
    return tier !== 'ok';
  }

  function recount() {
    var n = 0;
    document.querySelectorAll('#rows > tr').forEach(function (tr) {
      if (renderRow(tr)) n += 1;
    });
    lowCount.textContent = n;
  }
  recount();

  document.querySelectorAll('.restock').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var tr = btn.closest('tr');
      var cell = tr.querySelector('td:nth-child(4)');
      var bar = cell.querySelector('.stockbar span');
      tr.dataset.qty = 40;
      bar.style.width = '80%';
      bar.classList.remove('stockbar__fill--critical', 'stockbar__fill--low');
      recount();
      btn.disabled = true;
      btn.textContent = 'Påfylld';
      btn.style.opacity = '.5';
    });
  });
