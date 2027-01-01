/* TEMPS-Web | js/app/16-siklus-akun.js | dipecah dari Index.html v860 (baris 9153-9320) | Web 861 | 7 Des 2026 */
/* ---------- T1.7b: Akun tidak aktif (pengguna) ---------- */
var SI = {st: null, ketukan: null};
var INA_KELUAR = false;
function masukInactive() {   // Web 1025: layar awal (foto) keluar dengan animasi sebelum aplikasi Inactive terbuka
  var b = document.body, kurang = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (INA_KELUAR) { return; }
  if (b.classList.contains('lp') && !kurang) { INA_KELUAR = true; b.classList.add('lp-keluar'); setTimeout(function () { INA_KELUAR = false; masukInaSungguh(); b.classList.remove('lp-keluar'); }, 760); return; }
  masukInaSungguh();
}
function masukInaSungguh() {
  el('hNama').textContent = ''; el('hJudul').hidden = true; el('hMode').hidden = true; el('hBel').hidden = true; el('hV').hidden = true; el('hSyncW').hidden = true; NOTIF_C = null; PROF_C = null;
  lihat('vApp'); buka('beranda'); profGambarKartu(); setTimeout(function () { profMuat(); }, 1500);
}
async function tampilInactive() {
  muat('Memuat…');
  var r = await ambil('aktivasi_status');
  if (r.kode_hasil !== 'OK') { el('isi').innerHTML = galatBox(r); return; }
  if (r.data.status === 'ACTIVE') { location.reload(); return; }
  SI.st = r.data; gambarInactive('');
}
function inaProjectBuka(id) { AR.tab = 'project'; AR.dt = {j: 'project', i: -1, id: id}; buka('arsip_kerja'); window.scrollTo(0, 0); }
/* CH-241: Beranda akun tidak aktif berupa kartu + grafik (keputusan pemilik 24 Des 2026). Susunan: angka ringkas; Status Akun + Kehadiran; Project + Aktivitas per Bulan; Sertifikat dan Raport + Riwayat Penilaian. */
var INA_PJ = null, INA_GAGAL = {};
var INA_WARNA = ['var(--b)', '#e0a020', '#d9605a', '#8b6fd6'];
function inaKartuB(ik, warna, judul, id, isi) { return '<div class="kartu"><div class="bd-h lk1"><div class="tile ' + warna + '">' + ikon(ik) + '</div><h3>' + esc(tt(judul)) + '</h3></div><div id="' + id + '">' + isi + '</div></div>'; }
function inaTunggu() { return '<div class="sk" aria-hidden="true">' + skB('55%', 16) + skB('100%', 110, ';margin:10px 0 0') + skB('40%', 12, ';margin:10px 0 0') + '</div>'; }
function inaKosong(teks) { return '<p class="m">' + esc(tt(teks)) + '</p>'; }
function inaLeg(warna, teks, nilai) { return '<span class="ina-lg"><i style="background:' + warna + '"></i>' + esc(tt(teks)) + (nilai === undefined ? '' : ' <b>' + nilai + '</b>') + '</span>'; }
function inaGagalB(k) { return INA_GAGAL[k] ? inaKosong('Belum bisa dimuat. Muat ulang halaman untuk mencoba lagi.') : inaTunggu(); }

