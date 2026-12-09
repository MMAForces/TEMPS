/* TEMPS-Web | js/app/42-aset-dokumen.js | Web 877 (CH-197, Modul 24) | 9 Des 2026 | STATUS: DRAF, tampilan menyusul
   Aset dokumen resmi untuk sertifikat dan paklaring (server: A_200_AsetDokumen):
   - Administrator: kartu "Logo dokumen" di Konfigurasi > Logo (logo perusahaan di kop PDF).
   - Staff: kartu "Penanda tangan" di Konfigurasi Staff (nama cetak, jabatan, kota, gambar tanda tangan milik sendiri).
   Aturan preload: aset_dok_lihat ada di CA_MENU, dipra-muat, dan kartu digambar dari cache lalu disinkron senyap; dialog selalu membaca isian dari layar. */
var ADK = {d: null, foto: '', hapus: false};
Object.assign(KAMUS, {'Profil penerbit dokumen': 'Document issuer profile', 'Nama perusahaan': 'Company name', 'Departemen': 'Department', 'Kode program Sertifikat Student': 'Student Certificate program code', 'Kode program Surat Paklaring': 'Employment Letter program code', 'Simpan sebagai versi baru': 'Save as new version',
  'Nama perusahaan, departemen, logo, dan kode program di sertifikat dan paklaring. Setiap perubahan menjadi versi baru dan hanya berlaku untuk dokumen yang terbit sesudahnya. Dokumen yang sudah terbit tidak berubah.': 'Company name, department, logo, and program code on certificates and employment letters. Every change becomes a new version and applies only to documents issued afterwards. Issued documents do not change.', 'Logo dokumen': 'Document logo', 'Penanda tangan': 'Signer', 'Belum ada logo dokumen': 'No document logo yet', 'Belum diatur': 'Not set',
  'Atur': 'Set up', 'Unggah logo': 'Upload logo', 'Ganti logo': 'Change logo', 'Hapus logo': 'Remove logo', 'Gambar tanda tangan': 'Signature image', 'Pilih gambar': 'Choose image',
  'Hapus gambar': 'Remove image', 'Nama cetak': 'Printed name', 'Belum ada gambar tanda tangan': 'No signature image yet', 'Simpan': 'Save', 'Batal': 'Cancel',
  'Nama penanda tangan wajib diisi': 'Signer name is required', 'Tersimpan': 'Saved'});
(function () {
  if (document.getElementById('adkCss')) { return; }
  var s = document.createElement('style'); s.id = 'adkCss';
  s.textContent = '.adk-pv{display:flex;align-items:center;justify-content:center;min-height:96px;border:1px dashed var(--line);border-radius:12px;background:rgba(255,255,255,.5);margin:8px 0;padding:8px}' +
    '.adk-pv img{max-width:100%;max-height:120px;object-fit:contain}.adk-f{display:grid;gap:10px;margin:8px 0}.adk-f label{display:block;font-size:13px;margin-bottom:2px}.adk-f input[type=text]{width:100%;min-height:40px}' +
    '.adk-b{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px}.adk-b button{min-height:44px}';
  document.head.appendChild(s);
})();

/* Gambar dikecilkan di peramban; PNG transparan dipertahankan. maks = sisi terpanjang (px). */
function kecilkanAset(f, maks, sukses, gagal) {
  if (!f) { return; }
  if (!/^image\/(jpeg|png)$/.test(f.type)) { gagal(tt('Gambar harus JPEG atau PNG')); return; }
  var rd = new FileReader();
  rd.onload = function () {
    var im = new Image();
    im.onload = function () {
      var k = Math.min(1, maks / Math.max(im.width, im.height)), w = Math.max(1, Math.round(im.width * k)), h = Math.max(1, Math.round(im.height * k));
      var c = document.createElement('canvas'), x = c.getContext('2d'); c.width = w; c.height = h; x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, w, h);
      var u = c.toDataURL('image/png');
      if (u.length > 440000) { gagal(tt('Gambar terlalu besar; pilih gambar lain')); return; }
      sukses(u);
    };
    im.onerror = function () { gagal(tt('Berkas bukan gambar yang sah')); };
    im.src = rd.result;
  };
  rd.readAsDataURL(f);
}
Object.assign(KAMUS, {'Gambar harus JPEG atau PNG': 'Image must be JPEG or PNG', 'Gambar terlalu besar; pilih gambar lain': 'Image too large; choose another', 'Berkas bukan gambar yang sah': 'Not a valid image file'});

