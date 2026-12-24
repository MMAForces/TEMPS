/* TEMPS-Web | js/app/20-email.js | dipecah dari Index.html v860 (baris 10653-10924) | Web 861 | 7 Des 2026 */
/* ---------- T1.6b: Ganti email (OTP) dan penautan email oleh Administrator ---------- */
var GE = {st: null, timer: null, jeda: 0, prefill: ''};
function geHenti() { if (GE.timer) { clearInterval(GE.timer); GE.timer = null; } }
async function geBuka() {
  muat('Memuat…'); var pre = GE.prefill; GE.prefill = '';
  var r = await ambil('email_ganti_status');
  if (r.kode_hasil !== 'OK') { el('isi').innerHTML = galatBox(r); return; }
  GE.st = r.data; GE.pre = pre; geGambar('', false);
}
function geKembali() { geHenti(); GE.pre = ''; if (ASAL === 'lainnya') { kembaliAsal(); } else { tampilProfil(); } }
function geGambar(pesan, ok) {
  geHenti();
  var s = GE.st, h = kepala('Ganti email') + '<div class="kartu"><button class="s k" onclick="geKembali()">‹ Kembali</button>';
  if (s.terkunci_menit > 0 && !s.ada) {
    h += '<h3>Dikunci sementara</h3><p>Terlalu banyak kode salah. Coba lagi dalam ' + esc(s.terkunci_menit) + ' menit.</p>';
  } else if (!s.ada) {
    h += '<h3>Ganti email login</h3><p class="m">Email login saat ini: ' + esc(SAYA.email) + '</p>' +
      '<p>Kami mengirim kode 6 angka ke email saat ini, lalu ke email baru. Setelah selesai, Anda masuk dengan akun Google email baru.</p>' +
      (GE.pre ? '<p class="m">Email ini sudah menjadi email tambahan Anda. Posisinya akan ditukar: email ini menjadi utama dan email utama saat ini menjadi tambahan.</p>' : '') +
      '<label for="geBaru">Email baru <span>*</span></label><input id="geBaru" type="email" maxlength="100" autocomplete="off" placeholder="nama@gmail.com" value="' + esc(GE.pre || '') + '">' +
      '<div class="galat" id="geGalat" role="alert"></div><button id="geMulai" onclick="geMulai()">Kirim kode ke email saat ini</button>';
  } else {
    h += '<h3>Langkah ' + esc(s.tahap) + ' dari 2</h3><p>' + (s.tahap === 1 ? 'Masukkan kode yang dikirim ke email saat ini' : 'Masukkan kode yang dikirim ke email baru') + ' (' + esc(s.email_tujuan_samar) + ').</p>' +
      '<p class="m">Kode berlaku 10 menit. Periksa juga folder spam.</p>' +
      '<label for="geKode">Kode 6 angka <span>*</span></label><input id="geKode" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000">' +
      '<div class="galat" id="geGalat" role="alert"></div>' +
      '<button id="geOk" onclick="geKirimKode()">Verifikasi</button> <button class="s" id="geUlang" onclick="geKirimUlang()">Kirim ulang kode</button> <button class="s" onclick="geBatal()">Batalkan proses</button>';
  }
  h += '</div>';
  el('isi').innerHTML = h;
  if (pesan) { var g = el('geGalat'); if (g) { g.textContent = tt(pesan); g.style.color = ok ? 'var(--ok)' : ''; } }
  if (s.ada) { GE.jeda = Number(s.jeda_detik) || 0; geDetak(); GE.timer = setInterval(geDetak, 1000); }
}
function geDetak() {
  var b = el('geUlang');
  if (!b) { geHenti(); return; }
  if (GE.jeda > 0) { b.disabled = true; b.textContent = tt('Kirim ulang kode') + ' (' + GE.jeda + ')'; GE.jeda--; } else { b.disabled = false; b.textContent = tt('Kirim ulang kode'); geHenti(); }
}
async function geMulai() {
  var b = el('geMulai'), baru = (el('geBaru').value || '').trim(); el('geGalat').textContent = ''; el('geGalat').style.color = '';
  if (!baru) { el('geGalat').textContent = tt('Isi email baru'); return; }
  b.disabled = true;
  var r = await ambil('email_ganti_mulai', {email_baru: baru});
  if (r.kode_hasil === 'OK') { GE.st = r.data; geGambar('Kode dikirim.', true); return; }
  b.disabled = false; el('geGalat').textContent = pesanHasil(r).teks;
}
async function geKirimKode() {
  var kode = (el('geKode').value || '').replace(/\s/g, ''); el('geGalat').textContent = ''; el('geGalat').style.color = '';
  if (!/^\d{6}$/.test(kode)) { el('geGalat').textContent = tt('Kode harus 6 angka'); return; }
  var b = el('geOk'); b.disabled = true;
  var r = await ambil('email_ganti_kode', {kode: kode}), d = r.data || {};
  if (r.kode_hasil === 'OK') {
    if (d.selesai) { geSelesai(d.email_baru, d.tukar); return; }
    GE.st = d; geGambar('Kode benar. Kode kedua dikirim ke email baru.', true); return;
  }
  if (d.mulai_lagi) { GE.st = {ada: false, terkunci_menit: 0}; geGambar(pesanHasil(r).teks, false); return; }
  if (d.terkunci_menit) { GE.st = {ada: false, terkunci_menit: d.terkunci_menit}; geGambar('', false); return; }
  b.disabled = false; el('geGalat').textContent = pesanHasil(r).teks;
}
async function geKirimUlang() {
  var b = el('geUlang'); b.disabled = true;
  var r = await ambil('email_ganti_kirim_ulang');
  if (r.kode_hasil === 'OK') { GE.st = r.data; geGambar('Kode baru dikirim.', true); return; }
  if (r.data && r.data.mulai_lagi) { GE.st = {ada: false, terkunci_menit: 0}; geGambar(pesanHasil(r).teks, false); return; }
  el('geGalat').textContent = pesanHasil(r).teks; GE.jeda = (r.data && r.data.jeda_detik) || 0; geDetak(); if (!GE.timer) { GE.timer = setInterval(geDetak, 1000); }
}
async function geBatal() { await ambil('email_ganti_batal'); GE.st = {ada: false, terkunci_menit: 0}; geGambar('', false); }
function geSelesai(baru, tukar) {
  geHenti(); GE.pre = '';
  if (tukar) {
    var lama = SAYA.email; SAYA.email = baru;
    el('isi').innerHTML = kepala('Ganti email') + '<div class="kartu"><h3>Email utama ditukar</h3><p>Email utama Anda sekarang ' + esc(baru) + '. ' + esc(lama) + ' menjadi email tambahan.</p>' +
      '<p>Anda tetap dapat masuk dengan kedua email. Pemberitahuan dikirim ke kedua alamat.</p><button onclick="tampilProfil()">Selesai</button></div>';
    return;
  }
  el('isi').innerHTML = kepala('Ganti email') + '<div class="kartu"><h3>Email berhasil diganti</h3><p>Email login Anda sekarang ' + esc(baru) + '.</p>' +
    '<p>Keluar, lalu masuk kembali dengan akun Google email baru. Pemberitahuan dikirim ke kedua alamat.</p><button onclick="keluar()">Keluar</button></div>';
}

