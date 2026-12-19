(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* tahun footer */
  var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* mobile nav */
  var burger = $('#burger'), nav = $('#nav');
  function closeNav() { nav.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); }
  burger.addEventListener('click', function () {
    var o = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', o ? 'true' : 'false');
  });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', closeNav); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeNav(); });

  /* jam buka (zona waktu Asia/Jakarta). Hanya hari dengan jadwal terverifikasi yang dihitung. */
  var hrs = $('#hrs'), HOURS = {};
  try { HOURS = JSON.parse(hrs.getAttribute('data-hours')); } catch (e) {}
  function jakartaNow() {
    var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    var m = {}; p.forEach(function (x) { m[x.type] = x.value; });
    var map = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { day: map[m.weekday], min: (parseInt(m.hour, 10) % 24) * 60 + parseInt(m.minute, 10) };
  }
  function toMin(s) { var a = s.split(':'); return parseInt(a[0], 10) * 60 + parseInt(a[1], 10); }
  function dot(t) { return t.replace(':', '.'); }
  function updateStatus() {
    var now, st = $('#status'), tx = $('#statusTxt');
    try { now = jakartaNow(); } catch (e) { st.hidden = true; return; }
    $$('li', hrs).forEach(function (li) { li.classList.toggle('is-today', parseInt(li.getAttribute('data-day'), 10) === now.day); });
    var h = HOURS[String(now.day)];
    st.classList.remove('is-open', 'is-closed');
    if (!h) { tx.textContent = 'Jam hari ini: hubungi via WhatsApp'; return; }
    var o = toMin(h[0]), c = toMin(h[1]);
    if (now.min >= o && now.min < c) { st.classList.add('is-open'); tx.textContent = 'Buka sekarang · tutup ' + dot(h[1]); }
    else if (now.min < o) { st.classList.add('is-closed'); tx.textContent = 'Tutup · buka hari ini ' + dot(h[0]); }
    else { st.classList.add('is-closed'); tx.textContent = 'Tutup sekarang'; }
  }
  updateStatus(); setInterval(updateStatus, 60000);

  /* filter + pencarian menu */
  var chips = $$('.chip'), cards = $$('.mcard'), q = $('#q'), empty = $('#empty'), filter = 'all';
  function apply() {
    var term = q.value.trim().toLowerCase(), shown = 0;
    cards.forEach(function (card) {
      var inCat = filter === 'all' || card.getAttribute('data-cat') === filter, any = false;
      $$('.row', card).forEach(function (r) {
        var hit = !term || r.getAttribute('data-s').indexOf(term) > -1;
        r.hidden = !hit; if (hit) any = true;
      });
      var titleHit = term && card.querySelector('h3').textContent.toLowerCase().indexOf(term) > -1;
      if (titleHit) { $$('.row', card).forEach(function (r) { r.hidden = false; }); any = true; }
      $$('.mcard__sub', card).forEach(function (s) {
        var ul = s.nextElementSibling, vis = $$('.row:not([hidden])', ul).length > 0;
        s.hidden = !vis; ul.hidden = !vis;
      });
      var show = inCat && any; card.hidden = !show; if (show) shown++;
    });
    empty.hidden = shown > 0;
  }
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      filter = c.getAttribute('data-filter');
      chips.forEach(function (x) { x.classList.toggle('is-active', x === c); });
      apply();
      c.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    });
  });
  q.addEventListener('input', apply);

  /* lightbox galeri */
  var lb = $('#lb'), li = $('#lbi'), lc = $('#lbc'), links = $$('.g'), idx = 0;
  function show(i) {
    idx = (i + links.length) % links.length;
    var a = links[idx], im = $('img', a);
    li.src = a.getAttribute('href'); li.alt = im.alt; lc.textContent = a.getAttribute('data-cap');
  }
  function open(i) {
    show(i);
    if (typeof lb.showModal === 'function') lb.showModal(); else lb.setAttribute('open', '');
  }
  function close() { if (typeof lb.close === 'function') lb.close(); else lb.removeAttribute('open'); }
  links.forEach(function (a, i) { a.addEventListener('click', function (e) { e.preventDefault(); open(i); }); });
  $('#lbx').addEventListener('click', close);
  $('#lbn').addEventListener('click', function () { show(idx + 1); });
  $('#lbp').addEventListener('click', function () { show(idx - 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
  document.addEventListener('keydown', function (e) {
    if (!lb.hasAttribute('open')) return;
    if (e.key === 'ArrowRight') show(idx + 1);
    if (e.key === 'ArrowLeft') show(idx - 1);
  });

})();