/* Data aset (logo + profil penanda tangan sendiri). Dipakai kartu dan pembuat PDF. */
async function adkData() {
  var r = await ambil('aset_dok_lihat', {}, {cache: true});
  if (r && r.kode_hasil === 'OK') { ADK.d = r.data; }
  return ADK.d;
}
function adkCache() { var c = CA[caKunci('aset_dok_lihat', {})]; return c && c.r && c.r.kode_hasil === 'OK' ? c.r.data : null; }

/* ---------- Administrator: logo dokumen ---------- */
async function adkLogoMuat() {
  var w = el('adkLogo'); if (!w) { return; }
  var c = adkCache(); if (c) { ADK.d = c; adkLogoGambar(); } else { w.innerHTML = skKartu(skB('40%', 18) + skB('100%', 40, ';margin:8px 0') + skB('100%', 40, ';margin:8px 0') + skB('100%', 96, ';margin:8px 0')); }
  var r = await ambil('aset_dok_lihat', {});
  if (!el('adkLogo')) { return; }
  if (r.kode_hasil !== 'OK') { if (!ADK.d) { el('adkLogo').innerHTML = '<div class="kartu"><p class="m">' + esc(pesanHasil(r).teks) + '</p></div>'; } return; }
  var baru = JSON.stringify([r.data.logo, r.data.penerbit]), tua = ADK.d ? JSON.stringify([ADK.d.logo, ADK.d.penerbit]) : '';
  ADK.d = r.data; if (baru !== tua || el('adkLogo').querySelector('.sk')) { adkLogoGambar(); }
}
function adkLogoGambar() {
  var w = el('adkLogo'), pe = ADK.d && ADK.d.penerbit, l = ADK.d && ADK.d.logo; if (!w || !pe) { return; }
  w.innerHTML = '<div class="kartu"><h3>' + esc(tt('Profil penerbit dokumen')) + '</h3>' +
    '<p class="m">' + esc(tt('Nama perusahaan, departemen, logo, dan kode program di sertifikat dan paklaring. Setiap perubahan menjadi versi baru dan hanya berlaku untuk dokumen yang terbit sesudahnya. Dokumen yang sudah terbit tidak berubah.')) + '</p>' +
    '<div class="adk-f"><div><label for="ppNama">' + esc(tt('Nama perusahaan')) + '</label><input id="ppNama" maxlength="80" value="' + esc(pe.nama_perusahaan || '') + '"></div>' +
    '<div><label for="ppDept">' + esc(tt('Departemen')) + '</label><input id="ppDept" maxlength="80" value="' + esc(pe.departemen || '') + '"></div>' +
    '<div><label for="ppKs">' + esc(tt('Kode program Sertifikat Student')) + '</label><input id="ppKs" maxlength="40" value="' + esc(pe.kode_program_student || '') + '" style="text-transform:uppercase"></div>' +
    '<div><label for="ppKp">' + esc(tt('Kode program Surat Paklaring')) + '</label><input id="ppKp" maxlength="40" value="' + esc(pe.kode_program_paklaring || '') + '" style="text-transform:uppercase"></div></div>' +
    '<div class="adk-pv" id="ppLogo">' + (l && l.ada && l.gambar ? '<img alt="" src="' + esc(l.gambar) + '">' : '<span class="m">' + esc(tt('Belum ada logo dokumen')) + '</span>') + '</div>' +
    '<input type="file" id="adkLgIn" accept="image/jpeg,image/png" hidden onchange="adkLogoPilih(this)">' +
    '<div class="adk-b"><button type="button" class="s" onclick="el(\'adkLgIn\').value=\'\'; el(\'adkLgIn\').click()">' + esc(tt(l && l.ada ? 'Ganti logo' : 'Unggah logo')) + '</button>' +
    '<button type="button" id="ppSimpan" onclick="adkPenerbitSimpan()">' + esc(tt('Simpan sebagai versi baru')) + '</button></div><div class="galat" id="ppGalat"></div></div>';
  ADK.foto = '';
}
function adkLogoPilih(inp) {   // logo hanya dipilih dan ditampilkan; baru tersimpan saat "Simpan sebagai versi baru"
  var f = inp.files && inp.files[0]; if (!f) { return; }
  kecilkanAset(f, 420, function (u) { ADK.foto = u; var p = el('ppLogo'); if (p) { p.innerHTML = '<img alt="" src="' + esc(u) + '">'; } },
    function (m) { var g = el('ppGalat'); if (g) { g.textContent = m; } });
}
async function adkPenerbitSimpan() {
  var v = function (id) { return (el(id).value || '').trim(); };
  var d = {nama_perusahaan: v('ppNama'), departemen: v('ppDept'), kode_program_student: v('ppKs').toUpperCase(), kode_program_paklaring: v('ppKp').toUpperCase()};
  if (ADK.foto) { d.foto = ADK.foto; }
  el('ppSimpan').disabled = true; el('ppGalat').textContent = '';
  var r = await tulisAman('aset_dok_penerbit_simpan', d), m = pesanHasil(r);
  if (m.ok) { ADK.d = null; ADK.foto = ''; adkLogoMuat(); } else { el('ppGalat').textContent = m.teks; el('ppSimpan').disabled = false; }
}

