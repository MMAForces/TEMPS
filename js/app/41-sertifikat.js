/* TEMPS-Web | js/app/41-sertifikat.js | Web 875 (CH-196, Modul 24) | 9 Des 2026 | STATUS: DRAF pertama, tampilan menyusul
   Sertifikat Student dan Surat Paklaring: tab "Sertifikat" di menu Performance, HANYA untuk Staff pengampu (hak dijaga server: aksi sertifikat_daftar dan sertifikat_terbitkan).
   Pilihan B (TD24 Revisi): PDF dan QR digambar di peramban (jsPDF + qrcode-generator, dimuat dari cdnjs saat dibutuhkan). Server hanya menyimpan catatan resmi, nomor, kode verifikasi dan hash.
   Aturan preload: sertifikat_daftar ada di CA_MENU dan dipra-muat (tingkat 5, khusus Staff); layar dari cache seketika lalu disinkron senyap; kerangka hanya bila belum ada cache; dialog membaca isian langsung dari layar.
   Yang BELUM ada (tercatat di catatan rilis): gambar tanda tangan dan logo (kolom kosong dicetak sebagai garis), badge/Recognition/Improvement Raport (menunggu T3.7), isi_json beku di server. */
var SRT = {d: null, sibuk: '', pend: null};
var SRT_LIB = {jspdf: 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js', qr: 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js'};
Object.assign(KAMUS, {'Koneksi lambat': 'Slow connection', 'Penerbitan mungkin sudah tercatat. Cek daftar: bila sudah berstatus Terbit, tekan Unduh PDF. Jangan menerbitkan ulang sebelum memeriksa.': 'The issue may already be recorded. Check the list: if it shows Issued, press Download PDF. Do not issue again before checking.', 'Sertifikat': 'Certificates', 'Pratinjau': 'Preview', 'Pratinjau PDF': 'Preview PDF', 'Terbitkan': 'Issue', 'Unduh PDF': 'Download PDF', 'Sudah terbit': 'Already issued',
  'Belum lengkap': 'Incomplete', 'Siap diterbitkan': 'Ready to issue', 'Dicabut': 'Revoked', 'Terbit': 'Issued', 'Tidak ada anggota yang bisa diterbitkan dokumennya.': 'No members to issue documents for.',
  'Surat Paklaring': 'Employment Certificate', 'Sertifikat Student': 'Student Certificate', 'Nama tercetak': 'Printed name', 'Institusi': 'Institution', 'Jabatan': 'Position',
  'Mulai': 'Start', 'Selesai': 'End', 'Tanggal terbit': 'Issue date', 'Kota': 'City', 'Unit / Group': 'Unit / Group', 'Nama penanda tangan': 'Signer name', 'Jabatan penanda tangan': 'Signer position',
  'Nomor dikunci saat terbit dan tidak bisa diubah. Lanjutkan menerbitkan?': 'The number is locked once issued and cannot be changed. Continue?', 'Ya, terbitkan': 'Yes, issue', 'Kembali': 'Back',
  'Tidak dapat menerbitkan': 'Cannot issue', 'Tidak dapat membuat PDF': 'Cannot create PDF', 'Membuat PDF…': 'Creating PDF…', 'Menerbitkan…': 'Issuing…', 'Buka di tab baru': 'Open in new tab',
  'Lengkapi nama, tanggal mulai, selesai, dan tanggal terbit.': 'Please fill in the name, start, end, and issue dates.', 'Dokumen aktif': 'Active documents'});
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
  var w = el('skpWadah'); if (!w) { return; }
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
        (x.status === 'TERBIT' ? '<button type="button" class="s" onclick="sertUnduh(' + i + ',' + j + ')">' + esc(tt('Unduh PDF')) + '</button>' : '') + '</div>';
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
  var b = SRT.d.baris[i], x = b.isi, st = b.jenis === 'STUDENT';
  var h = '<h3>' + esc(tt(st ? 'Sertifikat Student' : 'Surat Paklaring')) + '</h3><div class="srt-f">' +
    sertIn('sfNama', 'Nama tercetak', x.nama) +
    (st ? sertIn('sfInst', 'Institusi', x.institusi) + sertIn('sfNim', 'NIM', x.nim) : sertIn('sfJab', 'Jabatan', x.jabatan)) +
    sertIn('sfMulai', 'Mulai', x.mulai, 'date') + sertIn('sfSelesai', 'Selesai', x.selesai, 'date') + sertIn('sfTerbit', 'Tanggal terbit', rkIsoHariIni(), 'date') +
    sertIn('sfKota', 'Kota', '') + sertIn('sfGrup', 'Unit / Group', 'Corporate Development Group') +
    sertIn('sfTtdN', 'Nama penanda tangan', '') + sertIn('sfTtdJ', 'Jabatan penanda tangan', '') + '</div>' +
    '<div class="srt-b"><button type="button" class="s" id="sfBPrev" onclick="sertPratinjau(' + i + ')">' + esc(tt('Pratinjau PDF')) + '</button>' +
    '<button type="button" id="sfBTerbit" onclick="sertKonfirmasi(' + i + ')">' + esc(tt('Terbitkan')) + '</button><button type="button" class="s" onclick="tutupDlg()">' + esc(tt('Tutup')) + '</button></div><div id="sfPrev"></div>';
  dlg(h);
}
function sertBaca(i) {   // isi dari layar -> {isi, meta} atau null bila belum lengkap
  var b = SRT.d.baris[i], st = b.jenis === 'STUDENT', v = function (id) { var e = el(id); return e ? String(e.value || '').trim() : ''; };
  var isi = JSON.parse(JSON.stringify(b.isi));
  isi.nama = v('sfNama'); isi.mulai = v('sfMulai'); isi.selesai = v('sfSelesai');
  if (st) { isi.institusi = v('sfInst'); isi.nim = v('sfNim'); } else { isi.jabatan = v('sfJab'); isi.masa_kerja = sertMasaKerja(isi.mulai, isi.selesai); }
  var meta = {jenis: b.jenis, person_id: b.person_id, tanggal_terbit: v('sfTerbit'), kota: v('sfKota'), group: v('sfGrup'), penanda: v('sfTtdN') ? [{nama: v('sfTtdN'), jabatan: v('sfTtdJ')}] : []};
  if (!isi.nama || !isi.mulai || !isi.selesai || !meta.tanggal_terbit || isi.selesai < isi.mulai) { return null; }
  return {isi: isi, meta: meta};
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
    var doc = await sertPdf({jenis: a.meta.jenis, isi: a.isi, nomor: sertNomorPerkiraan(a.meta), perkiraan: true, kode: '', tanggal_terbit: a.meta.tanggal_terbit, kota: a.meta.kota, group: a.meta.group, penanda: a.meta.penanda, pratinjau: true});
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
    var doc = await sertPdf({jenis: a.meta.jenis, isi: r.data.isi || a.isi, nomor: r.data.nomor, kode: r.data.kode, tanggal_terbit: a.meta.tanggal_terbit, kota: a.meta.kota, group: a.meta.group, penanda: a.meta.penanda});
    doc.save(sertNamaBerkas(a.meta.jenis, a.isi.nama));
  } catch (e) { pjInfoDlg(tt('Tidak dapat membuat PDF'), e.message); }
  tutupDlg(); SRT.d = null; if (SKP.jenis === 'SERTIFIKAT') { sertMuat(); }
}
async function sertUnduh(i, j) {   // dokumen yang sudah terbit: PDF dibuat ulang dari catatan (isi terkini + baris Dokumen). Isi beku di server menyusul bila disetujui.
  var b = SRT.d.baris[i], x = b.dokumen[j], isi = JSON.parse(JSON.stringify(b.isi)), m = String(x.masa_peran || '').split('..');
  if (m.length === 2) { isi.mulai = m[0]; isi.selesai = m[1]; if (b.jenis !== 'STUDENT') { isi.masa_kerja = sertMasaKerja(m[0], m[1]); } }
  isi.nama = x.nama_cetak || isi.nama;
  if (b.jenis === 'STUDENT') { if (x.skor_akhir !== null && x.skor_akhir !== undefined) { isi.skor = x.skor_akhir; } if (x.jumlah_bulan !== null && x.jumlah_bulan !== undefined) { isi.jumlah_bulan = x.jumlah_bulan; } }
  try {
    var doc = await sertPdf({jenis: b.jenis, isi: isi, nomor: x.nomor, kode: x.kode, tanggal_terbit: x.tanggal_terbit, kota: '', group: x.group_cetak || '', penanda: x.penanda_tangan || []});
    doc.save(sertNamaBerkas(b.jenis, isi.nama));
  } catch (e) { pjInfoDlg(tt('Tidak dapat membuat PDF'), e.message); }
}
function sertNamaBerkas(jenis, nama) { return (jenis === 'STUDENT' ? 'Sertifikat ' : 'Paklaring ') + String(nama || '').replace(/[^A-Za-z0-9 ._-]/g, '').trim().replace(/\s+/g, ' ') + '.pdf'; }

