/* TEMPS-Web | js/web/reveal.js | 26 Des 2026
   Reveal berkode (/reveal): penonton tanpa akun memasukkan kode 6 angka dari Staff, lalu mengikuti tayangan dengan tampilan yang sama
   seperti layar anggota. Hanya baca: satu aksi publik (tayang_tamu); tidak memakai token, tidak menyimpan apa pun di perangkat. */
var TAMU = (function () {
  var aktif = /^\/reveal\/?$/i.test(location.pathname), tiket = '', sibuk = false;
  async function kirim(data) {
    var t0 = performance.now(), ac = window.AbortController ? new AbortController() : null, tm = ac ? setTimeout(function () { ac.abort(); }, 15000) : 0;
    try {
      var r = await fetch(URL_A, {method: 'POST', redirect: 'follow', signal: ac ? ac.signal : undefined, body: JSON.stringify({aksi: 'tayang_tamu', versi_antarmuka: VERSI_ANTARMUKA, bahasa: BAHASA, data: data})});
      var j = await r.json(); j.ms_klien = Math.round(performance.now() - t0); return j;
    } finally { clearTimeout(tm); }
  }
  function panggung() {   // latar panggung: sorot lampu, lampu atas, dan serpihan emas (hiasan saja)
    var k = '', i;
    for (i = 0; i < 34; i++) { k += '<i style="left:' + ((i * 29.7) % 100).toFixed(1) + '%;animation-duration:' + (7 + (i * 1.7) % 8).toFixed(1) + 's;animation-delay:-' + ((i * 2.3) % 14).toFixed(1) + 's;width:' + (5 + i % 4 * 2) + 'px"></i>'; }
    return '<div class="tamu-pg" aria-hidden="true"><div class="tamu-sr s1"></div><div class="tamu-sr s2"></div><div class="tamu-sr s3"></div><div class="tamu-lt"></div>' + k + '</div>';
  }
  function gambar(pesan) {
    var w = el('tamu');
    if (!w) { w = document.createElement('div'); w.id = 'tamu'; w.className = 'tamu'; document.body.appendChild(w); }
    w.innerHTML = panggung() + '<form class="tamu-k" novalidate><div class="tamu-merek"><img src="/api/ikon?u=192" alt="" width="46" height="46" onerror="this.onerror=null;this.src=\'/img/ikon-192.png\'"><b>TEMPS</b></div>' + '<div class="tamu-piala">' + awIkon('piala') + '</div><h1>REVEAL TIME</h1><p>' + esc(tt('Masukkan kode tayangan dari Staff.')) + '</p>' +
      '<input id="tamuKode" inputmode="numeric" autocomplete="off" maxlength="7" placeholder="000 000" aria-label="' + esc(tt('Kode tayangan')) + '">' +
      '<button type="submit" id="tamuOk">' + esc(tt('Tonton')) + '</button><p class="tamu-ps" role="alert">' + esc(pesan || '') + '</p></form>';
    w.hidden = false;
    var i = el('tamuKode'), f = w.querySelector('form');
    i.addEventListener('input', function () { var a = i.value.replace(/\D/g, '').slice(0, 6); i.value = a.length > 3 ? a.slice(0, 3) + ' ' + a.slice(3) : a; });
    f.addEventListener('submit', function (e) { e.preventDefault(); masuk(i.value.replace(/\D/g, '')); });
    i.focus();
  }
  async function masuk(kode) {
    if (sibuk) { return; }
    var ps = el('tamu').querySelector('.tamu-ps'), b = el('tamuOk');
    if (kode.length !== 6) { ps.textContent = tt('Kode terdiri dari 6 angka.'); return; }
    sibuk = true; b.disabled = true; ps.textContent = tt('Memeriksa kode…');
    var r; try { r = await kirim({kode: kode}); } catch (e) { r = null; }
    sibuk = false; b.disabled = false;
    if (!r || r.kode_hasil !== 'OK') { ps.textContent = tt('Belum terhubung. Coba lagi.'); return; }
    if (!r.data.masuk) { ps.textContent = r.data.penuh_penonton ? tt('Penonton sudah penuh.') : tt('Kode salah atau tayangan belum dimulai.'); return; }
    tiket = r.data.tiket; LV.bulanPill = r.data.bulan; el('tamu').hidden = true;
    lvIkut();
    kirim({tiket: tiket, foto: 1}).then(function (f) { if (f && f.kode_hasil === 'OK' && f.data.foto) { fotoTerima({foto: f.data.foto}); fotoTempel(); } }).catch(function () {});
  }
  return {
    aktif: aktif,
    ada: function () { return !!tiket; },
    panggil: async function (aksi, data) {   // pengganti panggilan anggota: hanya posisi tayang
      if (aksi !== 'tayang_ikut') { return {kode_hasil: 'DITOLAK', data: {}}; }
      return kirim(Object.assign({}, data, {tiket: tiket}));
    },
    selesai: function () { if (!tiket) { return; } tiket = ''; gambar(LV.selesai ? tt('Tayangan sudah ditutup.') : ''); },
    mulai: function () { document.body.className = 'tamu-mode'; gambar(''); }
  };
})();
KAMUS["Masukkan kode tayangan dari Staff."] = "Enter the show code from your Staff."; KAMUS["Kode tayangan"] = "Show code"; KAMUS["Tonton"] = "Watch"; KAMUS["Kode terdiri dari 6 angka."] = "The code has 6 digits."; KAMUS["Memeriksa kode…"] = "Checking code…"; KAMUS["Belum terhubung. Coba lagi."] = "Not connected. Try again."; KAMUS["Penonton sudah penuh."] = "The audience is full."; KAMUS["Kode salah atau tayangan belum dimulai."] = "Wrong code, or the show has not started."; KAMUS["Tayangan sudah ditutup."] = "The show has ended."; KAMUS["Kode tonton"] = "Watch code";
