/* TEMPS-Web | js/app/05-task.js | dipecah dari Index.html v860 (baris 4776-5431) | Web 861 | 7 Des 2026 */
/* ---------- T4.17 (Index 470): menu Task, Tahap A (daftar, detail, buat, progress, catatan) ---------- */
var TK = {saring: 'SEMUA', jenis: 'SEMUA', tab: 'TASK', tabAuto: true, lipat: {}, peran: 'SEMUA', cari: '', daftar: null, id: '', det: null, opsi: null, opsiMode: '', ketukan: '', masuk: '', pindah: false, prog: null};
var TK_ST = {NOT_STARTED: ['Berjalan', 'pn-k2'], ON_PROGRESS: ['Berjalan', 'pn-k2'], DONE: ['Selesai', 'pn-k3'], CANCELLED: ['Dibatalkan', 'pn-k0']};   // Index 531 hirarki warna: hijau berjalan, biru final, abu batal
var TK_JN = {TASK: 'Task', FOLLOW_UP: 'Follow Up', PEER: 'Peer Task', SELF: 'Pengingat'};   // 21 Nov: istilah 'Task pribadi' diganti 'Pengingat' di semua tampilan
var TK_RW = {DIBUAT: 'Task dibuat', PROGRESS: 'Progress berubah', STATUS: 'Status berubah', ASSIGNEE_TAMBAH: 'Penerima ditambah', ASSIGNEE_KELUAR: 'Penerima keluar', PENGELOLA: 'Staff pengampu berganti', SUB_TAMBAH: 'Sub-task ditambah', SUB_PROGRESS: 'Progress Sub-task', SUB_BATAL: 'Sub-task dibatalkan', JUDUL: 'Judul diubah', DESKRIPSI: 'Deskripsi diubah', DEADLINE: 'Deadline diubah', KONTEKS: 'Konteks diubah'};
function tkChip(s) { return pjChipX(TK_ST, s); }
function tkBolehBuat() { return MODE !== 'ADMINISTRATOR' && MODE !== 'EXECUTIVE' && (khStaff() || khWm()); }
function tkBar(p, kls) { p = Math.max(0, Math.min(100, +p || 0)); return '<div class="tk-pb' + (kls ? ' ' + kls : '') + '" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + p + '"><i style="width:' + p + '%"></i></div>'; }
function tkAvt(o) { return '<span class="tk-av dk-tip" data-tip="' + esc(o.nama) + '" aria-label="' + esc(o.nama) + '">' + fotoAvt(awalNama(o.nama), {id: o.id, ada_foto: o.ada_foto, jk: o.jk}) + '</span>'; }
function tkAvtList(l, maks) { l = l || []; maks = maks || 5; var h = l.slice(0, maks).map(tkAvt).join(''); if (l.length > maks) { h += '<span class="tk-av tk-more" aria-label="+' + (l.length - maks) + '">+' + (l.length - maks) + '</span>'; } return '<div class="tk-avs">' + h + '</div>'; }
function tkRangka() {
  var a = skKartu('<div class="sk-hd" style="margin-bottom:8px">' + skB('18%', 20) + '<span class="sk-sp"></span>' + skB('130px', 30, ';border-radius:15px') + skB('130px', 30, ';border-radius:15px') + skB('120px', 30, ';border-radius:15px') + '</div>'), k = '', i;
  for (i = 0; i < 4; i++) { k += skKartu('<div class="sk-hd" style="margin-bottom:8px">' + skB('56%', 18) + '<span class="sk-sp"></span>' + skB('78px', 24, ';border-radius:12px') + '</div>' + skB('46%', 12) + skB('100%', 8, ';border-radius:4px;margin:14px 0 12px') + skB('34%', 28, ';border-radius:14px;margin:0')); }
  return a + '<div class="pj-g">' + k + '</div><span class="sr-only" role="status">' + esc(tt('Memuat…')) + '</span>';
}
/* Index 732: POLA SIMPAN: saat server menjawab "berhasil", layar LANGSUNG memakai data yang baru dikirim (tanpa menunggu server menyiapkan data, tanpa kerangka);
   lalu di latar aplikasi membaca data dari server secara senyap dan menyegarkan layar HANYA bila hasilnya berbeda (server tetap penentu). */
function jamSkrgWIB() { var m = rkSkrgMs(), n = new Date(m); return pjIsoMs(m) + ' ' + pad2(n.getUTCHours()) + ':' + pad2(n.getUTCMinutes()) + ':' + pad2(n.getUTCSeconds()); }
function barisDari_(daftar, dt) {   // baris daftar disamakan dengan detail (hanya kolom yang memang ada di baris)
  (daftar || []).forEach(function (t, i) { if (t && t.id === dt.id) { var b = Object.assign({}, t); Object.keys(t).forEach(function (k) { if (dt[k] !== undefined) { b[k] = dt[k]; } }); daftar[i] = b; } });
}
var TK_PATCH = {   // aturan per aksi: apa yang pasti berubah di layar dari data kiriman (yang dihitung server dikoreksi oleh pembacaan senyap)
  task_catatan: function (d, x) { d.catatan = (d.catatan || []).concat([{penulis: {id: d.saya_id, nama: (SAYA && SAYA.nama) || ''}, waktu: jamSkrgWIB(), teks: x.teks}]); },
  task_ubah: function (d, x) {
    if (x.deadline !== undefined) { d.deadline = x.deadline; }
    if (x.judul !== undefined) { d.judul = x.judul; }
    if (x.deskripsi !== undefined) { d.deskripsi = x.deskripsi; }
    if (x.konteks_id !== undefined) {
      var ks = ((TK.opsi && TK.opsi.konteks) || []).filter(function (k) { return k.jenis === x.konteks_jenis && k.id === x.konteks_id; })[0];
      d.konteks = x.konteks_id && ks ? {jenis: ks.jenis, id: ks.id, nama: ks.nama, project_id: ks.project_id} : (x.konteks_id ? d.konteks : null);
    }
  },
  task_progress: function (d, x) {
    var v = +x.progress; if (!(v >= 0)) { return; }
    var m = (d.assignee_semua || []).filter(function (a) { return a.id === d.saya_id && !a.keluar; })[0];
    if (d.mode === 'INDIVIDUAL' && m) { m.progress = v; } else { d.progress = v; }
    if (x.konfirmasi_selesai && tkAkanSelesai(d, v)) { d.status = 'DONE'; if (d.mode !== 'INDIVIDUAL') { d.progress = 100; } } else if (d.status === 'NOT_STARTED') { d.status = 'ON_PROGRESS'; }
  },
  task_batal: function (d, x) { d.status = 'CANCELLED'; d.alasan_cancel = x.alasan || ''; },
  task_buka_kembali: function (d) { d.status = 'ON_PROGRESS'; },
  task_sub_progress: function (d, x) { (d.sub || []).forEach(function (s) { if (s.id === x.sub_id) { s.progress = +x.progress; } }); tkHitungTerap(d); },
  task_assignee_tambah: function (d, x) {
    var orang = (TK.opsi && TK.opsi.orang) || [], hari = jamSkrgWIB().slice(0, 10), baru = (x.assignee_ids || []).map(function (pid) {
      var o = orang.filter(function (z) { return z.id === pid; })[0]; if (!o) { throw new Error('nama'); }
      var e = {id: pid, nama: o.nama, masuk: hari, keluar: '', alasan_keluar: ''}; if (d.mode === 'INDIVIDUAL') { e.progress = 0; } return e;
    });
    d.assignee_semua = (d.assignee_semua || []).concat(baru); d.assignee = (d.assignee || []).concat(baru.map(function (e) { return {id: e.id, nama: e.nama}; }));
    tkHitungTerap(d);
  },
  task_assignee_keluar: function (d, x) {
    var e = (d.assignee_semua || []).filter(function (a) { return a.id === x.person_id && !a.keluar; })[0]; if (!e) { return; }
    e.keluar = jamSkrgWIB().slice(0, 10); e.alasan_keluar = x.alasan || '';
    d.assignee = (d.assignee || []).filter(function (a) { return a.id !== x.person_id; });
    if (!d.assignee_semua.some(function (a) { return !a.keluar; })) { d.status = 'CANCELLED'; d.alasan_cancel = 'Tidak ada Assignee tersisa'; d.aksi = {}; } else { tkHitungTerap(d); }
  },
  task_sub_tambah: function (d, x) { d.sub = (d.sub || []).concat([{id: '_baru' + Date.now(), judul: x.judul, progress: 0, status: 'NOT_STARTED', alasan_batal: ''}]); tkHitungTerap(d); },
  task_sub_batal: function (d, x) { (d.sub || []).forEach(function (s) { if (s.id === x.sub_id) { s.status = 'CANCELLED'; s.alasan_batal = x.alasan || ''; } }); tkHitungTerap(d); }
};
function tkHitungTerap(d) {   // meniru aturan hitung server (tkHitung_): progress dan status Task dari Sub-task aktif, atau dari Assignee (masing-masing), atau angka manual
  if (!d || d.status === 'CANCELLED') { return; }
  var asg = (d.assignee_semua || []).filter(function (a) { return !a.keluar; }), sb = (d.sub || []).filter(function (z) { return z.status !== 'CANCELLED'; }), n, j = 0;
  if (sb.length) { n = sb.length; sb.forEach(function (z) { j += +z.progress || 0; }); }
  else if (d.mode === 'INDIVIDUAL') { n = asg.length || 1; asg.forEach(function (a) { j += +a.progress || 0; }); }
  else { n = 1; j = +d.progress || 0; }
  var st = j === 0 ? 'NOT_STARTED' : (j === 100 * n ? 'DONE' : 'ON_PROGRESS'), pr = Math.floor((2 * j + n) / (2 * n));
  pr = st === 'ON_PROGRESS' ? Math.min(99, Math.max(1, pr)) : (st === 'DONE' ? 100 : 0);
  d.progress = pr; d.status = st;
}
function tkBaruLangsung(id, x, bt, ids) {   // Task baru: detail dan baris daftar dibuat dari data kiriman; tombol aksi menyusul dari pembacaan senyap
  var o = TK.opsi || {}, sid = (o.saya && o.saya.id) || '', sn = (o.saya && o.saya.nama) || (SAYA && SAYA.nama) || ''; if (!sid || !sn) { throw new Error('saya'); }
  var orang = (o.orang || []).concat(o.staff_pengelola ? [o.staff_pengelola] : []), hari = jamSkrgWIB();
  var asg = ids.map(function (pid) {
    var z = pid === sid ? {nama: sn} : orang.filter(function (q) { return q.id === pid; })[0]; if (!z) { throw new Error('nama'); }
    var e = {id: pid, nama: z.nama, masuk: hari.slice(0, 10), keluar: '', alasan_keluar: ''}; if (x.mode === 'INDIVIDUAL') { e.progress = 0; } return e;
  });
  var ks = (o.konteks || []).filter(function (k) { return k.jenis === x.konteks_jenis && k.id === x.konteks_id; })[0];
  var d = {id: id, judul: x.judul, jenis: bt, mode: x.mode, status: 'NOT_STARTED', progress: 0, deadline: x.deadline || '', terlambat: false, selesai_terlambat: false, tanggal_selesai: '', dibuat: hari,
    creator: {id: sid, nama: sn, posisi: (SAYA && SAYA.posisi) || ''}, assignee: asg.map(function (e) { return {id: e.id, nama: e.nama}; }), peran_saya: ['PEMBUAT'].concat(ids.indexOf(sid) >= 0 ? ['ASSIGNEE'] : []),
    deskripsi: x.deskripsi || '', alasan_cancel: '', konteks: ks ? {jenis: ks.jenis, id: ks.id, nama: ks.nama, project_id: ks.project_id} : null, assignee_semua: asg, sub: [], catatan: [], riwayat: [], aksi: {}, saya_id: sid};
  var baris = {}; ['id', 'judul', 'jenis', 'mode', 'status', 'progress', 'deadline', 'terlambat', 'selesai_terlambat', 'tanggal_selesai', 'dibuat', 'creator', 'assignee', 'peran_saya'].forEach(function (k) { baris[k] = d[k]; });
  if (TK.daftar) { TK.daftar = [baris].concat(TK.daftar.filter(function (t) { return t.id !== id; })); }
  TK.det = d; TK.id = id; TK.masuk = 'maju';
}
function tkSesudah(aksi, data, r) {
  var id = (data && data.task_id) || TK.id, p = TK_PATCH[aksi], d = TK.det;
  if (p && d && d.id === id) { try { p(d, data || {}); barisDari_(TK.daftar, d); if (TK.id === id && el('tkWadah')) { tkDetailGambar(); } else if (el('tkList')) { tkDaftarGambar(); } } catch (e) { } }
  tkCocok(id);
}
async function tkCocok(id) {   // pembacaan senyap di latar; gambar ulang hanya bila beda
  try {
    if (TK.id === id && el('tkWadah')) {
      var r = await ambil('task_detail', {task_id: id}, {langsung: true, senyap: true});
      if (r.kode_hasil === 'OK' && TK.id === id && el('tkWadah') && JSON.stringify(r.data) !== JSON.stringify(TK.det)) { TK.det = r.data; barisDari_(TK.daftar, r.data); tkDetailGambar(); }
    } else if (el('tkList')) {
      var r2 = await ambil('task_daftar', {}, {langsung: true, senyap: true});
      if (r2.kode_hasil === 'OK' && !TK.id && el('tkList') && JSON.stringify(r2.data.task) !== JSON.stringify(TK.daftar)) { TK.daftar = r2.data.task; tkDaftarGambar(); }
    }
  } catch (e) { }
}
function tampilTask() {
  el('isi').innerHTML = kepala(wsJudul('task')) + '<div id="tkWadah" class="pj-w"></div>';
  if (TK.id) { tkDetailMuat(); } else { tkDaftarMuat(); }
}
async function tkDaftarMuat() {
  var w = el('tkWadah'); if (!w) { return; }
  var c = CA[caKunci('task_daftar', {})];
  if (c && c.r && c.r.kode_hasil === 'OK' && !(c.wajib && TK.daftar)) { TK.daftar = c.r.data.task; tkDaftarGambar(); } else if (TK.daftar) { tkDaftarGambar(); } else { w.innerHTML = tkRangka(); tkMasuk(); }   // Index 733: cache basi (baru ada penulisan) tidak menimpa daftar yang sudah diperbarui dari data kiriman
  var r = await ambil('task_daftar', {});
  if (!el('tkWadah') || TK.id) { return; }
  if (r.kode_hasil !== 'OK') { if (!TK.daftar) { el('tkWadah').innerHTML = '<div class="kartu"><p class="m">' + esc(pesanHasil(r).teks) + '</p></div>'; } return; }
  var tua = JSON.stringify(TK.daftar); TK.daftar = r.data.task;
  if (JSON.stringify(TK.daftar) !== tua || el('tkWadah').querySelector('.sk')) { tkDaftarGambar(); }
}
function tkSaring(v) { TK.saring = v; tkDaftarGambar(); }
function tkSaringJenis(v) { TK.jenis = v; tkDaftarGambar(); }
function tkSaringPeran(v) { TK.peran = v; tkDaftarGambar(); }
function tkCariUbah(v) { TK.cari = v; var l = el('tkList'); if (l) { l.innerHTML = tkListHtml(); if (typeof fotoMuat === 'function') { fotoMuat(); } tkCdMulai(); } }
function tkDaftarSaring() {
  var q = String(TK.cari || '').trim().toLowerCase();
  return (TK.daftar || []).filter(function (t) {
    var s = TK.saring, pr = t.peran_saya || [];
    if (s === 'BELUM') { TK.saring = s = 'SEMUA'; }   // CH-120: filter lama "Belum mulai" dihapus
    if (s === 'BERJALAN' && t.status !== 'ON_PROGRESS' && t.status !== 'NOT_STARTED') { return false; }
    if (s === 'TERLAMBAT' && !t.terlambat) { return false; }
    if (s === 'SELESAI' && t.status !== 'DONE') { return false; }
    if (s === 'BATAL' && t.status !== 'CANCELLED') { return false; }
    if (tkTabDari(t) !== TK.tab) { return false; }   // Tahap B1: satu tab per jenis (Task, Follow Up, Peer Task, Pengingat)
    if (q) { var h = (t.judul + ' ' + (t.creator ? t.creator.nama : '') + ' ' + (t.assignee || []).map(function (a) { return a.nama; }).join(' ')).toLowerCase(); if (h.indexOf(q) < 0) { return false; } }
    return true;
  });
}
var TK_URUT = ['ON_PROGRESS', 'DONE', 'CANCELLED'];   // CH-120: Task tanpa kelompok "Belum mulai" (langsung Berjalan sejak dibuat)
function tkGrupBuka(k) {   // Selesai dan Dibatalkan tertutup secara bawaan (kecuali saat filternya dipilih); pilihan pengguna diingat selama sesi
  var l = TK.lipat || {}; if (l[k] !== undefined) { return !l[k]; }
  return !((k === 'DONE' && TK.saring !== 'SELESAI') || (k === 'CANCELLED' && TK.saring !== 'BATAL'));
}
function tkLipat(k) { TK.lipat = TK.lipat || {}; TK.lipat[k] = tkGrupBuka(k); var l = el('tkList'); if (l) { l.innerHTML = tkListHtml(); if (typeof fotoMuat === 'function') { fotoMuat(); } tkCdMulai(); } }
function tkDlPenuh(dl) { dl = String(dl || ''); return pjTgl(dl.slice(0, 10)) + ' · ' + (dl.length > 10 ? dl.slice(11, 16) : '23:59'); }   // Index 507: Ringkasan/Riwayat selalu memuat jam (tanpa jam = 23:59)
function tkWaktuTeks(w) { w = String(w || ''); return pjTgl(w.slice(0, 10)) + (w.length > 15 ? ' · ' + w.slice(11, 16) : ''); }
function tkDlTeks(dl) { dl = String(dl || ''); return pjTgl(dl) + (dl.length > 10 ? ' · ' + dl.slice(11, 16) : ''); }   // CH-123: tanggal + jam (bila ada)
function tkDlKey(d) { d = String(d || ''); return d ? (d.length > 10 ? d : d.slice(0, 10) + 'T23:59') : ''; }
function tkTenggat(t) {
  if (!t.deadline) { return '<span class="m">' + esc(tt('Tanpa deadline')) + '</span>'; }
  return '<span class="m">' + esc(tt('Deadline')) + ' ' + esc(tkDlTeks(t.deadline)) + '</span>' + (t.terlambat && !tkAsTutup(t) ? ' ' + ktTelat() : '') + '';
}
var TK_POS = {STAFF: 'Staff', EMPLOYEE: 'Employee', STUDENT: 'Student'};
function tkDibuat(c) {   // CH-121: "Dibuat oleh : Nama (Student/Employee/Staff)", rata kanan pada kartu
  if (!c || !c.nama) { return ''; }
  return esc(tt('Dibuat oleh')) + ' : ' + esc(c.nama) + (TK_POS[c.posisi] ? ' (' + esc(TK_POS[c.posisi]) + ')' : '');
}
function tkBanding(x, y) { return (tkRank(x) - tkRank(y)) || (x.deadline ? (y.deadline ? (tkDlKey(x.deadline) < tkDlKey(y.deadline) ? -1 : tkDlKey(x.deadline) > tkDlKey(y.deadline) ? 1 : 0) : -1) : (y.deadline ? 1 : 0)) || String(x.judul).localeCompare(String(y.judul), 'id'); }   // Index 509: satu pembanding untuk daftar dan urutan pra-muat detail
function tkRank(t) {   // CH-121: Untuk saya dulu, lalu Pengingat, lalu yang lain
  var pr = t.peran_saya || [];
  if (tkBaru(t)) { return -1; }   // B4: Follow Up Baru untuk Staff paling atas
  return t.jenis === 'SELF' ? 1 : (pr.indexOf('ASSIGNEE') >= 0 ? 0 : 2);
}
function tkKartuDasar(t, rm) {
  var tlt = t.terlambat && !tkAsTutup(t), kls = t.status === 'DONE' ? ' sl' : (tlt ? ' tl' : ''), nt = (TND_P || {})[t.id] || 0;   // CH-119: Task yang menunggu tindakan saya (sumber sama dengan badge menu Task)
  return '<button type="button" class="kartu pj-k tk-k' + (t.status === 'CANCELLED' ? ' pj-nonaktif' : '') + (nt > 0 ? ' pj-perlu' : '') + (tlt && (t.status === 'NOT_STARTED' || t.status === 'ON_PROGRESS') ? ' tk-late' : '') + '" data-pjt="' + esc(t.id) + '" data-tkt="' + esc(t.id) + '"' + (t.asesmen && tkTerbuka(t) ? ' data-as="1"' : '') + ' onclick="tkBuka(' + pjQ(t.id) + ')"><div class="pn-st"><h2>' + esc(t.judul) + '</h2><span class="grow"></span>' + (nt > 0 ? '<span class="pn-chip pj-tn">' + esc(tt('Tindakan')) + ' · ' + nt + '</span>' : '') + (tkMendesak(t) ? '<span class="pn-chip pj-tn">' + esc(tt('Mendesak')) + '</span>' : '') + tkChipT(t) + (t.selesai_terlambat ? '<span class="pn-chip pn-k0">' + esc(tt('Selesai telat')) + '</span>' : '') + (t.ada_tautan ? ' <span class="tk-lk" title="' + esc(tt('Catatan berisi tautan')) + '" aria-label="' + esc(tt('Catatan berisi tautan')) + '"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg></span>' : '') + '</div>' +
    '<p class="m pj-s tk-jb"><span class="pn-chip pn-k0 tk-jn tk-j-' + esc(t.jenis) + '">' + esc(tt(TK_JN[t.jenis] || t.jenis)) + '</span>' + tkFuChip(t) + '<span class="tk-ob">' + (rm ? tkOtoChip(t) + tkHanya() : (tkKe(t) || tkDibuat(t.creator))) + '</span></p>' +
    '<div class="tk-pr">' + tkBar(t.progress, kls) + '<b>' + (+t.progress || 0) + '%</b>' + ((t.status === 'NOT_STARTED' || t.status === 'ON_PROGRESS') && t.deadline && !tkAsTutup(t) ? tkCdHtml(t.deadline, true) : '') + '</div>' +
    '<div class="tk-bw' + (rm && t.asesmen ? ' tk-bwo' : '') + '"><div class="tk-td">' + tkTenggat(t) + '</div>' + (rm ? (t.asesmen ? '<button type="button" class="s tk-bn2" onclick="event.stopPropagation();tkBukaNilai()">' + esc(tt(tkOtoTombol(t))) + '</button>' : '') : tkAvtList(t.assignee)) + '</div></button>';
}
function tkTabUrut() { return khStaff() ? ['FOLLOW_UP', 'SELF', 'TASK', 'PEER'] : ['TASK', 'SELF', 'PEER', 'FOLLOW_UP']; }   // urutan tab (pemilik 21 Nov): Staff = Follow Up dari tim, Pengingat, Task untuk tim, Peer Task (Pengingat sebelum Task, Index 521); WM = Task saya, Pengingat, Peer Task, Follow Up untuk Staff (diubah pemilik 21 Nov 02:10)
function tkTabNama(k) { return (khStaff() ? {FOLLOW_UP: 'Follow Up dari tim', TASK: 'Task untuk tim', SELF: 'Pengingat', PEER: 'Peer Task'} : {TASK: 'Task saya', SELF: 'Pengingat', FOLLOW_UP: 'Follow Up untuk Staff', PEER: 'Peer Task'})[k]; }
/* Index 520: Peer Task mode MASING-MASING (INDIVIDUAL) butuh penyelesaian sendiri, jadi bagi Assignee-nya masuk tab Task (Task saya); tab Peer Task hanya memuat mode bersama (SHARED) atau tampilan Pembuat */
function tkTabDari(t) { return (t.jenis === 'PEER' && t.mode === 'INDIVIDUAL' && (t.peran_saya || []).indexOf('ASSIGNEE') >= 0) ? 'TASK' : t.jenis; }
/* Pengingat otomatis asesmen (CH-127) yang masih terbuka = perlu tindakan (mengisi asesmen), walau tidak punya penanda tindakan Task */
/* Index 521 (pemilik 21 Nov): Pengingat PRIBADI yang belum ditindaklanjuti (masih terbuka) dengan deadline H-1, hari ini, atau sudah lewat juga membuat tab Pengingat terbuka otomatis */
/* Index 523: MENDESAK (pemilik 21 Nov 09:42) = Task BELUM selesai yang batas waktunya (deadline + jam; deadline tanpa jam dianggap akhir hari 23:59) sudah lewat atau jatuh dalam 24 jam ke depan. Berlaku untuk: Task saya (WM), Follow Up dari tim (Staff), dan SEMUA Pengingat (pribadi maupun otomatis sistem), WM dan Staff. Tab berisi item mendesak terpilih otomatis dan angkanya merah; kartunya berchip merah 'Mendesak'. */
var TK_MENDESAK_MS = 24 * 3600 * 1000;
function tkDlMs(d) { var m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/.exec(String(d || '')); if (!m) { return NaN; } return m[4] ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], 0).getTime() : new Date(+m[1], +m[2] - 1, +m[3], 23, 59, 59).getTime(); }
function tkMendesak(t) {
  if (!t || !t.deadline || !tkTerbuka(t) || tkAsTutup(t)) { return false; }
  var k = tkTabDari(t); if (!(k === 'SELF' || (khStaff() ? k === 'FOLLOW_UP' : k === 'TASK'))) { return false; }
  var ms = tkDlMs(t.deadline); return !isNaN(ms) && ms <= Date.now() + TK_MENDESAK_MS;
}
function tkTabMendesak(k) { return (TK.daftar || []).some(function (t) { return tkTabDari(t) === k && tkMendesak(t); }); }
function tkPerluTab(k) { return (TK.daftar || []).some(function (t) { return tkTabDari(t) === k && tkTerbuka(t) && (((TND_P || {})[t.id] || 0) > 0 || (t.jenis === 'SELF' && !!t.asesmen && !t.asesmen.ket && !tkAsTutup(t))); }) || tkTabMendesak(k); }
function tkTabAwal() { var u = tkTabUrut(), i; for (i = 0; i < u.length; i++) { if (tkTabMendesak(u[i])) { return u[i]; } } for (i = 0; i < u.length; i++) { if (tkPerluTab(u[i])) { return u[i]; } } return u[0]; }   // 1) tab pertama (menurut urutan) yang punya item mendesak; 2) tab pertama yang punya item menunggu tindakan; 3) tab pertama
function tkTabHitung(k) { return (TK.daftar || []).filter(function (t) { return tkTabDari(t) === k && t.status !== 'DONE' && t.status !== 'CANCELLED'; }).length; }
/* Index 736: tab jenis Task bersembunyi saat gulir ke bawah (HP saja) dan muncul lagi saat gulir sedikit ke atas */
var TK_TBS = {y: 0, acc: 0, sb: false};
function tkTbAda() { var w = el('tkWadah'); return w && w.querySelector(':scope > .tb-wrap[data-tb="tk"]') ? w : null; }
function tkTbTerap() {
  var w = tkTbAda(); if (!w) { return; }
  var t = w.querySelector(':scope > .tb-wrap[data-tb="tk"]'); w.style.setProperty('--tkh', t.offsetHeight + 'px');
  if ((window.scrollY || window.pageYOffset || 0) <= 40 || window.innerWidth >= 900) { TK_TBS.sb = false; }
  w.classList.toggle('tk-sb', TK_TBS.sb);
}
function tkTbGulir() {
  var w = tkTbAda(); if (!w) { return; }
  var y = window.scrollY || window.pageYOffset || 0, d = y - TK_TBS.y; TK_TBS.y = y;
  if (window.innerWidth >= 900) { if (TK_TBS.sb) { TK_TBS.sb = false; w.classList.remove('tk-sb'); } return; }   // desktop: tab selalu lengket
  if (d * TK_TBS.acc < 0) { TK_TBS.acc = 0; } TK_TBS.acc += d;
  var s = TK_TBS.sb; if (y <= 40 || TK_TBS.acc < -8) { s = false; } else if (TK_TBS.acc > 14) { s = true; }
  if (s !== TK_TBS.sb) { TK_TBS.sb = s; w.classList.toggle('tk-sb', s); }
}
window.addEventListener('scroll', tkTbGulir, {passive: true}); window.addEventListener('resize', tkTbTerap);
function tkTabBar() {
  return tbHtml('tk', tkTabUrut().map(function (k) { var n = tkTabHitung(k); return [k, esc(tt(tkTabNama(k))) + (n ? ' <span class="tk-tn' + (tkTabMendesak(k) ? ' tk-tm' : '') + '">' + n + '</span>' : ''), true]; }), TK.tab, 'tkTab', {lepas: true, pn: 'tkList', label: tt('Jenis Task')});
}
function tkTab(k) { TK.tabAuto = false; if (TK.tab === k) { return; } TK.tab = k; tkDaftarGambar(); }   // gambar ulang: indikator tab ikut bergeser (animasi lewat TB_PREV)
function tkListHtml() {
  var ada = tkDaftarSaring(), g = {}, h = '';
  if (!ada.length) { return '<div class="kartu"><p class="m">' + esc((TK.daftar || []).length ? tt('Tidak ada Task pada pilihan ini.') : tt('Belum ada Task.')) + '</p></div>'; }   // B1: pesan kosong per tab
  TK_URUT.forEach(function (k) { g[k] = []; });
  ada.forEach(function (t) { (g[t.status] || g.ON_PROGRESS).push(t); });
  TK_URUT.forEach(function (k) {
    var a = g[k]; if (!a.length) { return; }
    a.sort(tkBanding);
    var buka = tkGrupBuka(k), lipat = (k === 'DONE' || k === 'CANCELLED'), t = esc(tt(TK_ST[k][0])) + ' <span class="dk-gn">' + a.length + '</span>';
    h += '<div class="dk-sec">' + (lipat ? '<button type="button" class="dk-gh dk-gl' + (buka ? ' buka' : '') + '" aria-expanded="' + buka + '" onclick="tkLipat(\'' + k + '\')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>' + t + '</button>' : '<div class="dk-gh">' + t + '</div>');
    if (buka) { KT_GRUP = k; h += '<div class="pj-g">' + a.map(tkKartu).join('') + '</div>'; KT_GRUP = ''; }
    h += '</div>';
  });
  return h;
}
function tkDaftarGambar() {
  var w = el('tkWadah'); if (!w || TK.id) { return; }
  var dariSk = !!w.querySelector('.sk');
  if (TK.tabAuto && TK.daftar) { TK.tab = tkTabAwal(); if (TND_SIAP) { TK.tabAuto = false; } }   // tab awal otomatis, ditentukan sekali per pembukaan menu setelah angka tindakan siap
  var kep = '<div class="kartu pj-lh pj-1b"><div class="pn-st"><h2>' + esc(tt('Task')) + '</h2><span class="grow"></span>' +
    '<input type="search" id="tkCari" class="tk-cr" placeholder="' + esc(tt('Cari Task')) + '" aria-label="' + esc(tt('Cari Task')) + '" value="' + esc(TK.cari) + '" oninput="tkCariUbah(this.value)" autocomplete="off">' +
    ddHtml(tt('Tampilkan'), [['SEMUA', tt('Semua')], ['BERJALAN', tt('Berjalan')], ['TERLAMBAT', tt('Terlambat')], ['SELESAI', tt('Selesai')], ['BATAL', tt('Dibatalkan')]], TK.saring, 'tkSaring') +
    (tkBolehBuat() ? '<button type="button" onclick="tkBuatBuka()">+ ' + esc(tt('Buat Task')) + '</button>' : '') + '</div></div>';
  w.innerHTML = kep + tkTabBar() + '<div id="tkList">' + tkListHtml() + '</div>';
  tkMasuk(dariSk); if (typeof fotoMuat === 'function') { fotoMuat(); } tkCdMulai(); dkLhUkur(); tkTbTerap();
}
function tkMasuk(halus) {
  var a = TK.masuk; TK.masuk = ''; var w = el('tkWadah');
  if ((!a && !halus) || !w || !w.animate || pjKurang()) { return; }
  var dx = a === 'maju' ? 44 : (a === 'mundur' ? -44 : 0), E = 'cubic-bezier(.22,1,.36,1)', n = [];
  Array.prototype.forEach.call(w.querySelectorAll(':scope > .kartu, :scope .pj-g > .kartu, :scope .pj-cl > .kartu'), function (c) { n.push(c); });
  n.forEach(function (c, i) { c.animate([{opacity: 0, transform: 'translate(' + dx + 'px,' + (dx ? 0 : 10) + 'px) scale(.985)'}, {opacity: 1, transform: 'none'}], {duration: 520, delay: Math.min(i, 7) * 55, easing: E, fill: 'backwards'}); });
}
function tkPindah(arah, set) {
  var w = el('tkWadah'); if (TK.pindah) { return; }
  if (arah === 'maju') { TK.y = window.scrollY || window.pageYOffset || 0; }   // Index 507: ingat posisi daftar
  var pulih = function () { if (arah === 'mundur') { var y = TK.y; TK.y = 0; ypPulihMulai(y); } };
  var lanjut = function () { TK.pindah = false; TK.masuk = arah; window.scrollTo(0, 0); set(); if (TK.id) { tkDetailMuat(); } else { tkDaftarMuat(); pulih(); } };
  if (!w || !w.animate || pjKurang()) { TK.masuk = ''; set(); tampilTask(); pulih(); return; }
  TK.pindah = true;
  var k = w.animate([{opacity: 1, transform: 'none'}, {opacity: 0, transform: 'translateX(' + (arah === 'maju' ? -36 : 36) + 'px) scale(.99)'}], {duration: 190, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards'});
  k.finished.then(function () { k.cancel(); lanjut(); }, function () { try { k.cancel(); } catch (x) { /* abaikan */ } lanjut(); });
}
function tkDariNotif(id) { POS.task = 0; TK.id = id; TK.y = 0; TK.det = null; TK.masuk = ''; buka('task'); }
function pjDariNotif(id) { POS.project = 0; PJ.id = id; PJ.y = 0; PJ.det = null; PJ.ren = null; PJ.masuk = ''; buka('project'); }
function tkBuka(id) { TK.tabAuto = false; tkLihatTandai(id); tkPindah('maju', function () { TK.id = id; TK.det = null; }); }
function tkKembali() { tkPindah('mundur', function () { TK.id = ''; TK.det = null; }); }
function tkSegar() { TK.daftar = null; TK.det = null; tampilTask(); }
/* ---- detail ---- */
async function tkDetailMuat() {
  var w = el('tkWadah'); if (!w) { return; }
  var id = TK.id, d0 = {task_id: id}, c = CA[caKunci('task_detail', d0)]; tkLihatTandai(id);
  if (c && c.r && c.r.kode_hasil === 'OK') { TK.det = c.r.data; tkDetailGambar(); }
  else if (TK.det && TK.det.id === id) { tkDetailGambar(); }   // Index 733: Task baru digambar dari data kiriman
  else { w.innerHTML = '<div class="kartu pj-hd"><div class="pj-hr">' + pjIb('kembali', 'Daftar', 'tkKembali()') + '<div class="pj-hn" style="flex:1">' + skB('40%', 20) + skB('70%', 12) + '</div></div></div><div class="pj-c2"><div class="pj-cl">' + skKartu(skB('40%', 20) + skB('90%', 12) + skB('60%', 12) + skB('100%', 10, ';border-radius:5px')) + skKartu(skB('30%', 18) + skB('100%', 44, ';border-radius:14px') + skB('100%', 44, ';border-radius:14px')) + '</div><div class="pj-cl">' + skKartu(skB('34%', 18) + skB('100%', 60, ';border-radius:14px') + skB('100%', 60, ';border-radius:14px')) + '</div></div>'; tkMasuk(); }
  var r = await ambil('task_detail', d0);
  if (TK.id !== id || !el('tkWadah')) { return; }
  if (r.kode_hasil !== 'OK') { el('tkWadah').innerHTML = '<div class="kartu pj-hd"><div class="pj-hr">' + pjIb('kembali', 'Daftar', 'tkKembali()') + '<div class="pj-hn"><p class="m">' + esc(pesanHasil(r).teks) + '</p></div></div></div>'; return; }
  if (JSON.stringify(r.data) !== JSON.stringify(TK.det) || el('tkWadah').querySelector('.sk')) { TK.det = r.data; tkDetailGambar(); }
}
function tkProgSaya(d) { var m = (d.assignee_semua || []).filter(function (a) { return a.id === d.saya_id && !a.keluar; })[0]; return d.mode === 'INDIVIDUAL' && m ? (+m.progress || 0) : (+d.progress || 0); }
/* Index 525 (aturan istilah, pemilik 21 Nov): untuk asesmen dipakai kata 'asesmen', bukan 'penilaian'. Teks lama yang tersimpan di data Pengingat otomatis asesmen (deskripsi, alasan riwayat) diganti saat ditampilkan; hanya untuk Task asesmen (d.asesmen), tidak menyentuh tulisan pengguna. */
function tkIstAsesmen(s) { return String(s == null ? '' : s).replace(/Penilaian/g, 'Asesmen').replace(/penilaian/g, 'asesmen'); }
function tkRwEvent(d) {
  var ast = !!d.asesmen;
  return (d.riwayat || []).map(function (e) {
    var w = String(e.waktu || ''), judul = tt(TK_RW[e.jenis] || e.jenis), isi = '';
    if (e.jenis === 'PROGRESS') { isi = (e.lama === '' || e.lama === null ? '–' : e.lama) + '% → ' + e.baru + '%'; }
    else if (e.jenis === 'STATUS') { isi = tt((TK_ST[e.lama] || [e.lama])[0]) + ' → ' + tt((TK_ST[e.baru] || [e.baru])[0]); }
    else if (e.jenis === 'DIBUAT') { isi = String(e.baru || ''); }
    else if (e.jenis === 'DEADLINE') { judul = e.baru ? tt('Deadline diubah menjadi') + ' ' + tkDlPenuh(e.baru) : tt('Deadline dihapus'); }
    else { isi = String(e.baru || e.lama || ''); }
    return {t: w.slice(0, 10), w: w, k: e.jenis === 'STATUS' ? 'lap' : 'lamp', judul: judul, isi: isi, oleh: e.pelaku && e.pelaku.nama ? e.pelaku.nama : '', alasan: ast ? tkIstAsesmen(e.alasan || '') : (e.alasan || '')};
  });
}
function tkTautan(teks) {   // CH-122: teks bebas dengan tautan http(s) otomatis menjadi hyperlink (aman: hanya http/https, sisanya di-escape)
  var s = String(teks === undefined || teks === null ? '' : teks), re = /https?:\/\/[^\s<>"']+/gi, h = '', i = 0, m;
  while ((m = re.exec(s)) !== null) {
    var u = m[0], ekor = '', mm = u.match(/[.,;:!?)\]}]+$/);
    if (mm) { ekor = mm[0]; u = u.slice(0, u.length - ekor.length); }
    h += esc(s.slice(i, m.index));
    if (u.length > 8) { h += '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(u) + '</a>' + esc(ekor); } else { h += esc(u + ekor); }
    i = m.index + m[0].length;
  }
  return h + esc(s.slice(i));
}
/* CH-124: daftar catatan bergulir (terbaru di bawah), ukuran kartu tetap; efek putih di tepi atas/bawah bila masih ada isi */
function tkCatUjung() {
  var b = el('tkCl'), k = el('tkCw'); if (!b || !k) { return; }
  k.classList.toggle('tk-ats', b.scrollTop > 4); k.classList.toggle('tk-abw', b.scrollTop + b.clientHeight < b.scrollHeight - 4);
}
function tkCatPosisi(lama) {
  var b = el('tkCl'); if (!b) { return; }
  b.scrollTop = (lama !== null && lama > 4) ? Math.max(0, b.scrollHeight - b.clientHeight - lama) : b.scrollHeight;
  tkCatUjung();
}
/* Web 1137: konteks di detail Task dapat diklik: membuka Project terkait dan menyorot bagian yang dimaksud (sementara). Activity butuh project_id dari server (A_151 1.22); bila belum ada, tetap teks biasa. */
function tkKonteksPid(k) { return k.jenis === 'PROJECT' ? k.id : (k.project_id || ''); }
function tkKonteksTombol(k) { return tkKonteksPid(k) ? '<button type="button" class="tk-kx" title="' + esc(tt('Buka di Project')) + '" onclick="tkBukaKonteks()"><span>' + esc(k.nama) + '</span><b aria-hidden="true">›</b></button>' : esc(k.nama); }
function tkBukaKonteks() {
  var k = TK.det && TK.det.konteks, pid = k ? tkKonteksPid(k) : ''; if (!pid) { return; }
  PJ.sorot = {pid: pid, aid: k.jenis === 'ACTIVITY' ? k.id : '', batas: Date.now() + 30000}; pjDariNotif(pid);
}
function tkBaris(k, v) { return '<div class="pj-r"><span class="m">' + esc(k) + '</span><span>' + v + '</span></div>'; }
function tkSubBatalToggle() { var d = TK.det; if (!d) { return; } TK.subBtId = TK.subBtId === d.id ? '' : d.id; tkDetailGambar(); }
function tkSubAktif(d) { return ((d && d.sub) || []).some(function (s) { return s.status !== 'CANCELLED'; }); }   // Index 772: Task yang punya Sub-task aktif: progress dihitung dari Sub-task, jadi tombol Perbarui progress Task disembunyikan
function tkDetailGambar() {
  var w = el('tkWadah'), d = TK.det; if (!w || !d) { return; }
  var a = d.aksi || {}, aktif = (d.assignee_semua || []).filter(function (x) { return !x.keluar; }), keluar = (d.assignee_semua || []).filter(function (x) { return x.keluar; });
  var kep = '<div class="kartu pj-hd" data-tkt="' + esc(d.id) + '"><div class="pj-hr">' + pjIb('kembali', 'Daftar', 'tkKembali()') +
    '<div class="pj-hn"><h2>' + esc(d.judul) + '</h2><p class="pj-t">' + esc(tt(TK_JN[d.jenis] || d.jenis)) + ' · ' + tkDibuat(d.creator) + '</p></div>' +
    '<div class="pj-ha">' + tkChipT(d) + tkOtoChip(d) + (d.asesmen ? '<button type="button" class="s tk-bn2" onclick="tkBukaNilai()">' + esc(tt(tkOtoTombol(d))) + '</button>' : '') + (d.terlambat && !tkAsTutup(d) ? '<span class="pn-chip pn-k1 tk-tl">' + esc(tt('Terlambat')) + '</span>' : '') + (d.selesai_terlambat ? '<span class="pn-chip pn-k0">' + esc(tt('Selesai terlambat')) + '</span>' : '') + (a.ubah ? pjIb('ubah', 'Ubah Task', 'tkUbahBuka()') + pjIb('kalenderPena', 'Ubah deadline', 'tkDlUbahBuka()') : '') + (a.progress && !tkSubAktif(d) ? pjIb('progres', 'Perbarui progress', 'tkProgBuka()', true) : '') + (a.batal ? pjIb('batal', 'Batalkan Task', 'tkBatalBuka()') : '') + '</div></div></div>';
  var ring = '<div class="kartu"><div class="pn-st"><h2>' + esc(tt('Ringkasan')) + '</h2>' + ((d.status === 'NOT_STARTED' || d.status === 'ON_PROGRESS') && d.deadline && !tkAsTutup(d) ? '<span class="grow"></span>' + tkCdHtml(d.deadline, true) : '') + '</div>' +
    (d.deskripsi ? '<p class="pj-ww tk-ds">' + esc(d.asesmen ? tkIstAsesmen(d.deskripsi) : d.deskripsi) + '</p>' : '') +
    '<div class="tk-pr tk-pbig">' + tkBar(d.progress, d.status === 'DONE' ? 'sl' : (d.terlambat ? 'tl' : '')) + '<b>' + (+d.progress || 0) + '%</b></div>' +
    tkBaris(tt('Jenis'), esc(tt(TK_JN[d.jenis] || d.jenis))) + tkBaris(tt('Pembuat'), esc(d.creator ? d.creator.nama : '–')) +
    (aktif.length > 1 ? tkBaris(tt('Mode'), esc(tt(d.mode === 'INDIVIDUAL' ? 'Masing-masing' : 'Bersama'))) : '') +
    tkBaris(tt('Deadline'), d.deadline ? esc(tkDlPenuh(d.deadline)) : '–') + (d.konteks && d.konteks.nama ? tkBaris(tt(d.konteks.jenis === 'ACTIVITY' ? 'Activity' : 'Project'), tkKonteksTombol(d.konteks)) : '') +
    tkBaris(tt('Dibuat'), d.dibuat ? esc(tkWaktuTeks(d.dibuat)) : '–') + (d.status === 'DONE' && d.tanggal_selesai ? tkBaris(tt('Selesai'), esc(String(d.selesai_pada || '').slice(0, 10) === String(d.tanggal_selesai).slice(0, 10) ? tkWaktuTeks(d.selesai_pada) : pjTgl(d.tanggal_selesai))) : '') +
    (d.status === 'CANCELLED' ? '<div class="pj-bn"><b>' + esc(tt('Dibatalkan')) + '</b>' + (d.alasan_cancel ? ' · ' + esc(d.alasan_cancel) : '') + '</div>' : '') + '</div>';
  var indiv = d.mode === 'INDIVIDUAL';   // Index 772: Bersama = pil berjajar ke kanan (foto + nama per orang); Masing-masing = 2 kolom dengan bar progress
  var pen = '<div class="kartu tk-pen"><div class="pn-st"><h2>' + esc(tt('Penerima')) + '</h2><span class="grow"></span>' + (a.assignee_tambah ? pjIb('tambah', 'Tambah penerima', 'tkPenTambahBuka()') : '') + '</div><div class="tk-pn ' + (indiv ? 'tk-pi' + (aktif.length + keluar.length === 1 ? ' tk-p1' : '') : 'tk-ps') + '">' + aktif.map(function (x) {
    return '<div class="tk-pb2">' + tkAvt(x) + '<div class="tk-pt"><b>' + esc(x.nama) + (x.id === d.saya_id ? ' <span class="m">(' + esc(tt('Anda')) + ')</span>' : '') + '</b>' + (indiv && x.progress !== undefined ? '<div class="tk-pr">' + tkBar(x.progress) + '<b>' + (+x.progress || 0) + '%</b></div>' : '') + '</div>' + (a.assignee_keluar ? pjIb('hapus', 'Keluarkan penerima', 'tkPenKeluarBuka(' + pjQ(x.id) + ')') : '') + '</div>';
  }).join('') + keluar.map(function (x) { return '<div class="tk-pb2 tk-kl">' + tkAvt(x) + '<div class="tk-pt"><b>' + esc(x.nama) + '</b><div class="m">' + esc(tt('Keluar')) + (x.alasan_keluar ? ' · ' + esc(x.alasan_keluar) : '') + '</div></div></div>'; }).join('') + '</div></div>';
  var sub = '';
  if ((d.sub || []).length || a.sub_tambah) {
    var subSemua = d.sub || [], subAktif = subSemua.filter(function (x) { return x.status !== 'CANCELLED'; }), subBatal = subSemua.filter(function (x) { return x.status === 'CANCELLED'; }), bukaBt = TK.subBtId === d.id;   // Index 773: Sub-task yang dibatalkan dilipat; riwayat Task sudah mencatatnya
    var subBaris = function (s) {
      var bt = s.status === 'CANCELLED';
      return '<div class="tk-sb' + (bt ? ' tk-kl' : '') + '"><div class="tk-sj"><b>' + esc(s.judul) + '</b>' + (bt ? ' <span class="pn-chip pn-k0">' + esc(tt('Dibatalkan')) + '</span>' : '') + '<span class="grow"></span>' + (!bt && a.sub_batal ? pjIb('batal', 'Batalkan Sub-task', 'tkSubBatalBuka(' + pjQ(s.id) + ')') : '') + '</div><div class="tk-pr">' + tkBar(s.progress) + '<b>' + (+s.progress || 0) + '%</b>' + (!bt && a.sub_progress ? pjIb('progres', 'Perbarui progress Sub-task', 'tkSubProgBuka(' + pjQ(s.id) + ')') : '') + '</div></div>';
    };
    sub = '<div class="kartu"><div class="pn-st"><h2>Sub-task</h2><span class="grow"></span>' + (a.sub_tambah ? pjIb('tambah', 'Tambah Sub-task', 'tkSubTambahBuka()') : '') + '</div><div class="tk-pn">' +
      (subAktif.length ? subAktif.map(subBaris).join('') : '<p class="m">' + esc(tt(subBatal.length ? 'Tidak ada Sub-task aktif.' : 'Belum ada Sub-task.')) + '</p>') +
      (subBatal.length ? '<button type="button" class="tk-sbt" aria-expanded="' + (bukaBt ? 'true' : 'false') + '" onclick="tkSubBatalToggle()">' + subBatal.length + ' ' + esc(tt('Sub-task dibatalkan')) + ' · ' + esc(tt(bukaBt ? 'Sembunyikan' : 'Lihat')) + '</button>' + (bukaBt ? subBatal.map(subBaris).join('') : '') : '') + '</div></div>';
  }
  var cat = '<div class="kartu tk-cc"><div class="pn-st"><h2>' + esc(tt('Catatan')) + '</h2></div><div class="tk-cw" id="tkCw"><div class="tk-cl" id="tkCl" onscroll="tkCatUjung()">' +
    ((d.catatan || []).length ? d.catatan.map(function (c) {
      return '<div class="tk-ct">' + tkAvt(c.penulis) + '<div><div class="tk-cm"><b>' + esc(c.penulis.nama) + '</b> <span class="m">' + esc(pjTgl(c.waktu) + ' ' + String(c.waktu || '').slice(11, 16)) + '</span></div><div class="pj-ww">' + tkTautan(c.teks) + '</div></div></div>';
    }).join('') : '<p class="m">' + esc(tt('Belum ada catatan.')) + '</p>') + '</div></div>' +
    (a.catatan ? '<label for="tkCatatan">' + esc(tt('Tulis catatan')) + '</label><textarea id="tkCatatan" rows="3" maxlength="1000" placeholder="' + esc(tt('Catatan tidak dapat diubah setelah dikirim. Boleh juga menyertakan tautan/link (mis. Google Drive).')) + '"></textarea><div class="galat" id="tkGalatC" role="alert"></div><button type="button" id="tkKirimC" onclick="tkCatatanKirim()">' + esc(tt('Kirim catatan')) + '</button>' : '') + '</div>';
  var rw = '<div class="kartu"><div class="pn-st"><h2>' + esc(tt('Riwayat Task')) + '</h2></div>' + pjRiwayatHtml(tkRwEvent(d)) + '</div>';
  var lamaCl = null, oCl = w.querySelector('#tkCl'), hCl = w.querySelector('.pj-hd');
  if (oCl && hCl && hCl.getAttribute('data-tkt') === d.id) { lamaCl = oCl.scrollHeight - oCl.scrollTop - oCl.clientHeight; }
  w.innerHTML = kep + '<div class="pj-c2 tk-d"><div class="pj-cl">' + ring + pen + sub + '</div><div class="pj-cl">' + cat + '</div></div>' + rw;
  var hdT = w.querySelector('.pj-hd'); if (hdT) { stkPino(w, hdT); if (STK_RO && STK_ADA && !STK_ADA.has(hdT)) { STK_ADA.add(hdT); STK_RO.observe(hdT); } }   // Index 772: judul kartu menempel tepat di bawah header Task, sama seperti RKH dan Submission
  tkCatPosisi(lamaCl); setTimeout(function () { tkCatPosisi(lamaCl); }, 250);
  tkMasuk(); if (typeof fotoMuat === 'function') { fotoMuat(); } tkCdMulai();
}
/* ---- countdown (Hari | Jam | Menit | Detik): dipakai kartu Task, detail Task, dan batas Laporan Akhir Project. Batas = akhir hari (23:59:59 WIB) pada tanggal tersebut; setelah lewat menghitung naik (terlambat). Satu penghitung 1 detik untuk semua kotak di layar; berhenti sendiri bila tidak ada kotaknya. ---- */
/* nama kelompok daftar menempel tepat di bawah kartu judul/filter (tinggi kartu itu diukur ulang saat tampil dan saat layar berubah) */
function dkLhUkur() { var lh = document.querySelector('.pj-w > .kartu.pj-lh'); if (lh && lh.parentNode) { var ps = lh.parentNode.style, tp = parseFloat(getComputedStyle(lh).top); ps.setProperty('--lhh', lh.offsetHeight + 'px'); if (!isNaN(tp)) { var jr = stkJarak(lh); ps.setProperty('--jr', jr + 'px'); ps.setProperty('--lhb', (tp + lh.offsetHeight + jr - 2) + 'px'); } try { if (window.ResizeObserver && !lh._ro) { lh._ro = new ResizeObserver(function () { dkLhUkur(); }); lh._ro.observe(lh); } } catch (eLh) { } } }
window.addEventListener('resize', dkLhUkur);
var TK_CD_T = null;
function tkCdHitung(dl) {
  var akhir = new Date(String(dl).length > 10 ? String(dl) + ':00+07:00' : String(dl) + 'T23:59:59+07:00').getTime(), ms = akhir - Date.now(), lewat = ms < 0, a = Math.abs(ms), dt = Math.floor(a / 1000);
  return {lewat: lewat, v: [Math.floor(dt / 86400), Math.floor(dt % 86400 / 3600), Math.floor(dt % 3600 / 60), dt % 60]};
}
function tkCdHtml(dl, mini) {
  var L = [tt('Hari'), tt('Jam'), tt('Menit'), tt('Detik')], k = '', i;
  for (i = 0; i < 4; i++) { k += '<span class="tk-cdk"><b>00</b><span>' + esc(L[i]) + '</span></span>'; }
  return '<div class="tk-cd' + (mini ? ' tk-cdm' : '') + '" data-dl="' + esc(dl) + '" role="timer" aria-label="' + esc(tt('Sisa waktu')) + '">' + (mini ? '' : '<span class="tk-cdl">' + esc(tt('Sisa waktu')) + '</span>') + '<span class="tk-cdv">' + k + '</span></div>';
}
/* CH-124: saat hitung mundur melewati deadline di layar yang sedang terbuka, tanda Terlambat (chip di samping deadline / di kepala detail, warna bar) langsung muncul tanpa menunggu muat ulang */
function tkLambatTanda(n, lewat) {
  if (lewat && n.closest) {   // Index 531: asesmen yang jam tutupnya lewat tidak 'terlambat': gambar ulang sebagai Ditutup
    if (n.closest('.pn-w')) { pnTutupSegar(); return; }
    if (n.closest('.tk-k[data-as]')) { tkDaftarGambar(); return; }
    if (n.closest('#tkWadah') && TK.det && TK.det.asesmen) { tkDetailGambar(); return; }
  }
  var k = n.closest ? n.closest('.tk-k') : null, w = k ? null : (n.closest ? n.closest('#tkWadah') : null), root = k || w; if (!root) { return; }
  var id = k ? k.getAttribute('data-tkt') : (TK.det && TK.det.id);
  var bar = root.querySelector(k ? '.tk-pr .tk-pb' : '.tk-pbig .tk-pb'); if (bar && !bar.classList.contains('sl')) { bar.classList.toggle('tl', lewat); }
  var tpl = root.querySelector(k ? '.tk-td' : '.pj-ha'), ada = tpl ? tpl.querySelector('.tk-tl') : null;
  if (tpl && lewat && !ada) {
    var c = document.createElement('span'); c.className = 'pn-chip pn-k1 tk-tl'; c.textContent = tt('Terlambat');
    if (k) { var m = tpl.querySelector('.m'); tpl.insertBefore(document.createTextNode(' '), m ? m.nextSibling : null); tpl.insertBefore(c, m ? m.nextSibling && m.nextSibling.nextSibling : null); }
    else { var ch = tpl.querySelector('.pn-chip'); tpl.insertBefore(c, ch ? ch.nextSibling : tpl.firstChild); }
  } else if (tpl && !lewat && ada) { ada.parentNode.removeChild(ada); }
  if (id) { var u = (TK.daftar || []).filter(function (x) { return x.id === id; })[0]; if (u) { u.terlambat = lewat; } if (TK.det && TK.det.id === id) { TK.det.terlambat = lewat; } }
}
function tkCdTik() {
  var ns = document.querySelectorAll('.tk-cd[data-dl]');
  if (!ns.length) { clearInterval(TK_CD_T); TK_CD_T = null; return; }
  if (document.hidden) { return; }
  for (var i = 0; i < ns.length; i++) {
    var n = ns[i], r = tkCdHitung(n.getAttribute('data-dl')), bs = n.querySelectorAll('.tk-cdk b'), l = n.querySelector('.tk-cdl');
    if (!!r.lewat !== n.classList.contains('tl')) { n.classList.toggle('tl', !!r.lewat); if (l) { l.textContent = tt(r.lewat ? 'Terlambat' : 'Sisa waktu'); } tkLambatTanda(n, !!r.lewat); }
    for (var j = 0; j < 4; j++) {
      var tx = (r.v[j] < 10 ? '0' : '') + r.v[j];
      if (bs[j] && bs[j].textContent !== tx) { bs[j].textContent = tx; if (j === 3 || n.getAttribute('data-aw') === '1') { bs[j].classList.remove('tk-fl'); void bs[j].offsetWidth; bs[j].classList.add('tk-fl'); } }
    }
    n.setAttribute('data-aw', '1');
  }
}
function tkCdMulai() { tkCdTik(); if (!TK_CD_T && document.querySelector('.tk-cd[data-dl]')) { TK_CD_T = setInterval(tkCdTik, 1000); } }
/* ---- catatan ---- */
async function tkCatatanKirim() {
  var t = el('tkCatatan'), g = el('tkGalatC'), b = el('tkKirimC'); if (!t || !TK.det) { return; }
  var v = t.value.trim(); g.textContent = ''; if (!v) { g.textContent = tt('Catatan tidak boleh kosong.'); t.focus(); return; }
  b.disabled = true; var r = await tulisAman('task_catatan', {task_id: TK.id, teks: v});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tkSesudah('task_catatan', {task_id: TK.id, teks: v}, r); return; }
  b.disabled = false; g.textContent = pesanHasil(r).teks;
}
/* ---- progress ---- */
function tkProgBuka() {
  var d = TK.det; if (!d) { return; }
  TK.ketukan = uuid(); TK.prog = {konfirmasi: false}; var v = tkProgSaya(d);
  dlg('<div class="pj-in"><h3>' + esc(tt('Perbarui progress')) + '</h3><p class="m">' + esc(d.judul) + (d.mode === 'INDIVIDUAL' ? ' · ' + esc(tt('progress Anda sendiri')) : '') + '</p>' +
    '<label for="tkPv">' + esc(tt('Progress')) + ' (%)</label><div class="tk-sl"><input type="range" id="tkPr" min="0" max="100" step="1" value="' + v + '" oninput="tkProgSinkron(this.value,\'tkPv\')"><input type="number" id="tkPv" min="0" max="100" step="1" inputmode="numeric" value="' + v + '" oninput="tkProgSinkron(this.value,\'tkPr\')"></div>' +
    '<div id="tkPk" hidden><div class="pj-bn">' + esc(tt('Progress 100% menyelesaikan Task dan tidak dapat dibuka kembali.')) + '</div>' +
    '<label for="tkCat">' + esc(tt('Catatan (opsional)')) + '</label><textarea id="tkCat" rows="3" maxlength="1000" placeholder="' + esc(tt('Catatan penyelesaian untuk pembuat dan rekan Task')) + '"></textarea></div>' +
    '<div class="galat" id="tkGalatP" role="alert"></div><button type="button" id="tkKirimP" onclick="tkProgKirim()">' + esc(tt('Simpan')) + '</button> ' + (tkProgSaya(d) < 100 && !(d.sub || []).some(function (x) { return x.status !== 'CANCELLED'; }) ? '<button type="button" class="s" onclick="tkProgSeratus()">' + esc(tt('Selesaikan (100%)')) + '</button> ' : '') + '<button type="button" class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button></div>');
}
function tkProgSeratus() { var a = el('tkPv'), b = el('tkPr'); if (!a) { return; } a.value = 100; if (b) { b.value = 100; } tkProgKirim(); }   // CH-126: isi 100 sekali klik; konfirmasi selesai tetap muncul seperti mengisi 100 manual
function tkAkanSelesai(d, v) {   // Index 491: meniru aturan server (tkHitung_): DONE bila jumlah progress = 100 x jumlah Assignee aktif; SHARED cukup angka ini = 100
  if (!d || v !== 100 && d.mode !== 'INDIVIDUAL') { return false; }
  if (d.mode !== 'INDIVIDUAL') { return v === 100; }
  var aktif = (d.assignee_semua || []).filter(function (a) { return !a.keluar; });
  if (!aktif.length) { return v === 100; }
  return aktif.every(function (a) { return (a.id === d.saya_id ? v : (+a.progress || 0)) === 100; });
}
function tkProgSinkron(v, tujuan) { var n = Math.max(0, Math.min(100, Math.round(+v || 0))), t = el(tujuan); if (t) { t.value = n; } if (TK.prog) { TK.prog.konfirmasi = false; } var k = el('tkPk'); if (k) { k.hidden = true; } var b = el('tkKirimP'); if (b) { b.textContent = tt('Simpan'); } }
/* Web 1097: Creator mengubah judul, deskripsi, dan konteks Task yang masih terbuka (M14-BR-13); server: task_ubah (riwayat JUDUL/DESKRIPSI/KONTEKS, audit A-49). Penerima: tombol yang sudah ada; deadline: dialog sendiri. */
async function tkUbahBuka() {
  var d = TK.det; if (!d || !(d.aksi || {}).ubah) { return; }
  TK.ketukan = uuid();
  var ada = TK.opsi && TK.opsiMode === MODE;
  if (!ada) {
    dlg('<div class="pj-in"><h3>' + esc(tt('Ubah Task')) + '</h3>' + skB('100%', 44, ';border-radius:14px') + skB('100%', 70, ';border-radius:14px') + skB('100%', 44, ';border-radius:14px') + '</div>');
    var r = await tkOpsiMuat(); if (!el('dlg')) { return; }
    if (r.kode_hasil !== 'OK') { dlg('<div class="pj-in"><h3>' + esc(tt('Ubah Task')) + '</h3><p class="m">' + esc(pesanHasil(r).teks) + '</p><button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button></div>'); return; }
  } else { tkOpsiMuat(); }
  d = TK.det; if (!d) { return; }
  var daftar = ((TK.opsi && TK.opsi.konteks) || []).slice(), sk = d.konteks && d.konteks.id ? d.konteks.jenis + '|' + d.konteks.id : '';
  if (sk && !daftar.some(function (k) { return k.jenis + '|' + k.id === sk; })) { daftar.unshift({jenis: d.konteks.jenis, id: d.konteks.id, nama: d.konteks.nama}); }
  var kons = '<option value="">' + esc(tt('Tanpa konteks')) + '</option>' + daftar.map(function (k) { var v = k.jenis + '|' + k.id; return '<option value="' + esc(v) + '"' + (v === sk ? ' selected' : '') + '>' + esc(tt(k.jenis === 'ACTIVITY' ? 'Activity' : 'Project')) + ': ' + esc(k.nama) + '</option>'; }).join('');
  dlg('<div class="pj-in"><h3>' + esc(tt('Ubah Task')) + '</h3>' +
    '<label for="tkUj">' + esc(tt('Judul')) + ' <span>*</span></label><input id="tkUj" maxlength="150" autocomplete="off" value="' + esc(d.judul) + '">' +
    '<label for="tkUd">' + esc(tt('Deskripsi')) + ' <span class="m">· ' + esc(tt('opsional')) + '</span></label><textarea id="tkUd" rows="4" maxlength="2000">' + esc(d.deskripsi || '') + '</textarea>' +
    '<label for="tkUk">' + esc(tt('Konteks')) + ' <span class="m">· ' + esc(tt('opsional')) + '</span></label><select id="tkUk">' + kons + '</select>' +
    '<p class="m tk-dlh">' + esc(tt('Penerima dan deadline diubah lewat tombolnya masing-masing. Setiap perubahan tercatat di riwayat.')) + '</p>' +
    '<div class="galat" id="tkGalatU" role="alert"></div><button type="button" id="tkKirimU" onclick="tkUbahKirim()">' + esc(tt('Simpan')) + '</button> <button type="button" class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button></div>');
  var j = el('tkUj'); if (j) { j.focus(); }
}
async function tkUbahKirim() {
  var g = el('tkGalatU'), b = el('tkKirimU'), d = TK.det; if (!g || !d) { return; }
  g.textContent = '';
  var judul = el('tkUj').value.trim(), desk = el('tkUd').value.trim(), kv = (el('tkUk').value || '').split('|');
  if (!judul) { g.textContent = tt('Judul wajib diisi.'); el('tkUj').focus(); return; }
  var data = {task_id: TK.id}, sk = d.konteks && d.konteks.id ? d.konteks.jenis + '|' + d.konteks.id : '';
  if (judul !== String(d.judul || '')) { data.judul = judul; }
  if (desk !== String(d.deskripsi || '').trim()) { data.deskripsi = desk; }
  if ((el('tkUk').value || '') !== sk) { data.konteks_jenis = kv[0] || ''; data.konteks_id = kv[1] || ''; }
  if (Object.keys(data).length === 1) { tutupDlg(); return; }
  b.disabled = true; var r = await tulisAman('task_ubah', Object.assign({kode_ketukan: TK.ketukan}, data));
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); tkSesudah('task_ubah', data, r); return; }
  TK.ketukan = uuid(); b.disabled = false; g.textContent = pesanHasil(r).teks;
}
/* CH-125: Creator mengubah deadline (tanggal dan jam opsional) Task yang masih terbuka; server: task_ubah (riwayat dan audit A-49) */
function tkDlUbahBuka() {
  var d = TK.det; if (!d || !(d.aksi || {}).ubah) { return; }
  TK.ketukan = uuid(); var dl = String(d.deadline || ''), jm = dl.length > 10 ? dl.slice(11, 16) : '';
  dlg('<div class="pj-in"><h3>' + esc(tt('Ubah deadline')) + '</h3><p class="m">' + esc(d.judul) + '</p>' +
    '<label for="tkDl">' + esc(tt('Deadline')) + '</label><div class="tk-dlr"><div class="tk-dlt">' + tglF('tkDl', dl.slice(0, 10)) + '</div><input type="text" readonly class="jm-in tk-dlj" id="tkDj" value="' + esc(jm) + '" data-judul="' + esc(tt('Jam deadline')) + '" placeholder="--:--" aria-label="' + esc(tt('Jam deadline')) + '" onclick="jmBuka(this)"></div>' +
    '<p class="m tk-dlh">' + esc(tt('Jam boleh dikosongkan; deadline berlaku sampai akhir hari (23:59).')) + ' ' + esc(tt('Kosongkan tanggal untuk menghapus deadline.')) + '</p>' +
    '<div class="galat" id="tkGalatD" role="alert"></div><button type="button" id="tkKirimD" onclick="tkDlUbahKirim()">' + esc(tt('Simpan')) + '</button> <button type="button" class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button></div>');
}
async function tkDlUbahKirim() {
  var g = el('tkGalatD'), b = el('tkKirimD'); if (!g || !TK.det) { return; }
  g.textContent = '';
  if (!(el('tkDl').value || '') && (el('tkDj').value || '')) { g.textContent = tt('Pilih tanggal deadline lebih dulu untuk memilih jam.'); return; }
  var nilai = tkDlNilai(); if (nilai === String(TK.det.deadline || '')) { tutupDlg(); return; }
  b.disabled = true; var r = await tulisAman('task_ubah', {task_id: TK.id, deadline: nilai, kode_ketukan: TK.ketukan});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); tkSesudah('task_ubah', {task_id: TK.id, deadline: nilai}, r); return; }
  TK.ketukan = uuid(); b.disabled = false; g.textContent = pesanHasil(r).teks;
}
async function tkProgKirim() {
  var g = el('tkGalatP'), b = el('tkKirimP'), n = el('tkPv'); if (!n || !TK.det) { return; }
  var v = Math.round(Number(n.value)); g.textContent = '';
  if (n.value === '' || !(v >= 0 && v <= 100)) { g.textContent = tt('Progress harus bilangan bulat 0 sampai 100.'); return; }
  if (!(TK.prog && TK.prog.konfirmasi) && v !== tkProgSaya(TK.det) && tkAkanSelesai(TK.det, v)) {   // Index 491: dari data yang sudah ada di layar: langsung minta konfirmasi tanpa menunggu server
    TK.prog = TK.prog || {}; TK.prog.konfirmasi = true; var k0 = el('tkPk'); if (k0) { k0.hidden = false; } b.textContent = tt('Ya, selesaikan Task'); return;
  }
  b.disabled = true; var r = await tulisAman('task_progress', {task_id: TK.id, progress: v, konfirmasi_selesai: !!(TK.prog && TK.prog.konfirmasi), catatan: (TK.prog && TK.prog.konfirmasi && el('tkCat')) ? el('tkCat').value : '', kode_ketukan: TK.ketukan});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); tkSesudah('task_progress', {task_id: TK.id, progress: v, konfirmasi_selesai: !!(TK.prog && TK.prog.konfirmasi)}, r); return; }
  TK.ketukan = uuid(); b.disabled = false;
  if (r.data && r.data.perlu_konfirmasi) { TK.prog.konfirmasi = true; var k = el('tkPk'); if (k) { k.hidden = false; } b.textContent = tt('Ya, selesaikan Task'); g.textContent = ''; return; }
  g.textContent = pesanHasil(r).teks;
}
/* ---- Tahap B: batal, penerima, Sub-task, Follow Up (Baru/Menunggu Staff), Pengingat ---- */
var TK_LIHAT = null, TK_LIHAT_K = '';
function tkLihatKunci() { return 'temps_tk_lihat|' + (SAYA && SAYA.email ? String(SAYA.email).toLowerCase() : ''); }
function tkLihatAmbil() {   // penanda "Baru" Follow Up: hanya di perangkat ini (tanpa perubahan server); per akun
  var k = tkLihatKunci(); if (TK_LIHAT && TK_LIHAT_K === k) { return TK_LIHAT; }
  var o = {}; try { o = JSON.parse(bacaLokal(k) || '{}') || {}; } catch (e) { o = {}; }
  TK_LIHAT = o; TK_LIHAT_K = k; return o;
}
function tkLihatTandai(id) {
  var o = tkLihatAmbil(); if (!id || o[id]) { return; }
  o[id] = 1; var ks = Object.keys(o); if (ks.length > 500) { delete o[ks[0]]; }
  simpanLokal(TK_LIHAT_K, JSON.stringify(o));
}
function tkTerbuka(t) { return t.status === 'NOT_STARTED' || t.status === 'ON_PROGRESS'; }
function tkBaru(t) { return t.jenis === 'FOLLOW_UP' && (t.peran_saya || []).indexOf('ASSIGNEE') >= 0 && tkTerbuka(t) && !tkLihatAmbil()[t.id]; }
function tkMenunggu(t) { return t.jenis === 'FOLLOW_UP' && (t.peran_saya || []).indexOf('PEMBUAT') >= 0 && tkTerbuka(t) && !(+t.progress || 0); }
function tkKe(t) { return t.jenis === 'FOLLOW_UP' && (t.peran_saya || []).indexOf('PEMBUAT') >= 0 && (t.assignee || [])[0] ? esc(tt('Ke')) + ' : ' + esc(t.assignee[0].nama) : ''; }
function tkFuChip(t) { return (tkBaru(t) ? '<span class="pn-chip tk-baru">' + esc(tt('Baru')) + '</span>' : '') + (tkMenunggu(t) ? '<span class="pn-chip pn-k1">' + esc(tt('Menunggu Staff')) + '</span>' : ''); }
var TK_KUNCI_SVG = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
function tkHanya() { return '<span class="pn-chip pn-k0 tk-rmk">' + TK_KUNCI_SVG + ' ' + esc(tt('Hanya Anda')) + '</span>'; }
var TK_ASES_KET = {TIDAK_MENILAI: 'Tidak menilai', DIKECUALIKAN: 'Dikecualikan'};   // CH-127: Pengingat otomatis asesmen
/* Index 531: Pengingat otomatis asesmen yang jam tutupnya sudah lewat TIDAK bisa dibuka lagi (server menolak simpan): tidak ada Terlambat, Mendesak, hitung maju, atau bar merah; tampil 'Ditutup' sampai sistem menyelesaikan siklus (Selesai / Dibatalkan) */
function tkAsTutup(t) { return !!(t && t.asesmen && tkTerbuka(t) && t.deadline && tkDlMs(t.deadline) <= Date.now()); }
function tkOtoTombol(t) { return t && t.asesmen ? (tkAsTutup(t) || !tkTerbuka(t) ? 'Lihat asesmen' : 'Buka asesmen') : ''; }
function tkChipT(t) { return tkAsTutup(t) ? '<span class="pn-chip pn-k0">' + esc(tt('Ditutup')) + '</span>' : t.asesmen && t.asesmen.ket ? '<span class="pn-chip ' + (t.asesmen.ket === 'DIKECUALIKAN' ? 'pn-k0' : 'pn-kr lb-merah') + '">' + esc(tt(TK_ASES_KET[t.asesmen.ket] || 'Tidak menilai')) + '</span>' : (KT_GRUP && KT_GRUP === t.status ? '' : tkChip(t.status)); }   // Index 766: pil status yang sama dengan judul grup disembunyikan
function tkOtoChip(t) { return t.asesmen ? '<span class="pn-chip pn-k0 tk-oto">' + esc(tt('Otomatis dari sistem')) + '</span>' : ''; }
function tkOtoTerbuka(t) { return !!(t && t.asesmen && (t.status === 'ON_PROGRESS' || t.status === 'NOT_STARTED')); }
function tkBukaNilai() { buka('nilai'); }
function tkKartu(t) {   // Pengingat (SELF): kartu seperti kartu Task, tanpa pembuat dan penerima, dengan kotak Selesai yang bisa dicentang dan di-uncheck (CH-126)
  var rm = t.jenis === 'SELF', h = tkKartuDasar(t, rm); if (!rm) { return h; }
  var i = h.indexOf('><div class="pn-st">'), j = h.lastIndexOf('</button>'), sel = t.status === 'DONE', bt = t.status === 'CANCELLED';
  var buka = h.slice(0, i).replace('<button type="button" class="', '<div role="button" tabindex="0" onkeydown="if(event.key===\'Enter\'){tkBuka(' + pjQ(t.id) + ')}" class="tk-rm' + (sel ? ' tk-sl2' : '') + ' ');
  var cb = t.asesmen ? '' : '<button type="button" class="tk-rmc' + (sel ? ' on' : '') + '" role="checkbox" aria-checked="' + (sel ? 'true' : 'false') + '" aria-label="' + esc(tt('Selesai')) + '"' + (bt ? ' disabled' : '') + ' onclick="event.stopPropagation();tkSelesaiCepat(' + pjQ(t.id) + ',this)">' + (sel ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>' : '') + '</button>';
  return buka + '>' + cb + '<div class="tk-rmi">' + h.slice(i + 1, j) + '</div></div>';
}
function tkInfoDlg(judul, teks) { dlg('<div class="pj-in"><h3>' + esc(tt(judul)) + '</h3><p class="m">' + esc(teks) + '</p><button type="button" class="s" onclick="tutupDlg()">' + esc(tt('Tutup')) + '</button></div>'); }
async function tkSelesaiCepat(id, b) {   // kotak Pengingat: centang = selesai (progress 100), uncheck = buka kembali (CH-126)
  var t = (TK.daftar || []).filter(function (x) { return x.id === id; })[0]; if (!t || t.status === 'CANCELLED' || t.asesmen) { return; }
  var buka = t.status === 'DONE', lama = {status: t.status, progress: t.progress}; if (b) { b.disabled = true; }
  t.status = buka ? 'ON_PROGRESS' : 'DONE'; t.progress = buka ? 0 : 100; tkDaftarGambar();   // langsung berubah di layar; server menyusul
  var r = buka ? await tulisAman('task_buka_kembali', {task_id: id, kode_ketukan: uuid()}) : await tulisAman('task_progress', {task_id: id, progress: 100, konfirmasi_selesai: true, kode_ketukan: uuid()});
  if (r.kode_hasil !== 'OK' && r.kode_hasil !== 'SUDAH_TERCATAT') { t.status = lama.status; t.progress = lama.progress; if (el('tkList')) { tkDaftarGambar(); } tkInfoDlg('Pengingat', pesanHasil(r).teks); return; }
  var r2 = await ambil('task_daftar', {}, {langsung: true, senyap: true});
  if (r2.kode_hasil === 'OK' && !TK.id && el('tkWadah') && JSON.stringify(r2.data.task) !== JSON.stringify(TK.daftar)) { TK.daftar = r2.data.task; tkDaftarGambar(); }
}
async function tkTulisDlg(aksi, data, gid, bid) {   // kirim aksi dari dialog; sukses = tutup dan muat ulang detail; gagal = kembalikan hasil
  var g = el(gid), b = el(bid); if (g) { g.textContent = ''; } if (b) { b.disabled = true; }
  var r = await tulisAman(aksi, Object.assign({task_id: TK.id, kode_ketukan: TK.ketukan}, data));
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); tkSesudah(aksi, Object.assign({task_id: TK.id}, data), r); return null; }
  TK.ketukan = uuid(); if (b) { b.disabled = false; }
  return r;
}
function tkBatalBuka() {
  var d = TK.det; if (!d || !(d.aksi || {}).batal) { return; }
  TK.ketukan = uuid(); var wajib = !!d.aksi.perlu_alasan_batal;
  dlg('<div class="pj-in"><h3>' + esc(tt('Batalkan Task')) + '</h3><p class="m">' + esc(d.judul) + '</p><div class="pj-bn">' + esc(tt('Task yang dibatalkan tidak dapat dibuka kembali.')) + '</div>' +
    '<label for="tkAl">' + esc(tt('Alasan')) + (wajib ? ' <span>*</span>' : ' (' + esc(tt('opsional')) + ')') + '</label><textarea id="tkAl" rows="3" maxlength="500"></textarea>' +
    '<div class="galat" id="tkGalatB" role="alert"></div><button type="button" id="tkKirimB" onclick="tkBatalKirim()">' + esc(tt('Ya, batalkan Task')) + '</button> <button type="button" class="s" onclick="tutupDlg()">' + esc(tt('Kembali')) + '</button></div>');
}
async function tkBatalKirim() {
  var d = TK.det, al = (el('tkAl').value || '').trim(); if (!d) { return; }
  if (d.aksi.perlu_alasan_batal && !al) { el('tkGalatB').textContent = tt('Alasan wajib diisi.'); el('tkAl').focus(); return; }
  var r = await tkTulisDlg('task_batal', {alasan: al}, 'tkGalatB', 'tkKirimB'); if (r) { el('tkGalatB').textContent = pesanHasil(r).teks; }
}
async function tkPenTambahBuka() {
  var d = TK.det; if (!d || !(d.aksi || {}).assignee_tambah) { return; }
  TK.ketukan = uuid();
  dlg('<div class="pj-in"><h3>' + esc(tt('Tambah penerima')) + '</h3>' + skB('100%', 40, ';border-radius:12px') + skB('100%', 40, ';border-radius:12px') + '</div>');
  var r = (TK.opsi && TK.opsiMode === MODE) ? {kode_hasil: 'OK'} : await tkOpsiMuat(); if (!el('dlg')) { return; }
  if (r.kode_hasil !== 'OK') { tkInfoDlg('Tambah penerima', pesanHasil(r).teks); return; }
  var ada = (d.assignee_semua || []).filter(function (x) { return !x.keluar; }).map(function (x) { return x.id; });
  var calon = (TK.opsi.orang || []).filter(function (o) { return ada.indexOf(o.id) < 0 && (d.jenis === 'PEER' || !o.saya); });
  pjpMulai('tkp', {opsi: calon.map(function (x) { return Object.assign({tim_sendiri: true}, x, x.saya ? {nama: tt('Saya') + ' (' + x.nama + ')'} : {}); }), ph: tt('Ketik untuk mencari nama')});
  dlg('<div class="pj-in"><h3>' + esc(tt('Tambah penerima')) + '</h3><p class="m">' + esc(d.judul) + (d.mode === 'INDIVIDUAL' ? ' · ' + esc(tt('penerima baru mulai dari 0%')) : '') + '</p>' +
    (calon.length ? pjpHtml('tkp', tt('Nama penerima'), false) : '<p class="m">' + esc(tt('Tidak ada anggota lain yang dapat ditambahkan.')) + '</p>') +
    '<div class="galat" id="tkGalatT" role="alert"></div>' + (calon.length ? '<button type="button" id="tkKirimT" onclick="tkPenTambahKirim()">' + esc(tt('Tambah')) + '</button> ' : '') + '<button type="button" class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button></div>');
  if (calon.length) { pjpGambar('tkp'); var np = el('pjp_tkp'); if (np) { np.focus(); } }
}
async function tkPenTambahKirim() {
  var ids = (PJPK.tkp && PJPK.tkp.ids || []).slice();
  if (!ids.length) { el('tkGalatT').textContent = tt('Pilih minimal satu orang.'); return; }
  var r = await tkTulisDlg('task_assignee_tambah', {assignee_ids: ids}, 'tkGalatT', 'tkKirimT'); if (r) { el('tkGalatT').textContent = pesanHasil(r).teks; }
}
function tkPenKeluarBuka(pid) {
  var d = TK.det; if (!d || !(d.aksi || {}).assignee_keluar) { return; }
  TK.ketukan = uuid(); var aktif = (d.assignee_semua || []).filter(function (x) { return !x.keluar; }), o = aktif.filter(function (x) { return x.id === pid; })[0]; if (!o) { return; }
  var wajib = !!d.aksi.perlu_alasan_keluar;
  dlg('<div class="pj-in"><h3>' + esc(tt('Keluarkan penerima')) + '</h3><p class="m">' + esc(o.nama) + ' · ' + esc(d.judul) + '</p>' +
    (aktif.length === 1 ? '<div class="pj-bn">' + esc(tt('Ini penerima terakhir. Bila dikeluarkan, Task otomatis dibatalkan.')) + '</div>' : '') +
    '<label for="tkAl">' + esc(tt('Alasan')) + (wajib ? ' <span>*</span>' : ' (' + esc(tt('opsional')) + ')') + '</label><textarea id="tkAl" rows="3" maxlength="500"></textarea>' +
    '<div class="galat" id="tkGalatK" role="alert"></div><button type="button" id="tkKirimK" onclick="tkPenKeluarKirim(' + pjQ(pid) + ')">' + esc(tt('Keluarkan')) + '</button> <button type="button" class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button></div>');
}
async function tkPenKeluarKirim(pid) {
  var d = TK.det, al = (el('tkAl').value || '').trim(); if (!d) { return; }
  if (d.aksi.perlu_alasan_keluar && !al) { el('tkGalatK').textContent = tt('Alasan wajib diisi.'); el('tkAl').focus(); return; }
  var r = await tkTulisDlg('task_assignee_keluar', {person_id: pid, alasan: al}, 'tkGalatK', 'tkKirimK'); if (r) { el('tkGalatK').textContent = pesanHasil(r).teks; }
}
function tkSubTambahBuka() {
  var d = TK.det; if (!d || !(d.aksi || {}).sub_tambah) { return; }
  TK.ketukan = uuid(); TK.subKonf = false;
  dlg('<div class="pj-in"><h3>' + esc(tt('Tambah Sub-task')) + '</h3><p class="m">' + esc(d.judul) + '</p>' +
    '<label for="tkSj">' + esc(tt('Judul Sub-task')) + '</label><input type="text" id="tkSj" maxlength="120" autocomplete="off" onkeydown="if(event.key===\'Enter\'){tkSubTambahKirim();}">' +
    '<div class="pj-bn" id="tkSw" hidden></div><div class="galat" id="tkGalatS" role="alert"></div><button type="button" id="tkKirimS" onclick="tkSubTambahKirim()">' + esc(tt('Tambah')) + '</button> <button type="button" class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button></div>');
  setTimeout(function () { var i = el('tkSj'); if (i) { i.focus(); } }, 60);
}
async function tkSubTambahKirim() {
  var j = (el('tkSj').value || '').trim(); if (!j) { el('tkGalatS').textContent = tt('Judul Sub-task wajib diisi.'); return; }
  var r = await tkTulisDlg('task_sub_tambah', {judul: j, konfirmasi_sub_pertama: !!TK.subKonf}, 'tkGalatS', 'tkKirimS'); if (!r) { return; }
  if (r.data && r.data.perlu_peringatan) { TK.subKonf = true; var w = el('tkSw'); w.hidden = false; w.textContent = pesanHasil(r).teks; el('tkGalatS').textContent = ''; el('tkKirimS').textContent = tt('Ya, lanjutkan'); return; }
  el('tkGalatS').textContent = pesanHasil(r).teks;
}
function tkSubCari(id) { return String(id).indexOf('_baru') === 0 ? undefined : ((TK.det || {}).sub || []).filter(function (s) { return s.id === id; })[0]; }   // Index 733: Sub-task yang baru digambar dari data kiriman belum punya id asli; tidak bisa diklik sampai pembacaan senyap datang
function tkSubProgBuka(sid) {
  var d = TK.det, s = tkSubCari(sid); if (!d || !s || !(d.aksi || {}).sub_progress) { return; }
  TK.ketukan = uuid(); TK.subKonf = false; var v = +s.progress || 0;
  dlg('<div class="pj-in"><h3>' + esc(tt('Perbarui progress Sub-task')) + '</h3><p class="m">' + esc(s.judul) + '</p>' +
    '<label for="tkSpv">' + esc(tt('Progress')) + ' (%)</label><div class="tk-sl"><input type="range" id="tkSpr" min="0" max="100" step="1" value="' + v + '" oninput="el(\'tkSpv\').value=this.value;tkSubKonfReset()"><input type="number" id="tkSpv" min="0" max="100" step="1" inputmode="numeric" value="' + v + '" oninput="el(\'tkSpr\').value=this.value;tkSubKonfReset()"></div>' +
    '<div class="pj-bn" id="tkSw" hidden></div><div class="galat" id="tkGalatS" role="alert"></div><button type="button" id="tkKirimS" onclick="tkSubProgKirim(' + pjQ(sid) + ')">' + esc(tt('Simpan')) + '</button> ' + (v < 100 ? '<button type="button" class="s" onclick="tkSubSeratus(' + pjQ(sid) + ')">' + esc(tt('Selesaikan (100%)')) + '</button> ' : '') + '<button type="button" class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button></div>');
}
function tkSubSeratus(sid) { var a = el('tkSpv'), b = el('tkSpr'); if (!a) { return; } a.value = 100; if (b) { b.value = 100; } tkSubProgKirim(sid); }   // Index 529: isi 100 sekali klik; konfirmasi selesai tetap muncul seperti mengisi 100 manual
function tkSubKonfReset() { TK.subKonf = false; var w = el('tkSw'); if (w) { w.hidden = true; } var b = el('tkKirimS'); if (b) { b.textContent = tt('Simpan'); } }
async function tkSubProgKirim(sid) {
  var n = el('tkSpv'), v = Math.round(Number(n.value)); if (n.value === '' || !(v >= 0 && v <= 100)) { el('tkGalatS').textContent = tt('Progress harus bilangan bulat 0 sampai 100.'); return; }
  var r = await tkTulisDlg('task_sub_progress', {sub_id: sid, progress: v, konfirmasi_selesai: !!TK.subKonf}, 'tkGalatS', 'tkKirimS'); if (!r) { return; }
  if (r.data && r.data.perlu_konfirmasi) { TK.subKonf = true; var w = el('tkSw'); w.hidden = false; w.textContent = pesanHasil(r).teks; el('tkGalatS').textContent = ''; el('tkKirimS').textContent = tt('Ya, lanjutkan'); return; }
  el('tkGalatS').textContent = pesanHasil(r).teks;
}
function tkSubBatalBuka(sid) {
  var d = TK.det, s = tkSubCari(sid); if (!d || !s || !(d.aksi || {}).sub_batal) { return; }
  TK.ketukan = uuid(); TK.subKonf = false;
  dlg('<div class="pj-in"><h3>' + esc(tt('Batalkan Sub-task')) + '</h3><p class="m">' + esc(s.judul) + '</p><div class="pj-bn" id="tkSw">' + esc(tt('Sub-task yang dibatalkan tidak dihitung lagi dalam progress Task.')) + '</div>' +
    '<label for="tkAl">' + esc(tt('Alasan')) + ' (' + esc(tt('opsional')) + ')</label><textarea id="tkAl" rows="2" maxlength="500"></textarea>' +
    '<div class="galat" id="tkGalatS" role="alert"></div><button type="button" id="tkKirimS" onclick="tkSubBatalKirim(' + pjQ(sid) + ')">' + esc(tt('Ya, batalkan')) + '</button> <button type="button" class="s" onclick="tutupDlg()">' + esc(tt('Kembali')) + '</button></div>');
}
async function tkSubBatalKirim(sid) {
  var r = await tkTulisDlg('task_sub_batal', {sub_id: sid, alasan: (el('tkAl').value || '').trim(), konfirmasi_selesai: !!TK.subKonf}, 'tkGalatS', 'tkKirimS'); if (!r) { return; }
  if (r.data && r.data.perlu_konfirmasi) { TK.subKonf = true; el('tkSw').textContent = pesanHasil(r).teks; el('tkGalatS').textContent = ''; el('tkKirimS').textContent = tt('Ya, lanjutkan'); return; }
  el('tkGalatS').textContent = pesanHasil(r).teks;
}
/* ---- buat ---- */
async function tkOpsiMuat() { var r = await ambil('task_opsi', {}); if (r.kode_hasil === 'OK') { TK.opsi = r.data; TK.opsiMode = MODE; } return r; }
async function tkBuatBuka() {
  TK.ketukan = uuid();
  var ada = TK.opsi && TK.opsiMode === MODE;   // pilihan sudah ada di memori: dialog langsung tampil, pilihan disegarkan senyap di latar
  var r = {kode_hasil: 'OK'};
  if (ada) { tkOpsiMuat(); }
  else {
    dlg('<div class="pj-in"><h3>' + esc(tt('Buat Task')) + '</h3>' + skB('100%', 44, ';border-radius:14px') + skB('100%', 70, ';border-radius:14px') + skB('100%', 44, ';border-radius:14px') + '</div>');
    r = await tkOpsiMuat(); if (!el('dlg')) { return; }
  }
  if (r.kode_hasil !== 'OK') { dlg('<div class="pj-in"><h3>' + esc(tt('Buat Task')) + '</h3><p class="m">' + esc(pesanHasil(r).teks) + '</p><button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button></div>'); return; }
  var o = TK.opsi, bentuk = (o.bentuk || []).slice(), awal = bentuk[0] || 'SELF';
  if (o.tipe === 'WM' && bentuk.indexOf('PEER') >= 0 && bentuk.indexOf('SELF') < 0) { bentuk.push('SELF'); awal = bentuk[0]; }   // Index 526: WM yang punya Staff pengampu mendapat pilihan Pengingat (privat; dikirim sebagai penerima diri sendiri, server menjadikannya SELF, CH-114)
  if (TK.tab && bentuk.indexOf(TK.tab) >= 0) { awal = TK.tab; }   // Index 524: Jenis awal mengikuti tab yang sedang dibuka (kunci tab = kunci jenis: TASK/SELF/PEER/FOLLOW_UP); bila peran tidak boleh membuat jenis itu, tetap jenis bawaan
  var radio = bentuk.map(function (b) { return '<label class="tk-rd"><input type="radio" name="tkBentuk" value="' + b + '"' + (b === awal ? ' checked' : '') + ' onchange="tkBentukUbah()"> <span>' + esc(tt(TK_JN[b] || b)) + '</span></label>'; }).join('');
  var kons = '<option value="">' + esc(tt('Tanpa konteks')) + '</option>' + (o.konteks || []).map(function (k) { return '<option value="' + esc(k.jenis + '|' + k.id) + '">' + esc(tt(k.jenis === 'ACTIVITY' ? 'Activity' : 'Project')) + ': ' + esc(k.nama) + '</option>'; }).join('');
  pjpMulai('tk', {opsi: (o.orang || []).map(function (x) { return Object.assign({tim_sendiri: true}, x, x.saya ? {nama: tt('Saya') + ' (' + x.nama + ')'} : {}); }).sort(function (a, b) { return (b.saya ? 1 : 0) - (a.saya ? 1 : 0); }), ph: tt('Ketik untuk mencari nama'), saat: function () { tkModeTampil(); }});
  pjDlgMasuk('<h3>' + esc(tt('Buat Task')) + '</h3><label>' + esc(tt('Jenis')) + '</label><div class="tk-rg">' + radio + '</div><p class="m" id="tkBentukKet"></p>' +
    '<label for="tkJudul">' + esc(tt('Judul')) + ' <span>*</span></label><input id="tkJudul" maxlength="150" autocomplete="off">' +
    '<label for="tkDesk">' + esc(tt('Deskripsi')) + ' <span class="m">· ' + esc(tt('opsional')) + '</span></label><textarea id="tkDesk" rows="3" maxlength="2000"></textarea>' +
    '<div id="tkPenerimaW"><label>' + esc(tt('Penerima')) + ' <span>*</span></label><div class="tk-rg" id="tkPenRg">' + tkPenRadio(o) + '</div><div id="tkPickW">' + pjpHtml('tk', tt('Nama penerima'), false) + '</div><p class="m" id="tkPenInfo"></p></div>' +
    '<div id="tkModeW" hidden><label for="tkMode">' + esc(tt('Mode progress')) + ' <span>*</span></label><select id="tkMode"><option value="SHARED">' + esc(tt('Bersama: satu progress untuk semua penerima')) + '</option><option value="INDIVIDUAL">' + esc(tt('Masing-masing: tiap penerima mengisi progress sendiri')) + '</option></select></div>' +
    '<label for="tkDl">' + esc(tt('Deadline')) + ' <span class="m">· ' + esc(tt('opsional')) + '</span></label><div class="tk-dlr"><div class="tk-dlt">' + tglF('tkDl', '') + '</div><input type="text" readonly class="jm-in tk-dlj" id="tkDj" data-judul="' + esc(tt('Jam deadline')) + '" placeholder="--:--" aria-label="' + esc(tt('Jam deadline')) + '" onclick="jmBuka(this)"></div><p class="m tk-dlh">' + esc(tt('Jam boleh dikosongkan; deadline berlaku sampai akhir hari (23:59).')) + '</p>' +
    '<label for="tkKons">' + esc(tt('Konteks')) + ' <span class="m">· ' + esc(tt('opsional')) + '</span></label><select id="tkKons">' + kons + '</select>' +
    '<div class="galat" id="tkGalat" role="alert"></div><button id="tkKirim" onclick="tkBuatKirim()">' + esc(tt('Simpan')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
  pjpGambar('tk'); tkBentukUbah(); var j = el('tkJudul'); if (j) { j.focus(); }
}
function tkPenRadio(o) {
  var w = o.tipe === 'WM', l = [['PILIH', tt('Pilih penerima')], ['SEMUA', tt(w ? 'Semua tim (termasuk saya)' : 'Semua tim')]];
  if (w) { l.push(['KECUALI', tt('Semua kecuali saya')]); }
  return l.map(function (x, i) { return '<label class="tk-rd"><input type="radio" name="tkPen" value="' + x[0] + '"' + (i === 0 ? ' checked' : '') + ' onchange="tkPenUbah()"> <span>' + esc(x[1]) + '</span></label>'; }).join('');
}
function tkPenDipilih() { var r = document.querySelector('input[name="tkPen"]:checked'); return r ? r.value : 'PILIH'; }
function tkIdsPenerima(bt) {   // daftar penerima menurut pilihan radio (TASK dan PEER)
  var o = TK.opsi || {}, pn = tkPenDipilih(), saya = o.saya && o.saya.id;
  if (pn === 'SEMUA') { return (o.orang || []).map(function (x) { return x.id; }); }
  if (pn === 'KECUALI') { return (o.orang || []).filter(function (x) { return x.id !== saya; }).map(function (x) { return x.id; }); }
  return (PJPK.tk && PJPK.tk.ids || []).slice();
}
function tkPenUbah() {
  var pn = tkPenDipilih(), pk = el('tkPickW'), inf = el('tkPenInfo'); if (pk) { pk.hidden = pn !== 'PILIH'; }
  if (inf) {
    if (pn === 'PILIH') { inf.textContent = ''; }
    else { var ids = tkIdsPenerima(tkBentukDipilih()), nm = {}; ((TK.opsi || {}).orang || []).forEach(function (x) { nm[x.id] = x.nama; }); inf.textContent = ids.length + ' ' + tt('penerima') + (ids.length ? ': ' + ids.slice(0, 6).map(function (i) { return nm[i]; }).join(', ') + (ids.length > 6 ? ' +' + (ids.length - 6) : '') : ''); }
  }
  tkModeTampil();
}
function tkBentukDipilih() { var r = document.querySelector('input[name="tkBentuk"]:checked'); return r ? r.value : 'SELF'; }
function tkBentukUbah() {
  var b = tkBentukDipilih(), o = TK.opsi || {}, w = el('tkPenerimaW'), ket = el('tkBentukKet'); if (!w) { return; }
  w.hidden = !(b === 'TASK' || b === 'PEER');
  var teks = {TASK: tt('Task untuk satu atau lebih anggota Tim Anda.'), PEER: tt('Task untuk rekan satu Tim (Anda boleh ikut menjadi penerima). Bila hanya Anda yang dipilih, Task menjadi Pengingat. Staff pengampu diberi tahu.'), SELF: tt('Pengingat pribadi: hanya Anda yang melihatnya.'),
    FOLLOW_UP: tt('Tindak lanjut ke Staff pengampu Anda') + (o.staff_pengelola ? ': ' + o.staff_pengelola.nama : '') + '.'};
  if (ket) { ket.textContent = teks[b] || ''; }
  tkPenUbah();
}
function tkModeTampil() { var m = el('tkModeW'); if (m) { var b = tkBentukDipilih(); m.hidden = !((b === 'TASK' || b === 'PEER') && tkIdsPenerima(b).length >= 2); } }
function tkDlNilai() { var t = el('tkDl').value || '', j = (el('tkDj') && el('tkDj').value) || ''; return t ? t + (j ? 'T' + j : '') : ''; }
async function tkBuatKirim() {
  var g = el('tkGalat'), b = el('tkKirim'), o = TK.opsi || {}, bt = tkBentukDipilih(); g.textContent = '';
  var judul = el('tkJudul').value.trim(); if (!judul) { g.textContent = tt('Judul wajib diisi.'); el('tkJudul').focus(); return; }
  var ids = [];
  if (bt === 'SELF') { ids = [o.saya && o.saya.id]; }
  else if (bt === 'FOLLOW_UP') { ids = [o.staff_pengelola && o.staff_pengelola.id]; }
  else {
    if (tkPenDipilih() === 'PILIH' && (el('pjp_tk').value || '').trim()) { g.textContent = tt('Pilih nama penerima dari daftar atau hapus ketikannya.'); return; }
    ids = tkIdsPenerima(bt); if (!ids.length) { g.textContent = tt('Pilih minimal satu penerima.'); return; }
  }
  ids = ids.filter(Boolean); if (!ids.length) { g.textContent = tt('Penerima tidak tersedia.'); return; }
  if (!(el('tkDl').value || '') && el('tkDj') && el('tkDj').value) { g.textContent = tt('Pilih tanggal deadline lebih dulu untuk memilih jam.'); return; }
  var kons = (el('tkKons').value || '').split('|'), data = {judul: judul, deskripsi: el('tkDesk').value.trim(), deadline: tkDlNilai(), assignee_ids: ids, mode: ids.length >= 2 && (bt === 'TASK' || bt === 'PEER') ? el('tkMode').value : 'SHARED', konteks_jenis: kons[0] || '', konteks_id: kons[1] || '', kode_ketukan: TK.ketukan};
  b.disabled = true; var r = await tulisAman('task_buat', data);
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); var id = r.data && r.data.task_id; if (id) { try { tkBaruLangsung(id, data, bt, ids); } catch (e) { TK.daftar = null; TK.det = null; TK.id = id; TK.masuk = 'maju'; } } else { TK.daftar = null; TK.det = null; } tampilTask(); return; }
  TK.ketukan = uuid(); b.disabled = false; g.textContent = (r.data && r.data.galat && Object.keys(r.data.galat).length ? Object.keys(r.data.galat).map(function (k) { return r.data.galat[k]; })[0] : pesanHasil(r).teks);
}

