/* TEMPS-Web | js/app/13-persetujuan-registrasi.js | dipecah dari Index.html v860 (baris 7893-8042) | Web 861 | 7 Des 2026 */
/* ---------- Persetujuan registrasi (T1.5a) ---------- */
var PSET = {daftar: [], d: null, ketukan: ''};
function jenisLabel(jenis, inst) { return jenis === 'EMPLOYEE' ? 'Employee' : (inst === 'SEKOLAH_MENENGAH' ? 'Siswa Sekolah Menengah' : 'Mahasiswa Perguruan Tinggi'); }
var BLN_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
function fmtW(t) {   // T1.82: waktu tampil "HH:mm | dd-Mmm-yyyy"
  var m = /^(\d{4})-(\d\d)-(\d\d)[T ](\d\d):(\d\d)/.exec(String(t || '')); if (!m) { return String(t || ''); }
  return m[4] + ':' + m[5] + ' | ' + m[3] + '-' + BLN_P[BAHASA === 'en' ? 'en' : 'id'][Number(m[2]) - 1] + '-' + m[1];
}
function tglWaktu(t) { return fmtW(t); }

async function tampilPersetujuan() {
  if (apBalik()) { return; }
  muat('Memuat pendaftar…');
  var r = await ambil('reg_daftar');
  if (r.kode_hasil !== 'OK') { el('isi').innerHTML = galatBox(r); return; }
  PSET.daftar = r.data.daftar;
  var h = kepala('Persetujuan registrasi') + '<div class="kartu"><button class="s k" onclick="buka(HAL)">‹ Kembali</button>';
  if (!PSET.daftar.length) {
    h += '<p>Tidak ada pendaftar yang menunggu.</p>';
  } else {
    h += '<p class="m">' + esc(PSET.daftar.length + ' pendaftar menunggu') + '</p>';
    PSET.daftar.forEach(function (x) {
      h += '<div class="baris perlu" role="button" tabindex="0" onclick="bukaReg(\'' + esc(x.id) + '\')"><div class="grow"><b>' + esc(x.nama) + '</b>' +
        '<div class="m">' + esc(jenisLabel(x.jenis, x.institusi_tipe)) + '</div><div class="m">' + esc(x.hari_menunggu > 0 ? 'Menunggu ' + x.hari_menunggu + ' hari' : 'Masuk hari ini') + '</div></div>' +
        (x.ulang ? '<span class="pill p-wait">Daftar ulang</span>' : '') + '<span class="pill p-bad pj-nt">' + esc(tt('Perlu tindakan')) + '</span><span aria-hidden="true">›</span></div>';
    });
  }
  el('isi').innerHTML = h + '</div>';
}

function psRow(label, val) { return val ? '<div class="par"><div class="m">' + esc(label) + '</div><div>' + esc(val) + '</div></div>' : ''; }

