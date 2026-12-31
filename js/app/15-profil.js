/* TEMPS-Web | js/app/15-profil.js | dipecah dari Index.html v860 (baris 8853-9152) | Web 861 | 7 Des 2026 */
/* ---------- Profil, ubah data, pengajuan (T1.6a) ---------- */
var PF = {p: null, ketukan: '', grup: '', kolom: ''};
var GRUP_BEBAS = {
  kontak: {judul: 'Kontak', f: ['telp', 'linkedin', 'instagram']},
  alamat: {judul: 'Alamat', f: ['alamat', 'provinsi_id', 'kabkota_id']},
  panggilan: {judul: 'Nama Panggilan', f: ['nama_panggilan']},
  darurat: {judul: 'Kontak Darurat', f: ['kontak_nama', 'kontak_telp', 'kontak_hubungan']},
  masuk: {judul: 'Tanggal Masuk Kerja', f: ['tanggal_masuk']},
  ipk: {judul: 'IPK dan Judul Karya', f: ['ipk', 'judul_karya']},
  rekening: {judul: 'Rekening Bank', f: ['bank', 'no_rekening', 'nama_pemilik']},
  jabatan: {judul: 'Jabatan Formal', f: ['jabatan_formal_teks']},
  jenjang: {judul: 'Jenjang', f: ['jenjang']}
};
var LBL_PF = {telp: 'No. Telp/WhatsApp', linkedin: 'LinkedIn', instagram: 'Instagram', alamat: 'Alamat', nama_panggilan: 'Nama Panggilan', kontak_nama: 'Nama', kontak_telp: 'Telepon', kontak_hubungan: 'Hubungan',
  tanggal_masuk: 'Tanggal Masuk Kerja', ipk: 'IPK', judul_karya: 'Judul Karya', bank: 'Nama Bank', no_rekening: 'Nomor Rekening', nama_pemilik: 'Nama Pemilik Rekening', jabatan_formal_teks: 'Jabatan Formal', jenjang: 'Jenjang'};
var LBL_KOLOM_PF = {nama_lengkap: 'Nama Lengkap', jenis_kelamin: 'Jenis Kelamin', agama: 'Agama', tempat_lahir: 'Tempat Lahir', tanggal_lahir: 'Tanggal Lahir', no_induk: 'Nomor Induk', institusi: 'Institusi', pendidikan: 'Pendidikan'};

function kosongStrip(s) { return s ? esc(s) : '—'; }
function namaWil(daftar, id) { var x = (daftar || []).filter(function (k) { return k.id === id; })[0]; return x ? x.nama : ''; }
function ringkasNilai(v) {
  if (v && typeof v === 'object') { return Object.keys(v).map(function (k) { return v[k]; }).filter(function (x) { return x; }).join(' · '); }
  return v || '';
}
function ambilIsianDlg() {
  var d = {};
  document.querySelectorAll('#dlg [data-f]').forEach(function (x) { d[x.getAttribute('data-f')] = (x.type === 'checkbox') ? x.checked : x.value; });
  return gabungPilihan(d);
}

