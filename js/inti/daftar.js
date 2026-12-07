// Formulir registrasi mandiri (meniru alur aplikasi lama: jenis -> isian -> kirim; ulang untuk akun DITOLAK).
(function () {
  var API = window.TEMPS_API;
  var $ = function (id) { return document.getElementById(id); };
  var REG = {opsi: null, jenis: '', inst: '', foto: '', ketukan: '', ulang: false, lama: null, cb: null};
  var PENDIDIKAN = [['SMA', 'SMA'], ['SMK', 'SMK'], ['D1', 'D1'], ['D2', 'D2'], ['D3', 'D3'], ['D4', 'D4'], ['S1', 'S1'], ['S2', 'S2'], ['S3', 'S3'], ['LAINNYA', 'Lainnya']];
  var HUB_DEWASA = ['Ayah', 'Ibu', 'Suami', 'Istri', 'Anak', 'Kakak', 'Adik', 'Kakek', 'Nenek', 'Paman', 'Bibi', 'Sepupu', 'Teman'];
  var HUB_WALI = ['Ayah', 'Ibu', 'Kakak', 'Kakek', 'Nenek', 'Paman', 'Bibi'];
  var JUDUL = {D1: 'Judul Tugas Akhir', D2: 'Judul Tugas Akhir', D3: 'Judul Tugas Akhir', D4: 'Judul Tugas Akhir', S1: 'Judul Skripsi', S2: 'Judul Tesis', S3: 'Judul Disertasi'};

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
  function uuid() { return (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(16).slice(2); }
  function v(d, f) { return (d && d[f] != null) ? String(d[f]) : ''; }
  function kotak(f, label, isi, opsional) { return '<div class="fg"><label>' + esc(label) + (opsional ? '' : ' <span>*</span>') + '</label>' + isi + '<div class="galat" data-g="' + f + '"></div></div>'; }
  function teks(f, label, d, o) {
    o = o || {};
    var isi;
    if (o.area) { isi = '<textarea data-f="' + f + '" rows="2" maxlength="' + (o.maks || 300) + '">' + esc(v(d, f)) + '</textarea>'; }
    else if (o.tipe === 'date') { isi = '<input data-f="' + f + '" type="date" value="' + esc(v(d, f)) + '">'; }
    else { isi = '<input data-f="' + f + '" type="' + (o.tipe || 'text') + '" maxlength="' + (o.maks || 100) + '" value="' + esc(v(d, f)) + '"' + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + (o.list ? ' list="dl_' + o.list + '"' : '') + '>'; }
    return kotak(f, label, isi, o.opsional);
  }
  function pilih(f, label, daftar, d, o) {
    o = o || {};
    var cur = v(d, f);
    var isi = '<select data-f="' + f + '"' + (o.on ? ' onchange="' + o.on + '"' : '') + '><option value="">' + (o.ph || 'Pilih…') + '</option>' +
      daftar.map(function (x) { var a = Array.isArray(x) ? x : [x, x]; return '<option value="' + esc(a[0]) + '"' + (cur === String(a[0]) ? ' selected' : '') + '>' + esc(a[1]) + '</option>'; }).join('') + '</select>';
    return kotak(f, label, isi, o.opsional);
  }
  function saran(op, f, sekolah) { var s = (op && op.saran) || {}; return s[f + (sekolah ? '_sekolah' : '_kampus')] || s[f] || []; }
  function datalist(nama, arr) { return '<datalist id="dl_' + nama + '">' + (arr || []).map(function (x) { return '<option value="' + esc(x) + '">'; }).join('') + '</datalist>'; }
  function galatField(g) { document.querySelectorAll('#isiDaftar [data-g]').forEach(function (x) { x.textContent = ''; }); Object.keys(g || {}).forEach(function (f) { var e = document.querySelector('#isiDaftar [data-g="' + f + '"]'); if (e) { e.textContent = g[f]; } }); }

  function bagianIdentitas(d, op) {
    return '<h4>Identitas</h4>' + teks('nama_lengkap', 'Nama Lengkap', d) + teks('nama_panggilan', 'Nama Panggilan', d, {maks: 30}) +
      pilih('jenis_kelamin', 'Jenis Kelamin', [['Laki-laki', 'Laki-laki'], ['Perempuan', 'Perempuan']], d) +
      pilih('agama', 'Agama', (op.agama || []).map(function (a) { return [a, a]; }), d) +
      teks('tempat_lahir', 'Tempat Lahir', d) + teks('tanggal_lahir', 'Tanggal Lahir', d, {tipe: 'date'}) +
      '<div class="fg"><label>Foto Profil <span class="m">(opsional)</span></label><input type="file" id="dfFoto" accept="image/jpeg,image/png"><div class="m">JPEG atau PNG; akan dikecilkan otomatis.</div><div class="galat" data-g="foto"></div></div>';
  }
  function bagianAlamat(d, op) {
    var kab = (op.kabkota || []).filter(function (k) { return String(k.induk_id) === v(d, 'provinsi_id'); }).map(function (k) { return [k.id, k.nama]; });
    return '<h4>Kontak dan Alamat</h4>' + teks('telp', 'No. Telp/WhatsApp', d, {tipe: 'tel', maks: 20, ph: '08xxxxxxxxxx'}) +
      teks('linkedin', 'LinkedIn', d, {opsional: true, maks: 200}) + teks('instagram', 'Instagram', d, {opsional: true, maks: 200}) +
      teks('alamat', 'Alamat', d, {area: true, maks: 300}) +
      pilih('provinsi_id', 'Provinsi', (op.provinsi || []).map(function (p) { return [p.id, p.nama]; }), d) +
      '<div id="dfKab">' + pilih('kabkota_id', 'Kabupaten/Kota', kab, d) + '</div>';
  }
  function bagianEmployee(d, op) {
    var pd = v(d, 'pendidikan');
    var lanjut = pd === 'LAINNYA' ? teks('pendidikan_lainnya', 'Pendidikan (isian manual)', d) :
      (pd === 'SMA' || pd === 'SMK') ? teks('institusi', 'Nama Sekolah', d, {maks: 150, list: 'inst'}) + datalist('inst', saran(op, 'institusi', true)) + teks('jurusan', 'Jurusan', d, {opsional: true, list: 'jur'}) + datalist('jur', saran(op, 'jurusan', true)) :
      pd ? teks('institusi', 'Kampus', d, {maks: 150, list: 'inst'}) + datalist('inst', saran(op, 'institusi', false)) + teks('jurusan', 'Jurusan', d, {list: 'jur'}) + datalist('jur', saran(op, 'jurusan', false)) + teks('ipk', 'IPK', d, {maks: 4, ph: '3,50'}) + teks('judul_karya', JUDUL[pd], d, {opsional: true, maks: 200}) : '';
    return '<h4>Kepegawaian</h4>' + teks('no_karyawan', 'No. Karyawan', d, {maks: 30}) + teks('tanggal_masuk', 'Tanggal Masuk Kerja', d, {tipe: 'date'}) +
      '<h4>Pendidikan</h4>' + pilih('pendidikan', 'Pendidikan Terakhir', PENDIDIKAN, d) + '<div id="dfPend">' + lanjut + '</div>' +
      '<h4>Kontak Darurat</h4>' + teks('kontak_nama', 'Nama', d) + teks('kontak_telp', 'Telepon', d, {tipe: 'tel', maks: 20}) + teks('kontak_hubungan', 'Hubungan', d, {opsional: true, maks: 50, list: 'hub'}) + datalist('hub', HUB_DEWASA);
  }
  function bagianStudent(d, op) {
    var sm = REG.inst === 'SEKOLAH_MENENGAH', pt = REG.inst === 'PERGURUAN_TINGGI';
    var h = '<h4>' + (sm ? 'Sekolah' : 'Perguruan Tinggi') + '</h4>' + teks('institusi', sm ? 'Nama Sekolah' : 'Nama Perguruan Tinggi', d, {maks: 150, list: 'inst'}) + datalist('inst', saran(op, 'institusi', sm));
    if (pt) {
      h += teks('fakultas', 'Fakultas', d, {list: 'fak'}) + datalist('fak', saran(op, 'fakultas', false)) + teks('jurusan', 'Jurusan', d, {list: 'jur'}) + datalist('jur', saran(op, 'jurusan', false)) +
        teks('nim', 'NIM', d, {maks: 30}) + pilih('jenis_keterlibatan', 'Jenis Keterlibatan', [['INTERNSHIP', 'Magang/PKL (Internship)'], ['RESEARCH', 'Penelitian (Research)'], ['INTERNSHIP_RESEARCH', 'Magang/PKL dan Penelitian (Internship dan Research)']], d);
    } else {
      h += teks('jurusan', 'Jurusan', d, {opsional: true, list: 'jur'}) + datalist('jur', saran(op, 'jurusan', true)) + '<p class="m">Jenis keterlibatan: Magang/PKL (Internship).</p>';
    }
    h += '<h4>Periode</h4>' + teks('periode_mulai', sm ? 'Periode PKL: mulai' : 'Periode Magang/Penelitian: mulai', d, {tipe: 'date'}) + teks('periode_selesai', 'sampai', d, {tipe: 'date'});
    h += '<h4>' + (sm ? 'Wali' : 'Kontak Darurat') + '</h4>' + teks('kontak_nama', 'Nama', d) + teks('kontak_telp', 'Telepon', d, {tipe: 'tel', maks: 20}) + teks('kontak_hubungan', 'Hubungan', d, {maks: 50, list: 'hub'}) + datalist('hub', sm ? HUB_WALI : HUB_DEWASA);
    if (pt) {
      h += '<h4>Rekening Bank</h4>' + teks('bank', 'Nama Bank', d, {maks: 100, list: 'bank'}) + datalist('bank', (op.saran && op.saran.bank) || []) + teks('no_rekening', 'Nomor Rekening', d, {maks: 25}) +
        teks('nama_pemilik', 'Nama Pemilik Rekening', d, {maks: 100});
    }
    return h;
  }

  function bentukForm(d) {
    var op = REG.opsi, emp = REG.jenis === 'EMPLOYEE', sm = REG.inst === 'SEKOLAH_MENENGAH';
    var judul = emp ? 'Employee' : (sm ? 'Siswa Sekolah Menengah' : 'Mahasiswa Perguruan Tinggi');
    var h = '<div class="kartu-judul"><h3>' + esc('Pendaftaran ' + judul) + '</h3><p class="m">Kolom bertanda * wajib diisi.</p></div>';
    if (REG.ulang) {
      h += '<div class="pesan">Pendaftaran Anda sebelumnya ditolak. Perbaiki data, tulis alasan mendaftar kembali, lalu kirim ulang.' +
        (REG.lama && REG.lama.alasan_tolak ? '<br><b>Alasan penolakan: ' + esc(REG.lama.alasan_tolak) + '</b>' : '') + '</div>' +
        kotak('alasan_ulang', 'Alasan mendaftar kembali', '<textarea data-f="alasan_ulang" rows="3" maxlength="300">' + esc(v(d, 'alasan_ulang')) + '</textarea>');
    }
    h += bagianIdentitas(d, op) + bagianAlamat(d, op) + (emp ? bagianEmployee(d, op) : bagianStudent(d, op));
    h += '<h4>Persetujuan</h4><label class="cek"><input type="checkbox" data-f="consent"' + (d.consent ? ' checked' : '') + '> <span>' + esc(op.teks_consent ? op.teks_consent.isi : '') + '</span></label><div class="galat" data-g="consent"></div>';
    if (sm) { h += '<label class="cek"><input type="checkbox" data-f="consent_wali"' + (d.consent_wali ? ' checked' : '') + '> <span>' + esc(op.teks_wali ? op.teks_wali.isi : '') + '</span></label><div class="galat" data-g="consent_wali"></div>'; }
    h += '<p class="m">Mendaftar dengan email: ' + esc(window.TEMPS_SAYA_EMAIL || '') + '</p><div class="galat" id="dfGalatUmum"></div>' +
      '<div class="baris-tombol"><button class="s" type="button" id="dfKembali">‹ Ganti jenis</button><button type="button" id="dfKirim">' + (REG.ulang ? 'Kirim pendaftaran ulang' : 'Kirim pendaftaran') + '</button></div>';
    $('isiDaftar').innerHTML = h;
    $('dfKembali').addEventListener('click', pilihJenis);
    $('dfKirim').addEventListener('click', kirim);
    var prov = document.querySelector('#isiDaftar [data-f=provinsi_id]');
    if (prov) { prov.addEventListener('change', function () { $('dfKab').innerHTML = pilih('kabkota_id', 'Kabupaten/Kota', (REG.opsi.kabkota || []).filter(function (k) { return String(k.induk_id) === prov.value; }).map(function (k) { return [k.id, k.nama]; }), {}); }); }
    var f = $('dfFoto');
    if (f) { f.addEventListener('change', function () { kecilkan(f.files && f.files[0]); }); }
  }

  function kecilkan(file) {
    if (!file) { return; }
    var img = new Image(), url = URL.createObjectURL(file);
    img.onload = function () {
      var k = Math.min(1, 480 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      REG.foto = c.toDataURL('image/jpeg', 0.85); URL.revokeObjectURL(url);
      galatField({foto: ''});
    };
    img.onerror = function () { galatField({foto: 'Berkas foto tidak bisa dibaca.'}); };
    img.src = url;
  }

  function ambil() {
    var d = {};
    document.querySelectorAll('#isiDaftar [data-f]').forEach(function (x) { d[x.getAttribute('data-f')] = (x.type === 'checkbox') ? x.checked : x.value; });
    return d;
  }

  async function kirim() {
    var b = $('dfKirim'), d = ambil();
    d.jenis = REG.jenis; d.institusi_tipe = REG.inst; d.foto = REG.foto; d.kode_ketukan = REG.ketukan;
    b.disabled = true; $('dfGalatUmum').textContent = ''; galatField({});
    try {
      var r = await API.panggil(REG.ulang ? 'registrasi_ulang' : 'registrasi_kirim', d);
      if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { var cb = REG.cb; REG.cb = null; if (cb && cb.selesai) { cb.selesai(); } return; }
      galatField((r.data && r.data.galat) || {});
      $('dfGalatUmum').textContent = (r.data && r.data.alasan) || 'Pendaftaran belum bisa dikirim (' + r.kode_hasil + ').';
    } catch (e) {
      $('dfGalatUmum').textContent = 'Gangguan: ' + (e && e.message ? e.message : e);
    }
    b.disabled = false;
  }

  function pilihJenis() {
    var h = '<div class="kartu-judul"><h3>Daftar ke TEMPS</h3><p class="m">Saya mendaftar sebagai</p></div>' +
      '<label class="rd"><input type="radio" name="rj" value="EMPLOYEE"> <span><b>Employee</b> Karyawan</span></label>' +
      '<label class="rd"><input type="radio" name="rj" value="STUDENT"> <span><b>Student</b> Siswa atau mahasiswa magang/penelitian</span></label>' +
      '<div id="dfSub" hidden><p>Jenis institusi</p>' +
      '<label class="rd sub"><input type="radio" name="ri" value="PERGURUAN_TINGGI"> <span><b>Mahasiswa Perguruan Tinggi</b> Magang/PKL atau Penelitian</span></label>' +
      '<label class="rd sub"><input type="radio" name="ri" value="SEKOLAH_MENENGAH"> <span><b>Siswa Sekolah Menengah</b> SMA/SMK (PKL)</span></label></div>' +
      '<div class="baris-tombol"><button class="s" type="button" id="dfKeluar">Keluar</button><button type="button" id="dfLanjut" disabled>Lanjutkan pendaftaran</button></div>' +
      '<p class="m">Staff atau Executive? Hubungi Administrator.</p>';
    $('isiDaftar').innerHTML = h;
    var cek = function () {
      var rj = document.querySelector('input[name=rj]:checked'), ri = document.querySelector('input[name=ri]:checked');
      $('dfSub').hidden = !(rj && rj.value === 'STUDENT');
      $('dfLanjut').disabled = !(rj && (rj.value === 'EMPLOYEE' || (rj.value === 'STUDENT' && ri)));
    };
    document.querySelectorAll('input[name=rj],input[name=ri]').forEach(function (x) { x.addEventListener('change', cek); });
    $('dfKeluar').addEventListener('click', function () { if (REG.cb && REG.cb.keluar) { REG.cb.keluar(); } });
    $('dfLanjut').addEventListener('click', function () {
      var rj = document.querySelector('input[name=rj]:checked').value, ri = document.querySelector('input[name=ri]:checked');
      REG.jenis = rj; REG.inst = rj === 'STUDENT' ? ri.value : ''; REG.foto = ''; REG.ketukan = uuid();
      bentukForm({}); window.scrollTo(0, 0);
    });
  }

  function tampilkan() {
    $('kartuDaftar').hidden = false;
    $('isiDaftar').innerHTML = '<div class="kartu-judul"><p class="m">Memuat formulir…</p></div>';
  }

  async function muatOpsi() {
    var r = await API.panggil('registrasi_opsi', {});
    if (r.kode_hasil !== 'OK') { throw new Error(r.kode_hasil); }
    REG.opsi = r.data || {};
    return REG.opsi.siap !== false;
  }

  // Akun TIDAK_TERDAFTAR: mulai dari pilihan jenis.
  async function buka(cb) {
    REG.cb = cb; REG.ulang = false; REG.lama = null; REG.jenis = ''; REG.inst = '';
    tampilkan();
    try {
      if (!(await muatOpsi())) { $('isiDaftar').innerHTML = '<div class="kartu-judul"><h3>Sistem belum siap</h3><p>Administrator sedang menyiapkan sistem. Silakan coba lagi nanti.</p></div>'; return; }
      pilihJenis();
    } catch (e) { $('isiDaftar').innerHTML = '<p class="pesan salah">Gagal memuat formulir: ' + esc(e.message || e) + '</p>'; }
  }

  // Akun DITOLAK: isi ulang dengan data lama.
  async function ulang(lama, cb) {
    REG.cb = cb; REG.ulang = true; REG.lama = lama || {}; REG.jenis = REG.lama.jenis || 'STUDENT';
    REG.inst = REG.lama.institusi_tipe || ''; REG.foto = ''; REG.ketukan = uuid();
    tampilkan();
    try {
      if (!(await muatOpsi())) { $('isiDaftar').innerHTML = '<p class="pesan">Sistem belum siap. Coba lagi nanti.</p>'; return; }
      bentukForm(Object.assign({}, REG.lama, {alasan_ulang: ''})); window.scrollTo(0, 0);
    } catch (e) { $('isiDaftar').innerHTML = '<p class="pesan salah">Gagal memuat formulir: ' + esc(e.message || e) + '</p>'; }
  }

  window.TEMPS_DAFTAR = {buka: buka, ulang: ulang};
})();
