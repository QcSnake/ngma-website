  function formatDate(d) {
    var s = new Intl.DateTimeFormat('sv-SE', { weekday: 'long', day: 'numeric', month: 'long' }).format(d);
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  document.getElementById('todayDate').textContent = formatDate(new Date());

  var search = document.getElementById('search');
  var rows = document.querySelectorAll('#rows > tr:not(.new-row)');
  search.addEventListener('input', function () {
    var q = search.value.trim().toLowerCase();
    rows.forEach(function (r) {
      r.classList.toggle('is-hidden', q.length > 0 && !r.textContent.toLowerCase().includes(q));
    });
  });

  var newBtn = document.getElementById('newBtn');
  var newRow = document.getElementById('newRow');
  var cancelNew = document.getElementById('cancelNew');
  newBtn.addEventListener('click', function () { newRow.classList.add('is-open'); });
  cancelNew.addEventListener('click', function () { newRow.classList.remove('is-open'); });

  var newForm = document.getElementById('newForm');
  var statCount = document.getElementById('statCount');
  var count = document.querySelectorAll('#rows > tr:not(.new-row)').length;
  statCount.textContent = count;

  /* "Nästa lediga tid" räknas fram ur dagens bokningar i stället för att
     skrivas för hand, så den aldrig kan peka på en redan bokad tid. */
  var BUSINESS_START = 9 * 60;
  var BUSINESS_END = 17 * 60;
  var SLOT = 15;

  function parseTime(text) {
    var m = text.trim().match(/^(\d{1,2})[.:](\d{2})/);
    if (!m) return null;
    return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
  }

  function formatSlot(mins) {
    var h = Math.floor(mins / 60);
    var m = mins % 60;
    return (h < 10 ? '0' + h : h) + '.' + (m < 10 ? '0' + m : m);
  }

  function nextFreeSlot() {
    var booked = {};
    var lastBooked = BUSINESS_START;
    document.querySelectorAll('#rows > tr:not(.new-row)').forEach(function (r) {
      var status = r.querySelector('.pill');
      if (status && status.classList.contains('pill--bad')) return; // avbokad, tiden är ledig igen
      var t = parseTime(r.children[0].textContent);
      if (t === null) return;
      booked[t] = true;
      if (t > lastBooked) lastBooked = t;
    });

    for (var t = lastBooked + SLOT; t <= BUSINESS_END; t += SLOT) {
      if (!booked[t]) return formatSlot(t);
    }
    return 'Inga fler idag';
  }

  document.getElementById('nextSlot').textContent = nextFreeSlot();

  newForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var time = newForm.elements.time.value || '--:--';
    var name = newForm.elements.name.value.trim() || 'Ny kund';
    var service = newForm.elements.service.value;
    var tr = document.createElement('tr');
    tr.innerHTML = '<td data-label="Tid">' + time.replace(':', '.') + '</td><td data-label="Kund">' + name.replace(/</g,'') + '</td><td data-label="Tjänst">' + service + '</td><td data-label="Status"><span class="pill pill--wait">Väntar</span></td>';
    newRow.parentNode.appendChild(tr);
    count += 1;
    statCount.textContent = count;
    document.getElementById('nextSlot').textContent = nextFreeSlot();
    newForm.reset();
    newRow.classList.remove('is-open');
  });
