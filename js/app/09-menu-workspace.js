/* TEMPS-Web | js/app/09-menu-workspace.js | dipecah dari Index.html v860 (baris 6639-7169) | Web 861 | 7 Des 2026 */
/* ---------- CH-093: menu Workspace (induk yang dapat dibuka, submenu di bawahnya) ---------- */
var WS = {buka: false, terakhir: '', ptBuka: false, ptTerakhir: ''}, PT_ANAK = ['project', 'task'], WS_ANAK = ['rkh', 'submission', 'kehadiran', 'project', 'task', 'jadwal', 'tim'];   // Index 661 (CH-166): Approval menjadi menu utama, bukan submenu Workspace
var WS_ID = {workspace: 'Workspace', pt: 'Project & Task', rkh: 'RKH', submission: 'Submission', kehadiran: 'Kehadiran', approval: 'Approval', project: 'Project', task: 'Task', jadwal: 'Jadwal Danton & Admin', tim: 'Tim Saya'};
var WS_EN = {workspace: 'Workspace', pt: 'Project & Task', rkh: 'Daily Plan (RKH)', submission: 'Submission', kehadiran: 'Attendance', approval: 'Approval', project: 'Project', task: 'Task', jadwal: 'Weekly Schedule', tim: 'My Team'};
var WS_JUDUL = {rkh: ['Rencana Kerja Harian', 'Daily Plan'], submission: ['Submission Harian', 'Daily Submission'], kehadiran: ['Kehadiran', 'Attendance'], approval: ['Approval', 'Approval'], project: ['Project', 'Project'], task: ['Task', 'Task'], jadwal: ['Jadwal Danton & Admin', 'Weekly Schedule'], tim: ['Tim Saya', 'My Team']};
function wsKhLog() { return !!SAYA && ((khWm() && !rkButuhTim()) ? 'WM' : ((khStaff() && !khWm()) ? 'STAFF' : '')); }   // Web 1047: Kehadiran berganti nama menjadi Log Aktivitas (WM) / Log Aktivitas Tim (Staff)
function wsKhNama() { var j = wsKhLog(); if (!j) { return null; } return j === 'WM' ? (BAHASA === 'en' ? 'Activity Log' : 'Log Aktivitas') : (BAHASA === 'en' ? 'Team Activity Log' : 'Log Aktivitas Tim'); }
function wsLabel(k) { if (k === 'kehadiran' && wsKhNama()) { return wsKhNama(); } return (BAHASA === 'en' ? WS_EN : WS_ID)[k] || k; }   // Web 1014: menu Kehadiran Working Member aktif bernama Log Activity
function wsJudul(k) { if (k === 'kehadiran' && wsKhNama()) { return wsKhNama(); } return (WS_JUDUL[k] || [k, k])[BAHASA === 'en' ? 1 : 0]; }
function wsGrup(k) { return PT_ANAK.indexOf(k) >= 0 ? 'pt' : 'workspace'; }
function wsDesktop() { return !!(window.matchMedia && window.matchMedia('(min-width:900px)').matches); }
function mnLabel(k) {   // CH-094: label menu utama yang bergantung pada bahasa dan peran
  var en = BAHASA === 'en';
  if (k === 'nilai') { return en ? 'Assessment' : 'Asesmen'; }
  if (k === 'performa') { return (khStaff() || rkButuhTim()) ? (en ? 'Team Performance' : 'Performance Tim') : 'Performance'; }
  return k;
}
function judulHal(k) {
  if (WS_ANAK.indexOf(k) >= 0 && !(k === 'tim' && MODE === 'ADMINISTRATOR')) { return wsJudul(k); }
  if (k === 'nilai' || k === 'performa') { return mnLabel(k); }
  return {beranda: 'Beranda', approval: 'Approval', tim: 'Tim', profil: 'Profil', sistem: 'Sistem', konfigurasi: 'Konfigurasi', audit: 'Audit', lainnya: 'Lainnya', laporan_magang: 'Laporan Magang', arsip_kerja: tt('Arsip Kerja'), sert_raport: tt('Sertifikat & Raport')}[k] || '';
}
function wsAnakAktif(g) {   // submenu menurut hak pengguna. Workspace: RKH, Submission, Kehadiran, Approval (Staff), Jadwal, Tim Saya. Project & Task: Project, Task
  var o = [];
  if (!SAYA) { return o; }
  if (g === 'pt') { o.push('project', 'task'); return o; }
  if (rkBolehLihat()) { o.push('rkh', 'submission'); }
  if (khWm() || khStaff() || rkButuhTim()) { o.push('kehadiran'); }
  if (khWm() || khStaff()) { o.push('jadwal'); }   // Web 1273: Administrator dan Head tidak lagi punya menu Jadwal Danton & Admin
  o.push('tim');
  return o;
}
function wsToggle(ev, g) {
  if (ev) { ev.stopPropagation(); }
  g = g || 'workspace'; var kb = g === 'pt' ? 'ptBuka' : 'buka', kt = g === 'pt' ? 'ptTerakhir' : 'terakhir', ks = 'sibuk' + g;
  if (!wsDesktop()) {   // layar sempit: langsung ke halaman terakhir dalam kelompok; submenu berupa tab/pil lengket di bawah header
    if (WS_ANAK.indexOf(HAL) >= 0 && wsGrup(HAL) === g) { menuKeAkar(HAL); return; }
    var a = wsAnakAktif(g); DARI_BARIS = false; buka(a.indexOf(WS[kt]) >= 0 ? WS[kt] : (a[0] || 'task')); return;
  }
  if (WS[ks]) { return; }
  if (WS_ANAK.indexOf(HAL) >= 0 && wsGrup(HAL) === g && menuKeAkar(HAL)) { return; }   // sedang di tampilan rinci: klik induk menu kembali ke halaman utama submenunya, tanpa menutup submenu
  if (WS[kb]) { WS[ks] = true; wsAnimSub(false, g).then(function () { WS[ks] = false; WS[kb] = false; gambarMenu(); }); return; }
  WS[kb] = true; gambarMenu(); wsAnimSub(true, g);
}
function wsAnimSub(buka, g) {   // submenu Workspace membuka/menutup: tinggi mengalir, tiap item masuk bergantian (geser + pudar); penanda hijau mengikuti
  g = g || 'workspace'; var s = document.querySelector('#menu .mn-sub[data-g="' + g + '"]');
  if (!s || !s.animate || (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches)) { return Promise.resolve(); }
  var h = s.scrollHeight, fin = false, E = 'cubic-bezier(.22,1,.36,1)';
  s.style.overflow = 'hidden';
  var a = s.animate(buka ? [{height: '0px', opacity: 0}, {height: h + 'px', opacity: 1}] : [{height: h + 'px', opacity: 1}, {height: '0px', opacity: 0}], {duration: buka ? 420 : 280, easing: E, fill: 'both'});
  Array.prototype.forEach.call(s.children, function (c, i) {
    if (c.classList.contains('mn-ind-sub')) { return; }   // Index 704: penanda submenu TIDAK ikut dianimasikan (animasi fill:both mengunci transform/opacity-nya sehingga macet di baris pertama)
    c.animate(buka ? [{opacity: 0, transform: 'translateX(-10px)'}, {opacity: 1, transform: 'none'}] : [{opacity: 1, transform: 'none'}, {opacity: 0, transform: 'translateX(-8px)'}], {duration: buka ? 320 : 180, delay: buka ? 70 + i * 38 : 0, easing: E, fill: 'both'});
  });
  var kc = document.querySelector('#menu button[data-k="' + g + '"] .mn-chev'); if (kc) { kc.classList.toggle('o', buka); }
  (function ikut() { var b = document.querySelector('#menu button.on'); if (b) { mnTata(mnPos(b)); } if (!fin) { requestAnimationFrame(ikut); } })();
  return a.finished.then(function () { fin = true; s.style.overflow = ''; var b = document.querySelector('#menu button.on'); if (b) { mnTata(mnPos(b)); } }, function () { fin = true; });
}
window.addEventListener('resize', function () { var d = wsDesktop(); if (WS.d !== undefined && WS.d !== d) { WS.buka = d && WS_ANAK.indexOf(HAL) >= 0 && wsGrup(HAL) === 'workspace'; WS.ptBuka = d && WS_ANAK.indexOf(HAL) >= 0 && wsGrup(HAL) === 'pt'; gambarMenu(); } WS.d = d; });
function wsTabGambar() {   // tab/pil submenu Workspace di bawah header (hanya layar sempit)
  var t = el('wsTab'); if (!t) { return; }
  var ada = !wsDesktop() && !!SAYA && MODE !== 'ADMINISTRATOR' && SAYA.status !== 'INACTIVE' && WS_ANAK.indexOf(HAL) >= 0;
  if (!ada) { if (t.classList.contains('ada') || !t.hidden) { t.className = ''; t.innerHTML = ''; t._sig = ''; t.hidden = true; hh(); } return; }
  var gk = wsGrup(HAL), anak = wsAnakAktif(gk), sig = HAL + '|' + anak.join(',') + '|' + BAHASA;
  if (t._sig === sig && t.classList.contains('ada')) { return; }
  t._sig = sig; t.hidden = false; t.className = 'ada';
  t.setAttribute('aria-label', wsLabel(gk));
  t.innerHTML = tbHtml('ws', anak.map(function (k) { return [k, ikon(k === 'kehadiran' && wsKhLog() ? 'logakt' : k) + '<span>' + esc(wsLabel(k)) + '</span>' + bdg('t_' + k), true]; }), HAL, 'wsBuka', {lepas: true, label: wsLabel(gk)});
  hh();
}
function wsBuka(k) { menuKlik(k); }
function wsAnakHtml(anak, kelas) {
  return anak.map(function (k) {
    return '<button type="button" class="sb' + (HAL === k ? ' cur' : '') + '" data-k="' + k + '" onclick="menuKlik(\'' + k + '\')"' + (HAL === k ? ' aria-current="page"' : '') + '>' + ikon(k) + '<span>' + esc(wsLabel(k)) + '</span>' + bdg('t_' + k) + '</button>';
  }).join('');
}
function gambarMenu() {
  var dsk = wsDesktop(); WS.d = dsk; wsTabGambar();
  var daftar = (SAYA && SAYA.status === 'INACTIVE') ? [['beranda', 'Beranda'], ['arsip_kerja', tt('Arsip Kerja')]].concat(AR.dok === null || AR.dok > 0 ? [['sert_raport', tt('Sertifikat & Raport')]] : [], [['profil', 'Profil']]) : (MODE === 'ADMINISTRATOR')
    ? [['beranda', 'Beranda'], ['sistem', 'Sistem'], ['konfigurasi', 'Konfigurasi'], ['audit', 'Audit'], ['approval', 'Approval'], ['lainnya', 'Lainnya']]
    : [['beranda', 'Beranda'], ['workspace', wsLabel('workspace')], ['pt', wsLabel('pt')], ['nilai', mnLabel('nilai')], ['performa', mnLabel('performa')]].concat(khStaff() ? [['approval', 'Approval'], ['konfigurasi', 'Konfigurasi']] : [], [['profil', 'Profil']]);
  /* Web 1122: Menu bawah Staff di layar sempit dibatasi 6 tombol: 5 menu pertama sama dengan Working Member, tombol ke-6 (tiga garis) membuka daftar semua menu. */
  var penuh = daftar, kompak = !dsk && khStaff() && MODE !== 'ADMINISTRATOR' && !(SAYA && SAYA.status === 'INACTIVE') && penuh.length > 6;
  MN.penuh = kompak ? penuh : null;
  if (kompak) { daftar = penuh.slice(0, 5).concat([['semua', tt('Menu')]]); }
  var punyaWs = daftar.some(function (d) { return d[0] === 'workspace'; }), GRUP = {workspace: 1, pt: 1};
  var AKT = HAL;   // T1.79: halaman yang tidak ada di menu (mis. Struktur Tim / Profil dari Lainnya) menandai 'Lainnya' agar tombol aktif tidak kehilangan warna
  if (punyaWs && WS_ANAK.indexOf(HAL) >= 0) { AKT = wsGrup(HAL); }   // CH-093: induk menyala bila salah satu submenunya sedang dibuka
  else if (!daftar.some(function (d) { return d[0] === HAL; })) { AKT = daftar.some(function (d) { return d[0] === 'lainnya'; }) ? 'lainnya' : HAL; }
  if (HAL === 'laporan_magang') { AKT = (ASAL === 'profil') ? 'profil' : 'beranda'; }   // Web 940: halaman Laporan Magang tidak ada di menu; menu asalnya tetap menyala
  if (kompak && !daftar.some(function (d) { return d[0] === AKT; }) && penuh.some(function (d) { return d[0] === AKT; })) { AKT = 'semua'; }   // Web 1122: menu yang tersembunyi di dalam daftar Menu menyalakan tombol tiga garis
  var tb = {workspace: punyaWs && WS.buka && dsk, pt: punyaWs && WS.ptBuka && dsk};
  var sig = daftar.map(function (d) { return d[0]; }).join('|') + '|' + BAHASA + '|' + (dsk ? 'd' : 'm') + '|' + (tb.workspace ? 'o:' + wsAnakAktif('workspace').join(',') : 'x') + '|' + (tb.pt ? 'o:' + wsAnakAktif('pt').join(',') : 'x'), m = el('menu');
  var pop = el('wsPop');
  if (sig === MN.sig && m.querySelector('#mnInd')) {   // menu sama: hanya pindahkan penanda (animasi) dan tandai submenu aktif
    Array.prototype.forEach.call(m.querySelectorAll(':scope > button'), function (b, i) {
      var on = daftar[i][0] === AKT; b.classList.toggle('on', on); if (on) { b.setAttribute('aria-current', 'page'); } else { b.removeAttribute('aria-current'); }
    });
    Array.prototype.forEach.call(document.querySelectorAll('#menu .sb, #wsPop .sb'), function (b) { var c = b.getAttribute('data-k') === HAL; b.classList.toggle('cur', c); if (c) { b.setAttribute('aria-current', 'page'); } else { b.removeAttribute('aria-current'); } });
    mnPindah(true); mnSubPindah(true); setTimeout(function () { try { mnSubPindah(false); } catch (e) {} }, 520); return;   // Index 703: penyelaras akhir: bila layout bergeser sesudah klik (halaman baru memuat), penanda submenu dipastikan tepat di item terpilih
  }
  MN.sig = sig; MN.r = null;
  m.innerHTML = '<i id="mnInd" class="mn-ind" aria-hidden="true"></i>' + daftar.map(function (d) {
    if (GRUP[d[0]]) {
      var terbuka = tb[d[0]], anak = wsAnakAktif(d[0]);
      return '<button class="' + (AKT === d[0] ? 'on' : '') + '" data-k="' + d[0] + '" onclick="wsToggle(event,\'' + d[0] + '\')" aria-label="' + esc(d[1]) + '"' + (dsk ? ' aria-expanded="' + terbuka + '"' : '') + (AKT === d[0] ? ' aria-current="page"' : '') + '>' + ikon(d[0]) + '<span>' + esc(d[1]) + '</span>' + bdg('t_' + d[0]) + '<svg class="mn-chev' + (terbuka ? ' o' : '') + '" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>' +
        (terbuka && dsk ? '<div class="mn-sub" data-g="' + d[0] + '" role="group" aria-label="' + esc(d[1]) + '"><i class="mn-ind mn-ind-sub" aria-hidden="true"></i>' + wsAnakHtml(anak) + '</div>' : '');
    }
    if (d[0] === 'semua') { return '<button class="' + (AKT === 'semua' ? 'on' : '') + '" data-k="semua" onclick="mnSemuaBuka()" aria-label="' + esc(d[1]) + '" aria-haspopup="dialog"' + (AKT === 'semua' ? ' aria-current="page"' : '') + '>' + ikon('semua') + '<span>' + esc(d[1]) + '</span>' + bdg('t_semua') + '</button>'; }
    return '<button class="' + (AKT === d[0] ? 'on' : '') + '" onclick="menuKlik(\'' + d[0] + '\')" aria-label="' + d[1] + '"' + (AKT === d[0] ? ' aria-current="page"' : '') + '>' + ikon(d[0] === 'nilai' ? 'asesmen' : d[0]) + '<span>' + d[1] + '</span>' + (d[0] === 'lainnya' || d[0] === 'sistem' ? bdg(d[0]) : (d[0] === 'nilai' ? bdg('t_nilai') : (d[0] === 'approval' ? bdg('t_approval') : ''))) + '</button>';
  }).join('');
  if (pop) { pop.remove(); }
  mnPantau(m); mnPindah(false); mnSubPindah(false); setTimeout(function () { try { mnSubPindah(false); } catch (e) {} }, 520); segarPending();
}
/* Web 1175: penanda menu terpilih diukur ulang setiap kali lebar tombol berubah (label melebar, font selesai dimuat); sebelumnya bisa tertinggal berbentuk bulat. */
var MN_RO = window.ResizeObserver ? new ResizeObserver(function () { var n = el('mnInd'), b = document.querySelector('#menu button.on'); if (n && b && b.offsetWidth && !n.classList.contains('jalan')) { mnTata(mnPos(b)); } }) : null;
function mnPantau(m) { if (!MN_RO) { return; } MN_RO.disconnect(); Array.prototype.forEach.call(m.querySelectorAll(':scope > button'), function (b) { MN_RO.observe(b); }); }
if (window.ResizeObserver) { new ResizeObserver(function () { var n = el('mnInd'), b = document.querySelector('#menu button.on'); if (n && b && b.offsetWidth && !n.classList.contains('jalan')) { mnTata(mnPos(b)); } }).observe(document.documentElement); }
window.addEventListener('resize', function () { var b = document.querySelector('#menu button.on'); if (b) { mnTata(mnPos(b)); } try { mnSubPindah(false); } catch (e) {} });

