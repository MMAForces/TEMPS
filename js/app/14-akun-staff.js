/* TEMPS-Web | js/app/14-akun-staff.js | dipecah dari Index.html v860 (baris 8043-8852) | Web 861 | 7 Des 2026 */
/* ---------- Akun Staff-type, profil masuk pertama, foto profil (T1.5b) ---------- */
var AKS = {opsi: null, ketukan: ''};
var JENIS_STAFF = {STAFF: 'Staff', GROUP_HEAD: 'Group Department Head', DEPT_HEAD: 'Department Head'};

// Foto: dikecilkan di peramban (sisi terpanjang 480 px, JPEG ±200 KB) sebelum dikirim
function kecilkanFoto(f, sukses, gagal) { potongFoto(f, {}, sukses, gagal); }
// T1.59: pratinjau + pemotong 1:1 (geser untuk menempatkan, geser pengatur/gulir untuk memperbesar); hasil 480x480 JPEG
function potongFoto(f, opsi, sukses, gagal) {
  if (!f) return;
  if (!/^image\/(jpeg|png)$/.test(f.type)) { gagal('Foto harus JPEG atau PNG'); return; }
  if (f.size > 10 * 1024 * 1024) { gagal('Ukuran foto maksimal 10 MB'); return; }
  var KELUAR = (opsi && opsi.keluar) || 480, rd = new FileReader();
  rd.onload = function () {
    var im = new Image();
    im.onload = function () { buka(im); };
    im.onerror = function () { gagal('Berkas bukan gambar yang sah'); };
    im.src = rd.result;
  };
  rd.readAsDataURL(f);
  function bersih() { Array.prototype.forEach.call(document.querySelectorAll('input[type=file]'), function (i) { try { i.value = ''; } catch (e) {} }); }
  function buka(im) {
    dlg('<div class="cr"><h3>Atur foto profil</h3><p class="m" style="margin:0">Geser foto untuk memilih bagian yang tampil. Gunakan pengatur untuk memperbesar.</p>' +
      '<div class="cr-st" id="crSt"><img id="crImg" alt="" draggable="false"></div>' +
      '<div class="cr-zm"><span>−</span><input type="range" id="crZm" min="1" max="4" step="0.01" value="1" aria-label="Perbesar"><span>+</span></div>' +
      '<div class="cr-pv"><span class="m">Pratinjau</span><canvas id="crP1" width="96" height="96"></canvas><canvas id="crP2" width="44" height="44"></canvas></div>' +
      '<div class="galat" id="crGalat" role="alert"></div>' +
      '<div class="cr-aksi"><button id="crOk">Terapkan foto</button><button class="s" id="crBatal">Batal</button></div></div>');
    var st = el('crSt'), img = el('crImg'), S = st.clientWidth, w = im.naturalWidth, h = im.naturalHeight, min = S / Math.min(w, h), z = 1, x = (S - w * min) / 2, y = (S - h * min) / 2, sk = function () { return min * z; };
    img.src = im.src; img.style.width = w + 'px'; img.style.height = h + 'px';
    function gbr(c, p) { c.getContext('2d').clearRect(0, 0, p, p); c.getContext('2d').drawImage(im, -x / sk(), -y / sk(), S / sk(), S / sk(), 0, 0, p, p); }
    function tata() {
      var W = w * sk(), H = h * sk(); x = Math.min(0, Math.max(S - W, x)); y = Math.min(0, Math.max(S - H, y));
      img.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + sk() + ')'; gbr(el('crP1'), 96); gbr(el('crP2'), 44);
    }
    function zoom(nz) { var s0 = sk(); z = Math.min(4, Math.max(1, nz)); var s1 = sk(), c = S / 2; x = c - (c - x) * s1 / s0; y = c - (c - y) * s1 / s0; el('crZm').value = z; tata(); }
    tata();
    el('crZm').oninput = function () { zoom(parseFloat(this.value)); };
    st.addEventListener('wheel', function (e) { e.preventDefault(); zoom(z * Math.exp(-e.deltaY * 0.0015)); }, {passive: false});
    var dr = null;
    st.addEventListener('pointerdown', function (e) { dr = {px: e.clientX, py: e.clientY, x: x, y: y}; try { st.setPointerCapture(e.pointerId); } catch (er) {} st.classList.add('geser'); });
    st.addEventListener('pointermove', function (e) { if (!dr) return; x = dr.x + (e.clientX - dr.px); y = dr.y + (e.clientY - dr.py); tata(); });
    function lepas() { dr = null; st.classList.remove('geser'); }
    st.addEventListener('pointerup', lepas); st.addEventListener('pointercancel', lepas);
    el('crBatal').onclick = function () { tutupDlg(); bersih(); };
    el('crOk').onclick = function () {
      var c = document.createElement('canvas'); c.width = KELUAR; c.height = KELUAR;
      c.getContext('2d').drawImage(im, -x / sk(), -y / sk(), S / sk(), S / sk(), 0, 0, KELUAR, KELUAR);
      var q = 0.85, u = c.toDataURL('image/jpeg', q);
      while (u.length > 270000 && q > 0.4) { q -= 0.1; u = c.toDataURL('image/jpeg', q); }
      tutupDlg(); bersih(); sukses(u);
    };
  }
}

async function kartuFoto() {   // Index 530: status foto dilayani dari cache (disinkron senyap di latar); tidak lagi memeriksa server tiap Beranda dibuka
  var r = await ambil('foto_status', {}, {cache: true});
  if (r.kode_hasil !== 'OK' || HAL !== 'beranda' || !el('isi') || !el('isi').firstElementChild) return;
  if (r.data.ada) { var k0 = el('kartuFoto'); if (k0 && el('fotoIn')) { k0.remove(); } return; }   // foto sudah ada (mis. diunggah dari perangkat lain): kartu hilang setelah sinkron
  if (el('kartuFoto')) return;
  (el('isi').querySelector('.sapa-m') || el('isi').firstElementChild).insertAdjacentHTML('afterend',
    '<div class="kartu" id="kartuFoto"><div class="baris kf-b" style="border:0;padding:0;cursor:default"><div class="tile t-yellow">' + ikon('profil') + '</div><div class="grow"><h3 style="margin:0">Lengkapi foto profil</h3>' +
    '<p class="m" style="margin:2px 0 0">Foto profil belum ada. Foto dipakai di profil dan tampilan tim.</p></div>' +
    '<div class="kf-a"><input type="file" id="fotoIn" aria-label="Pilih foto" accept="image/jpeg,image/png" onchange="fotoPilih(this)"></div></div><div class="galat" id="fotoGalat" role="alert"></div></div>');
}
function fotoPilih(inp) {
  var g = el('fotoGalat'); g.textContent = '';
  kecilkanFoto(inp.files && inp.files[0], async function (u) {
    var r = await tulisAman('foto_saya', {foto: u});
    if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { fotoSayaSegar(u); var k = el('kartuFoto'); if (k) k.innerHTML = '<p class="hijau">Foto profil tersimpan.</p>'; setTimeout(function () { var k2 = el('kartuFoto'); if (k2) k2.remove(); }, 2500); return; }
    g.textContent = pesanHasil(r).teks;
  }, function (m) { g.textContent = tt(m); });
}

/* Pelengkapan profil saat masuk pertama (M02-BR-15) */
async function tampilLengkapiProfil() {
  lihat('vDaftar');
  el('dfIsi').innerHTML = '<div class="kartu tengah"><div class="spin"></div>Memuat formulir…</div>';
  var r = await ambil('profil_opsi');
  if (r.kode_hasil !== 'OK') { el('dfIsi').innerHTML = galatBox(r); return; }
  REG.opsi = {provinsi: r.data.provinsi, kabkota: r.data.kabkota, agama: r.data.agama, saran: {institusi: [], fakultas: [], jurusan: [], bank: []}};
  REG.tipeProfil = r.data.tipe; REG.ketukan = uuid(); REG.galat = {};
  if (r.data.tipe === 'EMPLOYEE') { REG.opsi.saran = r.data.saran || REG.opsi.saran; REG.kurang = r.data.kurang || []; gambarProfilEmployee(r.data.nilai); return; }
  if (r.data.tipe === 'STUDENT') { REG.opsi.saran = r.data.saran || REG.opsi.saran; REG.opsi.teks_wali = r.data.teks_wali; REG.kurang = r.data.kurang || []; REG.namaLengkap = (r.data.nilai || {}).nama_lengkap || ''; REG.jabNama = r.data.jabatan_nama || ''; REG.jenisKunci = r.data.jenis_institusi || ''; gambarProfilStudent(r.data.nilai); return; }
  gambarProfilStaff(r.data.nilai);
}
/* Employee hasil perpindahan dari Student: hanya data yang belum ada yang diminta (M03-BR-38) */
function gambarProfilEmployee(v) {
  var kr = REG.kurang || [], ada = function (f) { return kr.indexOf(f) >= 0; };
  var h = '<div class="kartu"><div class="dfHead"><h3>Lengkapi data Employee Anda</h3><div class="pita">' + esc('Masuk sebagai ' + SAYA.email) + '</div>' +
    '<p class="m nb">Anda kini berstatus Employee. Data Anda sebelumnya sudah terisi; periksa dan perbarui data berikut bila perlu, lalu simpan sebelum menggunakan TEMPS. Kolom bertanda * wajib diisi.</p></div>';
  if (ada('no_karyawan') || ada('tanggal_masuk')) {
    h += '<h4>Kepegawaian</h4>' + (ada('no_karyawan') ? dfIn('No. Karyawan', 'no_karyawan', v, {maks: 30}) : '') + (ada('tanggal_masuk') ? dfIn('Tanggal Masuk Kerja', 'tanggal_masuk', v, {tipe: 'date'}) : '');
  }
  if (ada('pendidikan')) {
    h += '<h4>Pendidikan</h4>' + dfPilih('Pendidikan Terakhir', 'pendidikan', PENDIDIKAN_OPSI, v, {on: 'dfGantiPendidikan()'}) + '<div id="dfPend">' + dfBagianPendidikan(v.pendidikan || '', v) + '</div>';
  }
  if (ada('kontak_darurat')) {
    h += '<h4>Kontak Darurat</h4>' + dfIn('Nama', 'kontak_nama', v) + dfIn('Telepon', 'kontak_telp', v, {tipe: 'tel', maks: 20}) + dfPilihLain('Hubungan', 'kontak_hubungan', HUBUNGAN_DEWASA, v, {opsional: true, maks: 50});
  }
  h += '<div class="galat" id="dfGalatUmum" role="alert"></div><button id="dfKirim" onclick="kirimProfilEmployee()">Simpan dan lanjut</button> <button class="s" onclick="keluar()">Keluar</button></div>';
  el('dfIsi').innerHTML = h;
}
/* Student hasil perpindahan dari Employee (CH-078): hanya kelompok yang belum ada yang diminta */
function gambarProfilStudent(v) {
  var kr = REG.kurang || [], ada = function (f) { return kr.indexOf(f) >= 0; }, kunci = REG.jenisKunci || '', tipe = kunci || v.institusi_tipe || '', sm = tipe === 'SEKOLAH_MENENGAH';
  var h = '<div class="kartu"><div class="dfHead"><h3>Lengkapi data Student Anda</h3><div class="pita">' + esc('Masuk sebagai ' + SAYA.email) + '</div>' +
    '<p class="m nb">Anda kini berstatus Student. Data pribadi Anda sudah terisi; periksa dan perbarui data berikut bila perlu, lalu simpan sebelum menggunakan TEMPS. Kolom bertanda * wajib diisi.</p></div>';
  if (ada('institusi')) {
    // CH-080: jenis institusi mengikuti Jabatan Formal Student yang ditetapkan Administrator (terkunci); tanpa jenis pada jabatan, pengguna memilih sendiri
    h += '<h4>Institusi</h4>' + (kunci
      ? '<label for="dfJabKunci">Jabatan Formal Student</label><input id="dfJabKunci" type="text" value="' + esc(REG.jabNama || '') + '" disabled>' +
        '<p class="m"><span>Jenis institusi mengikuti jabatan ini:</span> <b>' + esc(tt(kunci === 'SEKOLAH_MENENGAH' ? 'Sekolah Menengah' : 'Perguruan Tinggi')) + '</b>. <span>Bila tidak sesuai, hubungi Administrator.</span></p>'
      : dfPilih('Jenis Institusi', 'institusi_tipe', [['SEKOLAH_MENENGAH', 'Sekolah Menengah'], ['PERGURUAN_TINGGI', 'Perguruan Tinggi']], v, {on: 'dfGantiInstitusi()'})) +
      '<div id="dfInst">' + dfBagianInstitusi(tipe, v) + '</div>';
  }
  if (ada('periode')) { h += '<h4>Periode</h4>' + dfPeriode(v, sm); }
  if (ada('kontak_darurat')) {
    h += '<h4>' + (sm ? 'Wali' : 'Kontak Darurat') + '</h4>' + dfIn('Nama', 'kontak_nama', v) + dfIn('Telepon', 'kontak_telp', v, {tipe: 'tel', maks: 20}) +
      dfPilihLain('Hubungan', 'kontak_hubungan', sm ? HUBUNGAN_WALI : HUBUNGAN_DEWASA, v, {maks: 50});
  }
  h += '<div class="galat" id="dfGalatUmum" role="alert"></div><button id="dfKirim" onclick="kirimProfilStudent()">Simpan dan lanjut</button> <button class="s" onclick="keluar()">Keluar</button></div>';
  el('dfIsi').innerHTML = h;
  dfSinkronPemilik();
}
function dfBagianInstitusi(tipe, v) {
  var op = REG.opsi;
  if (tipe === 'SEKOLAH_MENENGAH') {
    var w = op.teks_wali ? op.teks_wali.isi : '';
    return dfIn('Nama Sekolah', 'institusi', v, {maks: 150, daftar: 'inst'}) + dfDaftarSaran('inst', srn(op, 'institusi', true)) + dfIn('Jurusan', 'jurusan', v, {opsional: true, daftar: 'jur'}) + dfDaftarSaran('jur', srn(op, 'jurusan', true)) +
      '<p class="m">Jenis keterlibatan: Magang/PKL (Internship).</p>' +
      '<label class="cek"><input type="checkbox" data-f="consent_wali"' + (v.consent_wali ? ' checked' : '') + '> <span>' + esc(w) + '</span></label>' + dfGalat('consent_wali');
  }
  if (tipe === 'PERGURUAN_TINGGI') {
    return dfIn('Nama Perguruan Tinggi', 'institusi', v, {maks: 150, daftar: 'inst'}) + dfDaftarSaran('inst', srn(op, 'institusi', false)) + dfIn('Fakultas', 'fakultas', v, {daftar: 'fak'}) + dfDaftarSaran('fak', srn(op, 'fakultas', false)) +
      dfIn('Jurusan', 'jurusan', v, {daftar: 'jur'}) + dfDaftarSaran('jur', srn(op, 'jurusan', false)) + dfIn('NIM', 'nim', v, {maks: 30}) + dfPilih('Jenjang', 'jenjang', JENJANG_OPSI, v) +
      dfPilih('Jenis Keterlibatan', 'jenis_keterlibatan', [['INTERNSHIP', 'Magang/PKL (Internship)'], ['RESEARCH', 'Penelitian (Research)'], ['INTERNSHIP_RESEARCH', 'Magang/PKL dan Penelitian (Internship dan Research)']], v) +
      '<h4>Rekening Bank</h4>' + dfPilihLain('Nama Bank', 'bank', op.saran.bank, v, {maks: 100, pilih: 'Pilih nama bank'}) + dfIn('Nomor Rekening', 'no_rekening', v, {tipe: 'text', maks: 25}) + dfPemilik(v, v.nama_lengkap || REG.namaLengkap || '');
  }
  return '<p class="m">Pilih jenis institusi terlebih dahulu.</p>';
}
function dfGantiInstitusi() { var d = ambilIsianDaftar(); gambarProfilStudent(d); }
async function kirimProfilStudent() {
  var d = ambilIsianDaftar(), b = el('dfKirim');
  d.kode_ketukan = REG.ketukan; b.disabled = true; el('dfGalatUmum').textContent = '';
  var r = await tulisAman('profil_student_simpan', d);
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { SAYA.perlu_profil = []; masuk(); return; }
  REG.galat = (r.data && r.data.galat) || {};
  gambarProfilStudent(d);
  el('dfGalatUmum').textContent = pesanHasil(r).teks;
  var p = document.querySelector('#dfIsi .galat'); if (p && p.scrollIntoView) p.scrollIntoView({block: 'center'});
}
async function kirimProfilEmployee() {
  var d = ambilIsianDaftar(), b = el('dfKirim');
  d.kode_ketukan = REG.ketukan; b.disabled = true; el('dfGalatUmum').textContent = '';
  var r = await tulisAman('profil_employee_simpan', d);
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { SAYA.perlu_profil = []; masuk(); return; }
  REG.galat = (r.data && r.data.galat) || {};
  gambarProfilEmployee(d);
  el('dfGalatUmum').textContent = pesanHasil(r).teks;
  var p = document.querySelector('#dfIsi .galat'); if (p && p.scrollIntoView) p.scrollIntoView({block: 'center'});
}
function gambarProfilStaff(v) {
  var staf = REG.tipeProfil === 'STAFF', op = REG.opsi;
  var h = '<div class="kartu"><div class="dfHead"><h3>Lengkapi profil Anda</h3><div class="pita">' + esc('Masuk sebagai ' + SAYA.email) + '</div><p class="m nb">Lengkapi data berikut sebelum menggunakan TEMPS. Kolom bertanda * wajib diisi.</p></div>' +
    '<h4>Identitas</h4>' + dfIn('Nama Lengkap', 'nama_lengkap', v) + dfIn('Nama Panggilan', 'nama_panggilan', v, {opsional: true, maks: 30, ph: phAuto('Nama Panggilan', 'Masukkan', true)}) +
    dfPilih('Jenis Kelamin', 'jenis_kelamin', [['Laki-laki', 'Laki-laki'], ['Perempuan', 'Perempuan']], v);
  if (staf) {
    h += dfPilih('Agama', 'agama', op.agama.map(function (a) { return [a, a]; }), v, {on: 'dfTampilAgama()'}) +
      '<div id="dfAgamaL"' + (v.agama === 'Lainnya' ? '' : ' hidden') + '>' + dfIn('Agama (isi sendiri)', 'agama_lainnya', v, {maks: 50}) + '</div>' +
      dfIn('Tempat Lahir', 'tempat_lahir', v) + dfTglLahir('Tanggal Lahir', 'tanggal_lahir', v) +
      '<h4>Kontak</h4>' + dfIn('No. Telp/WhatsApp', 'telp', v, {tipe: 'tel', maks: 20, ph: '08xxxxxxxxxx'}) + dfIn('LinkedIn', 'linkedin', v, {opsional: true, maks: 200}) + dfIn('Instagram', 'instagram', v, {opsional: true, maks: 200}) +
      '<h4>Alamat</h4>' + dfIn('Alamat', 'alamat', v, {maks: 300}) +
      dfPilih('Provinsi', 'provinsi_id', op.provinsi.map(function (p) { return [p.id, p.nama]; }), v, {on: 'dfGantiProvinsi()'}) + '<div id="dfKab">' + dfKabkota(v.provinsi_id, v.kabkota_id) + '</div>' +
      '<h4>Kepegawaian</h4>' + dfIn('Nomor Induk Karyawan', 'no_karyawan', v, {maks: 30}) + dfIn('Jabatan Formal', 'jabatan_formal_teks', v, {maks: 100});
  } else {
    h += dfTglLahir('Tanggal Lahir', 'tanggal_lahir', v);
  }
  h += '<div class="galat" id="dfGalatUmum" role="alert"></div><button id="dfKirim" onclick="kirimProfilStaff()">Simpan dan lanjut</button> <button class="s" onclick="keluar()">Keluar</button></div>';
  el('dfIsi').innerHTML = h;
}
async function kirimProfilStaff() {
  var d = ambilIsianDaftar(), b = el('dfKirim');
  d.kode_ketukan = REG.ketukan; b.disabled = true; el('dfGalatUmum').textContent = '';
  var r = await tulisAman('profil_staff_simpan', d);
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { SAYA.perlu_profil = []; SAYA.nama = d.nama_lengkap; masuk(); return; }
  REG.galat = (r.data && r.data.galat) || {};
  gambarProfilStaff(d);
  el('dfGalatUmum').textContent = pesanHasil(r).teks;
  var p = document.querySelector('#dfIsi .galat'); if (p && p.scrollIntoView) p.scrollIntoView({block: 'center'});
}

