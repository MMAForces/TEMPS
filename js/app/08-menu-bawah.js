/* TEMPS-Web | js/app/08-menu-bawah.js | dipecah dari Index.html v860 (baris 6344-6638) | Web 861 | 7 Des 2026 */
/* ---------- Menu bawah (pil melayang) ---------- */
var IK = {
  beranda: '<path d="M3 11l9-7 9 7v9H3zM9.5 20v-6h5v6"/>',
  rkh: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',
  tugas: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>',
  task: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>',
  nilai: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  tim: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 19c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M17 6.5a3 3 0 010 6M18 14c2.2.5 3.5 2.2 3.5 5"/>',
  profil: '<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.5-6 8-6s8 2 8 6"/>',
  sistem: '<path d="M3 12h4l2-5 4 10 2-5h6"/>',
  konfigurasi: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  audit: '<path d="M8 4h8l3 3v13H5V4zM9 12h6M9 16h6"/>',
  g_akun: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 19c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M16 11l2 2 4-4"/>',
  g_struktur: '<rect x="9" y="3" width="6" height="5" rx="1.5"/><rect x="3" y="16" width="6" height="5" rx="1.5"/><rect x="15" y="16" width="6" height="5" rx="1.5"/><path d="M12 8v4M6 16v-4h12v4"/>',
  g_sistem: '<rect x="3" y="4" width="18" height="12" rx="2.5"/><path d="M8 20h8M12 16v4"/>',
  g_saya: '<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.5-6 8-6s8 2 8 6"/>',
  g_tim: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 19c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M17 6.5a3 3 0 010 6M18 14c2.2.5 3.5 2.2 3.5 5"/>',
  g_uji: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3"/>',
  g_keluar: '<path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9"/>',
  asesmen: '<rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4V3.5h6V4M9 13l2 2 4-4.5"/>',
  performa: '<path d="M4 20h16M7 20v-6M12 20V6M17 20v-10"/>',
  approval: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
  pt: '<rect x="3.5" y="4" width="7" height="16" rx="2"/><rect x="13.5" y="4" width="7" height="7" rx="2"/><path d="M14.5 15.5l2 2 4-4"/>',
  workspace: '<rect x="3" y="7.5" width="18" height="12.5" rx="3"/><path d="M8.5 7.5V6a2 2 0 012-2h3a2 2 0 012 2v1.5M3 13h18"/>',
  jadwal: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/><circle cx="12" cy="15" r="1.6"/>',
  submission: '<path d="M4 12l16-8-6 16-2.5-6.5z"/><path d="M11.5 13.5L20 4"/>',
  kehadiran: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0113 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  project: '<path d="M3.5 7.5a2 2 0 012-2h4l2 2.5h7a2 2 0 012 2v8a2 2 0 01-2 2h-13a2 2 0 01-2-2z"/>',
  lainnya: '<circle cx="6" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18" cy="12" r="1.2"/>',
  semua: '<path d="M4 7h16M4 12h16M4 17h16"/>'
};
IK.arsip_kerja = '<rect x="3.5" y="4" width="17" height="5" rx="1.8"/><path d="M5.5 9v8.5a2 2 0 002 2h9a2 2 0 002-2V9M10 13h4"/>';
IK.sert_raport = '<rect x="4" y="3.5" width="16" height="17" rx="3"/><path d="M8 8.5h8M8 12h8M8 15.5h4"/>';
IK.lock = '<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><path d="M12 15v2"/>';   // v270
function ikon(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (IK[k] || '') + '</svg>'; }
var HAL = 'beranda';
var ASAL = '', DARI_BARIS = false, ASAL_Y = 0;
/* Index 507: posisi gulir halaman daftar diingat saat masuk rincian (Task, Project, submenu Lainnya/Profil) dan dipulihkan saat kembali.
   Pemulihan mencoba berulang sampai posisinya tercapai (isi bisa tampil dari cache lalu diperbarui), dan berhenti bila pengguna mulai menggulir sendiri. MENU BARU DENGAN TAMPILAN RINCI WAJIB MEMAKAI ypPulihMulai(). */
