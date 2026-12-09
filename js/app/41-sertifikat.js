/* TEMPS-Web | js/app/41-sertifikat.js | Web 875 (CH-196, Modul 24) | 9 Des 2026 | STATUS: DRAF, tampilan menyusul (CH-197: logo dan tanda tangan dari 42-aset-dokumen.js, kota tersimpan di penanda_tangan_json)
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
  var b = SRT.d.baris[i], x = b.isi, st = b.jenis === 'STUDENT', pn0 = (ADK.d && ADK.d.penanda) || {}, pf = (ADK.d && ADK.d.profil) || {}, pn = Object.assign({}, pn0, {nama_cetak: pn0.nama_cetak || pf.nama || '', jabatan: pn0.jabatan || pf.jabatan || ''});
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
    var doc = await sertPdf({jenis: b.jenis, isi: isi, nomor: x.nomor, kode: x.kode, tanggal_terbit: x.tanggal_terbit, kota: ((x.penanda_tangan && x.penanda_tangan[0]) || {}).kota || '', group: x.group_cetak || '', penanda: x.penanda_tangan || []});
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
var SRT_W = 841.89, SRT_H = 595.28;
// Warna dan huruf mengikuti desain yang disetujui (artifact 779b6459: Student, Raport, Paklaring).
var SRT_TINTA = [18, 48, 31], SRT_HIJAU = [31, 122, 63], SRT_EMAS = [169, 124, 36], SRT_EMAS_T = [156, 114, 32], SRT_EMAS_GARIS = [176, 141, 60];
var SRT_MUTED = [74, 95, 82], SRT_BADAN = [52, 73, 60], SRT_KRIM = [241, 238, 231];
var SRT_SERIF = ['times', 'normal'], SRT_SERIF_B = ['times', 'bold'], SRT_SANS = ['helvetica', 'normal'], SRT_SANS_B = ['helvetica', 'bold'];
var SRT_LINGKAR_DEPAN = [[800, 90, 170], [790, 440, 150], [800, 760, 140]], SRT_LINGKAR_RAPORT = [[1010, 60, 170], [300, 790, 150]];
// Logo perusahaan: isi dengan data URL (PNG/JPG) bila sudah tersedia; kosong = header hanya teks.
var SRT_LOGO_DATA = '';

function sertP(v) { return v * 0.75; }   // desain ditulis dalam px (1123 x 794), PDF dalam pt (842 x 595)
function sertT(d, teks, xPx, yPx, ukPx, gaya, warna, opsi, jarakPx) {
  d.setFont(gaya[0], gaya[1]); d.setFontSize(sertP(ukPx)); d.setTextColor.apply(d, warna);
  d.setCharSpace(sertP(jarakPx || 0));
  d.text(String(teks), sertP(xPx), sertP(yPx), opsi || {});
  d.setCharSpace(0);
}
function sertPar(d, teks, xPx, yPx, lebarPx, ukPx, warna, spasi, gaya) {
  d.setFont(gaya[0], gaya[1]); d.setFontSize(sertP(ukPx)); d.setTextColor.apply(d, warna);
  var baris = d.splitTextToSize(String(teks), sertP(lebarPx));
  baris.forEach(function (b, i) { d.text(b, sertP(xPx), sertP(yPx + i * ukPx * spasi)); });
  return yPx + baris.length * ukPx * spasi;
}
function sertKotak(d, xPx, yPx, wPx, hPx, warna) { d.setFillColor.apply(d, warna); d.rect(sertP(xPx), sertP(yPx), sertP(wPx), sertP(hPx), 'F'); }
function sertLatarDesain(d, lingkaran) {
  d.setFillColor.apply(d, SRT_KRIM); d.rect(0, 0, SRT_W, SRT_H, 'F');
  d.setFillColor(229, 224, 210);
  lingkaran.forEach(function (c) { d.circle(sertP(c[0]), sertP(c[1]), sertP(c[2]), 'F'); });
  sertKotak(d, 0, 0, 64, 794, SRT_HIJAU);
  sertKotak(d, 76, 0, 4, 794, SRT_EMAS);
}
function sertKolomTile(d) {   // kolom kanan pola (disederhanakan dari desain: kotak, lingkaran, dan warna emas)
  var x0 = 913, t = 210;
  d.setFillColor.apply(d, SRT_KRIM); d.rect(sertP(x0), 0, sertP(210), SRT_H, 'F');
  for (var y0 = 0; y0 < 794; y0 += t) {
    sertKotak(d, x0, y0, 70, 70, SRT_HIJAU);
    d.setFillColor.apply(d, SRT_KRIM); d.circle(sertP(x0 + 35), sertP(y0 + 35), sertP(17), 'F');
    sertKotak(d, x0 + 140, y0, 70, 70, [43, 145, 80]);
    sertKotak(d, x0 + 70, y0 + 70, 70, 70, SRT_HIJAU);
    d.setFillColor.apply(d, SRT_KRIM); d.circle(sertP(x0 + 105), sertP(y0 + 105), sertP(10), 'F');
    sertKotak(d, x0, y0 + 140, 70, 70, SRT_EMAS);
    d.setFillColor.apply(d, SRT_HIJAU); d.circle(sertP(x0 + 105), sertP(y0 + 175), sertP(35), 'F');
    d.setFillColor.apply(d, SRT_KRIM); d.circle(sertP(x0 + 105), sertP(y0 + 175), sertP(12), 'F');
    sertKotak(d, x0 + 140, y0 + 140, 70, 70, SRT_HIJAU);
    d.setFillColor.apply(d, SRT_EMAS); d.circle(sertP(x0 + 175), sertP(y0 + 175), sertP(22), 'F');
  }
}
function sertBingkaiDesain(d, lebarLuarPx) {
  d.setDrawColor.apply(d, SRT_EMAS_GARIS);
  d.setLineWidth(1.5); d.rect(sertP(94), sertP(14), sertP(lebarLuarPx), sertP(766));
  d.setLineWidth(0.6); d.rect(sertP(100), sertP(20), sertP(lebarLuarPx - 12), sertP(754));
}
function sertGambarFit(d, data, xPx, yPx, wPx, hPx) {   // gambar dimuat utuh dan diletakkan di tengah kotak (tanpa gepeng)
  if (!data) { return; }
  try {
    var pr = d.getImageProperties(data), k = Math.min(wPx / pr.width, hPx / pr.height), w = pr.width * k, h = pr.height * k;
    d.addImage(data, /jpeg/.test(data.substring(0, 20)) ? 'JPEG' : 'PNG', sertP(xPx + (wPx - w) / 2), sertP(yPx + (hPx - h) / 2), sertP(w), sertP(h), undefined, 'FAST');
  } catch (e) { /* gambar rusak: dilewati, PDF tetap jadi */ }
}
function sertHeaderPerusahaan(d, xPx, yPx, tinggiPx, lebarNamaPx) {   // logo + garis + nama perusahaan (desain: Corporate Development / BGA Group)
  var lebarLogo = 66;
  sertGambarFit(d, SRT_LOGO_DATA, xPx, yPx, lebarLogo, tinggiPx);
  var xTeks = xPx + lebarLogo + 22;
  sertKotak(d, xTeks - 11, yPx, 3, tinggiPx, SRT_EMAS);
  sertT(d, 'Corporate Development', xTeks + 8, yPx + 26, 22, SRT_SERIF_B, SRT_TINTA);
  sertT(d, 'BUMITAMA GUNAJAYA AGRO GROUP', xTeks + 8, yPx + 48, 12, SRT_SANS_B, SRT_EMAS_T, null, 2);
}
function sertQr(d, x, y, ukuran, kode) {
  var q = window.qrcode(0, 'M'); q.addData(sertUrlVerifikasi(kode)); q.make();
  var n = q.getModuleCount(), s = ukuran / n; d.setFillColor(0, 0, 0);
  for (var r = 0; r < n; r++) { for (var c = 0; c < n; c++) { if (q.isDark(r, c)) { d.rect(x + c * s, y + r * s, s + 0.2, s + 0.2, 'F'); } } }
}
function sertWatermark(d) {
  d.saveGraphicsState(); d.setGState(new d.GState({opacity: 0.1})); d.setTextColor(90); d.setFont('helvetica', 'bold'); d.setFontSize(96); d.text('PRATINJAU', SRT_W / 2, SRT_H / 2 + 30, {align: 'center', angle: 28}); d.restoreGraphicsState();
}
function sertBlokQrDesain(d, o, xPx, yPx) {   // kotak QR 88 px + teks verifikasi di sebelah kanannya
  var u = 88;
  if (o.pratinjau || !o.kode) {
    d.setDrawColor(150); d.setLineWidth(0.6); d.rect(sertP(xPx), sertP(yPx), sertP(u), sertP(u));
    sertT(d, 'QR muncul', xPx + 44, yPx + 40, 9, SRT_SANS, [120, 120, 120], {align: 'center'});
    sertT(d, 'setelah terbit', xPx + 44, yPx + 53, 9, SRT_SANS, [120, 120, 120], {align: 'center'});
  } else { sertQr(d, sertP(xPx), sertP(yPx), sertP(u), o.kode); }
  var x = xPx + u + 12;
  sertT(d, 'Verifikasi dokumen', x, yPx + 12, 11.5, SRT_SANS_B, SRT_TINTA);
  sertT(d, 'No : ' + (o.nomor ? o.nomor + (o.perkiraan ? ' (perkiraan)' : '') : '(belum terbit)'), x, yPx + 28, 10.5, SRT_SANS, SRT_BADAN);
  sertT(d, 'Terbit : ' + sertTgl(o.tanggal_terbit), x, yPx + 44, 10.5, SRT_SANS, SRT_BADAN);
  sertT(d, 'Kode : ' + (o.kode || '—'), x, yPx + 60, 10.5, SRT_SANS, SRT_BADAN);
}
function sertBlokTtdDesain(d, o) {   // kota + tanggal, ruang tanda tangan, garis, nama, jabatan (pusat x 650 px)
  var p = (o.penanda && o.penanda[0]) || {}, tengah = 650;
  sertT(d, (o.kota ? o.kota + ', ' : '') + sertTgl(o.tanggal_terbit), tengah, 628, 12, SRT_SANS, SRT_BADAN, {align: 'center'});
  sertGambarFit(d, p.ttd_data, tengah - 80, 632, 160, 82);
  sertT(d, p.nama || '', tengah, 731, 17, SRT_SERIF_B, SRT_TINTA, {align: 'center'});
  sertKotak(d, 520, 738, 260, 2, SRT_EMAS_GARIS);
  sertT(d, p.jabatan || '', tengah, 752, 11.5, SRT_SANS, SRT_MUTED, {align: 'center'});
}
function sertHalStudent(d, o) {
  var x = o.isi, skor = (x.skor !== null && x.skor !== undefined) ? String(x.skor) : '–';
  sertLatarDesain(d, SRT_LINGKAR_DEPAN); sertKolomTile(d); sertBingkaiDesain(d, 806);
  if (o.pratinjau) { sertWatermark(d); }
  sertHeaderPerusahaan(d, 130, 58, 74);
  sertT(d, 'CERTIFICATE', 130, 231, 74, SRT_SERIF, SRT_TINTA);
  sertT(d, 'OF COMPLETION', 130, 277, 24, SRT_SANS_B, SRT_EMAS, null, 14);
  sertKotak(d, 130, 299, 96, 3, SRT_EMAS_GARIS);
  sertT(d, 'This certificate is proudly presented to', 130, 333, 15, SRT_SANS, SRT_MUTED, null, 1);
  sertT(d, x.nama || '', 130, 405, 52, SRT_SERIF, SRT_TINTA);
  sertPar(d, (x.institusi || 'Peserta') + (x.nim ? ' (' + x.nim + ')' : '') + ' atas partisipasinya dalam kegiatan magang di ' + (x.lokasi || o.group || 'Corporate Development Group') + ' pada ' + sertTgl(x.mulai) + ' - ' + sertTgl(x.selesai) + ', dengan menunjukkan sikap disiplin, bertanggung jawab, dan aktif dalam kegiatan yang diberikan.', 130, 440, 650, 17, SRT_BADAN, 1.6, SRT_SANS);
  sertT(d, 'SKOR AKHIR', 130, 570, 11, SRT_SANS_B, SRT_MUTED, null, 2);
  d.setFont('times', 'bold'); d.setFontSize(sertP(34));
  var lebarSkor = d.getTextWidth(skor) / 0.75;
  sertT(d, skor, 130, 606, 34, SRT_SERIF_B, SRT_EMAS);
  sertT(d, '/ 100', 130 + lebarSkor + 4, 606, 13, SRT_SANS, SRT_MUTED);
  var garis = 130 + lebarSkor + 46;
  sertKotak(d, garis, 566, 1, 46, [201, 195, 179]);
  sertT(d, 'PROJECT', garis + 27, 570, 11, SRT_SANS_B, SRT_MUTED, null, 2);
  sertT(d, (x.project && x.project[0]) || '–', garis + 27, 600, 20, SRT_SERIF_B, SRT_HIJAU);
  sertBlokQrDesain(d, o, 130, 666); sertBlokTtdDesain(d, o);
}
function sertHalPaklaring(d, o) {
  var x = o.isi;
  sertLatarDesain(d, SRT_LINGKAR_DEPAN); sertKolomTile(d); sertBingkaiDesain(d, 806);
  if (o.pratinjau) { sertWatermark(d); }
  sertHeaderPerusahaan(d, 130, 58, 74);
  sertT(d, 'CERTIFICATE', 130, 231, 74, SRT_SERIF, SRT_TINTA);
  sertT(d, 'OF EMPLOYMENT', 130, 277, 24, SRT_SANS_B, SRT_EMAS, null, 14);
  sertKotak(d, 130, 299, 96, 3, SRT_EMAS_GARIS);
  sertT(d, 'This certificate is proudly presented to', 130, 333, 15, SRT_SANS, SRT_MUTED, null, 1);
  sertT(d, x.nama || '', 130, 405, 52, SRT_SERIF, SRT_TINTA);
  sertPar(d, 'yang telah bekerja sebagai ' + (x.jabatan || '–') + ' di ' + (o.group || 'Corporate Development Group') + ' pada ' + sertTgl(x.mulai) + ' - ' + sertTgl(x.selesai) + '. Selama masa kerjanya, yang bersangkutan telah menunjukkan sikap disiplin dan bertanggung jawab dalam menjalankan tugas yang diberikan.', 130, 440, 650, 17, SRT_BADAN, 1.6, SRT_SANS);
  sertT(d, 'MASA KERJA', 130, 570, 11, SRT_SANS_B, SRT_MUTED, null, 2);
  sertT(d, x.masa_kerja || '–', 130, 606, 20, SRT_SERIF_B, SRT_HIJAU);
  sertBlokQrDesain(d, o, 130, 666); sertBlokTtdDesain(d, o);
}
function sertChip(d, xPx, yPx, wPx, hPx, teks) {
  d.setFillColor(255, 250, 240); d.setDrawColor(201, 161, 63); d.setLineWidth(0.9);
  d.roundedRect(sertP(xPx), sertP(yPx), sertP(wPx), sertP(hPx), sertP(10), sertP(10), 'FD');
  sertT(d, teks, xPx + 12, yPx + hPx / 2 + 4, 11, SRT_SANS_B, [107, 78, 16]);
}
function sertPotongTeks(t, n) { t = String(t || ''); return t.length > n ? t.substring(0, n - 1) + '…' : t; }
function sertNil(v) { return (v === null || v === undefined || v === '' || !isFinite(Number(v))) ? '–' : String(v).replace('.', ','); }
function sertKotakIndikator(d, xPx, judul, warnaJudul, daftar, nilai, bintang) {
  var yPx = 182, w = 463, h = 206;
  d.setFillColor(250, 248, 243); d.setDrawColor(217, 200, 160); d.setLineWidth(0.9);
  d.roundedRect(sertP(xPx), sertP(yPx), sertP(w), sertP(h), sertP(10), sertP(10), 'FD');
  sertKotak(d, xPx + 1, yPx + 1, w - 2, 26, warnaJudul);
  sertT(d, judul, xPx + 12, yPx + 17, 10.5, SRT_SANS_B, [255, 255, 255], null, 2.5);
  daftar.forEach(function (it, k) {
    var ry = yPx + 28 + k * 29;
    if (k % 2 === 1) { sertKotak(d, xPx + 1, ry, w - 2, 29, [245, 241, 230]); }
    sertT(d, it[0], xPx + 12, ry + 19, 13, SRT_SERIF_B, SRT_EMAS_T);
    sertT(d, it[1], xPx + 46, ry + 18, 11.5, SRT_SANS_B, SRT_TINTA);
    sertT(d, sertNil((nilai || {})[it[0]]) + ((bintang || []).indexOf(it[0]) >= 0 ? ' *' : ''), xPx + w - 14, ry + 19, 14, SRT_SERIF_B, SRT_TINTA, {align: 'right'});
  });
}
function sertHalRaport(d, o) {
  var x = o.isi, jb = x.jumlah_bulan || 0, skor = (x.skor !== null && x.skor !== undefined) ? String(x.skor) : '–';
  sertLatarDesain(d, SRT_LINGKAR_RAPORT); sertBingkaiDesain(d, 1005);
  if (o.pratinjau) { sertWatermark(d); }
  sertT(d, 'RAPORT KINERJA · LAMPIRAN SERTIFIKAT', 124, 46, 10.5, SRT_SANS_B, SRT_EMAS_T, null, 3);
  sertT(d, x.nama || '', 124, 80, 36, SRT_SERIF, SRT_TINTA);
  sertT(d, (x.institusi || '') + ' · ' + sertTgl(x.mulai) + ' - ' + sertTgl(x.selesai), 124, 104, 12.5, SRT_SANS, SRT_MUTED);
  sertT(d, 'CORPORATE DEVELOPMENT', 1066, 52, 11, SRT_SANS_B, SRT_TINTA, {align: 'right'}, 0);
  sertT(d, 'BUMITAMA GUNAJAYA AGRO GROUP', 1066, 68, 9.5, SRT_SANS_B, SRT_EMAS_T, {align: 'right'}, 0);
  var kartu = [['SKOR AKHIR', 'dari ' + jb + ' bulan di-reveal', skor], ['ATTENDANCE', 'rata-rata bulan di-reveal', sertNil(x.att)], ['SUBMISSION', 'rata-rata bulan di-reveal', sertNil(x.sub)], ['ASSESSMENT', 'Peer + Staff', sertNil(x.ass)]];
  var ind = x.ind || {}, top = (x.top || []).map(function (t) { return t.k; });
  kartu.forEach(function (k, i) {
    var kx = 124 + i * 240;
    if (i === 0) { d.setFillColor(255, 250, 240); d.setDrawColor(201, 161, 63); } else { d.setFillColor(250, 248, 243); d.setDrawColor(217, 200, 160); }
    d.setLineWidth(0.9); d.roundedRect(sertP(kx), sertP(118), sertP(222), sertP(52), sertP(10), sertP(10), 'FD');
    sertT(d, k[0], kx + 14, 136, 10, SRT_SANS_B, SRT_MUTED, null, 2);
    sertT(d, k[1], kx + 14, 152, 9.5, SRT_SANS, [122, 106, 60]);
    sertT(d, k[2], kx + 208, 156, i === 0 ? 30 : 26, SRT_SERIF_B, i === 0 ? SRT_EMAS_T : SRT_TINTA, {align: 'right'});
  });
  sertKotakIndikator(d, 124, 'PENILAIAN REKAN (PEER)', SRT_HIJAU, [['P1', 'Teamwork & Collaboration'], ['P2', 'Communication & Coordination'], ['P3', 'Responsibility & Ownership'], ['P4', 'Initiative'], ['P5', 'Adaptability & Learning'], ['P6', 'Work Awareness & Reliability']], ind, top);
  sertKotakIndikator(d, 603, 'PENILAIAN STAFF', [160, 120, 40], [['S1', 'Work Quality & Accuracy'], ['S2', 'Technical Competence'], ['S3', 'SOP & Work Discipline'], ['S4', 'Problem Solving & Decision Making'], ['S5', 'Achievement & Target Delivery'], ['S6', 'Research & Continuous Improvement']], ind, top);
  // Skor per bulan
  var bx = 124, by = 400;
  d.setFillColor(250, 248, 243); d.setDrawColor(217, 200, 160); d.setLineWidth(0.9);
  d.roundedRect(sertP(bx), sertP(by), sertP(463), sertP(196), sertP(10), sertP(10), 'FD');
  sertT(d, 'SKOR PER BULAN', bx + 12, by + 16, 10.5, SRT_SANS_B, SRT_EMAS_T, null, 2.5);
  sertKotak(d, bx + 1, by + 24, 461, 22, [239, 230, 203]);
  [['BULAN', 12, null], ['ATTEND.', 155, 'c'], ['SUBMISS.', 225, 'c'], ['ASSESS.', 295, 'c'], ['SKOR AKHIR', 368, 'c'], ['PERINGKAT', 428, 'c']].forEach(function (k) {
    sertT(d, k[0], bx + k[1], by + 39, 9.5, SRT_SANS_B, SRT_MUTED, k[2] ? {align: 'center'} : null);
  });
  var bulan = (x.bulan || []).slice(0, 5);
  if (!bulan.length) { sertT(d, 'Belum ada bulan yang di-reveal', bx + 12, by + 62, 10.5, SRT_SANS, SRT_MUTED); }
  bulan.forEach(function (b, k) {
    var ry = by + 46 + k * 24, base = ry + 16;
    sertKotak(d, bx + 1, ry + 23, 461, 0.6, [230, 223, 201]);
    sertT(d, sertBln(b.periode), bx + 12, base, 11.5, SRT_SANS_B, SRT_TINTA);
    sertT(d, sertNil(b.attendance), bx + 155, base, 11.5, SRT_SANS, SRT_TINTA, {align: 'center'});
    sertT(d, sertNil(b.submission), bx + 225, base, 11.5, SRT_SANS, SRT_TINTA, {align: 'center'});
    sertT(d, sertNil(b.assessment), bx + 295, base, 11.5, SRT_SANS, SRT_TINTA, {align: 'center'});
    sertT(d, sertNil(b.skor_akhir), bx + 368, base + 1, 13, SRT_SERIF_B, SRT_EMAS_T, {align: 'center'});
    sertT(d, b.peringkat ? '#' + b.peringkat : '–', bx + 428, base, 11.5, SRT_SANS_B, SRT_TINTA, {align: 'center'});
  });
  // Top strengths, recognition (menunggu penilaian dan fitur Badge)
  sertT(d, 'TOP STRENGTHS', 603, 412, 10.5, SRT_SANS_B, SRT_EMAS_T, null, 2.5);
  sertChip(d, 603, 420, 463, 34, (x.top && x.top.length) ? x.top.map(function (t) { return t.nama + ' ' + sertNil(t.nilai); }).join('  ·  ') : 'Belum tersedia: data penilaian belum cukup');
  sertT(d, 'RECOGNITION', 603, 478, 10.5, SRT_SANS_B, SRT_EMAS_T, null, 2.5);
  var rc = (x.recognition || []).map(function (t) { return t.nama + (t.tier ? ' (' + t.tier + ')' : '') + (t.jumlah > 1 ? ' x' + t.jumlah : ''); });
  sertChip(d, 603, 486, 463, 26, rc.length ? sertPotongTeks(rc.slice(0, 3).join(', ') + (rc.length > 3 ? ' +' + (rc.length - 3) : ''), 62) : 'Belum ada badge');
  sertPar(d, '* pada indikator = juara item di timnya. Nilai Peer per indikator tampil bila sedikitnya 3 penilai valid; bila belum, tampil "-".', 603, 530, 463, 9.5, SRT_MUTED, 1.4, SRT_SANS);
  // Improvement dan koleksi badge
  sertT(d, 'IMPROVEMENT · GROWTH FOCUS', 124, 616, 10.5, SRT_SANS_B, SRT_EMAS_T, null, 2.5);
  d.setFillColor(250, 248, 243); d.setDrawColor(217, 200, 160);
  d.roundedRect(sertP(124), sertP(624), sertP(942), sertP(56), sertP(10), sertP(10), 'FD');
  var im = (x.improvement || []).slice(0, 2);
  if (!im.length) { sertT(d, 'Tidak ada Growth Focus', 136, 657, 11.5, SRT_SANS, SRT_MUTED); }
  im.forEach(function (t, k) { sertT(d, sertPotongTeks(t.nama + (t.status === 'RESOLVED' ? ' (Comeback)' : ''), 70), 136, 642 + k * 18, 11, SRT_SANS_B, SRT_TINTA); });
  sertT(d, 'KOLEKSI BADGE', 124, 708, 10.5, SRT_SANS_B, SRT_EMAS_T, null, 2.5);
  var kl = (x.koleksi || []).map(function (t) { return t.nama + ' x' + t.jumlah; });
  sertT(d, kl.length ? sertPotongTeks(kl.join('  ·  '), 150) : 'Belum ada badge', 124, 730, 10.5, SRT_SANS, SRT_MUTED);
  // Footer
  sertKotak(d, 124, 752, 942, 1, [214, 200, 160]);
  sertT(d, 'Halaman 2 dari 2 · Lampiran Sertifikat No : ' + (o.nomor || '—'), 124, 768, 9.5, SRT_SANS, SRT_MUTED);
  sertT(d, 'Kode : ' + (o.kode || '—') + ' · hanya bulan yang sudah di-reveal', 1066, 768, 9.5, SRT_SANS, SRT_MUTED, {align: 'right'});
}
async function sertPdf(o) {
  await sertMuatLib();
  var ak = null; try { ak = await adkData(); } catch (e) { ak = null; }
  SRT_LOGO_DATA = (ak && ak.logo && ak.logo.gambar) || '';
  var pn = (ak && ak.penanda) || {}, p0 = o.penanda && o.penanda[0];
  if (p0 && pn.ada && pn.ttd && pn.ttd.gambar && p0.nama === pn.nama_cetak) { o = Object.assign({}, o, {penanda: [Object.assign({}, p0, {ttd_data: pn.ttd.gambar})]}); }   // gambar tanda tangan hanya untuk penanda tangan yang sama dengan profil
  var d = new window.jspdf.jsPDF({orientation: 'landscape', unit: 'pt', format: 'a4'});
  if (o.jenis === 'STUDENT') { sertHalStudent(d, o); d.addPage(); sertHalRaport(d, o); } else { sertHalPaklaring(d, o); }
  d.setProperties({title: (o.jenis === 'STUDENT' ? 'Sertifikat ' : 'Paklaring ') + (o.isi.nama || ''), subject: o.nomor || 'Pratinjau', creator: 'TEMPS'});
  return d;
}