/* ---------- PDF (digambar di peramban) ---------- */
function sertMuatSkrip(url, ada) {
  return new Promise(function (ok, gagal) {
    if (ada()) { ok(); return; }
    var s = document.createElement('script'); s.src = url; s.onload = function () { ada() ? ok() : gagal(new Error('Pustaka tidak termuat')); }; s.onerror = function () { gagal(new Error('Pustaka PDF tidak dapat dimuat (periksa koneksi)')); };
    document.head.appendChild(s);
  });
}
function sertMuatLib() {
  return sertMuatSkrip(SRT_LIB.jspdf, function () { return !!(window.jspdf && window.jspdf.jsPDF); }).then(function () { return sertMuatSkrip(SRT_LIB.qr, function () { return typeof window.qrcode === 'function'; }); });
}
function sertTgl(iso) {
  var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || '')); if (!m) { return String(iso || ''); }
  return Number(m[3]) + ' ' + SKP_BLN[Number(m[2]) - 1] + ' ' + m[1];
}
function sertBln(per) { var m = /^(\d{4})-(\d{2})/.exec(String(per || '')); return m ? SKP_BLN[Number(m[2]) - 1].substring(0, 3) + ' ' + m[1] : String(per || ''); }
function sertUrlVerifikasi(kode) { return location.origin + '/verify?kode=' + String(kode || '').replace(/-/g, ''); }
var SRT_W = 841.89, SRT_H = 595.28, SRT_TINTA = [31, 58, 95], SRT_EMAS = [176, 141, 60];
function sertBingkai(d) {
  d.setDrawColor.apply(d, SRT_EMAS); d.setLineWidth(2.2); d.rect(24, 24, SRT_W - 48, SRT_H - 48);
  d.setLineWidth(0.6); d.rect(32, 32, SRT_W - 64, SRT_H - 64);
}
function sertQr(d, x, y, ukuran, kode) {
  var q = window.qrcode(0, 'M'); q.addData(sertUrlVerifikasi(kode)); q.make();
  var n = q.getModuleCount(), s = ukuran / n; d.setFillColor(0, 0, 0);
  for (var r = 0; r < n; r++) { for (var c = 0; c < n; c++) { if (q.isDark(r, c)) { d.rect(x + c * s, y + r * s, s + 0.2, s + 0.2, 'F'); } } }
}
function sertPenanda(d, o, xKanan) {   // blok kota/tanggal + garis tanda tangan + nama + jabatan (tanpa gambar tanda tangan)
  var p = (o.penanda && o.penanda[0]) || {}, x = xKanan - 110, y = SRT_H - 150;
  d.setFont('helvetica', 'normal'); d.setFontSize(10); d.setTextColor(40);
  d.text((o.kota ? o.kota + ', ' : '') + sertTgl(o.tanggal_terbit), x, y, {align: 'center'});
  d.setDrawColor(40); d.setLineWidth(0.6); d.line(x - 90, y + 62, x + 90, y + 62);
  d.setFont('helvetica', 'bold'); d.text(p.nama || '', x, y + 76, {align: 'center'});
  d.setFont('helvetica', 'normal'); d.setFontSize(9); d.text(p.jabatan || '', x, y + 88, {align: 'center'});
}
function sertBlokQr(d, o) {
  var x = 52, y = SRT_H - 142;
  if (o.pratinjau || !o.kode) {
    d.setDrawColor(150); d.setLineWidth(0.6); d.rect(x, y, 80, 80); d.setFont('helvetica', 'normal'); d.setFontSize(7); d.setTextColor(120);
    d.text('QR muncul setelah terbit', x + 40, y + 42, {align: 'center', maxWidth: 70});
  } else { sertQr(d, x, y, 80, o.kode); }
  d.setFont('helvetica', 'normal'); d.setFontSize(7.5); d.setTextColor(70);
  d.text('Verifikasi keaslian: ' + location.host + '/verify', x + 90, y + 56); d.text('Kode: ' + (o.kode || '—'), x + 90, y + 68);
}
function sertWatermark(d) {
  d.saveGraphicsState(); d.setGState(new d.GState({opacity: 0.1})); d.setTextColor(90); d.setFont('helvetica', 'bold'); d.setFontSize(96); d.text('PRATINJAU', SRT_W / 2, SRT_H / 2 + 30, {align: 'center', angle: 28}); d.restoreGraphicsState();
}
function sertJudul(d, utama, kecil, o) {
  d.setTextColor.apply(d, SRT_TINTA); d.setFont('times', 'bold'); d.setFontSize(34); d.text(utama, SRT_W / 2, 100, {align: 'center'});
  d.setFont('helvetica', 'normal'); d.setFontSize(10); d.setTextColor(90); d.text(kecil, SRT_W / 2, 118, {align: 'center'});
  d.setFontSize(9.5); d.text('Nomor: ' + (o.nomor ? o.nomor + (o.perkiraan ? '  (perkiraan, dikunci saat terbit)' : '') : '(belum terbit)'), SRT_W / 2, 136, {align: 'center'});
}
function sertParagraf(d, teks, y, lebar, ukuran) {
  d.setFont('helvetica', 'normal'); d.setFontSize(ukuran || 11.5); d.setTextColor(40);
  var baris = d.splitTextToSize(teks, lebar); d.text(baris, SRT_W / 2, y, {align: 'center', lineHeightFactor: 1.5}); return y + baris.length * (ukuran || 11.5) * 1.5;
}
function sertHalStudent(d, o) {
  var x = o.isi; sertBingkai(d); if (o.pratinjau) { sertWatermark(d); }
  sertJudul(d, 'SERTIFIKAT', 'Certificate of Internship Completion', o);
  d.setFont('helvetica', 'normal'); d.setFontSize(11); d.setTextColor(60); d.text('diberikan kepada', SRT_W / 2, 178, {align: 'center'});
  d.setTextColor.apply(d, SRT_TINTA); d.setFont('times', 'bolditalic'); d.setFontSize(30); d.text(x.nama || '', SRT_W / 2, 218, {align: 'center'});
  d.setFont('helvetica', 'normal'); d.setFontSize(10.5); d.setTextColor(70);
  var id = [x.institusi, x.nim ? 'NIM ' + x.nim : ''].filter(Boolean).join(' · '); if (id) { d.text(id, SRT_W / 2, 240, {align: 'center'}); }
  var kal = 'telah menyelesaikan program magang di ' + (o.group || 'Corporate Development Group') + ', PT Bumitama Gunajaya Agro, pada periode ' + sertTgl(x.mulai) + ' sampai dengan ' + sertTgl(x.selesai) +
    (x.skor !== null && x.skor !== undefined ? ', dengan skor akhir ' + x.skor + ' (rata-rata ' + (x.jumlah_bulan || 0) + ' bulan penilaian).' : '.');
  sertParagraf(d, kal, 275, 560);
  sertBlokQr(d, o); sertPenanda(d, o, SRT_W - 90);
}
function sertHalRaport(d, o) {
  var x = o.isi, y = 110; sertBingkai(d); if (o.pratinjau) { sertWatermark(d); }
  d.setTextColor.apply(d, SRT_TINTA); d.setFont('times', 'bold'); d.setFontSize(26); d.text('Raport Kinerja', 60, 82);
  d.setFont('helvetica', 'normal'); d.setFontSize(10); d.setTextColor(80); d.text((x.nama || '') + ' · ' + sertTgl(x.mulai) + ' – ' + sertTgl(x.selesai), 60, 98);
  d.setFont('helvetica', 'bold'); d.setFontSize(12); d.setTextColor(40); d.text('Skor akhir', 60, y + 20);
  d.setFontSize(30); d.setTextColor.apply(d, SRT_TINTA); d.text(x.skor !== null && x.skor !== undefined ? String(x.skor) : '–', 60, y + 56);
  d.setFont('helvetica', 'normal'); d.setFontSize(9); d.setTextColor(90); d.text('rata-rata ' + (x.jumlah_bulan || 0) + ' bulan', 60, y + 70);
  d.setFont('helvetica', 'bold'); d.setFontSize(11); d.setTextColor(40); d.text('Skor per bulan', 300, y + 20);
  d.setFont('helvetica', 'normal'); d.setFontSize(10);
  (x.bulan || []).slice(0, 6).forEach(function (b, k) { var yy = y + 40 + k * 18; d.text(sertBln(b.periode), 300, yy); d.text(b.skor_akhir === null || b.skor_akhir === undefined ? '–' : String(b.skor_akhir), 420, yy, {align: 'right'}); });
  d.setFont('helvetica', 'bold'); d.setFontSize(11); d.text('Project selesai', 480, y + 20); d.setFont('helvetica', 'normal'); d.setFontSize(10);
  var pr = (x.project || []).slice(0, 6), lebih = (x.project || []).length - pr.length;
  pr.forEach(function (p, k) { d.text('• ' + d.splitTextToSize(p, 290)[0], 480, y + 40 + k * 18); });
  if (lebih > 0) { d.setTextColor(90); d.text('+' + lebih + ' lainnya', 480, y + 40 + pr.length * 18); }
  if (!(x.project || []).length) { d.setTextColor(120); d.text('Belum ada project selesai.', 480, y + 40); }
  d.setFontSize(8); d.setTextColor(120); d.text('Badge, Recognition, dan Improvement ditampilkan setelah fitur Badge tersedia.', 60, SRT_H - 58);
}
function sertHalPaklaring(d, o) {
  var x = o.isi; sertBingkai(d); if (o.pratinjau) { sertWatermark(d); }
  sertJudul(d, 'SURAT KETERANGAN KERJA', 'Certificate of Employment (Paklaring)', o);
  d.setFont('helvetica', 'normal'); d.setFontSize(11); d.setTextColor(60); d.text('Dengan ini menerangkan bahwa:', SRT_W / 2, 178, {align: 'center'});
  d.setTextColor.apply(d, SRT_TINTA); d.setFont('times', 'bolditalic'); d.setFontSize(28); d.text(x.nama || '', SRT_W / 2, 216, {align: 'center'});
  d.setFont('helvetica', 'normal'); d.setFontSize(10.5); d.setTextColor(70); if (x.jabatan) { d.text(x.jabatan, SRT_W / 2, 236, {align: 'center'}); }
  var kal = 'benar pernah bekerja di ' + (o.group || 'Corporate Development Group') + ', PT Bumitama Gunajaya Agro, sejak ' + sertTgl(x.mulai) + ' sampai dengan ' + sertTgl(x.selesai) +
    (x.masa_kerja ? ' (masa kerja ' + x.masa_kerja + ')' : '') + '. Surat keterangan ini dibuat untuk dipergunakan sebagaimana mestinya.';
  sertParagraf(d, kal, 272, 560);
  sertBlokQr(d, o); sertPenanda(d, o, SRT_W - 90);
}
async function sertPdf(o) {
  await sertMuatLib();
  var d = new window.jspdf.jsPDF({orientation: 'landscape', unit: 'pt', format: 'a4'});
  if (o.jenis === 'STUDENT') { sertHalStudent(d, o); d.addPage(); sertHalRaport(d, o); } else { sertHalPaklaring(d, o); }
  d.setProperties({title: (o.jenis === 'STUDENT' ? 'Sertifikat ' : 'Paklaring ') + (o.isi.nama || ''), subject: o.nomor || 'Pratinjau', creator: 'TEMPS'});
  return d;
}