var YP = null, YP_T = 0, YP_ID = 0, YP_U = 0;
['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (e) { window.addEventListener(e, function () { YP_U = Date.now(); }, {passive: true}); });
function ypPulihMulai(y) {
  y = Number(y) || 0; YP_ID++; YP = null; if (y <= 4) { return; }
  YP = y; YP_T = Date.now(); var id = YP_ID, n = 0;
  var coba = function () {
    if (YP === null || id !== YP_ID) { return; }
    if (YP_U > YP_T || n > 40) { YP = null; return; }
    var dekat = Math.abs((window.scrollY || window.pageYOffset || 0) - YP) <= 3;
    if (!dekat) { window.scrollTo(0, YP); dekat = Math.abs((window.scrollY || window.pageYOffset || 0) - YP) <= 3; }
    n++; if (dekat && n > 12) { YP = null; return; }
    setTimeout(coba, 100);
  };
  coba();
}

/* Index 466: klik menu/submenu yang sedang aktif saat halamannya berada di tampilan rinci (mis. detail Project) langsung kembali ke halaman utamanya.
   Berpindah ke menu lain lalu kembali tidak memanggil ini, jadi tampilan terakhir tetap dipertahankan. MENU BARU YANG PUNYA TAMPILAN RINCI WAJIB DIDAFTARKAN DI SINI (fungsi mengembalikan true bila ia menutup rincian). */
var AKAR_MENU = {
  project: function () { if (PJ.id) { pjKembali(); return true; } return false; },
  task: function () { if (TK.id) { tkKembali(); return true; } return false; },
  submission: function () { if (SM.mode === 'form') { smKembali(); return true; } return false; },
  rkh: function () { if (RK.mode === 'rincian') { rkKembali(); return true; } return false; }   // Index 642: klik menu RKH saat di detail RKH = kembali ke daftar RKH (seperti Submission)
};
function menuKeAkar(k) { var f = AKAR_MENU[k]; try { return !!(f && f()); } catch (e) { return false; } }
function menuKlik(k) { DARI_BARIS = false; if (k === HAL && menuKeAkar(k)) { return; } buka(k); }
// Satu tempat untuk berpindah halaman dari menu bawah (menandai halaman aktif)
var TINGGI = {}, TH_T = 0;
function ypTahan(h) { var i = el('isi'); if (!i) { return; } clearTimeout(TH_T); i.style.minHeight = h ? h + 'px' : ''; if (h) { TH_T = setTimeout(function () { i.style.minHeight = ''; }, 4000); } }
var POS = {};   // Index 516: posisi gulir terakhir per menu, dipulihkan saat kembali ke menu yang detailnya masih terbuka
/* ===== Index 521: ATURAN STATE MENU (pemilik 21 Nov): berpindah menu lalu kembali = tampilan terakhir. Disimpan per menu: isian yang belum disimpan (kolom ketik, centang), details yang terbuka, posisi gulir (POS), dan form RKH yang sedang terbuka (panel dilepas dari layar lalu dipasang kembali utuh). Hilang hanya saat refresh, logout, ganti mode, atau pengguna menutup/menyimpannya. ===== */
var MENU_ST = {}, MS_PANEL = {}, MS_OBS = null, MS_TM = 0, MS_LEWATI = false;
function msLewat(n) {
  var tp = String(n.type || '').toLowerCase();
  return /^(file|password|hidden|button|submit|reset|image|range|color)$/.test(tp) || n.readOnly || n.disabled || !!(n.closest && n.closest('#rkPanel,#dlg,#tglPop'));
}
function msKunci(n, urut) {
  var b = n.id ? '#' + n.id : (n.getAttribute('data-f') ? 'f:' + n.getAttribute('data-f') : (n.name ? 'n:' + n.name : ''));
  if (!b) { return ''; }
  if (n.id) { return b; }
  urut[b] = (urut[b] || 0) + 1; return b + '|' + urut[b];
}
function msSimpan(kode) {
  try {
    var i = el('isi'); if (!i || !kode || i.dataset.akar !== '1') { return; }
    var st = {f: {}, d: []}, urut = {};
    Array.prototype.forEach.call(i.querySelectorAll('input,textarea'), function (n) {
      if (msLewat(n)) { return; }
      var k = msKunci(n, urut); if (!k) { return; }
      var tp = String(n.type || '').toLowerCase();
      if (tp === 'checkbox' || tp === 'radio') { if (n.checked !== n.defaultChecked) { st.f[k] = {c: n.checked}; } }
      else if (n.value !== n.defaultValue) { st.f[k] = {v: n.value}; }
    });
    st.d = Array.prototype.map.call(i.querySelectorAll('details'), function (d) { return d.open; });
    MENU_ST[kode] = st;
  } catch (e) {}
}
function msHenti() { if (MS_OBS) { try { MS_OBS.disconnect(); } catch (e) {} MS_OBS = null; } clearTimeout(MS_TM); }
document.addEventListener('input', function (e) { if (MS_OBS && e.isTrusted) { msHenti(); } }, true);   // pengguna mulai mengetik: berhenti memulihkan agar ketikan baru tidak tertimpa
function msPulih(kode) {
  msHenti();
  try { msPulihPanel(kode); } catch (e) {}
  var st = MENU_ST[kode]; if (!st || !el('isi')) { return; }
  var mulai = Date.now(), detail = false;
  var pasang = function () {
    if (HAL !== kode) { msHenti(); return; }
    var i = el('isi'); if (!i) { return; }
    var urut = {};
    Array.prototype.forEach.call(i.querySelectorAll('input,textarea'), function (n) {
      if (msLewat(n)) { return; }
      var k = msKunci(n, urut), v = k && st.f[k]; if (!v || n.dataset.msP === '1') { return; }
      n.dataset.msP = '1';
      if (v.c !== undefined) { if (n.checked !== v.c) { n.checked = v.c; n.dispatchEvent(new Event('change', {bubbles: true})); } }
      else if (n.value !== v.v) { n.value = v.v; n.dispatchEvent(new Event('input', {bubbles: true})); }
    });
    if (!detail && st.d.length) { var ds = i.querySelectorAll('details'); if (ds.length === st.d.length) { Array.prototype.forEach.call(ds, function (d, ix) { d.open = st.d[ix]; }); detail = true; } }
  };
  try { pasang(); } catch (e) {}
  try {
    MS_OBS = new MutationObserver(function () { if (Date.now() - mulai > 5000) { msHenti(); return; } clearTimeout(MS_TM); MS_TM = setTimeout(function () { try { pasang(); } catch (e) {} }, 50); });
    MS_OBS.observe(el('isi'), {childList: true, subtree: true});
    setTimeout(msHenti, 5200);
  } catch (e) {}
}
/* form RKH yang sedang terbuka: panel dilepas dari layar (isian utuh di dalamnya), keadaan tanggal dikembalikan seperti saat panel ditutup, lalu dipasang kembali saat menu RKH dibuka lagi */
function msParkirPanel(kode) {
  var p = el('rkPanel');
  try {
    if (!p || p._kl || (!RK.form && !RK.banyak) || !p.parentNode) { rkPanelTutup(true); return; }
    var B = RK.banyak, sim = {node: p, form: RK.form, tgl: RK.tgl, d: RK.d, balik: RK.balik, banyak: B, dSaatIni: RK.d};   // Index 613: form "Ubah RKH" ikut disimpan (perubahan yang belum disimpan, daftar, dan form satu rencana)
    document.removeEventListener('keydown', rkPanelEsc); document.removeEventListener('click', rkKlikLuar); window.removeEventListener('resize', rkPos); document.removeEventListener('keydown', rkJamEsc);
    document.body.classList.remove('rp-buka');
    p.parentNode.removeChild(p);
    RK.form = null; if (B) { RK.d = B.asli; RK.banyak = null; }
    if (RK.balik) { RK.tgl = RK.balik.tgl; RK.d = RK.cache[RK.tgl] || RK.balik.d; RK.balik = null; }
    MS_PANEL[kode] = sim;
  } catch (e) { try { rkPanelTutup(true); } catch (e2) {} }
}
function msPulihPanel(kode) {
  var sim = MS_PANEL[kode]; if (!sim) { return; }
  delete MS_PANEL[kode];
  if (HAL !== kode || el('rkPanel') || RK.form) { return; }
  if (sim.banyak) {   // Index 613: kembali ke keadaan terakhir form Ubah beberapa; dibuang hanya bila status Submit RKH berubah / sudah final / hak berubah
    var dn = RK.cache[sim.tgl];
    if (dn && (!!dn.submit !== !!sim.banyak.asli.submit || dn.final || !(dn.hak && dn.hak.buat))) { toastKh('RKH berubah. Perubahan di "Ubah RKH" yang belum disimpan dibuang.'); return; }
    RK.banyak = sim.banyak; RK.tgl = sim.tgl; RK.d = sim.form ? sim.dSaatIni : sim.banyak.asli; RK.balik = sim.balik; RK.form = sim.form;
  } else { RK.tgl = sim.tgl; RK.d = RK.cache[sim.tgl] || sim.d; RK.balik = sim.balik; RK.form = sim.form; }
  document.body.appendChild(sim.node); document.body.classList.add('rp-buka'); rkPos();
  document.addEventListener('keydown', rkPanelEsc); document.addEventListener('click', rkKlikLuar); window.addEventListener('resize', rkPos);
  if (RK.balik && el('rkWadah')) { try { rkGambarAman(); } catch (e) {} }
}
function msBuangSemua() {   // logout / ganti mode: semua state menu dibuang
  try { Object.keys(MS_PANEL).forEach(function (k) { var sim = MS_PANEL[k]; if (sim && sim.balik) { RK.tgl = sim.balik.tgl; RK.d = RK.cache[RK.tgl] || sim.balik.d; RK.balik = null; } }); } catch (e) {}
  try { SM.mode = 'daftar'; SM.d = null; SM.tgl = ''; SM.kotor = false; LN_AKHIR = ''; RK.mode = 'daftar'; RK.kartu = null; RK.bulan = ''; RK.kartuBulan = {}; RK.bulanAda = null; RK.bulanIni = ''; RK.riwTgl = null; RK.riwMuat = false; } catch (e) {}
  MENU_ST = {}; MS_PANEL = {}; POS = {}; TINGGI = {}; YP = null; ypTahan(0); msHenti(); MS_LEWATI = true;   // buka() berikutnya (kembali ke Beranda) tidak boleh menyimpan state konteks lama
}
function buka(kode) {
  var sebelum = HAL, lew = MS_LEWATI; MS_LEWATI = false;
  if (window.WEB && WEB.ruteMenu) { WEB.ruteMenu(kode); }   // WEB: alamat /app/<menu>
  var lnLanjut = (kode === 'lainnya' && sebelum !== 'lainnya' && !DARI_BARIS && LN_AKHIR && !lew) ? LN_AKHIR : '';
  if (lnLanjut) { DARI_BARIS = true; ASAL = 'lainnya'; ASAL_Y = 0; LN_LANJUT = true; }
  if (kode === 'submission') { if (SM.langsung) { SM.mode = 'form'; } SM.langsung = false; }   // Index 553: berpindah menu lalu kembali = tampilan terakhir (form tetap form, daftar tetap daftar)
  if (sebelum && sebelum !== kode) { TINGGI[sebelum] = el('isi') ? el('isi').offsetHeight : 0; POS[sebelum] = window.scrollY || window.pageYOffset || 0; if (!lew) { msSimpan(sebelum); } }
  /* Index 517: tab awal Task dipilih otomatis hanya saat aplikasi dimuat (refresh), login ulang, atau ganti mode; berpindah menu tidak memilih ulang */
  if (typeof rkPanelTutup === 'function' && el('rkPanel')) { if (sebelum && sebelum !== kode && !lew) { msParkirPanel(sebelum); } else { rkPanelTutup(true); } }   // Index 521: form RKH yang terbuka disimpan, bukan dibuang
  var dr = DARI_BARIS; DARI_BARIS = false; if (!dr) { ASAL = ''; }
  HAL = kode; DI_NOTIF = false; if (WS_ANAK.indexOf(kode) >= 0) { if (wsGrup(kode) === 'pt') { WS.ptBuka = wsDesktop(); if (MODE !== 'ADMINISTRATOR') { WS.ptTerakhir = kode; } } else { WS.buka = wsDesktop(); if (MODE !== 'ADMINISTRATOR') { WS.terakhir = kode; } } } else if (!wsDesktop()) { WS.buka = false; WS.ptBuka = false; }
  gambarMenu();
  el('isi').dataset.akar = dr ? '' : '1';
  kepala(judulHal(kode));
  var f = petaHalaman(kode);
  if (sebelum && sebelum !== kode) { entriMulai(); }   // Index 700: pindah menu = halaman kosong lalu animasi kemunculan mengisinya (sekali)
  var tuju = sebelum !== kode && POS[kode] > 4 ? POS[kode] : 0;
  ypTahan(tuju ? TINGGI[kode] : 0);   // Web 1284: ruang setinggi halaman terakhir disediakan selagi isinya dimuat
  if (f) { f(); }
  if (lnLanjut) { LN_LANJUT = false; try { new Function(lnLanjut)(); } catch (e) { LN_AKHIR = ''; } }   // kembali ke sub-layar Lainnya yang terakhir dibuka
  window.scrollTo(0, 0);
  if (sebelum !== kode) { msPulih(kode); }   // Index 521: isian, details, dan form terbuka dipulihkan
  if (tuju) { window.scrollTo(0, tuju); ypPulihMulai(tuju); }   // Web 1284: langsung berada di posisi terakhir sebelum layar digambar (tidak tampak bergulir)   // Index 521: posisi gulir terakhir dipulihkan untuk semua menu   // Index 516: kembali ke detail/daftar yang tadi dibuka di posisi gulir yang sama
}


/* T1.62: tata letak 2 kolom otomatis untuk halaman menu utama (desktop); kartu lebar/formulir/tabel tetap satu baris penuh */
function tataKolom(c) {
  if (!c) return;
  var ok = c.id === 'isi' ? (c.dataset.akar === '1' && ['beranda', 'sistem', 'profil'].indexOf(HAL) >= 0) : (c.id === 'konf' && ['parameter', 'teks'].indexOf(KONF.tab) >= 0);
  c.classList.toggle('kol', ok);
  var semua = [];
  Array.prototype.forEach.call(c.children, function (x) {
    x.classList.remove('kk', 'lebar');
    if (x.classList.contains('grid2')) { x.classList.remove('lepas'); }
    if (ok && x.classList.contains('grid2') && x.children.length < 4 && !x.querySelector('.stat')) { x.classList.add('lepas'); Array.prototype.forEach.call(x.children, function (y) { y.classList.remove('kk', 'lebar'); semua.push(y); }); }
    else { semua.push(x); }
  });
  if (!ok) { return; }
  var run = [];
  function tutup() { if (run.length % 2 === 1) { run[run.length - 1].classList.add('lebar'); } run = []; }
  semua.forEach(function (x) {
    var sel = x.classList.contains('kartu') || x.classList.contains('mc') || x.tagName === 'DETAILS';
    var lebar = !sel || x.classList.contains('sk-lebar') || x.classList.contains('galat') || x.querySelector('table,.gulir,textarea,input:not([type=checkbox]):not([type=file]),select') || (x.querySelector && x.querySelector('input[type=file]'));
    if (!lebar) { x.classList.add('kk'); run.push(x); } else { tutup(); }
  });
  tutup();
}
(function () {
  var jadwal = 0;
  function jalan() { jadwal = 0; tataKolom(el('isi')); tataKolom(el('konf')); munculKartu(); }
  var KURANG = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  function munculKartu() {   // T1.63b: kartu baru muncul berurutan (naik + memudar); render ulang diam-diam dari sinkron tidak diulang animasinya
    var daftar = [], i = el('isi'); if (!i) { return; }
    [i, el('konf')].forEach(function (c) {
      if (!c) { return; }
      Array.prototype.forEach.call(c.children, function (x) {
        if (x.classList.contains('kel-grid') || x.classList.contains('grid2')) { Array.prototype.forEach.call(x.children, function (y) { daftar.push(y); }); } else { daftar.push(x); }
      });
    });
    var sk0 = !!i.querySelector('.sk'), hj = el('hJudul'), mL = /Langkah \d+ dari \d+/.exec((i.textContent || '').substring(0, 600)),
      sig = (hj ? hj.textContent : '') + '|' + (mL ? mL[0] : ''), sama = !sk0 && !LAYAR_SK && sig === LAYAR_SIG && sig !== '|'; LAYAR_SIG = sig; LAYAR_SK = sk0;   // T1.81: render ulang layar yang sama (mis. pilihan mengubah form) tidak mengulang animasi seluruh kartu
    var n = 0, diam = true;   // Index 700: animasi masuk kini dipicu SATU KALI saat pindah menu (entriMulai/entriBuka), bukan oleh pengamat perubahan (yang membuat isi tampil dulu lalu dianimasikan ulang)
    daftar.forEach(function (x) {
      if (x._m) { return; }
      if (!diam && !x.children.length && !(x.textContent || '').trim()) { return; }   // Index 699: wadah kosong menunggu isinya (kerangka/data) baru dianimasikan; tidak ada frame kosong yang diberi jeda
      x._m = 1;
      if (diam || x.classList.contains('tab-lengket') || x.classList.contains('tim-atas') || x.classList.contains('sk') || x.classList.contains('sr-only') || x.id === 'konf' || x.id === 'konfPita') { return; }
      x.style.setProperty('--mi', Math.min(n++, 5)); x.classList.add('ber-masuk');
      x.addEventListener('animationend', function f(e) { if (e.animationName === 'berMasuk') { x.classList.remove('ber-masuk'); x.removeEventListener('animationend', f); } });
    });
  }
  function pantau() { var i = el('isi'); if (!i || !window.MutationObserver) { return; } new MutationObserver(function () { if (!jadwal) { jadwal = requestAnimationFrame(jalan); } }).observe(i, {childList: true, subtree: true}); }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', pantau); } else { pantau(); }
})();

var LAYAR_SIG = '', LAYAR_SK = false, TANPA_ANIM = 0;
/* Index 700: animasi buka menu. Saat pindah menu, isi halaman DITAHAN tak terlihat (kelas entri-tahan) selama render awal, lalu dibuka sekali dengan animasi kemunculan. Render ulang sesudahnya (data segar, Sync) tidak dianimasikan, jadi tidak ada kesan menggambar ulang. */
var ENTRI_N = 0;
function entriMulai() {
  var i = el('isi'); if (!i) { return; }
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }
  var id = ++ENTRI_N; i.classList.add('entri-tahan');
  TB_PREV = {};   // Index 702: baris tab halaman yang baru dibuka dianggap baru: tidak ada animasi perpindahan tab palsu (panel memudar lagi) sesudah halaman tergambar
  requestAnimationFrame(function () { requestAnimationFrame(function () { entriBuka(id); }); });
  setTimeout(function () { entriBuka(id); }, 320);   // pengaman bila rAF ditunda (tab latar)
}
function entriBuka(id) {
  var i = el('isi'); if (!i || id !== ENTRI_N || !i.classList.contains('entri-tahan')) { return; }
  var daftar = [], n = 0;
  Array.prototype.forEach.call(i.children, function (x) {
    if (x.classList.contains('kel-grid') || x.classList.contains('grid2')) { Array.prototype.forEach.call(x.children, function (y) { daftar.push(y); }); } else { daftar.push(x); }
  });
  daftar.forEach(function (x) {
    if (x.classList.contains('sr-only')) { return; }
    x.style.setProperty('--mi', Math.min(n++, 5)); x.classList.add('ber-masuk');
    x.addEventListener('animationend', function f(e) { if (e.animationName === 'berMasuk') { x.classList.remove('ber-masuk'); x.removeEventListener('animationend', f); } });
  });
  i.classList.remove('entri-tahan');
}
function tanpaAnim(ms) { TANPA_ANIM = Date.now() + (ms || 500); }
var MN = {sig: '', raf: 0, r: null};
function mnPos(b) { return {x: b.offsetLeft, y: b.offsetTop, w: b.offsetWidth, h: b.offsetHeight}; }
function mnTata(r) { var n = el('mnInd'); if (!n || !r) return; n.style.transform = 'translate(' + r.x + 'px,' + r.y + 'px)'; n.style.width = r.w + 'px'; n.style.height = r.h + 'px'; MN.r = r; if (window.kacaLubang) { window.kacaLubang(r); } }
function mnBez(x1, y1, x2, y2) {   // kurva cubic-bezier yang sama dengan transisi tombol menu (.4,0,.2,1)
  function k(a, b, t) { return 3 * a * t * (1 - t) * (1 - t) + 3 * b * t * t * (1 - t) + t * t * t; }
  return function (x) {
    if (x <= 0) { return 0; } if (x >= 1) { return 1; }
    var lo = 0, hi = 1, t = x; for (var i = 0; i < 24; i++) { t = (lo + hi) / 2; if (k(x1, x2, t) < x) { lo = t; } else { hi = t; } }
    return k(y1, y2, t);
  };
}
var MN_EASE = mnBez(.4, 0, .2, 1);
function mnAkhir(m, b) {   // geometri akhir tombol terpilih (setelah semua transisi lebar selesai), diukur pada salinan tanpa transisi
  var idx = Array.prototype.indexOf.call(m.children, b); if (idx < 0) { return null; }
  var c = m.cloneNode(true); c.removeAttribute('id'); c.id = 'menu'; c.setAttribute('aria-hidden', 'true');
  c.style.cssText = 'visibility:hidden;pointer-events:none;transition:none;animation:none';
  Array.prototype.forEach.call(c.querySelectorAll('*'), function (x) { x.style.transition = 'none'; x.removeAttribute('id'); });
  m.parentNode.insertBefore(c, m.nextSibling); var z = null;
  try { z = mnPos(c.children[idx]); } catch (e) {} c.parentNode.removeChild(c); return z;
}
function mnPindah(animasi) {   // penanda hijau meluncur ke menu terpilih: dari bentuk lama ke bentuk akhir dengan kurva dan durasi yang sama dengan lebar tombol, sehingga tidak tarik-ulur / memantul
  var m = el('menu'), b = m && m.querySelector('button.on'), n = el('mnInd'); if (!b || !n || !m.offsetWidth) return;
  cancelAnimationFrame(MN.raf);
  var kurang = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!animasi || kurang || !MN.r) { mnTata(mnPos(b)); return; }
  var a = MN.r, z = mnAkhir(m, b) || mnPos(b), t0 = performance.now(), D = 400;
  n.classList.add('jalan');
  (function langkah(t) {
    var k = Math.min(1, (t - t0) / D), p = MN_EASE(k);
    mnTata({x: a.x + (z.x - a.x) * p, y: a.y + (z.y - a.y) * p, w: a.w + (z.w - a.w) * p, h: a.h + (z.h - a.h) * p});
    if (k < 1) { MN.raf = requestAnimationFrame(langkah); } else { mnTata(mnPos(b)); n.classList.remove('jalan'); }
  })(t0);
}
/* Index 701: penanda submenu terpilih (satu per grup) meluncur dengan kurva dan durasi sama dengan penanda menu utama */
function mnSubPindah(animasi) {   // Index 703: memakai transisi CSS (bukan putaran rAF) agar tidak bisa macet bila dipanggil ulang saat halaman dimuat
  var kurang = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  Array.prototype.forEach.call(document.querySelectorAll('#menu .mn-sub'), function (g) {
    var n = g.querySelector('.mn-ind-sub'), b = g.querySelector('button.sb.cur'); if (!n) { return; }
    if (!b || !g.offsetWidth) { n.style.opacity = '0'; n._r = null; return; }
    var z = {x: b.offsetLeft, y: b.offsetTop, w: b.offsetWidth, h: b.offsetHeight};
    var langsung = !animasi || kurang || !n._r;   // pertama kali muncul di grup ini: langsung di tempat, tanpa meluncur
    n.style.transition = langsung ? 'none' : '';
    n.style.opacity = '1';
    n.style.transform = 'translate(' + z.x + 'px,' + z.y + 'px)'; n.style.width = z.w + 'px'; n.style.height = z.h + 'px'; n._r = z;
    if (langsung) { void n.offsetWidth; n.style.transition = ''; }
  });
}

IK.logakt = '<path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="4.8" cy="6.5" r="1.1"/><circle cx="4.8" cy="12" r="1.1"/><circle cx="4.8" cy="17.5" r="1.1"/>';   // Web 1047: ikon menu Log Aktivitas (daftar kegiatan)