function inaAngkaHtml() {
  var s = SI.st || {}, sj = String(s.sejak || ''), d = AR.d;
  var a = [['rkh', 't-blue', d && d.ringkas ? d.ringkas.length : '–', 'Bulan tercatat'], ['nilai', 't-mint', AR.dok === null ? '–' : AR.dok, 'Dokumen terbit'],
    ['tugas', 't-purple', (s.project_tetap || []).length, 'Project diikuti'], ['kehadiran', 't-yellow', sj ? Number(sj.slice(8, 10)) + ' ' + tglNamaBulan(Number(sj.slice(5, 7)) - 1).slice(0, 3) : '–', 'Tidak aktif sejak']];
  return a.map(function (x) { return '<div class="bd-an"><div class="tile ' + x[1] + '">' + ikon(x[0]) + '</div><div style="min-width:0"><b>' + x[2] + '</b><span>' + esc(tt(x[3])) + '</span></div></div>'; }).join('');
}
function inaHadirHtml() {
  if (!AR.d) { return inaGagalB('arsip'); }
  var n = [0, 0, 0];
  (AR.d.kehadiran_semua || []).forEach(function (x) { var st = String(x.status || ''); if (st.indexOf('HADIR') === 0) { n[0]++; } else if (st.indexOf('TIDAK_HADIR') === 0) { n[2]++; } else if (['IZIN', 'SAKIT', 'CUTI', 'TIDAK_TERSEDIA'].indexOf(st) >= 0) { n[1]++; } });
  var tot = n[0] + n[1] + n[2]; if (!tot) { return inaKosong('Belum ada data kehadiran.'); }
  var pc = Math.round(n[0] / tot * 100), o = 25, h = '<svg class="ina-dn" viewBox="0 0 42 42" role="img" aria-label="' + esc(tt('Hadir') + ' ' + pc + '%') + '">';
  n.forEach(function (v, i) { if (!v) { return; } var p = v / tot * 100; h += '<circle cx="21" cy="21" r="15.9" fill="none" style="stroke:' + INA_WARNA[i] + '" stroke-width="5" stroke-dasharray="' + p + ' ' + (100 - p) + '" stroke-dashoffset="' + o + '"/>'; o -= p; });
  h += '<text x="21" y="21" text-anchor="middle" font-size="7.5" font-weight="700" fill="currentColor">' + pc + '%</text><text x="21" y="26.5" text-anchor="middle" font-size="3.4" fill="currentColor" opacity=".65">' + esc(tt('hadir')) + '</text></svg>';
  return '<div class="ina-dw">' + h + '<div class="ina-lv">' + inaLeg(INA_WARNA[0], 'Hadir', n[0]) + inaLeg(INA_WARNA[1], 'Izin / Sakit / Cuti', n[1]) + inaLeg(INA_WARNA[2], 'Tanpa keterangan', n[2]) + '</div></div><p class="m">' + tot + ' ' + esc(tt('hari kerja selama periode')) + '</p>';
}
function inaSkalaY(maks, y0, tinggi, lebar, mulai) {   // tiga garis bantu
  return [mulai, (mulai + maks) / 2, maks].map(function (v) { var y = y0 - (v - mulai) / (maks - mulai) * tinggi; return '<line x1="26" x2="' + lebar + '" y1="' + y + '" y2="' + y + '" stroke="currentColor" opacity=".1"/><text x="20" y="' + (y + 3) + '" text-anchor="end" font-size="9" fill="currentColor" opacity=".55">' + Math.round(v) + '</text>'; }).join('');
}
function inaBulanPendek(ym) { return tglNamaBulan(Number(ym.slice(5, 7)) - 1).slice(0, 3); }
function inaAktivitasHtml() {
  var tombol = '<button type="button" class="s" onclick="menuKlik(\'arsip_kerja\')">' + esc(tt('Buka Arsip Kerja')) + '</button>';
  if (!AR.d) { return inaGagalB('arsip') + tombol; }
  var peta = {}, tambah = function (t, k) { var m = String(t || '').slice(0, 7); if (!/^\d{4}-\d{2}$/.test(m)) { return; } (peta[m] = peta[m] || [0, 0])[k]++; };
  (AR.d.kehadiran_semua || []).forEach(function (x) { if (String(x.status || '').indexOf('HADIR') === 0) { tambah(x.tanggal, 0); } });
  (AR.d.task_semua || []).forEach(function (x) { tambah(x.tanggal, 1); });
  var bln = Object.keys(peta).sort().slice(-6); if (!bln.length) { return inaKosong('Belum ada data kerja pada periode ini.') + tombol; }
  var maks = 10; bln.forEach(function (m) { maks = Math.max(maks, peta[m][0], peta[m][1]); }); maks = Math.ceil(maks / 10) * 10;
  var lb = 292 / bln.length, h = '<svg viewBox="0 0 320 150" style="width:100%;height:auto" role="img" aria-label="' + esc(tt('Aktivitas per Bulan') + ': ' + bln.map(function (m) { return inaBulanPendek(m) + ' ' + peta[m][0] + ' ' + tt('Hari hadir') + ' ' + peta[m][1] + ' Task'; }).join(', ')) + '">' + inaSkalaY(maks, 128, 100, 318, 0);
  bln.forEach(function (m, i) {
    var tgh = 26 + i * lb + lb / 2;
    [0, 1].forEach(function (k) { var t = peta[m][k] / maks * 100; h += '<rect x="' + (tgh - 15 + k * 16) + '" y="' + (128 - t) + '" width="14" height="' + t + '" rx="3" style="fill:' + INA_WARNA[k ? 3 : 0] + '"><title>' + peta[m][k] + '</title></rect>'; });
    h += '<text x="' + tgh + '" y="143" text-anchor="middle" font-size="10" fill="currentColor" opacity=".65">' + inaBulanPendek(m) + '</text>';
  });
  return h + '</svg><div class="ina-lh">' + inaLeg(INA_WARNA[0], 'Hari hadir') + inaLeg(INA_WARNA[3], 'Task') + '</div>' + tombol;
}
function inaSkorHtml() {
  if (!AR.d) { return inaGagalB('arsip'); }
  var d = (AR.d.skor || []).filter(function (x) { return x.jenis === 'BULAN' && !x.tersembunyi && x.skor_akhir !== '' && x.skor_akhir !== null && isFinite(Number(x.skor_akhir)); })
    .sort(function (a, b) { return String(a.periode) < String(b.periode) ? -1 : 1; }).slice(-6);
  if (!d.length) { return inaKosong('Belum ada skor bulanan yang final.'); }
  var v = d.map(function (x) { return Number(x.skor_akhir); }), mn = Math.max(0, Math.floor((Math.min.apply(null, v) - 5) / 10) * 10), mx = 100;
  var px = function (i) { return d.length === 1 ? 172 : 44 + i * (256 / (d.length - 1)); }, py = function (n) { return 118 - (n - mn) / (mx - mn) * 100; };
  var angka = function (n) { return n.toFixed(1).replace('.', ','); };
  var h = '<svg viewBox="0 0 320 140" style="width:100%;height:auto" role="img" aria-label="' + esc(tt('Riwayat Penilaian') + ': ' + d.map(function (x, i) { return inaBulanPendek(x.periode) + ' ' + angka(v[i]); }).join(', ')) + '">' + inaSkalaY(mx, 118, 100, 318, mn);
  h += '<polyline fill="none" style="stroke:var(--b)" stroke-width="2.5" stroke-linejoin="round" points="' + v.map(function (n, i) { return px(i) + ',' + py(n); }).join(' ') + '"/>';
  d.forEach(function (x, i) { h += '<circle cx="' + px(i) + '" cy="' + py(v[i]) + '" r="3.5" style="fill:var(--b)"/><text x="' + px(i) + '" y="' + (py(v[i]) - 8) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="currentColor">' + angka(v[i]) + '</text><text x="' + px(i) + '" y="136" text-anchor="middle" font-size="10" fill="currentColor" opacity=".65">' + inaBulanPendek(x.periode) + '</text>'; });
  return h + '</svg><p class="m">' + esc(tt('Skor bulanan yang sudah final')) + '</p>';
}
function inaDokHtml() {
  if (!SRD.d && !SRS.r) { return inaGagalB('dok'); }
  inaBaris();   // mengisi SRD.tampil: sertifikat terbaru dulu, lalu raport
  var d = SRD.tampil.slice(0, 3); if (!d.length) { return inaKosong('Belum ada dokumen yang terbit.'); }
  return d.map(function (x, i) { return '<div class="baris"><div class="grow"><b>' + esc(tt(x.jenis || '')) + '</b><div class="m">' + esc(inaPer(x)) + '</div></div><button type="button" class="s" onclick="inaBaris();inaUnduh(' + i + ')">' + esc(tt(x.butuh_feedback ? 'Isi feedback' : 'Unduh')) + '</button></div>'; }).join('') +
    '<button type="button" class="s" onclick="menuKlik(\'sert_raport\')">' + esc(tt('Lihat semua')) + ' (' + SRD.tampil.length + ')</button>';
}
function inaProjectHtml() {
  return ((SI.st && SI.st.project_tetap) || []).map(function (p) {
    var r = (INA_PJ || []).filter(function (x) { return x.id === p.id; })[0], v = r && r.progress ? r.progress.overall : null, ang = v === null || v === undefined || v === '' ? null : Math.max(0, Math.min(100, Math.round(Number(v))));
    return '<div class="ina-pj"><b>' + esc(p.nama) + '</b><div class="m">' + esc(tt(p.peran && p.peran !== 'LEADER' ? 'Anda masih anggota Project ini sampai' : 'Anda masih Leader Project ini sampai') + ' ' + tglPendek(p.sampai)) + '</div>' +
      (ang === null ? '' : '<div class="ina-bar"><i style="width:' + ang + '%"></i></div><div class="m">Progress ' + ang + '%</div>') +
      '<button type="button" onclick="inaProjectBuka(\'' + esc(p.id) + '\')">' + esc(tt('Buka Project')) + '</button></div>';
  }).join('');
}
function inaStatusHtml(pesan) {
  var s = SI.st, a = s.pengajuan;
  var h = '<p><span class="pill p-off">' + esc(tt('Tidak aktif')) + '</span></p><p>' + esc(tt('Data dan sertifikat kamu tetap tersimpan. Kamu dapat mengajukan aktivasi ulang kepada Administrator.')) + '</p>' +
    (s.sejak ? '<p class="m">' + esc(tt('Tidak aktif sejak') + ' ' + tglPendek(s.sejak)) + '</p>' : '') + (s.alasan_inactive ? '<p class="m">' + esc(tt('Alasan') + ': ' + s.alasan_inactive) + '</p>' : '');
  if (pesan) { h += '<p class="hijau" role="status">' + esc(pesan) + '</p>'; }
  if (a && a.status === 'MENUNGGU') {
    h += '<p><span class="pill p-wait">Menunggu keputusan</span></p><p class="m">Diajukan ' + tglPendek(a.diajukan) + '</p><p>' + esc(a.alasan) + '</p>' +
      (a.periode_mulai ? '<p class="m">' + esc('Periode diajukan: ' + a.periode_mulai + ' s.d. ' + a.periode_selesai) + '</p>' : '');
  } else {
    if (a && a.status === 'DITOLAK') { h += '<p><span class="pill p-bad">Pengajuan terakhir ditolak</span></p>' + (a.alasan_tolak ? '<p class="m">' + esc('Alasan: ' + a.alasan_tolak) + '</p>' : ''); }
    else { h += '<p class="m">' + esc(tt('Belum ada pengajuan aktivasi ulang.')) + '</p>'; }
    if (s.bisa_ajukan) { h += '<button onclick="siBukaAjukan()">Ajukan aktivasi ulang</button>'; }
  }
  if (s.ada_arsip) { h += barisMenu('Lihat arsip Group Department lama', 'tampilArsip()'); }
  return h;
}
function gambarInactive(pesan) {
  var s = SI.st, pj = (s.project_tetap || []).length, h = kepala('Akun tidak aktif');
  h += '<div class="bd-ina"><div class="kartu bd-ang sk-lebar" id="inaAngka">' + inaAngkaHtml() + '</div><div class="bd-g">';
  h += '<div class="bd-c c1">' + inaKartuB('profil', 't-pink', 'Status Akun', 'inaStatus', inaStatusHtml(pesan)) + lmSlot() +   // Web 940: Laporan Magang tetap dapat dikirim setelah akun Inactive
    inaKartuB('kehadiran', 't-yellow', 'Kehadiran Selama Periode', 'inaHadir', inaHadirHtml()) + '</div>';
  h += '<div class="bd-c c2">' + (pj ? inaKartuB('tugas', 't-purple', 'Project yang Masih Diikuti', 'inaProject', inaProjectHtml()) : '') + inaKartuB('rkh', 't-blue', 'Aktivitas per Bulan', 'inaAktiv', inaAktivitasHtml()) + '</div>';
  h += '<div class="bd-c c3">' + inaKartuB('nilai', 't-mint', 'Sertifikat dan Raport', 'inaDokB', inaDokHtml()) + inaKartuB('performa', 't-blue', 'Riwayat Penilaian', 'inaSkor', inaSkorHtml()) + '</div></div></div>';
  el('isi').innerHTML = h; lmBerandaInit(); inaBerandaMuat();
}
function inaIsi() {
  if (HAL !== 'beranda' || !el('inaAngka')) { return; }
  var p = {inaAngka: inaAngkaHtml, inaHadir: inaHadirHtml, inaAktiv: inaAktivitasHtml, inaSkor: inaSkorHtml, inaDokB: inaDokHtml, inaProject: inaProjectHtml};
  Object.keys(p).forEach(function (id) { var w = el(id), isi; if (w) { isi = p[id](); if (w._isi !== isi) { w.innerHTML = isi; w._isi = isi; } } });
}
function inaBerandaMuat() {   // isi kartu dari cache dulu, lalu segarkan senyap
  INA_GAGAL = {};
  ambil('arsip_kerja_saya', {}, {cache: true}).then(function (r) { if (r.kode_hasil === 'OK') { AR.d = r.data; } else { INA_GAGAL.arsip = true; } inaIsi(); });
  Promise.all([ambil('sertifikat_saya_daftar', {}, {cache: true}), ambil('raport_bulanan_saya', {}, {cache: true})]).then(function (rs) {
    if (rs[0].kode_hasil === 'OK') { SRD.d = rs[0].data; } if (rs[1].kode_hasil === 'OK') { SRS.r = rs[1].data; }
    if (!SRD.d && !SRS.r) { INA_GAGAL.dok = true; } inaIsi();
  });
  arDokHitung().then(inaIsi);
  if ((SI.st.project_tetap || []).length) { ambil('proyek_daftar', {}, {cache: true}).then(function (r) { if (r.kode_hasil === 'OK') { INA_PJ = r.data.project; inaIsi(); } }); }
}
function siBukaAjukan() {
  SI.ketukan = uuid();
  var st = SI.st.student;
  dlg('<h3>Ajukan aktivasi ulang</h3><label for="siAlasan">Alasan <span>*</span></label><textarea id="siAlasan" rows="3" maxlength="300" placeholder="Tulis alasan (maks. 300 karakter)"></textarea><div class="galat" id="siGalatAlasan" role="alert"></div>' +
    (st ? '<p class="m">Periode magang baru (opsional; Administrator dapat mengubahnya).</p><label for="siMulai">Tanggal mulai</label>' + tglF('siMulai', '') + '<label for="siSelesai">Tanggal selesai</label>' + tglF('siSelesai', '') + '<div class="galat" id="siGalatPeriode" role="alert"></div>' : '') +
    '<div class="galat" id="siGalat" role="alert"></div><button id="siKirim" onclick="siAjukan()">Kirim pengajuan</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
async function siAjukan() {
  var al = el('siAlasan').value.trim(), g = el('siGalat'), b = el('siKirim');
  ['siGalatAlasan', 'siGalat'].forEach(function (x) { el(x).textContent = ''; }); if (el('siGalatPeriode')) { el('siGalatPeriode').textContent = ''; }
  if (!al) { el('siGalatAlasan').textContent = tt('Alasan wajib diisi'); return; }
  var d = {alasan: al, kode_ketukan: SI.ketukan};
  if (el('siMulai')) { d.periode_mulai = el('siMulai').value; d.periode_selesai = el('siSelesai').value; }
  b.disabled = true;
  var r = await tulisAman('aktivasi_ajukan', d);
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); tampilInactive(); return; }
  SI.ketukan = uuid(); b.disabled = false;
  var ga = r.data && r.data.galat;
  if (ga) { if (ga.alasan) { el('siGalatAlasan').textContent = tt(ga.alasan); } var gp = ga.periode_mulai || ga.periode_selesai; if (gp && el('siGalatPeriode')) { el('siGalatPeriode').textContent = tt(gp); } if (!(ga.alasan || gp)) { g.textContent = pesanHasil(r).teks; } }
  else { g.textContent = pesanHasil(r).teks; }
}

/* ---------- T1.7b: Siklus akun (Administrator) ---------- */
var SK = {d: null, ketukan: {}, opsi: null};
var JENIS_INAKTIF = {MUNDUR: 'Mundur', BERAKHIR_AWAL: 'Masa berakhir lebih awal', MASA_BERAKHIR: 'Masa berakhir'};
async function tampilSiklus(pesan) {
  if (apBalik()) { return; }
  if (!pesan) { muat('Memuat siklus akun…'); }   // Index 729: setelah simpan, halaman tetap tampil (tanpa kerangka) sampai data baru siap
  var r = await ambil('siklus_daftar');
  if (r.kode_hasil !== 'OK') { el('isi').innerHTML = galatBox(r); return; }
  SK.d = r.data;
  var d = r.data, h = kepala('Siklus akun') + '<div class="kartu"><button class="s k" onclick="kembaliAsal()">‹ Kembali</button> <button onclick="skBukaTandai()">Nonaktifkan akun…</button> <button class="s" onclick="skBukaPeriode()">Ubah periode…</button>' +
    (pesan ? '<p class="hijau" role="status">' + esc(pesan) + '</p>' : '') + '</div>';
  h += '<div class="kartu"><h3>Akun tidak aktif</h3>';
  if (!d.nonaktif.length) { h += '<p class="m">Tidak ada akun tidak aktif.</p>'; }
  d.nonaktif.forEach(function (x, i) {
    h += '<div class="baris' + (x.pengajuan ? ' perlu' : '') + '" style="cursor:default;align-items:flex-start"><div class="grow"><b>' + esc(x.nama) + '</b>' + (x.pengajuan ? ' <span class="pill p-bad pj-nt">' + esc(tt('Perlu tindakan')) + '</span>' : '') + '<div class="m">' + esc(x.email) + ' · ' + esc(ptLabel(x.tipe)) + '</div>' +
      (x.sejak ? '<div class="m">Sejak ' + tglPendek(x.sejak) + '</div>' : '') + (x.jenis && JENIS_INAKTIF[x.jenis] ? '<div class="m">' + esc('Jenis: ' + JENIS_INAKTIF[x.jenis]) + '</div>' : '') + (x.alasan ? '<div class="m">' + esc('Alasan: ' + x.alasan) + '</div>' : '') +
      (x.pengajuan ? '<div style="margin-top:6px"><span class="pill p-wait" style="position:static">Mengajukan aktivasi ulang</span><div class="m">' + esc(x.pengajuan.alasan) + '</div>' +
        (x.pengajuan.periode_mulai ? '<div class="m">' + esc('Periode: ' + x.pengajuan.periode_mulai + ' s.d. ' + x.pengajuan.periode_selesai) + '</div>' : '') + '</div>' : '') +
      '<div style="margin-top:8px"><button onclick="skBukaAktif(' + i + ')">Aktifkan ulang</button>' + (x.tipe === 'EMPLOYEE' ? ' <button class="s" onclick="skBukaTanggal(\'' + esc(x.person_id) + '\')">Koreksi tanggal…</button>' : '') + '' + (x.tipe === 'STUDENT' ? ' <button class="s" onclick="skBukaPeriode(\'' + esc(x.person_id) + '\')">Ubah periode…</button>' : '') + (x.pengajuan ? ' <button class="s" onclick="skBukaTolak(' + i + ')">Tolak pengajuan</button>' : '') + '</div></div></div>';
  });
  h += '</div><div class="kartu"><h3>Penonaktifan terjadwal</h3>';
  if (!d.terjadwal.length) { h += '<p class="m">Tidak ada yang terjadwal.</p>'; }
  d.terjadwal.forEach(function (x, i) {
    h += '<div class="baris" style="cursor:default;align-items:flex-start"><div class="grow"><b>' + esc(x.nama) + '</b><div class="m">' + esc(ptLabel(x.tipe)) + ' · berlaku ' + tglPendek(x.tanggal) + '</div>' + (x.jenis && JENIS_INAKTIF[x.jenis] ? '<div class="m">' + esc('Jenis: ' + JENIS_INAKTIF[x.jenis]) + '</div>' : '') +
      (x.alasan ? '<div class="m">' + esc('Alasan: ' + x.alasan) + '</div>' : '') +
      (x.status === 'DITAHAN' ? '<div style="margin-top:6px"><span class="pill p-bad" style="position:static">Ditahan</span><div class="m">Staff masih punya anggota Active; pindahkan dahulu.</div></div>' : '') +
      '<div class="galat" id="skGB_' + i + '" role="alert"></div><div style="margin-top:8px"><button class="s" onclick="skBatal(' + i + ')">Batalkan</button></div></div></div>';
  });
  el('isi').innerHTML = h + '</div>';
}
/* Web 1194 (CH-255): Administrator membetulkan tanggal masuk/berakhir Employee yang dipakai Surat Paklaring. */
async function skBukaTanggal(id) {
  dlg('<h3>Koreksi tanggal</h3><p class="m">Memuat…</p>');
  var r = await ambil('siklus_tanggal_lihat', {person_id: id}, {langsung: true});
  if (r.kode_hasil !== 'OK') { dlg('<h3>Koreksi tanggal</h3><p class="galat">' + esc(pesanHasil(r).teks) + '</p><button class="s" onclick="tutupDlg()">Tutup</button>'); return; }
  var d = r.data; SK.ketukan.tgl = uuid();
  dlg('<h3>Koreksi tanggal</h3><p class="m">' + esc(d.nama) + '. Tanggal ini dipakai Surat Paklaring.</p>' +
    (d.terbit.length ? '<div class="pita" role="alert">' + esc('Paklaring ' + d.terbit.join(', ') + ' sudah terbit dan tidak berubah sendiri. Setelah koreksi, minta Staff menerbitkan ulang.') + '</div>' : '') +
    '<label for="skTm">Tanggal masuk</label>' + tglF('skTm', d.tanggal_masuk, '', false, SK.d.hari) + '<label for="skTb">Tanggal berakhir</label>' + tglF('skTb', d.tanggal_berakhir, '', false, SK.d.hari) +
    '<label for="skTa">Alasan <span>*</span></label><textarea id="skTa" rows="3" maxlength="300"></textarea><div class="galat" id="skGT" role="alert"></div>' +
    '<button id="skTk" onclick="skSimpanTanggal(\'' + esc(id) + '\')">Simpan</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
async function skSimpanTanggal(id) {
  var g = el('skGT'), b = el('skTk'); g.textContent = '';
  var al = (el('skTa').value || '').trim();
  if (al.length < 5) { g.textContent = 'Alasan wajib diisi (minimal 5 huruf).'; el('skTa').focus(); return; }
  b.disabled = true; b.classList.add('sibuk');
  var r = await tulisAman('siklus_tanggal_koreksi', {person_id: id, tanggal_masuk: el('skTm').value, tanggal_berakhir: el('skTb').value, alasan: al, kode_ketukan: SK.ketukan.tgl});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); tampilSiklus('Tanggal diperbarui.'); return; }
  SK.ketukan.tgl = uuid(); b.disabled = false; b.classList.remove('sibuk'); g.textContent = pesanHasil(r).teks;
}
/* Web 1197: tampilkan hari kerja terakhir dan peringatkan bila sertifikat sudah terbit (keputusan pemilik 24 Des). */
var AKI = {};
async function akhiriInfo(orang, tgl, wadah, aksi) {
  var w = el(wadah), o = el(orang), t = el(tgl); if (!w || !t) { return; }
  var id = o ? o.value : orang;
  if (!t._aki) { t._aki = 1; new MutationObserver(function () { akhiriInfoGambar(tgl, wadah); }).observe(t, {attributes: true, attributeFilter: ['value']}); }   // pemilih tanggal hanya mengisi value kolom tersembunyi (tanpa event)
  AKI = {id: id, dok: []}; akhiriInfoGambar(tgl, wadah);
  if (!id) { return; }
  var r = await ambil(aksi, {person_id: id}, {langsung: true, senyap: true});
  if (r.kode_hasil === 'OK' && AKI.id === id) { AKI.dok = r.data.dokumen || []; akhiriInfoGambar(tgl, wadah); }
}
function hariSebelum(iso) { var p = String(iso).split('-'); return new Date(Date.UTC(+p[0], p[1] - 1, +p[2] - 1)).toISOString().slice(0, 10); }
function akhiriInfoGambar(tgl, wadah) {
  var w = el(wadah), t = el(tgl); if (!w || !t) { return; }
  if (!AKI.id || !/^\d{4}-\d{2}-\d{2}$/.test(t.value)) { w.innerHTML = ''; return; }
  var akhir = hariSebelum(t.value), kena = AKI.dok.filter(function (d) { return d.sampai > akhir; });
  w.innerHTML = '<p class="m" style="margin:6px 0">' + esc(tt('Hari kerja terakhir') + ': ') + '<b>' + esc(tglPendek(akhir)) + '</b></p>' +
    (kena.length ? '<div class="pita" role="alert">' + esc(tt('Sertifikat sudah terbit dan periodenya akan berubah, jadi perlu diterbitkan ulang') + ': ' + kena.map(function (d) { return d.nomor; }).join(', ')) + '</div>' : '');
}
Object.assign(KAMUS, {'Hari kerja terakhir': 'Last working day', 'Sertifikat sudah terbit dan periodenya akan berubah, jadi perlu diterbitkan ulang': 'A certificate is already issued and its period will change, so it must be reissued'});
function skKet(k) { SK.ketukan[k] = SK.ketukan[k] || uuid(); return SK.ketukan[k]; }
async function skBatal(i) {
  var x = SK.d.terjadwal[i], g = el('skGB_' + i); g.textContent = '';
  var r = await tulisAman('siklus_batal', {id: x.id, kode_ketukan: skKet('b' + x.id)});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tampilSiklus('Penonaktifan terjadwal dibatalkan.'); return; }
  delete SK.ketukan['b' + x.id]; g.textContent = pesanHasil(r).teks;
}
function skBukaTandai() {
  SK.ketukan.tandai = uuid();
  var kand = SK.d.kandidat, opt = '<option value="">Pilih…</option>';
  kand.forEach(function (x, i) { opt += '<option value="' + esc(x.person_id) + '"' + ((x.hambatan || x.terjadwal) ? ' disabled' : '') + '>' + esc(x.nama + ' · ' + ptLabel(x.tipe) + (x.hambatan ? ' (tidak bisa: ' + x.hambatan + ')' : (x.terjadwal ? ' (sudah terjadwal)' : ''))) + '</option>'; });
  dlg('<h3>Nonaktifkan akun</h3><p class="m">Akun menjadi Inactive pada tanggal efektif; peran dan penempatan ditutup. Student juga menjadi Inactive otomatis setelah masa magang berakhir.</p>' +
    '<label for="skOrang">Orang <span>*</span></label><select id="skOrang" onchange="skGantiOrang()">' + opt + '</select>' +
    '<div id="skBlokJenis" hidden><label for="skJenis" id="skLJenis">Jenis penonaktifan Student <span>*</span></label><select id="skJenis"><option value="">Pilih…</option><option value="MUNDUR">Mundur (tanpa Sertifikat)</option><option value="BERAKHIR_AWAL">Masa berakhir lebih awal (tetap menempuh alur Sertifikat)</option></select><div class="galat" id="skGJenis" role="alert"></div></div>' +
    '<label for="skTgl">Tanggal efektif</label>' + tglF('skTgl', SK.d.hari, SK.d.hari) + '<div class="galat" id="skGTgl" role="alert"></div><div id="skInfo"></div>' +
    '<label for="skAlasan">Alasan <span>*</span></label><textarea id="skAlasan" rows="3" maxlength="200" placeholder="Tulis alasan (maks. 200 karakter)"></textarea><div class="galat" id="skGAlasan" role="alert"></div>' +
    '<div class="galat" id="skGalat" role="alert"></div><button id="skKirim" onclick="skTandai()">Nonaktifkan</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
function skGantiOrang() {
  akhiriInfo('skOrang', 'skTgl', 'skInfo', 'siklus_cek_lihat');
  var id = el('skOrang').value, x = SK.d.kandidat.filter(function (k) { return k.person_id === id; })[0];
  var stu = x && x.tipe === 'STUDENT', emp = x && x.tipe === 'EMPLOYEE';
  el('skBlokJenis').hidden = !(stu || emp);
  if (stu || emp) {   // Employee (CH-208): jenis opsional di jalur Administrator; Staff wajib memilih di Tim Saya
    el('skLJenis').innerHTML = stu ? 'Jenis penonaktifan Student <span>*</span>' : 'Jenis penonaktifan Employee';
    el('skJenis').innerHTML = '<option value="">' + (stu ? 'Pilih…' : '(tanpa jenis)') + '</option>' + (stu
      ? '<option value="MUNDUR">Mundur (tanpa Sertifikat)</option><option value="BERAKHIR_AWAL">Masa berakhir lebih awal (tetap menempuh alur Sertifikat)</option>'
      : '<option value="KETERLIBATAN_BERAKHIR">Keterlibatan berakhir (Surat Paklaring terbit)</option><option value="LAINNYA">Lainnya (tanpa dokumen)</option>');
  }
}
async function skTandai() {
  ['skGTgl', 'skGAlasan', 'skGalat', 'skGJenis'].forEach(function (x) { el(x).textContent = ''; });
  var p = el('skOrang').value, al = el('skAlasan').value.trim(), tg = el('skTgl').value, g = el('skGalat'), b = el('skKirim');
  if (!p) { g.textContent = tt('Pilih orang yang akan dinonaktifkan'); return; }
  if (!al) { el('skGAlasan').textContent = tt('Alasan wajib diisi'); return; }
  var jn = el('skBlokJenis').hidden ? '' : el('skJenis').value;
  var kand = SK.d.kandidat.filter(function (k) { return k.person_id === p; })[0];
  if (!el('skBlokJenis').hidden && !jn && kand && kand.tipe === 'STUDENT') { el('skGJenis').textContent = tt('Pilih jenis penonaktifan Student'); return; }
  b.disabled = true;
  var r = await tulisAman('siklus_tandai', {person_id: p, tanggal_efektif: tg, alasan: al, jenis: jn, kode_ketukan: SK.ketukan.tandai});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); tampilSiklus(r.data && r.data.langsung ? 'Akun dinonaktifkan.' : 'Penonaktifan dijadwalkan.'); return; }
  SK.ketukan.tandai = uuid(); b.disabled = false;
  var ga = r.data && r.data.galat;
  if (ga && (ga.alasan || ga.tanggal_efektif || ga.jenis)) { if (ga.jenis) { el('skGJenis').textContent = tt(ga.jenis); } if (ga.alasan) { el('skGAlasan').textContent = tt(ga.alasan); } if (ga.tanggal_efektif) { el('skGTgl').textContent = tt(ga.tanggal_efektif); } }
  else { g.textContent = pesanHasil(r).teks; }
}
// Web 953: Administrator mengubah periode (mulai/selesai) Student Active atau Inactive (aksi siklus_ubah_periode; untuk uji dan koreksi).
function skBukaPeriode(pid) {
  SK.ketukan.periode = uuid();
  var st = (SK.d && SK.d.student) || [], opt = '<option value="">Pilih…</option>';
  if (!pid && st.length) { pid = st[0].person_id; }   // langsung terpilih agar tanggal mulai/selesai terisi dari periode saat ini
  st.forEach(function (x) { opt += '<option value="' + esc(x.person_id) + '"' + (x.person_id === pid ? ' selected' : '') + '>' + esc(x.nama + ' · ' + (x.status === 'ACTIVE' ? 'Aktif' : 'Tidak aktif') + ' · ' + (x.periode_mulai || '?') + ' s.d. ' + (x.periode_selesai || '?')) + '</option>'; });
  dlg('<h3>Ubah periode Student</h3><p class="m">Mengubah tanggal mulai dan selesai periode magang/riset. Tanggal selesai yang sudah lewat membuat akun Aktif menjadi Tidak aktif otomatis pada pemeriksaan berikutnya. Sertifikat yang sudah terbit tidak berubah. Perubahan tercatat di audit.</p>' +
    '<label for="skPOrang">Student <span>*</span></label><select id="skPOrang" onchange="skGantiPeriode()">' + opt + '</select>' +
    '<label>Periode (mulai sampai selesai) <span>*</span></label><div id="skPMw"></div><div class="m" id="skPPer" role="status"></div><div class="galat" id="skGPM" role="alert"></div><div class="galat" id="skGPS" role="alert"></div>' +
    '<label for="skPAlasan">Alasan <span>*</span></label><textarea id="skPAlasan" rows="3" maxlength="200" placeholder="Tulis alasan (maks. 200 karakter)"></textarea><div class="galat" id="skGPA" role="alert"></div>' +
    '<div class="galat" id="skGPG" role="alert"></div><button id="skPKirim" onclick="skSimpanPeriode()">Simpan periode</button> <button class="s" onclick="tutupDlg()">Batal</button>');
  skGantiPeriode();
}
function skGantiPeriode() {   // Web 1089: satu tombol rentang (kalender TEMPS, tanpa batas tanggal)
  var id = el('skPOrang').value, x = ((SK.d && SK.d.student) || []).filter(function (k) { return k.person_id === id; })[0] || {};
  el('skPMw').innerHTML = '<input type="hidden" id="skPM" value="' + esc(x.periode_mulai || '') + '"><input type="hidden" id="skPS" value="' + esc(x.periode_selesai || '') + '">' +
    '<div class="rentang" id="skPBtn" role="button" tabindex="0" onclick="skKalPeriode()" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){skKalPeriode();event.preventDefault();}"></div>';
  skTampilPeriode();
}
function skTampilPeriode() {
  var m = el('skPM').value, e = el('skPS').value, b = el('skPBtn');
  b.textContent = m && e ? tglIndah(m) + ' – ' + tglIndah(e) : tt('Pilih tanggal mulai sampai selesai'); b.className = 'rentang' + (m && e ? '' : ' kosong');
  el('skPPer').textContent = dfPerPeringat(m, e);
}
function skKalPeriode() {
  rkKalRentang(el('skPM').value, el('skPS').value, function (a, b) { el('skPM').value = a; el('skPS').value = b; skTampilPeriode(); });
}
async function skSimpanPeriode() {
  ['skGPM', 'skGPS', 'skGPA', 'skGPG'].forEach(function (x) { el(x).textContent = ''; });
  var p = el('skPOrang').value, m = el('skPM').value, e = el('skPS').value, al = el('skPAlasan').value.trim(), g = el('skGPG'), b = el('skPKirim');
  if (!p) { g.textContent = tt('Pilih Student'); return; }
  if (!m) { el('skGPM').textContent = tt('Tanggal mulai wajib diisi'); return; }
  if (!e) { el('skGPS').textContent = tt('Tanggal selesai wajib diisi'); return; }
  if (e < m) { el('skGPS').textContent = tt('Tanggal selesai tidak boleh sebelum tanggal mulai'); return; }
  if (!al) { el('skGPA').textContent = tt('Alasan wajib diisi'); return; }
  b.disabled = true;
  var r = await tulisAman('siklus_ubah_periode', {person_id: p, periode_mulai: m, periode_selesai: e, alasan: al, kode_ketukan: SK.ketukan.periode});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); tampilSiklus(r.data && r.data.inactive ? 'Periode Student diubah; akun menjadi tidak aktif karena periodenya sudah lewat.' : 'Periode Student diubah.'); return; }
  SK.ketukan.periode = uuid(); b.disabled = false;
  var ga = r.data && r.data.galat;
  if (ga && (ga.alasan || ga.periode_mulai || ga.periode_selesai)) { if (ga.periode_mulai) { el('skGPM').textContent = tt(ga.periode_mulai); } if (ga.periode_selesai) { el('skGPS').textContent = tt(ga.periode_selesai); } if (ga.alasan) { el('skGPA').textContent = tt(ga.alasan); } }
  else { g.textContent = pesanHasil(r).teks; }
}
async function skBukaAktif(i) {
  var x = SK.d.nonaktif[i];
  dlg('<div class="kartu tengah"><div class="spin"></div>Memuat pilihan…</div>');
  var r = await ambil('aktivasi_opsi', {person_id: x.person_id});
  if (r.kode_hasil !== 'OK') { dlg('<h3>Aktifkan ulang</h3><p class="galat">' + esc(pesanHasil(r).teks) + '</p><button class="s" onclick="tutupDlg()">Tutup</button>'); return; }
  var o = r.data, aju = o.pengajuan, sel = function (id, lbl, arr, fn) {
    return '<label for="' + id + '">' + lbl + ' <span>*</span></label><select id="' + id + '"><option value="">Pilih…</option>' + arr.map(fn).join('') + '</select><div class="galat" id="' + id + 'G" role="alert"></div>';
  };
  SK.ketukan['a' + o.person_id] = SK.ketukan['a' + o.person_id] || uuid(); SK.opsi = o;
  var f = '';
  if (o.tipe === 'EMPLOYEE' || o.tipe === 'STUDENT') {
    f += sel('skStaff', 'Staff penanggung jawab', o.staf, function (s) { return '<option value="' + esc(s.id) + '">' + esc(s.nama + (s.department ? ' · ' + s.department : '')) + '</option>'; });
    f += sel('skJab', 'Jabatan Formal', o.jabatan, function (j) { return '<option value="' + esc(j.id) + '">' + esc(j.nama) + '</option>'; });
    if (o.tipe === 'STUDENT') {
      f += '<label for="skMulai">Periode mulai <span>*</span></label>' + tglF('skMulai', (aju && aju.periode_mulai) || SK.d.hari) + '<label for="skSelesai">Periode selesai <span>*</span></label>' + tglF('skSelesai', (aju && aju.periode_selesai) || '') + '<div class="galat" id="skPerG" role="alert"></div>';
    }
  } else if (o.tipe === 'STAFF' || o.tipe === 'DEPT_HEAD') {
    f += sel('skUnit', 'Department', o.departments, function (u) { return '<option value="' + esc(u.id) + '">' + esc(u.nama) + '</option>'; });
  } else { f += '<p class="m">' + esc('Ditempatkan kembali pada Group ' + ((o.group && o.group.nama) || '')) + '</p>'; }
  dlg('<h3>' + esc('Aktifkan ulang: ' + o.nama) + '</h3>' + (aju ? '<p class="m">' + esc('Pengajuan: ' + aju.alasan) + '</p>' : '') + f +
    '<div class="galat" id="skGalatA" role="alert"></div><button id="skKirimA" onclick="skAktif()">Aktifkan ulang</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
async function skAktif() {
  var o = SK.opsi, g = el('skGalatA'), b = el('skKirimA'); g.textContent = '';
  var d = {person_id: o.person_id, keputusan: 'SETUJU', kode_ketukan: SK.ketukan['a' + o.person_id]};
  if (el('skStaff')) { d.staff_id = el('skStaff').value; d.jabatan_id = el('skJab').value; if (!d.staff_id || !d.jabatan_id) { g.textContent = tt('Pilih Staff dan Jabatan Formal'); return; } }
  if (el('skMulai')) { d.periode_mulai = el('skMulai').value; d.periode_selesai = el('skSelesai').value; }
  if (el('skUnit')) { d.unit_id = el('skUnit').value; if (!d.unit_id) { g.textContent = tt('Pilih Department'); return; } }
  b.disabled = true;
  var r = await tulisAman('aktivasi_putuskan', d);
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); admLokal('akt', o.person_id, true); tampilSiklus('Akun diaktifkan kembali.'); return; }
  SK.ketukan['a' + o.person_id] = uuid(); b.disabled = false; g.textContent = pesanHasil(r).teks;
}
function skBukaTolak(i) {
  var x = SK.d.nonaktif[i]; SK.ketukan['t' + x.person_id] = SK.ketukan['t' + x.person_id] || uuid();
  dlg('<h3>Tolak pengajuan</h3><p class="m">' + esc(x.nama) + '. Alasan akan terlihat oleh pengaju.</p><label for="skAlasanT">Alasan penolakan <span>*</span></label><textarea id="skAlasanT" rows="3" maxlength="100" placeholder="Tulis alasan penolakan (maks. 100 karakter)"></textarea>' +
    '<div class="galat" id="skGalatT" role="alert"></div><button id="skKirimT" onclick="skTolak(' + i + ')">Kirim penolakan</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
async function skTolak(i) {
  var x = SK.d.nonaktif[i], a = el('skAlasanT').value.trim(), g = el('skGalatT'), b = el('skKirimT'); g.textContent = '';
  if (!a) { g.textContent = tt('Alasan penolakan wajib diisi'); return; }
  b.disabled = true;
  var r = await tulisAman('aktivasi_putuskan', {person_id: x.person_id, keputusan: 'TOLAK', alasan: a, kode_ketukan: SK.ketukan['t' + x.person_id]});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); admLokal('akt', x.person_id, false); tampilSiklus('Pengajuan ditolak.'); return; }
  SK.ketukan['t' + x.person_id] = uuid(); b.disabled = false; g.textContent = pesanHasil(r).teks;
}

