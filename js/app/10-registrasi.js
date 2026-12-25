/* TEMPS-Web | js/app/10-registrasi.js | dipecah dari Index.html v860 (baris 7170-7277) | Web 861 | 7 Des 2026 */
/* ---------- T1.4: Registrasi mandiri ---------- */
var REG = {opsi: null, jenis: '', inst: '', foto: '', ketukan: '', galat: {}};
var JENJANG_OPSI = [['D1', 'D1 (Diploma I)'], ['D2', 'D2 (Diploma II)'], ['D3', 'D3 (Diploma III)'], ['D4', 'D4 (Diploma IV)'], ['S1', 'S1 (Sarjana)'], ['S2', 'S2 (Magister)'], ['S3', 'S3 (Doktor)']];   // Web 941: jenjang mahasiswa (wajib)
var PENDIDIKAN_OPSI = [['SMA', 'SMA'], ['SMK', 'SMK'], ['D1', 'D1'], ['D2', 'D2'], ['D3', 'D3'], ['D4', 'D4'], ['S1', 'S1'], ['S2', 'S2'], ['S3', 'S3'], ['LAINNYA', 'Lainnya']];
var JUDUL_KARYA = {D1: 'Judul Tugas Akhir', D2: 'Judul Tugas Akhir', D3: 'Judul Tugas Akhir', D4: 'Judul Tugas Akhir', S1: 'Judul Skripsi', S2: 'Judul Tesis', S3: 'Judul Disertasi'};

async function tampilDaftar() {
  lihat('vDaftar');
  el('dfIsi').innerHTML = '<div class="kartu tengah"><div class="spin"></div>Memuat formulir…</div>';
  var r = REG.sandi ? await WEB.api('sandi_daftar_opsi', {}) : await ambil('registrasi_opsi');   // WEB: pendaftar email + kata sandi belum punya token
  if (r.kode_hasil !== 'OK') { el('dfIsi').innerHTML = galatBox(r); return; }
  REG.opsi = r.data; REG.ulang = false; REG.jenis = ''; REG.inst = ''; REG.pj = ''; REG.pi = ''; REG.foto = ''; REG.ketukan = uuid(); REG.galat = {};
  if (!REG.opsi.siap) { el('dfIsi').innerHTML = '<div class="kartu"><h3>Sistem belum siap</h3><p>Administrator sedang menyiapkan sistem. Silakan coba lagi nanti.</p></div>'; return; }
  pilihJenisDaftar();
}
function rdOpsi(nama, nilai, judul, ket, cek, sub) {
  return '<label class="rd' + (cek ? ' on' : '') + (sub ? ' sub' : '') + '"><input type="radio" name="' + nama + '" value="' + nilai + '"' + (cek ? ' checked' : '') + ' onchange="dfPilihJenis()"><span><b>' + esc(judul) + '</b><span class="m">' + esc(ket) + '</span></span></label>';
}
function pilihJenisDaftar() {
  var j = REG.pj || '', i = REG.pi || '';
  var h = '<div class="kartu"><h3>Daftar ke TEMPS</h3><p class="m">' + esc('Masuk sebagai ' + SAYA.email) + '</p><p>Saya mendaftar sebagai</p>' +
    rdOpsi('rj', 'EMPLOYEE', 'Employee', 'Karyawan', j === 'EMPLOYEE') + rdOpsi('rj', 'STUDENT', 'Student', 'Siswa atau mahasiswa magang/penelitian', j === 'STUDENT') +
    '<div id="dfSub" class="dfsub' + (j === 'STUDENT' ? ' buka' : '') + '"><div class="dfsub-i"><p>Jenis institusi</p>' +
    rdOpsi('ri', 'PERGURUAN_TINGGI', 'Mahasiswa Perguruan Tinggi', 'Magang/PKL atau Penelitian', i === 'PERGURUAN_TINGGI', true) +
    rdOpsi('ri', 'SEKOLAH_MENENGAH', 'Siswa Sekolah Menengah', 'SMA/SMK (PKL)', i === 'SEKOLAH_MENENGAH', true) + '</div></div>' +
    '<button id="dfLanjut" onclick="lanjutDaftar()"' + ((j === 'EMPLOYEE' || (j === 'STUDENT' && i)) ? '' : ' disabled') + '>Lanjutkan pendaftaran</button>' +
    '<div class="kl-baris kl-gabung"><p class="m">Staff atau Executive? Hubungi Administrator.</p><button class="s" onclick="keluar()">Keluar</button></div></div>';
  el('dfIsi').innerHTML = h;
}
function dfPilihJenis() {
  var rj = document.querySelector('input[name=rj]:checked'), ri = document.querySelector('input[name=ri]:checked');
  REG.pj = rj ? rj.value : ''; REG.pi = ri ? ri.value : '';
  el('dfSub').classList.toggle('buka', REG.pj === 'STUDENT');
  document.querySelectorAll('#dfIsi .rd').forEach(function (x) { x.classList.toggle('on', x.querySelector('input').checked); });
  el('dfLanjut').disabled = !(REG.pj === 'EMPLOYEE' || (REG.pj === 'STUDENT' && REG.pi));
}
function lanjutDaftar() {
  if (REG.pj === 'EMPLOYEE') { mulaiDaftar('EMPLOYEE', ''); }
  else if (REG.pj === 'STUDENT' && REG.pi) { mulaiDaftar('STUDENT', REG.pi); }
}
function mulaiDaftar(jenis, inst) { REG.jenis = jenis; REG.inst = inst; REG.galat = {}; gambarFormDaftar({}); window.scrollTo(0, 0); }