/* Administrator: akun Staff-type */
var AKSD = [];
function aksBatalTanya(i) {
  var x = AKSD[i], b = el('aksb-' + i); if (!x || !b) { return; }
  b.innerHTML = '<div class="pita" style="margin:0 0 8px">Batalkan akun <b>' + esc(x.email) + '</b>? Akun yang belum selesai melengkapi profil akan dihapus dari daftar dan email ini dapat dipakai lagi. Tindakan tercatat di Audit.</div>' +
    '<button class="k" onclick="aksBatalYa(' + i + ', this)">Ya, batalkan akun</button> <button class="s k" onclick="aksBatalTidak(' + i + ')">Tidak</button><div class="galat" id="aksbG-' + i + '" role="alert"></div>';
}
function aksBatalTidak(i) { var b = el('aksb-' + i); if (b) { b.innerHTML = '<button class="s k" onclick="aksBatalTanya(' + i + ')">Batalkan akun</button>'; } }
async function aksBatalYa(i, tb) {
  var x = AKSD[i]; if (!x) { return; }
  tb.disabled = true;
  var r = await tulisAman('akun_staff_batal', {person_id: x.person_id});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tampilAkunStaff(); return; }
  tb.disabled = false; var g = el('aksbG-' + i); if (g) { g.textContent = pesanHasil(r).teks; }
}
async function tampilAkunStaff() {
  muat('Memuat akun…');
  var r = await ambil('akun_staff_daftar');
  if (r.kode_hasil !== 'OK') { el('isi').innerHTML = galatBox(r); return; }
  var h = kepala('Akun Staff dan Head') + '<div class="kartu"><button class="s k" onclick="buka(HAL)">‹ Kembali</button> <button onclick="formAkunStaff()">Buat akun</button>';
  if (!r.data.daftar.length) { h += '<p>Belum ada akun.</p>'; }
  r.data.daftar.forEach(function (x) {
    var ix = r.data.daftar.indexOf(x);
    h += '<div class="baris" style="cursor:default"><div class="grow"><b>' + esc(x.nama || x.email) + '</b>' + (x.nama ? '<div class="m">' + esc(x.email) + '</div>' : '') +
      '<div class="m">' + esc(JENIS_STAFF[x.jenis] || x.jenis) + '</div>' + (x.unit ? '<div class="m">' + esc(x.unit) + '</div>' : '') +
      '<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:6px">' + (x.belum_login ? '<span class="pill p-wait" style="position:static">Belum pernah login</span>' : '') + (x.profil_kurang ? '<span class="pill p-off" style="position:static">Profil belum lengkap</span>' : '') +
      (x.status !== 'ACTIVE' ? '<span class="pill p-off" style="position:static">' + esc(x.status) + '</span>' : '') + '</div>' +
      (x.bisa_batal ? '<div id="aksb-' + ix + '" style="margin-top:8px"><button class="s k" onclick="aksBatalTanya(' + ix + ')">Batalkan akun</button></div>' : '') + '</div></div>';
  });
  AKSD = r.data.daftar;
  el('isi').innerHTML = h + '</div>';
}
async function formAkunStaff() {
  var r = await ambil('akun_staff_opsi');
  if (r.kode_hasil !== 'OK') { dlg(galatBox(r) + '<button class="s" onclick="tutupDlg()">Tutup</button>'); return; }
  if (!r.data.siap) { dlg('<h3>Belum siap</h3><p>Buat Group Department terlebih dahulu di Konfigurasi.</p><button onclick="tutupDlg()">OK</button>'); return; }
  AKS.opsi = r.data; AKS.ketukan = uuid();
  dlg('<h3>Buat akun Staff atau Head</h3><p class="m">Akun langsung Active. Pemilik email menerima pemberitahuan dan melengkapi profilnya saat masuk pertama.</p>' +
    '<label for="akEmail">Email Google <span>*</span></label><input id="akEmail" type="email" maxlength="100" autocomplete="off" placeholder="nama@gmail.com">' +
    '<label for="akJenis">Jenis akun <span>*</span></label><select id="akJenis" onchange="akUbahJenis()"><option value="STAFF">Staff</option><option value="DEPT_HEAD">Department Head</option><option value="GROUP_HEAD">Group Department Head</option></select>' +
    '<div id="akUnitBox"></div><div class="galat" id="akGalat" role="alert"></div>' +
    '<button id="akKirim" onclick="akSimpan()">Buat akun</button> <button class="s" onclick="tutupDlg()">Batal</button>');
  akUbahJenis();
}
function akUbahJenis() {
  var j = el('akJenis').value, o = AKS.opsi;
  if (j === 'GROUP_HEAD') {
    el('akUnitBox').innerHTML = '<p class="m">' + esc(o.group.nama) + (o.group.head_terisi ? '' : '') + '</p>' + (o.group.head_terisi ? '<div class="galat">Posisi Group Department Head sudah terisi. Jadikan pemegang lama Inactive terlebih dahulu.</div>' : '');
    return;
  }
  el('akUnitBox').innerHTML = '<label for="akUnit">Department <span>*</span></label><select id="akUnit"><option value="">Pilih…</option>' +
    o.departments.map(function (d) { var tutup = j === 'DEPT_HEAD' && d.head_terisi; return '<option value="' + esc(d.id) + '"' + (tutup ? ' disabled' : '') + '>' + esc(d.nama + (tutup ? ' (posisi Head terisi)' : '')) + '</option>'; }).join('') + '</select>';
}
async function akSimpan() {
  var g = el('akGalat'), b = el('akKirim'); g.textContent = '';
  var email = el('akEmail').value.trim(), j = el('akJenis').value, u = el('akUnit') ? el('akUnit').value : '';
  if (!email) { g.textContent = tt('Email wajib diisi'); return; }
  if (j !== 'GROUP_HEAD' && !u) { g.textContent = tt('Pilih Department'); return; }
  b.disabled = true;
  var r = await tulisAman('akun_staff_buat', {email: email, jenis: j, unit_id: u, kode_ketukan: AKS.ketukan});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') {
    var pesan = r.data && r.data.email_terkirim === false && r.kode_hasil === 'OK' ? 'Akun dibuat, tetapi email pemberitahuan gagal terkirim. Beri tahu orangnya secara langsung.' : 'Akun dibuat dan email pemberitahuan dikirim.';
    dlg('<h3>Akun dibuat</h3><p>' + esc(pesan) + '</p><button onclick="tutupDlg();tampilAkunStaff()">OK</button>');
    return;
  }
  AKS.ketukan = uuid(); b.disabled = false;
  g.textContent = pesanHasil(r).teks;
}

function tampilKosong(judul, teks) {
  el('isi').innerHTML = kepala(judul) + '<div class="kartu kosong"><div class="tile t-mint" style="margin:0 auto 10px">' + ikon(HAL) + '</div><b>Segera hadir</b><p class="m">' + esc(teks) + '</p></div>';
}


