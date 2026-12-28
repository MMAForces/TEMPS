/* TEMPS-Web | js/web/rute.js | CH-177 | 7 Des 2026
   Alamat halaman berbahasa Inggris: /login, /register, / (sapaan dan status), /<menu> (mis. /home, /daily-plan). Web 1085: awalan /app dihapus; /app/<menu> lama dialihkan oleh vercel.json.
   Tombol Kembali/Maju peramban berpindah antarmenu. Membuka /<menu> langsung: menu itu dibuka setelah "Buka TEMPS" (bila boleh untuk peran). */
(function () {
  var PETA = {beranda: 'home', rkh: 'daily-plan', jadwal: 'schedule', submission: 'submission', kehadiran: 'attendance', project: 'projects', task: 'tasks', tugas: 'tasks',
    nilai: 'assessment', performa: 'performance', approval: 'approval', tim: 'team', profil: 'profile', sistem: 'system', konfigurasi: 'configuration', audit: 'audit', lainnya: 'more', laporan_magang: 'internship-report', arsip_kerja: 'work-archive', sert_raport: 'certificates'};
  var BALIK = {}; Object.keys(PETA).forEach(function (k) { if (k !== 'tugas') { BALIK[PETA[k]] = k; } });
  var diApp = false, dariPop = false, bawahBeranda = false;   // bawahBeranda: entri tepat di bawah entri menu sekarang adalah Beranda
  WEB.RUTE = PETA;
  try { history.scrollRestoration = 'manual'; } catch (e) {}   // Web 1283: peramban tidak boleh memasang posisi gulir lama sendiri saat Kembali ke entri Beranda; posisi gulir diatur aplikasi
  WEB.ruteSet = function (p, dorong) {
    if (location.pathname === p) { return; }
    try { history[dorong ? 'pushState' : 'replaceState']({temps: p}, '', p + location.search); } catch (e) {}
  };
  function kodeDari(path) { var m = /^\/([a-z-]+)\/?$/.exec(path || ''); return m && BALIK[m[1]] ? BALIK[m[1]] : ''; }
  WEB.ruteAwal = '';
  WEB.ruteAwalBaca = function () { WEB.ruteAwal = kodeDari(location.pathname); };
  WEB.ruteAwalDari = function (path) { var k = kodeDari(path); if (k) { WEB.ruteAwal = k; } };
  WEB.ruteKembali = function () { return kodeDari(location.pathname) ? location.pathname : (WEB.ruteAwal ? '/' + PETA[WEB.ruteAwal] : '/'); };
  WEB.ruteKeluar = function () { diApp = false; };
  WEB.ruteLihat = function (v) {
    if (v === 'vApp') { return; }
    diApp = false;
    if (v === 'vDaftar') { WEB.ruteSet('/register'); return; }
    if (v === 'vMuat' && kodeDari(location.pathname)) { return; }   // sedang memuat menuju menu tertentu: alamat dibiarkan
    WEB.ruteSet('/');
  };
  WEB.ruteMenu = function (kode) {
    var slug = PETA[kode]; if (!slug) { return; }
    var p = '/' + slug;
    if (!diApp) { diApp = true; WEB.ruteSet(p, false); return; }   // masuk aplikasi: ganti entri riwayat
    if (!dariPop) {
      var timpa = !!(WEB.lapisanLepas && WEB.lapisanLepas());   // Web 1096: ada entri lapisan di atas = menu menimpa entri itu
      var skr = kodeDari(location.pathname);
      /* Web 1108 (AGREED pemilik 21 Des): riwayat menu hanya dua tingkat: [Beranda][menu yang terbuka]. Dari Beranda ke menu = entri baru; dari menu ke menu lain = menimpa entri menu;
         ke Beranda dari menu = kembali ke entri Beranda yang sudah ada. Jadi Kembali di halaman utama menu mana pun langsung ke Beranda, dan keluar aplikasi hanya dari Beranda. */
      if (timpa) { WEB.ruteSet(p, false); }
      else if (kode === 'beranda') { if (bawahBeranda && skr && skr !== 'beranda') { bawahBeranda = false; try { history.back(); } catch (e) {} } else { WEB.ruteSet(p, false); } }
      else if (!skr || skr === 'beranda') { WEB.ruteSet(p, true); bawahBeranda = true; }
      else { WEB.ruteSet(p, false); }
    }
  };
  WEB.bukaRuteAwal = function () {
    var k = WEB.ruteAwal; WEB.ruteAwal = '';
    if (!k || k === 'beranda' || (typeof HAL !== 'undefined' && k === HAL)) { return; }
    var ok = k === 'profil' || k === 'laporan_magang' || !!document.querySelector('#menu [data-k="' + k + '"]');
    try { if (!ok && typeof wsAnakAktif === 'function') { ok = wsAnakAktif('workspace').concat(wsAnakAktif('pt')).indexOf(k) >= 0; } } catch (e) {}
    if (ok) { setTimeout(function () { try { menuKlik(k); } catch (e) {} }, 0); }
  };
  window.addEventListener('popstate', function () {
    if (WEB.lapisanPop && WEB.lapisanPop()) { return; }   // Web 1096: Kembali menutup dialog/panel/rincian lebih dulu
    var app = document.getElementById('vApp') && !document.getElementById('vApp').hidden, k = kodeDari(location.pathname);
    if (!app) { return; }
    bawahBeranda = !!k && k !== 'beranda';
    if (k) { if (k !== HAL) { dariPop = true; try { menuKlik(k); } catch (e) {} dariPop = false; } return; }
    WEB.ruteSet('/' + (PETA[HAL] || 'home'), true);   // tetap di aplikasi
  });
})();
