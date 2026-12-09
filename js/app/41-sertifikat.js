/* TEMPS-Web | js/app/41-sertifikat.js | Web 875 (CH-196, Modul 24) | 9 Des 2026 | STATUS: DRAF, tampilan menyusul (CH-197: logo dan tanda tangan dari 42-aset-dokumen.js, kota tersimpan di penanda_tangan_json)
   Sertifikat Student dan Surat Paklaring: tab "Sertifikat" di menu Performance, HANYA untuk Staff pengampu (hak dijaga server: aksi sertifikat_daftar dan sertifikat_terbitkan).
   Pilihan B (TD24 Revisi): PDF dan QR digambar di peramban (jsPDF + qrcode-generator, dimuat dari cdnjs saat dibutuhkan). Server hanya menyimpan catatan resmi, nomor, kode verifikasi dan hash.
   Aturan preload: sertifikat_daftar ada di CA_MENU dan dipra-muat (tingkat 5, khusus Staff); layar dari cache seketika lalu disinkron senyap; kerangka hanya bila belum ada cache; dialog membaca isian langsung dari layar.
   Yang BELUM ada (tercatat di catatan rilis): gambar tanda tangan dan logo (kolom kosong dicetak sebagai garis), badge/Recognition/Improvement Raport (menunggu T3.7), isi_json beku di server. */
var SRT = {d: null, sibuk: '', pend: null};
Object.assign(KAMUS, {'Koneksi lambat': 'Slow connection', 'Penerbitan mungkin sudah tercatat. Cek daftar: bila sudah berstatus Terbit, tekan Unduh PDF. Jangan menerbitkan ulang sebelum memeriksa.': 'The issue may already be recorded. Check the list: if it shows Issued, press Download PDF. Do not issue again before checking.', 'Sertifikat': 'Certificates', 'Pratinjau': 'Preview', 'Pratinjau PDF': 'Preview PDF', 'Terbitkan': 'Issue', 'Unduh PDF': 'Download PDF', 'Sudah terbit': 'Already issued',
  'Belum lengkap': 'Incomplete', 'Siap diterbitkan': 'Ready to issue', 'Dicabut': 'Revoked', 'Terbit': 'Issued', 'Tidak ada anggota yang bisa diterbitkan dokumennya.': 'No members to issue documents for.',
  'Surat Paklaring': 'Employment Certificate', 'Sertifikat Student': 'Student Certificate', 'Nama tercetak': 'Printed name', 'Institusi': 'Institution', 'Jabatan': 'Position',
  'Mulai': 'Start', 'Selesai': 'End', 'Tanggal terbit': 'Issue date', 'Kota': 'City', 'Unit / Group': 'Unit / Group', 'Nama penanda tangan': 'Signer name', 'Jabatan penanda tangan': 'Signer position',
  'Nomor dikunci saat terbit dan tidak bisa diubah. Lanjutkan menerbitkan?': 'The number is locked once issued and cannot be changed. Continue?', 'Ya, terbitkan': 'Yes, issue', 'Kembali': 'Back',
  'Tidak dapat menerbitkan': 'Cannot issue', 'Tidak dapat membuat PDF': 'Cannot create PDF', 'Membuat PDF…': 'Creating PDF…', 'Menerbitkan…': 'Issuing…', 'Buka di tab baru': 'Open in new tab',
  'Lengkapi nama, tanggal mulai, selesai, dan tanggal terbit.': 'Please fill in the name, start, end, and issue dates.', 'Dokumen aktif': 'Active documents', 'Tarik': 'Withdraw', 'Tarik dokumen': 'Withdraw document', 'Alasan (wajib)': 'Reason (required)', 'Isi alasan minimal 5 huruf.': 'Enter a reason of at least 5 letters.',
  'Dokumen yang ditarik tidak berlaku lagi dan halaman verifikasinya menampilkan Dicabut. Nomornya bisa dipakai lagi oleh dokumen pengganti.': 'A withdrawn document is no longer valid and its verification page shows Revoked. Its number can be reused by the replacement.', 'Catatan dokumen ini tidak cocok dengan hash. PDF tidak dibuat.': 'This document record does not match its hash. No PDF was created.'});