/* Web 1098: HP: tombol "Perbarui progress" di detail Task menjadi tombol melayang di pojok kanan bawah (di atas menu bawah); tombol aslinya di kepala disembunyikan lewat CSS.
   Memakai tombol asli (klik diteruskan), jadi syarat tampil (hak ubah progress, tanpa Sub-task aktif, Task masih terbuka) tetap ditentukan satu tempat. */
function fabPosisi() {   // Web 1098: tombol melayang tepat 10 px di atas menu bawah (tinggi menu bisa berbeda per perangkat/mode)
  var m = document.getElementById('menu'), ws = [document.getElementById('rkFab'), document.getElementById('tkFab'), document.getElementById('pnFab')];
  if (!m || !window.matchMedia || !window.matchMedia('(max-width:600px)').matches) { return; }
  var r = m.getBoundingClientRect(); if (!(r.height > 0)) { return; }
  var b = Math.max(0, Math.round(window.innerHeight - r.top + 10));
  ws.forEach(function (w) { if (w) { w.style.bottom = b + 'px'; } });
}
window.addEventListener('resize', function () { fabPosisi(); });
setInterval(fabPosisi, 700);   // menu bawah bisa berubah tinggi/posisi setelah animasi atau ganti mode
var TK_FAB = {t: 0, mo: null};
function tkFabSinkron() {
  TK_FAB.t = 0;
  var mobil = !!(window.matchMedia && window.matchMedia('(max-width:600px)').matches), isi = el('isi'), asal = (mobil && isi) ? isi.querySelector('.pj-ha button[onclick="tkProgBuka()"]') : null, w = el('tkFab');
  if (!asal) { if (w) { w.remove(); } return; }
  if (!w) { w = document.createElement('div'); w.id = 'tkFab'; document.body.appendChild(w); }
  var sv = asal.querySelector('svg'), teks = tt('Perbarui progress'), sig = teks + (asal.disabled ? '0' : '1');
  if (w.getAttribute('data-sig') === sig && w.firstChild) { return; }
  w.setAttribute('data-sig', sig); w.innerHTML = '';
  var b = document.createElement('button'); b.type = 'button'; b.disabled = !!asal.disabled; b.innerHTML = (sv ? sv.outerHTML : '') + '<span>' + esc(teks) + '</span>';
  b.onclick = function () { var a = isi && isi.querySelector('.pj-ha button[onclick="tkProgBuka()"]'); if (a) { a.click(); } };
  w.appendChild(b); fabPosisi();
}
function tkFabJadwal() { if (TK_FAB.t) { return; } TK_FAB.t = requestAnimationFrame(tkFabSinkron); }
(function () {
  function pasang() {
    var isi = document.getElementById('isi'); if (!isi || TK_FAB.mo) { return; }
    TK_FAB.mo = new MutationObserver(tkFabJadwal); TK_FAB.mo.observe(isi, {childList: true, subtree: true, attributes: true, attributeFilter: ['disabled']});
    window.addEventListener('resize', tkFabJadwal); tkFabJadwal();
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', pasang); } else { pasang(); }
})();

/* Web 1106: timer di kartu Ringkasan (detail Task dan detail Project) melayang di kanan bawah header yang menempel. Salinan timer dipasang di dalam wadah halaman
   (bukan di kartu kaca, karena kartu kaca membuat posisi 'fixed' ikut kartu); timer asli disembunyikan lewat kelas cdf. Salinan ikut berdetak lewat tkCdTik. */
function cdFlSinkron() {
  ['tkWadah', 'pjWadah'].forEach(function (id) {
    var w = el(id); if (!w) { return; }
    var hd = w.querySelector(':scope > .pj-hd'), asal = hd ? w.querySelector('.kartu .pn-st > .tk-cd.tk-cdm[data-dl]') : null, fl = w.querySelector(':scope > .cd-fl');
    if (!hd || !asal) { if (fl) { fl.remove(); } w.classList.remove('cdf'); return; }
    var dl = asal.getAttribute('data-dl');
    if (!fl || fl.getAttribute('data-dl') !== dl) {
      if (fl) { fl.remove(); }
      fl = document.createElement('div'); fl.className = 'cd-fl'; fl.setAttribute('data-dl', dl); fl.innerHTML = tkCdHtml(dl, true); w.appendChild(fl); w.classList.add('cdf');
      if (typeof tkCdMulai === 'function') { tkCdMulai(); }
    }
    var r = hd.getBoundingClientRect(), st = asal.parentNode, rs = st.getBoundingClientRect(), kt = st.parentNode.getBoundingClientRect();   // awal: sejajar tengah baris judul kartu Ringkasan; saat digulir ikut naik lalu menempel di bawah header
    var atas = Math.max(r.bottom + 6, rs.top + rs.height / 2 - fl.offsetHeight / 2);
    fl.style.top = Math.round(atas) + 'px'; fl.style.right = Math.max(8, Math.round(window.innerWidth - kt.right + 12)) + 'px';
  });
}
(function () {
  var t = 0; function jadwal() { if (t) { return; } t = requestAnimationFrame(function () { t = 0; try { cdFlSinkron(); } catch (e) {} }); }
  window.addEventListener('scroll', jadwal, {passive: true}); window.addEventListener('resize', jadwal);
  setInterval(jadwal, 500);
})();