/* ---------- T1.7a: Email login tambahan (CH-074) ---------- */
var ET = {st: null, timer: null, jeda: 0};
function etHenti() { if (ET.timer) { clearInterval(ET.timer); ET.timer = null; } }
async function etBuka(pesan) {
  muat('Memuat…');
  var r = await ambil('email_tambahan_status');
  if (r.kode_hasil !== 'OK') { el('isi').innerHTML = galatBox(r); return; }
  ET.st = r.data; etGambar(pesan || '', !!pesan);
}
function etKembali() { etHenti(); if (ASAL === 'lainnya') { kembaliAsal(); } else { tampilProfil(); } }
function etGambar(pesan, ok) {
  etHenti();
  var s = ET.st, h = kepala('Email login tambahan') + '<div class="kartu"><button class="s k" onclick="etKembali()">‹ Kembali</button>' +
    '<p>Dengan email tambahan, Anda dapat masuk ke akun TEMPS yang sama memakai akun Google lain. Notifikasi tetap dikirim ke email utama.</p>' +
    '<h4>Email utama</h4><div class="baris" style="cursor:default"><div class="grow"><b>' + esc(s.utama) + '</b></div></div>' +
    '<h4>Email tambahan (' + esc(s.daftar.length) + ' dari ' + esc(s.maks) + ')</h4>';
  if (!s.daftar.length) { h += '<p class="m">Belum ada email tambahan.</p>'; }
  s.daftar.forEach(function (x, i) {
    h += '<div class="baris" style="cursor:default;flex-wrap:wrap"><div class="grow" style="flex:1 1 100%;overflow-wrap:anywhere"><b>' + esc(x.email) + '</b></div>' +
      '<button class="s k" onclick="etJadikanUtama(' + i + ')">Jadikan utama</button><button class="s k" onclick="etHapusTanya(' + i + ')">Hapus</button></div>';
  });
  if (s.terkunci_menit > 0 && !s.ada) {
    h += '<h4>Tambah email</h4><p>Dikunci sementara. Terlalu banyak kode salah. Coba lagi dalam ' + esc(s.terkunci_menit) + ' menit.</p>';
  } else if (!s.ada) {
    if (s.daftar.length < s.maks) {
      h += '<h4>Tambah email</h4><label for="etBaru">Email baru <span>*</span></label><input id="etBaru" type="email" maxlength="100" autocomplete="off" placeholder="nama@gmail.com">' +
        '<div class="galat" id="etGalat" role="alert"></div><button id="etMulai" onclick="etMulai()">Kirim kode ke email baru</button>';
    } else {
      h += '<p class="m">Batas email tambahan tercapai. Hapus salah satu untuk menambah yang lain.</p><div class="galat" id="etGalat" role="alert"></div>';
    }
  } else {
    h += '<h4>Verifikasi email baru</h4><p>Masukkan kode yang dikirim ke email baru (' + esc(s.email_tujuan_samar) + '). Kode berlaku 10 menit. Periksa juga folder spam.</p>' +
      '<label for="etKode">Kode 6 angka <span>*</span></label><input id="etKode" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000">' +
      '<div class="galat" id="etGalat" role="alert"></div>' +
      '<button id="etOk" onclick="etKirimKode()">Verifikasi</button> <button class="s" id="etUlang" onclick="etKirimUlang()">Kirim ulang kode</button> <button class="s" onclick="etBatal()">Batalkan proses</button>';
  }
  h += '</div>';
  el('isi').innerHTML = h;
  if (pesan) { var g = el('etGalat'); if (g) { g.textContent = tt(pesan); g.style.color = ok ? 'var(--ok)' : ''; } }
  if (s.ada) { ET.jeda = Number(s.jeda_detik) || 0; etDetak(); ET.timer = setInterval(etDetak, 1000); }
}
function etDetak() {
  var b = el('etUlang');
  if (!b) { etHenti(); return; }
  if (ET.jeda > 0) { b.disabled = true; b.textContent = tt('Kirim ulang kode') + ' (' + ET.jeda + ')'; ET.jeda--; } else { b.disabled = false; b.textContent = tt('Kirim ulang kode'); etHenti(); }
}
async function etMulai() {
  var b = el('etMulai'), baru = (el('etBaru').value || '').trim(); el('etGalat').textContent = ''; el('etGalat').style.color = '';
  if (!baru) { el('etGalat').textContent = tt('Isi email baru'); return; }
  b.disabled = true;
  var r = await ambil('email_tambahan_mulai', {email_baru: baru});
  if (r.kode_hasil === 'OK') { ET.st = r.data; etGambar('Kode dikirim.', true); return; }
  b.disabled = false; el('etGalat').textContent = pesanHasil(r).teks;
}
async function etKirimKode() {
  var kode = (el('etKode').value || '').replace(/\s/g, ''); el('etGalat').textContent = ''; el('etGalat').style.color = '';
  if (!/^\d{6}$/.test(kode)) { el('etGalat').textContent = tt('Kode harus 6 angka'); return; }
  var b = el('etOk'); b.disabled = true;
  var r = await ambil('email_tambahan_kode', {kode: kode}), d = r.data || {};
  if (r.kode_hasil === 'OK' && d.selesai) { ET.st = d; ET.st.ada = false; etGambar('Email tambahan ditambahkan: ' + d.email_baru, true); return; }
  if (d.mulai_lagi) { etBuka(pesanHasil(r).teks); return; }
  if (d.terkunci_menit) { etBuka(); return; }
  b.disabled = false; el('etGalat').textContent = pesanHasil(r).teks;
}
async function etKirimUlang() {
  var b = el('etUlang'); b.disabled = true;
  var r = await ambil('email_tambahan_kirim_ulang');
  if (r.kode_hasil === 'OK') { ET.st = r.data; etGambar('Kode baru dikirim.', true); return; }
  if (r.data && r.data.mulai_lagi) { etBuka(pesanHasil(r).teks); return; }
  el('etGalat').textContent = pesanHasil(r).teks; ET.jeda = (r.data && r.data.jeda_detik) || 0; etDetak(); if (!ET.timer) { ET.timer = setInterval(etDetak, 1000); }
}
async function etBatal() { await ambil('email_tambahan_batal'); etBuka(); }
function etHapusTanya(i) {
  var x = ET.st.daftar[i]; if (!x) { return; }
  dlg('<h3>Hapus email tambahan?</h3><p>' + esc(x.email) + '</p><p class="m">Email ini tidak dapat lagi dipakai untuk masuk. Pemberitahuan dikirim ke email utama dan ke email ini.</p>' +
    '<div class="galat" id="etHGalat" role="alert"></div><button id="etHYa" onclick="etHapus(' + i + ')">Ya, hapus</button> <button class="s" onclick="tutupDlg()">Tidak</button>');
}
async function etHapus(i) {
  var x = ET.st.daftar[i], b = el('etHYa'); b.disabled = true;
  var r = await ambil('email_tambahan_hapus', {email: x.email});
  if (r.kode_hasil === 'OK') { tutupDlg(); etBuka('Email tambahan dihapus.'); return; }
  b.disabled = false; el('etHGalat').textContent = pesanHasil(r).teks;
}
// Jadikan utama = Ganti Email (dua kode); email baru diisikan, server mengenalinya sebagai tukar posisi
function etJadikanUtama(i) {
  var x = ET.st.daftar[i]; if (!x) { return; }
  etHenti(); GE.prefill = x.email; geBuka();
}

