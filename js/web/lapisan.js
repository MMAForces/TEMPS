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
    sheet('jmSheet', 'jmTutup'), sheet('smJamPop', 'smJamInTutup'), sheet('sertPop', 'sertPopTutup'), sheet('ciPt', 'ciTutup'), sheet('ultahRayakan', 'ultahTutup'),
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
    project: function () { return PJ.id; }, task: function () { return TK.id; },
    submission: function () { return SM.mode === 'form'; }, rkh: function () { return RK.mode === 'rincian'; }
  };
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
  function kotor(l) { var e = l.kotor && el(l.kotor); return !!(e && e._kotor); }
  function tanya() { return window.confirm(typeof BAHASA !== 'undefined' && BAHASA === 'en' ? 'Your input has not been saved. Close and discard it?' : 'Isian belum disimpan. Tutup dan buang isian?'); }
  document.addEventListener('input', function (e) {   // tandai dialog/panel yang isiannya diubah pengguna (bukan diisi otomatis)
    if (!e.isTrusted || !e.target || !e.target.closest) { return; }
    var l = e.target.closest('#dlg,#rkPanel'); if (l) { l._kotor = 1; }
  }, true);
  function dorong() { LP.n++; try { history.pushState({temps: location.pathname, lapisan: LP.n}, '', location.href); } catch (e) {} }
  function sinkron(tegas) {
    var n = daftar().length;
    if (n > LP.n) { LP.lepasTunggu = 0; while (LP.n < n) { dorong(); } return; }
    if (n < LP.n) {
      if (!tegas) { if (!LP.lepasTunggu) { LP.lepasTunggu = Date.now(); return; } if (Date.now() - LP.lepasTunggu < 900) { return; } }   // lepas hanya bila selisih bertahan ~0,9 detik: dialog/panel yang ditutup lalu dibuka lagi (mis. Tambah RKH -> Edit RKH, jeda 230 ms) tidak boleh kehilangan entrinya
      LP.lepasTunggu = 0; var s = LP.n - n; LP.n = n; LP.abaikan += s; try { history.go(-s); } catch (e) { LP.abaikan = 0; }
      return;
    }
    LP.lepasTunggu = 0;
  }
  // dipanggil rute.js: true = peristiwa popstate ini sudah diurus (jangan berpindah menu)
  WEB.lapisanPop = function () {
    if (LP.abaikan > 0) { LP.abaikan--; return true; }
    var d = daftar();
    if (LP.n <= 0) {
      if (!d.length) { return false; }
      // Pengaman: ada lapisan terbuka tetapi entrinya tidak tercatat (mis. baru terbuka di antara dua denyut). Kembali tetap hanya menutup lapisan; alamat menu dipulihkan.
      var l0 = d[0]; if (!(kotor(l0) && !tanya())) { try { l0.tutup(); } catch (e) {} }
      if (typeof HAL !== 'undefined' && WEB.RUTE && WEB.RUTE[HAL] && location.pathname !== '/' + WEB.RUTE[HAL]) { try { history.pushState({temps: '/' + WEB.RUTE[HAL]}, '', '/' + WEB.RUTE[HAL] + location.search); } catch (e) {} }
      sinkron(true); return true;
    }
    LP.n--;
    if (d.length > LP.n) {   // masih ada lapisan terbuka di atas entri yang tersisa: tutup yang teratas
      var l = d[0];
      if (kotor(l) && !tanya()) { sinkron(true); return true; }   // batal: lapisan tetap, entri dipasang lagi
      try { l.tutup(); } catch (e) {}
    }
    sinkron(true); return true;
  };
  // dipanggil rute.js saat pindah menu: entri lapisan yang tertinggal tidak dilepas lewat history.go (menu menimpa entri teratas)
  WEB.lapisanLepas = function () { var ada1 = LP.n > 0; LP.n = 0; LP.lepasTunggu = 0; return ada1; };
  setInterval(function () { try { sinkron(false); } catch (e) {} }, 150);
  var rafT = 0;   // entri dipasang secepat mungkin (satu frame) setelah lapisan terbuka, bukan menunggu denyut berikutnya
  function jadwal() { if (rafT) { return; } rafT = requestAnimationFrame(function () { rafT = 0; try { sinkron(false); } catch (e) {} }); }
  function amati() { if (!document.body) { return setTimeout(amati, 50); } new MutationObserver(jadwal).observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'id', 'hidden']}); }
  amati();
})();
