/* TEMPS-Web | js/app/19-ikon-dan-keluar.js | dipecah dari Index.html v860 (baris 10473-10652) | Web 861 | 7 Des 2026 */
/* ---------- T1.81: ikon pada tombol, badge pending, animasi blok ---------- */
var BI_SVG = {
  kirim: '<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/>', keluar: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  masuk: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="m10 17 5-5-5-5"/><path d="M15 12H3"/>', check: '<path d="M20 6 9 17l-5-5"/>', x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  ban: '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>', save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8"/><path d="M7 3v5h8"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>', kiri: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  kanan: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>', plus: '<path d="M5 12h14"/><path d="M12 5v14"/>', edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  unduh: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>', play: '<path d="m6 3 14 9-14 9z"/>',
  segar: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  daftar: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6"/><path d="M22 11h-6"/>', mata: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  cari: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>', pasir: '<path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.17a2 2 0 0 0-.59-1.42L12 12l-4.41 4.41A2 2 0 0 0 7 17.83V22"/><path d="M7 2v4.17a2 2 0 0 0 .59 1.42L12 12l4.41-4.41A2 2 0 0 0 17 6.17V2"/>'
};
var BI_PETA = [
  [/^(kirim|submit|send)\b/i, 'kirim'], [/^(keluar|logout|sign out)\b/i, 'keluar'], [/^(masuk|buka temps|login|open temps)\b/i, 'masuk'],
  [/^(setujui|setuju|approve|terima|accept|terapkan|selesai|ok)\b/i, 'check'], [/^ya[,\s]/i, 'check'], [/^(tolak|reject|decline|tidak|tutup|close)\b/i, 'x'],
  [/^(batalkan|cancel)\b/i, 'ban'], [/^batal\b/i, 'x'], [/^(simpan|save)\b/i, 'save'], [/^(hapus|delete|remove)\b/i, 'trash'],
  [/^(‹\s*)?(kembali|back|ganti jenis)\b/i, 'kiri'], [/^(lanjut|berikutnya|next|selanjutnya)\b/i, 'kanan'], [/^(tambah|buat|add|create|tautkan)\b/i, 'plus'],
  [/^(ubah|edit|ganti)\b/i, 'edit'], [/^(unduh|download)\b/i, 'unduh'], [/^(jalankan|backup|mulai|run)\b/i, 'play'], [/^(perbarui|segarkan|coba lagi|muat ulang|refresh)\b/i, 'segar'],
  [/^(daftar|register)\b/i, 'daftar'], [/^(lihat|view)\b/i, 'mata'], [/^(cari|search)\b/i, 'cari']
];
function biCari(teks) { var s = String(teks || '').replace(/\s+/g, ' ').trim(); if (!s || s.length > 34) { return ''; } for (var i = 0; i < BI_PETA.length; i++) { if (BI_PETA[i][0].test(s)) { return BI_PETA[i][1]; } } return ''; }
function biHiasi(b) {
  if (!b || b.nodeType !== 1 || b.tagName !== 'BUTTON' || b.querySelector(':scope > svg.bi') || b.querySelector('svg,img')) { return; }
  if (b.closest('#menu,header,.hnav,.sp-nav,.tc-d,.cdn,.ikon-btn,.lonceng,.cr-aksi .x')) { return; }
  var k = biCari(b.textContent); if (!k) { return; }
  var teks = b.firstChild && b.firstChild.nodeType === 3 ? b.firstChild : null;
  if (teks && /^\s*‹\s*/.test(teks.nodeValue)) { teks.nodeValue = teks.nodeValue.replace(/^\s*‹\s*/, ''); }
  b.insertAdjacentHTML('afterbegin', '<svg class="bi" viewBox="0 0 24 24" aria-hidden="true">' + BI_SVG[k] + '</svg>'); b.classList.add('bi-ada');
}
function biPindai(akar) { if (!akar || akar.nodeType !== 1) { return; } if (akar.tagName === 'BUTTON') { biHiasi(akar); } Array.prototype.forEach.call(akar.querySelectorAll('button'), biHiasi); }
(function () {
  function semua() { biPindai(document.body); }
  if (!window.MutationObserver) { return; }
  var tunda = 0, antre = [];
  new MutationObserver(function (ms) {
    ms.forEach(function (m) { if (m.target && m.target.nodeType === 1) { antre.push(m.target); } Array.prototype.forEach.call(m.addedNodes || [], function (n) { if (n.nodeType === 1) { antre.push(n); } }); });
    if (!tunda) { tunda = requestAnimationFrame(function () { tunda = 0; var a = antre; antre = []; a.forEach(function (n) { if (n.closest && n.closest('button') && n.tagName !== 'BUTTON') { biHiasi(n.closest('button')); } biPindai(n); }); }); }
  }).observe(document.body, {childList: true, subtree: true});
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', semua); } else { semua(); }
})();

