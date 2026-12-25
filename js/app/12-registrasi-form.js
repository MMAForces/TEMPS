/* TEMPS-Web | js/app/12-registrasi-form.js | dipecah dari Index.html v860 (baris 7769-7892) | Web 861 | 7 Des 2026 */
/* ---------- Nama pemilik rekening: samakan dengan nama lengkap ---------- */
function dfPemilik(v, sumber) {
  var nm = sumber !== undefined ? sumber : v.nama_lengkap;
  var sama = !!(v.nama_pemilik && nm && String(v.nama_pemilik).toLowerCase() === String(nm).toLowerCase());
  var cb = '<label class="cek"><input type="checkbox" id="dfSamaPemilik"' + (sama ? ' checked' : '') + (sumber !== undefined ? ' data-sumber="' + esc(sumber) + '"' : '') + ' onchange="dfSinkronPemilik()"> <span>Sama dengan nama lengkap saya</span></label>';
  var f = dfIn('Nama Pemilik Rekening', 'nama_pemilik', v);
  return f.replace('</label>', '</label>' + cb);          // urutan: label, centang, isian
}
function dfSinkronPemilik() {
  var cb = el('dfSamaPemilik'), tgt = document.querySelector('[data-f=nama_pemilik]'); if (!cb || !tgt) { return; }
  if (cb.checked) {
    var src = cb.hasAttribute('data-sumber') ? cb.getAttribute('data-sumber') : ((document.querySelector('[data-f=nama_lengkap]') || {}).value || '');
    tgt.value = src; tgt.readOnly = true;
  } else { tgt.readOnly = false; }
}
function lblJenjang(j) { var x = JENJANG_OPSI.filter(function (o) { return o[0] === j; })[0]; return x ? x[1] : (j || ''); }
function lblKet(x) { return {INTERNSHIP: 'Magang/PKL (Internship)', RESEARCH: 'Penelitian (Research)', INTERNSHIP_RESEARCH: 'Magang/PKL dan Penelitian (Internship dan Research)'}[x] || x || ''; }
// T1.43: saran menurut jenis institusi (sekolah atau kampus); cadangan ke daftar gabungan
function srn(op, f, sekolah) { var s = (op && op.saran) || {}; return s[f + (sekolah ? '_sekolah' : '_kampus')] || s[f] || []; }
function dfDaftarSaran(nama, arr) { var h = '<datalist id="dl_' + nama + '">'; (arr || []).forEach(function (x) { h += '<option value="' + esc(x) + '">'; }); return h + '</datalist>'; }
function dfGalat(f) { return REG.galat[f] ? '<div class="galat">' + esc(REG.galat[f]) + '</div>' : ''; }

function ambilIsianDaftar() {
  var d = {};
  document.querySelectorAll('#dfIsi [data-f]').forEach(function (x) { d[x.getAttribute('data-f')] = (x.type === 'checkbox') ? x.checked : x.value; });
  return gabungPilihan(d);
}