(function () {
  if (document.getElementById('srtCss')) { return; }
  var s = document.createElement('style'); s.id = 'srtCss';
  s.textContent = '.srt-b{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px}.srt-b button{min-height:44px}' +
    '.srt-d{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px;padding-top:8px;border-top:1px solid var(--line)}' +
    '.srt-f{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin:8px 0}.srt-f label{display:block;font-size:13px;margin-bottom:2px}.srt-f input{width:100%;min-height:40px}' +
    '.srt-pv{width:100%;height:60vh;border:1px solid var(--line);border-radius:12px;margin-top:8px;background:#fff}';
  document.head.appendChild(s);
})();

/* ---------- Layar daftar ---------- */
function sertRangka() {
  var k = '', i;
  for (i = 0; i < 3; i++) { k += skKartu('<div class="sk-hd" style="margin-bottom:8px">' + skB('38%', 18) + '<span class="sk-sp"></span>' + skB('86px', 24, ';border-radius:12px') + '</div>' + skB('56%', 12, ';margin:6px 0') + skB('120px', 44, ';border-radius:14px;margin:8px 0 0')); }
  return k;
}
async function sertMuat() {
  if (!khStaff()) { return sertSayaMuat(); }
  var w = el('skpWadah'); if (!w) { return; }
  adkData();   // hangatkan profil penanda tangan + logo (untuk isian awal dan PDF)
  var c = CA[caKunci('sertifikat_daftar', {})];
  if (c && c.r && c.r.kode_hasil === 'OK') { SRT.d = c.r.data; sertGambar(); }
  else if (SRT.d) { sertGambar(); }
  else { w.innerHTML = sertRangka(); }
  var r = await ambil('sertifikat_daftar', {});
  if (!el('skpWadah') || SKP.jenis !== 'SERTIFIKAT') { return; }
  if (r.kode_hasil !== 'OK') { if (!SRT.d) { el('skpWadah').innerHTML = '<div class="kartu"><p class="m">' + esc(pesanHasil(r).teks) + '</p></div>'; } return; }
  var baru = JSON.stringify(r.data), tua = SRT.d ? JSON.stringify(SRT.d) : '';
  SRT.d = r.data; if (baru !== tua || el('skpWadah').querySelector('.sk') || !el('skpWadah').children.length) { sertGambar(); }
}
function sertAdaTerbit(b) { return (b.dokumen || []).some(function (d) { return d.status === 'TERBIT' && d.masa_peran === b.masa_peran; }); }
function sertGambar() {
  var w = el('skpWadah'), d = SRT.d; if (!w || !d) { return; }
  if (!d.baris || !d.baris.length) { w.innerHTML = '<div class="kartu"><h3 style="margin:0 0 4px">' + esc(tt('Sertifikat')) + '</h3><p class="m">' + esc(tt('Tidak ada anggota yang bisa diterbitkan dokumennya.')) + '</p></div>'; return; }
  w.innerHTML = d.baris.map(function (b, i) {
    var st = b.jenis === 'STUDENT', terbit = sertAdaTerbit(b);
    var chip = terbit ? '<span class="pn-chip pn-k2">' + esc(tt('Sudah terbit')) + '</span>' : (b.siap ? '<span class="pn-chip pn-k2">' + esc(tt('Siap diterbitkan')) + '</span>' : '<span class="pn-chip pn-k1">' + esc(tt('Belum lengkap')) + '</span>');
    var dok = (b.dokumen || []).map(function (x, j) {
      return '<div class="srt-d"><div class="grow"><b>' + esc(x.nomor) + '</b><div class="m">' + esc(x.tanggal_terbit) + ' · ' + esc(x.kode) + '</div></div>' +
        '<span class="pn-chip ' + (x.status === 'TERBIT' ? 'pn-k2' : 'pn-k0') + '">' + esc(tt(x.status === 'TERBIT' ? 'Terbit' : 'Dicabut')) + '</span>' +
        (x.status === 'TERBIT' ? '<button type="button" class="s" onclick="sertUnduh(' + i + ',' + j + ')">' + esc(tt('Unduh PDF')) + '</button><button type="button" class="s" onclick="sertTarikDlg(' + i + ',' + j + ')">' + esc(tt('Tarik')) + '</button>' : '') + '</div>';
    }).join('');
    return '<div class="kartu"><div class="sk-hd" style="margin-bottom:4px"><b>' + esc(b.nama) + '</b><span class="sk-sp"></span>' + chip + '</div>' +
      '<div class="m">' + esc(tt(st ? 'Sertifikat Student' : 'Surat Paklaring')) + ' · ' + esc(b.isi.mulai || '–') + ' → ' + esc(b.isi.selesai || '–') + (b.status_akun ? ' · ' + esc(b.status_akun) : '') + '</div>' +
      (b.kurang && b.kurang.length ? '<div class="m" style="margin-top:4px">' + esc(b.kurang.join('; ')) + '</div>' : '') +
      (terbit ? '' : '<div class="srt-b"><button type="button" onclick="sertForm(' + i + ')">' + esc(tt('Pratinjau')) + ' / ' + esc(tt('Terbitkan')) + '</button></div>') + dok + '</div>';
  }).join('');
}

