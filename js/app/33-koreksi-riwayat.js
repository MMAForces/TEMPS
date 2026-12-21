/* TEMPS-Web | js/app/33-koreksi-riwayat.js | dipecah dari Index.html v860 (baris 17488-17680) | Web 861 | 7 Des 2026 */
/* ---------- Koreksi kehadiran (T2.5b) ---------- */
var KO = {d: null, kunci: '', sibuk: false};
var KO_JENIS = {LUPA_CLOCK_IN: 'Lupa Clock in', LOKASI_WAKTU_SALAH: 'Lokasi atau waktu salah', LAINNYA: 'Lainnya', ADMIN: 'Koreksi Administrator'};
var KO_ST = {MENUNGGU: ['p-wait', 'Menunggu'], DISETUJUI: ['p-ok', 'Disetujui'], DITOLAK: ['p-bad', 'Ditolak']};
function koPill(st) { var x = KO_ST[st] || ['p-off', st]; return '<span class="pill ' + x[0] + '" style="position:static">' + esc(tt('Koreksi') + ': ' + tt(x[1])) + '</span>'; }
function koBarisRiwayat(x) {
  var h = '';
  if (x.koreksi) { h += '<div style="width:100%;font-size:12px">' + koPill(x.koreksi.status) + (x.koreksi.status === 'DITOLAK' && x.koreksi.alasan_tolak ? ' <span class="m">' + esc(x.koreksi.alasan_tolak) + '</span>' : '') + '</div>'; }
  if ((!x.koreksi || x.koreksi.status !== 'MENUNGGU') && x.status !== 'TIDAK_DINILAI') { h += '<div style="width:100%;text-align:right"><button type="button" class="s ko-mini" onclick="koDlgAjukan(\'' + esc(x.tanggal) + '\')">' + esc(tt('Ajukan koreksi')) + '</button></div>'; }
  return h;
}
function koDlgAjukan(tgl) {
  var maks = rkIsoHariIni();
  dlgLanjut('<h3>' + esc(tt('Koreksi kehadiran')) + '</h3><p class="m">Isi tanggal yang kehadirannya perlu dikoreksi. Staff pengampu yang memutuskan; selama menunggu, status semula tetap berlaku.</p>' +
    '<label for="koTgl">' + esc(tt('Tanggal')) + ' <span>*</span></label>' + tglF('koTgl', tgl || '', '', false, maks) +
    '<label for="koJenis">' + esc(tt('Jenis')) + '</label><select id="koJenis"><option value="LUPA_CLOCK_IN">' + esc(tt('Lupa Clock in')) + '</option><option value="LOKASI_WAKTU_SALAH">' + esc(tt('Lokasi atau waktu salah')) + '</option><option value="LAINNYA">' + esc(tt('Lainnya')) + '</option></select>' +
    '<label for="koAlasan">' + esc(tt('Alasan')) + ' <span>*</span></label><textarea id="koAlasan" rows="3" maxlength="300"></textarea><div class="galat" id="koGalat"></div>' +
    '<button id="koKirim" onclick="koAjukan()">' + esc(tt('Kirim pengajuan')) + '</button> <button class="s" onclick="dlgKembali()">' + esc(tt('Batal')) + '</button>');
}
async function koAjukan() {
  if (KO.sibuk) { return; } KO.sibuk = true;
  var b = el('koKirim'); if (b) { b.disabled = true; }
  var r = await tulisAman('kor_ajukan', {tanggal: el('koTgl').value, jenis: el('koJenis').value, alasan: el('koAlasan').value});
  KO.sibuk = false;
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); toastKh(tt('Pengajuan terkirim.')); ciMuat(); return; }
  khPesan('koGalat', pesanHasil(r).teks); if (b) { b.disabled = false; }
}
/* Staff / Administrator / Executive: daftar pengajuan tim */
async function koMuat() {
  if (!el('koWadah')) { return; }
  var k = ciTimKunci(), r = await ambil('kor_lihat', ciTimData({}));
  if (r.kode_hasil !== 'OK' || k !== ciTimKunci() || !el('koWadah')) { return; }
  var baru = JSON.stringify(r.data), tua = KO.d && KO.kunci === k ? JSON.stringify(KO.d) : '';
  KO.d = r.data; KO.kunci = k;
  if (baru !== tua) { el('koWadah').innerHTML = koTimHtml(); }
}
function koTimHtml() {
  var d = KO.d; if (!d || KO.kunci !== ciTimKunci()) { return ''; }
  var kelola = !!d.kelola, m = d.menunggu || [];
  var h = '<div style="margin-top:12px;border-top:1px solid var(--line);padding-top:10px"><b>' + esc(tt('Pengajuan koreksi menunggu')) + '</b>' + (m.length ? ' <span class="pill p-wait" style="position:static">' + m.length + '</span>' : '');
  if (!m.length) { h += '<p class="m">' + esc(tt('Tidak ada pengajuan koreksi yang menunggu.')) + '</p>'; }
  m.forEach(function (x) {
    h += '<div class="baris" style="cursor:default;gap:8px;flex-wrap:wrap"><div class="grow" style="flex:1 1 150px;min-width:150px"><b>' + esc(x.nama) + '</b> · ' + esc(khTgl(x.tanggal)) + '<div class="m">' + esc(tt(KO_JENIS[x.jenis] || x.jenis)) + '</div><div class="m" style="white-space:pre-wrap">' + esc(x.alasan) + '</div></div>' +
      (kelola ? '<div style="display:flex;gap:6px"><button type="button" class="ko-mini" onclick="koDlgSetuju(\'' + esc(x.id) + '\')">' + esc(tt('Setujui')) + '</button><button type="button" class="s ko-mini" onclick="koDlgTolak(\'' + esc(x.id) + '\')">' + esc(tt('Tolak')) + '</button></div>' : '') + '</div>';
  });
  return h + '</div>';
}
function koCari(id) { var d = KO.d || {}; return (d.menunggu || []).filter(function (x) { return x.id === id; })[0]; }
function koDlgSetuju(id) {
  var x = koCari(id); if (!x) { return; }
  if (x.pemohon_aktif === false) { toastKh('Pemohon sudah tidak aktif; koreksi dilakukan oleh Administrator.'); return; }
  dlg('<h3>' + esc(tt('Setujui')) + ' · ' + esc(x.nama) + '</h3><p class="m">' + esc(khTgl(x.tanggal)) + ' · ' + esc(tt(KO_JENIS[x.jenis] || x.jenis)) + '</p><p class="m" style="white-space:pre-wrap">' + esc(x.alasan) + '</p>' +
    '<label for="koWaktu">' + esc(tt('Waktu hadir')) + '</label><input id="koWaktu" type="time" value="' + esc(x.saran_waktu) + '" min="' + esc(x.waktu_awal) + '" max="' + esc(x.saran_waktu) + '"><p class="m">' + esc(tt('Saran: akhir jam kerja (nilai 50).')) + '</p>' +
    '<label for="koAlasan">' + esc(tt('Alasan')) + ' <span>*</span> <span class="m">· ' + esc(tt('wajib bila waktu lebih awal')) + '</span></label><textarea id="koAlasan" rows="2" maxlength="300"></textarea><div class="galat" id="koGalat"></div>' +
    '<button id="koKirim" onclick="koKirimPutus(\'' + esc(id) + '\',\'SETUJU\')">' + esc(tt('Simpan koreksi')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
}
function koDlgTolak(id) {
  var x = koCari(id); if (!x) { return; }
  dlg('<h3>' + esc(tt('Tolak')) + ' · ' + esc(x.nama) + '</h3><p class="m">' + esc(khTgl(x.tanggal)) + '</p><label for="koAlasan">' + esc(tt('Alasan penolakan')) + ' <span>*</span></label><textarea id="koAlasan" rows="3" maxlength="300"></textarea><div class="galat" id="koGalat"></div>' +
    '<button id="koKirim" onclick="koKirimPutus(\'' + esc(id) + '\',\'TOLAK\')">' + esc(tt('Tolak')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
}
async function koKirimPutus(id, kep) {
  if (KO.sibuk) { return; } KO.sibuk = true;
  var b = el('koKirim'); if (b) { b.disabled = true; }
  var d = {id: id, keputusan: kep, alasan: el('koAlasan').value}; if (kep === 'SETUJU') { d.waktu = el('koWaktu').value; }
  var r = await tulisAman('kor_putus', d);
  KO.sibuk = false;
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); toastKh(tt(kep === 'SETUJU' ? 'Pengajuan disetujui.' : 'Pengajuan ditolak.')); try { if (KO.d && KO.d.menunggu) { KO.d.menunggu = KO.d.menunggu.filter(function (x) { return x.id !== id; }); if (el('koWadah')) { el('koWadah').innerHTML = koTimHtml(); } } } catch (eKo) { } ciTimMuat(); if (el('koWadah')) { koMuat(); } return; }
  if (r.kode_hasil === 'BERUBAH') { tutupDlg(); ciTimMuat(); }
  khPesan('koGalat', pesanHasil(r).teks); if (b) { b.disabled = false; }
}
/* Administrator: koreksi di luar alur pengajuan (alasan wajib) */
function koDlgAdmin(wm) {
  var d = CI.tim[ciTimKunci()]; if (!d) { return; }
  var x = d.daftar.filter(function (z) { return z.id === wm; })[0]; if (!x) { return; }
  var j = d.jendela || {};
  dlg('<h3>' + esc(tt('Koreksi kehadiran')) + ' · ' + esc(x.nama) + '</h3><p class="m">' + esc(khTgl(d.tanggal)) + '. Koreksi Administrator di luar alur pengajuan; tercatat di audit.</p>' +
    '<label for="koWaktu">' + esc(tt('Waktu hadir')) + '</label><input id="koWaktu" type="time" value="' + esc(j.akhir || '') + '"' + (j.buka ? ' min="' + esc(j.buka) + '"' : '') + (j.akhir ? ' max="' + esc(j.akhir) + '"' : '') + '><p class="m">' + esc(tt('Saran: akhir jam kerja (nilai 50).')) + '</p>' +
    '<label for="koAlasan">' + esc(tt('Alasan koreksi')) + ' <span>*</span></label><textarea id="koAlasan" rows="3" maxlength="300"></textarea><div class="galat" id="koGalat"></div>' +
    '<button id="koKirim" onclick="koKirimAdmin(\'' + esc(wm) + '\',\'' + esc(d.tanggal) + '\')">' + esc(tt('Simpan koreksi')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
}
async function koKirimAdmin(wm, tgl) {
  if (KO.sibuk) { return; } KO.sibuk = true;
  var b = el('koKirim'); if (b) { b.disabled = true; }
  var r = await tulisAman('kor_admin', {pemohon_id: wm, tanggal: tgl, waktu: el('koWaktu').value, alasan: el('koAlasan').value});
  KO.sibuk = false;
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); toastKh(tt('Koreksi disimpan.')); ciTimMuat(); return; }
  khPesan('koGalat', pesanHasil(r).teks); if (b) { b.disabled = false; }
}

function wsKosongKartu(judul, teks) { return '<div class="kartu kosong"><div class="tile t-mint" style="margin:0 auto 10px">' + ikon('rkh') + '</div><b>' + esc(judul) + '</b><p class="m">' + esc(teks) + '</p></div>'; }
function tampilRKH() {   // Workspace > RKH (CH-093): hanya rencana kerja harian
  KAT.pemilik = '';
  el('isi').innerHTML = kepala(wsJudul('rkh')) + (rkBolehLihat() ? '<div id="rkPilihTim"></div><div id="rkWadah"></div><div id="rkRiwayat"></div>' : wsKosongKartu('Rencana kerja harian', 'RKH disusun oleh anggota tim dan Staff pengampu timnya.'));
  if (rkBolehLihat()) { rkInit(); }
}
function tampilJadwalHal() {   // Workspace > Jadwal Danton & Admin (CH-093: semua Working Member aktif dapat menyusun)
  el('isi').innerHTML = kepala(wsJudul('jadwal')) + '<div id="jadPilih"></div><div id="jadWadah"></div>';
  jadInit();
}
function tampilSubmissionHal() {   // Workspace > Submission
  el('isi').innerHTML = kepala(wsJudul('submission')) + (rkBolehLihat() ? (rkButuhTim() ? '<div id="rkPilihTim"></div>' : '') + '<div id="smWadah"></div>' : wsKosongKartu('Submission harian', 'Submission diisi oleh anggota tim dan Staff pengampu timnya.'));
  if (!rkBolehLihat()) { return; }
  if (!RK.tgl) { RK.tgl = rkIsoHariIni(); }
  if (rkButuhTim()) { rkMuatDaftar(); }
  smInit();
}
function tampilKehadiran() {   // Workspace > Kehadiran: riwayat (tabel tim untuk Staff, pribadi untuk WM), pengajuan Tidak Hadir (WM), titik lokasi kerja
  var tim = rkButuhTim(), wm = khWm();
  if (wm && !tim) { return tampilLogActivity(); }
  if (lgTimMode()) { return tampilLogTim(); }   // Web 1047: Staff: menu Log Aktivitas Tim (tab Kehadiran Tim dan Log Aktivitas Harian Tim)   // Web 1014: Working Member aktif: menu bernama Log Activity, berisi tab Kehadiran dan Daily Log Activity
  el('isi').innerHTML = kepala(wsJudul('kehadiran')) + (tim ? '<div id="rkPilihTim"></div><div id="ciWadah"></div>' : '') + (wm ? '<div id="khIzin"></div>' : '') +
    '<div id="khRiw"></div><div id="khKabar" class="pita" role="status" hidden></div>' + (wm ? '<div id="khTT"></div><h3 style="margin:14px 4px 6px">Titik lokasi kerja</h3><div id="khTitik"></div>' : '');   // Index 790: Staff kelola titik di menu Konfigurasi
  if (tim) { if (!RK.tgl) { RK.tgl = rkIsoHariIni(); } rkMuatDaftar(); }
  khInit(); khKartuIzin(); ciInit(); krInit();
}
var LG = {tab: 'hadir'};
function tampilLogActivity() {
  var y0 = window.pageYOffset, tw0 = document.querySelector('.tb-wrap[data-tb="lg"]'), tbh0 = tw0 ? tw0.offsetHeight : 0;   // Web 1054: dibaca SEBELUM isi diganti (membaca ukuran saat isi kosong membuat halaman melompat ke atas lalu kembali = berkedip)
  LG.tab = 'hadir'; if (!SEGAR_JALAN) { AR.hs = ''; AR.bln = ''; }   // Web 1053: bulan dan kartu rincian yang dipilih tidak direset oleh sinkron senyap (hanya saat menu dibuka baru)
  el('isi').innerHTML = kepala(wsJudul('kehadiran')) + lgBarHtml() +
    '<div id="lgHadir" class="skp-w ar-w lg-w"><div id="khIzin"></div><div id="ciWadah"></div><div id="khKabar" class="pita" role="status" hidden></div><div id="khTitik"></div></div>';   // Web 1056: tab Log Aktivitas Harian untuk WM dihapus (tidak ada #lgLog)
  if (tbh0) { document.documentElement.style.setProperty('--tbh', tbh0 + 'px'); } else { document.documentElement.style.setProperty('--tbh', '0px'); }   // Web 1031: judul kartu menempel tepat di bawah bilah tab (seperti Arsip Kerja)
  var c0 = CA[caKunci('kehadiran_bulan_saya', {})]; if (!(c0 && c0.r && c0.r.kode_hasil === 'OK')) { ciBulanAmbil(); }   // Web 1048: riwayat kehadiran mulai dimuat sejak menu dibuka (tidak menunggu kartu Absensi)
  khInit(); khKartuIzin(); ciInit(); krInit();
  if (SEGAR_JALAN && y0 > 0) { window.scrollTo(0, y0); }   // Web 1054: posisi gulir dipulihkan seketika bila halaman sempat memendek saat digambar ulang (Sync/Refresh)
}
function lgBarHtml() { return lgTimMode() ? tbHtml('lg', [['hadir', tt('Kehadiran Tim')], ['log', tt('Log Aktivitas Harian Tim')]], LG.tab, 'lgTab') : ''; }   // Web 1056: WM tanpa tab (kartu Log Aktivitas Harian di kalender sudah memuat semuanya)
function lgTab(k) {
  if (LG.tab === k) { return; }
  LG.tab = k; var w = document.querySelector('.tb-wrap[data-tb="lg"]');
  if (w) { tbSet(w, k); }
  el('lgHadir').hidden = k !== 'hadir'; el('lgLog').hidden = k !== 'log';
  if (k === 'log') { lgLogIsi(); }
}
function lgLogIsi() {
  var w = el('lgLog'); if (!w) { return; }
  if (lgTimMode()) { ltMuat(); return; }   // Web 1047
  if (!AR.d) { w.innerHTML = arKerangka(); return; }   // Web 1048: kerangka selama data belum ada
  w.innerHTML = arLogHtml(AR.d);
}

/* ---------- CH-094: riwayat kehadiran bulanan ---------- */
var KR = {bulan: '', d: null, kunci: ''};
var KR_BLN = {id: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']};
function krKunci() { return KR.bulan + '|' + (rkButuhTim() ? (RK.tim || '') : ''); }
function krNamaBulan(b) { var p = b.split('-'); return (KR_BLN[BAHASA === 'en' ? 'en' : 'id'][+p[1] - 1] || p[1]) + ' ' + p[0]; }
function krInit() { if (!el('khRiw')) { return; } if (!KR.bulan) { KR.bulan = rkIsoHariIni().substring(0, 7); } krMuat(); }
function krTim() { if (!el('khRiw')) { return; } KR.d = null; krMuat(); }
function krBulan(n) {
  var p = KR.bulan.split('-'), d = new Date(Date.UTC(+p[0], +p[1] - 1 + n, 1)), b = d.getUTCFullYear() + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2);
  if (b > rkIsoHariIni().substring(0, 7)) { return; }
  KR.bulan = b; KR.d = null; krMuat();
}
async function krMuat() {
  var w = el('khRiw'); if (!w) { return; }
  if (rkButuhTim() && !RK.tim) { w.innerHTML = '<div class="kartu"><b>' + esc(tt('Riwayat kehadiran')) + '</b><p class="m">' + esc(tt('Pilih tim di atas untuk melihat riwayat kehadiran.')) + '</p></div>'; return; }
  var k = krKunci(), kc = CA[caKunci('kh_riwayat', ciTimData({bulan: KR.bulan}))];
  if ((!KR.d || KR.kunci !== k) && kc && kc.r && kc.r.kode_hasil === 'OK' && !kc.wajib) { KR.d = kc.r.data; KR.kunci = k; }
  if (KR.d && KR.kunci === k) { krGambar(); } else { w.innerHTML = skKartu('<div class="sk-hd">' + skB('36px', 36, ';border-radius:18px') + skB('44%', 20) + '<span class="sk-sp"></span>' + skB('36px', 36, ';border-radius:18px') + '</div><div class="sk-tbl">' + skB('100%', 30, ';border-radius:10px') + skB('100%', 30) + skB('100%', 30) + skB('100%', 30) + skB('100%', 30) + skB('100%', 30) + '</div>'); }
  var r = await ambil('kh_riwayat', ciTimData({bulan: KR.bulan}));
  if (!el('khRiw') || k !== krKunci()) { return; }
  if (r.kode_hasil !== 'OK') { if (!KR.d || KR.kunci !== k) { el('khRiw').innerHTML = '<div class="kartu"><p class="m">' + esc(pesanHasil(r).teks) + '</p></div>'; } return; }
  var baru = JSON.stringify(r.data), tua = KR.d && KR.kunci === k ? JSON.stringify(KR.d) : '';
  KR.d = r.data; KR.kunci = k; if (baru !== tua) { krGambar(); }
}
function krNav(judul, sub) {   // Index 650: pemilih bulan di ujung kanan (seperti Performance Bulanan), sejajar judul
  var ini = rkIsoHariIni().substring(0, 7), daftar = [], p = ini.split('-'), y = +p[0], m = +p[1];
  for (var i = 0; i < 12; i++) { var b = y + '-' + ('0' + m).slice(-2); daftar.push([b, krNamaBulan(b) + (b === ini ? ' · ' + tt('bulan ini') : '')]); m--; if (m < 1) { m = 12; y--; } }
  if (!daftar.some(function (x) { return x[0] === KR.bulan; })) { daftar.push([KR.bulan, krNamaBulan(KR.bulan)]); }
  if (el('lgHadir')) { return '<div class="ar-jd"><h2>' + esc(judul) + '</h2><span class="grow"></span>' + ddHtml(tt('Bulan'), daftar, KR.bulan, 'krPilihBulan') + '</div>'; }   // Web 1031
  return '<div class="kr-bh"><div class="kr-jd"><b>' + esc(judul) + '</b>' + (sub ? ' <span class="m">' + esc(sub) + '</span>' : '') + '</div>' + ddHtml(tt('Bulan'), daftar, KR.bulan, 'krPilihBulan') + '</div>';
}
function krPilihBulan(v) { if (!v || v === KR.bulan || v > rkIsoHariIni().substring(0, 7)) { return; } KR.bulan = v; KR.d = null; krMuat(); }
function krKelas(st, n) {
  if (st === 'HADIR_TEPAT_WAKTU') { return 'kr-ok'; }
  if (st === 'HADIR_TERLAMBAT') { return 'kr-lt'; }
  if (st === 'HADIR_SANGAT_TERLAMBAT') { return 'kr-sl'; }
  if (st === 'TIDAK_HADIR_TANPA_KETERANGAN') { return 'kr-no'; }
  return 'kr-na';
}
function krSel(a) {   // a = [status, nilai, tidakValid, jarak, menit]
  if (!a) { return '<span class="m">·</span>'; }
  var st = a[0], teks = typeof a[1] === 'number' ? ciNilai(a[1]) : (st === 'TIDAK_TERSEDIA' ? tt('Izin') : (st === 'MENUNGGU_PENGESAHAN' ? '…' : '–'));
  var ket = (CI_STATUS[st] ? tt(CI_STATUS[st][1]) : st) + (a[4] ? ' (' + durTeks(a[4]) + ')' : '') + (a[2] ? ' · ' + tt('Lokasi tidak valid') : '') + (a[3] !== null && a[3] !== undefined ? ' · ' + a[3] + ' m' : '');
  return '<span class="kr-c ' + krKelas(st) + (a[2] ? ' kr-tv' : '') + '" title="' + esc(ket) + '" aria-label="' + esc(ket + (typeof a[1] === 'number' ? ', ' + tt('nilai') + ' ' + ciNilai(a[1]) : '')) + '">' + esc(teks) + (a[2] ? '!' : '') + '</span>';
}
function krGambar() {
  var d = KR.d, w = el('khRiw'); if (!d || !w) { return; }
  var h = '<div class="kartu">';
  if (d.mode === 'TIM') {
    h += krNav(tt('Riwayat kehadiran tim'), d.tim && d.tim.nama);
    if (!d.anggota.length) { h += '<p class="m">' + esc(tt('Belum ada anggota tim pada bulan ini.')) + '</p></div>'; w.innerHTML = h; return; }
    var bln = d.bulan || KR.bulan, hari = krSemuaHari(bln), bk = {}; (d.bukan_kerja || []).forEach(function (t) { bk[t] = true; });
    var lb = function (t) { return bk[t] || (!d.bukan_kerja && new Date(t + 'T00:00:00Z').getUTCDay() === 0); }, h0k = rkIsoHariIni();
    var ketLb = function (t) { return new Date(t + 'T00:00:00Z').getUTCDay() === 0 ? tt('Hari Minggu') : tt('Hari libur'); };
    h += '<div class="kr-gulir" id="krGulir" tabindex="0" role="region" aria-label="' + esc(tt('Riwayat kehadiran tim')) + '"><table class="kr-t"><thead><tr><th class="kr-n" scope="col">' + esc(tt('Nama')) + '</th>' +
      hari.map(function (t) { var x = lb(t); return '<th scope="col" data-t="' + t + '"' + (x ? ' class="kr-lb"' : '') + (t === h0k ? ' data-ini="1"' : '') + ' title="' + esc(khTgl(t) + (x ? ' · ' + ketLb(t) : '')) + '">' + esc(t.substring(8, 10)) + '<div class="m" style="font-size:11px;font-weight:400">' + esc(khTgl(t).split(' ')[0]) + '</div></th>'; }).join('') + '<th class="kr-r" scope="col">' + esc(tt('Rata-rata')) + '</th></tr></thead><tbody>' +
      d.anggota.map(function (a) {
        return '<tr><th class="kr-n" scope="row" title="' + esc(a.nama) + '"><b>' + esc(a.nama) + '</b><div class="m" style="font-size:11px;font-weight:400">' + esc(a.tipe === 'STUDENT' ? 'Student' : 'Employee') + '</div></th>' +
          hari.map(function (t) { return lb(t) ? '<td class="kr-lb" title="' + esc(ketLb(t)) + '"></td>' : '<td>' + krSel(a.sel[t]) + '</td>'; }).join('') + '<td class="kr-r"><b>' + esc(ciNilai(a.rata)) + '</b></td></tr>';
      }).join('') + '</tbody></table></div>';
    h += '<div class="kr-leg" aria-label="' + esc(tt('Keterangan warna')) + '"><span><i class="kr-c kr-ok"></i>' + esc(tt('Tepat waktu')) + '</span><span><i class="kr-c kr-lt"></i>' + esc(tt('Terlambat')) + '</span><span><i class="kr-c kr-sl"></i>' + esc(tt('Sangat terlambat')) + '</span><span><i class="kr-c kr-no"></i>' + esc(tt('Tidak hadir tanpa keterangan')) + '</span><span><i class="kr-c kr-na"></i>' + esc(tt('Izin / menunggu')) + '</span><span><i class="kr-c kr-na kr-tv"></i>' + esc(tt('Lokasi tidak valid')) + '</span><span><i class="kr-c kr-lbk"></i>' + esc(tt('Minggu / libur')) + '</span></div>' +
      '<p class="m" style="margin-top:6px">' + esc(tt('Angka = nilai absensi (maks. 100). Sel kosong: bukan hari asesmen bagi orang itu. Bobot bulanan dihitung di Performance.')) + '</p></div>';
  } else {
    h += krNav(tt('Riwayat kehadiran saya'), '');
    var rr = d.ringkas || {};
    if (!d.baris.length) { h += '<p class="m">' + esc(tt('Belum ada riwayat kehadiran pada bulan ini.')) + '</p></div>'; w.innerHTML = h; return; }
    h += '<p class="m">' + esc(tt('Rata-rata nilai absensi')) + ': <b>' + esc(ciNilai(rr.rata_rata)) + '</b> · ' + esc(rr.hari_dinilai || 0) + ' ' + esc(tt('hari dinilai')) + '</p>';
    h += '<div class="kr-gulir" tabindex="0" role="region" aria-label="' + esc(tt('Riwayat kehadiran saya')) + '"><table class="kr-w"><thead><tr><th scope="col">' + esc(tt('Nama')) + ' / ' + esc(tt('Tanggal')) + '</th><th scope="col">' + esc(tt('Validasi kehadiran')) + '</th><th scope="col">' + esc(tt('Jarak absensi')) + '</th><th scope="col">' + esc(tt('Nilai')) + '</th></tr></thead><tbody>' +
      d.baris.slice().reverse().map(function (b) {
        var val = b.valid === null ? '<span class="m">—</span>' : (b.valid ? '<span class="pill p-ok" style="position:static">' + esc(tt('Valid')) + '</span>' : '<span class="pill p-wait" style="position:static">' + esc(tt('Lokasi tidak valid')) + '</span>');
        return '<tr><th scope="row" style="font-weight:600"><div>' + esc(d.nama) + '</div><div class="m" style="font-weight:400">' + esc(khTgl(b.tanggal)) + (b.waktu_hadir ? ' · ' + esc(b.waktu_hadir) : '') + '</div><div style="margin-top:4px">' + ciPill(b.status, b.menit_terlambat) + '</div></th><td>' + val + '</td><td>' + (b.jarak_m === null || b.jarak_m === undefined ? '<span class="m">—</span>' : esc(b.jarak_m) + ' m') + '</td><td><b>' + esc(ciNilai(b.nilai)) + '</b></td></tr>';
      }).join('') + '</tbody></table></div><p class="m" style="margin-top:6px">' + esc(tt('Nilai absensi: tepat waktu 100; keterlambatan dan lokasi di luar radius mengurangi nilai; tidak hadir tanpa keterangan 0. Hari izin yang sah tidak dihitung.')) + '</p></div>';
  }
  var g0 = el('krGulir'), kiri = g0 && KR.gl && KR.gl.bulan === KR.bulan ? g0.scrollLeft : null;
  w.innerHTML = h;
  var g1 = el('krGulir'); if (g1) { if (kiri !== null) { g1.scrollLeft = kiri; } else { var ti = g1.querySelector('th[data-ini]'); g1.scrollLeft = ti ? Math.max(0, ti.offsetLeft - g1.clientWidth + 260) : 0; } KR.gl = {bulan: KR.bulan}; }
}
function krSemuaHari(b) { var p = b.split('-'), n = new Date(Date.UTC(+p[0], +p[1], 0)).getUTCDate(), o = []; for (var i = 1; i <= n; i++) { o.push(b + '-' + ('0' + i).slice(-2)); } return o; }

Object.assign(KAMUS, {'Ubah Task': 'Edit Task', 'Penerima dan deadline diubah lewat tombolnya masing-masing. Setiap perubahan tercatat di riwayat.': 'Assignees and deadline are changed with their own buttons. Every change is recorded in the history.', 'Izin seharian atau sebagian hari.': 'Full-day or partial-day leave.', 'Log Aktivitas Harian': 'Daily Activity Log', 'Terlaksana': 'Carried out', 'Izin sebagian hari': 'Partial-day leave', 'Izin seharian atau sebagian hari, sekarang maupun hari mendatang.': 'Full-day or partial-day leave, now or for upcoming days.', 'Cakupan izin': 'Leave scope', 'Seharian penuh': 'Full day', 'Sebagian hari': 'Part of the day', 'Jam mulai tidak bekerja': 'Time you stop working', 'Perlu izin?': 'Need leave?', 'Izin hari mendatang, atau izin sebagian hari ini.': 'Leave for upcoming days, or partial-day leave today.', 'Perlu meninggalkan pekerjaan?': 'Need to leave work early?', 'Ajukan izin sebagian hari mulai jam tertentu.': 'Request partial-day leave from a set time.', 'Mulai': 'From', 'Alasan penolakan': 'Rejection reason', 'Menunggu': 'Pending', 'Disahkan': 'Approved', 'Ditolak': 'Rejected', 'Tidak terlaksana': 'Not carried out'});   // Web 1045

/* ---------- Web 1047: menu Log Aktivitas Tim (Staff): tab Kehadiran Tim = tabel kehadiran tim (khRiw); tab Log Aktivitas Harian Tim = semua kegiatan RKH tim per bulan (aksi kh_log_tim) ---------- */
function lgTimMode() { return khStaff() && !khWm() && !rkButuhTim(); }
function tampilLogTim() {
  var y0 = window.pageYOffset;   // Web 1067: tanpa tab; Log Aktivitas Harian Tim di atas, Kehadiran Tim di bawah
  LG.tab = 'hadir';
  el('isi').innerHTML = kepala(wsJudul('kehadiran')) +
    '<div id="lgLog" class="skp-w ar-w lg-w"></div>' +
    '<div id="lgHadir" class="skp-w ar-w lg-w"><div id="khRiw"></div><div id="khKabar" class="pita" role="status" hidden></div></div>';
  document.documentElement.style.setProperty('--tbh', '0px');
  khInit(); krInit(); ltMuat();
  if (SEGAR_JALAN && y0 > 0) { window.scrollTo(0, y0); }
}
var LT = {bulan: '', d: null, kunci: '', hs: '', akhir: ''};
function ltAkhir(d) { if (d && d.bulan_akhir && (!LT.akhir || d.bulan_akhir > LT.akhir)) { LT.akhir = d.bulan_akhir; } }
function ltData() { return ciTimData({bulan: LT.bulan || rkIsoHariIni().substring(0, 7)}); }
function ltPilihBulan(v) { if (!v || v === LT.bulan) { return; } LT.bulan = v; LT.hs = ''; LT.d = null; ltMuat(); }
function ltNav(n) {   // judul gaya Arsip Kerja: judul + jumlah kegiatan + pemilih bulan di kanan
  var ini = rkIsoHariIni().substring(0, 7), daftar = [], ak = LT.akhir && LT.akhir > ini ? LT.akhir : ini, p = ak.split('-'), y = +p[0], m = +p[1], b, i;   // Web 1081: pilihan ke depan sampai bulan terjauh yang sudah punya RKH tim atau hari libur (bulan_akhir dari server)
  for (i = 0; i < 14; i++) { b = y + '-' + ('0' + m).slice(-2); daftar.push([b, krNamaBulan(b) + (b === ini ? ' · ' + tt('bulan ini') : '')]); m--; if (m < 1) { m = 12; y--; } }
  if (!daftar.some(function (x) { return x[0] === LT.bulan; })) { daftar.push([LT.bulan, krNamaBulan(LT.bulan)]); }
  return '<div class="ar-jd"><h2>' + esc(tt('Kalender Kerja Tim')) + '</h2>' + (n !== undefined && n !== null ? '<span class="pn-chip pn-k0">' + n + '</span>' : '') + '<span class="grow"></span>' + ddHtml(tt('Bulan'), daftar, LT.bulan, 'ltPilihBulan') + '</div>';
}
function ltDaftarKg(l) {   // Web 1070: satu kolom; sub activity dibungkus kartu Main Activity; urutan Main dan Sub mengikuti katalog Staff (um/us), lalu jam
  var g = {}, urut = [];
  l.slice().sort(function (a, b) { return (a.um - b.um) || (a.us - b.us) || (String(a.jam_mulai) < String(b.jam_mulai) ? -1 : (String(a.jam_mulai) > String(b.jam_mulai) ? 1 : 0)); }).forEach(function (x) {
    var k = x.main || x.sub || '-'; if (!g[k]) { g[k] = []; urut.push(k); } g[k].push(x);
  });
  return urut.map(function (k) {
    return '<div class="lt-mc"><div class="lt-mh">' + esc(k) + '</div>' + g[k].map(function (x) {
      var jm = arMenit(x.jam_mulai), js = arMenit(x.jam_selesai), lok = x.lokasi && !/^[A-Z]{2,4}-[0-9A-F]{6,}$/.test(String(x.lokasi)) ? x.lokasi : '';
      var ps = (x.pic ? '<b>PIC</b> ' + esc(x.pic) : '') + (x.anggota && x.anggota.length ? (x.pic ? ' · ' : '') + '<b>' + esc(tt('Anggota')) + '</b> ' + esc(x.anggota.join(', ')) : '');
      return '<div class="lt-sr"><div class="lt-s1"><b>' + esc(x.sub || x.main) + '</b><span class="lt-j">' + (jm ? esc(jm) + ' – ' + esc(js) : '') + '</span></div>' + (lok ? '<div class="m lt-s2">' + esc(lok) + '</div>' : '') + (ps ? '<div class="m lt-s2">' + ps + '</div>' : '') + '</div>';
    }).join('') + '</div>';
  }).join('');
}
function ltKalender(d) {   // Web 1069: Kalender Kerja Tim: sel = skor harian tim + jumlah kegiatan; hari ke depan menampilkan RKH yang sudah dibuat; tanggal merah ditandai
  var l = d.kegiatan || [], b = LT.bulan, y = +b.substring(0, 4), m = +b.substring(5, 7), hari = new Date(Date.UTC(y, m, 0)).getUTCDate(), awal = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7, kc = {}, sk = {}, lb = {}, i, h = '', nHari = 0, nLibur = 0;
  l.forEach(function (x) { var t = String(x.tanggal).substring(0, 10); kc[t] = (kc[t] || 0) + 1; });
  (d.skor_hari || []).forEach(function (z) { sk[String(z.tanggal).substring(0, 10)] = Number(z.skor); });
  (d.libur || []).forEach(function (z) { lb[String(z.tanggal).substring(0, 10)] = z.nama || 'Libur'; });
  var nm = BAHASA === 'en' ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] : ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'], hariIni = rkIsoHariIni();
  var wk = '<div class="ar-kal ar-wk" role="row">' + nm.map(function (x, k) { return '<div class="ar-hd' + (k === 6 ? ' ar-mrh' : '') + '" role="columnheader">' + x + '</div>'; }).join('') + '</div>';
  for (i = 0; i < awal; i++) { h += '<div class="ar-sel ar-kos"></div>'; }
  for (i = 1; i <= hari; i++) {
    var t = b + '-' + ('0' + i).slice(-2), mg = ((awal + i - 1) % 7) === 6, n = kc[t] || 0, nl = lb[t], merah = mg || !!nl, ns = sk[t] === undefined || isNaN(sk[t]) ? null : sk[t], depan = t > hariIni;
    if (nl) { nLibur++; } if (n) { nHari++; }
    if (n) {
      var isi = '<span class="ar-ci">' + (ns !== null ? '<span class="ar-cj" title="' + esc(tt('Skor harian tim')) + '"><svg class="ar-ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.2 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.2 5.9-.8z"/></svg>' + arPersen(ns) + '</span>' : '') + '<span class="ar-cl ar-ca">' + n + ' ' + esc(tt('aktivitas')) + '</span></span>';
      h += '<button type="button" class="ar-sel ' + (depan ? 'ar-nt ar-rc' : 'ar-tm') + '" data-t="' + t + '" onclick="ltHari(\'' + t + '\')" aria-label="' + esc(tglPendek(t) + ': ' + n + ' ' + tt('aktivitas')) + '"><span class="ar-n">' + i + '</span>' + (depan ? '<span class="ar-l">' + esc(tt('Rencana')) + '</span>' : (nl ? '<span class="ar-l">' + esc(nl) + '</span>' : '')) + isi + '</button>';
    } else { h += '<div class="ar-sel ar-kosong' + (merah ? ' ar-mrh' : '') + '"' + (nl ? ' title="' + esc(nl) + '"' : '') + '><span class="ar-n">' + i + '</span>' + (nl ? '<span class="ar-lb">' + esc(nl) + '</span>' : '') + '</div>'; }
  }
  var pil = '<div class="ar-ch"><span class="ar-c ar-ok"><b>' + l.length + '</b> ' + esc(tt('Kegiatan')) + '</span><span class="ar-c ar-iz"><b>' + nHari + '</b> ' + esc(tt('Hari berkegiatan')) + '</span><span class="ar-c ar-mr"><b>' + nLibur + '</b> ' + esc(tt('Hari libur')) + '</span></div>';
  return '<div class="kartu ar-bk"><div class="ar-sp"><div class="ar-sk">' + wk + '<div class="ar-kal" role="grid">' + h + '</div>' + pil + '</div><aside id="ltPanel" class="ar-pn" aria-hidden="true"></aside></div></div>';
}
function ltHari(t, instan) {
  var w = el('ltPanel'), d = LT.d; if (!w || !d) { return; }
  var l = (d.kegiatan || []).filter(function (x) { return String(x.tanggal).substring(0, 10) === t; });
  if (!l.length) { return; }
  if (LT.hs === t && w.classList.contains('buka') && !instan) { ltTutup(); return; }
  Array.prototype.forEach.call(document.querySelectorAll('.ar-sel[data-t]'), function (n) { n.classList.toggle('on', n.getAttribute('data-t') === t); });
  w.innerHTML = '<div class="ar-pi"><div class="ar-dh"><b>' + esc(tglPanjang(t)) + '</b><button type="button" class="ar-x" onclick="ltTutup()" aria-label="' + esc(tt('Tutup')) + '">×</button></div><div class="lt-ls">' + ltDaftarKg(l) + '</div></div>';
  LT.hs = t; w.setAttribute('aria-hidden', 'false');
  if (instan) { w.classList.add('ar-ni'); }
  w.classList.add('buka');
  if (instan) { void w.offsetWidth; w.classList.remove('ar-ni'); }
}
function ltTutup() {
  var w = el('ltPanel'); if (w) { w.classList.remove('buka'); w.setAttribute('aria-hidden', 'true'); }
  LT.hs = ''; Array.prototype.forEach.call(document.querySelectorAll('.ar-sel.on'), function (n) { n.classList.remove('on'); });
}
function ltGambar() {
  var w = el('lgLog'), d = LT.d; if (!w || !d) { return; }
  w.innerHTML = '<div class="kartu">' + ltNav(d.kegiatan.length) + (d.anggota && d.anggota.length ? ltKalender(d) : '<p class="m">' + esc(tt('Belum ada anggota tim pada bulan ini.')) + '</p>') + '</div>';   // Web 1070: kalender di dalam kartu Kalender Kerja Tim
  if (LT.hs && LT.hs.substring(0, 7) === LT.bulan) { ltHari(LT.hs, true); }
}
function ltRangka() {   // Web 1071: kerangka seperti kalender WM: judul dan pemilih bulan tetap, nama hari tetap, hanya sel tanggal berupa kerangka
  var b = LT.bulan || rkIsoHariIni().substring(0, 7), y = +b.substring(0, 4), m = +b.substring(5, 7), n = new Date(Date.UTC(y, m, 0)).getUTCDate() + (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7, c = '';
  var nm = BAHASA === 'en' ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] : ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
  while (n-- > 0) { c += skB('100%', 66, ';border-radius:12px'); }
  var wk = '<div class="ar-kal ar-wk" role="row">' + nm.map(function (x, k) { return '<div class="ar-hd' + (k === 6 ? ' ar-mrh' : '') + '" role="columnheader">' + x + '</div>'; }).join('') + '</div>';
  return '<div class="kartu">' + ltNav() + '<div class="kartu ar-bk"><div class="ar-sp"><div class="ar-sk">' + wk + '<div class="ar-kal" role="grid">' + c + '</div></div></div></div></div>';
}
async function ltMuat() {   // aturan preload (4b): cache seketika, sinkron senyap di latar; kerangka hanya bila belum ada cache
  var w = el('lgLog'); if (!w || !lgTimMode()) { return; }
  if (!LT.bulan) { LT.bulan = rkIsoHariIni().substring(0, 7); }
  var d0 = ltData(), k = LT.bulan, c = CA[caKunci('kh_log_tim', d0)];
  if (c && c.r && c.r.kode_hasil === 'OK' && !c.wajib) { LT.d = c.r.data; LT.kunci = k; ltAkhir(LT.d); }
  if (LT.d && LT.kunci === k) { ltGambar(); } else { w.innerHTML = ltRangka(); }
  var r = await ambil('kh_log_tim', d0);
  if (!el('lgLog') || k !== LT.bulan) { return; }
  if (r.kode_hasil !== 'OK') { if (!LT.d || LT.kunci !== k) { el('lgLog').innerHTML = '<div class="kartu"><p class="m">' + esc(pesanHasil(r).teks) + '</p></div>'; } return; }
  var baru = JSON.stringify(r.data), tua = LT.d && LT.kunci === k ? JSON.stringify(LT.d) : '';
  LT.d = r.data; LT.kunci = k; ltAkhir(LT.d); if (baru !== tua || el('lgLog').querySelector('.sk, .sk-b')) { ltGambar(); }
}
Object.assign(KAMUS, {'Kehadiran Tim': 'Team Attendance', 'Log Aktivitas Harian Tim': 'Team Daily Activity Log', 'Kalender Kerja Tim': 'Team Work Calendar', 'Kalender Kerja': 'Work Calendar', 'Rencana': 'Planned', 'Skor harian tim': 'Team daily score', 'Kegiatan': 'Activities', 'Hari berkegiatan': 'Days with activities', 'Hari libur': 'Holidays', 'Anggota': 'Members', 'aktivitas': 'activities', 'Skor hari ini': 'Score today', 'Skor harian': 'Daily score', 'Skor': 'Score', 'Bulan': 'Month'});   // Web 1047, 1049