function gambarFormDaftar(v) {
  var op = REG.opsi, emp = REG.jenis === 'EMPLOYEE', sm = REG.inst === 'SEKOLAH_MENENGAH', pt = REG.inst === 'PERGURUAN_TINGGI';
  var judul = emp ? 'Employee' : (sm ? 'Siswa Sekolah Menengah' : 'Mahasiswa Perguruan Tinggi');
  var h = '<div class="kartu"><div class="dfHead">' + (REG.ulang ? '<button class="s k" onclick="tampilDitolak()">‹ Kembali</button>' : '<button class="s k" onclick="pilihJenisDaftar()">‹ Ganti jenis</button>') + '<h3>' + esc('Pendaftaran ' + judul) + '</h3><div class="pita">' + esc('Mendaftar dengan email: ' + SAYA.email) + '</div><p class="m nb">Kolom bertanda * wajib diisi.</p></div>';
  if (REG.ulang) {
    h += '<div class="pita">Pendaftaran Anda sebelumnya ditolak. Periksa dan perbaiki data, jelaskan alasan mendaftar kembali, dan unggah foto lagi.' +
      (REG.alasanTolak ? '<div class="pita-a"><span class="m">Alasan penolakan sebelumnya</span><br><b>' + esc(REG.alasanTolak) + '</b></div>' : '') + '</div>' +
      '<label for="dfAlasanUlang">Alasan mendaftar kembali <span>*</span></label><textarea id="dfAlasanUlang" data-f="alasan_ulang" rows="3" maxlength="300" placeholder="Jelaskan alasan Anda mendaftar kembali">' + esc(v.alasan_ulang || '') + '</textarea>' + dfGalat('alasan_ulang');
  }
  if (REG.sandi && window.WEB) { h += WEB.daftarAkunHtml(v); }   // WEB: kode OTP + kata sandi
  // Identitas
  h += '<h4>Identitas</h4>' + dfIn('Nama Lengkap', 'nama_lengkap', v, {on: 'dfSinkronPemilik()'}) + dfIn('Nama Panggilan', 'nama_panggilan', v, {maks: 30}) +
    dfPilih('Jenis Kelamin', 'jenis_kelamin', [['Laki-laki', 'Laki-laki'], ['Perempuan', 'Perempuan']], v) +
    dfPilih('Agama', 'agama', op.agama.map(function (a) { return [a, a]; }), v, {on: 'dfTampilAgama()'}) +
    '<div id="dfAgamaL"' + (v.agama === 'Lainnya' ? '' : ' hidden') + '>' + dfIn('Agama (isi sendiri)', 'agama_lainnya', v, {maks: 50}) + '</div>' +
    dfIn('Tempat Lahir', 'tempat_lahir', v) + dfTglLahir('Tanggal Lahir', 'tanggal_lahir', v);
  // Foto
  h += '<label>Foto Profil <span class="m">(opsional)</span></label><div class="baris" style="cursor:default;border:0"><div class="avt b" id="dfFotoPrev" aria-hidden="true">' + (REG.foto ? '<img src="' + REG.foto + '" alt="" style="width:46px;height:46px;border-radius:50%;object-fit:cover">' : '?') + '</div>' +
    '<div class="grow"><input type="file" id="dfFoto" accept="image/jpeg,image/png" onchange="dfPilihFoto(this)"><div class="m">Ukuran maksimal 10 MB (JPEG atau PNG)</div></div></div>' + dfGalat('foto');
  // Kontak dan alamat
  h += '<h4>Kontak</h4>' + dfIn('No. Telp/WhatsApp', 'telp', v, {tipe: 'tel', maks: 20, ph: '08xxxxxxxxxx'}) + dfIn('LinkedIn', 'linkedin', v, {opsional: true, maks: 200}) + dfIn('Instagram', 'instagram', v, {opsional: true, maks: 200});
  h += '<h4>Alamat</h4>' + dfIn('Alamat', 'alamat', v, {maks: 300}) +
    dfPilih('Provinsi', 'provinsi_id', op.provinsi.map(function (p) { return [p.id, p.nama]; }), v, {on: 'dfGantiProvinsi()'}) +
    '<div id="dfKab">' + dfKabkota(v.provinsi_id, v.kabkota_id) + '</div>';
  // Employee / Student
  if (emp) {
    var pd = v.pendidikan || '';
    h += '<h4>Kepegawaian</h4>' + dfIn('No. Karyawan', 'no_karyawan', v, {maks: 30}) + dfIn('Tanggal Masuk Kerja', 'tanggal_masuk', v, {tipe: 'date'});
    h += '<h4>Pendidikan</h4>' + dfPilih('Pendidikan Terakhir', 'pendidikan', PENDIDIKAN_OPSI, v, {on: 'dfGantiPendidikan()'}) + '<div id="dfPend">' + dfBagianPendidikan(pd, v) + '</div>';
    h += '<h4>Kontak Darurat</h4>' + dfIn('Nama', 'kontak_nama', v) + dfIn('Telepon', 'kontak_telp', v, {tipe: 'tel', maks: 20}) + dfPilihLain('Hubungan', 'kontak_hubungan', HUBUNGAN_DEWASA, v, {opsional: true, maks: 50});
  } else {
    h += '<h4>' + (sm ? 'Sekolah' : 'Perguruan Tinggi') + '</h4>' + dfIn(sm ? 'Nama Sekolah' : 'Nama Perguruan Tinggi', 'institusi', v, {maks: 150, daftar: 'inst'}) + dfDaftarSaran('inst', srn(op, 'institusi', sm));
    if (pt) { h += dfIn('Fakultas', 'fakultas', v, {daftar: 'fak'}) + dfDaftarSaran('fak', srn(op, 'fakultas', false)) + dfIn('Jurusan', 'jurusan', v, {daftar: 'jur'}) + dfDaftarSaran('jur', srn(op, 'jurusan', false)) + dfIn('NIM', 'nim', v, {maks: 30}) + dfPilih('Jenjang', 'jenjang', JENJANG_OPSI, v) +
      dfPilih('Jenis Keterlibatan', 'jenis_keterlibatan', [['INTERNSHIP', 'Magang/PKL (Internship)'], ['RESEARCH', 'Penelitian (Research)'], ['INTERNSHIP_RESEARCH', 'Magang/PKL dan Penelitian (Internship dan Research)']], v); }
    else { h += dfIn('Jurusan', 'jurusan', v, {opsional: true, daftar: 'jur'}) + dfDaftarSaran('jur', srn(op, 'jurusan', true)) + '<p class="m">Jenis keterlibatan: Magang/PKL (Internship).</p>'; }
    h += '<h4>Periode</h4>' + dfPeriode(v, sm);
    h += '<h4>' + (sm ? 'Wali' : 'Kontak Darurat') + '</h4>' + dfIn('Nama', 'kontak_nama', v) + dfIn('Telepon', 'kontak_telp', v, {tipe: 'tel', maks: 20}) + dfPilihLain('Hubungan', 'kontak_hubungan', sm ? HUBUNGAN_WALI : HUBUNGAN_DEWASA, v, {maks: 50});
    if (pt) { h += '<h4>Rekening Bank</h4>' + dfPilihLain('Nama Bank', 'bank', op.saran.bank, v, {maks: 100, pilih: 'Pilih nama bank'}) + dfIn('Nomor Rekening', 'no_rekening', v, {tipe: 'text', maks: 25}) + dfPemilik(v); }
  }
  // Persetujuan
  h += '<h4>Persetujuan</h4><label class="cek"><input type="checkbox" data-f="consent"' + (v.consent ? ' checked' : '') + '> <span>' + esc(op.teks_consent ? op.teks_consent.isi : '') + '</span></label>' + dfGalat('consent');
  if (sm) { h += '<label class="cek"><input type="checkbox" data-f="consent_wali"' + (v.consent_wali ? ' checked' : '') + '> <span>' + esc(op.teks_wali ? op.teks_wali.isi : '') + '</span></label>' + dfGalat('consent_wali'); }
  h += '<p class="m">' + esc('Mendaftar dengan email: ' + SAYA.email) + '</p><div class="galat" id="dfGalatUmum"></div><button id="dfKirim" onclick="kirimDaftar()">' + (REG.ulang ? 'Kirim pendaftaran ulang' : 'Kirim pendaftaran') + '</button></div>';
  el('dfIsi').innerHTML = h;
  dfSinkronPemilik();
}
function dfKabkota(provId, kabId) {
  var v = {kabkota_id: kabId};
  var daftar = REG.opsi.kabkota.filter(function (k) { return k.induk_id === provId; }).map(function (k) { return [k.id, k.nama]; });
  return dfPilih('Kabupaten/Kota', 'kabkota_id', daftar, v);
}
function dfBagianPendidikan(pd, v) {
  var op = REG.opsi;
  if (pd === 'LAINNYA') { return dfIn('Pendidikan (isian manual)', 'pendidikan_lainnya', v); }
  if (pd === 'SMA' || pd === 'SMK') { return dfIn('Nama Sekolah', 'institusi', v, {maks: 150, daftar: 'inst'}) + dfDaftarSaran('inst', srn(op, 'institusi', true)) + dfIn('Jurusan', 'jurusan', v, {opsional: true, daftar: 'jur'}) + dfDaftarSaran('jur', srn(op, 'jurusan', true)); }
  if (pd) { return dfIn('Kampus', 'institusi', v, {maks: 150, daftar: 'inst'}) + dfDaftarSaran('inst', srn(op, 'institusi', false)) + dfIn('Jurusan', 'jurusan', v, {daftar: 'jur'}) + dfDaftarSaran('jur', srn(op, 'jurusan', false)) +
    dfIn('IPK', 'ipk', v, {maks: 4, ph: '3,50'}) + dfIn(JUDUL_KARYA[pd], 'judul_karya', v, {opsional: true, maks: 200}); }
  return '';
}
function dfTampilAgama() { var d = ambilIsianDaftar(); el('dfAgamaL').hidden = d.agama !== 'Lainnya'; }
function dfGantiProvinsi() { var d = ambilIsianDaftar(); el('dfKab').innerHTML = dfKabkota(d.provinsi_id, ''); }
function dfGantiPendidikan() { var d = ambilIsianDaftar(); el('dfPend').innerHTML = dfBagianPendidikan(d.pendidikan, d); }