/* ---------- Web 989 (CH-214): Mode Arsip akun Inactive: menu Arsip Kerja + Sertifikat & Raport + kartu pintasan di Beranda ---------- */
var AR = {d: null, bulan: '', det: null, dok: null, sibuk: false, tab: 'perf', sem: null, semMuat: false, dt: null, dl: {}}, INA_PV = {}, INA_DOC = {}, INA_PV_SIBUK = false;   // AR.d = arsip_kerja_saya (daftar bulan); AR.det = rincian satu bulan; AR.dok = jumlah dokumen (sertifikat + raport)
function arBlnUi(b) { var p = String(b || '').split('-'); return p.length === 2 ? tglNamaBulan(Number(p[1]) - 1) + ' ' + p[0] : esc(b); }
function arDokHitung() {   // jumlah dokumen: sertifikat + raport bulanan; menentukan menu Sertifikat & Raport tampil
  return Promise.all([ambil('sertifikat_saya_daftar', {}, {cache: true}), ambil('raport_bulanan_saya', {}, {cache: true})]).then(function (rs) {
    if (rs[0].kode_hasil !== 'OK' || rs[1].kode_hasil !== 'OK') { return AR.dok; }   // Web 1020: bila salah satu baca gagal (mis. server sibuk), jumlah lama dipertahankan; sebelumnya dianggap 0 sehingga menu hilang
    var n = 0; if (rs[0].data && rs[0].data.baris) { n += rs[0].data.baris.length; } if (rs[1].data && rs[1].data.bulan) { n += rs[1].data.bulan.length; }
    var tua = AR.dok; AR.dok = n; if (tua !== n && SAYA && SAYA.status === 'INACTIVE') { gambarMenu(); } return n;
  });
}
function arKerangka() { var k = '', i; for (i = 0; i < 4; i++) { k += skKartu(skB('40%', 18) + skB('70%', 12, ';margin:8px 0 0') + skB('55%', 12, ';margin:8px 0 0')); } return k; }
async function tampilArsipKerja() {
  AR.bulan = ''; AR.det = null; if (!SEGAR_JALAN) { AR.hs = ''; AR.bln = ''; }
  var c = CA[caKunci('arsip_kerja_saya', {})], h = kepala(tt('Arsip Kerja'));
  if (c && c.r && c.r.kode_hasil === 'OK') { AR.d = c.r.data; arGambar(); } else { el('isi').innerHTML = h + arKerangka(); }
  var r = await ambil('arsip_kerja_saya', {});
  if (HAL !== 'arsip_kerja' || AR.bulan) { return; }
  if (r.kode_hasil !== 'OK') { if (!AR.d) { el('isi').innerHTML = h + galatBox(r); } return; }
  var baru = JSON.stringify(r.data), tua = AR.d ? JSON.stringify(AR.d) : '';
  AR.d = r.data; if (baru !== tua || !el('arPanel')) { arGambar(); }
}
function arTabBar() { var h = tbHtml('perf', [['perf', tt('Performance')], ['hadir', tt('Log Aktivitas Harian')], ['task', tt('Task')], ['project', tt('Project')], ['lencana', tt('Lencana')]], AR.tab, 'arTab');
  var k = '<button type="button" class="ar-unduh s" onclick="arUnduh(\'\')" aria-label="' + esc(tt('Unduh arsip')) + '">' + esc(tt('Unduh arsip')) + '</button>';
  return h.replace(/<\/div>$/, k + '</div>'); }