/* Administrator: hapus email tambahan orang lain */
function teHapusEmailTanya(pid, email) {
  var o = (TE.orang || []).filter(function (x) { return x.person_id === pid; })[0] || {};
  dlg('<h3>Hapus email tambahan?</h3><p>' + esc((o.nama || o.email || '') + ': ' + email) + '</p><p class="m">Pemberitahuan dikirim ke email utama dan ke email yang dihapus.</p>' +
    '<div class="galat" id="teGalat" role="alert"></div><button id="teHYa" data-p="' + esc(pid) + '" data-e="' + esc(email) + '" onclick="teHapusEmail(this)">Ya, hapus</button> <button class="s" onclick="tutupDlg()">Tidak</button>');
}
async function teHapusEmail(b) {
  b.disabled = true;
  var r = await ambil('email_tambahan_admin_hapus', {person_id: b.getAttribute('data-p'), email: b.getAttribute('data-e')});
  if (r.kode_hasil === 'OK') { tutupDlg(); tampilTautan(); return; }
  b.disabled = false; el('teGalat').textContent = pesanHasil(r).teks;
}

/* Administrator: tautkan email (jalur cadangan) */
var TE = {daftar: [], orang: []};
async function tampilTautan() {
  muat('Memuat…');
  var r = await ambil('email_tautan_daftar');
  if (r.kode_hasil !== 'OK') { el('isi').innerHTML = galatBox(r); return; }
  TE.daftar = r.data.daftar;
  var ro = await ambil('email_orang_daftar'); TE.orang = ro.kode_hasil === 'OK' ? ro.data.daftar : [];
  var h = kepala('Tautkan email') + '<div class="kartu"><button class="s k" onclick="tampilLainnya()">‹ Kembali</button> <button onclick="teForm()">Tautkan email baru</button>' +
    '<p class="m">Jalur cadangan bila pengguna kehilangan akses ke email lama. Pastikan identitasnya sudah diverifikasi di luar sistem. Tautan berlaku 24 jam; pemilik masuk dengan akun Google email baru, lalu memasukkan kode yang dikirim ke email baru (periksa juga folder spam).</p>';
  if (!TE.daftar.length) { h += '<p>Tidak ada tautan yang menunggu.</p>'; }
  TE.daftar.forEach(function (x, i) {
    h += '<div class="baris" style="cursor:default"><div class="grow"><b>' + esc(x.nama || x.email_lama) + '</b><div class="m">' + esc(x.email_lama + ' → ' + x.email_baru) + '</div>' +
      '<div class="m">' + esc('Alasan: ' + x.alasan) + '</div><div class="m">' + esc('Berlaku sekitar ' + x.berlaku_jam + ' jam lagi') + '</div></div>' +
      '<button class="s k" onclick="teBatalTanya(' + i + ')">Batalkan</button></div>';
  });
  h += '</div>';
  var adaTb = TE.orang.filter(function (o) { return o.tambahan && o.tambahan.length; });
  h += '<div class="kartu"><h3>Email login tambahan</h3><p class="m">Dipasang sendiri oleh pengguna. Administrator dapat menghapusnya bila akun diretas atau atas permintaan pengguna.</p>';
  if (!adaTb.length) { h += '<p>Belum ada email tambahan.</p>'; }
  adaTb.forEach(function (o) {
    h += '<div class="baris" style="cursor:default"><div class="grow"><b>' + esc(o.nama || o.email) + '</b><div class="m">' + esc('Utama: ' + o.email) + '</div>' +
      o.tambahan.map(function (e) { return '<div style="display:flex;align-items:center;gap:8px;margin-top:4px"><span>' + esc(e) + '</span><button class="s k" data-p="' + esc(o.person_id) + '" data-e="' + esc(e) + '" onclick="teHapusEmailTanya(this.getAttribute(\'data-p\'), this.getAttribute(\'data-e\'))">Hapus</button></div>'; }).join('') + '</div></div>';
  });
  el('isi').innerHTML = h + '</div>';
}
async function teForm() {
  var r = await ambil('email_orang_daftar');
  if (r.kode_hasil !== 'OK') { dlg(galatBox(r) + '<button class="s" onclick="tutupDlg()">Tutup</button>'); return; }
  TE.orang = r.data.daftar; TE.ketukan = uuid();
  var o = '<option value="">Pilih orang</option>' + TE.orang.map(function (x) { return '<option value="' + esc(x.person_id) + '">' + esc((x.nama || x.email) + ' · ' + x.email + (x.status === 'INACTIVE' ? ' (Inactive)' : '')) + '</option>'; }).join('');
  dlg('<h3>Tautkan email baru</h3><p class="m">Email lama tetap berlaku sampai pemilik memverifikasi email baru.</p>' +
    '<label for="teOrang">Orang <span>*</span></label><select id="teOrang">' + o + '</select>' +
    '<label for="teEmail">Email baru <span>*</span></label><input id="teEmail" type="email" maxlength="100" autocomplete="off" placeholder="nama@gmail.com">' +
    '<label for="teAlasan">Alasan dan cara verifikasi <span>*</span></label><textarea id="teAlasan" maxlength="200" rows="3" placeholder="Contoh: diverifikasi lewat telepon, KTP dicocokkan"></textarea>' +
    '<div class="galat" id="teGalat" role="alert"></div><button id="teSimpan" onclick="teSimpan()">Buat tautan</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
async function teSimpan() {
  var b = el('teSimpan'); el('teGalat').textContent = ''; b.disabled = true;
  var r = await ambil('email_tautkan', {person_id: el('teOrang').value, email_baru: (el('teEmail').value || '').trim(), alasan: (el('teAlasan').value || '').trim()});
  if (r.kode_hasil === 'OK') { tutupDlg(); tampilTautan(); return; }
  b.disabled = false; el('teGalat').textContent = pesanHasil(r).teks;
}
function teBatalTanya(i) {
  var x = TE.daftar[i]; if (!x) { return; }
  dlg('<h3>Batalkan tautan?</h3><p>' + esc((x.nama || x.email_lama) + ': ' + x.email_lama + ' → ' + x.email_baru) + '</p><div class="galat" id="teGalat" role="alert"></div>' +
    '<button id="teYa" onclick="teBatal(' + i + ')">Ya, batalkan</button> <button class="s" onclick="tutupDlg()">Tidak</button>');
}
async function teBatal(i) {
  var x = TE.daftar[i], b = el('teYa'); b.disabled = true;
  var r = await ambil('email_tautan_batal', {email_baru: x.email_baru});
  if (r.kode_hasil === 'OK') { tutupDlg(); tampilTautan(); return; }
  b.disabled = false; el('teGalat').textContent = pesanHasil(r).teks;
}

/* Pemilik email baru (belum terdaftar) menyelesaikan penautan */
var KL = {jeda: 0, timer: null};
function klHenti() { if (KL.timer) { clearInterval(KL.timer); KL.timer = null; } }
function tampilKlaim() {
  lihat('vDaftar'); klHenti();
  el('dfIsi').innerHTML = '<div class="kartu"><h3>Penautan email menunggu</h3><p class="m">' + esc('Masuk sebagai ' + SAYA.email) + '</p>' +
    '<p>Administrator menautkan email ini ke akun TEMPS yang sudah ada. Kirim kode verifikasi ke email ini untuk menyelesaikan penggantian.</p>' +
    '<div id="klKode" hidden><label for="klIn">Kode 6 angka <span>*</span></label><input id="klIn" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000"><button id="klOk" onclick="klVerifikasi()">Verifikasi</button></div>' +
    '<div class="galat" id="klGalat" role="alert"></div><button id="klKirim" onclick="klKirim()">Kirim kode</button></div>' +
    '<div class="kartu"><button class="s" onclick="tampilDaftar()">Bukan ini? Daftar sebagai pengguna baru</button></div><button class="s" onclick="keluar()">Keluar</button>';
}
function klDetak() {
  var b = el('klKirim');
  if (!b) { klHenti(); return; }
  if (KL.jeda > 0) { b.disabled = true; b.textContent = tt('Kirim ulang kode') + ' (' + KL.jeda + ')'; KL.jeda--; } else { b.disabled = false; b.textContent = tt('Kirim ulang kode'); klHenti(); }
}
async function klKirim() {
  var b = el('klKirim'); el('klGalat').textContent = ''; b.disabled = true;
  var r = await ambil('tautan_email_kirim');
  if (r.kode_hasil === 'OK') {
    el('klKode').hidden = false; el('klGalat').style.color = 'var(--ok)'; el('klGalat').textContent = tt('Kode dikirim ke ') + r.data.email_samar + '. ' + tt('Periksa juga folder spam.');
    KL.jeda = Number(r.data.jeda_detik) || 60; klHenti(); klDetak(); KL.timer = setInterval(klDetak, 1000); return;
  }
  el('klGalat').style.color = ''; el('klGalat').textContent = pesanHasil(r).teks;
  var j = (r.data && r.data.jeda_detik) || 0;
  if (j) { KL.jeda = j; klHenti(); klDetak(); KL.timer = setInterval(klDetak, 1000); } else { b.disabled = false; }
}
async function klVerifikasi() {
  var kode = (el('klIn').value || '').replace(/\s/g, ''); el('klGalat').style.color = ''; el('klGalat').textContent = '';
  if (!/^\d{6}$/.test(kode)) { el('klGalat').textContent = tt('Kode harus 6 angka'); return; }
  var b = el('klOk'); b.disabled = true;
  var r = await ambil('tautan_email_verifikasi', {kode: kode});
  if (r.kode_hasil === 'OK' && r.data && r.data.selesai) { klHenti(); mulaiUlang(); return; }
  b.disabled = false; el('klGalat').textContent = pesanHasil(r).teks;
}