/* Web 1122: daftar semua menu bawah (Staff, layar sempit). Lapisan terdaftar di lapisan.js (tombol Kembali menutupnya lebih dulu). */
function mnSemuaAktif() { return HAL === 'laporan_magang' ? (ASAL === 'profil' ? 'profil' : 'beranda') : (WS_ANAK.indexOf(HAL) >= 0 ? wsGrup(HAL) : HAL); }
function mnSemuaBuka() {
  var d = MN.penuh; if (!d || !d.length || el('mnSemua')) { return; }
  var akt = mnSemuaAktif(), en = BAHASA === 'en';
  var sh = document.createElement('div'); sh.id = 'mnSemua'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true'); sh.setAttribute('aria-label', tt('Menu'));
  sh.onclick = function (e) { if (e.target === sh) { mnSemuaTutup(); } };
  sh.innerHTML = '<div><div class="ms-h"><h3>' + esc(tt('Menu')) + '</h3><button type="button" class="ms-x" aria-label="' + (en ? 'Close' : 'Tutup') + '" onclick="mnSemuaTutup()">✕</button></div><div class="ms-l">' +
    d.map(function (x) {
      var k = x[0];
      return '<button type="button" class="ms-r' + (akt === k ? ' cur' : '') + '" onclick="mnSemuaPilih(\'' + k + '\')"' + (akt === k ? ' aria-current="page"' : '') + '>' + ikon(k === 'nilai' ? 'asesmen' : k) + '<span>' + esc(x[1]) + '</span>' +
        (GRUP_MN[k] || k === 'nilai' || k === 'approval' ? bdg('t_' + k) : '') + '</button>';
    }).join('') + '</div></div>';
  document.body.appendChild(sh);
  document.addEventListener('keydown', mnSemuaEsc);
}
var GRUP_MN = {workspace: 1, pt: 1};
function mnSemuaEsc(e) { if (e.key === 'Escape') { mnSemuaTutup(); } }
function mnSemuaTutup(sesudah) { var x = el('mnSemua'); document.removeEventListener('keydown', mnSemuaEsc); if (x) { tutupAnim(x, sesudah); } else if (sesudah) { sesudah(); } }
function mnSemuaPilih(k) {
  document.removeEventListener('keydown', mnSemuaEsc);
  var x = el('mnSemua'); if (x) { x.id = 'mnSemuaTutup'; tutupAnim(x); }   // lepas id lebih dulu agar lapisan Kembali tidak menganggapnya masih terbuka
  if (GRUP_MN[k]) { wsToggle(null, k); } else { menuKlik(k); }
}
window.addEventListener('resize', function () { if (wsDesktop() && el('mnSemua')) { mnSemuaTutup(); } });