// Foto: dikecilkan di peramban (sisi terpanjang 480 px, JPEG ±200 KB) sebelum dikirim (TC-14)
function dfPilihFoto(inp) {
  var f = inp.files && inp.files[0]; if (!f) return;
  potongFoto(f, {}, function (u) {
    REG.foto = u; delete REG.galat.foto;
    var p = el('dfFotoPrev'); if (p) p.innerHTML = '<img src="' + u + '" alt="" style="width:46px;height:46px;border-radius:50%;object-fit:cover">';
  }, function (m) { REG.galat.foto = m; gambarFormDaftar(ambilIsianDaftar()); });
}

async function kirimDaftar() {
  var d = ambilIsianDaftar(), b = el('dfKirim');
  d.jenis = REG.jenis; d.institusi_tipe = REG.inst; d.foto = REG.foto; d.kode_ketukan = REG.ketukan;
  b.disabled = true; el('dfGalatUmum').textContent = '';
  var r = (REG.sandi && window.WEB) ? await WEB.daftarSandiKirim(d) : await tulisAman(REG.ulang ? 'registrasi_ulang' : 'registrasi_kirim', d);
  if (r.kode_hasil === 'WEB_SELESAI') { return; }   // WEB: pendaftaran email + kata sandi selesai dan sudah masuk
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { SAYA.status = 'PENDING'; REG.ulang = false; tampilMenunggu(); return; }
  REG.galat = (r.data && r.data.galat) || {};
  gambarFormDaftar(d);
  el('dfGalatUmum').textContent = pesanHasil(r).teks;
  var p = document.querySelector('#dfIsi .galat'); if (p && p.scrollIntoView) p.scrollIntoView({block: 'center'});
}

async function tampilMenunggu() {
  lihat('vStatus');
  el('statusIsi').innerHTML = kartuMenunggu('');
  el('statusBantu').classList.add('tm');
  var r = await ambil('registrasi_status');
  if (r.kode_hasil === 'OK' && r.data.ada) { el('statusIsi').innerHTML = kartuMenunggu(fmtW(r.data.diajukan_pada)); }
}
function kartuMenunggu(tgl) {   // T1.81: kartu menunggu persetujuan dirapikan
  return '<div class="tunggu"><div class="tg-i">' + '<svg viewBox="0 0 24 24" aria-hidden="true">' + BI_SVG.pasir + '</svg></div><span class="pill p-wait" style="position:static">Menunggu</span>' +
    '<h3>Menunggu persetujuan</h3><p class="m">Pendaftaran Anda sudah kami terima dan sedang ditinjau Administrator.</p>' +
    (tgl ? '<div class="tg-b"><span class="m">Dikirim</span><b>' + esc(tgl) + '</b></div>' : '') +
    '<div class="tg-n">Data tidak dapat diubah selama menunggu. Kabar keputusan dikirim lewat email; periksa juga folder spam.</div></div>';
}