/* ===== CH-102: Beranda 3 kolom (Rencana Kerja Harian 40% | Kehadiran 30% | Tugas + Acara Mendatang 30%) + kartu angka berikon ===== */
var BLN_P = {id: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'], en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']};
function bdAngka(a) {
  if (!a) { return ''; }
  var it = [['tim', 'Anggota aktif', a.anggota_aktif, 't-blue'], ['rkh', 'Main activity hari ini', a.main_activity, 't-mint'], ['tugas', 'Sub activity hari ini', a.sub_activity, 't-purple'], ['kehadiran', 'Anggota hadir hari ini', a.hadir, 't-yellow']];
  return '<div class="kartu bd-ang sk-lebar">' + it.map(function (x) { return '<div class="bd-an"><div class="tile ' + x[3] + '">' + ikon(x[0]) + '</div><div style="min-width:0"><b>' + esc(x[2]) + '</b><span>' + esc(tt(x[1])) + '</span></div></div>'; }).join('') + '</div>';
}
function bdSelisih(t) { var a = rkIsoHariIni().split('-'), b = String(t).split('-'); return Math.round((Date.UTC(+b[0], +b[1] - 1, +b[2]) - Date.UTC(+a[0], +a[1] - 1, +a[2])) / 86400000); }
function bdRel(t) { var n = bdSelisih(t), en = BAHASA === 'en'; return n <= 0 ? (en ? 'Today' : 'Hari ini') : (n === 1 ? (en ? 'Tomorrow' : 'Besok') : (en ? 'In ' + n + ' days' : n + ' hari lagi')); }
/* Index 745: Acara Mendatang: ikon per konteks (kado/kue; ikon per hari libur menurut kata kunci nama), warna aksen per kelompok, makin dekat makin pekat, animasi pada hari ini */
var AC_IK = {
  kado: '<rect x="3.5" y="9" width="17" height="11" rx="2"/><path d="M12 9v11M3.5 13.5h17M12 9C10.5 5 7 4.5 7 6.8S10 9 12 9zm0 0c1.5-4 5-4.5 5-2.2S14 9 12 9z"/>',
  kue: '<path d="M4 20h16v-6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2z"/><path d="M4 16.2c2 1.6 3 1.6 4 0 1 1.6 2 1.6 4 0 1 1.6 2 1.6 4 0 .8 1.2 1.6 1.4 4 0M12 12V9.5"/><path d="M12 4.2c1 1 1.2 2 0 2.8-1.2-.8-1-1.8 0-2.8z"/>',
  pohon: '<path d="M12 3L7 10h3l-4 6h12l-4-6h3z"/><path d="M12 16v5"/>',
  kembangapi: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/><circle cx="12" cy="12" r="1.2"/>',
  bulan: '<path d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5z"/><path d="M17 3.5l.7 1.6 1.6.7-1.6.7-.7 1.6-.7-1.6-1.6-.7 1.6-.7z"/>',
  lampion: '<path d="M9 4h6M12 4V2.5"/><rect x="6" y="5" width="12" height="12" rx="6"/><path d="M12 5v12M9 19l-.5 2.5M12 17v4.5M15 19l.5 2.5"/>',
  api: '<path d="M12 21c-4 0-6.5-2.7-6.5-6 0-3 2-4.5 3-7 1 1.5 1.5 2 2 3 .8-1.8 1.5-3.5 1.5-6 3 2 5.5 5.5 5.5 10 0 3.3-2.5 6-5.5 6z"/>',
  ketupat: '<path d="M12 2.5l7 9.5-7 9.5L5 12z"/><path d="M8.5 7.3l7 9.4M15.5 7.3l-7 9.4M5 12h14"/>',
  salib: '<path d="M12 3v18M6.5 9h11"/>',
  telur: '<path d="M12 3c-3.5 0-6 6-6 10a6 6 0 0 0 12 0c0-4-2.5-10-6-10z"/><path d="M6.4 14l2.6-1.6 3 1.6 3-1.6 2.6 1.6"/>',
  kunci: '<path d="M14.5 6.5a4 4 0 0 0-5 5L4 17l3 3 5.5-5.5a4 4 0 0 0 5-5l-2.5 2.5-2.5-.5-.5-2.5z"/>',
  teratai: '<path d="M12 19c-3-1-5-4-5-8 2 .5 4 2 5 4 1-2 3-3.5 5-4 0 4-2 7-5 8z"/><path d="M12 15c-1.5-2-1.5-5 0-8 1.5 3 1.5 6 0 8z"/><path d="M4 19.5h16"/>',
  bintang: '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8z"/>',
  bendera: '<path d="M5 21V4"/><path d="M5 4h12l-2.5 4 2.5 4H5"/>',
  kalender: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>'
};
var AC_KATA = [['imlek', 'lampion'], ['nyepi', 'api'], ['tahun baru islam', 'bulan'], ['natal', 'pohon'], ['idul fitri', 'ketupat'], ['idul adha', 'bulan'], ['isra', 'bulan'], ['mi\'raj', 'bulan'], ['maulid', 'bulan'], ['wafat', 'salib'], ['kenaikan', 'salib'], ['paskah', 'telur'], ['buruh', 'kunci'], ['waisak', 'teratai'], ['pancasila', 'bintang'], ['kemerdekaan', 'bendera'], ['tahun baru', 'kembangapi']];
function acSvg(k, u) { return '<svg viewBox="0 0 24 24" aria-hidden="true" style="width:' + (u || 14) + 'px;height:' + (u || 14) + 'px;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round">' + (AC_IK[k] || AC_IK.kalender) + '</svg>'; }
function acIkLibur(nama) { var n = String(nama || '').toLowerCase(), i; for (i = 0; i < AC_KATA.length; i++) { if (n.indexOf(AC_KATA[i][0]) >= 0) { return AC_KATA[i][1]; } } return 'kalender'; }
function bdTglKotak(t, kls, ik) {
  var p = String(t).split('-'), n = bdSelisih(t), h = n <= 0 ? 'h0' : (n <= 7 ? 'h1' : 'h2'), x = '';
  if (n <= 0) { x = kls === 'ul' ? '<i class="cf" style="--dx:-12px;left:14%;background:#ffd166"></i><i class="cf" style="--dx:8px;left:42%;background:#06d6a0;animation-delay:.5s"></i><i class="cf" style="--dx:14px;left:70%;background:#4cc9f0;animation-delay:1s"></i><i class="cf" style="--dx:-6px;left:56%;background:#ef476f;animation-delay:1.5s"></i>' : '<i class="kl2" style="left:12%;top:18%"></i><i class="kl2" style="left:72%;top:62%;animation-delay:.9s"></i>'; }
  return '<div class="ac-d ' + h + '">' + x + '<b>' + Number(p[2]) + '</b><span>' + esc((BLN_P[BAHASA === 'en' ? 'en' : 'id'])[Number(p[1]) - 1] || '') + '</span><em class="ac-ib">' + acSvg(ik, 12) + '</em></div>';
}
function acKelas(t, kls) { var n = bdSelisih(t); return 'ac-r ' + kls + ' ' + (n <= 0 ? 'h0' : (n <= 7 ? 'h1' : 'h2')); }
function bdUltahBaris(g) {
  return '<div class="' + acKelas(g.t, 'ul') + '">' + bdTglKotak(g.t, 'ul', bdSelisih(g.t) <= 0 ? 'kue' : 'kado') + '<div class="ac-n">' + g.o.map(function (x) { return '<div class="ac-o">' + fotoAvt(awalNama(x.nama), x) + '<span>' + esc(x.nama) + '</span>' + kuTombol(x, g.t) + '</div>'; }).join('') + '</div><span class="ac-k">' + esc(bdRel(g.t)) + '</span></div>';
}
function bdLiburBaris(x) {
  return '<div class="' + acKelas(x.tanggal, 'lb') + '">' + bdTglKotak(x.tanggal, 'lb', acIkLibur(x.nama)) + '<div class="ac-n">' + esc(klNama(x.nama, x.tanggal)) + klTombol(x) + '</div><span class="ac-k">' + esc(bdRel(x.tanggal)) + '</span></div>';
}
function bdAcara(ac) {
  ac = ac || {}; var ul = ac.ultah || [], lb = ac.daftar || [], grup = [], pg = {};
  KL_LIBUR = lb;
  ul.forEach(function (x) { if (!pg[x.tanggal]) { pg[x.tanggal] = {t: x.tanggal, o: []}; grup.push(pg[x.tanggal]); } pg[x.tanggal].o.push(x); });
  var BATAS = 4, tampil = grup.slice(0, BATAS), sisa = grup.slice(BATAS);
  var h = '<div class="kartu" id="acKartu"><div class="bd-h lk1"><div class="tile t-yellow">' + ikon('nilai') + '</div><h3>' + esc(tt('Acara Mendatang')) + '</h3></div>';
  h += '<div class="ac-s ul"><span class="ac-sh">' + acSvg('kado', 15) + esc(tt('Ulang tahun')) + '</span><span>' + ul.length + '</span></div>';
  h += grup.length ? tampil.map(bdUltahBaris).join('') + (sisa.length ? '<details class="ac-more"><summary>' + esc(tt('Lihat semua')) + ' (' + sisa.length + ' ' + esc(tt('tanggal lagi')) + ')</summary>' + sisa.map(bdUltahBaris).join('') + '</details>' : '') : '<p class="bd-t">' + esc(tt('Belum ada ulang tahun mendatang.')) + '</p>';
  h += '<hr class="ac-dv"><div class="ac-s lb"><span class="ac-sh">' + acSvg('bendera', 15) + esc(tt('Hari libur')) + '</span><span>' + lb.length + '</span></div>';
  h += lb.length ? lb.map(bdLiburBaris).join('') : '<p class="bd-t">' + esc(tt('Belum ada hari libur mendatang.')) + '</p>';
  return h + '</div>';
}
function bdKartuInfo(c, ikKode) {
  var ik = KARTU_IK[ikKode || c.kode] || ['t-mint', 'beranda'];
  return '<div class="kartu"><div class="bd-h lk1"><div class="tile ' + ik[0] + '">' + ikon(ik[1]) + '</div><h3>' + esc(c.judul) + '</h3></div><p class="bd-t">' + esc(c.teks) + '</p></div>';
}
function glKartu(u) {   // card yang digulirkan untuk satu unit kolom: unit itu sendiri, atau card tertinggi di dalam pembungkusnya
  if (u.classList.contains('kartu')) { return u; }
  var best = null, h = 0;
  Array.prototype.forEach.call(u.querySelectorAll('.kartu'), function (k) { if (!(k.parentElement && k.parentElement.closest('.kartu')) && k.offsetHeight > h) { best = k; h = k.offsetHeight; } });
  return best;
}
function glBadan(k) { var c = k.children, i; for (i = 0; i < c.length; i++) { if (c[i].classList.contains('gl-b')) { return c[i]; } } return null; }
function glBungkus(k) {   // pisahkan header (anak pertama bergaris .lk1/.rk-hd) dari isi; isi masuk ke .gl-b yang bergulir
  if (glBadan(k)) { return true; }
  var h = k.firstElementChild; if (!h || !(h.classList.contains('lk1') || h.classList.contains('rk-hd'))) { return false; }
  var b = document.createElement('div'); b.className = 'gl-b';
  while (h.nextSibling) { b.appendChild(h.nextSibling); }
  k.appendChild(b); return true;
}
function glLepas(k) { var b = glBadan(k); if (!b) { return; } while (b.firstChild) { k.insertBefore(b.firstChild, b); } k.removeChild(b); }
function glSbw() {   // Index 608: lebar scrollbar tipis sebenarnya di perangkat ini (0 bila overlay); dipakai agar lebar isi kartu sama sebelum dan sesudah dibungkus .gl-b
  if (window._sbw !== undefined) { return; }
  var t = document.createElement('div'); t.style.cssText = 'position:absolute;visibility:hidden;width:60px;height:60px;overflow-y:auto;scrollbar-gutter:stable;scrollbar-width:thin'; document.body.appendChild(t);   // gaya sama dengan .gl-b
  window._sbw = Math.max(0, t.offsetWidth - t.clientWidth); document.body.removeChild(t); document.documentElement.style.setProperty('--sbw', window._sbw + 'px');
}
function glHitung() {   // v265: di layar lebar, card yang melebihi sisa tinggi kolom diberi tinggi tetap; header diam, isi bergulir sendiri
  glSbw();
  var lebar = window.innerWidth >= 1280;
  document.querySelectorAll('.bd-w .bd-c').forEach(function (col) {
    var us = Array.prototype.filter.call(col.children, function (u) { return u.offsetHeight > 0; });
    var tg = us.map(glKartu);
    var hs = us.map(function (u, i) { var k = tg[i], b = k && glBadan(k); return u.offsetHeight + (b ? (b.scrollHeight - b.clientHeight) : 0); });   // tinggi alami
    var pakai = new Array(us.length);
    if (lebar && us.length && !col.closest('.bd-wm')) {   // Index 680: Beranda WM tanpa tinggi tetap/gulir dalam kartu; halaman yang bergulir
      var wm = false, sedia = wm ? Math.max(window.innerHeight - 360, 780) : col.clientHeight, gap = 14, total = hs.reduce(function (a, b) { return a + b; }, 0) + (us.length - 1) * gap, D = total - sedia, MIN = wm ? 240 : 160;   // Index 677: WM: kolom tidak dipepetkan ke satu layar
      if (D > 1) {
        var lo = MIN, hi = Math.max.apply(null, hs), L;
        var leb = function (l) { var x = 0; hs.forEach(function (h, i) { if (tg[i] && h > l) { x += h - l; } }); return x; };
        if (leb(lo) <= D) { L = lo; } else { while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (leb(mid) > D) { lo = mid; } else { hi = mid; } } L = hi; }
        hs.forEach(function (h, i) { if (tg[i] && h > L) { pakai[i] = L; } });
      }
    }
    us.forEach(function (u, i) {
      var k = tg[i]; if (!k) { return; }
      if (pakai[i] && glBungkus(k)) { k.classList.add('gl'); k.style.height = (pakai[i] - (u.offsetHeight - k.offsetHeight)) + 'px'; }
      else if (k.classList.contains('gl') || glBadan(k)) { k.classList.remove('gl'); k.style.height = ''; glLepas(k); }
    });
    col.querySelectorAll('.kartu.gl').forEach(function (k) { var b = glBadan(k); if (b) { glUjung(k); if (!b._gl) { b._gl = 1; b.addEventListener('scroll', function () { glUjung(k); }, {passive: true}); } } });
  });
}
function glUjung(c) { var b = glBadan(c); if (b) { c.classList.toggle('gl-u', b.scrollTop + b.clientHeight >= b.scrollHeight - 4); } }
function angHitung() {
  var tw = document.querySelector('.tb-wrap[data-tb="perf"]'); if (tw) { document.documentElement.style.setProperty('--tbh', tw.offsetHeight + 'px'); }   // tinggi kartu angka (lengket di desktop) dan tinggi header tiap card = offset header/sub header yang menempel di bawahnya
  var w = document.querySelector('.bd-w'), a = w && w.querySelector('.bd-ang');
  if (w) { w.style.setProperty('--angh', (a && window.innerWidth >= 900 ? a.offsetHeight : 0) + 'px'); }
  var lebar = window.innerWidth >= 900;
  document.querySelectorAll('.bd-c').forEach(function (col) {   // card pendek (mis. Tugas Tim) ikut menempel utuh; card di bawahnya menempel setelahnya
    var off = 0, cs = Array.prototype.filter.call(col.children, function (c) { return c.classList && c.classList.contains('kartu'); });
    cs.forEach(function (c, i) {
      c.style.setProperty('--pino', (lebar ? off : 0) + 'px');
      var pin = false;   // v194: card pendek tidak lagi ditempel utuh; headernya menempel selama card-nya masih terlihat lalu ikut bergulir
      c.classList.toggle('pin', pin);
      if (pin) { off += c.offsetHeight; }
    });
  });
  document.querySelectorAll('.kartu').forEach(function (k) {
    var h = null, c = k.children, i; for (i = 0; i < c.length; i++) { if (c[i].classList.contains('lk1') || c[i].classList.contains('rk-hd')) { h = c[i]; break; } }
    if (h) { k.style.setProperty('--lk1', (k.closest('.bd-w:not(.bd-wm)') && window.innerWidth >= 1280 ? 0 : h.offsetHeight) + 'px'); }   // Beranda lebar: header kartu tidak menempel, jadi judul bagian menempel di tepi atas area gulir (bukan melayang di bawahnya)
  });
}
function lkTandai() {   // header yang sedang menempel ditandai .lkn; hanya saat itu celah dan sudutnya ditutup warna latar halaman, dihitung sesuai posisinya di layar (Web 1162)
  var akar = document.documentElement; akar.style.setProperty('--vw', akar.clientWidth + 'px'); akar.style.setProperty('--vh', window.innerHeight + 'px');
  document.querySelectorAll('.kartu>.lk1,.kartu>.rk-hd,.rk-w>.rk-top,.sm-w>.sm-top,.pj-w>.pj-hd,.pj-w>.kartu.pj-lh').forEach(function (h) {
    var t = parseFloat(getComputedStyle(h).top) || 0, r = h.getBoundingClientRect();
    var nempel = window.scrollY > 0 && r.top <= t + 1.5;
    h.classList.toggle('lkn', nempel);
    if (!nempel) { return; }
    var atas = r.top + h.clientTop, bar = h.matches('.rk-top,.sm-top,.pj-hd,.pj-lh');   // bar judul halaman
    if (bar) { h.style.setProperty('--krb', Math.max(0, (parseFloat(getComputedStyle(h).borderTopLeftRadius) || 0) - h.clientTop) + 'px'); }
    h.style.setProperty('--bx', (1 - r.left - h.clientLeft) + 'px');
    h.style.setProperty('--bya', ((bar ? 10 : 1) - atas) + 'px');   // tutupan sudut: bar judul mulai 10px di atasnya, header kartu 1px
    h.style.setProperty('--byb', (1 - atas - h.clientHeight) + 'px');   // tutupan celah di bawah bar judul
  });
  celahAtur();
  bdPotong();
}
function celahAtur() {   // Web 1162: penutup celah antara header halaman (atau baris tab) dan header kartu yang menempel
  var j = document.querySelector('#isi .kartu>.lk1.jrk.lkn'), c = el('celah'), isi = el('isi');
  if (!j || !isi) { if (c) { c.style.display = 'none'; } return; }
  if (!c) { c = document.createElement('div'); c.id = 'celah'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c); }
  var hh = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hh')) || 68, atas = parseFloat(j.style.getPropertyValue('--atas')) || 0, st = parseFloat(getComputedStyle(j).top) || 0, r = isi.getBoundingClientRect();
  c.style.cssText = 'display:block;left:' + (r.left - 2) + 'px;width:' + (r.width + 4) + 'px;top:' + (hh + atas) + 'px;height:' + Math.max(0, st - hh - atas + 1) + 'px';
}
function bdPotong() {   // Web 1149: Beranda lebar, batas atas guliran = garis header di bawah kartu angka; semua isi kolom hilang di garis itu (judul tidak harus diam)
  var h = document.querySelector('.bd-wm .bd-c .kartu>.lk1'), garis = h && window.innerWidth >= 900 && window.scrollY > 0 ? parseFloat(getComputedStyle(h).top) || 0 : 0;
  Array.prototype.forEach.call(document.querySelectorAll('.bd-wm .bd-c>*, .bd-wm .bd-c .kartu'), function (k) {
    var off = garis ? garis - k.getBoundingClientRect().top : 0;
    k.style.clipPath = off > 0.5 ? 'inset(' + off.toFixed(1) + 'px 0 0 0 round 26px 26px 0 0)' : '';
  });
}
/* ATURAN (pemilik 19 Nov 2026): semua card yang punya header (judul) memakai header lengket seperti card Gantt (kelas lk1). Card yang headernya belum ber-lk1 ditandai otomatis di sini; dikecualikan: pop up, kerangka muat, Beranda lebar, dan card di dalam wadah yang bergulir sendiri (sticky tidak berlaku di sana). */
/* Web 1172: header semua kartu di halaman diseragamkan dengan kartu Beranda: ikon berwarna + judul kecil (pemilik, 23 Des) */
var KP_IKON = [
  [/kalender|calendar|jadwal|schedule|libur|rkh|daily (work )?plan|rencana/i, 'rkh', 't-blue'],
  [/absensi|attendance|kehadiran|clock|izin|tidak hadir/i, 'kehadiran', 't-mint'],
  [/riwayat|history|log |audit/i, 'audit', 't-purple'],
  [/keputusan|approval|usulan|pengajuan|permohonan|menunggu|request|pending/i, 'approval', 't-pink'],
  [/submission|report|laporan|berkas/i, 'submission', 't-blue'],
  [/sertifikat|certificate|raport|lencana|badge/i, 'sert_raport', 't-yellow'],
  [/skor|score|peringkat|ranking|nilai|assessment|asesmen|accuracy/i, 'nilai', 't-mint'],
  [/project/i, 'project', 't-purple'],
  [/task|technical activity|katalog|catalog|activity|aktivitas|kegiatan/i, 'tugas', 't-purple'],
  [/lokasi|location|titik|peta|wilayah/i, 'kehadiran', 't-mint'],
  [/email|notif|pengingat|privasi|privacy/i, 'beranda', 't-yellow'],
  [/tim|team|anggota|member|staff|pendamping|mutasi|pendaftar|penempatan|pemindahan|perpindahan/i, 'tim', 't-blue'],
  [/profil|profile|akun|account|data pribadi|periode|period|jabatan/i, 'profil', 't-pink'],
  [/sistem|system|backup|penjadwal|status|pekerjaan|kapasitas|pemulih/i, 'sistem', 't-blue'],
  [/konfigurasi|organisasi|struktur|parameter|logo|teks|setup/i, 'konfigurasi', 't-purple']
];
function kpJenis(j) { for (var i = 0; i < KP_IKON.length; i++) { if (KP_IKON[i][0].test(j)) { return KP_IKON[i]; } } return [null, 'semua', 't-mint']; }
function kpSeragam() {
  var ds = document.querySelectorAll('#isi .kartu > .lk1, #isi .kartu > .ar-jd');
  for (var i = 0; i < ds.length; i++) {
    var h = ds[i]; if (h.querySelector('.tile')) { continue; }
    if (h.closest('.dlg,.bd-w,.pj-hd,.pj-lh') || h.matches('.rk-hd,.sm-top')) { continue; }
    var jd = h.matches('h2,h3') ? h : h.querySelector('h2,h3'); if (!jd) { continue; }
    var teks = (jd.textContent || '').trim(); if (!teks) { continue; }
    var k = kpJenis(teks), t = document.createElement('div'); t.className = 'tile ' + k[2]; t.innerHTML = ikon(k[1]);
    h.insertBefore(t, h.firstChild); h.classList.add('kp-s');
    var cs = getComputedStyle(h.parentNode), pt = parseFloat(cs.paddingTop) || 0, pl = parseFloat(cs.paddingLeft) || 0;
    if (pt && pl) { h.style.margin = '-' + pt + 'px -' + pl + 'px 8px'; h.style.padding = '7px ' + pl + 'px'; }
  }
}
/* Web 1173: lebar pemilih bulan mengikuti tulisan yang tampil; bila ruang kurang, mengecil dan label diringkas, tidak dipotong */
function arPasBulan() {
  var ds = document.querySelectorAll('#isi .kartu > .ar-jd > .dd'); if (!ds.length) { return; }
  var cv = arPasBulan.cv || (arPasBulan.cv = document.createElement('canvas').getContext('2d'));
  for (var i = 0; i < ds.length; i++) {
    var d = ds[i], b = d.querySelector('.dd-b'), t = d.querySelector('.dd-t'), p = b && b.querySelector('i'), li = d.querySelectorAll('[role="option"]');
    if (!t || !li.length || !b.offsetWidth) { continue; }
    if (window.innerWidth > 700) {   // desktop: lebar asli (mengikuti label yang tampil)
      if (d.style.maxWidth) { d.style.maxWidth = ''; }
      for (var q = 0; q < li.length; q++) { if (li[q].getAttribute('aria-selected') === 'true' && t.textContent !== li[q].textContent) { t.textContent = li[q].textContent; } }
      continue;
    }
    var s = getComputedStyle(b), f = getComputedStyle(t); cv.font = f.fontStyle + ' ' + f.fontWeight + ' ' + f.fontSize + ' ' + f.fontFamily;
    var tepi = ['paddingLeft', 'paddingRight', 'borderLeftWidth', 'borderRightWidth', 'columnGap'].reduce(function (n, k) { return n + (parseFloat(s[k]) || 0); }, 0) + (p ? p.offsetWidth + (parseFloat(getComputedStyle(p).marginLeft) || 0) : 0) + 4;
    var pilih = li[0], j;
    for (j = 0; j < li.length; j++) { if (li[j].getAttribute('aria-selected') === 'true') { pilih = li[j]; } }
    var penuh = pilih.textContent, polos = penuh.split(' · ')[0], ringkas = polos.replace(/^(\S{3})\S*/, '$1'), lebar = function (x) { return Math.ceil(cv.measureText(x).width + tepi); };
    d.style.maxWidth = lebar(penuh) + 'px';   // ukur sisa ruang dengan label lengkap
    var ruang = d.clientWidth, teks = [penuh, polos, ringkas].filter(function (x) { return lebar(x) <= ruang + 1; })[0] || ringkas;
    d.style.maxWidth = lebar(teks) + 'px';   // lebar mengikuti tulisan yang tampil
    if (t.textContent !== teks) { t.textContent = teks; }
  }
}
window.addEventListener('resize', function () { arPasBulan(); });
if (document.fonts && document.fonts.ready) { document.fonts.ready.then(arPasBulan); }
var LK_OK = (typeof WeakSet === 'function') ? new WeakSet() : null, LKO_T = 0;
function lkOtomatis() {
  var ds = document.querySelectorAll('.kartu');
  for (var i = 0; i < ds.length; i++) {
    var k = ds[i]; if (LK_OK && LK_OK.has(k)) { continue; }
    var h = k.firstElementChild; if (!h) { continue; }
    if (h.classList.contains('lk1') || h.classList.contains('rk-hd') || h.classList.contains('bd-h') || !h.matches('.pn-st,h2,h3')) { continue; }
    if (!(h.textContent || '').trim()) { continue; }
    var tolak = k.matches('.sk,.pin,.kosong,.tengah,.pj-hd,.pj-k,.pj-lh') || k.closest('.dlg,.sk,.bd-w,#perSheet,#tlSheet,.gl-b,.pn-fs,.tl-k,.jm-k,#notifKartu,#profKartu');
    if (!tolak) { for (var a = k.parentElement; a && a !== document.body && a !== document.documentElement; a = a.parentElement) { var oy = getComputedStyle(a).overflowY; if (oy === 'auto' || oy === 'scroll' || oy === 'hidden') { tolak = true; break; } } }
    if (LK_OK) { LK_OK.add(k); }
    if (tolak) { continue; }
    var cs = getComputedStyle(k), pt = parseFloat(cs.paddingTop) || 0, pl = parseFloat(cs.paddingLeft) || 0; if (!pt || !pl) { continue; }
    var r = cs.borderTopLeftRadius;
    h.classList.add('lk1', 'lk-a'); h.style.margin = '-' + pt + 'px -' + pl + 'px 6px'; h.style.padding = '7px ' + pl + 'px'; h.style.borderRadius = 'calc(' + r + ' - 1px) calc(' + r + ' - 1px) 0 0';
  }
}
(function () { try { new MutationObserver(function () { if (LKO_T) { return; } LKO_T = requestAnimationFrame(function () { LKO_T = 0; try { lkOtomatis(); kpSeragam(); arPasBulan(); lkTandai(); } catch (e) {} }); }).observe(document.body, {childList: true, subtree: true}); } catch (e) {} })();
var LKN_T = 0;
window.addEventListener('scroll', function () { if (LKN_T) { return; } LKN_T = requestAnimationFrame(function () { LKN_T = 0; try { lkTandai(); } catch (e) {} }); }, {passive: true});
var ANG_T = 0;
function angJadwal() { if (ANG_T) { return; } ANG_T = requestAnimationFrame(function () { ANG_T = 0; try { angHitung(); glHitung(); lkTandai(); } catch (e) {} }); }
window.addEventListener('resize', angJadwal);
window.addEventListener('load', angJadwal);
try { if (document.fonts && document.fonts.ready) { document.fonts.ready.then(angJadwal); } } catch (e) {}
document.addEventListener('DOMContentLoaded', function () { try { if (window.ResizeObserver) { new ResizeObserver(angJadwal).observe(document.body); } } catch (e) {} });
document.addEventListener('DOMContentLoaded', function () { try { new MutationObserver(angJadwal).observe(document.body, {childList: true, subtree: true}); } catch (e) {} });
function bdSapaLibur(d) {   // v266/v272: ucapan hari Minggu/libur untuk semua pengguna (kecuali Administrator); WM sudah punya lewat kartu Absensi
  if (MODE === 'ADMINISTRATOR' || khWm()) { return ''; }
  var t = rkIsoHariIni(), nama = '', lb = (d.acara && d.acara.daftar) || [];
  lb.forEach(function (x) { if (x.tanggal === t) { nama = x.nama; } });
  var p = t.split('-'), minggu = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])).getUTCDay() === 0;
  if (!minggu && !nama) { return ''; }
  if (d.sapa && d.sapa.siap === false) { return ''; }   // v272: tunggu pekerjaan submission hari kerja sebelumnya selesai
  var u = sapaLiburBuat(t, nama);
  return '<div class="kartu ci-k ci-lb"><div class="ci-at"><span class="ci-lbl">' + CI_IK_JAM + esc((BAHASA === 'en' ? 'Day off' : 'Hari libur') + ' · ' + khTgl(t)) + '</span></div><div class="ci-lt">' + esc(u.judul) + '</div>' + liburIsi(t, u.teks, lb) + '</div>';
}
function bdKolom(d) {
  var col2 = '', col3 = '', kartu = {}; d.kartu.forEach(function (c) { kartu[c.kode] = c; });
  if (khStaff()) { col2 = '<div id="khBeranda"><div id="ciWadah"></div></div>'; }
  else if (khWm()) { col2 = '<div id="ciWadah"></div><div id="khIzin"></div>'; }
  else if (kartu.RINGKASAN) { col2 = bdKartuInfo(kartu.RINGKASAN); }
  if (kartu.TUGAS) { col3 += bdKartuInfo(kartu.TUGAS); }
  col3 += bdAcara(d.acara);
  if (khWm()) {   // CH-105, Index 690: WM: Absensi (dengan Minta izin) + Status dan Pengingat | Pekerjaan Saya + Task dan Project | Skor dan Posisi Minggu Ini + Badge dan Improvement + Acara Mendatang
    return '<div class="bd-g"><div class="bd-c c1">' + col2 + bsSlot('ping') + bsSlot('asm') + '</div><div class="bd-c c2">' + rbKartu() + bsSlot('tp') + '</div><div class="bd-c c3">' + bsSlot('skpo') + bsSlot('badge') + bdAcara(d.acara) + '</div></div>';
  }
  if (khStaff()) {   // Index 690: Staff: Perlu Keputusan + Task dan Project Tim | Pekerjaan Tim (linimasa, kolom terlebar) + Planning Accuracy Tim | Performer Terbaik + Perlu Improvement + Acara. Kartu Kehadiran Tim dihapus dari Beranda Staff (keputusan pemilik 1 Des 16:07). Kartu Kepatuhan Staff Assessment dan Status Reveal dihapus dari Beranda (keputusan pemilik 1 Des)
    return '<div class="bd-g"><div class="bd-c c1">' + bdSapaLibur(d) + bsSlot('aprv') + bsSlot('ttim') + bsSlot('impr') + (BS_GRAFIK ? bsSlot('khgr') : '') + '</div><div class="bd-c c2">' + bsSlot('asm') + rbKartu() + bsSlot('plan') + '</div><div class="bd-c c3">' + bsSlot('perf') + bdAcara(d.acara) + '</div></div>';
  }
  if (khExec()) {   // Web 1272 (CH-186, AGREED 8 Des): Executive: Ringkasan Tim + Task dan Project Tim | Pekerjaan Tim | Performer Terbaik + Perlu Improvement + Acara
    return '<div class="bd-g"><div class="bd-c c1">' + bdSapaLibur(d) + bsSlot('rtim') + bsSlot('ttim') + '</div><div class="bd-c c2">' + rbKartu() + '</div><div class="bd-c c3">' + bsSlot('perf') + bsSlot('impr') + bdAcara(d.acara) + '</div></div>';
  }
  return '<div class="bd-g"><div class="bd-c c1">' + bdSapaLibur(d) + rbKartu() + '</div><div class="bd-c c2">' + col2 + '</div><div class="bd-c c3">' + col3 + '</div></div>';
}
/* Index 676 (T5.1b-1): kartu Beranda Working Member menurut Modul 16 (M16-BR-07): Skor Minggu Ini, Posisi Saya, Task dan Project, Status dan Pengingat, Badge dan Improvement.
   Hanya MEMBACA aksi yang sudah ada (skor_lihat, peringkat_lihat, task_daftar, proyek_daftar, nilai_peer_lihat, sub_lihat, lencana_lihat); hak lihat tetap di server, tidak ada rumus baru.
   Aturan 4b: digambar seketika dari cache (CA), kerangka hanya bila belum ada data, diambil di latar dan digambar ulang hanya bila berbeda; tahan render ulang segarTampilan (isi dibaca dari CA). */