// Badge jumlah yang perlu ditindaklanjuti (Administrator): Persetujuan registrasi, Pengajuan perubahan data, Siklus akun (aktivasi ulang), operasi ditahan
var PEND = {registrasi: 0, perubahan: 0, aktivasi: 0, ditahan: 0, total: 0}, PEND_T = 0, PEND_TM = 0;
/* T4.10: badge 'menunggu tindakan' (mode Staff; Administrator punya badge sendiri) dihitung dari antrean asli di server (tindakan_hitung): angka hilang hanya setelah item benar-benar diputuskan. Disegarkan tiap 15 dtk (paling cepat) dan setelah penulisan apa pun. */
var TND = {}, TND_P = {}, TND_X = {}, TND_T = 0, TND_ANAK = {workspace: ['rkh', 'submission', 'kehadiran', 'jadwal', 'tim'], pt: ['project', 'task'], semua: ['approval']};
function admApp() { return MODE === 'ADMINISTRATOR'; }
function tndNilai(k) {   /* Index 661 (CH-166): angka persetujuan hanya di menu Approval; menu Submission Staff tidak lagi menghitung Submission yang menunggu keputusan (cukup baris bergaris merah) */
  if (k === 'submission') { return Math.max(0, (TND.submission || 0) - ((TND_X && TND_X.sub_dobel) || 0)); }
  if (k === 'approval' && admApp()) { return (PEND.registrasi || 0) + (PEND.perubahan || 0) + (PEND.aktivasi || 0) + (PEND.ditahan || 0) + (PEND.pendamping || 0); }   // Index 666 (CH-166 tahap 3): Administrator
  if (k === 'approval') { return (TND.approval || 0) + (khStaff() ? (TND.project || 0) : 0); }   /* Index 665 (CH-166 tahap 2): antrean persetujuan Project dihitung di menu Approval */
  if (k === 'pt' && khStaff()) { return tndNilai('task'); }   // Staff: Project & Task hanya bernomor untuk Task; Project cukup penanda merah
  var a = TND_ANAK[k]; if (!a) { return TND[k] || 0; } var n = 0; a.forEach(function (x) { n += tndNilai(x); }); return Math.max(0, n);
}
function pendNilai(k) { if (k.indexOf('t_') === 0) { return tndNilai(k.slice(2)); } return k === 'lainnya' ? PEND.registrasi + PEND.perubahan + PEND.aktivasi : (k === 'sistem' ? PEND.ditahan : (PEND[k] || 0)); }
function bdgAdm(k) { return admApp() && ['lainnya', 'sistem', 'registrasi', 'perubahan', 'aktivasi', 'ditahan'].indexOf(k) >= 0; }   // Index 666: menu Administrator lama cukup penanda merah; angka ada di menu Approval
function bdgTitik(k) { return khStaff() && (k === 't_project' || (k === 't_pt' && tndNilai('pt') === 0)) && (TND.project || 0) > 0; }   // Index 665: penanda merah tanpa angka (persetujuan Project ada di menu Approval)
function bdg(k) { var n = pendNilai(k); if (bdgAdm(k)) { return '<span class="bdg bdg-t" data-bd="' + k + '"' + (n > 0 ? '' : ' hidden') + ' aria-label="perlu ditindaklanjuti"></span>'; } var t = bdgTitik(k) || (k === 't_project' && khStaff()); if (t) { return '<span class="bdg bdg-t" data-bd="' + k + '"' + (bdgTitik(k) ? '' : ' hidden') + ' aria-label="perlu ditindaklanjuti"></span>'; } return '<span class="bdg" data-bd="' + k + '"' + (n > 0 ? '' : ' hidden') + ' aria-label="' + n + ' perlu ditindaklanjuti">' + (n > 99 ? '99+' : n) + '</span>'; }
function terapPending() {
  Array.prototype.forEach.call(document.querySelectorAll('[data-bd]'), function (b) {
    var kb = b.getAttribute('data-bd'), n = pendNilai(kb);
    if (bdgAdm(kb)) { b.classList.add('bdg-t'); b.textContent = ''; b.hidden = !(n > 0); return; }
    var tt0 = khStaff() && (kb === 't_project' || kb === 't_pt');
    if (tt0) { var vis = bdgTitik(kb) || (kb === 't_pt' && n > 0); b.classList.toggle('bdg-t', bdgTitik(kb)); b.textContent = bdgTitik(kb) ? '' : String(n > 99 ? '99+' : n); b.hidden = !vis; return; }
    b.textContent = n > 99 ? '99+' : String(n); b.hidden = !(n > 0);
  });
  if (typeof pjTandaTindakan === 'function') { pjTandaTindakan(); }
  if (typeof apSegarAngka === 'function' && el('apRingkas')) { apSegarAngka(); }
  if (typeof rkTandai === 'function') { rkTandai(); }
  if (typeof rbTandai === 'function') { rbTandai(); }
}
/* tanda 'Perlu tindakan' pada kartu Project (daftar) dan kepala detail Project, dari antrean asli di server (TND_P) */
function pjTandaTindakan() {
  Array.prototype.forEach.call(document.querySelectorAll('[data-pjt]'), function (c) {
    var n = (TND_P || {})[c.getAttribute('data-pjt')] || 0, t = c.querySelector('.pj-tn');
    c.classList.toggle('pj-perlu', n > 0);
    if (n > 0 && !t) { t = document.createElement('span'); t.className = 'pn-chip pj-tn'; var tuju = c.querySelector('.pj-ha, .pn-st'); if (tuju) { tuju.insertBefore(t, tuju.classList.contains('pn-st') ? tuju.lastElementChild : tuju.firstChild); }   /* di kiri pil status: daftar = sebelum chip status (elemen terakhir), detail = awal kelompok status */ }
    if (t) { if (n > 0) { t.textContent = tt('Perlu tindakan') + ' · ' + n; } else { t.remove(); } }
  });
}
var TND_SIAP = false, PEND_SIAP = false;   // Index 511: sudah pernah dibaca dari server pada sesi ini (sebelum itu angka badge boleh diisi dari cache)
function tndDariCache() {
  if (!SAYA || !TOKEN || SAYA.status === 'INACTIVE') { return; }
  if (MODE === 'ADMINISTRATOR') { if (PEND_SIAP) { return; } var p = CA[caKunci('pending_hitung', {})]; if (p && p.r && p.r.kode_hasil === 'OK' && p.r.data) { PEND = p.r.data; terapPending(); } return; }
  if (TND_SIAP) { return; }
  var e = CA[caKunci('tindakan_hitung', {})]; if (e && e.r && e.r.kode_hasil === 'OK' && e.r.data) { TND = e.r.data.menu || {}; TND_P = e.r.data.project || {}; TND_X = e.r.data.ekstra || {}; terapPending(); }
}
async function segarTindakan(paksa) {
  if (!SAYA || !TOKEN || MODE === 'ADMINISTRATOR' || SAYA.status === 'INACTIVE') { TND = {}; TND_P = {}; TND_X = {}; TND_SIAP = false; terapPending(); return; }
  tndDariCache();
  if (document.hidden || (!paksa && Date.now() - TND_T < 15000)) { return; }
  TND_T = Date.now();
  var r = await ambil('tindakan_hitung', {}, {senyap: true});
  if (r && r.kode_hasil === 'OK' && r.data) { TND_SIAP = true; TND = r.data.menu || {}; TND_P = r.data.project || {}; TND_X = r.data.ekstra || {}; terapPending(); }
}
async function segarPending() {
  if (SAYA && TOKEN && MODE !== 'ADMINISTRATOR') { PEND = {registrasi: 0, perubahan: 0, aktivasi: 0, ditahan: 0, total: 0}; PEND_SIAP = false; segarTindakan(); return; }
  if (!SAYA || !TOKEN || MODE !== 'ADMINISTRATOR') { PEND = {registrasi: 0, perubahan: 0, aktivasi: 0, ditahan: 0, total: 0}; TND = {}; terapPending(); return; }
  tndDariCache();
  if (document.hidden || Date.now() - PEND_T < 15000) { return; }
  PEND_T = Date.now();
  var r = await ambil('pending_hitung', {}, {senyap: true});
  if (r && r.kode_hasil === 'OK' && r.data) { PEND_SIAP = true; PEND = r.data; terapPending(); }
}

