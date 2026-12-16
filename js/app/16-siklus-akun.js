/* TEMPS-Web | js/app/16-siklus-akun.js | dipecah dari Index.html v860 (baris 9153-9320) | Web 861 | 7 Des 2026 */
/* ---------- T1.7b: Akun tidak aktif (pengguna) ---------- */
var SI = {st: null, ketukan: null};
function masukInactive() {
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
function gambarInactive(pesan) {
  var s = SI.st, a = s.pengajuan, h = kepala('Akun tidak aktif');
  h += '<div class="ban"><p style="font-weight:700">Akun kamu sedang tidak aktif</p><p class="cap">Data dan sertifikat kamu tetap tersimpan. Kamu dapat mengajukan aktivasi ulang kepada Administrator.</p></div>';
  h += lmSlot();   // Web 940: Laporan Magang tetap dapat dikirim setelah akun Inactive
  if (s.ada_arsip) { h += '<div class="kartu">' + barisMenu('Lihat arsip Group Department lama', 'tampilArsip()') + '</div>'; }
  h += '<div class="kartu"><h3>Rincian</h3>' + (s.sejak ? '<p>Tidak aktif sejak ' + tglPendek(s.sejak) + '</p>' : '') +
    (s.alasan_inactive ? '<p class="m">' + esc('Alasan: ' + s.alasan_inactive) + '</p>' : '') + '</div>';
  h += '<div class="kartu"><h3>Aktivasi ulang</h3>';
  if (pesan) { h += '<p class="hijau" role="status">' + esc(pesan) + '</p>'; }
  if (a && a.status === 'MENUNGGU') {
    h += '<p><span class="pill p-wait">Menunggu keputusan</span></p><p class="m">Diajukan ' + tglPendek(a.diajukan) + '</p><p>' + esc(a.alasan) + '</p>' +
      (a.periode_mulai ? '<p class="m">' + esc('Periode diajukan: ' + a.periode_mulai + ' s.d. ' + a.periode_selesai) + '</p>' : '');
  } else {
    if (a && a.status === 'DITOLAK') {
      h += '<p><span class="pill p-bad">Pengajuan terakhir ditolak</span></p>' + (a.alasan_tolak ? '<p class="m">' + esc('Alasan: ' + a.alasan_tolak) + '</p>' : '');
    } else { h += '<p class="m">Belum ada pengajuan.</p>'; }
    if (s.bisa_ajukan) { h += '<button onclick="siBukaAjukan()">Ajukan aktivasi ulang</button>'; }
  }
  el('isi').innerHTML = h + '</div>'; lmBerandaInit();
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
      '<div style="margin-top:8px"><button onclick="skBukaAktif(' + i + ')">Aktifkan ulang</button>' + (x.tipe === 'STUDENT' ? ' <button class="s" onclick="skBukaPeriode(\'' + esc(x.person_id) + '\')">Ubah periode…</button>' : '') + (x.pengajuan ? ' <button class="s" onclick="skBukaTolak(' + i + ')">Tolak pengajuan</button>' : '') + '</div></div></div>';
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
    '<label for="skTgl">Tanggal efektif</label>' + tglF('skTgl', SK.d.hari, SK.d.hari) + '<div class="galat" id="skGTgl" role="alert"></div>' +
    '<label for="skAlasan">Alasan <span>*</span></label><textarea id="skAlasan" rows="3" maxlength="200" placeholder="Tulis alasan (maks. 200 karakter)"></textarea><div class="galat" id="skGAlasan" role="alert"></div>' +
    '<div class="galat" id="skGalat" role="alert"></div><button id="skKirim" onclick="skTandai()">Nonaktifkan</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
function skGantiOrang() {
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
    '<label>Tanggal mulai <span>*</span></label><div id="skPMw"></div><div class="galat" id="skGPM" role="alert"></div>' +
    '<label>Tanggal selesai <span>*</span></label><div id="skPSw"></div><div class="galat" id="skGPS" role="alert"></div>' +
    '<label for="skPAlasan">Alasan <span>*</span></label><textarea id="skPAlasan" rows="3" maxlength="200" placeholder="Tulis alasan (maks. 200 karakter)"></textarea><div class="galat" id="skGPA" role="alert"></div>' +
    '<div class="galat" id="skGPG" role="alert"></div><button id="skPKirim" onclick="skSimpanPeriode()">Simpan periode</button> <button class="s" onclick="tutupDlg()">Batal</button>');
  skGantiPeriode();
}
function skGantiPeriode() {
  var id = el('skPOrang').value, x = ((SK.d && SK.d.student) || []).filter(function (k) { return k.person_id === id; })[0] || {};
  el('skPMw').innerHTML = tglF('skPM', x.periode_mulai || '', '');
  el('skPSw').innerHTML = tglF('skPS', x.periode_selesai || '', '');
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