var BS = {gen: 0, gagal: {}};
var BS_SUMBER = {
  skor: [['skor_lihat', function () { return {jenis: 'MINGGU'}; }]],
  pos: [['peringkat_lihat', function () { return {jenis: 'MINGGU', tampilan: 'OVERALL'}; }]],
  tp: [['task_daftar', function () { return {}; }], ['proyek_daftar', function () { return {}; }]],
  ping: [['nilai_peer_lihat', function () { return {}; }], ['sub_lihat', function () { return smData({tanggal: rkIsoHariIni()}); }], ['task_daftar', function () { return {}; }], ['proyek_daftar', function () { return {}; }], ['tindakan_hitung', function () { return {}; }]],   // Index 691: Task mendesak dan Project perlu tindakan ikut jadi pengingat
  badge: [['lencana_lihat', function () { return {}; }]]
};
/* Index 683 (T5.1b-2, rilis 1): kartu Beranda Staff menurut Modul 16 (M16-BR-08): Perlu Keputusan Anda, Kepatuhan Staff Assessment, Task dan Project Tim, Status Reveal. Hanya MEMBACA aksi yang sudah ada; hak lihat di server. */
Object.assign(BS_SUMBER, {
  aprv: [['tt_antrean', function () { return {}; }], ['kor_lihat', function () { return ciTimData({}); }], ['sub_daftar', function () { return smData({tanggal: rkIsoHariIni()}); }], ['ta_usulan_daftar', function () { return {}; }], ['lok_daftar', function () { return {}; }], ['tindakan_hitung', function () { return {}; }]],
  kepa: [['nilai_kepatuhan', function () { return {}; }]],
  ttim: [['task_daftar', function () { return {}; }], ['proyek_daftar', function () { return {}; }]],
  rvl: [['final_ringkas', function () { return fnlData(); }]]
});
/* Index 687 (T5.1b-2, rilis 2): Planning Accuracy tim (rata-rata dan grafik harian, dihitung di tampilan dari sub_lihat per hari, tanpa ubah server), grafik Kehadiran Minggu Ini (kh_riwayat), Performer Terbaik (peringkat_lihat MINGGU), Perlu Improvement (lencana_lihat; hanya Staff/Executive, hak lihat di server). Sumber boleh berupa fungsi (daftar sumber mengikuti minggu berjalan). */
function bsMinggu() {   // Senin sampai hari ini (tanpa Minggu)
  var tg = rkIsoHariIni(), p = tg.split('-'), dow = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])).getUTCDay(), out = [];
  for (var i = (dow + 6) % 7; i >= 0; i--) { var t = rkGeser(tg, -i), q = t.split('-'); if (new Date(Date.UTC(+q[0], +q[1] - 1, +q[2])).getUTCDay() !== 0) { out.push(t); } }
  return out;
}
function bsKhBulan() { var h = bsMinggu(), m = {}; m[rkIsoHariIni().substring(0, 7)] = 1; if (h.length) { m[h[0].substring(0, 7)] = 1; } return Object.keys(m).sort(); }
var BS_GRAFIK = false;   // Index 689: grafik Beranda Staff disembunyikan dulu (keputusan pemilik 1 Des; dibahas setelah go-live). true = kartu Kehadiran Minggu Ini dan grafik batang Planning Accuracy tampil lagi
var BS_TOLERAN = {plan: 1};   // sebagian hari boleh gagal dibaca (mis. hari libur) tanpa menjadikan kartu kerangka lagi
BS_SUMBER.skpo = BS_SUMBER.skor.concat(BS_SUMBER.pos);   // Index 690: Skor Minggu Ini dan Posisi Saya digabung
Object.assign(BS_SUMBER, {
  perf: [['peringkat_lihat', function () { return {jenis: 'MINGGU', tampilan: 'OVERALL'}; }]],
  impr: [['lencana_lihat', function () { return {}; }]],
  plan: function () { return bsMinggu().map(function (t) { return ['sub_lihat', function () { return smData({tanggal: t}); }]; }); },
  khgr: function () { return bsKhBulan().map(function (m) { return ['kh_riwayat', function () { return ciTimData({bulan: m}); }]; }); }
});
function bsSum(k) { var x = BS_SUMBER[k]; return typeof x === 'function' ? x() : x; }
BS_SUMBER.asm = function () {   // Web 1212: kartu asesmen (44-pengingat.js)
  if (khStaff()) { return [['nilai_staff_lihat', function () { return {}; }], ['final_ringkas', function () { return fnlData(); }], ['tautan_report_lihat', function () { return {}; }]]; }
  return [['nilai_peer_lihat', function () { return {}; }], ['profil_saya', function () { return {}; }], ['jadwal_lihat', function () { return {minggu: jadSenin(hariIniISO())}; }], ['tautan_report_lihat', function () { return {}; }]];
};
BS_TOLERAN.asm = 1;
BS_SUMBER.rtim = [['ringkasan_tim_lihat', function () { return {}; }]];   // Web 1272 (CH-186): Beranda Executive
var BS_PERAN = {wm: ['asm', 'skpo', 'tp', 'ping', 'badge'], staff: ['asm', 'aprv'].concat(BS_GRAFIK ? ['khgr'] : [], ['ttim', 'plan', 'perf', 'impr']), exec: ['rtim', 'ttim', 'perf', 'impr']};
function bsData(k) {   // data tiap sumber dari cache; null bila belum ada. Sumber yang gagal dibaca (mis. Submission belum dibuka) dihitung siap dengan isi kosong selama 60 detik
  var ok = true, tol = !!BS_TOLERAN[k], arr = bsSum(k).map(function (s) {
    var dd = s[1](), kc = caKunci(s[0], dd);
    if (caAda(s[0], dd)) { return CA[kc].r.data; }
    if (BS.gagal[kc] && (tol || Date.now() - BS.gagal[kc] < 60000)) { return null; }
    ok = false; return null;
  });
  return ok ? arr : null;
}
function bsRangka(k) {   // kerangka seukuran kartu asli
  if (k === 'asm') { return !asmHariBuka() ? '' : skKartu(skKartuKepala('46%') + skB('86%', 14, ';margin:8px 0') + skB('100%', 8, ';margin:8px 0') + skB('60%', 12, ';margin:0 0 12px') + skB('100%', 46, ';margin:0;border-radius:23px')); }
  var KP = {skor: ['nilai', 't-mint', 'Skor dan Peringkat Minggu Ini'], skpo: ['nilai', 't-mint', 'Skor dan Peringkat Minggu Ini'], pos: ['tim', 't-blue', 'Peringkat Saya'], tp: ['tugas', 't-purple', 'Task dan Project'], ping: ['beranda', 't-yellow', 'Status dan Pengingat'], badge: ['profil', 't-pink', 'Badge dan Improvement'], aprv: ['tim', 't-pink', 'Perlu Keputusan Anda'], ttim: ['tugas', 't-purple', 'Task dan Project Tim'], plan: ['tugas', 't-mint', 'Planning Accuracy Tim'], khgr: ['kehadiran', 't-mint', 'Kehadiran Minggu Ini'], perf: ['nilai', 't-yellow', 'Performer Terbaik'], impr: ['profil', 't-pink', 'Perlu Improvement'], rvl: ['profil', 't-yellow', 'Status Reveal'], kepa: ['nilai', 't-mint', 'Kepatuhan Staff Assessment'], rtim: ['tim', 't-mint', 'Ringkasan Tim']};   // Web 1075: judul asli, bukan kerangka
  var kep = KP[k] ? skKepalaAsli(KP[k][0], KP[k][1], KP[k][2]) : skKartuKepala('46%');
  if (k === 'skor') { return skKartu(kep + skB('96px', 44, ';margin:6px 0') + skB('62%', 12) + '<div class="sk-hd" style="gap:8px;margin-top:10px">' + skB('32%', 50, ';border-radius:14px') + skB('32%', 50, ';border-radius:14px') + skB('32%', 50, ';border-radius:14px') + '</div>'); }
  if (k === 'skpo') { return skKartu(kep + skB('96px', 44, ';margin:6px 0') + skB('62%', 12) + '<div class="sk-hd" style="gap:8px;margin-top:10px">' + skB('32%', 50, ';border-radius:14px') + skB('32%', 50, ';border-radius:14px') + skB('32%', 50, ';border-radius:14px') + '</div>' + skB('30%', 14, ';margin:14px 0 6px') + skB('72px', 36, ';margin:6px 0')); }
  if (k === 'rtim') { return skKartu(kep + skB('52%', 12, ';margin:6px 0 10px') + '<div class="sk-hd" style="gap:8px">' + skB('32%', 50, ';border-radius:14px') + skB('32%', 50, ';border-radius:14px') + skB('32%', 50, ';border-radius:14px') + '</div>' + skB('100%', 34, ';margin:12px 0 8px;border-radius:10px') + skB('100%', 34, ';margin:0;border-radius:10px')); }
  if (k === 'pos') { return skKartu(kep + skB('72px', 36, ';margin:6px 0')); }
  if (k === 'tp') { return skKartu(kep + skB('58%', 14, ';margin:8px 0') + skB('44%', 12) + skB('64%', 14, ';margin-top:14px') + skB('100%', 8, ';margin:8px 0') + skB('50%', 12, ';margin:0')); }
  if (k === 'ping') { return skKartu(kep + skB('78%', 14, ';margin:8px 0') + skB('52%', 12, ';margin:0 0 10px') + skB('64%', 14)); }
  if (k === 'aprv') { return skKartu(kep + skB('100%', 30, ';margin:8px 0;border-radius:10px') + skB('100%', 30, ';margin:8px 0;border-radius:10px') + skB('100%', 30, ';margin:8px 0;border-radius:10px')); }
  if (k === 'kepa') { return skKartu(kep + skB('70%', 14, ';margin:8px 0') + skB('90%', 12, ';margin:0 0 6px') + skB('56%', 12, ';margin:0')); }
  if (k === 'ttim') { return skKartu(kep + skB('58%', 14, ';margin:8px 0') + skB('44%', 12) + skB('64%', 14, ';margin-top:14px') + skB('100%', 8, ';margin:8px 0') + skB('50%', 12, ';margin:0')); }
  if (k === 'plan' || k === 'khgr') { return skKartu(kep + skB('40%', 30, ';margin:8px 0') + skB('100%', 96, ';margin:6px 0;border-radius:12px') + skB('60%', 12, ';margin:0')); }
  if (k === 'perf' || k === 'impr') { return skKartu(kep + skB('100%', 30, ';margin:8px 0;border-radius:10px') + skB('100%', 30, ';margin:8px 0;border-radius:10px') + skB('100%', 30, ';margin:8px 0;border-radius:10px')); }
  if (k === 'rvl') { return skKartu(kep + skB('64%', 14, ';margin:8px 0') + skB('100%', 8, ';margin:8px 0') + skB('44%', 12, ';margin:0')); }
  return skKartu(kep + skB('86%', 14, ';margin:8px 0') + skB('48%', 12, ';margin:0 0 10px') + skB('64%', 14, ';margin:0'));
}
function bsKartu(ik, warna, judul, isi, klik) {
  return '<div class="kartu"' + (klik ? ' onclick="' + klik + '" style="cursor:pointer"' : '') + '><div class="bd-h lk1"><div class="tile ' + warna + '">' + ikon(ik) + '</div><h3>' + esc(tt(judul)) + '</h3></div>' + isi + '</div>';
}
function bsSkor(a, dalam) {
  var d = a[0], r = d && d.daftar && d.daftar[0], isi = '';
  if (!r) { isi = '<p class="bd-t">' + esc(tt('Belum ada hasil untuk periode ini.')) + '</p>'; }
  else {
    var k = r.komponen || {}, c = [['Attendance', (k.attendance || {}).skor], ['Submission', (k.submission || {}).skor], ['Assessment', (k.assessment || {}).skor]];
    isi = '<p class="m skp-k">' + esc(skpPeriodeTeks('MINGGU', d.periode)) + '</p><div class="skp-bx"><span class="skp-big">' + (r.skor_akhir === null ? '–' : skpAngka(r.skor_akhir)) + '</span><span class="skp-ch">' + skpChips(r) + '</span></div>' + skpCatatan(r) +
      '<div class="bs-km">' + c.map(function (x) { return '<div><b>' + skpAngka(x[1]) + '</b><span>' + esc(x[0]) + '</span></div>'; }).join('') + '</div>';
  }
  return dalam ? isi : bsKartu('nilai', 't-mint', 'Skor Minggu Ini', isi, "bsBuka('skor')");
}
function bsSkpo(a) {   // Index 690: satu kartu: skor minggu ini, lalu posisi saya (ketuk bagian Posisi membuka peringkat)
  var isi = bsSkor([a[0]], true) + '<h4 class="rb-h">' + esc(tt('Peringkat Saya')) + '</h4><div role="button" tabindex="0" style="cursor:pointer" onclick="event.stopPropagation();bsBuka(\'pos\')" onkeydown="if(event.key===\'Enter\'){event.stopPropagation();bsBuka(\'pos\')}">' + bsPos([a[1]], true) + '</div>';
  return bsKartu('nilai', 't-mint', 'Skor dan Peringkat Minggu Ini', isi, "bsBuka('skor')");
}
function bsPos(a, dalam) {
  var d = a[0], s = d && d.saya, isi = '';
  if (!s) { isi = '<p class="bd-t">' + esc(tt('Belum ada peserta yang diperingkat.')) + '</p>'; }
  else if (s.nomor) { isi = '<div class="skp-bx"><span class="skp-big">#' + s.nomor + '</span><span class="skp-ch"><span class="pn-chip pn-k0">' + esc(tt('dari')) + ' ' + s.dari + '</span></span></div>'; }
  else { isi = '<p class="bd-t">' + esc(tt('Anda belum diperingkat')) + ': ' + (s.alasan === 'TIDAK_MENILAI' ? '<span class="lb-merah">' + esc(tt('Tidak menilai')) + '</span>' : esc(tt('Belum cukup data'))) + '</p>'; }
  return dalam ? isi : bsKartu('tim', 't-blue', 'Peringkat Saya', isi, "bsBuka('pos')");
}
function bsBaris(teks, kanan, klik) {
  return '<div class="bs-r"' + (klik ? ' role="button" tabindex="0" onclick="' + klik + '" onkeydown="if(event.key===\'Enter\'){' + klik + '}"' : '') + '><span class="bs-t">' + teks + '</span>' + (kanan ? '<span class="skp-ch">' + kanan + '</span>' : '') + '</div>';
}
function bsTp(a) {
  var ts = ((a[0] && a[0].task) || []).filter(function (x) { return (x.peran_saya || []).indexOf('ASSIGNEE') >= 0 || x.jenis === 'SELF'; });   // hanya milik saya; self-task tidak pernah tampil bagi orang lain (VR-06)
  var buka = ts.filter(function (x) { return x.status === 'NOT_STARTED' || x.status === 'ON_PROGRESS'; }), tl = buka.filter(function (x) { return x.terlambat && !tkAsTutup(x); });
  var pr = ((a[1] && a[1].project) || []).filter(function (p) { return p.peran_saya && p.status !== 'INACTIVE' && p.status !== 'COMPLETED'; });
  var isi = bsBaris(esc(tt('Task terbuka')) + ' <b>' + buka.length + '</b>', tl.length ? '<span class="pn-chip tk-tl">' + tl.length + ' ' + esc(tt('Terlambat')) + '</span>' : '', "buka('task')");
  if (!buka.length) { isi = bsBaris(esc(tt('Tidak ada Task terbuka.')), '', "buka('task')"); }
  isi += '<h4 class="rb-h">Project</h4>';
  isi += pr.length ? pr.slice(0, 3).map(function (p) {
    return bsBaris(esc(p.nama), (p.progress && p.progress.overall !== null && p.progress.overall !== undefined ? '<span class="pn-chip pn-k0">' + esc(pjPct(p.progress.overall)) + '</span>' : '') + '<span class="pn-chip pn-k0">' + esc(p.peran_saya === 'LEADER' ? 'Leader' : 'Member') + '</span>', "bsBukaProject('" + esc(p.id) + "')");
  }).join('') + (pr.length > 3 ? bsBaris('+' + (pr.length - 3) + ' ' + esc(tt('lainnya')), '', "buka('project')") : '') : '<p class="bd-t">' + esc(tt('Belum ada Project yang Anda ikuti.')) + '</p>';
  isi += '<p class="m skp-k">' + esc(tt('Task dan Project tidak memengaruhi skor.')) + '</p>';
  return bsKartu('tugas', 't-purple', 'Task dan Project', isi, '');
}
function bsPengGrup() {   // Index 681: kotak Pengingat (CH-105/CH-128) tampil di kartu Status dan Pengingat; sumber RB.peng (rkh_pengingat_saya)
  var ls = rbPengDaftar(), en = BAHASA === 'en'; RB.pengL = ls;
  if (!ls.length) { return ''; }
  var blm = ls.filter(function (x) { return !x.done; });
  return '<div class="rb-pg' + (blm.length ? '' : ' sl') + '"><h4 class="rb-h">' + (en ? 'Reminders' : 'Pengingat') + '</h4>' + ls.map(rbPengBaris).join('') + '</div>';
}
function bsPingTulis(w, h) { if (w._h === h) { return; } w._h = h; w.innerHTML = h; rbTandai(); rbSkMulai(); rbSkTik(); }   // isi baris waktu hidup (tiap detik) segera terisi setelah digambar
function bsPingSegar() { var w = el('bs_ping'); if (!w || !bsData('ping')) { return; } bsPingTulis(w, bsIsi('ping')); }
async function bsPengMuat() {   // pengingat dimuat sendiri agar tidak bergantung pada tab Pekerjaan Saya
  var gen = BS.gen, r = await ambil('rkh_pengingat_saya', {}, {senyap: true});
  if (gen !== BS.gen || HAL !== 'beranda' || !r || r.kode_hasil !== 'OK' || !r.data) { return; }
  rkSkew(r.data); var ubah = JSON.stringify(RB.peng) !== JSON.stringify(r.data); RB.peng = r.data;
  if (ubah) { bsPingSegar(); if (el('rbIsi') && RB.tab === 'HARI_INI') { rbGambar(); } }
}
function bsPing(a) {
  var pe = a[0], sb = a[1], isi = '', gr = bsPengGrup();
  if (sb && sb.status && sb.status !== 'BELUM_DIBUKA') { isi += bsBaris(esc(tt('Submission hari ini')), smChipStatus({status: sb.status, saya_pengisi: !!(sb.hak && sb.hak.isi)}), "buka('submission')"); }
  var tk = ((a[2] && a[2].task) || []).filter(tkMendesak).sort(function (x, y) { return tkDlMs(x.deadline) - tkDlMs(y.deadline); });   // Index 691: Task mendesak = belum selesai dan deadline lewat atau dalam 24 jam (definisi Index 523, sama dengan menu Task)
  if (tk.length) {
    isi += '<h4 class="rb-h">Task</h4>' + tk.slice(0, 3).map(function (t) {
      var tl = t.terlambat && !tkAsTutup(t);
      return bsBaris('<b>' + esc(t.judul) + '</b>', '<span class="pn-chip ' + (tl ? 'tk-tl' : 'pn-k1') + '">' + esc(tl ? tt('Terlambat') : tkDlTeks(t.deadline)) + '</span>', "buka('task')");
    }).join('') + (tk.length > 3 ? bsBaris('+' + (tk.length - 3) + ' ' + esc(tt('lainnya')), '', "buka('task')") : '');
  }
  var pt = (a[4] && a[4].project) || {}, pj = ((a[3] && a[3].project) || []).filter(function (p) { return p.peran_saya && pt[p.id] > 0; });   // Project yang menunggu tindakan saya (mis. Laporan Akhir bagi Leader)
  if (pj.length) {
    isi += '<h4 class="rb-h">Project</h4>' + pj.slice(0, 3).map(function (p) { return bsBaris('<b>' + esc(p.nama) + '</b>', '<span class="pn-chip pn-k1">' + esc(tt('Perlu tindakan')) + '</span>', "bsBukaProject('" + esc(p.id) + "')"); }).join('') + (pj.length > 3 ? bsBaris('+' + (pj.length - 3) + ' ' + esc(tt('lainnya')), '', "buka('project')") : '');
  }
  if (gr) { isi = gr.replace('<div class="rb-pg', '<div style="margin-bottom:' + (isi ? '10' : '0') + 'px" class="rb-pg') + isi; }
  if (!isi) { isi = '<p class="bd-t">' + esc(tt('Tidak ada pengingat.')) + '</p>'; }
  return bsKartu('beranda', 't-yellow', 'Status dan Pengingat', isi, '');
}
function bsBadge(a) {
  var d = a[0], k = (d && d.koleksi) || [], im = ((d && d.improvement) || []).filter(function (x) { return x.status === 'AKTIF'; }), isi = '';
  var ada = k.filter(function (x) { return x.jumlah > 0; }).sort(function (x, y) { return String(y.terakhir || '') < String(x.terakhir || '') ? -1 : 1; }).slice(0, 3);
  isi += ada.length ? ada.map(function (x) { return bsBaris('<span class="bs-bd"><span class="lc-bn">' + lcnLogo(x.kode, x.tier, 32, false) + '</span><span class="bs-bt"><b>' + esc(x.nama) + '</b>' + (x.terakhir ? '<span class="m">' + esc(lcnPeriode(x.tipe, x.terakhir)) + '</span>' : '') + '</span></span>', (x.jumlah > 1 ? '<span class="pn-chip pn-k2">×' + x.jumlah + '</span>' : ''), 'bukaLencana()'); }).join('') : '<p class="bd-t">' + esc(tt('Belum ada lencana.')) + '</p>';
  isi += '<h4 class="rb-h">Improvement</h4>';
  isi += im.length ? im.slice(0, 1).map(function (x) { return bsBaris('<b>' + esc(x.nama) + '</b>' + (x.tips && x.tips.length ? ' <span class="m">' + esc(x.tips[0]) + '</span>' : ''), '<span class="pn-chip pn-k1">' + esc(tt('Aktif')) + '</span>', 'bukaLencana()'); }).join('') + (im.length > 1 ? bsBaris('<span class="m">+' + (im.length - 1) + ' ' + esc(tt('fokus lainnya')) + '</span>', '', 'bukaLencana()') : '') : '<p class="bd-t">' + esc(tt('Tidak ada Improvement aktif.')) + '</p>';
  return bsKartu('profil', 't-pink', 'Badge dan Improvement', isi, '');
}
function bsAprv(a) {   // Index 683: angka sama dengan lencana tab menu Approval (apAngka)
  var tt0 = a[0], ko = a[1], sb = a[2], us = a[3], lk = a[4], th = a[5], rc = (th && th.ekstra && th.ekstra.aprv) || {};   // Web 1272: Laporan Magang, Data anggota, Perubahan periode, Pendamping dihitung server (CH-271)
  var n = {
    KEH: ((tt0 && tt0.menunggu) || []).length + ((ko && ko.menunggu) || []).length,
    LAP: ((sb && sb.hari) || []).filter(function (x) { return x.perlu_review; }).length + (rc.LM || 0),
    KAT: ((us && us.usulan) || []).length + ((lk && lk.lokasi) || []).filter(function (x) { return x.status === 'PENDING'; }).length,
    PRJ: (th && th.menu && th.menu.project) || 0, PRF: rc.PRF || 0, PER: rc.PER || 0, PND: rc.PND || 0
  }, nama = {KEH: 'Kehadiran', LAP: 'Laporan', KAT: 'Katalog dan Lokasi', PRJ: 'Project', PRF: 'Data anggota', PER: 'Perubahan periode', PND: 'Pendamping'}, tot = 0, isi = '';
  Object.keys(n).forEach(function (k) { tot += n[k]; });
  if (!tot) { isi = '<p class="bd-t">' + esc(tt('Tidak ada yang menunggu keputusan Anda.')) + '</p>'; }
  else {
    isi = '<p class="m skp-k">' + esc(tt('Ketuk satu kelompok untuk membukanya di menu Approval.')) + '</p>' + Object.keys(n).filter(function (k) { return n[k] > 0; }).map(function (k) {
      return bsBaris('<b>' + esc(tt(nama[k])) + '</b>', '<span class="pill p-wait" style="position:static">' + n[k] + '</span>', "apBuka('" + k + "')");
    }).join('');
  }
  var h = bsKartu('tim', 't-pink', 'Perlu Keputusan Anda', isi, '');
  return tot ? h.replace('<div class="kartu"', '<div class="kartu perlu"') : h;
}
function bsKepa(a) {
  var d = a[0], isi = '';
  if (!d || !d.siklus) { isi = '<p class="bd-t">' + esc(tt('Belum ada siklus asesmen.')) + '</p>'; }
  else if (!(d.staff || []).length) { isi = '<p class="bd-t">' + esc(tt('Tidak ada kewajiban menilai pada siklus ini.')) + '</p>'; }
  else {
    isi = d.staff.map(function (s) {
      var st = SN_ST[s.status] || ['pn-k0', s.status], br = s.belum || [];
      return bsBaris('<b>' + esc(s.nama) + '</b> <span class="m">' + s.lengkap + ' / ' + s.wajib + ' ' + esc(tt('anggota dinilai')) + '</span>', '<span class="pn-chip ' + st[0] + '">' + esc(tt(st[1])) + '</span>', 'bsBukaKepa()') +
        (br.length ? '<p class="m skp-k" style="margin:0 0 6px">' + esc(tt('Belum dinilai')) + ': ' + esc(br.slice(0, 4).map(function (x) { return x.nama; }).join(', ') + (br.length > 4 ? ' +' + (br.length - 4) : '')) + '</p>' : '');
    }).join('');
  }
  return bsKartu('nilai', 't-mint', 'Kepatuhan Staff Assessment', isi, '');
}
function bsTtim(a) {
  var ts = ((a[0] && a[0].task) || []).filter(function (x) { return x.jenis !== 'SELF'; });   // self-task tidak dihitung (VR-06)
  var buka = ts.filter(function (x) { return x.status === 'NOT_STARTED' || x.status === 'ON_PROGRESS'; }), tl = buka.filter(function (x) { return x.terlambat && !tkAsTutup(x); });
  var pr = ((a[1] && a[1].project) || []).filter(function (p) { return p.status !== 'INACTIVE' && p.status !== 'COMPLETED' && p.status !== 'GAGAL_DIBUAT'; });
  var hi = rkIsoHariIni(), hr = buka.filter(function (x) { return x.deadline && String(x.deadline).slice(0, 10) === hi && !x.terlambat; });   // Index 691: Task tim yang deadline-nya hari ini
  var isi = buka.length ? bsBaris(esc(tt('Task terbuka')), '<b>' + buka.length + '</b>', "buka('task')") + (tl.length ? bsBaris(esc(tt('Terlambat')), '<span class="pn-chip tk-tl">' + tl.length + '</span>', "buka('task')") : '') + (hr.length ? bsBaris(esc(tt('Deadline hari ini')), '<span class="pn-chip pn-k1">' + hr.length + '</span>', "buka('task')") : '') : bsBaris(esc(tt('Tidak ada Task terbuka.')), '', "buka('task')");
  var md = ((a[0] && a[0].task) || []).filter(tkMendesak).length;   // Follow Up untuk Staff dan Pengingat pribadi yang mendesak (definisi Index 523)
  if (md) { isi += bsBaris(esc(tt('Follow Up atau Pengingat mendesak')), '<span class="pn-chip tk-tl">' + md + '</span>', "buka('task')"); }
  isi += '<h4 class="rb-h">Project</h4>';
  isi += pr.length ? pr.slice(0, 3).map(function (p) {
    var tn = (TND_P || {})[p.id] || 0;
    return bsBaris(esc(p.nama), (tn ? '<span class="pn-chip pn-k1">' + esc(tt('Perlu tindakan')) + '</span>' : '') + (p.progress && p.progress.overall !== null && p.progress.overall !== undefined ? '<span class="pn-chip pn-k0">' + esc(pjPct(p.progress.overall)) + '</span>' : ''), "bsBukaProject('" + esc(p.id) + "')");
  }).join('') + (pr.length > 3 ? bsBaris('+' + (pr.length - 3) + ' ' + esc(tt('lainnya')), '', "buka('project')") : '') : '<p class="bd-t">' + esc(tt('Belum ada Project berjalan.')) + '</p>';
  isi += '<p class="m skp-k">' + esc(tt('Task dan Project tidak memengaruhi skor.')) + '</p>';
  return bsKartu('tugas', 't-purple', 'Task dan Project Tim', isi, '');
}
function bsRtim(a) {   // Web 1272 (CH-186): ringkasan semua tim untuk Executive; semua angka dari server (ringkasan_tim_lihat), tidak ada rumus di sini
  var d = a[0], t = (d && d.tim) || [], isi, ps = function (v) { return v === null || v === undefined ? '–' : skpAngka(v) + '%'; }, sk = function (s) { return !s || s.rata === null || s.rata === undefined ? '–' : skpAngka(s.rata); };
  if (!t.length) { isi = '<p class="bd-t">' + esc(tt('Belum ada tim aktif.')) + '</p>'; }
  else {
    var g = d.total || {}, pl = g.planning || {};
    isi = '<p class="m skp-k">' + esc(skpPeriodeTeks('MINGGU', d.periode_skor)) + '</p><div class="bs-km" style="margin-bottom:10px;text-align:center"><div><b>' + sk(g.skor) + '</b><span>' + esc(tt('Skor')) + '</span></div><div><b>' + ps(pl.akurasi) + '</b><span>Planning Accuracy</span></div><div><b>' + ps(pl.unplanned) + '</b><span>Unplanned</span></div></div>' +
      t.map(function (x) {
        return bsBaris('<b>' + esc(x.nama) + '</b> <span class="m">' + x.anggota_aktif + ' ' + esc(tt('anggota')) + '</span>', '<span class="pn-chip pn-k0">' + esc(tt('Skor')) + ' ' + sk(x.skor) + '</span><span class="pn-chip pn-k0">PA ' + ps((x.planning || {}).akurasi) + '</span>', "bsBuka('skor')");
      }).join('') + (d.parsial ? '<p class="m skp-k">' + esc(tt('Sebagian tim belum terhitung.')) + '</p>' : '');
  }
  return bsKartu('tim', 't-mint', 'Ringkasan Tim', isi, '');
}
function bsRvl(a) {
  var d = a[0], t = d && d.tim && d.tim[0], isi = '';
  if (!t) { isi = '<p class="bd-t">' + esc(tt('Belum ada nilai Bulanan untuk bulan ini.')) + '</p>'; }
  else {
    var n = t.anggota.length, fin = t.anggota.filter(function (x) { return x.status === 'FINAL'; }).length;
    var chip = t.sudah_reveal ? '<span class="pn-chip pn-k2">' + esc(tt('Sudah dibuka')) + '</span>' : (t.bisa_reveal ? '<span class="pn-chip pn-k1">' + esc(tt('Siap dibuka')) + '</span>' : '<span class="pn-chip pn-k0">' + esc(tt('Belum dibuka')) + '</span>');
    isi = '<p class="m skp-k">' + esc(skpPeriodeTeks('BULAN', d.bulan)) + '</p>' + bsBaris('<b>' + fin + '</b> ' + esc(tt('dari')) + ' ' + n + ' ' + esc(tt('anggota FINAL')), chip, "bsBuka('final')");
  }
  return bsKartu('profil', 't-yellow', 'Status Reveal', isi, '');
}
function bsHariS(t) { var p = t.split('-'); return (BAHASA === 'en' ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : KH_HARI)[new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])).getUTCDay()]; }
function bsGrafikLg(l) { return '<div class="bs-lg">' + l.map(function (x) { return '<span><i class="' + x[0] + '"></i>' + esc(x[1]) + '</span>'; }).join('') + '</div>'; }
function bsPlan(a) {   // Index 687: Planning Accuracy dan Unplanned: angka harian dari server, rata-rata tim dihitung di sini (Pilihan A)
  var hr = bsMinggu(), br = hr.map(function (t, i) { var p = a[i] && a[i].planning; return {t: t, p: (p && (p.terencana || p.tambahan)) ? p : null}; });
  var ada = br.filter(function (x) { return x.p; }), rata = function (f) { var l = ada.map(function (x) { return x.p[f]; }).filter(function (v) { return v !== null && v !== undefined; }); return l.length ? Math.round(l.reduce(function (u, v) { return u + v; }, 0) / l.length * 10) / 10 : null; };
  var isi;
  if (!ada.length) { isi = '<p class="bd-t">' + esc(tt('Belum ada data perencanaan minggu ini.')) + '</p>'; }
  else {
    var ak = rata('akurasi'), un = rata('unplanned');
    isi = '<div class="bs-km bs-k2"><div><b>' + (ak === null ? '–' : skpAngka(ak) + '%') + '</b><span>Planning Accuracy</span></div><div><b>' + (un === null ? '–' : skpAngka(un) + '%') + '</b><span>Unplanned</span></div></div>' + (!BS_GRAFIK ? '' :
      '<div class="bs-gr" role="img" aria-label="Planning Accuracy">' + br.map(function (x) {
        var p = x.p, h1 = p && p.akurasi !== null && p.akurasi !== undefined ? p.akurasi : null, h2 = p && p.unplanned !== null && p.unplanned !== undefined ? p.unplanned : null;
        return '<div class="bs-gc"' + (p ? ' title="' + esc(bsHariS(x.t) + ': Planning Accuracy ' + (h1 === null ? '–' : skpAngka(h1) + '%') + ', Unplanned ' + (h2 === null ? '–' : skpAngka(h2) + '%')) + '"' : '') + '><em class="bs-e1">' + (h1 === null ? '' : Math.round(h1)) + '</em><div class="bs-gp">' +
          (h1 === null ? '' : '<i class="bs-b1" style="height:' + Math.max(2, Math.min(100, h1)) + '%"></i>') + (h2 === null ? '' : '<i class="bs-b2" style="height:' + Math.max(2, Math.min(100, h2)) + '%"></i>') + '</div><span>' + esc(bsHariS(x.t)) + '</span><em class="bs-e2">' + (h2 === null ? '' : Math.round(h2)) + '</em></div>';
      }).join('') + '</div>' + bsGrafikLg([['bs-b1', 'Planning Accuracy'], ['bs-b2', 'Unplanned']])) +
      '<p class="m skp-k">' + esc(tt('Rata-rata dari')) + ' ' + ada.length + ' ' + esc(tt('hari')) + '.</p>';
  }
  return bsKartu('tugas', 't-mint', 'Planning Accuracy Tim', isi, "buka('submission')");
}
function bsKhgr(a) {   // Index 687: grafik Kehadiran Minggu Ini (batang bertumpuk per hari), dari kh_riwayat tim
  var hr = bsMinggu(), pt = {};
  a.forEach(function (d) {
    if (!d || d.mode !== 'TIM') { return; }
    (d.anggota || []).forEach(function (m) {
      Object.keys(m.sel || {}).forEach(function (t) {
        if (hr.indexOf(t) < 0) { return; }
        var st = m.sel[t][0], c = pt[t] = pt[t] || {tw: 0, tl: 0, th: 0, ln: 0};
        if (st === 'HADIR_TEPAT_WAKTU') { c.tw++; } else if (st === 'HADIR_TERLAMBAT' || st === 'HADIR_SANGAT_TERLAMBAT') { c.tl++; } else if (st === 'TIDAK_HADIR_TANPA_KETERANGAN') { c.th++; } else { c.ln++; }
      });
    });
  });
  var hh = hr.filter(function (t) { return pt[t]; }), isi;
  if (!hh.length) { isi = '<p class="bd-t">' + esc(tt('Belum ada data kehadiran minggu ini.')) + '</p>'; }
  else {
    var tot = {tw: 0, tl: 0, th: 0, ln: 0}, maks = 1;
    hh.forEach(function (t) { var c = pt[t], n = c.tw + c.tl + c.th + c.ln; if (n > maks) { maks = n; } Object.keys(tot).forEach(function (k) { tot[k] += c[k]; }); });
    isi = '<div class="bs-gr" role="img" aria-label="' + esc(tt('Kehadiran Minggu Ini')) + '">' + hh.map(function (t) {
      var c = pt[t], n = c.tw + c.tl + c.th + c.ln;
      return '<div class="bs-gc" title="' + esc(bsHariS(t) + ': ' + c.tw + ' ' + tt('Tepat waktu') + ', ' + c.tl + ' ' + tt('Terlambat') + ', ' + c.th + ' ' + tt('Tidak hadir') + ', ' + c.ln + ' ' + tt('Lain-lain')) + '"><em>' + (c.tw + c.tl) + '/' + n + '</em><div class="bs-gp bs-gs">' +
        [['bs-b3', c.th], ['bs-b4', c.ln], ['bs-b2', c.tl], ['bs-b1', c.tw]].map(function (x) { return x[1] ? '<i class="' + x[0] + '" style="height:' + (x[1] / maks * 100) + '%"></i>' : ''; }).join('') + '</div><span>' + esc(bsHariS(t)) + '</span></div>';
    }).join('') + '</div>' + bsGrafikLg([['bs-b1', tt('Tepat waktu') + ' ' + tot.tw], ['bs-b2', tt('Terlambat') + ' ' + tot.tl], ['bs-b3', tt('Tidak hadir') + ' ' + tot.th], ['bs-b4', tt('Lain-lain') + ' ' + tot.ln]]);
  }
  return bsKartu('kehadiran', 't-mint', 'Kehadiran Minggu Ini', isi, "buka('kehadiran')");
}
function bsPerf(a) {   // Index 687: tiga teratas peringkat Minggu ini (sementara); hak lihat dan tampilan peringkat tetap di server
  var d = a[0], l = ((d && d.diperingkat) || []).slice(0, 3), isi;
  if (!l.length) { isi = '<p class="bd-t">' + esc(tt('Belum ada peserta yang diperingkat.')) + '</p>'; }
  else {
    isi = l.map(function (x) { return bsBaris('<b>#' + x.nomor + '</b> ' + esc(x.nama) + ' <span class="m">' + esc(x.tipe === 'STUDENT' ? 'Student' : 'Employee') + '</span>', '<span class="pn-chip pn-k0">' + skpAngka(x.skor) + '</span>' + (x.sementara ? '<span class="pn-chip pn-k1 lb-kuning">' + esc(tt('Sementara')) + '</span>' : ''), "bsBuka('pos')"); }).join('');
  }
  return bsKartu('nilai', 't-yellow', 'Performer Terbaik', isi, '');
}
function bsImpr(a) {   // Index 687: anggota dengan Improvement (fokus pengembangan) aktif; hanya Staff/Executive menerima angkanya dari server
  var d = a[0], l = ((d && d.daftar) || []).filter(function (x) { return x.fokus > 0; }).sort(function (x, y) { return y.fokus - x.fokus; }), isi;
  if (!l.length) { isi = '<p class="bd-t">' + esc(tt('Tidak ada anggota dengan Improvement aktif.')) + '</p>'; }
  else {
    isi = l.slice(0, 4).map(function (x) { return bsBaris('<b>' + esc(x.nama) + '</b>', '<span class="pn-chip pn-k1">' + x.fokus + ' ' + esc(tt('fokus')) + '</span>', 'bukaLencana()'); }).join('') + (l.length > 4 ? bsBaris('+' + (l.length - 4) + ' ' + esc(tt('lainnya')), '', 'bukaLencana()') : '');
  }
  return bsKartu('profil', 't-pink', 'Perlu Improvement', isi, '');
}
function bsBukaKepa() { SN.tab = 'patuh'; buka('nilai'); }
var BS_GAMBAR = {asm: function (a) { return asmKartu(a); }, skpo: bsSkpo, skor: bsSkor, pos: bsPos, tp: bsTp, ping: bsPing, badge: bsBadge, aprv: bsAprv, kepa: bsKepa, ttim: bsTtim, rvl: bsRvl, rtim: bsRtim, plan: bsPlan, khgr: bsKhgr, perf: bsPerf, impr: bsImpr};
function bsIsi(k) { var a = bsData(k); return a ? BS_GAMBAR[k](a) : bsRangka(k); }
function bsSlot(k) { return '<div id="bs_' + k + '">' + bsIsi(k) + '</div>'; }
function bsBuka(k) {
  if (k === 'skor') { SKP.jenis = 'MINGGU'; SKP.periode = ''; SKP.d = null; }
  else if (k === 'final') { SKP.jenis = 'FINAL'; SKP.periode = ''; SKP.d = null; }
  else { SKP.jenis = 'RANK'; SKP.periode = ''; SKP.d = null; }
  buka('performa');
}
function bsBukaProject(id) { PJ.id = id; PJ.det = null; PJ.ren = null; buka('project'); }
async function bsMuat(k) {
  var gen = BS.gen;
  var rs = await Promise.all(bsSum(k).map(function (s) {
    var dd = s[1](); return ambil(s[0], dd, {cache: true, senyap: true}).then(function (r) { if (!r || r.kode_hasil !== 'OK') { BS.gagal[caKunci(s[0], dd)] = Date.now(); } return r; });
  }));
  if (gen !== BS.gen || HAL !== 'beranda') { return; }
  var w = el('bs_' + k); if (!w) { return; }
  var h = BS_GAMBAR[k](rs.map(function (r) { return r && r.kode_hasil === 'OK' ? r.data : null; }));
  if (k === 'ping') { bsPingTulis(w, h); } else if (w.innerHTML !== h) { w.innerHTML = h; }   // gambar ulang hanya bila datanya berbeda
}
function bsInit() { if (khWm()) { BS_PERAN.wm.forEach(function (k) { bsMuat(k); }); bsPengMuat(); } else if (khStaff()) { BS_PERAN.staff.forEach(function (k) { bsMuat(k); }); } else if (khExec()) { BS_PERAN.exec.forEach(function (k) { bsMuat(k); }); } }
Object.assign(KAMUS, {"Ringkasan Tim": "Team Summary", "Belum ada tim aktif.": "No active teams yet.", "Sebagian tim belum terhitung.": "Some teams are not calculated yet."});
Object.assign(KAMUS, {"Deadline hari ini": "Due today", "deadline hari ini": "due today", "Follow Up atau Pengingat mendesak": "urgent Follow Ups or Reminders", "Skor dan Peringkat Minggu Ini": "Score and Rank This Week", "Peringkat Saya": "My Rank", "Planning Accuracy Tim": "Team Planning Accuracy", "Kehadiran Minggu Ini": "Attendance This Week", "Performer Terbaik": "Top Performers", "Perlu Improvement": "Needs Improvement", "Belum ada data perencanaan minggu ini.": "No planning data this week yet.", "Belum ada data kehadiran minggu ini.": "No attendance data this week yet.", "Tidak ada anggota dengan Improvement aktif.": "No members with active Improvement.", "Rata-rata dari": "Average of", "Tepat waktu": "On time", "Tidak hadir": "Absent", "Lain-lain": "Other", "fokus": "focus"});
Object.assign(KAMUS, {"fokus lainnya": "more focus areas", "aktif": "active", "Prioritas": "Priority", "lainnya": "more"});
Object.assign(KAMUS, {"Skor Minggu Ini": "This Week's Score", "Posisi Saya": "My Position", "Badge dan Improvement": "Badges and Improvement", "Task dan Project": "Tasks and Projects", "Status dan Pengingat": "Status and Reminders", "Task terbuka": "Open tasks", "Tidak ada Task terbuka.": "No open tasks.", "Belum ada Project yang Anda ikuti.": "No Projects you follow yet.", "Task dan Project tidak memengaruhi skor.": "Tasks and Projects do not affect the score.", "Peer Assessment belum selesai": "Peer Assessment not finished", "Submission hari ini": "Today's Submission", "Tidak ada pengingat.": "No reminders.", "lainnya": "more"});
Object.assign(KAMUS, {"Perlu Keputusan Anda": "Needs Your Decision", "Tidak ada yang menunggu keputusan Anda.": "Nothing is waiting for your decision.", "Ketuk satu kelompok untuk membukanya di menu Approval.": "Tap a group to open it in the Approval menu.", "Kehadiran": "Attendance", "Laporan": "Reports", "Katalog dan Lokasi": "Catalog and Locations", "Kepatuhan Staff Assessment": "Staff Assessment Compliance", "anggota dinilai": "members assessed", "Tidak ada kewajiban menilai pada siklus ini.": "No assessment duty in this cycle.", "Task dan Project Tim": "Team Tasks and Projects", "Belum ada Project berjalan.": "No running Projects.", "Perlu tindakan": "Needs action", "Status Reveal": "Reveal Status", "Siap dibuka": "Ready to open", "Sudah dibuka": "Opened", "anggota FINAL": "members FINAL"});
var KARTU_IK = {KEHADIRAN: ['t-mint', 'rkh'], RKH: ['t-blue', 'rkh'], TUGAS: ['t-purple', 'tugas'], REGISTRASI: ['t-pink', 'tim'], RINGKASAN: ['t-blue', 'nilai']};
async function tampilBeranda() {
  if (SAYA && SAYA.status === 'INACTIVE') { tampilInactive(); return; }
  var ceB = CA[caKunci('beranda', {})], ada = !!(ceB && ceB.r && ceB.r.kode_hasil === 'OK'), basi = ada && !!ceB.wajib;
  if (!ada) { muat('Memuat beranda…'); }   // CH-117: ada cache → langsung digambar tanpa kerangka. Index 731: juga bila cache ditandai basi sesudah penulisan (digambar dulu, dibaca ulang senyap)
  var pCi = null;   // kartu absensi (data waktu nyata, tidak di-cache) memuat sendiri di slotnya dengan kerangka kecil; Beranda tidak menunggunya
  var r;
  if (basi) {
    r = caSalin(ceB.r); var tuaB = JSON.stringify(r.data);
    ambil('beranda', {}, {langsung: true, senyap: true}).then(function (rr) { if (HAL === 'beranda' && rr && rr.kode_hasil === 'OK' && JSON.stringify(rr.data) !== tuaB) { tampilBeranda(); } });   // gambar ulang hanya bila server memberi data yang berbeda
  } else { r = await ambil('beranda', {}, {cache: true}); }
  if (r.kode_hasil !== 'OK') { el('isi').innerHTML = galatBox(r); return; }
  if (pCi) { var rc = await pCi; if (rc.kode_hasil === 'OK') { if (khWm()) { CI.d = rc.data; ciPetaTitikUlang(); } else { CI.tim[ciTimKunci()] = rc.data; } } }
  if (HAL !== 'beranda') { return; }
  SAPA_D = r.data.sapa || null; SAPA_LIB = (r.data.acara && r.data.acara.daftar) || []; SAPA_UL = (r.data.acara && r.data.acara.ultah) || [];
  var d = r.data, h = kepala('Beranda'), nPend = null, nPengajuan = null, nAktivasi = null;
  if (d.jenis === 'ADMIN' && MODE === 'ADMINISTRATOR') { var ptg = await Promise.all([ambil('reg_daftar', {}, {cache: true}), ambil('pengajuan_daftar', {}, {cache: true}), ambil('siklus_daftar', {}, {cache: true})]), rg = ptg[0], pg = ptg[1], sk = ptg[2]; if (rg.kode_hasil === 'OK') { nPend = rg.data.daftar.length; } if (pg.kode_hasil === 'OK') { nPengajuan = pg.data.daftar.length; } if (sk.kode_hasil === 'OK') { nAktivasi = sk.data.nonaktif.filter(function (x) { return x.pengajuan; }).length; } }
  if (d.jenis === 'BELUM_SIAP') {
    el('isi').innerHTML = h + '<div class="ban"><p style="font-weight:700">Sistem belum siap</p><p class="cap">Administrator sedang menyiapkan sistem. Silakan coba lagi nanti.</p></div>';
    return;
  }
  if (d.jenis === 'TIM' || d.jenis === 'RINGKASAN' || d.jenis === 'SAYA') {   // CH-102: tata letak 3 kolom
    h += sapaBeranda() + acPita() + lmSlot() + ((khWm() || khStaff()) ? '<div id="khKabar" class="pita" role="status" hidden></div>' : '') + '<div class="bd-w' + (khWm() ? ' bd-wm' : (khStaff() || khExec() ? ' bd-wm bd-st' : '')) + '">' + bdAngka(d.angka) +
      (d.jenis === 'RINGKASAN' ? '<div class="ban"><p style="font-weight:700">Hanya lihat</p><p class="cap">Ringkasan seluruh tim. Kamu tidak dapat mengubah data.</p></div>' : '') +
      (d.hanya_lihat ? '<div class="pita">Periode kamu belum dimulai. Kamu hanya dapat melihat data.</div>' : '') + bdKolom(d) + '</div>';
    if (HAL !== 'beranda') { return; }
    el('isi').innerHTML = h; angHitung();
    kartuFoto(); ciInit(); khKartuIzin(); rbInit(); bsInit(); try { fotoMuat(); } catch (e) {} lmBerandaInit();
    return;
  }
  h += sapaBeranda() + acPita() + (khWm() ? '<div id="ciWadah"></div>' : '') + ((khWm() || khStaff()) ? '<div id="khKabar" class="pita" role="status" hidden></div>' : '') + (khWm() ? '<div id="khIzin"></div>' : '');
  var judulMode = {TIM: 'Mode Staff', ADMIN: 'Mode Administrator', RINGKASAN: 'Hanya lihat', SAYA: ''}[d.jenis] || '';
  if (d.jenis === 'TIM') {
    h += '<div class="grid2"><div class="stat"><b>' + esc(d.ringkas.anggota_tim) + '</b><span>Anggota tim</span></div><div class="stat"><b>' + esc(d.ringkas.anggota_aktif) + '</b><span>Anggota aktif</span></div></div>';
  } else if (d.jenis === 'ADMIN') {
    var st = d.status_sistem || {}, kls = {HIJAU: 'p-ok', KUNING: 'p-wait', MERAH: 'p-bad'}[st.tingkat] || 'p-off';
    h += '<div class="ban"><p style="font-weight:700">Mode Administrator</p><p class="cap">Antrian administratif dan status sistem.</p></div>' +
      '<div class="kartu" onclick="buka(\'sistem\')" style="cursor:pointer"><div class="baris" style="border:0;padding:0"><div class="tile t-mint">' + ikon('sistem') + '</div><div class="grow"><h3 style="margin:0">Status Sistem</h3><span class="pill ' + kls + '">' + esc(st.tingkat || '-') + '</span></div></div>' +
      (st.catatan && st.catatan.length ? '<p class="m" style="margin:10px 0 0">' + st.catatan.map(esc).join(' ') + '</p>' : '') + '</div>';
    if (d.setup && d.setup.selesai < d.setup.total) {
      h += '<div class="kartu" onclick="KONF.tab=\'organisasi\';buka(\'konfigurasi\')" style="cursor:pointer"><div class="baris" style="border:0;padding:0"><div class="tile t-pink">' + ikon('tim') + '</div><div class="grow"><h3 style="margin:0">Setup awal</h3>' +
        '<p class="m" style="margin:2px 0 0">' + esc(d.setup.selesai + ' dari ' + d.setup.total + ' langkah selesai') + '</p></div></div></div>';
    }
    if (nPend !== null) {
      h += '<div class="kartu" onclick="tampilPersetujuan()" style="cursor:pointer"><div class="baris" style="border:0;padding:0"><div class="tile t-pink">' + ikon('tim') + '</div><div class="grow"><h3 style="margin:0">Persetujuan registrasi</h3>' +
        '<p class="m" style="margin:2px 0 0">' + (nPend ? esc(nPend + ' pendaftar menunggu') : 'Tidak ada pendaftar yang menunggu.') + '</p></div><span aria-hidden="true">›</span></div></div>';
    }
    if (nPengajuan !== null) {
      h += '<div class="kartu" onclick="tampilPengajuan()" style="cursor:pointer"><div class="baris" style="border:0;padding:0"><div class="tile t-blue">' + ikon('profil') + '</div><div class="grow"><h3 style="margin:0">Pengajuan perubahan data</h3>' +
        '<p class="m" style="margin:2px 0 0">' + (nPengajuan ? esc(nPengajuan + ' pengajuan menunggu') : 'Tidak ada pengajuan yang menunggu.') + '</p></div><span aria-hidden="true">›</span></div></div>';
    }
    if (nAktivasi !== null) {
      h += '<div class="kartu" onclick="tampilSiklus()" style="cursor:pointer"><div class="baris" style="border:0;padding:0"><div class="tile t-pink">' + ikon('tim') + '</div><div class="grow"><h3 style="margin:0">Siklus akun</h3>' +
        '<p class="m" style="margin:2px 0 0">' + (nAktivasi ? esc(nAktivasi + ' pengajuan aktivasi ulang menunggu') : 'Tidak ada pengajuan aktivasi ulang.') + '</p></div><span aria-hidden="true">›</span></div></div>';
    }
  } else if (d.jenis === 'RINGKASAN') {
    h += '<div class="ban"><p style="font-weight:700">Hanya lihat</p><p class="cap">Ringkasan seluruh tim. Kamu tidak dapat mengubah data.</p></div>';
  }
  if (d.hanya_lihat) { h += '<div class="pita">Periode kamu belum dimulai. Kamu hanya dapat melihat data.</div>'; }
  h += rbKartu();
  if (khStaff()) { h += '<div id="khBeranda"><div id="ciWadah"></div></div>'; }   // CH-102: Kehadiran tim + Tidak Hadir pindah ke kartu Kehadiran (Staff)
  h += '<div class="grid2">';
  d.kartu.forEach(function (c) {
    if (c.kode === 'REGISTRASI' && d.jenis === 'ADMIN') return;
    if (c.kode === 'RKH') return;   // digantikan kartu Rencana Kerja (CH-089)
    if (c.kode === 'KEHADIRAN' && khStaff()) return;   // diganti kartu Kehadiran di atas
    var ik = KARTU_IK[c.kode] || ['t-mint', 'beranda'];
    h += '<div class="mc"><div class="tile ' + ik[0] + '">' + ikon(ik[1]) + '</div><h3>' + esc(c.judul) + '</h3><p>' + esc(c.teks) + '</p></div>';
  });
  h += bdAcara(d.acara);   // Web 1272: sama dengan peran lain (ulang tahun + hari libur); dulu hanya hari libur sehingga ulang tahun tidak tampil di mode Administrator
  h += '</div>';
  if (HAL !== 'beranda') { return; }
  el('isi').innerHTML = h;
  kartuFoto(); ciInit(); khKartuIzin(); rbInit();
}