/* ---------- Dialog isian ---------- */
function sertIn(id, label, nilai, tipe, ph) { return '<div><label for="' + id + '">' + esc(tt(label)) + '</label><input id="' + id + '" type="' + (tipe || 'text') + '" value="' + esc(nilai || '') + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : '') + '></div>'; }
function sertForm(i) {
  var b = SRT.d.baris[i], x = b.isi, st = b.jenis === 'STUDENT', pn0 = (ADK.d && ADK.d.penanda) || {}, pf = (ADK.d && ADK.d.profil) || {}, pn = Object.assign({}, pn0, {nama_cetak: sertNamaAwal(pn0.nama_cetak, pf.nama), jabatan: pn0.jabatan || pf.jabatan || ''});
  var h = '<h3>' + esc(tt(st ? 'Sertifikat Student' : 'Surat Paklaring')) + '</h3><div class="srt-f">' +
    sertIn('sfNama', 'Nama tercetak', x.nama) +
    (st ? sertIn('sfInst', 'Institusi', x.institusi) + sertIn('sfNim', 'NIM', x.nim) : sertIn('sfJab', 'Jabatan', x.jabatan)) +
    sertIn('sfMulai', 'Mulai', x.mulai, 'date') + sertIn('sfSelesai', 'Selesai', x.selesai, 'date') + sertIn('sfTerbit', 'Tanggal terbit', rkIsoHariIni(), 'date') +
    sertIn('sfKota', 'Kota', pn.kota) + sertIn('sfGrup', 'Unit / Group', 'Corporate Development Group') +
    sertIn('sfTtdN', 'Nama penanda tangan', pn.nama_cetak) + sertIn('sfTtdJ', 'Jabatan penanda tangan', pn.jabatan) + '</div>' +
    (pn0.nama_cetak ? '' : '<p class="m">Atur nama, jabatan, kota, dan gambar tanda tangan Anda di menu Konfigurasi agar terisi otomatis.</p>') +
    '<div class="srt-b"><button type="button" class="s" id="sfBPrev" onclick="sertPratinjau(' + i + ')">' + esc(tt('Pratinjau PDF')) + '</button>' +
    '<button type="button" id="sfBTerbit" onclick="sertKonfirmasi(' + i + ')">' + esc(tt('Terbitkan')) + '</button><button type="button" class="s" onclick="tutupDlg()">' + esc(tt('Tutup')) + '</button></div><div id="sfPrev"></div>';
  dlg(h);
}
function sertBaca(i) {   // isi dari layar -> {isi, meta} atau null bila belum lengkap
  var b = SRT.d.baris[i], st = b.jenis === 'STUDENT', v = function (id) { var e = el(id); return e ? String(e.value || '').trim() : ''; };
  var isi = JSON.parse(JSON.stringify(b.isi));
  isi.nama = v('sfNama'); isi.mulai = v('sfMulai'); isi.selesai = v('sfSelesai');
  if (st) { isi.institusi = v('sfInst'); isi.nim = v('sfNim'); } else { isi.jabatan = v('sfJab'); isi.masa_kerja = sertMasaKerja(isi.mulai, isi.selesai); }
  var meta = {jenis: b.jenis, person_id: b.person_id, tanggal_terbit: v('sfTerbit'), kota: v('sfKota'), group: v('sfGrup'), penanda: (v('sfTtdN') || v('sfKota')) ? [{nama: v('sfTtdN'), jabatan: v('sfTtdJ'), kota: v('sfKota')}] : []};
  if (!isi.nama || !isi.mulai || !isi.selesai || !meta.tanggal_terbit || isi.selesai < isi.mulai) { return null; }
  return {isi: isi, meta: meta};
}