function arTbh() { var tw = document.querySelector('.tb-wrap[data-tb="perf"]'); if (tw) { document.documentElement.style.setProperty('--tbh', tw.offsetHeight + 'px'); } }   // header tabel menempel tepat di bawah bilah tab (sama dengan Performance akun aktif)
function arPeriodeHtml(d) {
  var rg = d.rentang || {}, h = '<div class="kartu"><div class="ar-jd"><h2>' + esc(tt('Periode terdaftar')) + '</h2></div><p>' + (rg.awal ? tglPendek(rg.awal) : '–') + ' – ' + (rg.akhir ? tglPendek(rg.akhir) : '–') + '</p><p class="m">' + esc(tt('Arsip hasil kerja pribadimu selama periode terdaftar. Data tidak dapat diubah. Skor bulanan baru tampil setelah dibuka (Reveal).')) + '</p>' +
    (d.ringkas && d.ringkas.length ? '<button type="button" class="s" onclick="arUnduh(\'\')">' + esc(tt('Unduh PDF semua periode')) + '</button>' : '') + '<div class="galat" id="arGalat" role="alert"></div></div>';
  h += '<div class="kartu"><div class="ar-jd"><h2>' + esc(tt('Per bulan')) + '</h2></div>';
  if (!d.ringkas || !d.ringkas.length) { h += '<p class="m">' + esc(tt('Belum ada data kerja pada periode ini.')) + '</p>'; }
  else { h += d.ringkas.map(function (b) {
    return '<div class="baris" role="button" tabindex="0" onclick="arBuka(\'' + esc(b.bulan) + '\')" onkeydown="if(event.key===\'Enter\'){arBuka(\'' + esc(b.bulan) + '\')}"><div class="grow"><b>' + esc(arBlnUi(b.bulan)) + '</b><div class="m">' + esc(tt('Kehadiran')) + ' ' + b.kehadiran + ' · ' + esc(tt('Kegiatan')) + ' ' + b.kegiatan + ' · Task ' + b.task + '</div></div><span aria-hidden="true">›</span></div>';
  }).join(''); }
  return h + '</div>';
}
function arKoleksi(d) {   // koleksi dari server (nama + makna); bila server lama belum mengirim, susun dari daftar kode
  if (d.koleksi && d.koleksi.length) { return d.koleksi; }
  var p = {};
  (d.lencana || []).forEach(function (l) { var o = p[l.kode] = p[l.kode] || {kode: l.kode, nama: l.kode, makna: '', tipe: /^\d{4}-\d{2}$/.test(String(l.periode || '')) ? 'BULANAN' : 'MINGGUAN', jumlah: 0, dicabut: 0, tier: '', terakhir: ''}; if (l.status === 'REVOKED') { o.dicabut++; return; } o.jumlah++; if (l.tier) { o.tier = l.tier; } if (String(l.periode) > o.terakhir) { o.terakhir = String(l.periode); } });
  return Object.keys(p).sort().map(function (k) { return p[k]; });
}
function arLencanaHtml(d) {
  var k = arKoleksi(d), bln = lcnKoleksiHtml(k, 'BULANAN', tt('Bulanan (resmi)')), mgg = lcnKoleksiHtml(k, 'MINGGUAN', tt('Mingguan'));
  return '<div class="kartu"><div class="ar-jd"><h2>' + esc(tt('Lencana')) + '</h2><span class="grow"></span>' + (k.length ? '<span class="pn-chip pn-k0">' + k.length + ' ' + esc(tt('jenis')) + '</span>' : '') + '</div>' +
    ((bln || mgg) ? bln + mgg : '<p class="m" style="margin:10px 0 0">' + esc(tt('Belum ada lencana.')) + '</p>') +
    '<p class="m lc-cap" style="margin:12px 0 0">' + esc(tt('Lencana mingguan tampil Sementara tiap Sabtu 13:00, lalu final setelah semua Submission minggu itu disetujui. Lencana bulanan muncul setelah pengumuman (reveal) hasil bulanan.')) + '</p></div>';
}

/* ---- Tab Kehadiran / Daily Log Activity / Task / Project (semua bulan sekaligus; tombol unduh arsip: arPeriodeHtml + arUnduh tetap disimpan, belum ditampilkan) ---- */
function arSemua() {   // data semua bulan: dari server (kehadiran_semua dst.); bila server lama belum mengirim, gabung dari rincian per bulan (cache)
  var d = AR.d; if (!d) { return null; }
  if (d.kehadiran_semua) { return {hadir: d.kehadiran_semua || [], keg: d.kegiatan_semua || [], task: d.task_semua || [], har: d.harian_semua || []}; }
  if (AR.sem) { return AR.sem; }
  if (!AR.semMuat) {
    AR.semMuat = true; var bl = (d.ringkas || []).map(function (b) { return b.bulan; });
    Promise.all(bl.map(function (b) { return ambil('arsip_kerja_saya', {periode: b}, {cache: true}); })).then(function (rs) {
      var o = {hadir: [], keg: [], task: []}; rs.forEach(function (r) { if (r.kode_hasil === 'OK' && r.data) { o.hadir = o.hadir.concat(r.data.kehadiran || []); o.keg = o.keg.concat(r.data.kegiatan || []); o.task = o.task.concat(r.data.task || []); } });
      AR.sem = o; if (HAL === 'arsip_kerja' && !AR.bulan && ['hadir', 'log', 'task'].indexOf(AR.tab) >= 0) { arGambar(); }
    });
  }
  return null;
}
function arKartuJudul(judul, n) { return '<div class="ar-jd"><h2>' + esc(judul) + '</h2>' + (n !== undefined ? '<span class="pn-chip pn-k0">' + n + '</span>' : '') + '</div>'; }
function arKosong() { return '<p class="m">' + esc(tt('Tidak ada data.')) + '</p>'; }
function arHadirHtml(d) {
  var sm = arSemua(); if (!sm) { return arKerangka(); }
  var dm = {}; sm.hadir.forEach(function (x) { dm[String(x.tanggal).substring(0, 10)] = x; });   // satu catatan per tanggal (yang terakhir), sama dengan yang tampil di sel
  sm = {hadir: Object.keys(dm).sort().map(function (k) { return dm[k]; }), keg: sm.keg, task: sm.task};
  var bl = (d.ringkas || []).map(function (b) { return b.bulan; }).sort();
  if (!bl.length) { return '<div class="kartu">' + arKartuJudul((el('lgHadir') || HAL === 'arsip_kerja') ? tt('Riwayat kehadiran saya') : tt('Kehadiran')) + arKosong() + '</div>'; }
  if (el('lgHadir') || HAL === 'arsip_kerja') {   // Web 1067: Arsip Kerja juga memakai tampilan ini (tanpa Absensi dan Minta izin)   // Web 1051: menu Log Aktivitas WM: satu bulan per tampilan, pemilih bulan di judul, Kehadiran n% di judul
    var hb = rkIsoHariIni().substring(0, 7), bln = AR.bln && bl.indexOf(AR.bln) >= 0 ? AR.bln : (bl.indexOf(hb) >= 0 ? hb : bl[bl.length - 1]); AR.bln = bln;
    var rw = sm.hadir.filter(function (x) { return String(x.tanggal).substring(0, 7) === bln; }), kk = arKalender({periode: bln, kehadiran: rw}, true, true);
    var dftr = bl.slice().reverse().map(function (b) { return [b, arBlnUi(b)]; });
    return '<div class="kartu"><div class="ar-jd"><h2>' + esc(el('lgHadir') ? tt('Kalender Kerja') : tt('Log Aktivitas Harian')) + '</h2><span class="grow"></span>' + kk.bilah + (kk.bilah ? '<span class="ar-pis" aria-hidden="true"></span>' : '') + ddHtml(tt('Bulan'), dftr, bln, el('lgHadir') ? 'arPilihBln' : 'arPilihBlnArsip') + '</div><div class="kartu ar-bk">' + kk.badan + '</div></div>';
  }
  var h = '<div class="kartu">' + arKartuJudul((el('lgHadir') || HAL === 'arsip_kerja') ? tt('Riwayat kehadiran saya') : tt('Kehadiran'), sm.hadir.length);
  bl.forEach(function (b) {
    var rows = sm.hadir.filter(function (x) { return String(x.tanggal).substring(0, 7) === b; }), k = arKalender({periode: b, kehadiran: rows}, true, !!el('lgHadir') || HAL === 'arsip_kerja');
    h += '<div class="kartu ar-bk"><div class="ar-bh"><h3 class="ar-bln">' + esc(arBlnUi(b)) + '</h3>' + k.kepala + '</div>' + k.badan + '</div>';
  });
  return h + '</div>';
}
function arLogHtml(d) {
  var sm = arSemua(); if (!sm) { return arKerangka(); }
  return '<div class="kartu">' + arKartuJudul(tt('Log Aktivitas Harian'), sm.keg.length) + arKegiatan({kegiatan: sm.keg.slice().sort(function (a, b) { return String(a.tanggal) < String(b.tanggal) ? -1 : (String(a.tanggal) > String(b.tanggal) ? 1 : 0); })}) + '</div>';
}
function arTaskHtml(d) {
  var sm = arSemua(); if (!sm) { return arKerangka(); }
  AR.dl.task = sm.task;
  return '<div class="kartu">' + arKartuJudul('Task', sm.task.length) + '<div class="ar-g2">' + arTask({task: sm.task}, true) + '</div></div>';
}
function arDetil(j, i) { AR.dt = {j: j, i: i}; if (j === 'project' && arInaktif() && AR.dl.project && AR.dl.project[i] && !AR.dl.project[i].keluar) { AR.dt.id = AR.dl.project[i].id; } arGambar(); window.scrollTo(0, 0); }
function arKembaliDt() { AR.dt = null; arGambar(); }
function arDetilKepala(judul, sub, chip) { return '<div class="kartu pj-hd"><div class="pj-hr">' + pjIb('kembali', 'Daftar', 'arKembaliDt()') + '<div class="pj-hn"><h2>' + esc(judul) + '</h2><p class="pj-t">' + esc(sub) + '</p></div><div class="pj-ha">' + chip + '</div></div></div>'; }
function arTaskDetil(x) {
  var s = AR_TS[x.status] || ['p-off', String(x.status || '').replace(/_/g, ' ').toLowerCase()], pg = Number(x.progress); pg = isNaN(pg) ? 0 : Math.max(0, Math.min(100, pg));
  var jn = (typeof TK_JN !== 'undefined' && TK_JN[x.jenis]) || x.jenis || '';
  return arDetilKepala(x.judul, (jn ? tt(jn) + ' · ' : '') + (x.pembuat ? tt('Dibuat oleh') + ' ' + x.pembuat : ''), '<span class="pill ' + s[0] + '">' + esc(tt(s[1])) + '</span>') +
    '<div class="kartu"><div class="pn-st"><h2>' + esc(tt('Ringkasan')) + '</h2></div>' + (x.deskripsi ? '<p class="pj-ww tk-ds">' + esc(x.deskripsi) + '</p>' : '') +
    '<div class="tk-pr tk-pbig">' + tkBar(pg, x.status === 'DONE' ? 'sl' : '') + '<b>' + pg + '%</b></div>' +
    (jn ? tkBaris(tt('Jenis'), esc(tt(jn))) : '') + (x.pembuat ? tkBaris(tt('Pembuat'), esc(x.pembuat)) : '') + tkBaris(tt('Masuk'), esc(tglPendek(String(x.tanggal).substring(0, 10)))) +
    tkBaris(tt('Deadline'), x.deadline ? esc(tglPendek(String(x.deadline).substring(0, 10))) : '–') + (x.selesai ? tkBaris(tt('Selesai'), esc(tglPendek(x.selesai))) : '') +
    (x.status === 'CANCELLED' ? '<div class="pj-bn"><b>' + esc(tt('Dibatalkan')) + '</b>' + (x.alasan_cancel ? ' · ' + esc(x.alasan_cancel) : '') + '</div>' : '') + '</div>';
}
function arProjectDetil(x) {
  var baris = function (k, v) { return '<div class="pj-r"><span class="m">' + esc(k) + '</span><span>' + v + '</span></div>'; }, bl = x.baseline;
  var kep = '<div class="kartu pj-hd"><div class="pj-hr">' + pjIb('kembali', 'Daftar', 'arKembaliDt()') + '<div class="pj-hn"><h2>' + esc(x.nama) + '</h2>' + (x.tujuan ? '<p class="pj-t" title="' + esc(x.tujuan) + '">' + esc(x.tujuan) + '</p>' : '') + '</div><div class="pj-ha">' + (x.keluar ? '<span class="pill p-off" style="position:static;flex:none">' + esc(tt('Terlibat sampai') + ' ' + tglPendek(x.keluar)) + '</span>' : pjChip(x.status)) + '</div></div></div>';
  var ring = '<div class="kartu"><div class="pn-st"><h2>' + esc(tt('Ringkasan')) + '</h2></div>' +
    baris(tt('Kategori'), esc(x.category || '–')) + baris(tt('Staff pemilik'), esc((x.pemilik && x.pemilik.nama) || '–')) + baris('Leader', x.leader ? esc(x.leader.nama) : '–') + baris(tt(x.keluar ? 'Anggota saat itu' : 'Anggota aktif'), String(pjJmlAnggota(x))) +
    baris(tt('Activity'), String(x.jumlah_activity || 0)) + (x.keluar ? '' : baris(tt('Timeline Project'), bl && bl.mulai ? pjTglTeks(bl.mulai) + ' → ' + pjTglTeks(bl.selesai) : '–')) +
    baris(tt('Peran Anda'), esc(x.peran === 'LEADER' ? 'Leader' : 'Member')) + baris(tt('Bergabung'), (x.dari ? esc(tglPendek(x.dari)) : '–') + (x.sampai ? ' – ' + esc(tglPendek(x.sampai)) : '')) +
    (x.keluar ? '<p class="m" style="margin-top:8px">' + esc(tt('Progress saat Anda keluar') + ': ' + (x.progress_keluar === null || x.progress_keluar === undefined ? 'N/A' : pjPct(x.progress_keluar))) + '</p>' + '<p class="m">' + esc(tt('Keadaan setelah Anda keluar tidak ditampilkan.')) + '</p></div>' : '<div class="dk-rg"><span class="m">' + esc(tt('Progress')) + '</span>' + pjKProg(x.progress) + '</div></div>');
  var tim = '<div class="kartu"><div class="pn-st"><h2>' + esc(tt(x.keluar ? 'Project Team saat itu' : 'Project Team')) + '</h2></div><div class="pj-mg">' + (x.tim_ringkas || []).map(function (r) { r.pengampu = r.pengampu || {nama: ''}; return pjTimBaris({}, r); }).join('') + '</div></div>';
  return kep + '<div class="pj-g pj-g0">' + ring + '<div class="pj-kol">' + tim + '</div></div>';
}
var AR_PS = {ACTIVE: ['p-wait', 'Berjalan'], ONGOING: ['p-wait', 'Berjalan'], READY: ['p-wait', 'Siap'], DONE: ['p-ok', 'Selesai'], COMPLETED: ['p-ok', 'Selesai'], INACTIVE: ['p-off', 'Tidak aktif'], CANCELLED: ['p-off', 'Dibatalkan']};
function arProjKartu(p, ix) {
  var sub = [];
  if (p.category) { sub.push(esc(p.category)); }
  sub.push(esc(tt('Leader')) + ': ' + (p.leader ? esc(p.leader.nama) : '<b>' + esc(tt('belum ada')) + '</b>'));
  if (pjJmlAnggota(p)) { sub.push(pjJmlAnggota(p) + ' ' + esc(tt('anggota'))); }
  var tanda = p.peran ? '<span class="pn-chip pn-k0">' + esc(p.peran === 'LEADER' ? 'Leader' : 'Member') + '</span>' : '';
  return '<button type="button" class="kartu pj-k" onclick="arDetil(\'project\',' + ix + ')"><div class="pn-st"><h2>' + esc(p.nama) + '</h2><span class="grow"></span>' + (p.keluar ? '<span class="pill p-off" style="position:static;flex:none">' + esc(tt('Terlibat sampai') + ' ' + tglPendek(p.keluar)) + '</span>' : pjChip(p.status)) + '</div>' +
    '<p class="m pj-s">' + sub.join(' · ') + '</p>' + (p.tujuan ? '<p class="pj-t">' + esc(p.tujuan) + '</p>' : '') + (tanda ? '<div class="skp-ch" style="margin-top:8px">' + tanda + '</div>' : '') + (p.keluar ? '<p class="m" style="margin-top:8px">' + esc(tt('Progress saat Anda keluar') + ': ' + (p.progress_keluar === null || p.progress_keluar === undefined ? 'N/A' : pjPct(p.progress_keluar))) + '</p>' : pjKProg(p.progress)) + pjKTim(p.tim_ringkas) + '</button>';
}
function arProjectHtml(d) {
  var l = d.project || [];
  var h = '<div class="kartu">' + arKartuJudul('Project', l.length);
  if (!l.length) { return h + '<p class="m">' + esc(tt('Belum ada project yang diikuti pada periode ini.')) + '</p></div>'; }
  AR.dl.project = l;
  return h + '<div class="pj-g">' + l.map(arProjKartu).join('') + '</div></div>';
}
/* ===== CH-242: detail Project di Arsip Kerja untuk akun tidak aktif. Tampilan hanya lihat (seperti melihat Project rekan);
   Project yang masih ditandai tetap dan belum selesai mendapat tombol "Kerjakan Project" menuju halaman Project lengkap. ===== */