// Blok tambahan pada form yang muncul/hilang karena pilihan: hanya blok itu yang dianimasikan
function bukaBlok(b, tampil) {
  if (!b || !!b.hidden === !tampil) { return; }
  var kurang = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches, e = 'cubic-bezier(.22,1,.36,1)';
  if (b._an) { try { b._an.cancel(); } catch (x) {} b._an = null; b.style.overflow = ''; }
  if (tampil) {
    b.hidden = false; if (kurang) { return; }
    var h = b.offsetHeight; b.style.overflow = 'hidden';
    b._an = b.animate([{height: '0px', opacity: 0, transform: 'translateY(-6px)'}, {height: h + 'px', opacity: 1, transform: 'none'}], {duration: 280, easing: e});
    b._an.onfinish = b._an.oncancel = function () { b.style.overflow = ''; b._an = null; };
  } else {
    if (kurang) { b.hidden = true; return; }
    var h2 = b.offsetHeight; b.style.overflow = 'hidden';
    b._an = b.animate([{height: h2 + 'px', opacity: 1}, {height: '0px', opacity: 0, transform: 'translateY(-6px)'}], {duration: 200, easing: 'ease'});
    b._an.onfinish = function () { b.hidden = true; b.style.overflow = ''; b._an = null; };
    b._an.oncancel = function () { b.style.overflow = ''; };
  }
}