function salam() {
  var j = Number(new Date().toLocaleString('en-US', {timeZone: 'Asia/Jakarta', hour: 'numeric', hour12: false})) % 24;
  var id = j < 11 ? 'Selamat pagi' : (j < 15 ? 'Selamat siang' : (j < 19 ? 'Selamat sore' : 'Selamat malam'));
  return tt(id);
}
function tglPendek(t) {
  var bln = BAHASA === 'en' ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] : ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'], p = String(t).split('-');
  return p.length === 3 ? Number(p[2]) + ' ' + bln[Number(p[1]) - 1] + ' ' + p[0] : esc(t);
}
function sapaBeranda(pp) {
  var p = pp || PROF_C, n = (p && p.nilai && (p.nilai.nama_panggilan || p.nilai.nama_lengkap)) || (SAYA && (SAYA.nama || SAYA.email)) || '';
  var ul = !pp && acUltahSaya();   // Index 746: sapaan khusus bagi yang berulang tahun hari ini
  var av = profAvt(p), ucap = esc(ul ? tt('Selamat ulang tahun') : salam());
  if (ul) { av = '<div class="sapa-av">' + av + '<i class="cf" style="--dx:-12px;left:0;background:#ffd166"></i><i class="cf" style="--dx:10px;left:30%;background:#06d6a0;animation-delay:.6s"></i><i class="cf" style="--dx:16px;left:70%;background:#4cc9f0;animation-delay:1.2s"></i><i class="cf" style="--dx:-8px;left:50%;background:#ef476f;animation-delay:1.8s"></i><i class="cf" style="--dx:12px;left:95%;background:#ffd166;animation-delay:.9s"></i><span class="kdo">' + acSvg('kue', 12) + '</span></div>'; }
  return '<div class="sapa-m' + (ul ? ' ultah' : '') + '"><div class="sapa-w">' + av + '<div style="min-width:0"><div class="' + (ul ? 'sapa-ucap' : 'sapa-s') + '">' + ucap + ',</div><div class="sapa-n">' + esc(n) + '</div><div class="sapa-s">' + esc(profJabatan(p)) + '</div></div>' + (ul ? ultahSuratBtn() : '') + sapaTgl() + '</div></div>';
}
function acUltahHariIni() { return (SAPA_UL || []).filter(function (x) { return bdSelisih(x.tanggal) <= 0; }); }
function acUltahSaya() { var id = PROF_C && PROF_C.person_id; return !!id && acUltahHariIni().some(function (x) { return x.id === id; }); }
var ULTAH_T = null;
function ultahPantau() {   // Index 749: data profil dan acara dimuat belakangan; tunggu sampai siap (maks. ~20 dtk), lalu rayakan bila hari ini ulang tahun pengguna
  if (ULTAH_T) { clearInterval(ULTAH_T); }
  var n = 0;
  ULTAH_T = setInterval(function () {
    n++;
    if (!SAYA || !TOKEN || n > 40) { clearInterval(ULTAH_T); ULTAH_T = null; return; }
    if (PROF_C && PROF_C.person_id && (SAPA_UL || []).length && el('vApp') && !el('vApp').hidden) { clearInterval(ULTAH_T); ULTAH_T = null; ultahRayakan(); }
  }, 500);
}
var ULTAH_AUTO = null;
/* Index 757: penutup surat ulang tahun menurut Staff pengampu anggota. Staff yang tidak terdaftar di sini memakai "Tim TEMPS". Tambah baris baru untuk Staff lain bila diinginkan (nama = Nama Lengkap Staff persis di profil). */
var UCAPAN_TTD = [{staff: 'moh. ali abdullah', id: '\u2014 Salam hangat, Ali (Insect Breeding Assistant)', en: '\u2014 With warm wishes, Ali (Insect Breeding Assistant)'}];
function ultahTtd(p, en) {
  var st = String((p && p.staff) || '').trim().toLowerCase(), i;
  for (i = 0; i < UCAPAN_TTD.length; i++) { if (UCAPAN_TTD[i].staff === st) { return en ? UCAPAN_TTD[i].en : UCAPAN_TTD[i].id; } }
  return en ? '\u2014 With warm wishes, Team TEMPS' : '\u2014 Salam hangat, Tim TEMPS';
}
function ultahAmp() {   // Index 756: amplop yang sedang terlihat (di HP amplop di header tersembunyi, yang terlihat ada di kartu sapaan); bila di luar layar, digulir ke tampilan
  var l = document.querySelectorAll('.ul-surat'), r, i, a = null;
  for (i = 0; i < l.length; i++) { r = l[i].getBoundingClientRect(); if (r.width > 0 && r.height > 0) { a = l[i]; break; } }
  if (a) { r = a.getBoundingClientRect(); if (r.bottom < 0 || r.top > window.innerHeight) { try { a.scrollIntoView({block: 'center'}); } catch (e) {} } }
  return a;
}
function ultahAmpSemua(fn) { document.querySelectorAll('.ul-surat').forEach(fn); }
function ultahTutup() {
  var o = el('ultahRayakan'); if (!o || o.classList.contains('ul-tutup')) { return; }
  clearTimeout(ULTAH_AUTO); document.removeEventListener('keydown', ultahKey);
  o.classList.add('ul-tutup');
  var k = o.querySelector('.ul-k'), b = ultahAmp(), kurang = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function selesai() { if (!o.parentNode) { return; } cancelAnimationFrame(ULTAH_RAF); document.body.classList.remove('ul-aktif'); o.parentNode.removeChild(o); ultahAmpSemua(function (x) { x.classList.remove('terbuka'); }); var t = ultahAmp(); if (t && !kurang) { t.classList.remove('ul-tiba'); void t.offsetWidth; t.classList.add('ul-tiba'); } }
  if (k && b && k.animate && !kurang) {   // kartu mengecil dan terbang menjadi surat di samping sapaan
    var a = k.getBoundingClientRect(), c = b.getBoundingClientRect(), dx = (c.left + c.width / 2) - (a.left + a.width / 2), dy = (c.top + c.height / 2) - (a.top + a.height / 2);
    o.querySelectorAll('.kvs,.pp').forEach(function (x) { x.style.display = 'none'; });
    k.style.animation = 'none';
    var an = k.animate([{transform: 'rotate(-1.2deg)', opacity: 1, filter: 'brightness(1)'}, {transform: 'scale(1,.5)', filter: 'brightness(.93)', opacity: 1, offset: .2}, {transform: 'scale(.55,.5)', filter: 'brightness(.9)', opacity: 1, offset: .38}, {transform: 'translate(' + (dx * .6) + 'px,' + (dy * .6 - 50) + 'px) scale(.3,.27) rotate(-8deg)', filter: 'brightness(.9)', opacity: 1, offset: .7}, {transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.03) rotate(12deg)', filter: 'brightness(.9)', opacity: 0}], {duration: 1300, easing: 'ease-in-out', fill: 'forwards'});   // dilipat dua kali seperti surat, lalu masuk ke amplop
    o.style.animation = 'none'; o.animate([{opacity: 1}, {opacity: 1, offset: .55}, {opacity: 0}], {duration: 1300, fill: 'forwards'});
    an.onfinish = selesai; setTimeout(selesai, 1500);
  } else { setTimeout(selesai, 420); }
}
function ultahKey(e) { if (e.key === 'Escape' || e.key === 'Enter') { ultahTutup(); } }
function ultahBuka() { ultahRayakan(true); }
var ULTAH_RAF = 0;
function ultahKonfeti(o) {   // Index 761: ringan untuk HP: jumlah keping dikurangi, tanpa gradien/penyortiran/save-restore per keping, resolusi kanvas dibatasi, hujan dihentikan otomatis bila frame lambat
  var cv = o.querySelector('canvas.kvs'); if (!cv || !cv.getContext) { return; }
  var kecil = window.innerWidth < 760 || (navigator.hardwareConcurrency || 8) <= 4, dpr = Math.min(window.devicePixelRatio || 1, kecil ? 1.25 : 2), W = window.innerWidth, H = window.innerHeight;
  var ctx = cv.getContext('2d', {alpha: true}); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  var warna = [['#ff5a7a', '#b0203f'], ['#ffd45e', '#b98712'], ['#17d9a8', '#0a8a69'], ['#55c8f2', '#2182ad'], ['#a66cf0', '#6a37ad'], ['#ff9f2e', '#b96208'], ['#f4f6f8', '#aab3bb']];
  var JB = kecil ? 26 : 48, LAJU = kecil ? .5 : .85, MAKS = kecil ? 70 : 150, HUJAN = kecil ? 4200 : 5200;   // keping per terompet, laju hujan, batas keping, lama hujan (ms)
  var P = [], t0 = performance.now(), last = t0, api = [false, false], flash = [], hujanSampai = t0 + HUJAN, skl = Math.max(.75, Math.min(1.3, H / 900)), lambat = 0, ringan = false;
  function buat(x, y, vx, vy, tipe, depth) {
    if (P.length >= MAKS) { return; }
    var c = warna[(Math.random() * warna.length) | 0], foil = Math.random() < .14, w = (6 + Math.random() * 6) * depth;
    if (foil) { c = Math.random() < .5 ? ['#ffe9a0', '#a87b12'] : ['#f1f5f9', '#8c97a3']; }
    P.push({x: x, y: y, vx: vx, vy: vy, w: w, h: tipe === 1 ? w * 3.2 : w * (.6 + Math.random() * .7), tipe: tipe, r: Math.random() * 6.28, vr: (Math.random() - .5) * .3, f: Math.random() * 6.28, vf: .1 + Math.random() * .22, c: c, foil: foil, sw: Math.random() * 6.28, swv: .025 + Math.random() * .05});
  }
  function tembak(sd) {
    var e = o.querySelector('.pp-' + sd); if (!e) { return; }
    var r = e.getBoundingClientRect(), tilt = sd === 'k' ? 34 : -34, a = tilt * Math.PI / 180, L = 40;
    var mx = r.left + r.width / 2 + Math.sin(a) * L, my = r.top + r.height / 2 - Math.cos(a) * L, i, ang, sp;
    flash.push({x: mx, y: my, t: performance.now()});
    for (i = 0; i < JB; i++) {
      ang = (-90 + tilt * .9 + (Math.random() - .5) * 46) * Math.PI / 180; sp = (11 + Math.pow(Math.random(), .7) * 24) * skl;
      buat(mx, my, Math.cos(ang) * sp, Math.sin(ang) * sp, i % 9 === 0 ? 1 : (i % 7 === 0 ? 2 : 0), .85 + Math.random() * .5);
    }
  }
  function gambar(p) {
    var s = Math.cos(p.f), a = s < 0 ? -s : s, sy = (a < .05 ? .05 : a) * (s < 0 ? -1 : 1), th = p.r + Math.sin(p.sw) * .35, cs = Math.cos(th), sn = Math.sin(th), w = p.w, h = p.h;
    ctx.setTransform(dpr * cs, dpr * sn, -dpr * sn * sy, dpr * cs * sy, dpr * p.x, dpr * p.y);
    ctx.fillStyle = s >= 0 ? p.c[0] : p.c[1];
    if (p.tipe === 2) { ctx.beginPath(); ctx.arc(0, 0, w * .42, 0, 6.2832); ctx.fill(); return; }
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.fillRect(0, -h / 2, w / 2, h);   // sisi bayangan (pengganti gradien yang berat)
    if (p.foil && a < .25) { ctx.fillStyle = 'rgba(255,255,255,' + (.9 * (1 - a / .25)).toFixed(2) + ')'; ctx.fillRect(-w / 2, -h / 2, w, h); }
  }
  function lup(now) {
    if (!o.isConnected) { ULTAH_RAF = 0; return; }
    var rawdt = (now - last) / 16.667, dt = Math.min(3, rawdt), i, p, el0 = now - t0, kd, kv;
    last = now;
    if (rawdt > 2) { lambat++; if (lambat > 6 && !ringan) { ringan = true; } } else if (lambat > 0) { lambat--; }   // perangkat lambat: hentikan hujan baru
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    if (!api[0] && el0 > 720) { api[0] = true; tembak('k'); }
    if (!api[1] && el0 > 790) { api[1] = true; tembak('r'); }
    if (!ringan && el0 > 1500 && now < hujanSampai) { var n = dt * LAJU * (W / 1000 + .4), nb = Math.floor(n) + (Math.random() < n - Math.floor(n) ? 1 : 0); while (nb-- > 0) { buat(Math.random() * W, -20, (Math.random() - .5) * 1.2, .8 + Math.random() * 1.6, Math.random() < .1 ? 1 : (Math.random() < .08 ? 2 : 0), .8 + Math.random() * .5); } }
    for (i = flash.length - 1; i >= 0; i--) { var f = flash[i], k = (now - f.t) / 240; if (k >= 1) { flash.splice(i, 1); continue; } var g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, 80 * (.4 + k)); g.addColorStop(0, 'rgba(255,244,200,' + (.8 * (1 - k)).toFixed(2) + ')'); g.addColorStop(1, 'rgba(255,220,120,0)'); ctx.fillStyle = g; ctx.fillRect(f.x - 90, f.y - 90, 180, 180); }
    kd = Math.pow(.962, dt); kv = .2 * dt;
    for (i = P.length - 1; i >= 0; i--) {
      p = P[i];
      p.vx *= kd; p.vy = p.vy * kd + kv;   // hambatan udara + gravitasi
      p.sw += p.swv * dt; p.x += (p.vx + Math.sin(p.sw) * (p.vy < 6 && p.vy > -6 ? .9 : .25)) * dt; p.y += p.vy * dt;
      p.f += p.vf * dt * (1 + (p.vy > 0 ? Math.min(2, p.vy / 5) : 0)); p.r += p.vr * dt;
      if (p.y > H + 40 || p.x < -60 || p.x > W + 60) { P.splice(i, 1); continue; }
      gambar(p);
    }
    if (P.length || (!ringan && now < hujanSampai) || !api[0] || !api[1]) { ULTAH_RAF = requestAnimationFrame(lup); } else { ULTAH_RAF = 0; }
  }
  ULTAH_RAF = requestAnimationFrame(lup);
}
function ultahRayakan(ulang) {
  var p = PROF_C; if (!p || !acUltahSaya() || el('ultahRayakan')) { return; }
  if (!ulang) { ultahSegarHeader(); try { var sm = document.querySelector('#isi .sapa-m'); if (sm && !sm.classList.contains('ultah') && HAL === 'beranda') { sm.outerHTML = sapaBeranda(); } } catch (e) {} }   // pastikan sapaan di judul sudah berbentuk pil ulang tahun beserta suratnya
  // Index 750: tampil setiap kali masuk (permintaan pemilik untuk pengujian); pembatas sekali sehari dapat dipasang lagi bila sudah mengganggu
  var en = BAHASA === 'en', nama = (p.nilai && (p.nilai.nama_panggilan || p.nilai.nama_lengkap)) || (SAYA && (SAYA.nama || SAYA.email)) || '';
  var kurang = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches, kf = '';
  if (!kurang) {   // Index 760: kanvas konfeti realistis (fisika, putaran 3D) + dua terompet pesta di sudut bawah
    var cone = '<svg viewBox="0 0 40 60" aria-hidden="true"><defs><linearGradient id="ulCg" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient></defs><path d="M20 58L4 10h32z" fill="#e63e62"/><path d="M20 58L12 34h16z" fill="#ffd166"/><path d="M12 34L8 22h24l-4 12z" fill="#06d6a0" opacity=".92"/><path d="M20 58L4 10h32z" fill="url(#ulCg)"/><ellipse cx="20" cy="9" rx="16.5" ry="4.5" fill="#fff6dc" stroke="#d18a00" stroke-width="1.5"/><ellipse cx="20" cy="9.6" rx="12" ry="2.6" fill="#7a1f33" opacity=".55"/></svg>';
    kf += '<canvas class="kvs" aria-hidden="true"></canvas><div class="pp pp-k">' + cone + '</div><div class="pp pp-r">' + cone + '</div>';
  }
  var o = document.createElement('div'); o.id = 'ultahRayakan'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', en ? 'Happy birthday' : 'Selamat ulang tahun');
  o.innerHTML = kf + '<div class="ul-k" onclick="ultahTutup()"><div class="ul-i">' + acSvg('kue', 38) + '</div><div class="ul-a">' + esc(en ? 'Happy birthday' : 'Selamat ulang tahun') + '</div><div class="ul-n">' + esc(nama) + '!</div><p class="ul-t">' + esc(en ? 'Wishing you health, joy, and great success. Thank you for being part of the team.' : 'Semoga sehat, bahagia, dan sukses selalu. Terima kasih sudah menjadi bagian dari tim.') + '</p><div class="ul-p">' + esc(ultahTtd(p, en)) + '</div><button class="ul-b" type="button">' + esc(en ? 'Thank you' : 'Terima kasih') + '</button></div>';
  document.body.appendChild(o); document.addEventListener('keydown', ultahKey);
  document.body.classList.add('ul-aktif'); if (!kurang) { ultahKonfeti(o); }
  ultahAmpSemua(function (x) { x.classList.add('terbuka'); });   // amplop ikut terbuka selama kartu terbuka
  var kk = o.querySelector('.ul-k'), sb = ultahAmp();
  if (ulang && kk && sb && kk.animate && !kurang) {   // dibuka kembali: kartu tumbuh dari surat
    var a = kk.getBoundingClientRect(), c = sb.getBoundingClientRect(), dx = (c.left + c.width / 2) - (a.left + a.width / 2), dy = (c.top + c.height / 2) - (a.top + a.height / 2);
    kk.style.animation = 'none';
    kk.animate([{transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.03) rotate(12deg)', opacity: 0, filter: 'brightness(.9)'}, {transform: 'translate(' + (dx * .6) + 'px,' + (dy * .6 - 50) + 'px) scale(.3,.27) rotate(-8deg)', opacity: 1, filter: 'brightness(.9)', offset: .28}, {transform: 'scale(.55,.5)', opacity: 1, filter: 'brightness(.9)', offset: .5}, {transform: 'scale(1,.5)', opacity: 1, filter: 'brightness(.93)', offset: .74}, {transform: 'rotate(-1.2deg)', opacity: 1, filter: 'brightness(1)'}], {duration: 1300, easing: 'ease-in-out'});   // keluar dari amplop, lalu dibuka lipatannya
    sb.classList.remove('ul-buka'); void sb.offsetWidth; sb.classList.add('ul-buka');
  }
  ULTAH_AUTO = setTimeout(ultahTutup, 9000);
}
function acKeAcara() {   // Index 746: pita diketuk: gulir ke kartu Acara Mendatang dan sorot sebentar
  var k = el('acKartu'); if (!k) { return; }
  try { k.scrollIntoView({behavior: 'smooth', block: 'start'}); } catch (e) { k.scrollIntoView(); }
  k.classList.remove('ac-sorot'); void k.offsetWidth; k.classList.add('ac-sorot'); setTimeout(function () { k.classList.remove('ac-sorot'); }, 2400);
}
function acPita() {   // Index 746: pita di bawah sapaan: siapa yang berulang tahun hari ini (selain diri sendiri)
  var id = PROF_C && PROF_C.person_id, l = acUltahHariIni(), lain = l.filter(function (x) { return x.id !== id; }), en = BAHASA === 'en';
  if (!lain.length) { return ''; }
  var nm = lain.map(function (x) { return '<b>' + esc(x.nama) + '</b>'; }), ds;
  if (nm.length === 1) { ds = nm[0]; } else if (nm.length === 2) { ds = nm[0] + (en ? ' and ' : ' dan ') + nm[1]; } else { ds = nm[0] + ', ' + nm[1] + (en ? ', and ' : ', dan ') + (nm.length - 2) + (en ? (nm.length === 3 ? ' other colleague' : ' other colleagues') : ' rekan lain'); }
  var awal = l.length !== lain.length ? (en ? 'Today is also the birthday of ' : 'Hari ini juga ulang tahun ') : (en ? 'Today is the birthday of ' : 'Hari ini ulang tahun ');
  return '<div class="pita-ul" role="button" tabindex="0" aria-label="' + esc(en ? 'Go to Upcoming Events' : 'Ke Acara Mendatang') + '" onclick="acKeAcara()" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();acKeAcara();}"><span class="ic">' + acSvg('kado', 17) + '</span><span>' + awal + ds + '. ' + (en ? 'Don\'t forget to say congratulations!' : 'Jangan lupa ucapkan selamat!') + '</span><i class="ch" aria-hidden="true">›</i></div>';
}
Object.assign(KAMUS, {"Selamat ulang tahun": "Happy birthday", "Buka surat ulang tahun": "Open birthday letter"});
function sapaTgl() {   // Index 742: blok tanggal di kanan sapaan (hari, tanggal, bulan; zona Asia/Jakarta)
  var lc = BAHASA === 'en' ? 'en-US' : 'id-ID', n = new Date(), f = function (o) { return n.toLocaleDateString(lc, Object.assign({timeZone: 'Asia/Jakarta'}, o)).replace('.', ''); };
  return '<div class="sapa-tg" aria-label="' + esc(f({weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'})) + '"><span>' + esc(f({weekday: 'short'})) + '</span><b>' + esc(f({day: 'numeric'})) + '</b><span>' + esc(f({month: 'short'})) + '</span></div>';
}
/* Index 737: sapaan Beranda (salam, nama, foto, jabatan) langsung tampil saat buka pertama, tanpa kerangka. Sumber: profil yang sudah dimuat (PROF_C), bila belum ada: cadangan lokal per akun (temps_sapa; dihapus saat logout), bila belum ada: nama dari sesi. */
function sapaIdSimpan() {
  var p = PROF_C; if (!p || !SAYA) { return; }
  var f = String(p.foto || ''); if (f.length > 120000) { f = ''; }
  var n = (p.nilai && (p.nilai.nama_panggilan || p.nilai.nama_lengkap)) || SAYA.nama || SAYA.email || '';
  var v = JSON.stringify({e: SAYA.email, n: n, j: profJabatan(p), f: f, k: (p.nilai && p.nilai.jenis_kelamin) || ''});
  if (bacaLokal('temps_sapa') !== v) { simpanLokal('temps_sapa', v); }
}
function sapaIdBaca() {
  try { var o = JSON.parse(bacaLokal('temps_sapa') || 'null'); return o && SAYA && o.e === SAYA.email ? o : null; } catch (e) { return null; }
}
function sapaCepat() {
  if (!SAYA) { return skBerandaSapa(); }
  if (PROF_C) { return sapaBeranda(); }
  var o = sapaIdBaca(), h = sapaBeranda(o ? {foto: o.f, jabatan: o.j, nilai: {nama_panggilan: o.n, jenis_kelamin: o.k}} : null);
  return h.replace('<div class="sapa-m">', '<div class="sapa-m" data-sk="1">');   // data-sk: masih sementara; diganti begitu profil lengkap termuat
}
function sapaSegarkan() {
  var sk = document.querySelector('#isi .sapa-m[data-sk="1"]');
  if (sk && PROF_C && SAYA) { sk.outerHTML = sapaBeranda(); }
}
function ultahSuratBtn() { return '<button type="button" class="ul-surat" onclick="ultahBuka()" aria-label="' + esc(tt('Buka surat ulang tahun')) + '" title="' + esc(tt('Buka surat ulang tahun')) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><rect class="kr" x="7" y="2.5" width="10" height="10" rx="1" fill="#fffcf3" stroke="#fffcf3"></rect><path class="kr2" d="M9.5 6h5M9.5 8.5h3.5" stroke="#b87500" stroke-width="1.2"></path><rect x="3" y="5" width="18" height="14" rx="2.5"></rect><path class="fl" d="M3.5 7l8.5 6.2L20.5 7"></path></svg></button>'; }
function capHtml() {   // sapaan di judul halaman; saat ulang tahun berupa pil emas, dengan surat melayang di Beranda
  return (acUltahSaya() && HAL === 'beranda' ? '<div class="cap cap-ul"><span class="cap-kdo">' + acSvg('kue', 17) + '<i class="cf" style="--dx:-12px;left:0;background:#ffd166"></i><i class="cf" style="--dx:10px;left:30%;background:#06d6a0;animation-delay:.6s"></i><i class="cf" style="--dx:16px;left:70%;background:#4cc9f0;animation-delay:1.2s"></i><i class="cf" style="--dx:-8px;left:50%;background:#ef476f;animation-delay:1.8s"></i></span><i class="cf" style="--dx:14px;left:34%;top:4px;background:#ffd166;animation-delay:.3s"></i><i class="cf" style="--dx:-10px;left:52%;top:4px;background:#ef476f;animation-delay:1.1s"></i><i class="cf" style="--dx:12px;left:68%;top:4px;background:#06d6a0;animation-delay:1.7s"></i><i class="cf" style="--dx:-14px;left:84%;top:4px;background:#4cc9f0;animation-delay:.8s"></i><span class="cap-t">' + esc(tt('Selamat ulang tahun') + ', ' + (SAYA.nama || SAYA.email)) + '</span>' + (HAL === 'beranda' ? ultahSuratBtn() : '') + '</div>' : '<div class="cap">' + salam() + ', ' + esc(SAYA.nama || SAYA.email) + '</div>');
}
function ultahSegarHeader() { var c = document.querySelector('#hJudul .cap'); if (c && SAYA) { c.outerHTML = capHtml(); } }
function kepala(judul) { var j = el('hJudul'); if (j) { j.innerHTML = capHtml() + '<h1>' + esc(judul) + '</h1>'; j.hidden = false; judulMuat(); setTimeout(function () { judulMuat(); hh(); }, 0); } return '<div style="height:6px"></div>'; }
/* Index 764: judul halaman tidak pernah terpotong; bila tidak muat, hurufnya dikecilkan otomatis (minimum 13px) */
function judulMuat() {
  var h = document.querySelector('#hJudul h1'); if (!h) { return; }
  h.style.fontSize = '';
  var fs = parseFloat(getComputedStyle(h).fontSize) || 20, n = 0;
  while (h.scrollWidth > h.clientWidth + 1 && fs > 13 && n++ < 40) { fs -= 0.5; h.style.fontSize = fs + 'px'; }
  if (h.scrollWidth > h.clientWidth + 1) { h.style.textOverflow = 'clip'; h.style.whiteSpace = 'normal'; h.style.lineHeight = '1.15'; }
}
window.addEventListener('resize', function () { judulMuat(); });


// ---- T1.3: Struktur Tim dan Tim Saya ----
var TIM = {tab: 'struktur'};
function kelJk(jk) { return jk === 'Laki-laki' ? ' jl' : (jk === 'Perempuan' ? ' jp' : ''); }
function awalNama(n) { var t = String(n || '').trim(); return t ? t.charAt(0).toUpperCase() : '?'; }
function orangBaris(o, sub, besar) {
  return '<div class="baris"><div class="avt' + (besar ? ' b' : '') + kelJk(o && o.jk) + '" aria-hidden="true">' + esc(awalNama(o && o.nama)) + '</div><div class="grow"><b>' + esc(o ? o.nama : '') + '</b>' +
    (sub ? '<div class="m">' + esc(sub) + '</div>' : '') + '</div>' + (o && o.id ? '<button class="s kc" onclick="bukaKontak(\'' + esc(o.id) + '\',event)">Kontak</button>' : '') + '</div>';
}
function headBaris(head, jabatan) {
  if (!head) return '<div class="baris"><div class="avt" aria-hidden="true">–</div><div class="grow"><b>' + esc(jabatan || '') + '</b><div class="m">Belum ada Head</div></div></div>';
  return orangBaris(head, jabatan);
}
function tampilTim(tab) {
  if (tab) TIM.tab = tab;
  var boleh = MODE === 'STAFF' && SAYA && SAYA.mode_boleh && SAYA.mode_boleh.indexOf('STAFF') >= 0;
  if (!boleh) TIM.tab = 'struktur';
  if (tab && el('timIsi') && document.querySelector('.tim-atas .tb-wrap')) {   // T1.66: ganti tab tanpa menggambar ulang (dan menganimasikan) batang tab
    tbSet(document.querySelector('.tim-atas .tb-wrap'), TIM.tab);
    var oa = el('orgAtas'); if (oa) { oa.innerHTML = ''; } var ti = el('timIsi'); ti.innerHTML = ''; ti._m = 0; ti.classList.remove('ber-masuk');
    if (TIM.tab === 'saya') timSaya(); else strukturTim(); return;
  }
  var h = kepala(judulHal('tim'));
  var tabs = boleh ? tbHtml('tim', [['struktur', 'Struktur Tim'], ['saya', 'Anggota Tim']], TIM.tab, 'tampilTim', {lepas: true, pn: 'timIsi'}) : '';
  el('isi').innerHTML = h + '<div class="tim-atas">' + tabs + '<div id="orgAtas"></div></div><div id="timIsi"></div>';
  if (TIM.tab === 'saya') timSaya(); else strukturTim();
}
var ORG = {d: null, buka: {}, f: 'semua'};
var SVG_ORG = {
  telp: '<path d="M3 21l1.65-4.9A8.5 8.5 0 1 1 8 19.4L3 21z"/><path d="M9.2 8.6c-.2 2.9 2.7 5.8 5.6 5.7l1.2-1.5-2.2-1.1-.9.8c-.9-.4-1.8-1.3-2.2-2.2l.8-.9-1.1-2.2-1.2 1.4z"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none"/>',
  linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10.5V17M8 7.2v.01M12 17v-6.5M12 13.2c0-1.8 1.1-2.8 2.6-2.8 1.6 0 2.4 1 2.4 2.8V17"/>'
};
function hrefSos(j, nilai) {
  var v = String(nilai || '').trim(); if (!v) return '';
  if (j === 'telp') return tautWa(v) || '';
  if (j === 'linkedin') { if (/^https?:\/\//i.test(v) && /linkedin\.com\//i.test(v)) return v; var u = sosNorm('linkedin', v); return u ? 'https://www.linkedin.com/in/' + encodeURIComponent(u) : ''; }
  var g = sosNorm('instagram', v); return g ? 'https://instagram.com/' + encodeURIComponent(g) : '';
}
function orgSos(o) {
  var h = '';
  [['telp', o.wa, 'WhatsApp'], ['instagram', o.ig, 'Instagram'], ['linkedin', o.li, 'LinkedIn']].forEach(function (x) {
    var href = hrefSos(x[0], x[1]);
    if (href) h += '<a class="ot-s" href="' + esc(href) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(x[2] + ' ' + (o.nama || '')) + '"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + SVG_ORG[x[0]] + '</svg></a>';
  });
  return h ? '<div class="ot-sos">' + h + '</div>' : '';
}
function orgIni(n) { var w = String(n || '').trim().split(/\s+/).filter(function (x) { return x; }); return w.length ? (w[0].charAt(0) + (w.length > 1 ? w[1].charAt(0) : '')).toUpperCase() : '?'; }
function orgNama(o) { if (!o) return ''; var l = o.nama_lengkap || o.nama || '', p = o.nama_panggilan || ''; return p && p !== l ? l + ' (' + p + ')' : l; }
function orgTog(k) { ORG.buka[k] = !ORG.buka[k]; orgGambar(); }
function orgFilter(f) { ORG.f = f; orgGambar(); }
function orgSemua(v) { ORG.buka = {G: true}; ORG.d.departments.forEach(function (dp) { ORG.buka['D:' + dp.id] = v; dp.staff.forEach(function (st) { ORG.buka['S:' + st.id] = v; }); }); orgGambar(); }
function orgAwal(d) {
  var b = {G: true};
  d.departments.forEach(function (dp) {
    b['D:' + dp.id] = dp.staff.some(function (st) { return st.tim_saya; });
    dp.staff.forEach(function (st) { b['S:' + st.id] = !!st.tim_saya; });
  });
  return b;
}
function orgTog_(k, buka, n, nama) { return '<button class="ot-t" data-k="' + esc(k) + '" onclick="orgTog(this.dataset.k)" aria-expanded="' + (buka ? 'true' : 'false') + '" aria-label="' + esc((buka ? 'Tutup ' : 'Buka ') + nama + ' (' + n + ')') + '">' + (buka ? '&minus;' : '+') + ' ' + esc(String(n)) + '</button>'; }
/* Foto kecil kartu tim (T1.25): inisial dulu, foto menyusul bertahap lewat foto_kecil (maks 12 per panggilan) */
var FOTO_KECIL = {}, FOTO_MINTA = {}, FOTO_TOK = {}, FOTO_AKS = {}, FOTO_CEKT = 0, FOTO_TM = 0, FOTO_MAKS = 300;
/* Index 489 (CH-117): cache foto kecil di browser (IndexedDB 'foto|email'): foto + token versi; tampil seketika; dicek ulang senyap tiap 5 menit lewat satu permintaan ringan (server hanya mengirim yang berubah); maks 300 foto (terlama dibuang); dihapus saat keluar/akun lain; TIDAK dibuang saat VERSI_ANTARMUKA berubah (kebenarannya dijaga token) */
function fotoKunci() { return SAYA && SAYA.email ? 'foto|' + SAYA.email : ''; }
async function fotoCacheMuat() {
  var kunci = fotoKunci(); if (!kunci) { return; }
  try {
    var j = await Promise.race([heroDb().then(function (db) { return new Promise(function (ok) { var q = db.transaction('kv', 'readonly').objectStore('kv').get(kunci); q.onsuccess = function () { ok(q.result || null); }; q.onerror = function () { ok(null); }; }); }), new Promise(function (ok) { setTimeout(function () { ok(null); }, 1500); })]);
    if (!j || !j.f) { return; }
    Object.keys(j.f).forEach(function (id) { var x = j.f[id]; if (x && x.u && !FOTO_KECIL[id]) { FOTO_KECIL[id] = x.u; FOTO_TOK[id] = x.k || ''; FOTO_AKS[id] = x.a || 0; } });
  } catch (e) {}
}
function fotoCacheSimpanTunda() { if (FOTO_TM || !fotoKunci()) { return; } FOTO_TM = setTimeout(function () { FOTO_TM = 0; fotoCacheSimpan(); }, 3000); }
function fotoCacheSimpan() {
  var kunci = fotoKunci(); if (!kunci || !TOKEN || IDENT.tunggu) { return; }
  try {
    var ids = Object.keys(FOTO_TOK).filter(function (id) { return FOTO_KECIL[id]; }).sort(function (a, b) { return (FOTO_AKS[b] || 0) - (FOTO_AKS[a] || 0); }).slice(0, FOTO_MAKS), f = {};
    ids.forEach(function (id) { f[id] = {u: FOTO_KECIL[id], k: FOTO_TOK[id], a: FOTO_AKS[id] || 0}; });
    heroDb().then(function (db) { db.transaction('kv', 'readwrite').objectStore('kv').put({t: Date.now(), f: f}, kunci); }).catch(function () {});
  } catch (e) {}
}
function fotoTerima(d) {   // hasil foto_kecil: simpan foto baru/berubah, buang yang sudah tidak ada, siapkan yang tertunda
  if (!d) { return; }
  var ubah = [], now = Date.now();
  Object.keys(d.foto || {}).forEach(function (k) { FOTO_KECIL[k] = d.foto[k]; FOTO_TOK[k] = (d.tok || {})[k] || ''; FOTO_AKS[k] = now; ubah.push(k); });
  (d.sama || []).forEach(function (k) { FOTO_AKS[k] = now; });
  (d.hapus || []).forEach(function (k) { delete FOTO_KECIL[k]; delete FOTO_TOK[k]; delete FOTO_AKS[k]; ubah.push(k); });
  (d.lagi || []).forEach(function (k) { delete FOTO_MINTA[k]; });
  if (ubah.length || (d.sama || []).length) { fotoCacheSimpanTunda(); }
  ubah.forEach(function (k) {
    var ns = document.querySelectorAll('.avt[data-fid="' + String(k).replace(/"/g, '') + '"]');
    for (var i = 0; i < ns.length; i++) { if (FOTO_KECIL[k]) { ns[i].innerHTML = '<img alt="" src="' + esc(FOTO_KECIL[k]) + '">'; } else { ns[i].innerHTML = esc(ns[i].getAttribute('data-ini') || ''); ns[i].setAttribute('data-fp', k); } }
  });
}
/* Index 543: foto sendiri berubah seketika (header, profil, daftar/kartu yang sudah tersimpan di cache); foto orang lain tetap lewat pengecekan berkala */
function fotoSayaSegar(u) {
  var id = (PROF_C && PROF_C.person_id) || (typeof PF !== 'undefined' && PF && PF.p && PF.p.person_id) || ''; if (!id) { return; }
  var ada = !!u;
  try { if (PROF_C) { PROF_C.foto = u || ''; } if (PF && PF.p) { PF.p.foto = u || ''; } } catch (e) {}
  if (ada) {
    FOTO_KECIL[id] = u; FOTO_TOK[id] = 'lokal'; FOTO_AKS[id] = Date.now(); delete FOTO_MINTA[id];
    var ns = document.querySelectorAll('.avt[data-fid="' + String(id).replace(/"/g, '') + '"]');
    for (var i = 0; i < ns.length; i++) { ns[i].innerHTML = '<img alt="" src="' + esc(u) + '">'; ns[i].removeAttribute('data-fp'); }
  } else { fotoTerima({hapus: [id]}); }
  var tanam = function (o, d) {
    if (!o || typeof o !== 'object' || d > 12) { return; }
    if (Array.isArray(o)) { o.forEach(function (x) { tanam(x, d + 1); }); return; }
    if (('ada_foto' in o) && (o.id === id || o.person_id === id)) { o.ada_foto = ada; }
    if (o.admin_harian_id === id && ('admin_foto' in o)) { o.admin_foto = ada; }
    if (o.danton_id === id && ('danton_foto' in o)) { o.danton_foto = ada; }
    Object.keys(o).forEach(function (k) { if (o[k] && typeof o[k] === 'object') { tanam(o[k], d + 1); } });
  };
  try { Object.keys(CA).forEach(function (k) { var e = CA[k]; if (e && e.r && e.r.data) { tanam(e.r.data, 0); } }); } catch (e) {}
  try { CA[caKunci('foto_status', {})] = {r: {kode_hasil: 'OK', data: {ada: ada}}, t: Date.now()}; } catch (e) {}
  try { profGambarKartu(); } catch (e) {}
  try { fotoCacheSimpanTunda(); cpSimpanTunda(); } catch (e) {}
  setTimeout(function () { fotoCek(true); }, 1500);   // samakan nomor versi foto dengan server
  setTimeout(function () { try { sinkronManual(); } catch (e) {} }, 700);   // sama dengan menekan tombol Sync: semua layar membaca ulang data terbaru dari server
}
async function fotoCek(paksa) {   // cek ulang senyap semua foto yang tersimpan (maks. sekali per 5 menit)
  if (!TOKEN || !fotoKunci() || (!paksa && Date.now() - FOTO_CEKT < 300000)) { return; }
  var ids = Object.keys(FOTO_TOK).filter(function (id) { return FOTO_KECIL[id] && FOTO_TOK[id]; }); if (!ids.length) { return; }
  FOTO_CEKT = Date.now();
  for (var i = 0; i < ids.length; i += 100) {
    var bag = ids.slice(i, i + 100), ver = {}; bag.forEach(function (id) { ver[id] = FOTO_TOK[id]; });
    try { var r = await ambil('foto_kecil', {ids: bag, ver: ver}, {senyap: true, langsung: true}); if (r.kode_hasil === 'OK') { fotoTerima(r.data); } } catch (e) {}
  }
}
function fotoAvt(ini, o) {
  if (!o || !o.ada_foto || !o.id) return '<div class="avt' + kelJk(o && o.jk) + '" aria-hidden="true">' + esc(ini) + '</div>';
  var u = FOTO_KECIL[o.id]; if (u) { FOTO_AKS[o.id] = Date.now(); }
  return '<div class="avt' + kelJk(o.jk) + '" aria-hidden="true" data-fid="' + esc(o.id) + '" data-ini="' + esc(ini) + '"' + (u ? '' : ' data-fp="' + esc(o.id) + '"') + '>' + (u ? '<img alt="" src="' + esc(u) + '">' : esc(ini)) + '</div>';
}
function fotoTempel() {
  var ns = document.querySelectorAll('.avt[data-fp]');
  for (var i = 0; i < ns.length; i++) { var u = FOTO_KECIL[ns[i].getAttribute('data-fp')]; if (u) { ns[i].innerHTML = '<img alt="" src="' + esc(u) + '">'; ns[i].removeAttribute('data-fp'); } }
}
async function fotoMuat() {
  if (window.TAMU && TAMU.aktif) { fotoTempel(); return; }
  fotoCek();
  var ns = document.querySelectorAll('.avt[data-fp]'), ids = [];
  for (var i = 0; i < ns.length; i++) { var id = ns[i].getAttribute('data-fp'); if (!FOTO_KECIL[id] && !FOTO_MINTA[id] && ids.indexOf(id) < 0) ids.push(id); }
  ids = ids.slice(0, 60);
  ids.forEach(function (id) { FOTO_MINTA[id] = 1; });
  for (var j = 0; j < ids.length; j += 12) {
    var r = await ambil('foto_kecil', {ids: ids.slice(j, j + 12)}, {senyap: true});
    if (r.kode_hasil === 'OK' && r.data) { fotoTerima(r.data); fotoTempel(); }
  }
}
function orgAvt(nama, o) { return fotoAvt(orgIni(nama), o); }
function orgKepalaBlok(head, jabatan, lv) {
  if (!head) return '<div class="ot-kp"><div class="ot-b"><div class="cap">' + esc(jabatan || '') + '</div><b>Belum ada Head</b></div>' + '<div class="avt" aria-hidden="true">–</div></div>';
  return '<div class="ot-kp bg-k" data-bg="' + esc(head.id) + '" data-l="' + (lv || '2') + '" role="button" tabindex="0" aria-label="' + esc(orgNama(head)) + '"><div class="ot-b"><div class="cap">' + esc(jabatan || '') + '</div><b>' + esc(orgNama(head)) + '</b><div class="ot-ch"><span class="oc x">' + esc(lv === '1' ? 'Group Department Head' : 'Department Head') + '</span></div></div>' + orgAvt(head.nama_lengkap || head.nama, head) + '</div>';
}
function orgUnitKartu(label, unit, head, jab, toggle) {
  return '<div class="ot-c' + (toggle ? ' tg' : '') + '"><div class="ot-b"><div class="cap">' + esc(label) + '</div><h3>' + unitNama(unit) + '</h3>' + orgKepalaBlok(head, jab, label === 'Group Department' ? '1' : '2') + '</div>' + (toggle || '') + '</div>';
}
function orgAnggota(a) {
  var stu = a.tipe === 'STUDENT', sisa = null;
  if (stu && a.periode_selesai) { var t = new Date(a.periode_selesai + 'T00:00:00'), n = new Date(); n.setHours(0, 0, 0, 0); var dd = Math.round((t - n) / 864e5); if (!isNaN(dd) && dd >= 0 && dd <= 7) sisa = dd; }
  return '<div class="ot-it"><div class="ot-c bg-k" data-bg="' + esc(a.id) + '" data-l="' + (stu ? '4.2' : '4.1') + '" role="button" tabindex="0" aria-label="' + esc(orgNama(a)) + '"><div class="ot-b"><b>' + esc(orgNama(a)) + '</b><div class="m">' + esc(a.jabatan || '') + '</div>' + (stu && a.institusi ? '<div class="m">' + esc(a.institusi) + '</div>' : '') +
    '<div class="ot-ch"><span class="oc ' + (stu ? 'u' : 'e') + '">' + (stu ? 'Student' : 'Employee') + '</span>' + (sisa !== null ? '<span class="oc u">' + esc(sisa === 0 ? 'Periode berakhir hari ini' : 'Periode berakhir ' + sisa + ' hari lagi') + '</span>' : '') + '</div></div>' + orgAvt(a.nama_lengkap || a.nama, a) + '</div></div>';
}
function orgStaff(st, B) {
  var kS = 'S:' + st.id, bS = !!B[kS], tog = st.anggota.length ? orgTog_(kS, bS, st.jumlah_anggota, st.nama) : '';
  var h = '<div class="ot-it"><div class="ot-c bg-k' + (tog ? ' tg' : '') + '" data-bg="' + esc(st.id) + '" data-l="3" role="button" tabindex="0" aria-label="' + esc(orgNama(st)) + '"><div class="ot-b"><b>' + esc(orgNama(st)) + '</b><div class="m">' + esc(st.jabatan || 'Staff') + '</div><div class="ot-ch"><span class="oc">Staff</span>' + (st.tim_saya ? '<span class="oc me">Tim saya</span>' : '') + '</div></div>' + orgAvt(st.nama_lengkap || st.nama, st) + tog + '</div>';
  if (bS) {
    var f = ORG.f, daftar = st.anggota.filter(function (a) { return f === 'semua' || (f === 'student') === (a.tipe === 'STUDENT'); });
    daftar.sort(function (a, b) { return (a.tipe === 'STUDENT' ? 1 : 0) - (b.tipe === 'STUDENT' ? 1 : 0); });
    if (daftar.length) h += '<div class="ot-lst">' + daftar.map(orgAnggota).join('') + '</div>';
    else if (st.anggota.length) h += '<p class="m ot-kos">Tidak ada anggota untuk filter ini.</p>';
  } else if (!st.anggota.length) { h += ''; }
  return h + '</div>';
}
function orgGambar() {
  var d = ORG.d, B = ORG.buka, tE = 0, tU = 0, h = '', f = ORG.f;
  d.departments.forEach(function (dp) { dp.staff.forEach(function (st) { st.anggota.forEach(function (a) { if (a.tipe === 'STUDENT') tU++; else tE++; }); }); });
  h += '<div class="org-alat"><button class="s" onclick="orgSemua(true)">Buka semua</button><button class="s" onclick="orgSemua(false)">Tutup semua</button><span class="sp"></span>' +
    [['semua', 'Semua'], ['employee', 'Employee'], ['student', 'Student']].map(function (x) { return '<button class="' + (f === x[0] ? '' : 's') + '" aria-pressed="' + (f === x[0]) + '" onclick="orgFilter(\'' + x[0] + '\')">' + x[1] + '</button>'; }).join('') + '</div>';
  h += '<div class="kartu"><div class="org-rs"><div><b>' + d.departments.length + '</b><span>Department</span></div><div><b>' + tE + '</b><span>Employee</span></div><div><b>' + tU + '</b><span>Student</span></div><div><b>' + (tE + tU) + '</b><span>Total anggota</span></div></div></div>';
  var ha = h; h = '';
  var g = '';
  if (d.departments.length) g += '<div class="org-lg" aria-label="Legenda warna department">' + d.departments.map(function (dp, i) { return '<span><i style="background:var(--oc' + (i % 6) + ')"></i>' + esc(dp.kode || dp.nama) + '</span>'; }).join('') + '</div>';
  var gB = B.G !== false, t = '';
  t += orgUnitKartu('Group Department', d.group, d.group.head, d.group.jabatan_head, d.departments.length ? orgTog_('G', gB, d.departments.length, 'Group Department') : '');
  if (gB) {
    if (!d.departments.length) t += '<p class="m ot-kos">Belum ada Department.</p>';
    else {
      t += '<div class="ot-v"></div><div class="ot-row">';
      d.departments.forEach(function (dp, i) {
        var kD = 'D:' + dp.id, bD = !!B[kD];
        t += '<div class="ot-col" style="--c:var(--oc' + (i % 6) + ')">' + orgUnitKartu('Department', dp, dp.head, dp.jabatan_head, dp.staff.length ? orgTog_(kD, bD, dp.staff.length, dp.nama) : '');
        if (bD) t += dp.staff.length ? '<div class="ot-lst">' + dp.staff.map(function (st) { return orgStaff(st, B); }).join('') + '</div>' : '<p class="m ot-kos">Belum ada Staff di Department ini.</p>';
        t += '</div>';
      });
      t += '</div>';
    }
  }
  if (el('orgAtas')) el('orgAtas').innerHTML = '<div class="org">' + ha + '</div>';
  el('timIsi').innerHTML = '<div class="org' + (SEGAR_JALAN || Date.now() < TANPA_ANIM ? '' : ' org-isi') + '">' + g + '<div class="ot-wrap"><div class="ot-tree">' + t + '</div></div></div>';
  fotoMuat();
}

// ===== Web 1084: pop up informasi orang pada bagan struktur =====
var BGP = {};   // id -> {o: data kartu, l: level '1'|'2'|'3'|'4.1'|'4.2', dep, grp, staff}
function bgIndeks(d) {
  BGP = {};
  if (d.group && d.group.head) { BGP[d.group.head.id] = {o: d.group.head, l: '1', grp: d.group}; }
  (d.departments || []).forEach(function (dp) {
    if (dp.head) { BGP[dp.head.id] = {o: dp.head, l: '2', dep: dp, grp: d.group}; }
    (dp.staff || []).forEach(function (st) {
      BGP[st.id] = {o: st, l: '3', dep: dp, grp: d.group};
      (st.anggota || []).forEach(function (a) { BGP[a.id] = {o: a, l: a.tipe === 'STUDENT' ? '4.2' : '4.1', dep: dp, grp: d.group, staff: st}; });
    });
  });
}
var BG_LV = {'1': ['L1', 'Group Department Head'], '2': ['L2', 'Department Head'], '3': ['L3', 'Staff'], '4.1': ['L4.1', 'Employee'], '4.2': ['L4.2', 'Student']};
var BG_BLN = {id: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']};
function bgLahir(v) { var m = /^(\d{2})-(\d{2})$/.exec(String(v || '')); if (!m) { return ''; } return Number(m[1]) + ' ' + BG_BLN[BAHASA === 'en' ? 'en' : 'id'][Number(m[2]) - 1]; }
function bgKet(x) { return {INTERNSHIP: 'Magang/PKL', RESEARCH: 'Penelitian', INTERNSHIP_RESEARCH: 'Magang/PKL dan Penelitian'}[x] || ''; }
function bgBaris(k, v) { return v ? '<div class="bg-r"><span class="m">' + esc(tt(k)) + '</span><b>' + esc(v) + '</b></div>' : ''; }
function bgTombol(o) {
  var h = '';
  [['telp', o.wa, 'WhatsApp'], ['instagram', o.ig, 'Instagram'], ['linkedin', o.li, 'LinkedIn']].forEach(function (x) {
    var href = hrefSos(x[0], x[1]);
    if (href) { h += '<a class="bg-s" href="' + esc(href) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(x[2]) + '" title="' + esc(x[2]) + '"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + SVG_ORG[x[0]] + '</svg><span>' + esc(x[2]) + '</span></a>'; }
  });
  return h ? '<div class="bg-sos">' + h + '</div>' : '';
}
function bgPopHtml(e, kin, lcn) {
  var o = e.o, lv = BG_LV[e.l], isWm = e.l === '4.1' || e.l === '4.2', h = '';
  h += '<div class="lc-pp bg-pp"><div class="pn-st">' + fotoAvt(awalNama(o.nama), o) + '<div class="lc-hn"><h2>' + esc(orgNama(o)) + '</h2><span class="m">' + esc(o.jabatan || lv[1]) + '</span></div><span class="grow"></span><button type="button" class="s" onclick="tutupDlg()">' + esc(tt('Tutup')) + '</button></div><div class="lc-bd">';
  h += '<div class="bg-tg"><span class="bg-lv bg-l' + e.l.replace('.', '') + '">' + lv[0] + '</span><span class="bg-lt">' + esc(lv[1]) + '</span>' + (o.tim_saya ? '<span class="oc me">' + esc(tt('Tim saya')) + '</span>' : '') + '</div>';
  var b = '';
  if (e.l === '1') { b += bgBaris('Group Department', e.grp && e.grp.nama); }
  if (e.l === '2') { b += bgBaris('Department', e.dep && e.dep.nama); }
  if (e.l === '3') { b += bgBaris('Department', e.dep && e.dep.nama) + bgBaris('Jumlah anggota', o.jumlah_anggota !== undefined ? String(o.jumlah_anggota) : ''); }
  if (isWm) {
    b += bgBaris('Department', e.dep && e.dep.nama) + bgBaris(e.l === '4.2' ? 'Staff penanggung jawab' : 'Staff atasan', e.staff && orgNama(e.staff));
    if (e.l === '4.2') {
      b += bgBaris('Pendamping', (o.pendamping || []).join(', ')) + bgBaris('Jenis keterlibatan', bgKet(o.keterlibatan)) +
        bgBaris('Periode', o.periode_mulai && o.periode_selesai ? o.periode_mulai + ' – ' + o.periode_selesai : '') +
        bgBaris('Institusi', o.institusi) + bgBaris('Fakultas', o.fak) + bgBaris('Jurusan', o.jur) + bgBaris('Jenjang', o.jenjang);
    }
  }
  var pend = /^(PERGURUAN_TINGGI|SEKOLAH_MENENGAH)$/.test(String(o.pend || '')) ? (e.l === '4.2' ? '' : tt(o.pend === 'PERGURUAN_TINGGI' ? 'Perguruan Tinggi' : 'Sekolah Menengah')) : o.pend;   // kode jenis institusi tidak ditampilkan mentah
  b += bgBaris('Pendidikan terakhir', pend) + bgBaris('Kab/Kota', o.kota) + bgBaris('Provinsi', o.provinsi) + bgBaris('Jenis kelamin', o.jk) + bgBaris('Tanggal lahir', bgLahir(o.lahir));
  h += '<div class="kartu bg-info">' + (b || '<span class="m">' + esc(tt('Belum ada informasi.')) + '</span>') + '</div>';
  h += bgTombol(o);
  if (isWm) { h += '<div class="kartu bg-kin"><h4 style="margin:0 0 8px">' + esc(tt('Kinerja ringkas')) + '</h4><div id="bgKin">' + (kin || bgKinRangka()) + '</div></div>'; }
  if (isWm) { h += '<div class="kartu bg-lcn"><h4 style="margin:0 0 8px">' + esc(tt('Lencana pengakuan')) + '</h4><div id="bgLcn">' + (lcn || '<span class="m">' + esc(tt('Memuat…')) + '</span>') + '</div></div>'; }
  return h + '</div></div>';
}
function bgKinRangka() { return '<div class="bg-kg">' + skB('100%', 40, ';margin:0') + skB('100%', 40, ';margin:0') + '</div>'; }
function bgBulanHtml(r) {
  if (!r || r.kode_hasil !== 'OK' || !r.data) { return '<b>–</b><span class="m">' + esc(tt('Belum dibuka')) + '</span>'; }
  if (r.data.tersembunyi) { return '<b>–</b><span class="m">' + esc(tt('Belum dibuka')) + '</span>'; }
  var ini = null, tot = (r.data.diperingkat || []).length;
  (r.data.diperingkat || []).concat(r.data.tidak || []).forEach(function (x) { if (x.wm_id === BG.pop) { ini = x; } });
  if (!ini) { return '<b>–</b><span class="m">' + esc(tt('Belum dibuka')) + '</span>'; }
  return '<b>' + (ini.skor !== null && ini.skor !== undefined && ini.skor !== '' ? skpAngka(ini.skor) : '–') + '</b><span class="m">' + (ini.nomor ? esc(tt('Peringkat')) + ' ' + ini.nomor + ' / ' + tot : esc(tt('Belum diperingkat'))) + '</span>';
}
function bgKinHtml(rm, rb) {
  var h = '<div class="bg-kg">', ini = null;
  if (rm && rm.kode_hasil === 'OK' && rm.data) {
    (rm.data.diperingkat || []).concat(rm.data.tidak || []).forEach(function (x) { if (x.wm_id === BG.pop) { ini = x; } });
    var tot = (rm.data.diperingkat || []).length;
    h += '<div class="bg-kt"><span class="m">' + esc(tt('Minggu ini')) + '</span><b>' + (ini && ini.skor !== null && ini.skor !== undefined && ini.skor !== '' ? skpAngka(ini.skor) : '–') + '</b><span class="m">' + (ini && ini.nomor ? esc(tt('Peringkat')) + ' ' + ini.nomor + ' / ' + tot : esc(tt('Belum diperingkat'))) + (ini && ini.sementara ? ' · ' + esc(tt('sementara')) : '') + '</span></div>';
  } else { h += '<div class="bg-kt"><span class="m">' + esc(tt('Minggu ini')) + '</span><b>–</b></div>'; }
  h += '<div class="bg-kt"><span class="m">' + esc(tt('Bulan terakhir')) + '</span>' + (rb || '<b>–</b>') + '</div></div>';
  return h;
}
function bgLcnHtml(r) {
  if (!r || r.kode_hasil !== 'OK' || !r.data) { return '<span class="m">' + esc(tt('Belum ada lencana.')) + '</span>'; }
  var k = (r.data.koleksi || []).filter(function (x) { return x.tipe === 'BULANAN' || x.tipe === 'MINGGUAN' || !x.tipe; });
  var ik = [];
  k.forEach(function (x) { ik.push(x); });
  if (!ik.length) { return '<span class="m">' + esc(tt('Belum ada lencana.')) + '</span>'; }
  return '<div class="bg-lg">' + ik.slice(0, 40).map(function (x) {
    var tip = x.nama + (x.jumlah > 1 ? ' ×' + x.jumlah : '') + (x.tier ? ' · ' + x.tier : '');
    return '<span class="lc-bi lc-lgo" data-tip="' + esc(tip) + '" title="' + esc(tip) + '" aria-label="' + esc(tip) + '">' + lcnLogo(x.kode, x.tier, 30, false) + '</span>';
  }).join('') + '</div>';
}
var BG = {pop: ''};
async function bgBuka(id) {
  var e = BGP[id]; if (!e) { return; }
  BG.pop = id; var isWm = e.l === '4.1' || e.l === '4.2';
  dlg(bgPopHtml(e)); try { fotoMuat(); } catch (x) {}
  if (!isWm) { return; }
  var pas = function () { var dd = el('dlg'); return BG.pop === id && dd && dd.querySelector('.bg-pp'); };
  var pm = ambil('peringkat_lihat', {jenis: 'MINGGU', tampilan: 'OVERALL'}, {cache: true}), pl = ambil('lencana_lihat', {wm_id: id}, {cache: true}), pb = ambil('peringkat_lihat', {jenis: 'BULAN', tampilan: 'OVERALL'}, {cache: true});
  var rm = await pm; if (!pas()) { return; }
  var rb = await pb; if (!pas()) { return; }
  var kb = el('bgKin'); if (kb) { kb.innerHTML = bgKinHtml(rm, bgBulanHtml(rb)); }
  var rl = await pl; if (!pas()) { return; }
  var lb = el('bgLcn'); if (lb) { lb.innerHTML = bgLcnHtml(rl); }
}
document.addEventListener('click', function (ev) {
  var k = ev.target.closest && ev.target.closest('.bg-k'); if (!k || ev.target.closest('a,button')) { return; }
  bgBuka(k.getAttribute('data-bg'));
});
document.addEventListener('keydown', function (ev) {
  if (ev.key !== 'Enter' && ev.key !== ' ') { return; }
  var k = ev.target && ev.target.classList && ev.target.classList.contains('bg-k') ? ev.target : null; if (!k) { return; }
  ev.preventDefault(); bgBuka(k.getAttribute('data-bg'));
});
async function strukturTim() {
  if (!caAda('struktur_tim')) { el('timIsi').innerHTML = skKartu('<div class="sk-hd" style="gap:8px;margin-bottom:14px">' + skB('90px', 32, ';border-radius:16px') + skB('90px', 32, ';border-radius:16px') + skB('90px', 32, ';border-radius:16px') + '</div><div style="display:flex;flex-direction:column;align-items:center;gap:16px">' + skB('220px', 64, ';border-radius:16px') + '<div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center">' + skB('170px', 56, ';border-radius:16px') + skB('170px', 56, ';border-radius:16px') + skB('170px', 56, ';border-radius:16px') + '</div></div>'); }   // Index 509: kerangka (bukan spinner) hanya bila belum ada cache
  var r = await ambil('struktur_tim', {}, {cache: true});
  if (r.kode_hasil !== 'OK') { el('timIsi').innerHTML = galatBox(r); return; }
  var d = r.data;
  if (!d.siap) { el('timIsi').innerHTML = '<div class="kartu kosong">Struktur tim belum tersedia.</div>'; return; }
  ORG.d = d; ORG.buka = orgAwal(d); ORG.f = 'semua'; bgIndeks(d);
  orgGambar();
}
async function timSaya() {
  if (!(caAda('tim_saya') && caAda('pendamping_daftar'))) { el('timIsi').innerHTML = skKartu(skB('30%', 18) + skBaris() + skBaris() + skBaris() + skBaris()); }   // Index 509: kerangka (bukan spinner) hanya bila belum ada cache
  var hs = await Promise.all([ambil('tim_saya', {}, {cache: true}), ambil('pendamping_daftar', {}, {cache: true})]), r = hs[0], rp = hs[1];
  if (r.kode_hasil !== 'OK') { el('timIsi').innerHTML = galatBox(r); return; }
  PND.d = rp.kode_hasil === 'OK' && rp.data && rp.data.mode === 'STAFF' ? rp.data : null;
  var d = r.data, md = PND.d ? PND.d.mendampingi : [];
  if (!d.anggota.length && !md.length) { el('timIsi').innerHTML = '<div class="kartu kosong">Belum ada anggota.</div>'; return; }
  var h = '<div class="kartu"><h3 style="margin:0 0 6px">' + esc(d.anggota.length ? d.jumlah + ' anggota' : 'Belum ada anggota') + '</h3>';
  AK.anggota = d.anggota;
  d.anggota.forEach(function (a, ai) {
    h += '<div class="baris">' + fotoAvt(awalNama(a.nama), a) + '<div class="grow"><b>' + esc(a.nama) + '</b>' + (a.bebas ? ' <span class="pill p-ok" style="position:static;margin-left:6px" title="' + esc(tt('Syarat final report dibebaskan')) + '">' + esc(tt('Dibebaskan')) + '</span>' : '') + '<div class="m">' + esc([a.nama_lengkap || a.nama, a.tipe === 'STUDENT' ? 'Student' : 'Employee', a.jabatan, a.institusi].filter(function (x) { return x; }).join(' · ')) + '</div></div><span class="m">' + esc('Sejak ' + a.mulai) + '</span><button class="s kc" onclick="bukaKontak(\'' + esc(a.id) + '\',event)">Kontak</button><button class="s kc ak-mn" aria-haspopup="menu" aria-label="' + esc(tt('Menu anggota')) + '" onclick="akMenu(' + ai + ',event)">⋯</button></div>' +
      (a.tipe === 'STUDENT' ? pndSubStudent(a) : '');
  });
  if (md.length) { h += pndHtmlMendampingi(md); }
  el('timIsi').innerHTML = h + '</div>';
  fotoMuat();
}

// ---- CH-208: Staff mengakhiri anggota timnya (menu ⋯ di Tim Saya). Server: aksi akhiri_tandai (A_45 v1.6), hanya anggota timnya ----
var AK = {anggota: [], i: -1, ket: null, f: null};
function akTutupMenu() { var m = el('akPop'); if (m) { m.remove(); } }
function akMenu(i, ev) {
  ev.stopPropagation(); akTutupMenu();
  var r = ev.currentTarget.getBoundingClientRect(), m = document.createElement('div');
  m.id = 'akPop'; m.className = 'ak-pop'; m.setAttribute('role', 'menu');
  var a = AK.anggota[i] || {}, it = '';
  if (a.tipe === 'STUDENT' && !a.bebas && !a.sertifikat_terbit) { it += '<button role="menuitem" onclick="akTutupMenu();bbBuka(' + i + ')">' + esc(tt('Bebaskan syarat final report…')) + '</button>'; }
  if (a.tipe === 'STUDENT' && a.bebas && a.bebas_batal) { it += '<button role="menuitem" onclick="akTutupMenu();bbBatalBuka(' + i + ')">' + esc(tt('Batalkan pembebasan…')) + '</button>'; }
  m.innerHTML = it + '<button role="menuitem" onclick="akTutupMenu();akBuka(' + i + ')">' + esc(tt('Akhiri keterlibatan…')) + '</button>';
  document.body.appendChild(m);
  var w = m.offsetWidth;
  m.style.top = (r.bottom + 4) + 'px'; m.style.left = Math.max(8, Math.min(r.right - w, window.innerWidth - w - 8)) + 'px';
  setTimeout(function () { document.addEventListener('click', akTutupMenu, {once: true}); }, 0);
}
function akJenisLabel(j) {
  return {KETERLIBATAN_BERAKHIR: 'Keterlibatan berakhir', LAINNYA: 'Lainnya', BERAKHIR_AWAL: 'Masa berakhir lebih awal', MUNDUR: 'Mundur'}[j] || j;
}
function akBuka(i, f) {
  var a = AK.anggota[i]; if (!a) { return; }
  AK.i = i; AK.ket = f ? AK.ket : uuid(); AK.f = null;
  var stu = a.tipe === 'STUDENT', hari = hariIniISO(), o = '<option value="">Pilih…</option>';
  o += stu ? '<option value="BERAKHIR_AWAL">Masa berakhir lebih awal (Sertifikat tetap bisa terbit)</option><option value="MUNDUR">Mundur (tanpa Sertifikat)</option>'
           : '<option value="KETERLIBATAN_BERAKHIR">Keterlibatan berakhir (Surat Paklaring terbit)</option><option value="LAINNYA">Lainnya (tanpa dokumen)</option>';
  dlg('<h3>' + esc(tt('Akhiri keterlibatan')) + '</h3><p class="m">' + esc(a.nama + ' · ' + (stu ? 'Student' : 'Employee')) + '</p>' +
    '<label for="akJenis">Jenis <span>*</span></label><select id="akJenis">' + o + '</select><div class="galat" id="akGJenis" role="alert"></div>' +
    '<label for="akTgl">Tanggal efektif</label>' + tglF('akTgl', (f && f.tgl) || hari, hari) + '<div class="galat" id="akGTgl" role="alert"></div><div id="akInfo"></div>' +
    '<label for="akAlasan">Alasan <span>*</span></label><textarea id="akAlasan" rows="3" maxlength="200" placeholder="Tulis alasan (maks. 200 karakter)"></textarea><div class="galat" id="akGAlasan" role="alert"></div>' +
    '<div class="galat" id="akGalat" role="alert"></div><button onclick="akLanjut()">Lanjut</button> <button class="s" onclick="tutupDlg()">Batal</button>'); akhiriInfo(a.id, 'akTgl', 'akInfo', 'akhiri_cek_lihat');
  if (f) { el('akJenis').value = f.jenis; el('akAlasan').value = f.alasan; }
}
function akLanjut() {
  ['akGJenis', 'akGTgl', 'akGAlasan', 'akGalat'].forEach(function (x) { el(x).textContent = ''; });
  var a = AK.anggota[AK.i], jn = el('akJenis').value, tg = el('akTgl').value, al = el('akAlasan').value.trim();
  if (!jn) { el('akGJenis').textContent = tt('Pilih jenis'); return; }
  if (!al) { el('akGAlasan').textContent = tt('Alasan wajib diisi'); return; }
  AK.f = {jenis: jn, tgl: tg, alasan: al};
  dlg('<h3>' + esc(tt('Konfirmasi')) + '</h3><p>' + esc('Anda akan mengakhiri ' + a.nama + ' (' + akJenisLabel(jn) + ') mulai ' + tglPendek(tg) + '.') + '</p>' +
    '<p class="m">' + esc('Akun menjadi Inactive; peran dan hubungan tim ditutup. Hanya Administrator yang bisa mengaktifkannya kembali.') + '</p>' +
    '<div class="galat" id="akGalat" role="alert"></div><button id="akKirim" onclick="akKirim()">Ya, akhiri</button> <button class="s" onclick="akBuka(AK.i, AK.f)">Kembali</button>');
}
async function akKirim() {
  var f = AK.f, a = AK.anggota[AK.i], b = el('akKirim'), g = el('akGalat'); if (!f || !a) { return; }
  b.disabled = true; g.textContent = '';
  var r = await tulisAman('akhiri_tandai', {person_id: a.id, jenis: f.jenis, tanggal_efektif: f.tgl, alasan: f.alasan, kode_ketukan: AK.ket});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { AK.ket = null; AK.f = null; tutupDlg(); timSaya(); return; }
  AK.ket = uuid(); b.disabled = false;
  var ga = r.data && r.data.galat;
  g.textContent = ga ? (ga.jenis || ga.alasan || ga.tanggal_efektif || pesanHasil(r).teks) : pesanHasil(r).teks;
}

// ---- CH-209: Pembebasan syarat final report oleh Staff pengampu (menu ⋯ di Tim Saya, baris Student). Server: bebas_tandai / bebas_batal (A_204) ----
var BB = {i: -1, ket: null, alasan: ''};
function bbBuka(i, alasan) {
  var a = AK.anggota[i]; if (!a) { return; }
  BB.i = i; BB.o = {id: a.id, nama: a.nama}; BB.ket = alasan === undefined ? uuid() : BB.ket; BB.alasan = alasan || '';
  bbDialog(BB.o, BB.alasan);
}
function bbDialog(o, alasan) {   // dialog alasan (dipakai Tim Saya dan Daftar Sertifikat)
  BB.o = o; if (alasan === undefined || alasan === '') { BB.ket = BB.ket || uuid(); } BB.alasan = alasan || '';
  dlg('<h3>' + esc(tt('Bebaskan syarat final report')) + '</h3><p class="m">' + esc(o.nama + ' · Student') + '</p>' +
    '<p class="m">' + esc('Student ini dianggap sudah memenuhi syarat final report untuk Sertifikat. Feedback tetap wajib. Pembebasan boleh dibatalkan selama Sertifikat belum terbit.') + '</p>' +
    '<label for="bbAlasan">Alasan <span>*</span></label><textarea id="bbAlasan" rows="3" maxlength="500" placeholder="Tulis alasan (minimal 10 huruf)"></textarea><div class="galat" id="bbGAlasan" role="alert"></div>' +
    '<div class="galat" id="bbGalat" role="alert"></div><button onclick="bbLanjut()">Lanjut</button> <button class="s" onclick="tutupDlg()">Batal</button>');
  el('bbAlasan').value = BB.alasan;
}
async function bbSegar() {   // Web 935: tab Sertifikat hanya perlu memuat ulang daftar CALON (sertifikat_daftar); sebelumnya yang dimuat hanya daftar nomor sehingga baris calon baru berubah setelah sinkron berkala
  if (!el('srdWadah')) { timSaya(); return; }
  var r = await ambil('sertifikat_daftar', {});
  if (!el('srdWadah') || r.kode_hasil !== 'OK') { return; }
  SRT.d = r.data; if (SRD.d) { sertDaftarGambar(); }
}
var BB_KURANG_FINAL = 'final report belum terpenuhi (Project Completed, Laporan Magang disetujui, atau dibebaskan)';
function bbLokal(id, batal) {   // Web 935/936: setelah pembebasan dibuat atau dibatalkan, baris calon langsung berubah di layar; data server menyusul lewat bbSegar
  try {
    if (!el('srdWadah') || !SRT.d) { return; }
    var ubah = function (d) { ((d && d.baris) || []).forEach(function (b) {
      if (b.person_id !== id || b.jenis !== 'STUDENT') { return; }
      var k = (b.kurang || []).filter(function (t) { return !/final report/.test(t); });
      if (batal) { b.bebas = false; b.bebas_batal = false; if (!b.final_lain) { k.push(BB_KURANG_FINAL); } }
      else { b.bebas = true; b.bebas_batal = true; }
      b.kurang = k; b.siap = k.length === 0 && !b.terlarang;
    }); };
    ubah(SRT.d); var c = CA[caKunci('sertifikat_daftar', {})]; if (c && c.r && c.r.data && c.r.data !== SRT.d) { ubah(c.r.data); }
    if (SRD.d) { sertDaftarGambar(); }
  } catch (e) { /* tampilan menyusul dari server */ }
}
function bbLanjut() {
  el('bbGAlasan').textContent = ''; var a = BB.o, al = el('bbAlasan').value.trim();
  if (al.length < 10) { el('bbGAlasan').textContent = tt('Alasan wajib diisi (minimal 10 huruf)'); return; }
  BB.alasan = al;
  dlg('<h3>' + esc(tt('Konfirmasi')) + '</h3><p>' + esc('Anda akan membebaskan ' + a.nama + ' dari syarat final report.') + '</p><p class="m">' + esc('Alasan: ' + al) + '</p>' +
    '<div class="galat" id="bbGalat" role="alert"></div><button id="bbKirim" onclick="bbKirim()">Ya, bebaskan</button> <button class="s" onclick="bbDialog(BB.o, BB.alasan)">Kembali</button>');
}
async function bbKirim() {
  var a = BB.o, b = el('bbKirim'), g = el('bbGalat'); if (!a) { return; }
  b.disabled = true; g.textContent = '';
  tutupDlg(); bbLokal(a.id);   // Web 976: tampilan berubah SEKETIKA (optimis); bila server menolak, dikembalikan dan dialog dibuka lagi dengan pesannya
  var r = await tulisAman('bebas_tandai', {student_id: a.id, alasan: BB.alasan, kode_ketukan: BB.ket});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { BB.ket = null; bbSegar(); return; }
  BB.ket = uuid(); bbLokal(a.id, true); bbLanjut();
  var ga = r.data && r.data.galat, g2 = el('bbGalat');
  if (g2) { g2.textContent = ga && ga.alasan ? ga.alasan : pesanHasil(r).teks; }
}
function bbBatalBuka(i) {
  var a = AK.anggota[i]; if (!a) { return; }
  BB.i = i; bbBatalDialog({id: a.id, nama: a.nama});
}
function bbBatalDialog(o) {   // dipakai Tim Saya dan Daftar Sertifikat
  BB.o = o; BB.ket = uuid();
  dlg('<h3>' + esc(tt('Batalkan pembebasan')) + '</h3><p>' + esc('Pembebasan ' + o.nama + ' dibatalkan. Syarat final report berlaku lagi (Project selesai atau Laporan Magang disetujui).') + '</p>' +
    '<div class="galat" id="bbGalat" role="alert"></div><button id="bbKirim" onclick="bbBatalKirim()">Ya, batalkan</button> <button class="s" onclick="tutupDlg()">Tidak</button>');
}
async function bbBatalKirim() {
  var a = BB.o, b = el('bbKirim'), g = el('bbGalat'); if (!a) { return; }
  b.disabled = true; g.textContent = '';
  tutupDlg(); bbLokal(a.id, true);   // Web 976: optimis, seperti bbKirim
  var r = await tulisAman('bebas_batal', {student_id: a.id, kode_ketukan: BB.ket});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { BB.ket = null; bbSegar(); return; }
  BB.ket = uuid(); bbLokal(a.id); bbBatalDialog(a);
  var g2 = el('bbGalat'); if (g2) { g2.textContent = pesanHasil(r).teks; }
}

Object.assign(KAMUS, {'Kinerja ringkas': 'Performance summary', 'Lencana pengakuan': 'Recognition badges', 'Bulan terakhir': 'Latest month', 'Belum dibuka': 'Not revealed yet', 'Belum diperingkat': 'Not ranked yet', 'sementara': 'provisional', 'Belum ada informasi.': 'No information yet.', 'Penanggung jawab (Staff)': 'Responsible (Staff)', 'Staff atasan': 'Supervising Staff', 'Staff penanggung jawab': 'Responsible Staff', 'Pendamping': 'Mentor', 'Jenis keterlibatan': 'Involvement type', 'Periode': 'Period', 'Institusi': 'Institution', 'Fakultas': 'Faculty', 'Jurusan': 'Major', 'Jenjang': 'Level', 'Pendidikan terakhir': 'Latest education', 'Kab/Kota': 'City/Regency', 'Provinsi': 'Province', 'Jenis kelamin': 'Gender', 'Tanggal lahir': 'Birth date', 'Jumlah anggota': 'Members', 'Belum ada lencana.': 'No badges yet.', 'Minggu ini': 'This week', 'Peringkat': 'Rank'});
