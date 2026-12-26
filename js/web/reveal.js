/* TEMPS-Web | js/web/reveal.js | 26 Des 2026
   Reveal berkode (/reveal): penonton tanpa akun memasukkan kode 6 angka dari Staff, lalu mengikuti tayangan dengan tampilan yang sama
   seperti layar anggota. Hanya baca: satu aksi publik (tayang_tamu); tidak memakai token, tidak menyimpan apa pun di perangkat. */
var TAMU = (function () {
  var aktif = /^\/reveal\/?$/i.test(location.pathname), tiket = '', sibuk = false, akun = false;   // akun: anggota yang sudah masuk dan membuka dari tombol kanan bawah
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
  var putar = 0;
  function giliran(n) {   // panel kiri: isi tayangan bergantian, gaya sama dengan bumper
    clearTimeout(putar);
    var w = el('tamu'); if (!w || w.hidden) { return; }
    var k = [
      {o: ['t'], top: tt('Live dari TEMPS'), big: 'REVEAL TIME', s1: tt('Sebulan kerja keras,'), s2: tt('saatnya dibuka')},
      {top: tt('Hasil bulanan'), big: tt('Peringkat squad'), s1: tt('Bukan cuma angka,'), s2: tt('ini cerita kerja kerasmu')},
      {o: ['n2', 'n1', 'n3'], top: tt('The Golden'), big: 'THREE', s1: tt('Juara #3 · #2 · #1'), s2: tt('Siapa yang masuk?')},
      {top: tt('Skor akhir'), big: '3 PILAR', s1: 'Attendance · Submission', s2: 'Assessment'},
      {top: tt('Seluruh tim'), big: 'LEADERBOARD', s1: tt('Podium dan papan peringkat'), s2: tt('Di mana posisimu?')},
      {top: tt('Hampir mulai'), big: 'STAY TUNED', tag: tt('Jangan ke mana-mana')}
    ];
    var box = w.querySelector('.tamu-krt'), dot = w.querySelector('.tamu-ttk'), d = '', i;
    box.innerHTML = bpHtml(k[n]); lv3dJalan(box); var c = box.querySelector('.bp-card'); void c.offsetWidth; c.classList.add('in');
    for (i = 0; i < k.length; i++) { d += '<i' + (i === n ? ' class="on"' : '') + '></i>'; } dot.innerHTML = d;
    putar = setTimeout(function () { c.classList.add('out'); putar = setTimeout(function () { giliran((n + 1) % k.length); }, 550); }, 3600);
  }
  function gambar(pesan) {
    var w = el('tamu');
    if (!w) { w = document.createElement('div'); w.id = 'tamu'; w.className = 'tamu'; document.body.appendChild(w); }
    w.innerHTML = panggung() + '<section class="tamu-info aw-' + (awRingan() ? 'ringan' : 'penuh') + '" aria-hidden="true"><div class="tamu-krt"></div><div class="tamu-ttk"></div></section><form class="tamu-k" novalidate><div class="tamu-merek"><img src="/api/ikon?u=192" alt="" width="46" height="46" onerror="this.onerror=null;this.src=\'/img/ikon-192.png\'"><b>TEMPS</b></div>' + '<div class="tamu-piala">' + lv3d('t', 250) + '</div><p>' + esc(tt('Masukkan kode tayangan dari Staff.')) + '</p>' +
      '<input id="tamuKode" inputmode="numeric" autocomplete="off" maxlength="7" placeholder="000 000" aria-label="' + esc(tt('Kode tayangan')) + '">' +
      '<button type="submit" id="tamuOk">' + esc(tt('Tonton')) + '</button><p class="tamu-ps" role="alert">' + esc(pesan || '') + '</p>' + (akun ? '<button type="button" class="tamu-btl" onclick="TAMU.batal()">' + esc(tt('Batal')) + '</button>' : '') + '</form>';
    w.hidden = false; lv3dJalan(w);
    giliran(0);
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
    if (akun) {   // kode harus milik sesi tim sendiri; isi tayangan tetap diambil lewat akun
      var c = await lvPanggil('tayang_ikut', {ringan: 1}); if (!akun) { return; }
      if (!c || c.kode_hasil !== 'OK') { ps.textContent = tt('Belum terhubung. Coba lagi.'); return; }
      if (!c.data.aktif || c.data.mulai !== r.data.mulai) { ps.textContent = tt('Kode salah atau tayangan belum dimulai.'); return; }
      LV_KD = {kode: kode, mulai: r.data.mulai}; LV.mulaiAda = r.data.mulai; tutupAkun(); lvIkut(); return;
    }
    tiket = r.data.tiket; LV.bulanPill = r.data.bulan; el('tamu').hidden = true;
    lvIkut();
    kirim({tiket: tiket, foto: 1}).then(function (f) { if (f && f.kode_hasil === 'OK' && f.data.foto) { fotoTerima({foto: f.data.foto}); fotoTempel(); } }).catch(function () {});
  }
  function tutupAkun() { akun = false; clearTimeout(putar); document.removeEventListener('keydown', esk); var w = el('tamu'); if (w && !aktif) { w.remove(); } }
  function esk(e) { if (e.key === 'Escape') { tutupAkun(); } }
  return {
    anggota: function () { if (akun || aktif) { return; } akun = true; document.addEventListener('keydown', esk); gambar(''); },
    batal: function () { if (akun) { tutupAkun(); } },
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
KAMUS["Seluruh tim"] = KAMUS["Seluruh tim"] || "The whole team"; KAMUS["Podium dan papan peringkat"] = "Podium and leaderboard"; KAMUS["Di mana posisimu?"] = "Where do you stand?";