function arInaktif() { return !!SAYA && SAYA.status === 'INACTIVE'; }
function pjArsip() { return HAL === 'arsip_kerja' && arInaktif(); }
function arPjTetap(id) { return (INA_PJ || []).some(function (p) { return p.id === id && p.status !== 'COMPLETED' && p.status !== 'INACTIVE'; }); }
function arPjDetail(d) {   // salinan data tanpa tombol ubah
  return Object.assign({}, d, {hanya_lihat: !arPjTetap(d.id || PJ.id), bisa_ubah_info: false, bisa_selesai: false, bisa_batal_selesai: false, bisa_ubah_tim: false, butuh_leader: false, aksi_status: [], perbaikan: null,
    tim: (d.tim || []).map(function (r) { return Object.assign({}, r, {bisa_putus: false, bisa_tarik: false, bisa_tetap: false}); }), bisa_tetap: false});
}
function arPjRencana(n) {
  return n && Object.assign({}, n, {bisa_ubah: false, bisa_ubah_baseline: false, bisa_impor: false, riwayat_progress: {total: 0, daftar: []}, baseline_info: {peran: '', bisa_revisi: false, menunggu: null, riwayat: []}});
}
function arPjLampiran(lm) { return lm && (lm.hanya_lihat ? lm : {hanya_lihat: true, lampiran: lm.lampiran || []}); }
function arPjLaporan(lp) { return lp && (lp.hanya_lihat ? lp : {hanya_lihat: true, versi: null}); }
function arPjPasang() {
  if (!pjArsip() || !AR.dt || AR.dt.j !== 'project' || !el('pjWadah')) { return; }
  if (PJ.id !== AR.dt.id) { PJ.id = AR.dt.id; PJ.det = null; PJ.ren = null; }
  pjDetailMuat();
  if (!INA_PJ) { ambil('proyek_daftar', {}, {cache: true}).then(function (r) { if (r.kode_hasil === 'OK') { INA_PJ = r.data.project; if (pjArsip() && AR.dt && PJ.det) { pjDetailGambar(); } } }); }
}
function inaKerjakan(id) { PJ.id = id; PJ.det = null; PJ.ren = null; buka('project'); }
function arPanel(tab, d) {
  if (AR.dt && AR.dt.j === tab && tab === 'project' && AR.dt.id && arInaktif()) { return '<div id="pjWadah" class="pj-w"></div>'; }
  if (AR.dt && AR.dt.j === tab && AR.dl[tab] && AR.dl[tab][AR.dt.i]) { return tab === 'task' ? arTaskDetil(AR.dl[tab][AR.dt.i]) : arProjectDetil(AR.dl[tab][AR.dt.i]); }
  AR.dt = null;
  return tab === 'perf' ? arSkorTabel(d.skor || []) : (tab === 'lencana' ? arLencanaHtml(d) : (tab === 'task' ? arTaskHtml(d) : (tab === 'project' ? arProjectHtml(d) : arHadirHtml(d)))); }
function arGambar() {
  var d = AR.d; if (!d) { return; }
  if (AR.tab === 'log') { AR.tab = 'hadir'; }   // Web 1067: tab Kehadiran dan Log Aktivitas Harian digabung
  if (d.skor_sub === undefined) { d.skor_sub = d.skor_sub_semua || []; } if (d.izin === undefined) { d.izin = d.izin_sebagian_semua || []; }
  el('isi').innerHTML = kepala(tt('Arsip Kerja')) + arTabBar() + '<div id="arPanel" class="skp-w ar-w">' + arPanel(AR.tab, d) + '</div>';
  arTbh(); if (AR.tab === 'perf') { arSrsMuat(); }
  arPjPasang();
}
function arTab(k) {
  if (AR.tab === k || !AR.d) { return; }
  AR.tab = k; var w = document.querySelector('.tb-wrap[data-tb="perf"]'), p = el('arPanel'); if (!w || !p) { arGambar(); return; }
  tbSet(w, k); p.innerHTML = arPanel(k, AR.d); arTbh(); if (k === 'perf') { arSrsMuat(); } arPjPasang();
}
async function arBuka(b) {
  AR.bulan = b; AR.det = null;
  var kunci = caKunci('arsip_kerja_saya', {periode: b}), c = CA[kunci];
  el('isi').innerHTML = kepala(tt('Arsip Kerja')) + arKerangka(); window.scrollTo(0, 0);
  var r = await ambil('arsip_kerja_saya', {periode: b}, {langsung: true});
  if (HAL !== 'arsip_kerja' || AR.bulan !== b) { return; }
  if (r.kode_hasil !== 'OK') { el('isi').innerHTML = kepala(tt('Arsip Kerja')) + '<div class="kartu"><button class="s k" onclick="tampilArsipKerja()">‹ ' + esc(tt('Kembali')) + '</button></div>' + galatBox(r); return; }
  AR.det = r.data; arGambarDetil();
}
/* ---- Skor Performance: tabel sama dengan tab Performance (minggu dibungkus per bulan) ---- */
function arSrsCache() { [['raport_bulanan_saya', 'r'], ['sertifikat_saya', 'd']].forEach(function (x) { var cc = CA[caKunci(x[0], {})]; if (cc && cc.r && cc.r.kode_hasil === 'OK') { SRS[x[1]] = cc.r.data; } }); }
async function arSrsMuat() {   // ikon Raport/Sertifikat di kolom Dokumen
  var hs = await Promise.all([ambil('raport_bulanan_saya', {}), ambil('sertifikat_saya', {})]);
  if (HAL !== 'arsip_kerja' || AR.bulan || AR.tab !== 'perf' || !el('arPanel')) { return; }
  var tua = JSON.stringify([SRS.r, SRS.d]); if (hs[0].kode_hasil === 'OK') { SRS.r = hs[0].data; } if (hs[1].kode_hasil === 'OK') { SRS.d = hs[1].data; }
  if (JSON.stringify([SRS.r, SRS.d]) !== tua) { el('arPanel').innerHTML = arPanel('perf', AR.d); arTbh(); }
}
function arSkorTabel(skor) {
  var st = AR.d && AR.d.skor_tabel; if (st && st.bulan && st.bulan.length) { arSrsCache(); return pfHtml(st); }
  if (st && st.bulan) { return '<div class="kartu"><p class="m">' + esc(tt('Belum ada skor.')) + '</p></div>'; }
  var mg = skor.filter(function (x) { return x.jenis === 'MINGGU'; }), bl = skor.filter(function (x) { return x.jenis === 'BULAN'; }), per = {};
  mg.forEach(function (x) { var k = String(x.periode).substring(0, 7); (per[k] = per[k] || {m: [], b: null}).m.push(x); });
  bl.forEach(function (x) { (per[x.periode] = per[x.periode] || {m: [], b: null}).b = x; });
  var kunci = Object.keys(per).sort();
  var angka = function (x) { if (!x) { return '–'; } if (x.tersembunyi) { return '<span class="pn-chip pn-k0">' + esc(tt('Belum dibuka')) + '</span>'; } return x.skor_akhir === null || x.skor_akhir === undefined ? '–' : skpAngka(x.skor_akhir) + ((x.penanda || []).indexOf('SEMENTARA') >= 0 ? ' <span class="pf-sm">' + esc(tt('sementara')) + '</span>' : ''); };
  var h = '<div class="kartu pf pf-solid"><table class="pf-t ar-sk"><thead><tr class="pf-jd"><th colspan="3"><div class="pf-jb"><h2>' + esc(tt('Skor Performance')) + '</h2><span class="grow"></span></div></th></tr>' +
    '<tr class="pf-k"><th class="kiri">' + esc(tt('Periode')) + '</th><th>' + esc(tt('Jenis')) + '</th><th>' + esc(tt('Skor')) + '</th></tr></thead><tbody>';
  if (!kunci.length) { return h + '<tr><td colspan="3" class="kiri" style="padding:14px 18px;color:var(--m)">' + esc(tt('Belum ada skor.')) + '</td></tr></tbody></table></div>'; }
  kunci.forEach(function (k, i) {
    var g = per[k]; if (i) { h += '<tr class="pf-jeda"><td colspan="3"></td></tr>'; }
    g.m.sort(function (x, y) { return x.periode < y.periode ? -1 : 1; }).forEach(function (x) { h += '<tr class="pf-mg"><td class="kiri">' + esc(pfMinggu(x.periode)) + '</td><td>' + esc(tt('Mingguan')) + '</td><td>' + angka(x) + '</td></tr>'; });
    h += '<tr class="pf-bl"><td class="kiri">' + esc(arBlnUi(k)) + '</td><td>' + esc(tt('Bulanan')) + '</td><td>' + angka(g.b) + '</td></tr>';
  });
  return h + '</tbody></table></div>';
}
/* ---- Detail bulan: kalender kehadiran, kegiatan per hari, Task ---- */
var AR_ST = {HADIR_TEPAT_WAKTU: ['ok', 'Hadir tepat waktu', 'Hadir'], HADIR_TERLAMBAT: ['tl', 'Hadir terlambat', 'Telat'], HADIR_SANGAT_TERLAMBAT: ['tl', 'Hadir sangat terlambat', 'Telat'],
  TIDAK_HADIR_TANPA_KETERANGAN: ['ab', 'Tidak hadir tanpa keterangan', 'Absen'], TIDAK_HADIR: ['ab', 'Tidak hadir', 'Absen'], IZIN: ['iz', 'Izin', 'Izin'], SAKIT: ['iz', 'Sakit', 'Sakit'], CUTI: ['iz', 'Cuti', 'Cuti'],
  TIDAK_TERSEDIA: ['nt', 'Tidak tersedia', 'N/A'], LIBUR: ['nt', 'Libur', 'Libur'], MENUNGGU_PENGESAHAN: ['tl', 'Menunggu pengesahan', 'Proses']};