async function bukaReg(id) {
  muat('Memuat detail…');
  var r = await ambil('reg_detail', {id: id});
  if (r.kode_hasil !== 'OK') { el('isi').innerHTML = '<div class="kartu"><button class="s k" onclick="tampilPersetujuan()">‹ Daftar</button>' + galatBox(r) + '</div>'; return; }
  var d = r.data, p = d.profil, emp = d.jenis === 'EMPLOYEE', sm = p.pendidikan_terakhir === 'SEKOLAH_MENENGAH';
  PSET.d = d; PSET.ketukan = uuid();
  var h = '<div class="kartu"><button class="s k" onclick="tampilPersetujuan()">‹ Daftar</button>' +
    '<div class="baris" style="border:0;cursor:default">' + (d.foto ? '<img src="' + d.foto + '" alt="" style="width:64px;height:64px;border-radius:50%;object-fit:cover">' : '<div class="avt b" aria-hidden="true">?</div>') +
    '<div class="grow"><h3 style="margin:0">' + esc(p.nama_lengkap) + '</h3><div class="m">' + esc(jenisLabel(d.jenis, p.pendidikan_terakhir)) + '</div><div class="m">' + esc(d.email) + '</div></div></div>';
  if (d.pengajuan_ke > 1) { h += '<span class="pill p-wait">' + esc('Pengajuan ke-' + d.pengajuan_ke) + '</span>'; }
  h += '</div>';
  if (d.periode.lewat) { h += '<div class="pita galat">Tanggal akhir periode sudah terlewat. Approve tidak dapat dilakukan sebelum periode diperbaiki.</div>'; }
  else if (d.periode.kurang_7_hari) { h += '<div class="pita">' + esc('Sisa periode ' + d.periode.sisa + ' hari. Peringatan dikirim sekali saat Approve.') + '</div>'; }
  if (d.duplikat.length) {
    h += '<div class="pita"><b>Data mirip dengan akun lain (periksa sebelum memutuskan)</b>';
    d.duplikat.forEach(function (x) { h += '<p class="m" style="margin:4px 0 0"><b>' + esc(x.kolom) + '</b> <span>' + esc(x.nama + (x.status ? ' (' + x.status + ')' : '')) + '</span></p>'; });
    h += '</div>';
  }
  if (d.riwayat_tolak.length) {
    h += '<div class="kartu"><h4 style="margin-top:0">Riwayat penolakan</h4>';
    d.riwayat_tolak.forEach(function (x) { h += '<div class="par"><div class="m">' + esc('Pengajuan ke-' + x.ke) + '</div><div>' + esc(x.alasan) + '</div></div>'; });
    h += '</div>';
  }
  if (d.alasan_ulang) { h += '<div class="kartu"><h4 style="margin-top:0">Alasan mendaftar kembali</h4><p>' + esc(d.alasan_ulang) + '</p></div>'; }
  // Data
  h += '<div class="kartu"><h4 style="margin-top:0">Identitas</h4>' + psRow('Nama Panggilan', p.nama_panggilan) + psRow('Jenis Kelamin', p.jenis_kelamin) + psRow('Agama', p.agama) +
    psRow('Tempat Lahir', p.tempat_lahir) + psRow('Tanggal Lahir', p.tanggal_lahir) +
    '<h4>Kontak</h4>' + psRow('No. Telp/WhatsApp', p.telp) + psRow('LinkedIn', p.linkedin) + psRow('Instagram', p.instagram) + psRow('Alamat', p.alamat) +
    psRow('Provinsi', p.provinsi) + psRow('Kabupaten/Kota', p.kabkota);
  if (emp) {
    h += '<h4>Kepegawaian</h4>' + psRow('No. Karyawan', p.no_karyawan) + psRow('Tanggal Masuk Kerja', p.tanggal_masuk) + psRow('Pendidikan Terakhir', p.pendidikan_terakhir === 'LAINNYA' ? p.pendidikan_lainnya : p.pendidikan_terakhir) +
      psRow(['SMA', 'SMK'].indexOf(p.pendidikan_terakhir) >= 0 ? 'Nama Sekolah' : 'Kampus', p.institusi) + psRow('Jurusan', p.jurusan);
  } else {
    h += '<h4>' + (sm ? 'Sekolah' : 'Perguruan Tinggi') + '</h4>' + psRow(sm ? 'Nama Sekolah' : 'Nama Perguruan Tinggi', p.institusi) + psRow('Fakultas', p.fakultas) + psRow('Jurusan', p.jurusan) + psRow('NIM', p.nim) + psRow('Jenjang', lblJenjang(p.jenjang)) +
      psRow('Jenis Keterlibatan', lblKet(p.jenis_keterlibatan)) + psRow('Periode mulai', p.periode_mulai) + psRow('Periode selesai', p.periode_selesai);
  }
  h += '<h4>' + (sm ? 'Wali' : 'Kontak Darurat') + '</h4>' + psRow('Nama', d.kontak_darurat.nama) + psRow('Telepon', d.kontak_darurat.telp) + psRow('Hubungan', d.kontak_darurat.hubungan);
  if (d.rekening) { h += '<h4>Rekening Bank</h4>' + psRow('Nama Bank', d.rekening.bank) + psRow('Nama Pemilik Rekening', d.rekening.nama_pemilik); }
  h += '</div>';
  // Keputusan
  var stu = !emp, sar = d.pilihan.jabatan_saran, sr = d.pilihan.saran || {};
  h += '<div class="kartu" id="psKeputusan"><h4 style="margin-top:0">Keputusan</h4>' +
    '<label for="psStaff">Staff penanggung jawab <span>*</span></label><select id="psStaff"><option value="">Pilih…</option>' +
    d.pilihan.staff.map(function (s) { return '<option value="' + esc(s.id) + '">' + esc(s.nama + ' — ' + s.department) + '</option>'; }).join('') + '</select>' +
    '<label for="psJabatan">Jabatan Formal <span>*</span></label><select id="psJabatan"><option value="">Pilih…</option>' +
    d.pilihan.jabatan.map(function (j) { return '<option value="' + esc(j.id) + '"' + (j.nama === sar ? ' selected' : '') + '>' + esc(j.nama) + '</option>'; }).join('') + '</select>';
  if (stu && sar) { h += '<p class="m">' + esc('Saran: ' + sar) + '</p>'; }
  if (stu) {
    h += '<details><summary>Rapikan isian sesuai nama resmi (opsional)</summary><p class="m">Pilih dari saran bila sudah ada, atau ketik nama resminya. Nama yang dirapikan menjadi saran untuk pendaftar berikutnya.</p><div class="isi"><label for="psInst">' + tt(sm ? 'Nama Sekolah' : 'Nama Perguruan Tinggi') + '</label><input id="psInst" list="dl_PsInst" maxlength="150" placeholder="Masukkan nama institusi" value="' + esc(p.institusi) + '">' + dfDaftarSaran("PsInst", srn({saran: sr}, 'institusi', sm)) + '' +
      (sm ? '' : '<label for="psFak">Fakultas</label><input id="psFak" list="dl_PsFak" maxlength="100" placeholder="Masukkan nama fakultas" value="' + esc(p.fakultas) + '">' + dfDaftarSaran("PsFak", srn({saran: sr}, 'fakultas', false)) + '') +
      '<label for="psJur">Jurusan</label><input id="psJur" list="dl_PsJur" maxlength="100" placeholder="Masukkan nama jurusan" value="' + esc(p.jurusan) + '">' + dfDaftarSaran("PsJur", srn({saran: sr}, 'jurusan', sm)) + '</div></details>';
  }
  h += '<div class="galat" id="psGalat" role="alert"></div>' +
    '<button id="psApprove"' + (d.periode.lewat ? ' disabled' : '') + ' onclick="psApprove()">Approve</button> <button class="s" id="psTolak" onclick="psBukaTolak()">Reject</button></div>';
  el('isi').innerHTML = h;
  window.scrollTo(0, 0);
}