// CH-191/192: Kalender TEMPS (menu Profil). Redaksi "menghubungkan TEMPS ke Google Calendar"; satu tombol utama per kondisi; tombol sibuk per aksi (dengan batas waktu).
var CAL_ST = null, CAL_TAUTAN = '', CAL_SIBUK = '';
var CAL_LOGO = '/img/google-calendar.svg';   // berkas logo resmi dari pemilik; bila belum ada, ikon netral di bawah dipakai
var CAL_IKON_NETRAL = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>';
function calIkonHtml(ok) {
  return '<span class="cal-ikon' + (ok ? ' ok' : '') + '"><img src="' + CAL_LOGO + '" alt="" width="24" height="24" onerror="this.outerHTML=CAL_IKON_NETRAL"></span>';
}
var CAL_IK = {
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.3"/><path d="M21 4v5h-5"/>',
  unlink: '<path d="M18.8 13.9l1.7-1.7a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M5.2 10.1l-1.7 1.7a5 5 0 0 0 7 7l1.7-1.7"/><path d="M3 3l18 18"/>',
  ext: '<path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  load: '<path d="M12 3a9 9 0 1 0 9 9"/>'
};
function calIkonSvg(k, spin) { return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (spin ? ' class="cal-spin"' : '') + '>' + (CAL_IK[k] || '') + '</svg>'; }
function calTombol(aksi, label, utama, jenis, ikon) {
  var sibuk = CAL_SIBUK === jenis, dis = CAL_SIBUK && !sibuk ? ' disabled' : '';
  return '<button type="button" class="' + (utama ? 'cal-utama' : 's cal-sek') + (sibuk ? ' cal-busy' : '') + '" onclick="' + aksi + '"' + dis + (sibuk ? ' aria-busy="true"' : '') + '>' + calIkonSvg(sibuk ? 'load' : ikon, sibuk) + esc(tt(sibuk ? 'Memproses…' : label)) + '</button>';
}
function calKartuHtml() {
  var judul = 'Google Calendar';
  if (!CAL_ST) { return '<h3 class="lk1">' + calIkonHtml() + esc(tt(judul)) + '</h3><p class="m">' + esc(tt('Memuat status…')) + '</p>'; }
  var d = CAL_ST.data || {}, email = String(d.email || ''), st = d.status;
  var siap = st === 'DIBAGIKAN' && !!CAL_TAUTAN;
  var h = '<h3 class="lk1">' + calIkonHtml(siap) + esc(tt(judul)) + '</h3>';
  if (CAL_ST.galat) { h += '<div class="galat" role="alert">' + esc(CAL_ST.galat) + '</div>'; }
  if (!/@gmail\.com$/i.test(email)) { return h + '<p class="m">' + esc(tt('Sambungan kalender hanya untuk akun Gmail (@gmail.com).')) + '</p>'; }
  if (st === 'MEMUTUS') { return h + '<p class="m">' + esc(tt('Sambungan sedang diputus. Penghapusan berjalan di latar.')) + '</p>'; }
  var bar = '<div class="cal-aksi">';
  if (siap) {
    h += '<p class="m">' + esc(tt('Kalender TEMPS siap. Buka Google Calendar, lalu klik Tambah satu kali agar acara Anda muncul.')) + '</p>';
    bar += '<a class="cal-utama" href="' + esc(CAL_TAUTAN) + '" target="_blank" rel="noopener">' + calIkonSvg('ext') + '' + esc(tt('Buka Google Calendar')) + '</a>' + calTombol('calPeriksaKlik()', 'Periksa akses', false, 'calendar_periksa', 'refresh') + calTombol('calPutusKlik()', 'Putus', false, 'calendar_putus', 'unlink');
  } else {
    h += '<p class="m">' + esc(tt(st === 'PERLU_DIBUAT_ULANG' ? 'Calendar TEMPS Anda hilang. Hubungkan lagi untuk membuatnya kembali.' : 'Hubungkan TEMPS ke Google Calendar agar tenggat Task dan Project Anda, serta jadwal Danton dan Admin Harian, tampil di sana.')) + '</p>';
    bar += calTombol('calSambungKlik()', st === 'PERLU_DIBUAT_ULANG' ? 'Hubungkan lagi' : 'Hubungkan sekarang', true, 'calendar_sambung', 'link');
  }
  h += bar + '</div>';
  if (!siap) { h += '<p class="m cal-cat">' + esc(tt('Hanya dapat dilihat, tidak dapat diubah.')) + '</p>'; }
  return h;
}
function calGambar() { var k = el('calKartu'); if (k) { k.innerHTML = calKartuHtml(); } }
async function calMuatStatus() {
  try { var r = await ambil('calendar_status', {}); CAL_ST = r.kode_hasil === 'OK' ? {data: r.data} : {galat: pesanHasil(r).teks}; }
  catch (e) { CAL_ST = {galat: tt('Status kalender belum dapat dimuat.')}; }
  calGambar();
}
async function calAksi(aksi) {
  if (CAL_SIBUK) { return; }
  CAL_SIBUK = aksi; CAL_ST = CAL_ST || {}; CAL_ST.galat = ''; calGambar();
  var r, batas = new Promise(function (res) { setTimeout(function () { res({kode_hasil: 'WAKTU_HABIS'}); }, 20000); });
  try { r = await Promise.race([tulisAman(aksi, {}), batas]); } catch (e) { r = {kode_hasil: 'GALAT_JARINGAN'}; }
  CAL_SIBUK = '';
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') {
    var d = r.data || {};
    if (d.tautan) { CAL_TAUTAN = d.tautan; }
    CAL_ST = {data: {status: d.status, email: d.email || ((CAL_ST.data || {}).email || '')}, galat: (d.alasan && !d.tautan) ? d.alasan : ''};
  } else if (r.kode_hasil === 'WAKTU_HABIS') {
    CAL_ST = Object.assign({}, CAL_ST, {galat: tt('Server belum menjawab. Coba lagi sebentar lagi.')});
  } else { CAL_ST = Object.assign({}, CAL_ST, {galat: pesanHasil(r).teks}); }
  calGambar();
}
function calSambungKlik() { calAksi('calendar_sambung'); }
function calPeriksaKlik() { calAksi('calendar_periksa'); }
function calPutusKlik() {
  dlg('<h3>' + esc(tt('Putus hubungan kalender?')) + '</h3><p>' + esc(tt('Calendar TEMPS Anda akan dihapus beserta semua acaranya. Anda dapat menghubungkannya lagi kapan saja.')) + '</p>' +
    '<button type="button" class="dg" onclick="calPutusYa()">' + esc(tt('Putus hubungan')) + '</button> <button type="button" class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
}
function calPutusYa() { tutupDlg(); CAL_TAUTAN = ''; calAksi('calendar_putus'); }

async function tampilProfil() {
  muat('Memuat profil…');
  var r = await ambil('profil_saya', {}, {cache: true});
  if (r.kode_hasil !== 'OK') { el('isi').innerHTML = galatBox(r); return; }
  PF.p = r.data; PROF_C = r.data; profGambarKartu(); REG.opsi = r.data.opsi; REG.galat = {};
  gambarProfil();
  calMuatStatus();
}

function pfBaris(judul, isi, aksi, menunggu, jenis) {
  return '<div class="baris"' + (aksi ? ' role="button" tabindex="0" onclick="' + aksi + '"' : ' style="cursor:default"') + '><div class="grow"><div class="m">' + esc(judul) + '</div><div>' + isi + '</div>' +
    (menunggu ? '<div class="m">Pengajuan perubahan menunggu persetujuan. Nilai lama masih berlaku.</div>' : '') + '</div>' +
    (aksi ? '<span class="pill ' + (jenis === 'aju' ? 'p-wait' : 'p-off') + '">' + (jenis === 'aju' ? 'Ajukan' : 'Ubah') + '</span>' : '') + '</div>';
}

function pfBarisSemua(p) {
  var n = p.nilai, t = p.tipe, A = p.approval, B = p.bebas, can = p.bisa_ubah, h = '';
  var ada = function (arr, k) { return arr.indexOf(k) >= 0; };
  var aju = function (k, judul, isi) { return pfBaris(judul, isi, can ? "bukaAju('" + k + "')" : '', p.menunggu[k], 'aju'); };
  var beb = function (g, judul, isi) { return pfBaris(judul, isi, can && GRUP_BEBAS[g].f.some(function (f) { return ada(B, f); }) ? "bukaEditBebas('" + g + "')" : '', false, 'bebas'); };
  var idn = function (k, judul, isi) {   // Index 747 (CH-171): kolom identitas = Ajukan (perlu persetujuan) atau Ubah (langsung), menurut hak dari server
    if (ada(A, k)) { return aju(k, judul, isi); }
    return pfBaris(judul, isi, can && ada(B, k) ? "bukaAju('" + k + "')" : '', can && ada(B, k) ? p.menunggu[k] : false, 'bebas');
  };
  h += '<h4>Identitas</h4>' + idn('nama_lengkap', 'Nama Lengkap', kosongStrip(n.nama_lengkap));
  if (ada(B, 'nama_panggilan')) { h += beb('panggilan', 'Nama Panggilan', kosongStrip(n.nama_panggilan)); }
  h += idn('jenis_kelamin', 'Jenis Kelamin', kosongStrip(n.jenis_kelamin));
  if (ada(A, 'agama') || ada(B, 'agama')) { h += idn('agama', 'Agama', kosongStrip(n.agama_teks)); }
  if (ada(A, 'tempat_lahir') || ada(B, 'tempat_lahir')) { h += idn('tempat_lahir', 'Tempat Lahir', kosongStrip(n.tempat_lahir)); }
  h += idn('tanggal_lahir', 'Tanggal Lahir', kosongStrip(n.tanggal_lahir));
  if (ada(A, 'no_induk') || ada(B, 'no_induk')) { h += idn('no_induk', t === 'STUDENT' ? 'NIM' : 'No. Karyawan', kosongStrip(t === 'STUDENT' ? n.nim : n.no_karyawan)); }
  if (ada(A, 'pendidikan')) {
    var pd = n.pendidikan === 'LAINNYA' ? n.pendidikan_lainnya : [n.pendidikan, n.institusi, n.jurusan].filter(function (x) { return x; }).join(' · ');
    h += aju('pendidikan', 'Pendidikan Terakhir', kosongStrip(pd));
  }
  if (ada(A, 'institusi')) { h += aju('institusi', p.institusi_tipe === 'PERGURUAN_TINGGI' ? 'Perguruan Tinggi' : 'Sekolah', kosongStrip([n.institusi, n.fakultas, n.jurusan].filter(function (x) { return x; }).join(' · '))); }
  if (t === 'STUDENT' && p.institusi_tipe === 'PERGURUAN_TINGGI') {   // Web 941: jenjang mahasiswa; Student Active mengisi sendiri, Inactive hanya Administrator
    h += pfBaris('Jenjang', n.jenjang ? esc(lblJenjang(n.jenjang)) : '<span class="pill p-wait" style="position:static">' + esc(tt('Belum diisi')) + '</span>', can && ada(B, 'jenjang') ? "bukaEditBebas('jenjang')" : '', false, 'bebas') +
      (!n.jenjang ? '<p class="m">' + esc(tt(can ? 'Lengkapi jenjang Anda agar Sertifikat dapat diterbitkan.' : 'Jenjang belum diisi. Hubungi Administrator agar Sertifikat dapat diterbitkan.')) + '</p>' : '');
  }
  if (t === 'STUDENT') { h += pfBaris('Jenis Keterlibatan', kosongStrip(p.institusi_tipe === 'PERGURUAN_TINGGI' ? lblKet(n.jenis_keterlibatan) : 'Magang/PKL (Internship)'), '', false); }
  if (ada(B, 'ipk')) { h += beb('ipk', 'IPK dan Judul Karya', kosongStrip(n.ipk) + (n.judul_karya ? '<br>' + esc(n.judul_karya) : '')); }
  if (ada(B, 'tanggal_masuk')) { h += beb('masuk', 'Tanggal Masuk Kerja', kosongStrip(n.tanggal_masuk)); }
  h += '<h4>Kontak</h4>';
  var kon = [];
  if (ada(B, 'telp')) { kon.push('WhatsApp: ' + tautSos('telp', n.telp)); }
  kon.push('LinkedIn: ' + tautSos('linkedin', n.linkedin));
  kon.push('Instagram: ' + tautSos('instagram', n.instagram));
  h += beb('kontak', ada(B, 'telp') ? 'No. Telp/WhatsApp, LinkedIn, Instagram' : 'LinkedIn dan Instagram', kon.join('<br>'));
  if (ada(B, 'alamat')) {
    var al = [n.alamat, namaWil(p.opsi.kabkota, n.kabkota_id), namaWil(p.opsi.provinsi, n.provinsi_id)].filter(function (x) { return x; }).map(esc).join(', ');
    h += beb('alamat', 'Alamat', al || '—');
  }
  if (ada(B, 'kontak_nama')) {
    h += beb('darurat', p.institusi_tipe === 'SEKOLAH_MENENGAH' ? 'Wali' : 'Kontak Darurat', kosongStrip(n.kontak_nama) + (n.kontak_hubungan ? ' (' + esc(n.kontak_hubungan) + ')' : '') + '<br>' + kosongStrip(n.kontak_telp));
  }
  if (ada(B, 'bank')) { h += '<h4>Rekening</h4>' + beb('rekening', 'Rekening Bank', kosongStrip(n.bank) + '<br>' + kosongStrip(n.no_rekening) + '<br>' + kosongStrip(n.nama_pemilik)); }
  h += '<h4>Penempatan</h4>';
  if (ada(B, 'jabatan_formal_teks')) { h += beb('jabatan', 'Jabatan Formal', kosongStrip(n.jabatan_formal_teks)); }
  else if (p.jabatan) { h += pfBaris('Jabatan Formal', esc(p.jabatan), '', false); }
  if (p.unit) { h += pfBaris('Department', esc(p.unit), '', false); }
  if (p.staff) { h += pfBaris('Staff Penanggung Jawab', esc(p.staff), '', false); }
  return h;
}

var LBL_ROLE = {ADMINISTRATOR: 'Administrator', STAFF: 'Staff', EXECUTIVE: 'Executive', WM_EMPLOYEE: 'Employee', WM_STUDENT: 'Student'};
function lblRole(r) { return LBL_ROLE[r] || r; }
function gambarProfil() {
  var p = PF.p, awal = esc(String((p.nilai && p.nilai.nama_lengkap) || SAYA.nama || SAYA.email || '?').charAt(0).toUpperCase());
  var peran = (SAYA.roles || []).map(function (r) { return '<span class="pill p-off" style="margin:2px 4px 2px 0">' + esc(lblRole(r)) + '</span>'; }).join('');
  var foto = p.foto ? '<img src="' + p.foto + '" alt="Foto profil" style="width:72px;height:72px;border-radius:24px;object-fit:cover;flex:none">' : '<div class="tile t-mint" style="width:72px;height:72px;border-radius:24px;font-family:\'DM Serif Display\',serif;font-size:30px">' + awal + '</div>';
  if (p.bisa_ubah) { foto = '<button type="button" class="pf-fb" onclick="pfFotoPopup()" aria-label="' + esc(tt('Kelola foto profil')) + '" title="' + esc(tt('Kelola foto profil')) + '">' + foto + '<span class="pf-fe"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg></span></button>'; }
  var kep = '<div class="kartu pf-kepala"><div class="pf-id"><div class="baris" style="border:0;padding:0;cursor:default">' + foto + '<div class="grow"><h3 style="margin:0">' + esc(p.nilai.nama_lengkap || SAYA.nama) + '</h3>' +
    '<div class="m">' + esc(p.email) + '</div><div>' + peran + '</div></div></div></div>' +
    (p.bisa_ubah ? '' : '<div class="pf-aksi"><div class="pita">Akun Anda Inactive. Anda hanya dapat melihat data Anda.</div></div>') + '</div>';
  var h = kepala('Profil') + '<div class="pf-grid"><div class="pf-kiri">' + kep;   // Index 858: kartu identitas selebar Data pribadi; kolom kanan naik sejajar puncak kartu identitas
  h += '<div class="kartu pf-data"><h3 class="lk1">Data pribadi</h3>' + (p.bisa_ubah ? '<p class="m">' + esc(tt(p.approval.length ? 'Tombol Ubah berlaku langsung. Tombol Ajukan perlu persetujuan Staff pengampu Anda; nilai lama tetap berlaku sampai disetujui.' : 'Semua perubahan berlaku langsung.')) + '</p>' : '') + pfBarisSemua(p) + '</div></div><div class="pf-kanan">' + pasangTombol_();
  if (p.bisa_ubah && (p.bebas.indexOf('linkedin_privat') >= 0)) {
    h += '<div class="kartu"><h3 class="lk1">Privasi</h3><label class="cek"><input type="checkbox" id="pfPrivL"' + (p.nilai.linkedin_privat === 'YA' ? ' checked' : '') + ' onchange="pfPrivat(\'linkedin_privat\', this)"> <span>Sembunyikan LinkedIn dari anggota lain</span></label>' +
      '<label class="cek"><input type="checkbox" id="pfPrivI"' + (p.nilai.instagram_privat === 'YA' ? ' checked' : '') + ' onchange="pfPrivat(\'instagram_privat\', this)"> <span>Sembunyikan Instagram dari anggota lain</span></label><div class="galat" id="pfPrivGalat" role="alert"></div></div>';
  }
  if (p.bisa_ubah) { h += '<div class="kartu" id="calKartu">' + calKartuHtml() + '</div>'; }
  if (p.periode) {
    h += p.bisa_ubah ? msSlotProfil(p) : '<div class="kartu"><h3 class="lk1">Periode Magang</h3><p>' + esc((p.periode.mulai || '—') + ' s.d. ' + (p.periode.selesai || '—')) + '</p></div>';   // CH-226: Student mengajukan perubahan di sini
  }
  if (p.pengajuan.length) {
    h += '<div class="kartu"><h3 class="lk1">Pengajuan perubahan saya</h3>';
    p.pengajuan.forEach(function (x) {
      var kls = {PENDING: 'p-wait', APPROVED: 'p-ok', REJECTED: 'p-bad'}[x.status] || 'p-off', lbl = {PENDING: 'Menunggu', APPROVED: 'Disetujui', REJECTED: 'Ditolak'}[x.status] || x.status;
      h += '<div class="baris" style="cursor:default"><div class="grow"><b>' + esc(x.label) + '</b><div class="m">' + esc(ringkasNilai(x.lama) + ' → ' + ringkasNilai(x.baru)) + '</div>' +
        (x.alasan ? '<div class="m">' + esc('Alasan: ' + x.alasan) + '</div>' : '') + '</div><span class="pill ' + kls + '">' + lbl + '</span></div>';
    });
    h += '</div>';
  }
  h += '<div class="kartu">' + barisMenu('Akun saya', 'tampilAkun()') + lmProfSlot() + (SAYA && SAYA.status === 'INACTIVE' ? '' : barisMenu('Cerita Pengalaman', 'crBuka()')) + '<div id="csProfBaris"></div>' + (SAYA && SAYA.status === 'INACTIVE' ? '' : barisMenu('Email login tambahan', 'etBuka()')) + barisMenu('Ganti email login', 'geBuka()') + barisMenu('Kebijakan Privasi', 'tampilPrivasi()') + barisMenu('Keluar', 'keluar()') + '</div></div></div>';
  el('isi').innerHTML = h; try { lmProfInit(); } catch (e) {} try { csProfInit(); } catch (e) {} try { msMuatKartu(); } catch (e) {}   // Index 790: katalog, lokasi, RKH Generator, dan titik lokasi Staff pindah ke menu Konfigurasi
}

function pfFotoPopup() {
  var p = PF.p, ada = !!p.foto, awal = esc(String((p.nilai && p.nilai.nama_lengkap) || SAYA.nama || '?').charAt(0).toUpperCase());
  dlg('<div class="pf-pop"><h3>' + esc(tt('Foto profil')) + '</h3><div class="pf-pv">' + (ada ? '<img src="' + p.foto + '" alt="Foto profil">' : '<div class="tile t-mint pf-pv0">' + awal + '</div>') + '</div>' +
    '<p class="m" style="text-align:center">' + esc(tt(ada ? 'Pilih ganti atau hapus foto profil Anda.' : 'Foto profil belum ada. Tambahkan foto agar tampil di profil dan tim.')) + '</p>' +
    '<div class="galat" id="pfFotoGalat" role="alert"></div><div class="pf-pa"><label for="pfFotoIn">' + esc(tt(ada ? 'Ganti foto' : 'Tambah foto')) + '</label><input type="file" id="pfFotoIn" accept="image/jpeg,image/png" onchange="pfFoto(this)">' +
    (ada ? '<button type="button" class="s dg" onclick="pfFotoHapusDlg()">' + esc(tt('Hapus foto')) + '</button>' : '') + '<button type="button" class="s" onclick="tutupDlg()">' + esc(tt('Tutup')) + '</button></div></div>');
}
function pfFoto(inp) {
  var g = el('pfFotoGalat'); g.textContent = '';
  kecilkanFoto(inp.files && inp.files[0], async function (u) {
    var r = await tulisAman('foto_saya', {foto: u});
    if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { fotoSayaSegar(u); tutupDlg(); if (PF && PF.p) { gambarProfil(); profMuat(); } else { tampilProfil(); } return; }
    g.textContent = pesanHasil(r).teks;
  }, function (m) { g.textContent = tt(m); });
}
function pfFotoHapusDlg() {
  dlg('<h3>Hapus foto profil?</h3><p>Foto profil Anda akan dihapus dan tampilan kembali memakai inisial. Anda dapat menambahkan foto lagi kapan saja.</p><div class="galat" id="fGalat" role="alert"></div>' +
    '<button id="fKirim" onclick="pfFotoHapus()">Hapus foto</button> <button class="s" onclick="pfFotoPopup()">Batal</button>');
}
async function pfFotoHapus() {
  var b = el('fKirim'); b.disabled = true; el('fGalat').textContent = '';
  var r = await tulisAman('foto_hapus', {});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { fotoSayaSegar(''); tutupDlg(); if (PF && PF.p) { gambarProfil(); profMuat(); } else { tampilProfil(); } return; }
  el('fGalat').textContent = pesanHasil(r).teks; b.disabled = false;
}
async function pfPrivat(kunci, cb) {
  var d = {}; d[kunci] = cb.checked;
  var r = await tulisAman('profil_ubah', d);
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { PF.p.nilai[kunci] = cb.checked ? 'YA' : 'TIDAK'; el('pfPrivGalat').textContent = ''; return; }
  cb.checked = !cb.checked; el('pfPrivGalat').textContent = pesanHasil(r).teks;
}

async function segarkanNama() {
  try { var r = await panggil('siapa_saya'); if (r.kode_hasil === 'OK' && r.data && r.data.status === 'ACTIVE' && SAYA) { SAYA.nama = r.data.nama; } } catch (e) {}
}
/* --- Ubah langsung (bebas) --- */
function bukaEditBebas(g) {
  PF.grup = g; PF.ketukan = uuid(); REG.galat = {}; REG.opsi = PF.p.opsi;
  gambarEditBebas(Object.assign({}, PF.p.nilai));
}
function gambarEditBebas(v) {
  var p = PF.p, def = GRUP_BEBAS[PF.grup], B = p.bebas, op = p.opsi;
  var judul = PF.grup === 'darurat' && p.institusi_tipe === 'SEKOLAH_MENENGAH' ? 'Wali' : def.judul;
  var h = '<h3>' + esc(judul) + '</h3><p class="m">Perubahan berlaku langsung.</p>';
  def.f.forEach(function (f) {
    if (B.indexOf(f) < 0) { return; }
    if (f === 'provinsi_id') { h += dfPilih('Provinsi', 'provinsi_id', op.provinsi.map(function (x) { return [x.id, x.nama]; }), v, {on: 'pfGantiProvinsi()'}) + '<div id="pfKab">' + dfKabkota(v.provinsi_id, v.kabkota_id) + '</div>'; return; }
    if (f === 'kabkota_id') { return; }
    var o = {maks: 100};
    if (f === 'telp' || f === 'kontak_telp') { o.tipe = 'tel'; o.maks = 20; o.ph = '08xxxxxxxxxx'; }
    if (f === 'tanggal_masuk') { o.tipe = 'date'; }
    if (f === 'linkedin' || f === 'instagram') { o.opsional = true; o.maks = 200; }
    if (f === 'judul_karya') { o.opsional = true; o.maks = 200; }
    if (f === 'alamat') { o.maks = 300; }
    if (f === 'ipk') { o.maks = 4; o.ph = '3,50'; }
    if (f === 'no_rekening') { o.maks = 25; }
    if (f === 'nama_panggilan') { o.maks = 30; }
    if (f === 'kontak_hubungan') { h += dfPilihLain(LBL_PF[f], f, p.institusi_tipe === 'SEKOLAH_MENENGAH' ? HUBUNGAN_WALI : HUBUNGAN_DEWASA, v, {maks: 50, opsional: p.tipe === 'EMPLOYEE'}); return; }
    if (f === 'jenjang') { h += dfPilih('Jenjang', 'jenjang', JENJANG_OPSI, v); return; }
    if (f === 'bank') { h += dfPilihLain(LBL_PF[f], f, op.saran.bank, v, {maks: 100, pilih: 'Pilih nama bank'}); return; }
    if (f === 'nama_pemilik') { h += dfPemilik(v, p.nilai.nama_lengkap || ''); return; }
    h += dfIn(LBL_PF[f], f, v, o);
  });
  h += '<div class="galat" id="pfGalat" role="alert"></div><button id="pfSimpan" onclick="pfSimpanBebas()">Simpan</button> <button class="s" onclick="tutupDlg()">Batal</button>';
  dlg(h);
  dfSinkronPemilik();
}
function pfGantiProvinsi() { var d = ambilIsianDlg(); el('pfKab').innerHTML = dfKabkota(d.provinsi_id, ''); }
async function pfSimpanBebas() {
  var d = ambilIsianDlg(), b = el('pfSimpan'); el('pfGalat').textContent = ''; b.disabled = true;
  var kirim = Object.assign({}, d, {kode_ketukan: PF.ketukan});
  var r = await tulisAman('profil_ubah', kirim);
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); await segarkanNama(); tampilProfil(); return; }
  PF.ketukan = uuid();
  var galat = r.data && r.data.galat;
  if (galat && typeof galat === 'object' && !galat._umum) { REG.galat = galat; gambarEditBebas(d); el('pfGalat').textContent = tt('Periksa isian yang bertanda'); return; }
  b.disabled = false; el('pfGalat').textContent = pesanHasil(r).teks;
}

