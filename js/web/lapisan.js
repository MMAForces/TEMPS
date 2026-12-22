/* TEMPS-Web | js/web/lapisan.js | Web 1096 | 21 Des 2026
   Tombol Kembali (HP, tombol Kembali peramban, Alt+panah kiri, tombol mouse Kembali) menutup LAPISAN yang sedang terbuka lebih dulu
   (dialog, panel, pop up, pemilih tanggal/jam, tampilan rinci), baru berpindah menu bila tidak ada lapisan terbuka.
   Cara kerja: tiap lapisan yang terbuka mendapat satu entri riwayat (alamat tidak berubah). Kembali = entri itu dibuang dan lapisan teratas ditutup lewat fungsi tutup yang sudah ada.
   Lapisan ditutup lewat tombol/Esc/Simpan = entri riwayatnya dilepas otomatis. Dialog/panel yang isiannya sudah diubah pengguna: Kembali meminta konfirmasi dulu.
   LAPISAN BARU WAJIB DIDAFTARKAN di LAPISAN di bawah (urut dari yang paling atas), begitu juga tampilan rinci baru di RINCI (cermin AKAR_MENU di 08-menu-bawah.js). */
(function () {
  var WEB = window.WEB = window.WEB || {};
  var LP = {n: 0, abaikan: 0, lepasTunggu: 0};
  function el(i) { return document.getElementById(i); }
  function ada(i, buka) { var e = el(i); return !!(e && !e._kl && !e.classList.contains('keluar') && !e.classList.contains('ul-tutup') && (!buka || buka(e))); }
  function fn(nama) { return function () { if (typeof window[nama] === 'function') { window[nama](); } }; }
  var sheet = function (id, tutup) { return {ada: function () { return ada(id); }, tutup: fn(tutup)}; };
  var LAPISAN = [   // dari yang paling atas
    sheet('tglPop', 'tglTutup'), sheet('tlSheet', 'tlTutup'), sheet('perSheet', 'perTutup'), sheet('rjSheet', 'rkJamTutup'), sheet('isjSheet', 'isJamTutup'),
    sheet('jmSheet', 'jmTutup'), sheet('smJamPop', 'smJamInTutup'), sheet('sertPop', 'sertPopTutup'), sheet('ciPt', 'ciTutup'), sheet('mnSemua', 'mnSemuaTutup'), sheet('ultahRayakan', 'ultahTutup'),
    {ada: function () { return ada('dlg'); }, kotor: 'dlg',
      tutup: function () {   // sama dengan Esc: dialog tanpa tombol X (mis. wajib dibaca) tidak ditutup
        var d = el('dlg'); if (!d) { return; }
        if (typeof DLG_TUMPUK !== 'undefined' && DLG_TUMPUK.length && typeof dlgKembali === 'function') { dlgKembali(); }
        else if (d.querySelector('.dlg-x') && typeof tutupDlg === 'function') { tutupDlg(); }
      }},
    {ada: function () { return ada('notifPop', function (e) { return e.classList.contains('on') && !e.classList.contains('tutup'); }); }, tutup: fn('tutupNotif')},
    {ada: function () { return ada('profPop', function (e) { return e.classList.contains('on') && !e.classList.contains('tutup'); }); }, tutup: fn('tutupProf')},
    {ada: function () { return ada('rkPanel'); }, kotor: 'rkPanel', tutup: function () { if (typeof rkPanelTutup === 'function') { rkPanelTutup(); } }}
  ];
  /* Langkah di dalam satu lapisan dihitung sebagai lapisan sendiri, supaya tiap langkah punya entri riwayat yang dipasang saat pengguna mengetuk
     (peramban hanya menganggap entri yang dipasang sesudah ketukan sebagai entri biasa; entri yang dipasang ulang tanpa ketukan dapat dilewati saat Kembali).
     - Dialog bertingkat (DLG_TUMPUK): tiap tingkat = satu lapisan.  - Panel Ubah RKH yang sedang membuka form satu rencana (Tambah/Ubah): form = satu lapisan. */
  var LANGKAH = [
    {ada: function () { return !!(window.RK && RK.banyak && RK.form && ada('rkPanel')); }, kotor: 'rkPanel', tutup: function () { if (typeof rkPanelTutup === 'function') { rkPanelTutup(); } }}
  ];
  function dlgTingkat() { return (ada('dlg') && typeof DLG_TUMPUK !== 'undefined') ? DLG_TUMPUK.length : 0; }
  var RINCI = {   // tampilan rinci per menu (cermin AKAR_MENU); penutupnya: fungsi menuKeAkar(HAL)
    project: function () { return PJ.id && !PJ.pindah; }, task: function () { return TK.id && !TK.pindah; },
    submission: function () { return SM.mode === 'form' && !SM.pindah && !SM.pergi; }, rkh: function () { return RK.mode === 'rincian' && !RK.pindah; }
  };   // Web 1155: saat animasi menutup rincian berjalan, rincian sudah dianggap tertutup; tidak ada entri riwayat baru tanpa sentuhan (Chrome Android dapat melompatinya lalu aplikasi keluar)
  var RINCI_LAPIS = {ada: function () { try { var f = RINCI[HAL]; return !!(f && f()); } catch (e) { return false; } }, kotor: '',
    tutup: function () { if (typeof menuKeAkar === 'function') { menuKeAkar(HAL); } }};
  function daftar() {
    var d = [], i;
    if (!(el('vApp') && !el('vApp').hidden)) { return d; }
    for (i = 0; i < LAPISAN.length; i++) {
      try {
        if (!LAPISAN[i].ada()) { continue; }
        if (LAPISAN[i].kotor === 'dlg') { for (var j = dlgTingkat(); j > 0; j--) { d.push(LAPISAN[i]); } }   // tiap tingkat dialog bertingkat
        if (LAPISAN[i].kotor === 'rkPanel') { for (var m = 0; m < LANGKAH.length; m++) { if (LANGKAH[m].ada()) { d.push(LANGKAH[m]); } } }
        d.push(LAPISAN[i]);
      } catch (e) {}
    }
    if (RINCI_LAPIS.ada()) { d.push(RINCI_LAPIS); }
    return d;
  }
  // Web 1101: panel RKH tidak cukup dipantau lewat ketikan (pilihan Main/Sub, jam, orang, lokasi memakai komponen sendiri), jadi isiannya dibandingkan dengan keadaan awal.
  function sigPanel(p) {
    try {
      var f = window.RK && RK.form; if (!f) { return null; }
      var a = JSON.stringify(f, function (k, v) { return (k === 'tunggu' || k === 'mengirim' || k === 'sel' || typeof v === 'function') ? undefined : v; });
      var m = [].map.call(p.querySelectorAll('input,textarea,select'), function (x) { return (x.type === 'checkbox' || x.type === 'radio') ? (x.checked ? 1 : 0) : x.value; });
      return a + '|' + m.join('\u0001');
    } catch (x) { return null; }
  }
  function pantauPanel() {
    var p = el('rkPanel'); if (!p || p._kl) { return; }
    var r = window.RK && RK.form; if (p._ref !== r) { var lama = p._ref; p._ref = r; if (!lama || !r) { p._beku = false; p._dasar = null; } }   // form diganti form lain (mis. ganti tanggal) tidak mengosongkan keadaan awal
    if (!p._beku) { p._dasar = sigPanel(p); }
  }
  // Web 1105: dialog umum (#dlg) memakai cara yang sama: isian dibandingkan dengan keadaan awal (nilai kolom, centang, pilihan), bukan hanya ketikan.
  var KONTROL = 'input:not([type=search]):not([type=button]):not([type=submit]):not([type=file]),textarea,select';
  function sigDlg(d) {
    try {
      var m = [].map.call(d.querySelectorAll(KONTROL), function (x) { return (x.type === 'checkbox' || x.type === 'radio') ? (x.checked ? 1 : 0) : x.value; });
      var t = d.querySelectorAll('.on,.sel,.act,.aktif,.pilih,.dipilih,[aria-pressed=true],[aria-checked=true],[aria-selected=true]').length;
      return m.join('\u0001') + '|' + t;
    } catch (x) { return null; }
  }
  function strDlg(d) { return [].map.call(d.querySelectorAll(KONTROL), function (x) { return x.tagName + '#' + x.id + '.' + (x.name || '') + x.type; }).join(','); }
  function pantauDlg() {
    var d = el('dlg'); if (!d || !ada('dlg')) { return; }
    var st = strDlg(d);
    if (d._str !== st) {
      var lama = d._str !== undefined; d._str = st;
      if (lama && !st) { d._kotor = 0; d._strBeda = 0; d._beku = false; }   // isi baru tanpa kolom isian (mis. hasil/konfirmasi): tidak ada yang bisa hilang
      else if (lama && d._beku && d._kotor) { d._strBeda = 1; }   // sudah diketik lalu isinya berganti langkah: tetap dianggap terisi
      else { d._beku = false; }
    }
    if (!d._beku) { d._dasar = sigDlg(d); }
  }
  ['pointerdown', 'keydown', 'input', 'change'].forEach(function (n) {   // sentuhan pertama pengguna membekukan keadaan awal
    document.addEventListener(n, function (e) {
      if (!e.isTrusted || !e.target || !e.target.closest) { return; }
      var p = e.target.closest('#rkPanel'); if (p && !p._beku) { pantauPanel(); p._beku = true; }
      var d = e.target.closest('#dlg'); if (d && !d._beku) { pantauDlg(); d._beku = true; }
    }, true);
  });
  function kotorEl(e) {
    if (!e) { return false; }
    if (e.id === 'rkPanel') { var s0 = sigPanel(e); if (s0 !== null && e._dasar !== undefined && e._dasar !== null) { return e._beku && s0 !== e._dasar; } }
    if (e.id === 'dlg') { if (e._strBeda) { return true; } var s1 = sigDlg(e); if (s1 !== null && e._dasar !== undefined && e._dasar !== null && e._beku) { return s1 !== e._dasar; } }
    return !!e._kotor;
  }
  function kotor(l) { var e = l.kotor && el(l.kotor); return kotorEl(e); }
  function en() { return typeof BAHASA !== 'undefined' && BAHASA === 'en'; }
  // Web 1100: konfirmasi bertema TEMPS (kartu kaca, tombol aplikasi), bukan jendela bawaan peramban. ya() dipanggil bila pengguna memilih membuang.
  function tanya(ya, tidak) {
    if (el('kfm')) { return; }
    var d = document.createElement('div'); d.id = 'kfm'; d.className = 'dlg'; d.style.zIndex = 60; d.setAttribute('role', 'alertdialog');
    d.innerHTML = '<div><h3>' + (en() ? 'Discard unsaved input?' : 'Buang isian?') + '</h3><p class="m">' + (en() ? 'Your input has not been saved and will be lost.' : 'Isian belum disimpan dan akan hilang bila ditutup.') + '</p>' +
      '<button type="button" id="kfmYa">' + (en() ? 'Discard' : 'Buang') + '</button> <button type="button" class="s" id="kfmTidak">' + (en() ? 'Keep editing' : 'Lanjut mengisi') + '</button></div>';
    document.body.appendChild(d);
    function tutup(f) { return function () { if (!el('kfm')) { return; } d.remove(); try { f && f(); } catch (x) {} }; }
    d.querySelector('#kfmYa').onclick = tutup(ya); d.querySelector('#kfmTidak').onclick = tutup(tidak); d._batal = tutup(tidak);
    setTimeout(function () { var b = d.querySelector('#kfmTidak'); if (b) { b.focus(); } }, 30);
  }
  document.addEventListener('input', function (e) {   // tandai dialog/panel yang isiannya diubah pengguna (bukan diisi otomatis)
    if (!e.isTrusted || !e.target || !e.target.closest) { return; }
    var l = e.target.closest('#dlg,#rkPanel'); if (l) { l._kotor = 1; }
  }, true);
  function bersih(l) { var e = l && l.kotor && el(l.kotor); if (e) { e._kotor = 0; e._strBeda = 0; e._dasar = null; e._beku = false; } }
  // Web 1100: peringatan "isian belum disimpan" juga untuk tombol X, Batal, dan Esc (sebelumnya hanya Kembali).
  // Penutupan karena berhasil menyimpan memanggil fungsi tutup lewat kode, bukan lewat ketukan/Esc, jadi tidak ikut ditanya.
  var TOMBOL_TUTUP = /^(tutupDlg|dlgKembali|rkPanelTutup)\(\)$/;
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('button'); if (!b || !e.isTrusted) { return; }
    var oc = (b.getAttribute('onclick') || '').replace(/\s|;/g, ''); if (!TOMBOL_TUTUP.test(oc)) { return; }
    var k = b.closest('#dlg,#rkPanel'); if (!k || !kotorEl(k)) { return; }
    if (k.id === 'rkPanel' && window.RK && RK.banyak && !RK.form) { return; }   // daftar Ubah RKH sudah punya konfirmasi sendiri ("Buang perubahan?")
    e.stopPropagation(); e.preventDefault();
    tanya(function () { k._kotor = 0; k._strBeda = 0; k._dasar = null; k._beku = false; try { b.onclick && b.onclick.call(b, e); } catch (x) {} });
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') { return; }
    var kf = el('kfm'); if (kf) { e.stopPropagation(); e.preventDefault(); kf._batal(); return; }
    var d = daftar(), l = d[0]; if (!l || !kotor(l)) { return; }
    var k = el(l.kotor);
    if (l.kotor === 'dlg') { if (!k || k.classList.contains('keluar') || !k.querySelector('.dlg-x') || k.querySelector('.dlg-x:disabled')) { return; } }
    if (l.kotor === 'rkPanel' && window.RK && RK.banyak && !RK.form) { return; }
    e.stopPropagation(); e.preventDefault();
    tanya(function () { k._kotor = 0; k._strBeda = 0; k._dasar = null; k._beku = false; try { l.tutup(); } catch (x) {} });
  }, true);
  // Web 1103: entri cadangan. Dialog/panel yang sudah disentuh pengguna menyimpan 2 entri riwayat cadangan yang dipasang SAAT disentuh (Chrome melewati entri
  // yang dipasang tanpa sentuhan). Kembali pertama memakai cadangan -> peringatan "Buang isian?" tampil; Kembali kedua (saat peringatan tampil) = Lanjut mengisi.
  var SP_MAX = 24;   // cadangan banyak: peringatan muncul-tutup berulang tiap Kembali (±12 kali) tanpa perlu sentuhan
  function spareTotal() { var t = 0; ['dlg', 'rkPanel'].forEach(function (id) { var e = el(id); if (e && ada(id)) { t += e._sp || 0; } }); return t; }
  function isiCadangan(e) {
    var k = e.target && e.target.closest && e.target.closest('#dlg,#rkPanel'); if (!k || !e.isTrusted || !ada(k.id)) { return; }
    var d = daftar(); if (!d.length || !d[0].kotor || el(d[0].kotor) !== k) { return; }   // hanya lapisan teratas
    if (LP.n < d.length + spareTotal()) { return; }   // entri lapisannya sendiri belum terpasang
    while ((k._sp || 0) < SP_MAX) { k._sp = (k._sp || 0) + 1; dorong(); }
  }
  ['pointerdown', 'touchstart', 'keydown'].forEach(function (n) { document.addEventListener(n, isiCadangan, true); });
  function dorong() { LP.n++; try { history.pushState({temps: location.pathname, lapisan: LP.n}, '', location.href); } catch (e) {} }
  function sinkron(tegas) {
    var n = daftar().length + spareTotal();
    if (n > LP.n) { LP.lepasTunggu = 0; while (LP.n < n) { dorong(); } return; }
    if (n < LP.n) {
      if (!tegas) { if (!LP.lepasTunggu) { LP.lepasTunggu = Date.now(); return; } if (Date.now() - LP.lepasTunggu < 900) { return; } }   // lepas hanya bila selisih bertahan ~0,9 detik: dialog/panel yang ditutup lalu dibuka lagi (mis. Tambah RKH -> Edit RKH, jeda 230 ms) tidak boleh kehilangan entrinya
      LP.lepasTunggu = 0; var s = LP.n - n; LP.n = n; LP.abaikan++; LP.abTs = Date.now(); try { history.go(-s); } catch (e) { LP.abaikan = 0; }   // satu go() = satu popstate
      return;
    }
    LP.lepasTunggu = 0;
  }
  // dipanggil rute.js: true = peristiwa popstate ini sudah diurus (jangan berpindah menu)
  WEB.lapisanPop = function () {
    if (LP.abaikan > 0 && Date.now() - (LP.abTs || 0) > 1500) { LP.abaikan = 0; }
    if (LP.abaikan > 0) { LP.abaikan--; return true; }
    var d = daftar();
    if (LP.n <= 0) {
      if (!d.length) { return false; }
      // Pengaman: ada lapisan terbuka tetapi entrinya tidak tercatat (mis. baru terbuka di antara dua denyut). Kembali tetap hanya menutup lapisan; alamat menu dipulihkan.
      var l0 = d[0]; if (kotor(l0)) { tanya(function () { bersih(l0); try { l0.tutup(); } catch (e) {} sinkron(true); }); } else { try { l0.tutup(); } catch (e) {} }
      if (typeof HAL !== 'undefined' && WEB.RUTE && WEB.RUTE[HAL] && location.pathname !== '/' + WEB.RUTE[HAL]) { try { history.pushState({temps: '/' + WEB.RUTE[HAL]}, '', '/' + WEB.RUTE[HAL] + location.search); } catch (e) {} }
      sinkron(true); return true;
    }
    var kf0 = el('kfm'); if (kf0) { LP.n--; var ek0 = d.length && d[0].kotor && el(d[0].kotor); if (ek0 && ek0._sp > 0) { ek0._sp--; } kf0._batal(); sinkron(true); return true; }   // Kembali saat peringatan tampil = Lanjut mengisi
    LP.n--;
    var et = d.length && d[0].kotor && el(d[0].kotor);
    if (et && et._sp > 0) {   // entri yang terpakai adalah cadangan milik lapisan teratas
      et._sp--; var lt = d[0];
      if (kotor(lt)) { tanya(function () { bersih(lt); try { lt.tutup(); } catch (e) {} sinkron(true); }); }
      else { try { lt.tutup(); } catch (e) {} }
      sinkron(true); return true;
    }
    if (d.length + spareTotal() > LP.n) {   // masih ada lapisan terbuka di atas entri yang tersisa: tutup yang teratas
      var l = d[0];
      if (kotor(l)) { sinkron(true); tanya(function () { bersih(l); try { l.tutup(); } catch (e) {} sinkron(true); }); return true; }   // lapisan tetap, entri dipasang lagi; ditutup hanya bila pengguna memilih Buang
      try { l.tutup(); } catch (e) {}
    }
    sinkron(true); return true;
  };
  // dipanggil rute.js saat pindah menu: entri lapisan yang tertinggal tidak dilepas lewat history.go (menu menimpa entri teratas)
  WEB.lapisanLepas = function () { var ada1 = LP.n > 0; LP.n = 0; LP.lepasTunggu = 0; return ada1; };
  setInterval(function () { try { pantauPanel(); pantauDlg(); sinkron(false); } catch (e) {} }, 150);
  var rafT = 0;   // entri dipasang secepat mungkin (satu frame) setelah lapisan terbuka, bukan menunggu denyut berikutnya
  function jadwal() { if (rafT) { return; } rafT = requestAnimationFrame(function () { rafT = 0; try { sinkron(false); } catch (e) {} }); }
  function amati() { if (!document.body) { return setTimeout(amati, 50); } new MutationObserver(jadwal).observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'id', 'hidden']}); }
  amati();
})();