/* ---------- Data untuk PDF: penerbit dan tanda tangan ---------- */
async function sertDataLayar(o) {   // pratinjau dan terbit baru: profil penerbit AKTIF + tanda tangan Staff dari layar
  var ak = null; try { ak = await adkData(); } catch (e) { ak = null; }
  var pe = (ak && ak.penerbit) || {}, pn = (ak && ak.penanda) || {};
  o.penerbit = {nama_perusahaan: pe.nama_perusahaan, departemen: pe.departemen, logo: (ak && ak.logo && ak.logo.gambar) || ''};
  var p0 = o.penanda && o.penanda[0];
  if (p0 && pn.ada && pn.ttd && pn.ttd.gambar && (p0.nama === pn.nama_cetak || p0.nama === ((ak && ak.profil) || {}).nama)) { o.penanda = [Object.assign({}, p0, {ttd_data: pn.ttd.gambar})]; }   // gambar hanya bila nama sama dengan nama tersimpan
  return o;
}
function sertNamaAwal(tersimpan, lengkap) {   // nama tersimpan dipakai bila memuat nama lengkap profil (mis. dengan gelar); selain itu nama lengkap profil
  var t = String(tersimpan || '').trim(), l = String(lengkap || '').trim();
  return (t && l && t.toLowerCase().indexOf(l.toLowerCase()) >= 0) ? t : (l || t);
}
function sertNomorPerkiraan(meta) {   // perkiraan dari server (sertifikat_daftar); hanya bila tahun terbit = tahun berjalan
  var nb = SRT.d && SRT.d.nomor_berikut, th = String(SRT.d && SRT.d.hari || '').substring(0, 4);
  return nb && nb[meta.jenis] && String(meta.tanggal_terbit).substring(0, 4) === th ? nb[meta.jenis] : '';
}
function sertMasaKerja(a, b) {
  var m1 = /^(\d{4})-(\d{2})-(\d{2})/.exec(a || ''), m2 = /^(\d{4})-(\d{2})-(\d{2})/.exec(b || ''); if (!m1 || !m2) { return ''; }
  var n = (m2[1] - m1[1]) * 12 + (m2[2] - m1[2]) - (Number(m2[3]) < Number(m1[3]) ? 1 : 0); if (n < 0) { return ''; }
  var th = Math.floor(n / 12), bl = n % 12, o = []; if (th) { o.push(th + ' tahun'); } if (bl) { o.push(bl + ' bulan'); }
  return o.length ? o.join(' ') : 'kurang dari 1 bulan';
}
async function sertPratinjau(i) {
  var a = sertBaca(i), p = el('sfPrev'); if (!p) { return; }
  if (!a) { p.innerHTML = '<p class="m">' + esc(tt('Lengkapi nama, tanggal mulai, selesai, dan tanggal terbit.')) + '</p>'; return; }
  p.innerHTML = '<p class="m">' + esc(tt('Membuat PDF…')) + '</p>';
  try {
    var doc = await sertPdf(await sertDataLayar({jenis: a.meta.jenis, isi: a.isi, nomor: sertNomorPerkiraan(a.meta), perkiraan: true, kode: '', tanggal_terbit: a.meta.tanggal_terbit, kota: a.meta.kota, group: a.meta.group, penanda: a.meta.penanda, pratinjau: true}));
    var url = URL.createObjectURL(doc.output('blob'));
    if (el('sfPrev')) { el('sfPrev').innerHTML = '<iframe class="srt-pv" src="' + url + '" title="' + esc(tt('Pratinjau PDF')) + '"></iframe><p class="m"><a href="' + url + '" target="_blank" rel="noopener">' + esc(tt('Buka di tab baru')) + '</a></p>'; }
  } catch (e) { if (el('sfPrev')) { el('sfPrev').innerHTML = '<p class="m">' + esc(tt('Tidak dapat membuat PDF')) + ': ' + esc(e.message) + '</p>'; } }
}
function sertKonfirmasi(i) {
  SRT.pend = sertBaca(i);   // isian dibaca SEKARANG: layar konfirmasi menggantikan isi dialog
  if (!SRT.pend) { var p = el('sfPrev'); if (p) { p.innerHTML = '<p class="m">' + esc(tt('Lengkapi nama, tanggal mulai, selesai, dan tanggal terbit.')) + '</p>'; } return; }
  dlgLanjut('<h3>' + esc(tt('Terbitkan')) + '</h3><p class="m">' + esc(tt('Nomor dikunci saat terbit dan tidak bisa diubah. Lanjutkan menerbitkan?')) + '</p>' +
    '<div class="srt-b"><button type="button" id="sfBYa" onclick="sertTerbit(' + i + ')">' + esc(tt('Ya, terbitkan')) + '</button><button type="button" class="s" onclick="dlgKembali()">' + esc(tt('Kembali')) + '</button></div>');
}