function arSt(x) { var s = AR_ST[x.status]; return s ? s : ['nt', String(x.status || '').replace(/_/g, ' ').toLowerCase().replace(/^./, function (c) { return c.toUpperCase(); }), '•']; }
function arJam(t) { var m = /(\d{2}:\d{2})/.exec(String(t || '')); return m ? m[1] : ''; }
function arMenit(v) { if (v === '' || v === null || v === undefined) { return ''; } if (/^\d+$/.test(String(v))) { var n = Number(v); return ('0' + Math.floor(n / 60)).slice(-2) + ':' + ('0' + (n % 60)).slice(-2); } return arJam(v) || String(v); }
function arPersen(n) { return (Math.round(n * 10) / 10).toString().replace('.', BAHASA === 'en' ? '.' : ','); }
function arBilah(c, tot) {
  var hadir = Math.round((c.ok + c.tl) * 1000 / tot) / 10;
  var sg = [['ok', 'Tepat waktu'], ['tl', 'Terlambat'], ['iz', 'Izin / Sakit / Cuti'], ['ab', 'Tidak hadir']].filter(function (t) { return c[t[0]] > 0; });
  return '<span class="ar-bw"><span class="ar-pc">' + esc(tt('Kehadiran')) + ' <b>' + arPersen(hadir) + '%</b></span><span class="ar-bar" role="img" aria-label="' + esc(tt('Kehadiran')) + ' ' + arPersen(hadir) + '%">' +
    sg.map(function (t, i) { var q = Math.round(c[t[0]] * 1000 / tot) / 10; return '<i class="ar-' + t[0] + (i === 0 ? ' ar-f' : '') + (i === sg.length - 1 ? ' ar-z' : '') + '" style="width:' + q + '%" data-t="' + esc(tt(t[1])) + ': ' + c[t[0]] + ' ' + esc(tt('hari')) + ' (' + arPersen(q) + '%)"></i>'; }).join('') + '</span></span>';
}
function arKalender(d, pisah, sisi) {   // sisi (Web 1049): menu Log Aktivitas WM: sel = skor + jumlah aktivitas; rincian muncul sebagai kartu dari kanan
  var b = d.periode, y = Number(b.substring(0, 4)), m = Number(b.substring(5, 7)), hari = new Date(Date.UTC(y, m, 0)).getUTCDate(), awal = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  var peta = {}, c = {ok: 0, tl: 0, ab: 0, iz: 0}, lb = {}, kc = {};
  var ss = {};
  if (sisi) { ((AR.d && AR.d.kegiatan_semua) || []).forEach(function (k) { var tk = String(k.tanggal).substring(0, 10); kc[tk] = (kc[tk] || 0) + 1; }); ((AR.d && AR.d.skor_sub) || []).forEach(function (z) { if (z.skor !== null && z.skor !== undefined && z.skor !== '') { ss[String(z.tanggal).substring(0, 10)] = Number(z.skor); } }); }   // Web 1052: sel memakai skor harian (Attendance + Submission)
  ((AR.d && AR.d.libur) || []).forEach(function (l) { var tg = String(l.tanggal).substring(0, 10); lb[tg] = klNama(l.nama, tg) || (BAHASA === 'en' ? 'Day off' : 'Libur'); });
  (d.kehadiran || []).forEach(function (x) { peta[String(x.tanggal).substring(0, 10)] = x; var k = arSt(x)[0]; if (c[k] !== undefined) { c[k]++; } });
  var rg = (AR.d && AR.d.rentang) || {}, pr0 = sisi && AR.d && AR.d.periode ? AR.d.periode : null, hariIni = rkIsoHariIni();   // Web 1069: redup hanya di luar periode mulai–selesai
  if (pr0) { rg = {awal: pr0.awal || '', akhir: pr0.selesai || '9999-12-31'}; }
  var nm = BAHASA === 'en' ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] : ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
  var tot = c.ok + c.tl + c.ab + c.iz, pc = function (n) { return tot ? Math.round(n * 1000 / tot) / 10 : 0; };
  var h = '<div class="ar-ch">' + [['ok', 'Tepat waktu'], ['tl', 'Terlambat'], ['ab', 'Tidak hadir'], ['iz', 'Izin / Sakit / Cuti']].map(function (t) { return '<span class="ar-c ar-' + t[0] + '"><b>' + c[t[0]] + '</b> ' + esc(tt(t[1])) + '</span>'; }).join('') + '<span class="ar-c ar-mr"><b>12</b> ' + esc(tt('Tanggal merah')) + '</span>' +
    (tot && !sisi ? arBilah(c, tot) : '') + '</div>';
  var wk = '<div class="ar-kal ar-wk" role="row">' + nm.map(function (x, i) { return '<div class="ar-hd' + (i === 6 ? ' ar-mrh' : '') + '" role="columnheader">' + x + '</div>'; }).join('') + '</div>';
  var kep = h + wk; h = '';
  h += '<div class="ar-kal" role="grid">';
  var i, nLibur = 0; for (i = 0; i < awal; i++) { h += '<div class="ar-sel ar-kos"></div>'; }
  for (i = 1; i <= hari; i++) {
    var t = b + '-' + ('0' + i).slice(-2), x = peta[t], luar = (rg.awal && t < rg.awal) || (rg.akhir && t > rg.akhir), mg = ((awal + i - 1) % 7) === 6, nl = lb[t], merah = mg || !!nl || (x && x.status === 'LIBUR');
    if (nl || (x && x.status === 'LIBUR')) { nLibur++; }
    if (x && x.status !== 'LIBUR') { var s = arSt(x), ns = ss[t] === undefined || isNaN(ss[t]) ? null : ss[t], na = kc[t] || 0;
      var isiSel = sisi ? ((ns !== null || na) ? '<span class="ar-ci">' + (ns !== null ? '<span class="ar-cj" title="' + esc(tt('Skor hari ini')) + '"><svg class="ar-ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.2 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.2 5.9-.8z"/></svg>' + arPersen(ns) + '</span>' : '') + (na ? '<span class="ar-cl ar-ca">' + na + '<span class="ar-akt"> ' + esc(tt('aktivitas')) + '</span></span>' : '') + '</span>' : '') : '';
      h += '<button type="button" class="ar-sel ar-' + s[0] + '" data-t="' + t + '" onclick="arHari(\'' + t + '\')" aria-label="' + esc(tglPendek(t) + ': ' + tt(s[1])) + '"><span class="ar-n">' + i + '</span><span class="ar-l">' + esc(tt(s[2])) + '</span>' + (sisi ? isiSel : arJam(x.waktu_hadir) ? '<span class="ar-ci"><span class="ar-cj"><svg class="ar-ik" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>' + arJam(x.waktu_hadir) + '</span>' + (x.luar ? '<span class="ar-cl ar-cr">⚠ ' + esc(tt('di luar lokasi kerja')) + '</span>' : (x.lokasi ? '<span class="ar-cl">' + esc(x.lokasi) + '</span>' : '')) + '</span>' : '') + '</button>'; }
    else if (sisi && !x && kc[t] && !luar) { h += '<button type="button" class="ar-sel ar-nt ar-rc" data-t="' + t + '" onclick="arHari(\'' + t + '\')" aria-label="' + esc(tglPendek(t) + ': ' + tt('Rencana')) + '"><span class="ar-n">' + i + '</span><span class="ar-l">' + esc(tt('Rencana')) + '</span><span class="ar-ci"><span class="ar-cl ar-ca">' + kc[t] + '<span class="ar-akt"> ' + esc(tt('aktivitas')) + '</span></span></span></button>'; }
    else { h += '<div class="ar-sel ar-kosong' + (luar ? ' ar-luar' : '') + (merah ? ' ar-mrh' : '') + '"' + (nl ? ' title="' + esc(nl) + '"' : '') + '><span class="ar-n">' + i + '</span>' + (nl ? '<span class="ar-lb">' + esc(nl) + '</span>' : '') + '</div>'; }
  }
  kep = kep.replace('<b>12</b> ' + esc(tt('Tanggal merah')), '<b>' + nLibur + '</b> ' + esc(tt('Hari libur')));
  if (sisi) {   // Web 1049: kalender di kolom kiri (ikut menyusut), kartu rincian di kolom kanan
    h += '</div>' + h0chip(kep, wk);   // pil ringkasan di bawah sel tanggal (menggantikan teks petunjuk)
    return {kepala: '', bilah: tot ? arBilah(c, tot) : '', badan: '<div class="ar-sp"><div class="ar-sk">' + wk + h + '</div><aside id="arHari_' + b + '" class="ar-pn" aria-hidden="true"></aside></div>'};
  }
  h += '</div><div id="arHari_' + b + '" class="ar-hr m">' + esc(tt('Ketuk tanggal berwarna untuk melihat rincian.')) + '</div>';
  return pisah ? {kepala: kep, badan: h} : kep + h;
}
function h0chip(kep, wk) { return kep.replace(wk, ''); }   // Web 1049: kepala hanya berisi pil ringkasan; baris nama hari ikut kolom kalender
function arPilihBlnArsip(v) { if (!v || v === AR.bln || !AR.d) { return; } AR.bln = v; AR.hs = ''; var p = el('arPanel'); if (p) { p.innerHTML = arPanel(AR.tab, AR.d); arTbh(); } }   // Web 1067
function arPilihBln(v) {   // Web 1056: bulan yang belum pernah dimuat tampil sebagai kerangka sampai datang dari server, baru disimpan di cache
  if (!v || v === AR.bln) { return; } AR.bln = v; AR.hs = ''; var w = el('ciBulan'); if (!w || !AR.d) { return; }
  var c = CA[caKunci('kehadiran_bulan_saya', ciBulanDt(v))];
  if (c && c.r && c.r.kode_hasil === 'OK') { ciBulanMuat(); return; }   // sudah ada di cache: seketika, lalu disegarkan senyap
  var d0 = AR.d; AR.d = {kehadiran_semua: [], skor_sub: [], kegiatan_semua: [], task_semua: [], harian_semua: [], libur: [], rentang: d0.rentang, ringkas: d0.ringkas};
  w.innerHTML = arHadirHtml(AR.d); AR.d = d0;
  var gr = w.querySelector('.ar-sk .ar-kal[role="grid"]'); if (gr) { var n = gr.children.length, sk = ''; while (n-- > 0) { sk += skB('100%', 66, ';border-radius:12px'); } gr.innerHTML = sk; }   // Web 1058: nama hari tetap tampil, hanya sel tanggal yang berupa kerangka
  Array.prototype.forEach.call(w.querySelectorAll('.ar-sk>.ar-ch'), function (n) { n.parentNode.removeChild(n); });
  Array.prototype.forEach.call(w.querySelectorAll('.ar-jd .ar-bw,.ar-jd .ar-pis'), function (n) { n.parentNode.removeChild(n); });
  ciBulanMuat();
}
function arTutupHari(b) {
  var w = el('arHari_' + b); if (w) { w.classList.remove('buka'); w.setAttribute('aria-hidden', 'true'); }
  AR.hs = '';
  Array.prototype.forEach.call(document.querySelectorAll('.ar-sel.on'), function (n) { n.classList.remove('on'); });
}
function arHari(t, instan) {
  var sm = AR.sem, src = (AR.det && AR.det.kehadiran) || (AR.d && AR.d.kehadiran_semua) || (sm && sm.hadir) || [], x = src.filter(function (r) { return String(r.tanggal).substring(0, 10) === t; }).pop(), w = el('arHari_' + t.substring(0, 7));
  if (!x && w && w.classList.contains('ar-pn') && t > rkIsoHariIni() && ((AR.d && AR.d.kegiatan_semua) || []).some(function (k) { return String(k.tanggal).substring(0, 10) === t; })) { x = {tanggal: t, status: 'RENCANA'}; }   // Web 1069: hari ke depan: hanya rencana kegiatan
  if (!x || !w) { return; }
  var sisiP = w.classList.contains('ar-pn');
  if (sisiP && AR.hs === t && w.classList.contains('buka') && !instan) { arTutupHari(t.substring(0, 7)); return; }   // ketuk tanggal yang sama = tutup
  if (sisiP) { Array.prototype.forEach.call(document.querySelectorAll('.ar-pn.buka'), function (n) { if (n !== w) { n.classList.remove('buka'); } }); Array.prototype.forEach.call(document.querySelectorAll('.ar-sel.on'), function (n) { if (n.getAttribute('data-t').substring(0, 7) !== t.substring(0, 7)) { n.classList.remove('on'); } }); }
  Array.prototype.forEach.call(document.querySelectorAll('.ar-sel[data-t]'), function (n) { if (n.getAttribute('data-t').substring(0, 7) === t.substring(0, 7)) { n.classList.toggle('on', n.getAttribute('data-t') === t); } });
  var s = arSt(x), jam = arJam(x.waktu_hadir), tl = Number(x.menit_terlambat) || 0;
  var pc = s[0] === 'ok' ? 'ok' : (s[0] === 'ab' || s[0] === 'nt' ? 'off' : 'wait');
  var it = function (lb, v) { return v ? '<div class="ar-di"><span class="ar-dl">' + esc(tt(lb)) + '</span><b>' + v + '</b></div>' : ''; };   // Web 1033: rincian hari lebih lengkap
  var lok = x.luar ? '⚠ ' + esc(tt('di luar lokasi kerja')) : (x.lokasi ? esc(x.lokasi) : '');
  var g = it('Clock in', jam ? esc(jam) + ' WIB' : '');
  if (!sisiP) { g += it('Ketepatan', jam ? (tl > 0 ? esc(tt('Terlambat')) + ' ' + tl + ' ' + esc(tt('menit')) : esc(tt('Tepat waktu'))) : ''); }
  g += it('Lokasi Clock in', jam ? (lok || '–') : '');
  if (!sisiP) { g += it('Nilai hari ini', x.nilai !== '' && x.nilai !== undefined && x.nilai !== null ? esc(String(x.nilai)) : ''); }
  g += it('Jenis', !jam && x.jenis ? esc(String(x.jenis).replace(/_/g, ' ').toLowerCase().replace(/^./, function (c) { return c.toUpperCase(); })) : '');
  if (!jam && !x.jenis) { g += it('Keterangan', esc(tt(s[1]))); }
  var sx = arSemua(), kg = ((sx && sx.keg) || (AR.d && AR.d.kegiatan_semua) || []).filter(function (k) { return String(k.tanggal).substring(0, 10) === t; });
  var pr = function (v) { return String(v || '').replace(/_/g, ' ').toLowerCase().replace(/^./, function (c) { return c.toUpperCase(); }); };
  var RS = {DONE: 'Selesai', SELESAI: 'Selesai', RUNNING: 'Terlaksana', RUN: 'Terlaksana', DIJALANKAN: 'Terlaksana', NOT_RUN: 'Tidak terlaksana', TIDAK_DIJALANKAN: 'Tidak terlaksana'};
  var kh = kg.length ? '<div class="ar-dk"><span class="ar-dl">' + esc(tt('Kegiatan RKH')) + ' (' + kg.length + ')</span>' + kg.map(function (k) {
    var a = arMenit(k.jam_mulai), b = arMenit(k.jam_selesai), lk = k.lokasi && !/^[A-Z]{2,4}-[0-9A-F]{6,}$/.test(String(k.lokasi)) ? k.lokasi : '', rs = k.real ? (RS[String(k.real).toUpperCase()] || pr(k.real)) : '', lm = Number(k.lembur) || 0;
    var det = [k.main && k.sub ? esc(k.main) : '', lk ? esc(lk) : '', lm > 0 ? esc(tt('Lembur')) + ' ' + lm + ' ' + esc(tt('menit')) : ''].filter(function (v) { return v; }).join(' · ');
    return '<div class="ar-dkr"><span class="ar-dkn"><b>' + esc(k.sub || k.main) + '</b><span class="ar-dkj">' + (a ? esc(a) + ' – ' + esc(b) : '–') + '</span>' + (det ? '<span class="m ar-dks">' + det + '</span>' : '') + (k.alasan_not_run ? '<span class="m ar-dks">' + esc(tt('Alasan tidak dijalankan')) + ': ' + esc(k.alasan_not_run) + '</span>' : '') + '</span>' +
      '<span class="ar-dkp">' + (rs ? '<span class="pill p-' + (/tidak/i.test(rs) ? 'off' : 'ok') + '">' + esc(tt(rs)) + '</span>' : '') + '<span class="ar-pr ar-pp' + (k.peran === 'PIC' ? ' pic' : '') + '">' + esc(k.peran) + '</span></span></div>';
  }).join('') + '</div>' : '';
  var hr = ((sx && sx.har) || []).filter(function (h) { return String(h.tanggal).substring(0, 10) === t; });
  var th = hr.length ? '<div class="ar-dk"><span class="ar-dl">' + esc(tt('Task dikerjakan')) + ' (' + hr.length + ')</span>' + hr.map(function (h) {
    var pg = Number(h.progress); pg = isNaN(pg) || h.progress === '' ? null : Math.max(0, Math.min(100, pg));
    return '<div class="ar-dkr"><span class="ar-dkn"><b>' + esc(h.judul || 'Task') + '</b>' + (h.catatan ? '<span class="m ar-dks">' + esc(h.catatan) + '</span>' : '') + '</span>' + (pg !== null ? '<span class="pill p-wait">' + pg + '%</span>' : '') + '</div>';
  }).join('') + '</div>' : '';
  var skT = '', rencana = x.status === 'RENCANA'; if (rencana) { g = ''; }
  if (sisiP && !rencana) {   // Web 1051: tabel skor harian: Attendance dan Submission (RKH, Activity Report, Daily Report, Admin); N/A = –
    var sb = ((AR.d && AR.d.skor_sub) || []).filter(function (z) { return String(z.tanggal).substring(0, 10) === t; })[0] || {};
    var fm = function (v) { return v === null || v === undefined || v === '' || isNaN(Number(v)) ? '–' : arPersen(Number(v)); };
    var br = function (n, v, k) { return '<tr' + (k ? ' class="' + k + '"' : '') + '><td>' + esc(tt(n)) + '</td><td>' + fm(v) + '</td></tr>'; };
    skT = '<div class="ar-dk"><div class="ar-skh"><span class="ar-dl">' + esc(tt('Skor harian')) + '</span><span class="pill p-' + pc + '">' + esc(tt(s[1])) + '</span></div><table class="ar-st"><tbody>' + br('Skor', sb.skor, 'ar-skr') + br('Attendance', sb.att !== undefined ? sb.att : x.nilai, 'ar-str') + br('Submission', sb.sub, 'ar-str') + br('RKH', sb.rkh, 'ar-sbr') + br('Activity Report', sb.ar, 'ar-sbr') + br('Daily Report', sb.dr, 'ar-sbr') + br('Admin', sb.admin, 'ar-sbr') + '</tbody></table></div>';
  }
  var izT = '';   // Web 1059: izin sebagian hari pada tanggal ini (status: menunggu / disahkan / ditolak)
  ((AR.d && AR.d.izin) || []).filter(function (z) { return z.tanggal === t; }).forEach(function (z) {
    var zs = {MENUNGGU: ['p-wait', 'Menunggu'], SAH: ['p-ok', 'Disahkan'], DITOLAK: ['p-off', 'Ditolak']}[z.status] || ['p-off', z.status], jn = {IZIN: 'Izin', SAKIT: 'Sakit', LAINNYA: 'Lainnya'}[z.jenis] || z.jenis;
    izT += '<div class="ar-dkr"><span class="ar-dkn"><b>' + esc(z.jam_mulai + ' – ' + (z.jam_selesai || tt('akhir hari'))) + ' · ' + esc(tt(jn)) + '</b>' + (z.keterangan ? '<span class="m ar-dks">' + esc(z.keterangan) + '</span>' : '') + (z.status === 'DITOLAK' && z.alasan_tolak ? '<span class="m ar-dks">' + esc(tt('Alasan penolakan')) + ': ' + esc(z.alasan_tolak) + '</span>' : '') + '</span><span class="pill ' + zs[0] + '">' + esc(tt(zs[1])) + '</span></div>';
  });
  if (izT) { izT = '<div class="ar-dk"><span class="ar-dl">' + esc(tt('Izin sebagian hari')) + '</span>' + izT + '</div>'; }
  if (sisiP) {
    w.innerHTML = '<div class="ar-pi"><div class="ar-dh"><b>' + esc(tglPanjang(t)) + '</b><button type="button" class="ar-x" onclick="arTutupHari(\'' + t.substring(0, 7) + '\')" aria-label="' + esc(tt('Tutup')) + '">×</button></div><div class="ar-dg">' + g + '</div>' + izT + skT + kh + th + '</div>';
    AR.hs = t; w.setAttribute('aria-hidden', 'false');
    if (instan) { w.classList.add('ar-ni'); }
    w.classList.add('buka');
    if (instan) { void w.offsetWidth; w.classList.remove('ar-ni'); }
    return;
  }
  w.className = 'ar-hr ar-dt';
  w.innerHTML = '<div class="ar-dh"><b>' + esc(tglPanjang(t)) + '</b><span class="pill p-' + pc + '">' + esc(tt(s[1])) + '</span></div><div class="ar-dg">' + g + '</div>' + kh + th;
}
function arKegiatan(d) {
  var l = d.kegiatan || []; if (!l.length) { return '<p class="m">' + esc(tt('Tidak ada data.')) + '</p>'; }
  var g = {}, urut = []; l.forEach(function (x) { var t = String(x.tanggal).substring(0, 10); if (!g[t]) { g[t] = []; urut.push(t); } g[t].push(x); });
  return urut.map(function (t) {
    return '<div class="ar-hg"><div class="ar-hh"><b>' + esc(tglPanjang(t)) + '</b><span class="pn-chip pn-k0">' + g[t].length + '</span></div><div class="ar-g3">' + g[t].map(function (x) {
      var jm = arMenit(x.jam_mulai), js = arMenit(x.jam_selesai), lok = x.lokasi && !/^[A-Z]{2,4}-[0-9A-F]{6,}$/.test(String(x.lokasi)) ? x.lokasi : '';
      return '<div class="ar-kg"><div class="ar-jk">' + esc(x.sub || x.main) + '</div><div class="ar-kj">' + (jm ? esc(jm) + ' – ' + esc(js) : '') + '</div><div class="m ar-mn">' + esc(x.sub ? x.main : '') + '</div>' +
        '<span class="ar-pr ar-pp ' + (x.peran === 'PIC' ? 'pic' : '') + '">' + esc(x.peran) + '</span>' + (lok ? '<div class="ar-tg ar-lk"><span class="ar-pr">' + esc(lok) + '</span></div>' : '') + '</div>';
    }).join('') + '</div></div>';
  }).join('');
}
var AR_TS = {DONE: ['p-ok', 'Selesai'], COMPLETED: ['p-ok', 'Selesai'], ON_PROGRESS: ['p-wait', 'Sedang berjalan'], IN_PROGRESS: ['p-wait', 'Sedang berjalan'], CANCELLED: ['p-off', 'Dibatalkan'], OPEN: ['p-wait', 'Terbuka'], TODO: ['p-wait', 'Belum mulai'], OVERDUE: ['p-bad', 'Lewat deadline']};
function arTask(d, klik) {
  var l = d.task || []; if (!l.length) { return '<p class="m">' + esc(tt('Tidak ada data.')) + '</p>'; }
  return l.map(function (x, ix) {
    var s = AR_TS[x.status] || ['p-off', String(x.status || '').replace(/_/g, ' ').toLowerCase()], dl = String(x.deadline || '').substring(0, 10), pg = Number(x.progress); pg = isNaN(pg) ? 0 : Math.max(0, Math.min(100, pg));
    return '<div class="ar-tk' + (klik ? ' ar-kl' : '') + '"' + (klik ? ' role="button" tabindex="0" onclick="arDetil(\'task\',' + ix + ')" onkeydown="if(event.key===\'Enter\'){arDetil(\'task\',' + ix + ')}"' : '') + '><div class="ar-tkh"><b>' + esc(x.judul) + '</b><span class="pill ' + s[0] + '">' + esc(tt(s[1])) + '</span></div><div class="m">' + esc(tt('Masuk')) + ' ' + esc(tglPendek(String(x.tanggal).substring(0, 10))) + (dl ? ' · Deadline ' + esc(tglPendek(dl)) : '') + '</div>' +
      '<div class="ar-pg" role="progressbar" aria-valuenow="' + pg + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + pg + '%"></i></div><div class="m ar-pgt">' + esc(tt('Progress')) + ' ' + pg + '%</div></div>';
  }).join('');
}
function arGambarDetil() {
  var d = AR.det; if (!d) { return; }
  var h = kepala(tt('Arsip Kerja')) + '<div class="kartu" id="arIsi"><button class="s k" onclick="tampilArsipKerja()">‹ ' + esc(tt('Kembali')) + '</button><h3>' + esc(arBlnUi(d.periode)) + '</h3>' +
    '<button type="button" class="s" onclick="arUnduh(\'' + esc(d.periode) + '\')">' + esc(tt('Unduh PDF bulan ini')) + '</button><div class="galat" id="arGalat" role="alert"></div></div>';
  h += '<div class="kartu"><h3>' + esc(tt('Kehadiran')) + '</h3>' + arKalender(d) + '</div>';
  h += '<div class="kartu"><h3>' + esc(tt('Kegiatan RKH')) + ' <span class="m">(' + (d.kegiatan || []).length + ')</span></h3>' + arKegiatan(d) + '</div>';
  h += '<div class="kartu"><h3>Task <span class="m">(' + (d.task || []).length + ')</span></h3>' + arTask(d) + '</div>';
  el('isi').innerHTML = h;
}
async function arUnduh(b) {
  if (AR.sibuk) { return; } AR.sibuk = true;
  var g = el('arGalat'); if (g) { g.textContent = ''; }
  try {
    var r = await ambil('arsip_kerja_pdf', b ? {periode: b} : {}, {langsung: true});
    if (r.kode_hasil !== 'OK') { if (g) { g.textContent = pesanHasil(r).teks; } return; }
    pjEkUnduh(pjB64Blob(r.data.base64, r.data.mime || 'application/pdf'), r.data.nama_berkas || 'ArsipKerja.pdf');
  } finally { AR.sibuk = false; }
}
/* ---- Sertifikat & Raport (akun Inactive): kartu dokumen dengan gambar pratinjau asli (PDF digambar di peramban, difoto halaman 1) ---- */
function inaTglTanpaThn(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || '')); return m ? Number(m[3]) + ' ' + srdBlnNama()[Number(m[2]) - 1] : String(iso || ''); }
function inaPer(x) {   // periode dalam satu tahun: tahun cukup di tanggal akhir
  var p = String(x.periode || '');
  if (/^\d{4}-\d{2}$/.test(p)) { return srdBln3(p); }
  if (/^\d{4}-\d{2}-\d{2}\.\.\d{4}-\d{2}-\d{2}$/.test(p)) { var t = p.split('..'); return (t[0].substring(0, 4) === t[1].substring(0, 4) ? inaTglTanpaThn(t[0]) : srdTgl3(t[0])) + ' – ' + srdTgl3(t[1]); }
  return p || '–';
}
function inaDokRangka() { var k = '', i; for (i = 0; i < 3; i++) { k += '<div class="ina-k">' + skB('100%', 170, ';border-radius:12px;margin:0 0 10px') + skB('60%', 16) + skB('40%', 12, ';margin:6px 0 0') + '</div>'; } return '<div class="kartu ina-sec" aria-hidden="true"><div class="ina-hd">' + skB('160px', 24, ';margin:0') + '</div><div class="ina-g">' + k + '</div></div><span class="sr-only" role="status">' + esc(tt('Memuat…')) + '</span>'; }
function tampilSertRaportIna() {
  SKP.jenis = 'SERTIFIKAT';
  el('isi').innerHTML = kepala(tt('Sertifikat & Raport')) + '<div id="spjWadah"></div><div id="inaDok"></div>'; spjMuat();
  inaDokMuat();
}
async function inaDokMuat() {
  var w = el('inaDok'); if (!w) { return; }
  var c1 = CA[caKunci('sertifikat_saya_daftar', {})], c2 = CA[caKunci('raport_bulanan_saya', {})];
  if (c1 && c1.r && c1.r.kode_hasil === 'OK') { SRD.d = c1.r.data; }
  if (c2 && c2.r && c2.r.kode_hasil === 'OK') { SRS.r = c2.r.data; }
  if (SRD.d || SRS.r) { inaDokGambar(); } else { w.innerHTML = inaDokRangka(); }
  var rs = await Promise.all([ambil('sertifikat_saya_daftar', {}), ambil('raport_bulanan_saya', {})]);
  if (!el('inaDok') || (HAL !== 'sert_raport' && SKP.jenis !== 'SERTIFIKAT')) { return; }
  if (rs[0].kode_hasil !== 'OK' && rs[1].kode_hasil !== 'OK') { if (!SRD.d && !SRS.r) { el('inaDok').innerHTML = galatBox(rs[0]); } return; }
  var tua = JSON.stringify([SRD.d, SRS.r]);
  if (rs[0].kode_hasil === 'OK') { SRD.d = rs[0].data; } if (rs[1].kode_hasil === 'OK') { SRS.r = rs[1].data; }
  if (JSON.stringify([SRD.d, SRS.r]) !== tua || !el('inaDok').children.length || el('inaDok').querySelector('.sk-b')) { inaDokGambar(); }
}
function inaKartu(x, i) {
  var sk = (x.skor !== null && x.skor !== undefined && x.skor !== '') ? String(x.skor).replace('.', ',') : '';
  var ket = x.raport ? ((x.peringkat ? (x.keterangan || '') + (x.ket_dari ? ' · ' + tt('dari') + ' ' + x.ket_dari : '') : '')) : (x.peringkat ? (x.keterangan || '') : sertKet(x));
  var img = INA_PV[x.id];
  if (x.butuh_feedback) { return '<div class="ina-k"><div class="ina-bd"><div class="ina-r"><b>' + esc(tt(x.jenis || '')) + '</b><span class="pn-chip pn-k0">' + esc(inaPer(x)) + '</span></div><p class="m">' + esc(tt('Sertifikat sudah terbit. Isi feedback dulu untuk mengunduhnya.')) + '</p><button type="button" onclick="fbForm()">' + esc(tt('Isi feedback')) + '</button></div></div>'; }
  var info = [ket, x.tanggal_terbit ? tt('Tgl terbit') + ': ' + srdTgl3(x.tanggal_terbit) : ''].filter(Boolean).join(' · ');
  return '<div class="ina-k"><div class="ina-pw"><button type="button" class="ina-pv" data-pv="' + i + '" onclick="inaLihat(' + i + ')" aria-label="' + esc(tt('Pratinjau') + ' ' + tt(x.jenis || '')) + '">' + (img ? '<img src="' + img + '" alt="">' : skB('100%', 100, ';border-radius:0;margin:0;height:100%')) + '</button>' +
    '<button type="button" class="s ina-ud" onclick="inaUnduh(' + i + ')">' + esc(tt('Unduh')) + '</button></div>' +
    '<div class="ina-bd"><div class="ina-r"><b>' + esc(tt(x.jenis || '')) + '</b><span class="pn-chip pn-k0">' + esc(inaPer(x)) + '</span></div>' +
    '<div class="ina-r"><span class="m">' + esc(x.nomor || info) + '</span>' + (sk ? '<span class="pn-chip pn-k2">' + esc(tt('Skor')) + ' ' + esc(sk) + '</span>' : '') + '</div>' +
    (x.nomor && info ? '<div class="ina-r ina-b"><div class="m">' + esc(info) + '</div></div>' : '') + '</div></div>';
}
function inaBaris() {   // urutan kartu = urutan SRD.tampil (dipakai tombol dan pratinjau)
  var b = sertDaftarSemuaBaris().slice(), sr = b.filter(function (x) { return !x.raport; }).sort(function (p, q) { return String(q.tanggal_terbit) < String(p.tanggal_terbit) ? -1 : 1; }), rp = b.filter(function (x) { return x.raport; }).sort(function (p, q) { return String(q.periode) < String(p.periode) ? -1 : 1; });
  SRD.tampil = sr.concat(rp); return {sr: sr, rp: rp};
}
function inaSeksi(judul, daftar, awal) { return '<div class="kartu ina-sec"><div class="ina-hd"><h2>' + esc(judul) + '</h2><span class="pn-chip pn-k0">' + daftar.length + '</span></div><div class="ina-g">' + daftar.map(function (x, i) { return inaKartu(x, awal + i); }).join('') + '</div></div>'; }
function inaDokGambar() {
  var w = el('inaDok'); if (!w) { return; }
  var o = inaBaris();
  if (!SRD.tampil.length) { w.innerHTML = '<div class="kartu"><p class="m">' + esc(tt('Belum ada dokumen yang terbit.')) + '</p></div>'; return; }
  w.innerHTML = (o.sr.length ? inaSeksi(tt('Sertifikat'), o.sr, 0) : '') + (o.rp.length ? inaSeksi(tt('Raport Bulanan'), o.rp, o.sr.length) : '');
  inaPvJalan();
}
function inaLihat(i) {   // pratinjau memakai PDF yang sudah dibuat untuk gambar kartu: langsung tampil, tanpa memuat ulang
  var x = SRD.tampil[i]; if (!x) { return; }
  var e = INA_DOC[x.id]; if (!e) { sertLihat('sertDaftarUnduh', i); return; }
  SERT_LIHAT = true; sertPvBuka(); sertKeluar(e.doc, e.nama);
}
function inaUnduh(i) {
  var x = SRD.tampil[i]; if (!x) { return; }
  var e = INA_DOC[x.id]; SERT_LIHAT = false;
  if (e && !x.kode_ringkas) { e.doc.save(e.nama); } else { sertDaftarUnduh(i); }
}
async function inaPvBuat(x, tanpaGambar) {   // gambar halaman 1 dokumen sebagai pratinjau (salinan beku di server; Raport dari raport_bulanan_saya)
  var doc, nm = '';
  if (x.raport) {
    var r = await panggil('raport_bulanan_saya', {periode: x.periode});
    if (!r || r.kode_hasil !== 'OK' || !r.data || !r.data.isi) { return ''; }
    doc = await sertPdf({jenis: 'RAPORT', isi: r.data.isi, nomor: '', kode: '', tanggal_terbit: '', penanda: [], penerbit: r.data.penerbit});
    nm = 'Raport ' + String(r.data.isi.nama || '').replace(/[^A-Za-z0-9 ._-]/g, '').trim().replace(/\s+/g, ' ') + ' ' + x.periode + '.pdf';
  } else {
    if (!x.kode) { return ''; }
    var v = await panggil('sertifikat_verifikasi', {kode: x.kode});
    if (!v || v.kode_hasil !== 'OK' || !v.data || v.data.status !== 'TERBIT' || !v.data.salinan) { return ''; }
    var d = v.data; doc = await sertPdf({jenis: d.jenis, isi: d.isi, nomor: d.nomor, kode: x.kode, tanggal_terbit: d.tanggal_terbit, kota: (d.penanda[0] || {}).kota || '', group: '', penanda: d.penanda, penerbit: d.penerbit});
    nm = sertNamaBerkas(sertDaftarKode(x), d.nama);
  }
  INA_DOC[x.id] = {doc: doc, nama: nm};
  if (tanpaGambar) { return ''; }
  var g = await sertRaster(doc, 640); return g && g[0] ? g[0] : '';
}
function inaPvPasang(i, img) {
  var n = document.querySelector('.ina-pv[data-pv="' + i + '"]'); if (!n) { return; }
  if (!img) { n.innerHTML = '<span class="ina-gagal">' + esc(tt('Pratinjau tidak tersedia')) + '</span>'; return; }
  var t = new Image(); t.onload = function () { n.style.aspectRatio = t.naturalWidth + ' / ' + t.naturalHeight; }; t.src = img;
  n.innerHTML = '<img src="' + img + '" alt="">';
}
async function inaPvPra() {   // pra-muat akun Inactive (data tetap): data dokumen dari cache, lalu gambar pratinjau di latar sehingga halaman Sertifikat & Raport terbuka lengkap
  var rs = await Promise.all([ambil('sertifikat_saya_daftar', {}, {senyap: true}), ambil('raport_bulanan_saya', {}, {senyap: true})]);
  if (!SAYA || !TOKEN) { return; }
  if (rs[0].kode_hasil === 'OK') { SRD.d = rs[0].data; } if (rs[1].kode_hasil === 'OK') { SRS.r = rs[1].data; }
  inaBaris(); return inaPvJalan();
}
var INA_PV_TM = 0;
function inaPvKunci() { return SAYA && SAYA.email ? 'inapv|' + String(SAYA.email).toLowerCase() : ''; }
function inaPvSimpanTunda() {   // gambar pratinjau disimpan di browser (dokumen akun Inactive tidak berubah), supaya muat ulang langsung menampilkannya
  if (INA_PV_TM) { return; }
  INA_PV_TM = setTimeout(function () {
    INA_PV_TM = 0; var k = inaPvKunci(); if (!k || !TOKEN) { return; } var e = {};
    Object.keys(INA_PV).forEach(function (id) { if (INA_PV[id]) { e[id] = INA_PV[id]; } });
    heroDb().then(function (db) { db.transaction('kv', 'readwrite').objectStore('kv').put({v: VERSI_ANTARMUKA, t: Date.now(), e: e}, k); }).catch(function () {});
  }, 1500);
}
async function inaPvMuat() {
  var k = inaPvKunci(); if (!k) { return; }
  var db = await heroDb(), j = await Promise.race([new Promise(function (ok) { var r = db.transaction('kv', 'readonly').objectStore('kv').get(k); r.onsuccess = function () { ok(r.result || null); }; r.onerror = function () { ok(null); }; }), tunda(800).then(function () { return null; })]);
  if (!j || j.v !== VERSI_ANTARMUKA || !j.e) { return; }
  Object.keys(j.e).forEach(function (id) { if (INA_PV[id] === undefined && j.e[id]) { INA_PV[id] = j.e[id]; } });
}
async function inaPvJalan() {   // satu per satu (ringan untuk HP); berhenti bila keluar. Gambar tersimpan langsung dipasang; PDF-nya disiapkan di latar supaya klik langsung membuka pratinjau
  if (INA_PV_SIBUK) { return; }
  INA_PV_SIBUK = true;
  try {
    var i, x, k, u;
    for (i = 0; i < SRD.tampil.length; i++) {
      if (!SAYA || !TOKEN || (SAYA.status !== 'INACTIVE' && !el('inaDok'))) { break; }   // akun aktif: berhenti bila tab ditinggalkan
      x = SRD.tampil[i]; k = x.id; if (!k) { continue; }
      if (INA_PV[k] === undefined) { u = ''; try { u = await inaPvBuat(x); } catch (e) { u = ''; } INA_PV[k] = u; inaPvSimpanTunda(); }
      inaPvPasang(i, INA_PV[k]);
    }
    for (i = 0; i < SRD.tampil.length; i++) {
      if (!SAYA || !TOKEN || (SAYA.status !== 'INACTIVE' && !el('inaDok'))) { break; }
      x = SRD.tampil[i]; k = x.id; if (!k || INA_DOC[k] || !INA_PV[k]) { continue; }
      try { await inaPvBuat(x, true); } catch (e2) {}
    }
  } finally { INA_PV_SIBUK = false; }
}
Object.assign(KAMUS, {"Arsip Kerja": "Work Archive", "Sertifikat & Raport": "Certificates & Report Cards", "Hanya lihat": "View only", "Arsip hasil kerja pribadimu selama periode terdaftar. Data tidak dapat diubah. Skor bulanan baru tampil setelah dibuka (Reveal).": "Your personal work archive for your registered period. Data cannot be changed. Monthly scores appear once revealed.", "Periode terdaftar": "Registered period", "Unduh PDF semua periode": "Download PDF (all periods)", "Unduh PDF bulan ini": "Download PDF (this month)", "Per bulan": "By month", "Belum ada data kerja pada periode ini.": "No work data for this period yet.", "Belum ada skor.": "No scores yet.", "Belum ada lencana.": "No badges yet.", "Belum dibuka": "Not revealed yet", "Bulanan": "Monthly", "Mingguan": "Weekly", "Lencana": "Badges", "Kehadiran": "Attendance", "Kegiatan": "Activities", "Kegiatan RKH": "RKH activities", "Tidak ada data.": "No data.", "Jam hadir": "Arrived", "Terlambat": "Late", "menit": "min", "Progress": "Progress", "Kembali": "Back", "bulan tercatat": "months recorded", "dokumen": "documents", "Hasil kerja selama periodemu": "Your work during your period", "Sertifikat dan raport bulananmu": "Your certificates and monthly report cards"});
Object.assign(KAMUS, {"Skor mingguan": "Weekly scores"});
Object.assign(KAMUS, {"Jenis": "Type", "Skor": "Score", "Periode": "Period", "sementara": "provisional", "Tepat waktu": "On time", "Terlambat": "Late", "Tidak hadir": "Absent", "Izin / Sakit / Cuti": "Leave / Sick / Time off", "Ketuk tanggal berwarna untuk melihat rincian.": "Tap a coloured date to see details.", "Hadir tepat waktu": "On time", "Hadir terlambat": "Late", "Hadir sangat terlambat": "Very late", "Tidak hadir tanpa keterangan": "Absent without notice", "Izin": "Leave", "Sakit": "Sick", "Cuti": "Time off", "Tidak tersedia": "Unavailable", "Libur": "Holiday", "Menunggu pengesahan": "Awaiting approval", "Hadir": "Present", "Telat": "Late", "Absen": "Absent", "Selesai": "Done", "Sedang berjalan": "In progress", "Dibatalkan": "Cancelled", "Terbuka": "Open", "Belum mulai": "Not started", "Lewat deadline": "Past deadline", "Masuk": "Added"});
Object.assign(KAMUS, {"Periode": "Period", "Performance": "Performance", "jenis": "kinds", "Pratinjau tidak tersedia": "Preview not available", "Sertifikat": "Certificates", "Tgl terbit": "Issued on", "Belum ada dokumen yang terbit.": "No documents have been issued yet.", "Bulanan (resmi)": "Monthly (official)", "Mingguan": "Weekly"});
/* CH-239 */ Object.assign(KAMUS, {"Tetap Leader": "Stays Leader", "Cabut tanda": "Remove mark", "Tandai": "Mark", "Berlaku sampai": "Valid until", "Tetap Leader sampai selesai?": "Stay Leader until finished?", "tetap memimpin Project ini setelah periodenya berakhir. Ia hanya bisa membuka Project ini. Tidak masuk RKH, kehadiran, atau penilaian.": "keeps leading this Project after their period ends. They can only open this Project. Not included in daily plans, attendance, or assessment.", "Cabut tanda Tetap Leader?": "Remove the Stays Leader mark?", "Bila akunnya sudah tidak aktif, ia keluar dari Project dan Project butuh Leader baru.": "If the account is already inactive, they leave the Project and it will need a new Leader.", "Anda masih Leader Project ini sampai": "You still lead this Project until"});
/* CH-240 */ Object.assign(KAMUS, {"Tetap di tim": "Stays in team", "Tetap di tim sampai selesai?": "Stay in the team until finished?", "tetap menjadi anggota Project ini setelah periodenya berakhir. Ia hanya bisa membuka Project ini, mengisi progress, dan menambah lampiran. Tidak masuk RKH, kehadiran, atau penilaian.": "stays a member of this Project after their period ends. They can only open this Project, fill in progress, and add attachments. Not included in daily plans, attendance, or assessment.", "Cabut tanda tetap di Project?": "Remove the stays-in-Project mark?", "Bila akunnya sudah tidak aktif, ia keluar dari Project.": "If the account is already inactive, they leave the Project.", "Anda masih anggota Project ini sampai": "You are still a member of this Project until"});
/* CH-242 */ Object.assign(KAMUS, {"Kerjakan Project": "Work on Project"});
/* CH-243 */ Object.assign(KAMUS, {"Aksi anggota": "Member actions", "Ubah batas tetap Leader": "Change Leader retention date", "Ubah batas tetap anggota": "Change member retention date", "Batalkan tetap Leader": "Cancel Leader retention", "Batalkan tetap anggota": "Cancel member retention", "Batalkan tetap Leader?": "Cancel Leader retention?", "Batalkan tetap anggota?": "Cancel member retention?", "Ya, batalkan": "Yes, cancel it", "Periodenya berakhir": "Their period ends", "Pilih tanggal sesudahnya agar tanda ini berpengaruh.": "Pick a later date for this mark to take effect.", "Pilih tanggal batasnya.": "Pick the end date.", "Tanggal batas paling cepat hari ini.": "The end date can be today at the earliest."});
/* CH-244 */ Object.assign(KAMUS, {"Tetap Member": "Stays Member", "s.d.": "until", "Ubah batas tetap Member": "Change Member retention date", "Batalkan tetap Member": "Cancel Member retention", "Tetap Member sampai selesai?": "Stay as Member until finished?", "Batalkan tetap Member?": "Cancel Member retention?", "Ditandai tetap Leader": "Marked as stays Leader", "Ditandai tetap Member": "Marked as stays Member", "Batas tetap Leader diubah": "Leader retention date changed", "Batas tetap Member diubah": "Member retention date changed", "Tetap Leader dibatalkan": "Leader retention cancelled", "Tetap Member dibatalkan": "Member retention cancelled", "Ditandai oleh": "Marked by", "Dibatalkan oleh": "Cancelled by", "Diubah oleh": "Changed by", "diubah menjadi": "changed to"});
/* CH-241 */ Object.assign(KAMUS, {"Bulan tercatat": "Months recorded", "Dokumen terbit": "Documents issued", "Project diikuti": "Projects joined", "Tidak aktif sejak": "Inactive since", "Status Akun": "Account Status", "Kehadiran Selama Periode": "Attendance over the Period", "Project yang Masih Diikuti": "Projects You Are Still In", "Aktivitas per Bulan": "Monthly Activity", "Sertifikat dan Raport": "Certificates and Report Cards", "Riwayat Penilaian": "Assessment History", "Tidak aktif": "Inactive", "Data dan sertifikat kamu tetap tersimpan. Kamu dapat mengajukan aktivasi ulang kepada Administrator.": "Your data and certificates remain stored. You can request reactivation from the Administrator.", "Belum ada pengajuan aktivasi ulang.": "No reactivation request yet.", "Alasan": "Reason", "hadir": "present", "Tanpa keterangan": "Without notice", "hari kerja selama periode": "working days in the period", "Belum ada data kehadiran.": "No attendance data yet.", "Hari hadir": "Days present", "Buka Arsip Kerja": "Open Work Archive", "Belum ada skor bulanan yang final.": "No final monthly score yet.", "Skor bulanan yang sudah final": "Final monthly scores", "Lihat semua": "View all", "Buka Project": "Open Project", "Belum bisa dimuat. Muat ulang halaman untuk mencoba lagi.": "Could not load. Reload the page to try again."});

/* CH-249 */ Object.assign(KAMUS, {"Terlibat sampai": "Involved until", "Anggota saat itu": "Members at that time", "Progress saat Anda keluar": "Progress when you left", "Keadaan setelah Anda keluar tidak ditampilkan.": "What happened after you left is not shown.", "Project Team saat itu": "Project Team at that time"});
Object.assign(KAMUS, {'Sertifikat sudah terbit. Isi feedback dulu untuk mengunduhnya.': 'Your certificate is issued. Give feedback first to download it.'});