var PH_BAWAAN = {nama_lengkap: 'Masukkan nama lengkap', nama_panggilan: 'Masukkan nama panggilan', tempat_lahir: 'Masukkan tempat lahir', telp: '08xxxxxxxxxx', kontak_telp: '08xxxxxxxxxx',
  linkedin: 'nama-anda', instagram: 'username_anda', alamat: 'Masukkan alamat lengkap',
  no_karyawan: 'Masukkan nomor karyawan', nim: 'Masukkan NIM', ipk: '3,50', judul_karya: 'Masukkan judul (opsional)', kontak_nama: 'Masukkan nama lengkap kontak',
  no_rekening: 'Nomor rekening (hanya angka)', nama_pemilik: 'Nama pemilik rekening', agama_lainnya: 'Tulis agama Anda',
  pendidikan_lainnya: 'Masukkan pendidikan terakhir Anda', jabatan_formal_teks: 'Masukkan jabatan formal', kontak_hubungan_lainnya: 'Tulis hubungan (mis. Tetangga)',
  bank_lainnya: 'Tulis nama bank Anda', institusi: 'Masukkan nama institusi', fakultas: 'Masukkan nama fakultas', jurusan: 'Masukkan nama jurusan', nilai: 'Masukkan nilai baru'};
// Placeholder otomatis dari label ("Masukkan nama lengkap"); terjemahan Inggris didaftarkan ke KAMUS dari label yang sudah diterjemahkan.
function kecilKata(t) { return String(t).replace(/[A-Za-z]+/g, function (w) { return (w.length > 1 && w.slice(1) === w.slice(1).toLowerCase()) ? w.toLowerCase() : w; }); }
function phAuto(label, awal, opsional) {
  var l = String(label), id = awal + ' ' + kecilKata(l) + (opsional ? ' (opsional)' : '');
  if (KAMUS[l] && !KAMUS[id]) { KAMUS[id] = (awal === 'Masukkan' ? 'Enter ' : 'Select ') + kecilKata(KAMUS[l]) + (opsional ? ' (optional)' : ''); }
  return id;
}
function dfIn(label, f, v, o) {
  o = o || {}; var g = REG.galat[f];
  var tipe = o.tipe || 'text', teksPh = o.ph || PH_BAWAAN[f] || phAuto(label, 'Masukkan', o.opsional);
  var ph = tipe === 'date' ? '' : ' placeholder="' + esc(teksPh) + '"';
  if (tipe === 'date') {
    var iso = String(v[f] || ''), tampil = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso.slice(8) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4) : iso;
    return '<label>' + esc(label) + (o.opsional ? '' : ' <span>*</span>') + '</label><div class="pf tg"><input class="tgl-i" type="text" inputmode="numeric" autocomplete="off" maxlength="10" placeholder="dd/mm/yyyy" value="' + esc(tampil) + '" oninput="tglInput(this)">' +
      '<button type="button" class="tg-b" aria-label="Pilih tanggal" title="Pilih tanggal" onclick="tglBuka(this)"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg></button>' +
      '</div>' +
      '<input type="hidden" data-f="' + f + '" value="' + esc(iso) + '">' + (g ? '<div class="galat">' + esc(g) + '</div>' : '');
  }
  if (f === 'alamat') { return '<label>' + esc(label) + (o.opsional ? '' : ' <span>*</span>') + '</label><textarea class="ta" data-f="' + f + '" rows="2" maxlength="' + (o.maks || 300) + '" placeholder="' + esc(teksPh) + '" oninput="taAuto(this)" onfocus="taAuto(this)">' + esc(v[f] || '') + '</textarea>' + (g ? '<div class="galat">' + esc(g) + '</div>' : ''); }
  var sos = SOS_AWAL[f], nilai = sos ? sosNorm(f, v[f]) : (v[f] || '');
  var inp = '<input data-f="' + f + '" type="' + tipe + '" maxlength="' + (o.maks || 100) + '"' + ph + ' value="' + esc(nilai) + '"' + (o.daftar ? ' list="dl_' + o.daftar + '"' : '') + (sos ? ' autocapitalize="none" autocomplete="off" spellcheck="false" oninput="sosInput(this)"' : (o.on ? ' oninput="' + o.on + '"' : '')) + '>';
  if (sos) { inp = '<div class="pf pf-s"><span class="pf-a">' + esc(sos) + '</span>' + inp + '</div>'; }
  return '<label>' + esc(label) + (o.opsional ? '' : ' <span>*</span>') + '</label>' + inp +
    (g ? '<div class="galat">' + esc(g) + '</div>' : '');
}
function dfPilih(label, f, opsi, v, o) {
  o = o || {}; var g = REG.galat[f];
  var ph = o.pilih || phAuto(label, 'Pilih'), tampil = '', CBX = '\u0001';
  var h = '<label>' + esc(label) + ' <span>*</span></label>' + CBX + '<select hidden data-f="' + f + '"' + (o.on ? ' onchange="' + o.on + '"' : '') + '><option value="">' + esc(ph) + '</option>';
  opsi.forEach(function (x) { var pk = String(v[f] || '') === x[0]; if (pk) { tampil = x[1]; } h += '<option value="' + esc(x[0]) + '"' + (pk ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; });
  return h.replace(CBX, cbBungkus(ph, tampil)) + '</select>' + (g ? '<div class="galat">' + esc(g) + '</div>' : '');
}
// Pilihan dari daftar + "Lainnya" (isi sendiri). Nilai akhir (teks) digabung oleh gabungPilihan() saat dikirim.
var HUBUNGAN_DEWASA = ['Ayah', 'Ibu', 'Suami', 'Istri', 'Anak', 'Kakak', 'Adik', 'Kakek', 'Nenek', 'Paman', 'Bibi', 'Sepupu', 'Teman'];
var HUBUNGAN_WALI = ['Ayah', 'Ibu', 'Kakak', 'Kakek', 'Nenek', 'Paman', 'Bibi'];
function dfPilihLain(label, f, daftar, v, o) {
  o = o || {}; var g = REG.galat[f], cur = String(v[f] || ''), idx = -1;
  daftar.forEach(function (x, i) { if (x.toLowerCase() === cur.toLowerCase()) { idx = i; } });
  var pilih = cur ? (idx >= 0 ? daftar[idx] : 'Lainnya') : '', lain = (cur && idx < 0) ? cur : '';
  var h = '<label>' + esc(label) + (o.opsional ? '' : ' <span>*</span>') + '</label>' + cbBungkus(o.pilih || phAuto(label, 'Pilih'), pilih) + '<select hidden data-f="' + f + '_pilih" onchange="dfTampilLain(\'' + f + '\')"><option value="">' + esc(o.pilih || phAuto(label, 'Pilih')) + '</option>';
  daftar.forEach(function (x) { h += '<option value="' + esc(x) + '"' + (pilih === x ? ' selected' : '') + '>' + esc(x) + '</option>'; });
  h += '<option value="Lainnya"' + (pilih === 'Lainnya' ? ' selected' : '') + '>Lainnya</option></select>' +
    '<div id="dfL_' + f + '"' + (pilih === 'Lainnya' ? '' : ' hidden') + '><input data-f="' + f + '_lainnya" type="text" maxlength="' + (o.maks || 100) + '" placeholder="' + esc(PH_BAWAAN[f + '_lainnya'] || 'Tulis sendiri') + '" value="' + esc(lain) + '"></div>' +
    (g ? '<div class="galat">' + esc(g) + '</div>' : '');
  return h;
}
function dfTampilLain(f) {
  var sel = document.querySelector('[data-f="' + f + '_pilih"]'), box = el('dfL_' + f);
  if (sel && box) { box.hidden = sel.value !== 'Lainnya'; }
}
function gabungPilihan(d) {
  ['kontak_hubungan', 'bank'].forEach(function (f) {
    if (d[f + '_pilih'] === undefined) { return; }
    d[f] = d[f + '_pilih'] === 'Lainnya' ? String(d[f + '_lainnya'] || '').trim() : d[f + '_pilih'];
    delete d[f + '_pilih']; delete d[f + '_lainnya'];
  });
  return d;
}


function taAuto(t) { /* tinggi kolom teks tetap (isi digulir); dipertahankan agar pemanggil lama tidak galat */ }