/* ---------- Staff: penanda tangan ---------- */
async function ttdMuat() {
  var w = el('ttdWadah'); if (!w) { return; }
  var c = adkCache(); if (c) { ADK.d = c; ttdGambar(); } else { w.innerHTML = skKartu(skB('40%', 18) + skB('100%', 70, ';margin:8px 0')); }
  var r = await ambil('aset_dok_lihat', {});
  if (!el('ttdWadah')) { return; }
  if (r.kode_hasil !== 'OK') { if (!ADK.d) { el('ttdWadah').innerHTML = '<div class="kartu kel"><p class="m">' + esc(pesanHasil(r).teks) + '</p></div>'; } return; }
  var baru = JSON.stringify(r.data.penanda), tua = ADK.d ? JSON.stringify(ADK.d.penanda) : '';
  ADK.d = r.data; if (baru !== tua || el('ttdWadah').querySelector('.sk')) { ttdGambar(); }
}
function ttdGambar() {
  var w = el('ttdWadah'), p = ADK.d && ADK.d.penanda; if (!w || !p) { return; }
  var ada = p.ada, g = p.ttd && p.ttd.ada && p.ttd.gambar;
  w.innerHTML = '<div class="kartu kel"><div class="kel-h"><span class="kel-i">' + ikon('konfigurasi') + '</span><h3>' + esc(tt('Penanda tangan')) + '</h3></div>' +
    '<p class="m">Dipakai saat Anda menerbitkan sertifikat dan surat paklaring.</p>' +
    (ada ? '<div><b>' + esc(p.nama_cetak) + '</b><div class="m">' + esc([p.jabatan, p.kota].filter(Boolean).join(' · ') || '—') + '</div></div>' : '<div class="m">' + esc(tt('Belum diatur')) + '</div>') +
    '<div class="adk-pv">' + (g ? '<img alt="" src="' + esc(p.ttd.gambar) + '">' : '<span class="m">' + esc(tt('Belum ada gambar tanda tangan')) + '</span>') + '</div>' +
    '<div class="adk-b"><button type="button" onclick="ttdForm()">' + esc(tt('Atur')) + '</button></div></div>';
}
function ttdForm() {
  var p = (ADK.d && ADK.d.penanda) || {}, pf = (ADK.d && ADK.d.profil) || {}, g = p.ttd && p.ttd.ada && p.ttd.gambar;
  ADK.foto = ''; ADK.hapus = false;
  dlg('<h3>' + esc(tt('Penanda tangan')) + '</h3><div class="adk-f">' +
    '<div><label for="ttNama">' + esc(tt('Nama cetak')) + '</label><input id="ttNama" type="text" maxlength="120" value="' + esc(p.nama_cetak || pf.nama || (SAYA && SAYA.nama) || '') + '"></div>' +
    '<div><label for="ttJab">' + esc(tt('Jabatan')) + '</label><input id="ttJab" type="text" maxlength="120" value="' + esc(p.jabatan || pf.jabatan || '') + '"></div>' +
    '<div><label for="ttKota">' + esc(tt('Kota')) + '</label><input id="ttKota" type="text" maxlength="80" value="' + esc(p.kota || '') + '"></div></div>' +
    '<div><label>' + esc(tt('Gambar tanda tangan')) + '</label><div class="adk-pv" id="ttPv">' + (g ? '<img alt="" src="' + esc(p.ttd.gambar) + '">' : '<span class="m">' + esc(tt('Belum ada gambar tanda tangan')) + '</span>') + '</div>' +
    '<input type="file" id="ttIn" accept="image/jpeg,image/png" hidden onchange="ttdPilih(this)"><div class="adk-b"><button type="button" class="s" onclick="el(\'ttIn\').value=\'\'; el(\'ttIn\').click()">' + esc(tt('Pilih gambar')) + '</button>' +
    '<button type="button" class="s" onclick="ttdBuangGambar()">' + esc(tt('Hapus gambar')) + '</button></div><p class="m">Foto tanda tangan di kertas putih atau PNG transparan. Dikecilkan otomatis.</p></div>' +
    '<div class="galat" id="ttGalat"></div><div class="adk-b"><button id="ttKirim" onclick="ttdKirim()">' + esc(tt('Simpan')) + '</button><button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button></div>');
}
function ttdPilih(inp) {
  var f = inp.files && inp.files[0]; if (!f) { return; }
  kecilkanAset(f, 500, function (u) { ADK.foto = u; ADK.hapus = false; var v = el('ttPv'); if (v) { v.innerHTML = '<img alt="" src="' + esc(u) + '">'; } },
    function (m) { var g = el('ttGalat'); if (g) { g.textContent = m; } });
}
function ttdBuangGambar() { ADK.foto = ''; ADK.hapus = true; var v = el('ttPv'); if (v) { v.innerHTML = '<span class="m">' + esc(tt('Belum ada gambar tanda tangan')) + '</span>'; } }
async function ttdKirim() {
  var v = function (id) { var e = el(id); return e ? String(e.value || '').trim() : ''; };
  if (!v('ttNama')) { el('ttGalat').textContent = tt('Nama penanda tangan wajib diisi'); return; }
  el('ttKirim').disabled = true; el('ttGalat').textContent = '';
  var data = {nama_cetak: v('ttNama'), jabatan: v('ttJab'), kota: v('ttKota')}; if (ADK.foto) { data.foto = ADK.foto; } else if (ADK.hapus) { data.hapus_foto = true; }
  var r = await tulisAman('aset_dok_ttd_simpan', data), m = pesanHasil(r);
  if (m.ok) { ADK.foto = ''; ADK.hapus = false; ADK.d = null; tutupDlg(); ttdMuat(); } else { el('ttGalat').textContent = m.teks; el('ttKirim').disabled = false; }
}
