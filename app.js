ScrollCraft.mount(document.body);

/* The lift panel: which floor you are on, and how far the signal has come down the riser. */
(function () {
  var nav = document.querySelector('.lift');
  var links = Array.prototype.slice.call(nav.querySelectorAll('[data-lift]'));
  var ids = links.map(function (a) { return a.getAttribute('data-lift'); });
  var starts = [];
  var current = -1;

  function measure() {
    starts = ids.map(function (id) {
      var el = document.querySelector('[data-floor="' + id + '"]');
      return el.getBoundingClientRect().top + scrollY;
    });
    update();
  }

  function update() {
    var y = scrollY + innerHeight * 0.45;
    var i = 0;
    while (i < starts.length - 1 && starts[i + 1] <= y) i++;
    var next = i < starts.length - 1 ? starts[i + 1] : document.documentElement.scrollHeight - innerHeight * 0.55;
    var frac = Math.min(Math.max((y - starts[i]) / Math.max(next - starts[i], 1), 0), 1);
    // The cable runs between the first and last key, so floor i sits at i/(n-1) of its length.
    var fill = Math.min((i + (i < starts.length - 1 ? frac : 0)) / (starts.length - 1), 1);
    nav.style.setProperty('--lift-fill', fill.toFixed(4));
    if (i !== current) setFloor(i);
  }

  function setFloor(i) {
    current = i;
    links.forEach(function (a, k) {
      if (k === i) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
  }

  var ticking = false;
  addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; update(); });
  }, { passive: true });
  addEventListener('resize', measure);
  addEventListener('load', measure);
  new ResizeObserver(measure).observe(document.body);
  measure();
})();

/* Visit form. shortcut: no backend, so it opens the visitor's mail app with the message ready;
   swap for a form endpoint once the site has hosting with one. */
(function () {
  var form = document.getElementById('visit-form');
  var error = document.getElementById('form-error');
  var TO = 'postventa@antelco.es';

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.nombre, tel = form.telefono;
    [name, tel].forEach(function (f) { f.removeAttribute('aria-invalid'); });
    var problems = [];
    if (!name.value.trim()) { problems.push('tu nombre'); name.setAttribute('aria-invalid', 'true'); }
    if (tel.value.replace(/\D/g, '').length < 9) { problems.push('un teléfono de al menos 9 cifras'); tel.setAttribute('aria-invalid', 'true'); }
    if (problems.length) {
      error.textContent = 'Falta ' + problems.join(' y ') + ' para poder llamarte.';
      error.hidden = false;
      form.querySelector('[aria-invalid]').focus();
      return;
    }
    error.hidden = true;
    var place = form.localidad.value.trim() || 'Ponferrada';
    var subject = 'Visita: ' + form.tema.value + ' en ' + place;
    var body = [
      'Nombre: ' + name.value.trim(),
      'Teléfono: ' + tel.value.trim(),
      'Localidad: ' + place,
      'Necesito: ' + form.tema.value,
      '',
      form.mensaje.value.trim()
    ].join('\n');
    location.href = 'mailto:' + TO + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  });
})();

document.getElementById('year').textContent = new Date().getFullYear();
