// Sorotan (slide) di kiri halaman masuk, meniru tampilan aplikasi lama. Slide dari server (slide_hero_daftar / slide_hero_gambar).
(function () {
  var API = window.TEMPS_API;
  var $ = function (id) { return document.getElementById(id); };
  var slides = [], idx = 0, timer = 0, gantiSejak = 0;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }

  function tampil(i) {
    if (!slides.length) { return; }
    idx = (i + slides.length) % slides.length;
    var imgs = document.querySelectorAll('#heroSlides img'), dots = document.querySelectorAll('#heroDots i');
    imgs.forEach(function (x, k) { x.classList.toggle('on', k === idx); });
    dots.forEach(function (x, k) { x.classList.toggle('on', k === idx); });
    var s = slides[idx];
    $('heroKet').textContent = s.keterangan || 'Foto dan dokumentasi tim akan tampil di sini';
    $('heroSub').textContent = s.sub || '';
  }
  function jalan() {
    clearInterval(timer);
    if (slides.length > 1) { timer = setInterval(function () { if (Date.now() - gantiSejak > 6000) { tampil(idx + 1); } }, 5000); }
  }
  function pilihManual(i) { gantiSejak = Date.now(); tampil(i); jalan(); }

  async function muat() {
    try {
      var r = await API.panggil('slide_hero_daftar', {}, {publik: true});
      if (r.kode_hasil !== 'OK' || !r.data || !r.data.slide || !r.data.slide.length) { return; }
      var daftar = r.data.slide.slice(0, 8), hasil = [];
      for (var i = 0; i < daftar.length; i++) {
        try {
          var g = await API.panggil('slide_hero_gambar', {id: daftar[i].id}, {publik: true});
          if (g.kode_hasil === 'OK' && g.data && g.data.gambar) { hasil.push({src: g.data.gambar, keterangan: daftar[i].keterangan, sub: daftar[i].sub}); }
        } catch (e) { /* lewati slide yang gagal */ }
      }
      if (!hasil.length) { return; }
      slides = hasil;
      $('heroSlides').innerHTML = hasil.map(function (x, k) { return '<img alt="" src="' + esc(x.src) + '"' + (k === 0 ? ' class="on"' : '') + '>'; }).join('');
      $('heroDots').innerHTML = hasil.map(function (x, k) { return '<i' + (k === 0 ? ' class="on"' : '') + '></i>'; }).join('');
      $('hero').classList.add('ada');
      $('heroDots').onclick = function (e) { var t = e.target; if (t.tagName === 'I') { pilihManual(Array.prototype.indexOf.call(t.parentNode.children, t)); } };
      tampil(0); jalan();
    } catch (e) { /* tanpa slide: sorotan tetap tampil dengan gradasi warna */ }
  }
  muat();
})();