function kartuKel(ik, judul, baris) {
  return '<div class="kartu kel"><div class="kel-h"><span class="kel-i">' + ikon(ik) + '</span><h3>' + esc(judul) + '</h3></div>' + baris + '</div>';
}
function tampilLainnya() {
  if (!LN_LANJUT) { LN_AKHIR = ''; } LN_FN = [];
  var adm = MODE === 'ADMINISTRATOR', h = kepala('Lainnya') + '<div class="kel-grid">', m = barisMenu;
  if (adm) {
    h += kartuKel('g_akun', 'Akun dan registrasi', m('Persetujuan registrasi', 'tampilPersetujuan()', 'registrasi') + m('Akun Staff dan Head', 'tampilAkunStaff()') + m('Siklus akun', 'tampilSiklus()', 'aktivasi') + m('Pengajuan perubahan data', 'tampilPengajuan()', 'perubahan') + m('Tautkan email', 'tampilTautan()') + m('Jenjang Student', 'tampilJenjang()'));
    h += kartuKel('g_struktur', 'Struktur dan penempatan', m('Pindah anggota', 'tampilPindah()') + m('Pendamping Student', 'tampilPendamping()') + m('Mutasi Staff', 'tampilMutasi()') + m('Promosi / Demosi', 'tampilTipe()') + m('Ganti Jabatan Formal', 'tampilGantiJabatan()') + m('Arsip peran', 'tampilArsipPeran()') + m('Gabung / Pisah Department', 'tampilGabPisah()') + m('Ganti Group Department', 'tampilGG()') + m('Struktur Tim', "buka('tim')") + m('Katalog Technical Activity', 'tampilKatalogAdmin()') + m('Jadwal mingguan tim', 'tampilJadwalAdmin()') + m('Titik lokasi kerja', 'tampilTitikAdmin()'));
    h += kartuKel('g_sistem', 'Sistem', m('Penjadwal', 'tampilJadwal()') + m('Email', 'tampilEmail()'));
    h += kartuKel('g_sistem', 'Workspace tim (hanya lihat)', m('RKH', "buka('rkh')") + m('Submission', "buka('submission')") + m('Kehadiran', "buka('kehadiran')") + m('Jadwal Danton & Admin', "buka('jadwal')"));
  }
  h += kartuKel('g_saya', 'Akun saya', m('Profil saya', "buka('profil')") + m('Data akun saya', 'tampilAkun()') + (SAYA && SAYA.status === 'INACTIVE' ? '' : m('Email login tambahan', 'etBuka()')) + m('Ganti email login', 'geBuka()'));
  var lepas = '';
  if (MODE_SISTEM === 'UJI') { lepas += m('Uji (khusus MODE UJI)', 'tampilUji()'); }
  h += '<div class="kartu kel">' + lepas + m('Kebijakan Privasi', 'tampilPrivasi()') + m('Keluar', 'keluar()') + '</div></div>';
  el('isi').innerHTML = h;
  el('isi').dataset.akar = '1'; PEND_T = 0; segarPending();
}