async function psApprove() {
  var d = PSET.d, g = el('psGalat'), b = el('psApprove');
  g.textContent = '';
  var staff = el('psStaff').value, jab = el('psJabatan').value;
  if (!staff || !jab) { g.textContent = tt('Pilih Staff penanggung jawab dan Jabatan Formal.'); return; }
  var data = {pendaftaran_id: d.id, staff_id: staff, jabatan_id: jab, kode_ketukan: PSET.ketukan};
  if (el('psInst')) { data.rapikan = {institusi: el('psInst').value, jurusan: el('psJur').value}; if (el('psFak')) data.rapikan.fakultas = el('psFak').value; }
  b.disabled = true;
  var r = await tulisAman('reg_approve', data);
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') {
    admLokal('reg', d.id);
    var ekstra = (r.data && r.data.kurang_7_hari) ? '<p class="m">' + esc('Sisa periode ' + r.data.sisa + ' hari; peringatan telah dikirim.') + '</p>' : '';
    dlg('<h3>Pendaftar disetujui</h3><p>Akun kini Active dan sudah terhubung ke Staff penanggung jawab.</p>' + ekstra + '<button onclick="tutupDlg();tampilPersetujuan()">OK</button>');
    return;
  }
  PSET.ketukan = uuid(); b.disabled = false;
  g.textContent = pesanHasil(r).teks;
}

function psBukaTolak() {
  dlg('<h3>Tolak pendaftaran</h3><p class="m">Alasan akan dikirim ke pendaftar lewat email.</p><label for="psAlasan">Alasan penolakan <span>*</span></label>' +
    '<textarea id="psAlasan" rows="3" maxlength="100" placeholder="Tulis alasan penolakan (maks. 100 karakter)"></textarea><div class="galat" id="psAlasanGalat" role="alert"></div>' +
    '<button id="psKirimTolak" onclick="psTolak()">Kirim penolakan</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
async function psTolak() {
  var a = el('psAlasan').value.trim(), g = el('psAlasanGalat'), b = el('psKirimTolak');
  g.textContent = '';
  if (!a) { g.textContent = tt('Alasan penolakan wajib diisi'); return; }
  b.disabled = true;
  var r = await tulisAman('reg_reject', {pendaftaran_id: PSET.d.id, alasan: a, kode_ketukan: PSET.ketukan});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') {
    admLokal('reg', PSET.d.id);
    dlg('<h3>Pendaftaran ditolak</h3><p>Alasan dikirim ke pendaftar lewat email.</p><button onclick="tutupDlg();tampilPersetujuan()">OK</button>');
    return;
  }
  PSET.ketukan = uuid(); b.disabled = false;
  g.textContent = pesanHasil(r).teks;
}

/* ---------- Pendaftaran ditolak dan daftar ulang ---------- */
async function tampilDitolak() {
  lihat('vStatus');
  el('statusIsi').innerHTML = '<h3>Pendaftaran ditolak</h3><div class="spin"></div>';
  var r = await ambil('registrasi_status');
  if (r.kode_hasil !== 'OK' || !r.data.ada || !r.data.data_lama) { tampilStatus({status: 'REJECTED'}); return; }
  REG.lama = r.data.data_lama; REG.alasanTolak = r.data.alasan_tolak || '';
  el('statusIsi').innerHTML = '<h3>Pendaftaran ditolak</h3><p>Pendaftaran Anda ditolak. Anda dapat memperbaiki data dan mendaftar kembali.</p>' +
    (REG.alasanTolak ? '<div class="pita"><div class="m">Alasan penolakan</div><div>' + esc(REG.alasanTolak) + '</div></div>' : '') +
    '<button onclick="mulaiDaftarUlang()">Daftar ulang</button> <button class="s" onclick="keluar()">Keluar</button>';
}
async function mulaiDaftarUlang() {
  lihat('vDaftar');
  el('dfIsi').innerHTML = '<div class="kartu tengah"><div class="spin"></div>Memuat formulir…</div>';
  var r = await ambil('registrasi_opsi');
  if (r.kode_hasil !== 'OK') { el('dfIsi').innerHTML = galatBox(r); return; }
  REG.opsi = r.data; REG.ulang = true; REG.jenis = REG.lama.jenis; REG.inst = REG.lama.institusi_tipe || ''; REG.foto = ''; REG.ketukan = uuid(); REG.galat = {};
  gambarFormDaftar(Object.assign({}, REG.lama));
  window.scrollTo(0, 0);
}