/* ---------- Terbit dan unduh ---------- */
async function sertTerbit(i) {
  if (SRT.sibuk) { return; }
  var a = SRT.pend; SRT.pend = null;
  if (!a) { dlgKembali(); return; }
  SRT.sibuk = 'terbit'; var b = el('sfBYa'); if (b) { b.disabled = true; b.textContent = tt('Menerbitkan…'); }
  var masa = a.isi.mulai + '..' + a.isi.selesai, r;
  try {
    r = await panggil('sertifikat_terbitkan', {jenis: a.meta.jenis, person_id: a.meta.person_id, masa_peran: masa, tanggal_terbit: a.meta.tanggal_terbit, nama_cetak: a.isi.nama, group_cetak: a.meta.group, penanda_tangan: a.meta.penanda, isi: a.isi}, {tanpaUlang: true, batasMs: 150000});
  } catch (e) { r = {kode_hasil: 'GALAT_JARINGAN', data: {alasan: e.message}}; }
  SRT.sibuk = '';
  if (r && r.kode_hasil === 'GALAT_JARINGAN') {   // koneksi putus/lambat: penerbitan bisa saja sudah tercatat di server, jadi cek daftar dan jangan menyuruh mengulang buta
    SRT.d = null; if (SKP.jenis === 'SERTIFIKAT') { sertMuat(); }
    pjInfoDlg(tt('Koneksi lambat'), tt('Penerbitan mungkin sudah tercatat. Cek daftar: bila sudah berstatus Terbit, tekan Unduh PDF. Jangan menerbitkan ulang sebelum memeriksa.')); return;
  }
  if (!r || r.kode_hasil !== 'OK') { pjInfoDlg(tt('Tidak dapat menerbitkan'), pesanHasil(r).teks); return; }
  try {
    var doc = await sertPdf(await sertDataLayar({jenis: a.meta.jenis, isi: r.data.isi || a.isi, nomor: r.data.nomor, kode: r.data.kode, tanggal_terbit: a.meta.tanggal_terbit, kota: a.meta.kota, group: a.meta.group, penanda: a.meta.penanda}));
    doc.save(sertNamaBerkas(a.meta.jenis, a.isi.nama));
  } catch (e) { pjInfoDlg(tt('Tidak dapat membuat PDF'), e.message); }
  tutupDlg(); SRT.d = null; if (SKP.jenis === 'SERTIFIKAT') { sertMuat(); }
}
async function sertUnduh(i, j) {   // dokumen terbit: PDF digambar dari SALINAN BEKU di server (isi, penerbit, penanda saat terbit). Dokumen lama tanpa salinan: dari catatan + profil aktif.
  var b = SRT.d.baris[i], x = b.dokumen[j], r = null;
  try { r = await panggil('sertifikat_verifikasi', {kode: x.kode}); } catch (e) { r = null; }
  try {
    var doc;
    if (r && r.kode_hasil === 'OK' && r.data && r.data.status === 'TERBIT' && r.data.salinan) {
      var v = r.data;
      doc = await sertPdf({jenis: v.jenis, isi: v.isi, nomor: v.nomor, kode: x.kode, tanggal_terbit: v.tanggal_terbit, kota: (v.penanda[0] || {}).kota || '', group: x.group_cetak || '', penanda: v.penanda, penerbit: v.penerbit});
    } else if (r && r.kode_hasil === 'OK' && r.data && r.data.status === 'TIDAK_SAH') {
      pjInfoDlg(tt('Tidak dapat membuat PDF'), tt('Catatan dokumen ini tidak cocok dengan hash. PDF tidak dibuat.')); return;
    } else {
      var isi = JSON.parse(JSON.stringify(b.isi)), m = String(x.masa_peran || '').split('..');
      if (m.length === 2) { isi.mulai = m[0]; isi.selesai = m[1]; if (b.jenis !== 'STUDENT') { isi.masa_kerja = sertMasaKerja(m[0], m[1]); } }
      isi.nama = x.nama_cetak || isi.nama;
      if (b.jenis === 'STUDENT') { if (x.skor_akhir !== null && x.skor_akhir !== undefined) { isi.skor = x.skor_akhir; } if (x.jumlah_bulan !== null && x.jumlah_bulan !== undefined) { isi.jumlah_bulan = x.jumlah_bulan; } }
      doc = await sertPdf(await sertDataLayar({jenis: b.jenis, isi: isi, nomor: x.nomor, kode: x.kode, tanggal_terbit: x.tanggal_terbit, kota: ((x.penanda_tangan && x.penanda_tangan[0]) || {}).kota || '', group: x.group_cetak || '', penanda: x.penanda_tangan || []}));
    }
    doc.save(sertNamaBerkas(b.jenis, (doc.getProperties().title || '').replace(/^(Sertifikat|Paklaring) /, '') || b.isi.nama));
  } catch (e) { pjInfoDlg(tt('Tidak dapat membuat PDF'), e.message); }
}
function sertTarikDlg(i, j) {
  var b = SRT.d.baris[i], x = b.dokumen[j];
  dlg('<h3>' + esc(tt('Tarik dokumen')) + '</h3><p class="m">' + esc(x.nomor) + ' · ' + esc(x.nama_cetak || b.nama) + '</p><p class="m">' + esc(tt('Dokumen yang ditarik tidak berlaku lagi dan halaman verifikasinya menampilkan Dicabut. Nomornya bisa dipakai lagi oleh dokumen pengganti.')) + '</p>' +
    '<label for="sfAlasan">' + esc(tt('Alasan (wajib)')) + '</label><textarea id="sfAlasan" rows="3" maxlength="300" style="width:100%"></textarea><div class="galat" id="sfGalat"></div>' +
    '<div class="srt-b"><button type="button" id="sfBTarik" onclick="sertTarik(' + i + ',' + j + ')">' + esc(tt('Tarik dokumen')) + '</button><button type="button" class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button></div>');
}
async function sertTarik(i, j) {
  var x = SRT.d.baris[i].dokumen[j], al = (el('sfAlasan').value || '').trim();
  if (al.length < 5) { el('sfGalat').textContent = tt('Isi alasan minimal 5 huruf.'); return; }
  el('sfBTarik').disabled = true; el('sfGalat').textContent = '';
  var r = await tulisAman('sertifikat_cabut', {id: x.id, alasan: al}), m = pesanHasil(r);
  if (m.ok) { tutupDlg(); SRT.d = null; sertMuat(); } else { el('sfGalat').textContent = m.teks; el('sfBTarik').disabled = false; }
}