/* Index 790 (pemilik 3 Des 2026): menu Konfigurasi untuk Staff, memuat kartu yang sebelumnya di Profil dan Kehadiran */
function tampilKonfigurasiStaff() {
  KAT.pemilik = ''; KAT.d = null; KAT.usul = null;
  el('isi').innerHTML = kepala('Konfigurasi') + '<div class="kel-grid">' +
    '<div id="katWadah"></div><div id="lokWadah"></div><div id="rkgWadah"></div><div id="pgKfg"></div><div id="ttdWadah"></div>' +
    '<div class="kartu kel"><div class="kel-h"><span class="kel-i">' + ikon('konfigurasi') + '</span><h3>Titik lokasi kerja</h3></div><div id="khTitik"></div></div>' +
    '<div class="kartu kel"><div class="kel-h"><span class="kel-i">' + ikon('konfigurasi') + '</span><h3>Kategori dan pendamping</h3></div>' +
    '<div class="baris" role="button" tabindex="0" onclick="pjMstBuka()"><div class="grow"><b>Kelola kategori Project</b></div></div>' +
    '<div class="baris" role="button" tabindex="0" onclick="buka(\'tim\')"><div class="grow"><b>Pendamping Student</b><div class="m">Dikelola dari menu Tim Saya</div></div></div></div>' +
    '</div><div id="katRiwBawah"></div>';
  el('isi').dataset.akar = '1';
  katMuat(true); lokMuat(); rkgMuat(); khMuatTitik(); ttdMuat(); pgKfgMuat();
}

function tampilAkun() {
  el('isi').innerHTML = '<div class="kartu"><h3>Akun saya</h3><p>' + esc(SAYA.nama) + '<br>' + esc(SAYA.email) +
    '</p><p>Role: ' + esc((SAYA.roles || []).map(lblRole).join(', ')) + '</p><p class="m">Versi antarmuka ' + VERSI_ANTARMUKA + ' | sistem ' + esc(MODE_SISTEM) + '</p></div>';
}

var KEL_JALAN = false;
function keluar() {
  try { localStorage.removeItem('temps_sambutan_terakhir'); } catch (e) {}   // Web 907: keluar menghapus jeda layar sapaan   // T1.69: kebalikan transisi "Buka TEMPS": isi aplikasi memudar turun, lalu halaman sapaan/foto muncul kembali
  if (KEL_JALAN) { return; }
  var b = document.body, app = el('vApp') && !el('vApp').hidden;
  if (!app || mlKurang()) { keluarSungguh(); return; }
  KEL_JALAN = true; try { tutupNotif(); tutupProf(); tutupDlg(true); } catch (e) {}
  b.classList.add('app-keluar');
  setTimeout(function () {
    keluarSungguh(); b.classList.remove('app-keluar'); b.classList.add('lp-masuk'); KEL_JALAN = false;
    setTimeout(function () { b.classList.remove('lp-masuk'); }, 1000);
  }, 520);
}
function keluarSungguh() {
  simpanLokal('temps_sapa', '');
  try { if (el('rkPanel')) { rkPanelTutup(true); } msBuangSemua(); } catch (e) {}
  TND = {}; TND_T = 0; CA = {}; AR = {d: null, bulan: '', det: null, dok: null, sibuk: false, tab: 'perf', sem: null, semMuat: false, dt: null, dl: {}}; INA_PV = {}; INA_DOC = {}; try { SRT = {d: null, sibuk: '', pend: null}; SRD = {d: null, k: '', q: '', tampil: [], tahun: '', jenis: '', penerima: '', tim: '', peringkat: ''}; SRW = {d: null}; PK = {d: null, periode: '', tampilan: 'OVERALL', tim: null, group: ''}; SRS = {d: null}; PF = {d: null, ujung: 0}; PS = {wm: '', d: null, nama: {}}; ADK = {d: null, foto: '', hapus: false}; } catch (e) {} CA_ANTRE = []; try { LM = {d: null, tolak: false, sibuk: false, galat: '', ketukan: ''}; } catch (e) {} try { AP = {tab: 'SEMUA', h: {}}; RWY = {lama: null}; LOK = {d: null, i: -1}; KAT.usul = null; } catch (e) {} cpHapusSemua(); try { srdLembarTutup(); } catch (e) {} try { PV_CACHE = {}; PV_URUT = []; PV_PDF = {}; } catch (e) {} RB = {tab: 'HARI_INI', cache: {}}; try { TK = {saring: 'SEMUA', jenis: 'SEMUA', tab: 'TASK', tabAuto: true, lipat: {}, peran: 'SEMUA', cari: '', daftar: null, id: '', det: null, opsi: null, opsiMode: '', ketukan: '', masuk: '', pindah: false, prog: null}; } catch (e) {} try { PJ = {saring: 'SEMUA', milik: 'SAYA', repo: null, daftar: null, menunggu: null, id: '', det: null, ren: null, ketukan: '', opsi: null}; } catch (e) {} try { PN = {d: null, pilih: '', edit: {}, sim: {}, tmr: {}, jb: {}}; SN = {tab: 'nilai', p: null, k: null, siklus: '', ket: {}}; SKP = {d: null, jenis: 'MINGGU', periode: ''}; FNL = {d: null, bulan: '', ket: {}}; } catch (e) {} praBersih(); PRA.gen++; PRA.jalan = false; PRA.selesai = false; PRA.p = null; try { lvBersih(); } catch (e) {} SYNC.n = 0; sinkTampil(''); PRA_SIAP = false; el('hSyncW').hidden = true; el('hBel').hidden = true; el('hV').hidden = true; NOTIF_C = null; PROF_C = null; tutupNotif(); tutupProf(); el('hKartu').hidden = true; TOKEN = null; SAYA = null; MODE = ''; HAL = 'beranda'; el('isi').innerHTML = ''; el('menu').innerHTML = ''; el('hNama').textContent = ''; el('hJudul').hidden = true; el('hMode').hidden = true; if (window.WEB && WEB.setelahKeluar) { WEB.setelahKeluar(); } else { lihat('vKeluar'); }   /* WEB: sesi dihapus, kembali ke halaman masuk */
}

