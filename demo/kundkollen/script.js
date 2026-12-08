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
  var openCount = document.getElementById('openCount');

  /* "Öppna ärenden" räknas fram ur tabellen: allt som inte är löst räknas
     som öppet, i stället för att skrivas för hand. */
  function countOpen() {
    var n = 0;
    document.querySelectorAll('#rows > tr:not(.new-row)').forEach(function (r) {
      var status = r.querySelector('.pill');
      if (status && !status.classList.contains('pill--ok')) n += 1;
    });
    return n;
  }
  var count = countOpen();
  openCount.textContent = count;

  newForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = newForm.elements.name.value.trim() || 'Ny kund';
    var subject = newForm.elements.subject.value.trim() || 'Nytt ärende';
    var owner = newForm.elements.owner.value;
    var tr = document.createElement('tr');
    tr.innerHTML = '<td data-label="Kund">' + name.replace(/</g,'') + '</td><td data-label="Ärende">' + subject.replace(/</g,'') + '</td><td data-label="Tilldelad">' + owner + '</td><td data-label="Status"><span class="pill pill--wait">Väntar på svar</span></td>';
    newRow.parentNode.appendChild(tr);
    count += 1;
    openCount.textContent = count;
    newForm.reset();
    newRow.classList.remove('is-open');
  });