/* ---------- PDF (digambar di peramban) ---------- */

/* ---------- WM: dokumen saya (lihat dan unduh sendiri; hanya milik sendiri, dijaga server: sertifikat_saya) ---------- */
var SRS = {d: null};
function sertSayaRangka() { return skKartu('<div class="sk-hd" style="margin-bottom:8px">' + skB('38%', 18) + '<span class="sk-sp"></span>' + skB('86px', 24, ';border-radius:12px') + '</div>' + skB('56%', 12, ';margin:6px 0') + skB('120px', 44, ';border-radius:14px;margin:8px 0 0')); }
async function sertSayaMuat() {
  var w = el('skpWadah'); if (!w) { return; }
  var c = CA[caKunci('sertifikat_saya', {})];
  if (c && c.r && c.r.kode_hasil === 'OK') { SRS.d = c.r.data; sertSayaGambar(); }
  else if (SRS.d) { sertSayaGambar(); }
  else { w.innerHTML = sertSayaRangka(); }
  var r = await ambil('sertifikat_saya', {});
  if (!el('skpWadah') || SKP.jenis !== 'SERTIFIKAT') { return; }
  if (r.kode_hasil !== 'OK') { if (!SRS.d) { el('skpWadah').innerHTML = '<div class="kartu"><p class="m">' + esc(pesanHasil(r).teks) + '</p></div>'; } return; }
  var baru = JSON.stringify(r.data), tua = SRS.d ? JSON.stringify(SRS.d) : '';
  SRS.d = r.data; if (baru !== tua || el('skpWadah').querySelector('.sk') || !el('skpWadah').children.length) { sertSayaGambar(); }
}
function sertSayaGambar() {
  var w = el('skpWadah'), d = SRS.d; if (!w || !d) { return; }
  if (!d.dokumen || !d.dokumen.length) { w.innerHTML = '<div class="kartu"><h3 style="margin:0 0 4px">' + esc(tt('Sertifikat')) + '</h3><p class="m">' + esc(tt('Belum ada dokumen yang terbit untuk kamu.')) + '</p></div>'; return; }
  w.innerHTML = d.dokumen.map(function (x, j) {
    var ok = x.status === 'TERBIT', m = String(x.masa_peran || '').split('..');
    return '<div class="kartu"><div class="sk-hd" style="margin-bottom:4px"><b>' + esc(tt(x.jenis === 'STUDENT' ? 'Sertifikat Student' : 'Surat Paklaring')) + '</b><span class="sk-sp"></span>' +
      '<span class="pn-chip ' + (ok ? 'pn-k2' : 'pn-k0') + '">' + esc(tt(ok ? 'Terbit' : 'Dicabut')) + '</span></div>' +
      '<div><b>' + esc(x.nomor) + '</b></div><div class="m">' + esc(sertTgl(x.tanggal_terbit)) + (m.length === 2 ? ' · ' + esc(sertTgl(m[0])) + ' – ' + esc(sertTgl(m[1])) : '') + '</div>' +
      (ok ? '<div class="srt-b"><button type="button" onclick="sertSayaUnduh(' + j + ')">' + esc(tt('Unduh PDF')) + '</button><a href="' + esc(sertUrlVerifikasi(x.kode)) + '" target="_blank" rel="noopener">' + esc(tt('Halaman verifikasi')) + '</a></div>' : '<p class="m" style="margin-top:6px">' + esc(tt('Dokumen ini sudah dicabut dan tidak berlaku.')) + '</p>') + '</div>';
  }).join('');
}
async function sertSayaUnduh(j) {
  var x = SRS.d.dokumen[j], r = null;
  try { r = await panggil('sertifikat_verifikasi', {kode: x.kode}); } catch (e) { r = null; }
  if (!r || r.kode_hasil !== 'OK' || !r.data || r.data.status !== 'TERBIT' || !r.data.salinan) { pjInfoDlg(tt('Tidak dapat membuat PDF'), tt('Dokumen ini belum bisa diunduh sendiri. Hubungi Staff pengampu.')); return; }
  try {
    var v = r.data, doc = await sertPdf({jenis: v.jenis, isi: v.isi, nomor: v.nomor, kode: x.kode, tanggal_terbit: v.tanggal_terbit, kota: (v.penanda[0] || {}).kota || '', group: '', penanda: v.penanda, penerbit: v.penerbit});
    doc.save(sertNamaBerkas(v.jenis, v.nama));
  } catch (e) { pjInfoDlg(tt('Tidak dapat membuat PDF'), e.message); }
}
Object.assign(KAMUS, {'Belum ada dokumen yang terbit untuk kamu.': 'No documents have been issued for you yet.', 'Halaman verifikasi': 'Verification page', 'Dokumen ini sudah dicabut dan tidak berlaku.': 'This document has been revoked and is not valid.', 'Dokumen ini belum bisa diunduh sendiri. Hubungi Staff pengampu.': 'This document cannot be downloaded yet. Please contact your Staff.', 'Sertifikat': 'Certificate'});