/* --- Ajukan perubahan (perlu persetujuan) --- */
function nilaiAwalAju(kolom) {
  var n = PF.p.nilai;
  if (kolom === 'agama') { return {agama: n.agama, agama_lainnya: n.agama_lainnya || ''}; }
  if (kolom === 'no_induk') { return {nilai: PF.p.tipe === 'STUDENT' ? n.nim : n.no_karyawan}; }
  if (kolom === 'institusi') { return {institusi: n.institusi, fakultas: n.fakultas, jurusan: n.jurusan}; }
  if (kolom === 'pendidikan') { return {pendidikan: n.pendidikan, pendidikan_lainnya: n.pendidikan_lainnya, institusi: n.institusi, jurusan: n.jurusan, ipk: n.ipk, judul_karya: n.judul_karya}; }
  return {nilai: n[kolom]};
}
function bukaAju(kolom) {
  if (PF.p.menunggu[kolom]) { dlg('<h3>' + esc(LBL_KOLOM_PF[kolom]) + '</h3><p>' + esc(tt('Pengajuan perubahan menunggu persetujuan Staff pengampu Anda (atau Administrator). Perubahan baru dapat dilakukan setelah ada keputusan.')) + '</p><button onclick="tutupDlg()">OK</button>'); return; }
  PF.kolom = kolom; PF.ketukan = uuid(); REG.galat = {}; REG.opsi = PF.p.opsi;
  gambarAju(nilaiAwalAju(kolom));
}
function ajuLangsung(k) { return PF.p.approval.indexOf(k) < 0; }   // Index 747 (CH-171): kolom tanpa persetujuan = berlaku langsung lewat profil_ubah
function gambarAju(v) {
  var p = PF.p, k = PF.kolom, op = p.opsi, f = '', lgs = ajuLangsung(k);
  if (k === 'nama_lengkap') { f = dfIn('Nama Lengkap', 'nilai', v, {maks: 100}); }
  else if (k === 'jenis_kelamin') { f = dfPilih('Jenis Kelamin', 'nilai', [['Laki-laki', 'Laki-laki'], ['Perempuan', 'Perempuan']], v); }
  else if (k === 'tempat_lahir') { f = dfIn('Tempat Lahir', 'nilai', v, {maks: 100}); }
  else if (k === 'tanggal_lahir') { f = dfTglLahir('Tanggal Lahir', 'nilai', v); }
  else if (k === 'no_induk') { f = dfIn(p.tipe === 'STUDENT' ? 'NIM' : 'No. Karyawan', 'nilai', v, {maks: 30}); }
  else if (k === 'agama') {
    f = dfPilih('Agama', 'agama', op.agama.map(function (a) { return [a, a]; }), v, {on: 'pfTampilAgama()'}) + '<div id="pfAgamaL"' + (v.agama === 'Lainnya' ? '' : ' hidden') + '>' + dfIn('Agama (isi sendiri)', 'agama_lainnya', v, {maks: 50}) + '</div>';
  } else if (k === 'institusi') {
    var pt = p.institusi_tipe === 'PERGURUAN_TINGGI';
    f = dfIn(pt ? 'Nama Perguruan Tinggi' : 'Nama Sekolah', 'institusi', v, {maks: 150, daftar: 'inst'}) + dfDaftarSaran('inst', srn(op, 'institusi', !pt)) +
      (pt ? dfIn('Fakultas', 'fakultas', v, {maks: 100, daftar: 'fak'}) + dfDaftarSaran('fak', srn(op, 'fakultas', false)) : '') +
      dfIn('Jurusan', 'jurusan', v, {maks: 100, opsional: !pt, daftar: 'jur'}) + dfDaftarSaran('jur', srn(op, 'jurusan', !pt));
  } else if (k === 'pendidikan') {
    f = dfPilih('Pendidikan Terakhir', 'pendidikan', PENDIDIKAN_OPSI, v, {on: 'pfGantiPendidikan()'}) + '<div id="pfPend">' + dfBagianPendidikan(v.pendidikan, v) + '</div>';
  }
  dlg('<h3>' + esc((lgs ? 'Ubah ' : 'Ajukan perubahan ') + LBL_KOLOM_PF[k]) + '</h3>' + (lgs ? '<p class="m">' + esc(tt('Perubahan berlaku langsung.')) + '</p>' : '<div class="pita">' + esc(tt('Perubahan ini perlu persetujuan Staff pengampu Anda. Nilai lama tetap berlaku sampai disetujui.')) + '</div>') + f +
    '<div class="galat" id="pfGalat" role="alert"></div><button id="pfSimpan" onclick="pfKirimAju()">' + esc(tt(lgs ? 'Simpan' : 'Kirim pengajuan')) + '</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
function pfTampilAgama() { var d = ambilIsianDlg(); el('pfAgamaL').hidden = d.agama !== 'Lainnya'; }
function pfGantiPendidikan() { var d = ambilIsianDlg(); el('pfPend').innerHTML = dfBagianPendidikan(d.pendidikan, d); }
async function pfKirimAju() {
  var d = ambilIsianDlg(), k = PF.kolom, b = el('pfSimpan'), nilai;
  el('pfGalat').textContent = ''; b.disabled = true;
  if (k === 'agama') { nilai = {agama: d.agama, agama_lainnya: d.agama_lainnya || ''}; }
  else if (k === 'institusi') { nilai = {institusi: d.institusi, fakultas: d.fakultas || '', jurusan: d.jurusan}; }
  else if (k === 'pendidikan') { nilai = d; }
  else { nilai = d.nilai; }
  if (ajuLangsung(k)) {   // Index 747 (CH-171): berlaku langsung
    var kirim = {kode_ketukan: PF.ketukan};
    if (k === 'agama') { kirim.agama = nilai.agama; kirim.agama_lainnya = nilai.agama_lainnya; } else { kirim[k] = nilai; }
    var rl = await tulisAman('profil_ubah', kirim);
    if (rl.kode_hasil === 'OK' || rl.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); if (k === 'nama_lengkap') { await segarkanNama(); } tampilProfil(); return; }
    PF.ketukan = uuid(); b.disabled = false;
    var gl = rl.data && rl.data.galat, tg = typeof gl === 'string' ? gl : (gl && typeof gl === 'object' && gl[k] ? gl[k] : '');
    el('pfGalat').textContent = tg ? tt(tg) : pesanHasil(rl).teks; return;
  }
  var r = await tulisAman('profil_ajukan', {kolom: k, nilai: nilai, kode_ketukan: PF.ketukan});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') {
    dlg('<h3>Pengajuan terkirim</h3><p>Staff pengampu Anda akan memutuskan. Nilai lama tetap berlaku sampai disetujui.</p><button onclick="tutupDlg();tampilProfil()">OK</button>');
    return;
  }
  PF.ketukan = uuid(); b.disabled = false;
  var galat = r.data && r.data.galat;
  el('pfGalat').textContent = typeof galat === 'string' ? tt(galat) : pesanHasil(r).teks;
}