/* Web 901 (CH-203): pasang aplikasi (PWA). Menangkap tawaran pemasangan dari Chrome/Edge/Android,
   dan memberi petunjuk manual untuk iPhone/iPad (Safari tidak punya tombol pasang). */
var PA_TAWAR = null;
window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); PA_TAWAR = e; });
window.addEventListener('appinstalled', function () { PA_TAWAR = null; });
function pasangSudah() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true; }
function pasangKabar(teks) {
  var e = document.getElementById('paKabar');
  if (!e) { e = document.createElement('div'); e.id = 'paKabar'; e.setAttribute('role', 'status');
    e.style.cssText = 'position:fixed;left:50%;bottom:20px;transform:translateX(-50%);max-width:92vw;padding:12px 18px;border-radius:14px;background:#1d1d1f;color:#fff;font-size:14px;line-height:1.45;z-index:9999;box-shadow:0 8px 24px rgba(0,0,0,.25)';
    document.body.appendChild(e); }
  e.textContent = teks; e.hidden = false;
  clearTimeout(e._t); e._t = setTimeout(function () { e.hidden = true; }, 7000);
}
async function pasangAplikasi() {
  if (pasangSudah()) { pasangKabar('TEMPS sudah terpasang di perangkat ini.'); return; }
  if (PA_TAWAR) {
    try { PA_TAWAR.prompt(); var pilihan = await PA_TAWAR.userChoice; PA_TAWAR = null;
      if (pilihan && pilihan.outcome === 'accepted') { pasangKabar('TEMPS berhasil dipasang.'); }
    } catch (x) { pasangKabar('Pemasangan belum bisa dibuka. Coba lagi dari menu browser.'); }
    return;
  }
  if (/iphone|ipad|ipod/i.test(navigator.userAgent)) { pasangKabar("Di Safari, ketuk tombol Bagikan lalu pilih 'Tambah ke Layar Utama'."); return; }
  pasangKabar("Install belum bisa dibuka dari tab ini. Jika TEMPS sudah terpasang, buka dari ikon aplikasi di layar utama. Untuk memasang, pakai ikon Install di address bar.");
}

// Web 906: tombol Install disembunyikan saat TEMPS dibuka dari aplikasi yang sudah terpasang (mode standalone).
function pasangTombol_() {
  if (pasangSudah()) { return ''; }
  return '<button type="button" class="pa-tombol" onclick="pasangAplikasi()" style="display:flex;align-items:center;justify-content:center;gap:10px;width:100%;margin-bottom:14px"><img src="/img/ikon-192.png" alt="" width="24" height="24" style="border-radius:6px">Install aplikasi TEMPS</button>';
}
