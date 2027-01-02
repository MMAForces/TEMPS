/* TEMPS-Web | js/app/03-project.js | dipecah dari Index.html v860 (baris 3187-3439) | Web 861 | 7 Des 2026 */
/* ---------- T4.8a: menu Project (daftar, buat, detail, tim) ---------- */
var PJ = {saring: 'SEMUA', milik: 'SEMUA', repo: null, daftar: null, menunggu: null, id: '', det: null, ren: null, ketukan: '', opsi: null};
var PJ_STATUS = {NOT_STARTED: ['Belum mulai', 'pn-k0'], ON_PROGRESS: ['Berjalan', 'pn-k1'], READY_FOR_COMPLETION: ['Siap diselesaikan', 'pn-k2'], INACTIVE: ['Nonaktif', 'pn-k0'], COMPLETED: ['Selesai', 'pn-k2']};
function pjChip(s) { var x = PJ_STATUS[s] || [s, 'pn-k0']; return '<span class="pn-chip ' + x[1] + '">' + esc(tt(x[0])) + '</span>'; }
function pjTerbuka(p) { return p.status !== 'COMPLETED'; }
var PJ_PATCH = {
  proyek_info_ubah: function (d, x) { if (x.nama !== undefined) { d.nama = x.nama; } if (x.tujuan !== undefined) { d.tujuan = x.tujuan; } },
  proyek_anggota_keluar: function (d, x) { (d.tim || []).forEach(function (r) { if (r.person_id === x.person_id && !r.berlaku_sampai) { r.berlaku_sampai = jamSkrgWIB().slice(0, 10); } }); },
  proyek_status: function (d, x) { if (x.status && /^(INACTIVE|ON_PROGRESS|NOT_STARTED)$/.test(x.status) && !x.aksi) { /* status akhir ditentukan server (aturan Postponed/Cancelled/aktif kembali) */ } }
};
function pjSesudah(aksi, data, r) {   // detail digambar di tempat (pjDetailGambar sendiri memuat ulang panel Gantt dan laporan dari cache lalu server, tanpa kerangka bila sudah ada)
  var id = (data && data.project_id) || PJ.id, p = PJ_PATCH[aksi], d = PJ.det;
  if (p && d && d.id === id) { try { p(d, data || {}); barisDari_(PJ.daftar, d); } catch (e) { } }
  if (PJ.id && el('pjWadah')) { if (PJ.det) { pjDetailGambar(); } } else if (el('pjWadah')) { if (PJ.daftar) { pjDaftarGambar(); } } else { tampilProject(); }
  pjCocok(id);
}
async function pjCocok(id) {   // pembacaan senyap di latar; gambar ulang hanya bila beda
  try {
    if (PJ.id === id && el('pjWadah')) {
      var r = await ambil('proyek_detail', {project_id: id}, {langsung: true, senyap: true});
      if (r.kode_hasil === 'OK' && PJ.id === id && el('pjWadah') && JSON.stringify(r.data) !== JSON.stringify(PJ.det)) { PJ.det = r.data; barisDari_(PJ.daftar, r.data); pjDetailGambar(); }
    } else if (!PJ.id && el('pjWadah') && pjRepoPakai()) {
      var r3 = await ambil('proyek_repo_daftar', {}, {langsung: true, senyap: true});
      if (r3.kode_hasil === 'OK' && !PJ.id && el('pjWadah') && JSON.stringify(r3.data.project) !== JSON.stringify(PJ.repo)) { PJ.repo = r3.data.project; pjDaftarGambar(); }
    }
    if (!PJ.id && el('pjWadah') && !pjRepoAktif()) {
      var r2 = await ambil('proyek_daftar', {}, {langsung: true, senyap: true});
      if (r2.kode_hasil === 'OK' && !PJ.id && el('pjWadah') && JSON.stringify(r2.data.project) !== JSON.stringify(PJ.daftar)) { PJ.daftar = r2.data.project; pjDaftarGambar(); }
    }
  } catch (e) { }
}
function tampilProject() {
  el('isi').innerHTML = kepala(wsJudul('project')) + '<div id="pjWadah" class="pj-w"></div>';
  if (PJ.id) { pjDetailMuat(); } else { pjDaftarMuat(); }
}
function pjRangka() {
  var a = skKartu('<div class="sk-hd" style="margin-bottom:8px">' + skB('30%', 20) + '<span class="sk-sp"></span>' + skB('120px', 30, ';border-radius:15px') + skB('120px', 30, ';border-radius:15px') + '</div>' + skB('60%', 12, ';margin:0')), k = '', i;
  for (i = 0; i < 4; i++) { k += skKartu('<div class="sk-hd" style="margin-bottom:8px">' + skB('52%', 18) + '<span class="sk-sp"></span>' + skB('78px', 24, ';border-radius:12px') + '</div>' + skB('70%', 12) + skB('44%', 12, ';margin:0')); }
  return a + '<div class="pj-g">' + k + '</div><span class="sr-only" role="status">' + esc(tt('Memuat…')) + '</span>';
}
/* Web 1132 (CH-230): Working Member dapat melihat Project rekan (hanya lihat). Daftarnya terpisah dari "Project saya". */
function pjRepoBoleh() { return (khStaff() || khWm()) && MODE !== 'ADMINISTRATOR' && !(SAYA && SAYA.status === 'INACTIVE'); }   // WEB 1154 (CH-232): Staff juga
function pjDaftarPilih() { return pjRepoBoleh() ? (PJ.milik || 'SEMUA') : 'SAYA'; }   // WEB 1153: bawaan WM = Semua project (milik sendiri + rekan)
function pjRepoAktif() { return pjDaftarPilih() === 'LAIN'; }
function pjRepoPakai() { return pjDaftarPilih() !== 'SAYA'; }
function pjMilik(v) { PJ.milik = v; pjDaftarGambar(); if (v !== 'SAYA') { pjRepoMuat(); } }
async function pjRepoMuat() {
  var c = CA[caKunci('proyek_repo_daftar', {})];
  if (!PJ.repo && c && c.r && c.r.kode_hasil === 'OK') { PJ.repo = c.r.data.project; pjDaftarGambar(); }
  var r = await ambil('proyek_repo_daftar', {});
  if (!el('pjWadah') || PJ.id || !pjRepoPakai()) { return; }
  if (r.kode_hasil !== 'OK') { if (!PJ.repo) { PJ.repoGalat = pesanHasil(r).teks; pjDaftarGambar(); } return; }
  PJ.repoGalat = '';
  if (JSON.stringify(r.data.project) !== JSON.stringify(PJ.repo) || el('pjWadah').querySelector('.sk')) { PJ.repo = r.data.project; pjDaftarGambar(); }
}
async function pjDaftarMuat() {
  var w = el('pjWadah'); if (!w) { return; }
  if (pjRepoAktif()) { if (!PJ.repo) { w.innerHTML = pjRangka(); pjMasuk(); } else { pjDaftarGambar(); } pjRepoMuat(); return; }
  var c = CA[caKunci('proyek_daftar', {})];
  if (pjRepoPakai()) { pjRepoMuat(); }
  if (c && c.r && c.r.kode_hasil === 'OK' && !(c.wajib && PJ.daftar)) { PJ.daftar = c.r.data.project; pjDaftarGambar(); } else if (PJ.daftar) { pjDaftarGambar(); } else { w.innerHTML = pjRangka(); pjMasuk(); }
  var ps = khStaff() ? ambil('proyek_menunggu', {}) : null, r = await ambil('proyek_daftar', {}), m = ps ? await ps : null;
  if (!el('pjWadah') || PJ.id || pjRepoAktif()) { return; }
  if (r.kode_hasil !== 'OK') { if (!PJ.daftar) { el('pjWadah').innerHTML = '<div class="kartu"><p class="m">' + esc(pesanHasil(r).teks) + '</p></div>'; } return; }
  var tua = JSON.stringify([PJ.daftar, PJ.menunggu]); PJ.daftar = r.data.project; PJ.menunggu = m && m.kode_hasil === 'OK' ? m.data.menunggu : (PJ.menunggu || []);
  if (JSON.stringify([PJ.daftar, PJ.menunggu]) !== tua || el('pjWadah').querySelector('.sk')) { pjDaftarGambar(); }
}
function pjSaring(v) { PJ.saring = v; pjDaftarGambar(); }
/* Kartu daftar Project: progress (dua bar bertumpuk: Overall dan s.d. Minggu Ini; tooltip saat hover) dan foto anggota Project Team (penanda Leader/Anggota; nama dan posisi pada tooltip) */
function pjKProg(pr) {
  if (!pr) { return ''; }
  var maks = Math.max(100, +pr.overall || 0, +pr.sampai_minggu_ini || 0);
  var baris = function (nama, v, kls) {
    var ada = v !== null && v !== undefined, tip = nama + ': ' + (ada ? pjPct(v) : 'N/A');
    var lebih = ada && v > 100 + 1e-9;   // melewati 100%: skala (sama untuk kedua bar) diperlebar dan garis 100% digambar
    return '<div class="dk-pt dk-tip" data-tip="' + esc(tip) + '" aria-label="' + esc(tip) + '"><span class="dk-ptn">' + esc(nama) + '</span><span class="dk-pbar"><i class="' + kls + pjWarnaPr(v) + '" style="width:' + (ada ? Math.max(0, v) / maks * 100 : 0) + '%"></i>' + (lebih ? '<u class="dk-100" style="left:' + (100 / maks * 100) + '%"></u>' : '') + '</span><b>' + esc(pjPct(v)) + '</b></div>';
  };
  return '<div class="dk-pks">' + baris(tt('s.d. Minggu Ini'), pr.sampai_minggu_ini, 's') + baris(tt('Overall'), pr.overall, 'o') + '</div>';
}
function pjKTim(tim) {
  if (!tim || !tim.length) { return ''; }
  return '<div class="dk-kf">' + tim.map(function (r) {
    var ld = r.peran === 'LEADER', pos = ld ? 'Leader' : tt('Anggota'), tip = r.nama + ' · ' + pos + (r.tipe === 'STUDENT' ? ' · Student' : r.tipe === 'EMPLOYEE' ? ' · Employee' : '');
    return '<span class="dk-av dk-tip dk-kfa" data-tip="' + esc(tip) + '" aria-label="' + esc(tip) + '">' + fotoAvt(awalNama(r.nama), {id: r.person_id, ada_foto: r.ada_foto, jk: r.jk}) +
      '<span class="pj-pn ' + (ld ? 'pj-pl' : 'pj-pm') + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ld ? IB_IKON.jadikanLeader : '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>') + '</svg></span></span>';
  }).join('') + '</div>';
}
var PJ_URUT = ['READY_FOR_COMPLETION', 'ON_PROGRESS', 'NOT_STARTED', 'INACTIVE', 'COMPLETED'];
function pjGrupBuka(k) {   // Nonaktif dan Selesai tertutup secara bawaan (kecuali Selesai saat filter "Selesai"); pilihan pengguna diingat selama sesi
  var l = PJ.lipat || {}; if (l[k] !== undefined) { return !l[k]; }
  return !(k === 'INACTIVE' || (k === 'COMPLETED' && PJ.saring !== 'SELESAI'));
}
function pjLipat(k) { PJ.lipat = PJ.lipat || {}; PJ.lipat[k] = pjGrupBuka(k); pjDaftarGambar(); }
/* Web 1194: Project milik sendiri selalu di atas; di dalam tiap bagian, yang perlu tindakan dulu lalu yang terbaru. */
function pjMilikSaya(p) { return p.hak !== 'REPO' && (!!p.peran_saya || p.hak === 'PEMILIK'); }
function pjBanding(x, y) {
  return (pjMilikSaya(y) - pjMilikSaya(x)) || ((TND_P || {})[y.id] ? 1 : 0) - ((TND_P || {})[x.id] ? 1 : 0) ||
    String(y.urut || '').localeCompare(String(x.urut || '')) || String(x.nama).localeCompare(String(y.nama), 'id');
}
function pjGrupHtml(daftar) {
  var g = {}, h = '';
  PJ_URUT.forEach(function (k) { g[k] = []; });
  daftar.forEach(function (p) { (g[p.status] || g.NOT_STARTED).push(p); });
  PJ_URUT.forEach(function (k) {
    var a = g[k]; if (!a.length) { return; }
    a.sort(pjBanding);
    var buka = pjGrupBuka(k), lipat = (k === 'INACTIVE' || k === 'COMPLETED'), t = esc(tt(PJ_STATUS[k][0])) + ' <span class="dk-gn">' + a.length + '</span>';
    h += '<div class="dk-sec">' + (lipat ? '<button type="button" class="dk-gh dk-gl' + (buka ? ' buka' : '') + '" aria-expanded="' + buka + '" onclick="pjLipat(\'' + k + '\')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>' + t + '</button>' : '<div class="dk-gh">' + t + '</div>');
    if (buka) { h += '<div class="pj-g">' + a.map(pjKartu).join('') + '</div>'; }
    h += '</div>';
  });
  return h;
}
function pjJmlAnggota(p) { return Math.max(0, (Number(p && p.jumlah_anggota) || 0) - (p && p.leader ? 1 : 0)); }   // Web 1275: Leader tidak dihitung sebagai anggota
function pjKartu(p) {
  var sub = [];
  if (p.category) { sub.push(esc(p.category)); }
  sub.push(esc(tt('Leader')) + ': ' + (p.leader ? esc(p.leader.nama) : '<b>' + esc(tt('belum ada')) + '</b>'));
  if (pjJmlAnggota(p)) { sub.push(pjJmlAnggota(p) + ' ' + esc(tt('anggota'))); }
  var tanda = '';
  var lain = p.hak === 'REPO';
  if (lain) { tanda += '<span class="pn-chip pn-k0">' + esc(tt('Hanya lihat')) + '</span>'; }
  if (p.butuh_leader && !lain) { tanda += '<span class="pn-chip pn-k1">' + esc(tt('Butuh Leader')) + '</span>'; }
  if (p.menunggu && !lain) { tanda += '<span class="pn-chip pn-k1">' + p.menunggu + ' ' + esc(tt('menunggu persetujuan')) + '</span>'; }
  if (p.peran_saya) { tanda += '<span class="pn-chip pn-k0">' + esc(p.peran_saya === 'LEADER' ? 'Leader' : 'Member') + '</span>'; }
  return '<button type="button" class="kartu pj-k' + (p.status === 'INACTIVE' ? ' pj-nonaktif' : '') + '" data-pjt="' + esc(p.id) + '" onclick="pjBuka(\'' + esc(p.id) + '\')"><div class="pn-st"><h2>' + esc(p.nama) + '</h2></div>' +
    '<p class="m pj-s">' + sub.join(' · ') + '</p>' + (p.tujuan ? '<p class="pj-t">' + esc(p.tujuan) + '</p>' : '') + (tanda ? '<div class="skp-ch" style="margin-top:8px">' + tanda + '</div>' : '') + pjKProg(p.progress) + '<div class="pj-kaki">' + pjKTim(p.tim_ringkas) + '<span class="pj-kp">' + pjChip(p.status) + '</span></div></button>';
}
function pjDaftarGambar() {
  var w = el('pjWadah'); if (!w || PJ.id) { return; }
  var dariSk = !!w.querySelector('.sk');
  var repo = pjRepoAktif(), pilih = pjDaftarPilih();
  if (pilih === 'SEMUA' && !PJ.daftar) { return; }   // kerangka tetap tampil sampai Project saya termuat
  var semua = (repo ? PJ.repo : PJ.daftar) || [];
  if (pilih === 'SEMUA') { var punya = {}; semua.forEach(function (p) { punya[p.id] = 1; }); semua = semua.concat((PJ.repo || []).filter(function (p) { return !punya[p.id]; })); }
  var ada = semua.filter(function (p) { return PJ.saring === 'SEMUA' ? true : PJ.saring === 'SELESAI' ? !pjTerbuka(p) : pjTerbuka(p); });
  var kep = '<div class="kartu pj-lh pj-1b"><div class="pn-st"><h2>' + esc(tt('Project')) + '</h2><span class="grow"></span>' +
    (pjRepoBoleh() ? ddHtml(tt('Daftar'), [['SEMUA', tt('Semua project')], ['SAYA', tt('Project saya')], ['LAIN', tt('Project lain')]], pilih, 'pjMilik') : '') +
    ddHtml(tt('Tampilkan'), [['TERBUKA', tt('Terbuka')], ['SELESAI', tt('Selesai')], ['SEMUA', tt('Semua')]], PJ.saring, 'pjSaring') +
    (khStaff() ? '<button type="button" class="pj-tm" onclick="pjBuatBuka()">+ ' + esc(tt('Buat Project')) + '</button>' : '') + '</div></div>';
  var menunggu = '';
  if (khStaff() && ((PJ.menunggu || []).length || (TND.project || 0) > 0)) {   // Index 665: keputusan persetujuan Project kini di menu Approval; di sini tinggal pintasan
    menunggu = '<div class="kartu perlu"><div class="pn-st"><h2>' + esc(tt('Menunggu persetujuan Anda')) + '</h2><span class="grow"></span><button type="button" onclick="apBuka(\'PRJ\')">' + esc(tt('Buka di Approval')) + '</button></div>' +
      '<p class="m">' + esc(tt('Persetujuan Project dikumpulkan di menu Approval.')) + '</p></div>';
  }
  if (repo) {
    menunggu = '<div class="kartu"><p class="m">' + esc(tt('Project rekan sebagai referensi. Anda hanya dapat melihat; unduhan hanya untuk Laporan Akhir yang sudah disetujui.')) + '</p></div>';
    if (!PJ.repo) { w.innerHTML = kep + menunggu + '<div class="kartu"><p class="m">' + esc(PJ.repoGalat || tt('Memuat…')) + '</p></div>'; pjMasuk(dariSk); return; }
  }
  // WEB 1154: di "Semua project", Project sendiri selalu di atas, lalu Project lain (masing-masing tetap dikelompokkan per status)
  var punyaku = ada.filter(function (p) { return p.hak !== 'REPO'; }), lain = ada.filter(function (p) { return p.hak === 'REPO'; });
  var judulMilik = function (t) { return '<div class="pj-milik">' + esc(tt(t)) + '</div>'; };
  var isiDaftar = pilih === 'SEMUA' && punyaku.length && lain.length ? judulMilik('Project saya') + pjGrupHtml(punyaku) + judulMilik('Project lain') + pjGrupHtml(lain) : pjGrupHtml(ada);
  w.innerHTML = kep + menunggu + (ada.length ? isiDaftar : '<div class="kartu"><p class="m">' + esc(semua.length ? tt('Tidak ada Project pada pilihan ini.') : tt('Belum ada Project.')) + '</p></div>');
  pjMasuk(dariSk); pjTandaTindakan(); if (typeof fotoMuat === 'function') { fotoMuat(); } dkLhUkur();
}
/* peralihan daftar ↔ detail: halaman lama bergeser keluar dan memudar, halaman baru masuk dari sisi yang berlawanan, kartunya muncul bergantian */
function pjKurang() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches); }
function pjPindah(arah, set) {   // arah: 'maju' (daftar → detail) atau 'mundur' (detail → daftar)
  var w = el('pjWadah'); if (PJ.pindah) { return; }
  if (arah === 'maju') { PJ.y = window.scrollY || window.pageYOffset || 0; }   // Index 507: ingat posisi daftar
  var pulih = function () { if (arah === 'mundur') { var y = PJ.y; PJ.y = 0; ypPulihMulai(y); } };
  var lanjut = function () { PJ.pindah = false; PJ.masuk = arah; window.scrollTo(0, 0); set(); if (PJ.id) { pjDetailMuat(); } else { pjDaftarMuat(); pulih(); } };
  if (!w || !w.animate || pjKurang()) { PJ.masuk = ''; set(); tampilProject(); pulih(); return; }
  PJ.pindah = true;
  var k = w.animate([{opacity: 1, transform: 'none'}, {opacity: 0, transform: 'translateX(' + (arah === 'maju' ? -36 : 36) + 'px) scale(.99)'}], {duration: 190, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards'});
  k.finished.then(function () { k.cancel(); lanjut(); }, function () { try { k.cancel(); } catch (x) { /* abaikan */ } lanjut(); });
}
function pjMasuk(halus) {   // dipanggil tiap kali isi pjWadah digambar; hanya beranimasi bila baru berpindah (atau menggantikan kerangka)
  var a = PJ.masuk; PJ.masuk = ''; var w = el('pjWadah');
  if ((!a && !halus) || !w || !w.animate || pjKurang()) { return; }
  var dx = a === 'maju' ? 44 : (a === 'mundur' ? -44 : 0), E = 'cubic-bezier(.22,1,.36,1)', n = [];
  Array.prototype.forEach.call(w.children, function (c) { if (c.classList.contains('pj-g')) { Array.prototype.forEach.call(c.children, function (x) { n.push(x); }); } else { n.push(c); } });
  n.forEach(function (c, i) {
    c.animate([{opacity: 0, transform: 'translate(' + dx + 'px,' + (dx ? 0 : 10) + 'px) scale(.985)'}, {opacity: 1, transform: 'none'}], {duration: 520, delay: Math.min(i, 7) * 55, easing: E, fill: 'backwards'});
  });
}
/* Web 1137: sorotan sementara bagian yang dimaksud konteks Task. Dipanggil tiap kali detail/Gantt digambar; bertahan 4 detik sejak pertama terlihat. */
function pjSorot() {
  var s = PJ.sorot, w = el('pjWadah'); if (!s || !w) { return; }
  if (s.pid !== PJ.id || Date.now() > s.batas) { PJ.sorot = null; return; }
  var t = null;
  if (!s.aid) { t = w.querySelector('.pj-hd[data-pjt]'); }
  else if (PJ.ren && PJ.ren.project_id === PJ.id) { t = w.querySelector('#pjRenW tr[data-akt="' + s.aid + '"]') || w.querySelector('#pjRenW .kartu'); }
  if (!t) { return; }
  t.classList.add('pj-sorot');
  if (s.mulai) { return; }
  s.mulai = true; s.batas = Date.now() + 4000;
  setTimeout(function () { var x = el('pjWadah') && el('pjWadah').querySelector('.pj-sorot'); if (x && s.aid) { x.scrollIntoView({block: 'center', inline: 'nearest', behavior: pjKurang() ? 'auto' : 'smooth'}); } }, 700);
  setTimeout(function () { if (PJ.sorot === s) { PJ.sorot = null; } Array.prototype.forEach.call(document.querySelectorAll('.pj-sorot'), function (x) { x.classList.remove('pj-sorot'); }); }, 4000);
}
function pjBuka(id) { pjPindah('maju', function () { PJ.id = id; PJ.det = null; PJ.ren = null; }); }
function pjKembali() { pjPindah('mundur', function () { PJ.id = ''; PJ.det = null; PJ.ren = null; }); }
async function pjDetailMuat() {
  var w = el('pjWadah'); if (!w) { return; }
  var id = PJ.id, d0 = {project_id: id}, c = CA[caKunci('proyek_detail', d0)];
  if (c && c.r && c.r.kode_hasil === 'OK') { PJ.det = c.r.data; pjDetailGambar(); }
  else { w.innerHTML = '<div class="kartu pj-hd"><div class="pj-hr">' + pjIb('kembali', 'Daftar', 'pjKembali()') + '<div class="pj-hn" style="flex:1">' + skB('40%', 20) + skB('70%', 12) + '</div></div></div>' + skKartu(skB('40%', 20) + skB('90%', 12) + skB('60%', 12)) + skKartu(skB('30%', 18) + skB('100%', 48, ';border-radius:14px') + skB('100%', 48, ';border-radius:14px')); pjMasuk(); }
  var r = await ambil('proyek_detail', d0);
  if (PJ.id !== id || !el('pjWadah')) { return; }
  if (r.kode_hasil !== 'OK' && typeof pjArsip === 'function' && pjArsip()) { var x = ((AR.d || {}).project || []).filter(function (p) { return p.id === id; })[0]; if (x && !PJ.det) { el('pjWadah').innerHTML = arProjectDetil(x); } return; }   // CH-242: cadangan bila server belum mengizinkan
  if (r.kode_hasil !== 'OK') { el('pjWadah').innerHTML = '<div class="kartu pj-hd"><div class="pj-hr">' + pjIb('kembali', 'Daftar', 'pjKembali()') + '<div class="pj-hn"><p class="m">' + esc(pesanHasil(r).teks) + '</p></div></div></div>'; return; }
  if (JSON.stringify(r.data) !== JSON.stringify(PJ.det) || el('pjWadah').querySelector('.sk')) { PJ.det = r.data; pjDetailGambar(); }
}
function pjTglTeks(s) { return s ? esc(String(s).slice(0, 10)) : '–'; }
function pjTimBaris(d, r) {
  var chip = r.status === 'MENUNGGU' ? '<span class="pn-chip pn-k1">' + esc(tt('Menunggu persetujuan')) + '</span>' : r.status === 'DITOLAK' ? '<span class="pn-chip pn-k0">' + esc(tt('Ditolak')) + '</span>' : r.berlaku_sampai ? '<span class="pn-chip pn-k0">' + esc(tt('Keluar')) + '</span>' : '';
  var menu = [], tbh = function (ik, teks, js) { menu.push([ik, teks, js]); }, q = "('" + esc(r.person_id) + "')";   // CH-243: semua aksi anggota lewat menu titik tiga
  if (!r.berlaku_sampai) {   // CH-239/240: tetap di Project sampai selesai
    var lama = r.tetap_sampai === undefined, ldr = r.peran === 'LEADER', ts = lama ? (ldr ? d.tetap_sampai : '') : r.tetap_sampai, bs = lama ? (ldr && d.bisa_tetap) : r.bisa_tetap;
    if (ts) { chip += '<span class="pn-chip pn-k1 pj-ttp">' + esc(tt(ldr ? 'Tetap Leader' : 'Tetap Member') + ' ' + tt('s.d.') + ' ' + pjTglK(ts) + ' ' + ts.slice(0, 4)) + '</span>'; }
    if (bs && ts) { tbh('ubah', ldr ? 'Ubah batas tetap Leader' : 'Ubah batas tetap Member', 'pjTetapBuka' + q); tbh('batal', ldr ? 'Batalkan tetap Leader' : 'Batalkan tetap Member', 'pjTetapCabut' + q); }
    else if (bs) { tbh('selesai', ldr ? 'Tetap Leader' : 'Tetap Member', 'pjTetapBuka' + q); }
  }
  if (d.bisa_ubah_tim && !r.berlaku_sampai && r.status !== 'DITOLAK' && r.peran !== 'LEADER') { tbh('jadikanLeader', 'Jadikan Leader', 'pjLeaderBuka' + q); tbh('keluarkan', 'Keluarkan', 'pjKeluarBuka' + q); }
  if (r.bisa_putus) { tbh('selesai', 'Putuskan permohonan', 'pjPutusBukaDetail' + q); }
  if (r.bisa_tarik) { tbh('keluarkan', 'Tarik anggota', 'pjTarikBuka' + q); }
  // CH-254: Project Ditunda dicantumkan di sertifikat Student (dicentang Staff pemilik sebelum sertifikat terbit)
  if (r.di_sertifikat) { chip += '<span class="pn-chip pn-k2">' + esc(tt('Di sertifikat')) + '</span>'; }
  if (r.bisa_cantum) { tbh('sertifikat', r.di_sertifikat ? 'Batal cantumkan di sertifikat' : 'Cantumkan di sertifikat', 'pjCantumBuka' + q); }
  PJ.mnAng = PJ.mnAng || {}; if (menu.length || !r.berlaku_sampai) { PJ.mnAng[r.person_id] = menu; }
  var aksi = menu.length ? '<button type="button" class="pj-mx" aria-haspopup="menu" aria-label="' + esc(tt('Aksi anggota')) + ' ' + esc(r.nama) + '" onclick="pjAngMenu(event' + ",'" + esc(r.person_id) + "')\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"5\" cy=\"12\" r=\"1.8\"/><circle cx=\"12\" cy=\"12\" r=\"1.8\"/><circle cx=\"19\" cy=\"12\" r=\"1.8\"/></svg></button>" : '';
  var ld = r.peran === 'LEADER', pot = '<span class="pj-pn ' + (ld ? 'pj-pl' : 'pj-pm') + '" title="' + esc(ld ? 'Leader' : tt('Anggota')) + '" aria-label="' + esc(ld ? 'Leader' : tt('Anggota')) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ld ? IB_IKON.jadikanLeader : '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>') + '</svg></span>';
  return '<div class="pj-mc"><div class="pj-av">' + fotoAvt(awalNama(r.nama), {id: r.person_id, ada_foto: r.ada_foto, jk: r.jk}) + pot + '</div><div><b>' + esc(r.nama) + '</b> <span class="m">' + (r.tipe === 'STUDENT' ? 'Student' : r.tipe === 'EMPLOYEE' ? 'Employee' : '') + '</span><div class="m pj-ms">' + esc(r.peran === 'LEADER' ? 'Leader' : 'Member') + ' · ' + esc(tt('Staff')) + ': ' + esc(r.pengampu.nama || '–') + '</div></div>' + (chip ? '<div class="pj-mk">' + chip + '</div>' : '') + aksi + '</div>';
}
function pjAngMenu(ev, pid) {
  ev.stopPropagation(); var ada = el('pjMenu'), sama = ada && ada.getAttribute('data-id') === pid; pjMenuTutup(); if (sama) { return; }
  var b = ev.currentTarget, r = b.getBoundingClientRect(), m = document.createElement('div'); m.id = 'pjMenu'; m.className = 'pj-mn'; m.setAttribute('role', 'menu'); m.setAttribute('data-id', pid);
  m.innerHTML = ((PJ.mnAng || {})[pid] || []).map(function (x) { return '<button type="button" role="menuitem" onclick="pjMenuTutup();' + x[2] + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + IB_IKON[x[0]] + '</svg>' + esc(tt(x[1])) + '</button>'; }).join('');
  document.body.appendChild(m);
  var w = m.offsetWidth, h = m.offsetHeight, x = Math.max(8, Math.min(window.innerWidth - w - 8, r.right - w)), y = r.bottom + 6; if (y + h > window.innerHeight - 8) { y = Math.max(8, r.top - h - 6); }
  m.style.left = x + 'px'; m.style.top = y + 'px';
  setTimeout(function () { document.addEventListener('click', pjMenuTutup); document.addEventListener('keydown', pjMenuKey); window.addEventListener('resize', pjMenuTutup); }, 0);
}
function pjDetailGambar() {
  var w = el('pjWadah'), d = PJ.det; if (!w || !d) { return; }
  var arsip = typeof pjArsip === 'function' && pjArsip(); if (arsip) { d = arPjDetail(d); }   // CH-242
  var pr = d.progress || {}, bl = d.baseline || {}, baris = function (k, v) { return '<div class="pj-r"><span class="m">' + esc(k) + '</span><span>' + v + '</span></div>'; };
  var kep = '<div class="kartu pj-hd" data-pjt="' + esc(d.id || PJ.id) + '"><div class="pj-hr">' + pjIb('kembali', 'Daftar', arsip ? 'arKembaliDt()' : 'pjKembali()') +
    '<div class="pj-hn"><h2>' + esc(d.nama) + '</h2>' + (d.tujuan ? '<p class="pj-t" title="' + esc(d.tujuan) + '">' + esc(d.tujuan) + '</p>' : '') + '</div>' +
    '<div class="pj-ha">' + pjChip(d.status) + (d.hanya_lihat ? '<span class="pn-chip pn-k0">' + esc(tt('Hanya lihat')) + '</span>' : '') + (d.butuh_leader ? '<span class="pn-chip pn-k1">' + esc(tt('Butuh Leader')) + '</span>' : '') + (d.bisa_ubah_info ? pjIb('ubah', 'Ubah judul dan tujuan', 'pjInfoBuka()') : '') + (arsip && !d.hanya_lihat ? '<button type="button" style="margin:0" onclick="inaKerjakan(\'' + esc(d.id || PJ.id) + '\')">' + esc(tt('Kerjakan Project')) + '</button>' : '') +
    (d.bisa_selesai ? pjIb('selesai', 'Selesaikan Project', 'pjSelesaiBuka()', true) : '') + (d.bisa_batal_selesai ? pjIb('batalSelesai', 'Batalkan penyelesaian', 'pjBatalSelesaiBuka()') : '') +
    ((d.aksi_status || []).indexOf('INACTIVE') >= 0 ? pjIb('jeda', 'Nonaktifkan Project', 'pjNonaktifBuka()') : '') + ((d.aksi_status || []).indexOf('AKTIF_KEMBALI') >= 0 ? pjIb('lanjut', 'Aktifkan kembali', 'pjAktifBuka()', true) : '') + '</div></div></div>' +
    (d.status === 'INACTIVE' && d.alasan_inactive ? '<div class="pj-bn"><b>' + esc(tt(d.alasan_inactive.jenis === 'POSTPONED' ? 'Ditunda' : 'Dibatalkan')) + '</b> · ' + esc(d.alasan_inactive.alasan) + ((d.tim || []).some(function (r) { return r.bisa_cantum && !r.di_sertifikat; }) ? '<br><span class="m">' + esc(tt('Agar nama Project ini tercantum di sertifikat Student, buka menu titik tiga di namanya.')) + '</span>' : '') + '</div>' : '') + pjBukaHtml(d) + pjRekanBanner(d);   // CH-234
  var ring = '<div class="kartu"><div class="pn-st"><h2>' + esc(tt('Ringkasan')) + '</h2>' + ((d.status === 'NOT_STARTED' || d.status === 'ON_PROGRESS') && d.deadline ? '<span class="grow"></span>' + tkCdHtml(d.deadline, true) : '') + '</div>' +
    baris(tt('Kategori'), esc(d.category || '–')) + baris(tt('Staff pemilik'), esc(d.pemilik.nama)) + ((d.rekan || []).length ? baris(tt('Staff rekan'), d.rekan.map(function (x) { return esc(x.nama) + (x.status === 'MENUNGGU' ? ' <span class="m">(' + esc(tt('menunggu')) + ')</span>' : ''); }).join(', ')) : '') + baris('Leader', d.leader ? esc(d.leader.nama) : '–') + baris(tt('Anggota aktif'), String(pjJmlAnggota(d))) +
    baris(tt('Activity'), String(d.jumlah_activity || 0)) + baris(tt('Timeline Project'), bl && bl.mulai ? pjTglTeks(bl.mulai) + ' → ' + pjTglTeks(bl.selesai) : '–') +
    '<div class="dk-rg"><span class="m">' + esc(tt('Progress')) + '</span>' + pjKProg(pr) + '</div></div>';
  var tim = '<div class="kartu"><div class="pn-st"><h2>' + esc(tt('Project Team')) + '</h2><span class="grow"></span>' + (d.bisa_ambil_alih ? '<button type="button" class="s" style="margin:0" onclick="pjAmbilAlih()">' + esc(tt('Ambil alih Leader')) + '</button>' : '') + (d.bisa_ubah_tim ? pjIb('tambahAnggota', 'Tambah anggota', 'pjTambahBuka()', true) : '') + '</div>' +
    ((function (aktif) { return aktif.length ? '<div class="pj-mg">' + aktif.map(function (r) { return pjTimBaris(d, r); }).join('') + '</div>' : null; })((d.tim || []).filter(function (r) { return !r.berlaku_sampai || r.di_sertifikat || r.bisa_cantum; }).map(function (r, i) { return {r: r, i: i}; }).sort(function (a, b) { return (a.r.peran === 'LEADER' ? 0 : 1) - (b.r.peran === 'LEADER' ? 0 : 1) || a.i - b.i; }).map(function (x) { return x.r; })) || '<p class="m">' + esc(tt('Belum ada anggota.')) + '</p>') + pjRekanHtml(d) + '</div>';
  var nanti = '<div id="pjRenW" class="pj-w">' + pjRenIsi() + '</div>';
  var dariSk = !!w.querySelector('.sk');
  w.innerHTML = kep + '<div class="pj-g pj-g0">' + ring + '<div class="pj-kol">' + tim + '<div id="pjBnW">' + (arsip ? '' : pjBanHtml(PJ.ren)) + '</div></div></div>' + nanti + '<div id="pjPyW" class="pj-c2"></div>';
  var hd = w.querySelector('.pj-hd'); if (hd) { stkPino(w, hd); if (typeof pjGwUkur === 'function') { pjGwUkur(); } }   // judul kartu lain menempel tepat di bawah header Project
  pjMasuk(dariSk); pjRenMuat(); pjPyMuat(); pjTandaTindakan(); pjSorot(); if (typeof fotoMuat === 'function') { fotoMuat(); }
}
/* ---------- pemilih orang gaya pil (sama seperti kolom Lokasi di form rencana): ketik, pilih dari daftar, tampil sebagai pil ber-x ---------- */
var PJPK = {};
function pjpMulai(id, o) { PJPK[id] = {opsi: o.opsi || [], ids: [], maks: o.maks || 0, kecuali: o.kecuali || null, saat: o.saat || null, aktif: -1, ph: o.ph || ''}; }
function pjpHtml(id, label, wajib, ket) {
  return '<label for="pjp_' + id + '">' + esc(label) + (wajib ? ' <span>*</span>' : '') + (ket ? ' <span class="m">· ' + esc(ket) + '</span>' : '') + '</label>' +
    '<div class="lok-tw"><div class="lok-ti" onclick="var n=el(\'pjp_' + id + '\');if(n){n.focus();}"><span class="lok-pl" id="pjpC_' + id + '" role="group" aria-label="' + esc(label) + '"></span>' +
    '<input id="pjp_' + id + '" type="text" maxlength="60" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="pjpD_' + id + '" oninput="pjpCari(\'' + id + '\')" onfocus="pjpCari(\'' + id + '\')" onblur="setTimeout(function(){pjpTutup(\'' + id + '\')},150)" onkeydown="pjpKey(\'' + id + '\',event)"></div>' +
    '<div class="lok-dd" id="pjpD_' + id + '" role="listbox" hidden></div></div>';
}
function pjpOrang(id, pid) { return (PJPK[id].opsi || []).filter(function (x) { return x.id === pid; })[0]; }
function pjpPenuh(id) { var p = PJPK[id]; return !!(p.maks && p.ids.length >= p.maks); }
function pjpGambar(id) {
  var p = PJPK[id], w = el('pjpC_' + id), i = el('pjp_' + id); if (!p || !w) { return; }
  w.innerHTML = p.ids.map(function (pid) {
    var x = pjpOrang(id, pid); if (!x) { return ''; }
    var tun = !x.tim_sendiri;
    return '<span class="lok-c on' + (tun ? ' tun' : '') + '">' + esc(x.nama) + (tun ? ' · ' + esc(tt('perlu persetujuan')) : '') +
      '<button type="button" class="lok-x" aria-label="' + esc(tt('Hapus')) + ' ' + esc(x.nama) + '" onmousedown="event.preventDefault()" onclick="pjpHapus(\'' + id + '\',\'' + esc(pid) + '\')">✕</button></span>';
  }).join('');
  if (i) { i.hidden = pjpPenuh(id); i.placeholder = p.ids.length ? '' : p.ph; }
  pjpCari(id, true);
}
function pjpHapus(id, pid) { var p = PJPK[id]; if (!p) { return; } p.ids = p.ids.filter(function (x) { return x !== pid; }); pjpGambar(id); var n = el('pjp_' + id); if (n && !n.hidden) { n.focus(); } if (p.saat) { p.saat(id); } }
function pjpTutup(id) { var d = el('pjpD_' + id), i = el('pjp_' + id); if (d) { d.hidden = true; } if (i) { i.setAttribute('aria-expanded', 'false'); } if (PJPK[id]) { PJPK[id].aktif = -1; } }
function pjpCari(id, jaga) {
  var p = PJPK[id], i = el('pjp_' + id), d = el('pjpD_' + id); if (!p || !i || !d) { return; }
  if (i.hidden || (jaga === true && document.activeElement !== i)) { pjpTutup(id); return; }
  var q = i.value.replace(/\s+/g, ' ').trim().toLowerCase(), pakai = {}, kec = p.kecuali ? p.kecuali() : {};
  p.ids.forEach(function (x) { pakai[x] = 1; });
  var sisa = p.opsi.filter(function (x) {
    if (pakai[x.id] || kec[x.id]) { return false; }
    if (!q) { return true; }
    return x.nama.toLowerCase().indexOf(q) >= 0 || (!x.tim_sendiri && x.pengampu && x.pengampu.nama.toLowerCase().indexOf(q) >= 0);
  });
  sisa.sort(function (a, b) { var pa = a.nama.toLowerCase().indexOf(q) === 0 ? 0 : 1, pb = b.nama.toLowerCase().indexOf(q) === 0 ? 0 : 1; return (b.saya ? 1 : 0) - (a.saya ? 1 : 0) || pa - pb || (a.nama.toLowerCase() < b.nama.toLowerCase() ? -1 : 1); });
  var h = sisa.slice(0, 60).map(function (x) { return '<div class="lok-o" role="option" data-id="' + esc(x.id) + '" onmousedown="event.preventDefault();pjpPilih(\'' + id + '\',\'' + esc(x.id) + '\')">' + esc(x.nama) + (x.tim_sendiri ? '' : ' <span class="m">· ' + esc(tt('tim')) + ' ' + esc(x.pengampu.nama) + ' · ' + esc(tt('perlu persetujuan')) + '</span>') + '</div>'; }).join('');
  if (!h) { h = '<div class="lok-k">' + esc(q ? tt('Tidak ada hasil') : tt('Tidak ada pilihan lagi.')) + '</div>'; }
  d.innerHTML = h; d.hidden = false; ddLihat(d); i.setAttribute('aria-expanded', 'true'); p.aktif = q && sisa.length ? 0 : -1;
  if (q && d.firstChild && sisa.length) { d.firstChild.classList.add('on'); }
}
function pjpPilih(id, pid) {
  var p = PJPK[id], i = el('pjp_' + id), kec = p && p.kecuali ? p.kecuali() : {}; if (!p || p.ids.indexOf(pid) >= 0 || kec[pid] || pjpPenuh(id)) { return; }
  p.ids.push(pid); if (i) { i.value = ''; } var g = el('pjGalat'); if (g) { g.textContent = ''; }
  pjpGambar(id); pjpTutup(id); if (p.saat) { p.saat(id); } if (i && !i.hidden) { i.focus(); }
}
function pjpKey(id, e) {
  var p = PJPK[id], i = e.target; if (!p) { return; }
  var os = Array.prototype.slice.call(document.querySelectorAll('#pjpD_' + id + ' .lok-o')), dd = el('pjpD_' + id);
  var tanda = function () { os.forEach(function (o, n) { o.classList.toggle('on', n === p.aktif); }); if (os[p.aktif]) { os[p.aktif].scrollIntoView({block: 'nearest'}); } };
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault(); if (dd && dd.hidden) { pjpCari(id); os = Array.prototype.slice.call(document.querySelectorAll('#pjpD_' + id + ' .lok-o')); }
    if (!os.length) { return; }
    p.aktif = e.key === 'ArrowDown' ? Math.min(os.length - 1, p.aktif + 1) : Math.max(0, p.aktif - 1); tanda(); return;
  }
  if (e.key === 'Enter') { e.preventDefault(); if (os[p.aktif]) { pjpPilih(id, os[p.aktif].getAttribute('data-id')); } return; }
  if (e.key === 'Escape') { if (dd && !dd.hidden) { e.stopPropagation(); pjpTutup(id); } return; }
  if (e.key === 'Backspace' && i.value === '' && i.selectionStart === 0 && i.selectionEnd === 0) {   // kolom kosong: pil terakhir kembali menjadi teks agar bisa diganti
    var akhir = p.ids[p.ids.length - 1], x = akhir && pjpOrang(id, akhir); if (!x) { return; }
    e.preventDefault(); p.ids.pop(); i.value = x.nama; pjpGambar(id); i.focus(); try { i.setSelectionRange(i.value.length, i.value.length); } catch (z) { /* abaikan */ }
    pjpCari(id); if (p.saat) { p.saat(id); }
  }
}
/* dialog Project: dari kerangka ke formulir dengan tinggi kotak yang bergerak mulus dan isi yang muncul bertahap */
function pjDlgMasuk(html) {
  var d = el('dlg'), k = d && d.firstElementChild, h0 = k ? k.offsetHeight : 0;
  dlg('<div class="pj-in">' + html + '</div>');
  k = el('dlg') && el('dlg').firstElementChild; if (!k || !h0 || (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches)) { return; }
  var h1 = k.offsetHeight; if (Math.abs(h1 - h0) < 4) { return; }
  k.style.height = h0 + 'px'; k.style.overflow = 'hidden'; k.style.transition = 'none'; void k.offsetHeight;
  k.style.transition = 'height .34s cubic-bezier(.22,1,.36,1)'; k.style.height = h1 + 'px';
  setTimeout(function () { if (k) { k.style.height = ''; k.style.overflow = ''; k.style.transition = ''; } }, 380);
}
/* dialog: buat Project */
async function pjOpsiMuat() { var r = await ambil('proyek_opsi', {}); if (r.kode_hasil === 'OK') { PJ.opsi = r.data; } return r; }