/* --- Administrator: keputusan pengajuan --- */
var PGJ = {daftar: [], ketukan: {}};
async function tampilPengajuan() {
  if (apBalik()) { return; }
  muat('Memuat pengajuan…');
  var r = await ambil('pengajuan_daftar');
  if (r.kode_hasil !== 'OK') { el('isi').innerHTML = galatBox(r); return; }
  PGJ.daftar = r.data.daftar;
  var h = kepala('Pengajuan perubahan data') + '<div class="kartu"><button class="s k" onclick="buka(HAL)">‹ Kembali</button>';
  if (!PGJ.daftar.length) { h += '<p>Tidak ada pengajuan yang menunggu.</p>'; }
  else { h += '<p class="m">' + esc(PGJ.daftar.length + ' pengajuan menunggu') + '</p>'; }
  PGJ.daftar.forEach(function (x) {
    PGJ.ketukan[x.id] = PGJ.ketukan[x.id] || uuid();
    h += '<div class="baris perlu" style="cursor:default;align-items:flex-start"><div class="grow"><b>' + esc(x.nama) + '</b> <span class="pill p-bad pj-nt">' + esc(tt('Perlu tindakan')) + '</span><div class="m">' + esc(x.label) + '</div>' +
      '<div class="m">Lama</div><div>' + esc(ringkasNilai(x.lama) || '—') + '</div><div class="m">Baru</div><div>' + esc(ringkasNilai(x.baru)) + '</div>' +
      '<div class="galat" id="pgG_' + esc(x.id) + '" role="alert"></div>' +
      '<div style="margin-top:8px"><button onclick="pgSetuju(\'' + esc(x.id) + '\')">Setujui</button> <button class="s" onclick="pgBukaTolak(\'' + esc(x.id) + '\')">Tolak</button></div></div></div>';
  });
  el('isi').innerHTML = h + '</div>';
}
async function pgSetuju(id) {
  var g = el('pgG_' + id); g.textContent = '';
  var r = await tulisAman('pengajuan_putuskan', {id: id, keputusan: 'SETUJU', kode_ketukan: PGJ.ketukan[id]});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { admLokal('pgj', id); tampilPengajuan(); return; }
  PGJ.ketukan[id] = uuid(); g.textContent = pesanHasil(r).teks;
}
function pgBukaTolak(id) {
  dlg('<h3>Tolak pengajuan</h3><p class="m">Alasan akan terlihat oleh pengaju.</p><label for="pgAlasan">Alasan penolakan <span>*</span></label><textarea id="pgAlasan" rows="3" maxlength="100" placeholder="Tulis alasan penolakan (maks. 100 karakter)"></textarea>' +
    '<div class="galat" id="pgAlasanGalat" role="alert"></div><button id="pgKirimTolak" onclick="pgTolak(\'' + esc(id) + '\')">Kirim penolakan</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
async function pgTolak(id) {
  var a = el('pgAlasan').value.trim(), g = el('pgAlasanGalat'), b = el('pgKirimTolak'); g.textContent = '';
  if (!a) { g.textContent = tt('Alasan penolakan wajib diisi'); return; }
  b.disabled = true;
  var r = await tulisAman('pengajuan_putuskan', {id: id, keputusan: 'TOLAK', alasan: a, kode_ketukan: PGJ.ketukan[id]});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); admLokal('pgj', id); tampilPengajuan(); return; }
  PGJ.ketukan[id] = uuid(); b.disabled = false; g.textContent = pesanHasil(r).teks;
}
