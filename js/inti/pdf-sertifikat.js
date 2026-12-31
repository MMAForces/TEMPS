/* TEMPS-Web | js/inti/pdf-sertifikat.js | Web 941 (CH-212, Modul 24) | 15 Des 2026
   Web 941: varian Penelitian ("OF RESEARCH", kalimat penelitian), jenjang di baris identitas, berkas Ringkas (halaman 1 tanpa skor akhir, tanpa Raport).
   CH-198: jenis BULANAN (sertifikat bulanan #1-#3 + raport 1 bulan) dan RAPORT (raport bulanan saja, tanpa nomor/QR).
   Penggambar PDF sertifikat, raport, dan paklaring (jsPDF) dipakai bersama aplikasi (js/app/41-sertifikat.js) dan halaman publik verifikasi (verifikasi.html).
   Murni gambar: TIDAK memanggil server dan tidak membaca konfigurasi. Semua data datang lewat parameter:
   sertPdf({jenis, isi, nomor, kode, tanggal_terbit, kota, group, penanda:[{nama, jabatan, kota, ttd_data}], penerbit:{nama_perusahaan, departemen, logo}, pratinjau, perkiraan})
   sertRaster(doc) memberi gambar tiap halaman (pdf.js) untuk pratinjau; gagal = pemanggil memakai iframe PDF. */
var SRT_LIB = {jspdf: 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js', qr: 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js'};
var SKP_BLN_PDF = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
function sertNamaBerkas(jenis, nama) { return (jenis === 'STUDENT' ? 'Sertifikat ' : (jenis === 'BULANAN' ? 'Sertifikat Bulanan ' : (jenis === 'RAPORT' ? 'Raport ' : 'Paklaring '))) + String(nama || '').replace(/[^A-Za-z0-9 ._-]/g, '').trim().replace(/\s+/g, ' ') + '.pdf'; }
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
  return Number(m[3]) + ' ' + SKP_BLN_PDF[Number(m[2]) - 1] + ' ' + m[1];
}
function sertBln(per) { var m = /^(\d{4})-(\d{2})/.exec(String(per || '')); return m ? SKP_BLN_PDF[Number(m[2]) - 1].substring(0, 3) + ' ' + m[1] : String(per || ''); }
function sertUrlVerifikasi(kode) { return location.origin + '/verify?kode=' + String(kode || '').replace(/-/g, ''); }
var SRT_W = 841.89, SRT_H = 595.28;
// Warna dan huruf mengikuti desain yang disetujui (artifact 779b6459: Student, Raport, Paklaring).
var SRT_TINTA = [18, 48, 31], SRT_HIJAU = [31, 122, 63], SRT_EMAS = [169, 124, 36], SRT_EMAS_T = [156, 114, 32], SRT_EMAS_GARIS = [176, 141, 60];
var SRT_MUTED = [74, 95, 82], SRT_BADAN = [52, 73, 60], SRT_KRIM = [241, 238, 231];
var SRT_SERIF = ['times', 'normal'], SRT_SERIF_B = ['times', 'bold'], SRT_SANS = ['helvetica', 'normal'], SRT_SANS_B = ['helvetica', 'bold'];
var SRT_LINGKAR_DEPAN = [[800, 90, 170], [790, 440, 150], [800, 760, 140]], SRT_LINGKAR_RAPORT = [[1010, 60, 170], [300, 790, 150]];
// Logo perusahaan: isi dengan data URL (PNG/JPG) bila sudah tersedia; kosong = header hanya teks.
var SRT_LOGO_DATA = '';
var SRT_PEN = {nama_perusahaan: 'BUMITAMA GUNAJAYA AGRO GROUP', departemen: 'CORPORATE DEVELOPMENT'};   // diganti per PDF dari o.penerbit (salinan beku dokumen / profil aktif)
function sertJudul(t) { return String(t || '').toLowerCase().replace(/(^|\s)(\S)/g, function (m, a, b) { return a + b.toUpperCase(); }); }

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
  sertT(d, sertJudul(SRT_PEN.departemen), xTeks + 8, yPx + 26, 22, SRT_SERIF_B, SRT_TINTA);
  sertT(d, String(SRT_PEN.nama_perusahaan || '').toUpperCase(), xTeks + 8, yPx + 48, 12, SRT_SANS_B, SRT_EMAS_T, null, 2);
}
function sertQr(d, x, y, ukuran, kode) {   // x, y, ukuran dalam satuan PDF (pt)
  var q = window.qrcode(0, SRT_LOGO_DATA ? 'H' : 'M'); q.addData(sertUrlVerifikasi(kode)); q.make();
  var n = q.getModuleCount(), s = ukuran / n; d.setFillColor(0, 0, 0);
  for (var r = 0; r < n; r++) { for (var c = 0; c < n; c++) { if (q.isDark(r, c)) { d.rect(x + c * s, y + r * s, s + 0.2, s + 0.2, 'F'); } } }
  if (!SRT_LOGO_DATA) { return; }
  var k = ukuran * 0.27, cx = x + ukuran / 2, cy = y + ukuran / 2;   // logo penerbit di tengah, koreksi kesalahan H
  d.setFillColor(255, 255, 255); d.roundedRect(cx - k / 2, cy - k / 2, k, k, k * 0.16, k * 0.16, 'F');
  sertGambarFit(d, SRT_LOGO_DATA, (cx - k * 0.42) / sertP(1), (cy - k * 0.42) / sertP(1), k * 0.84 / sertP(1), k * 0.84 / sertP(1));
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
  var p = (o.penanda && o.penanda[0]) || {}, tengah = o.isi && o.isi.project_cetak && o.isi.project_cetak.length > 1 ? 700 : 650;   // CH-253: bergeser ke kanan bila daftar Project lebih dari satu
  sertT(d, (o.kota ? o.kota + ', ' : '') + sertTgl(o.tanggal_terbit), tengah, 628, 12, SRT_SANS, SRT_BADAN, {align: 'center'});
  sertT(d, p.nama || '', tengah, 731, 17, SRT_SERIF_B, SRT_TINTA, {align: 'center'});
  sertKotak(d, tengah - 130, 738, 260, 2, SRT_EMAS_GARIS);
  sertT(d, p.jabatan || '', tengah, 752, 11.5, SRT_SANS, SRT_MUTED, {align: 'center'});
  sertGambarFit(d, p.ttd_data, tengah - 130, 606, 260, 128);   // tanda tangan besar, boleh menimpa tanggal di atas dan nama di bawah (digambar terakhir)
}
function sertNamaBesar(d, nama) {   // nama lengkap: tebal, muat satu baris (mengecil bila terlalu panjang), rapat dengan baris "presented to"
  var uk = 52; d.setFont('times', 'bold');
  while (uk > 30) { d.setFontSize(sertP(uk)); if (d.getTextWidth(String(nama)) / 0.75 <= 650) { break; } uk -= 2; }
  sertT(d, nama, 130, 388, uk, SRT_SERIF_B, SRT_TINTA);
}
// CH-253: paling banyak 3 Project. Dokumen lama tanpa project_cetak tetap mencetak satu Project seperti semula.
function sertProjectCetak(x) { var l = x.project_cetak && x.project_cetak.length ? x.project_cetak : (x.project || []).slice(0, 1); return l.slice(0, 3); }
function sertDaftarProject(d, daftar, x, lebar) {
  var l = daftar.length ? daftar : ['–'];
  d.setFont('times', 'bold');
  if (l.length === 1) {
    var u = 20;
    while (u > 14) { d.setFontSize(sertP(u)); if (d.getTextWidth(String(l[0])) / 0.75 <= lebar) { break; } u -= 0.5; }
    d.setFontSize(sertP(u));
    if (d.getTextWidth(String(l[0])) / 0.75 <= lebar) { sertT(d, l[0], x, 574, u, SRT_SERIF_B, SRT_HIJAU); return; }
    var pot; while (true) { d.setFontSize(sertP(u)); pot = d.splitTextToSize(String(l[0]), sertP(lebar)); if (u <= 10 || pot.length * u * 1.3 <= 74) { break; } u -= 0.5; }   // judul panjang: pecah jadi beberapa baris
    pot.forEach(function (t, i) { sertT(d, t, x, 568 + i * u * 1.3, u, SRT_SERIF_B, SRT_HIJAU); }); return;
  }
  var uk = 16, baris;
  var susun = function () { d.setFontSize(sertP(uk)); baris = []; l.forEach(function (n, i) { d.splitTextToSize(String(n), sertP(lebar - 18)).forEach(function (t, k) { baris.push([k ? '' : (i + 1) + '.', t]); }); }); };
  susun();
  while (uk > 13 && baris.length > l.length) { uk -= 0.5; susun(); }
  while (uk > 10 && baris.length * uk * 1.22 > 74) { uk -= 0.5; susun(); }
  baris.forEach(function (t, i) { var y = 568 + i * (baris.length <= 3 ? uk * 1.45 : uk * 1.22); if (t[0]) { sertT(d, t[0], x, y, uk, SRT_SERIF_B, SRT_HIJAU); } sertT(d, t[1], x + 18, y, uk, SRT_SERIF_B, SRT_HIJAU); });
}
function sertHalStudent(d, o) {
  var x = o.isi, skor = (x.skor !== null && x.skor !== undefined) ? String(x.skor) : '–';
  var pen = x.varian === 'PENELITIAN', ringkas = !!x.ringkas;   // Web 941: varian Penelitian ("OF RESEARCH") dan berkas Ringkas (tanpa skor akhir dan Raport)
  sertLatarDesain(d, SRT_LINGKAR_DEPAN); sertKolomTile(d); sertBingkaiDesain(d, 806);
  if (o.pratinjau) { sertWatermark(d); }
  sertHeaderPerusahaan(d, 130, 58, 74);
  sertT(d, 'CERTIFICATE', 130, 231, 74, SRT_SERIF, SRT_TINTA);
  sertT(d, pen ? 'OF RESEARCH' : 'OF COMPLETION', 130, 277, 24, SRT_SANS_B, SRT_EMAS, null, 14);
  sertKotak(d, 130, 299, 96, 3, SRT_EMAS_GARIS);
  sertT(d, 'This certificate is proudly presented to', 130, 333, 15, SRT_SANS, SRT_MUTED, null, 1);
  sertNamaBesar(d, x.nama || '');
  var idn = ((x.status_peserta ? x.status_peserta + ' ' : '') + (x.jenjang_label ? x.jenjang_label + ' ' : '') + (x.institusi || 'Peserta') + (x.nim ? ' (' + x.nim + ')' : '')), ukI = 17;   // jenjang (bila ada) setelah Mahasiswa/Mahasiswi
  while (ukI > 12) { d.setFont(SRT_SANS_B[0], SRT_SANS_B[1]); d.setFontSize(sertP(ukI)); if (d.getTextWidth(idn) / 0.75 <= 650) { break; } ukI -= 1; }
  sertT(d, sertPotongTeks(idn, 110), 130, 424, ukI, SRT_SANS_B, SRT_BADAN);
  var lokasi = (x.lokasi || o.group || sertJudul(SRT_PEN.departemen)), periode = sertTgl(x.mulai) + (pen ? ' sampai ' : ' - ') + sertTgl(x.selesai);
  sertPar(d, pen ? ('telah menyelesaikan kegiatan penelitian di ' + lokasi + ' pada periode ' + periode + ', dengan menunjukkan sikap disiplin, bertanggung jawab, dan aktif dalam kegiatan yang diberikan.')
    : ('atas partisipasinya dalam kegiatan ' + (x.keterlibatan || 'magang') + ' di ' + lokasi + ' pada ' + periode + ', dengan menunjukkan sikap disiplin, bertanggung jawab, dan aktif dalam kegiatan yang diberikan.'), 130, 458, 650, 17, SRT_BADAN, 1.6, SRT_SANS);
  if (ringkas) {   // Ringkas: tanpa SKOR AKHIR; PROJECT naik ke kolom kiri
    sertT(d, 'PROJECT', 130, 544, 11, SRT_SANS_B, SRT_MUTED, null, 2);
    sertDaftarProject(d, sertProjectCetak(x), 130, sertProjectCetak(x).length > 1 ? 492 : 620);
    sertBlokQrDesain(d, o, 130, 678); sertBlokTtdDesain(d, o);
    return;
  }
  sertT(d, 'SKOR AKHIR', 130, 544, 11, SRT_SANS_B, SRT_MUTED, null, 2);
  d.setFont('times', 'bold'); d.setFontSize(sertP(34));
  var lebarSkor = d.getTextWidth(skor) / 0.75;
  sertT(d, skor, 130, 580, 34, SRT_SERIF_B, SRT_EMAS);
  var adaSkor = x.skor !== null && x.skor !== undefined && x.skor !== '';   // Web 1090: tanpa bulan berskor (tim yang baru memakai TEMPS) cukup "–", tanpa "/ 100" dan tanpa "per tanggal"
  if (adaSkor) { sertT(d, '/ 100', 130 + lebarSkor + 4, 580, 13, SRT_SANS, SRT_MUTED); }
  if (adaSkor && x.skor_per) { sertT(d, 'per ' + sertTgl(x.skor_per), 130, 604, 9.5, SRT_SANS, SRT_MUTED); }
  var garis = 130 + lebarSkor + 46;
  sertKotak(d, garis, 540, 1, 64, [201, 195, 179]);
  sertT(d, 'PROJECT', garis + 27, 544, 11, SRT_SANS_B, SRT_MUTED, null, 2);
  sertDaftarProject(d, sertProjectCetak(x), garis + 27, sertProjectCetak(x).length > 1 ? 630 - (garis + 27) - 8 : 750 - garis);
  sertBlokQrDesain(d, o, 130, 678); sertBlokTtdDesain(d, o);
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
  sertNamaBesar(d, x.nama || '');
  sertPar(d, 'yang telah bekerja sebagai ' + (x.jabatan || '–') + ' di ' + (o.group || sertJudul(SRT_PEN.departemen)) + ' pada ' + sertTgl(x.mulai) + ' - ' + sertTgl(x.selesai) + '. Selama masa kerjanya, yang bersangkutan telah menunjukkan sikap disiplin dan bertanggung jawab dalam menjalankan tugas yang diberikan.', 130, 440, 650, 17, SRT_BADAN, 1.6, SRT_SANS);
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
/* ---------- Logo lencana (perisai TEMPS, lcnLogo dari js/inti/lencana-logo.js) dirasterkan ke PNG agar bisa masuk PDF ---------- */
var SRT_LCN = {};
function sertLcnKunci(kode, tier) { return String(kode) + '|' + String(tier || ''); }
function sertLcnAda(kode, tier) { return !!SRT_LCN[sertLcnKunci(kode, tier)]; }
function sertSiapLencana(isi) {   // hanya lencana yang akan dicetak: Recognition (3 pertama) dan Koleksi (7 pertama)
  var daftar = (isi.recognition || []).slice(0, 3).concat((isi.koleksi || []).slice(0, 7)), unik = {};
  daftar.forEach(function (t) { if (t && t.kode && typeof lcnLogo === 'function' && typeof LCN_B !== 'undefined' && LCN_B[t.kode]) { unik[sertLcnKunci(t.kode, t.tier)] = t; } });
  return Promise.all(Object.keys(unik).map(function (k) {
    if (SRT_LCN[k]) { return null; }
    return new Promise(function (ok) {
      try {
        var t = unik[k], svg = lcnLogo(t.kode, t.tier, 96, false), im = new Image();
        im.onload = function () { try { var c = document.createElement('canvas'); c.width = 96; c.height = 108; c.getContext('2d').drawImage(im, 0, 0, 96, 108); SRT_LCN[k] = c.toDataURL('image/png'); } catch (e) { } ok(); };
        im.onerror = function () { ok(); };
        im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      } catch (e) { ok(); }
    });
  }));
}
function sertLcnGambar(d, kode, tier, xPx, yPx, wPx) {
  var u = SRT_LCN[sertLcnKunci(kode, tier)]; if (!u) { return; }
  try { d.addImage(u, 'PNG', sertP(xPx), sertP(yPx), sertP(wPx), sertP(wPx * 1.125), undefined, 'FAST'); } catch (e) { }
}
var SRT_GRAFIK_MIN = 3;   // grafik tren tampil hanya bila data bulan >= 3; kurang dari itu: tabel
function sertGrafikBulan(d, bx, by, bulan) {
  d.setFillColor(250, 248, 243); d.setDrawColor(217, 200, 160); d.setLineWidth(0.9);
  d.roundedRect(sertP(bx), sertP(by), sertP(463), sertP(196), sertP(10), sertP(10), 'FD');
  sertT(d, 'SKOR PER BULAN', bx + 12, by + 16, 10.5, SRT_SANS_B, SRT_EMAS_T, null, 2.5);
  sertT(d, 'Skor akhir · bawah: peringkat, lalu Attend. / Submiss. / Assess.', bx + 451, by + 15, 8.5, SRT_SANS, [122, 106, 60], {align: 'right'});
  var oy = by + 24, vals = bulan.map(function (b) { return Number(b.skor_akhir); });
  var ada = vals.filter(function (v) { return isFinite(v); }), lo = 60;
  if (ada.length && Math.min.apply(null, ada) < 60) { lo = Math.max(0, Math.floor(Math.min.apply(null, ada) / 10) * 10); }
  var yy = function (v) { return oy + 100 - (Math.min(100, Math.max(lo, v)) - lo) / (100 - lo) * 60; };
  var n = bulan.length, langkah = n > 1 ? 380 / (n - 1) : 0, px = function (i) { return bx + 56 + (n > 1 ? i * langkah : 190); };
  [lo, Math.round((lo + 100) / 2), 100].forEach(function (g) {
    d.setDrawColor(230, 223, 201); d.setLineWidth(0.6); d.line(sertP(bx + 40), sertP(yy(g)), sertP(bx + 447), sertP(yy(g)));
    sertT(d, String(g), bx + 34, yy(g) + 3, 8.5, SRT_SANS, [122, 106, 60], {align: 'right'});
  });
  // Area gradasi emas di bawah garis: dipotong mengikuti bentuk area, diisi garis-garis tipis yang makin pudar ke bawah
  var seg = [], cur0 = [];
  bulan.forEach(function (b, i) { var v = Number(b.skor_akhir); if (isFinite(v)) { cur0.push([px(i), yy(v)]); } else { if (cur0.length) { seg.push(cur0); } cur0 = []; } });
  if (cur0.length) { seg.push(cur0); }
  var dasar = yy(lo);
  seg.forEach(function (pts) {
    if (pts.length < 2) { return; }
    var atas = Math.min.apply(null, pts.map(function (q) { return q[1]; }));
    d.saveGraphicsState();
    d.moveTo(sertP(pts[0][0]), sertP(dasar));
    pts.forEach(function (q) { d.lineTo(sertP(q[0]), sertP(q[1])); });
    d.lineTo(sertP(pts[pts.length - 1][0]), sertP(dasar)); d.close(); d.clip(); d.discardPath();
    var tinggi = Math.max(1, dasar - atas), n2 = 48;
    for (var k = 0; k < n2; k++) {
      var y0 = atas + tinggi * k / n2;
      d.setGState(new d.GState({opacity: 0.3 * (1 - k / n2) + 0.03}));
      d.setFillColor(214, 170, 62); d.rect(sertP(pts[0][0] - 1), sertP(y0), sertP(pts[pts.length - 1][0] - pts[0][0] + 2), sertP(tinggi / n2 + 0.9), 'F');
    }
    d.restoreGraphicsState();
  });
  d.setDrawColor.apply(d, SRT_EMAS_T); d.setLineWidth(2.1);
  var prev = null;
  bulan.forEach(function (b, i) {
    var v = Number(b.skor_akhir); if (!isFinite(v)) { prev = null; return; }
    var cur = [px(i), yy(v)]; if (prev) { d.line(sertP(prev[0]), sertP(prev[1]), sertP(cur[0]), sertP(cur[1])); } prev = cur;
  });
  bulan.forEach(function (b, i) {
    var v = Number(b.skor_akhir), cx = px(i);
    if (isFinite(v)) {
      var cy = yy(v);
      d.setFillColor(255, 250, 240); d.setDrawColor.apply(d, SRT_EMAS_T); d.setLineWidth(1.6); d.circle(sertP(cx), sertP(cy), sertP(3.4), 'FD');
      d.setFillColor(255, 250, 240); d.setDrawColor(217, 200, 160); d.setLineWidth(0.7); d.roundedRect(sertP(cx - 17), sertP(cy - 25), sertP(34), sertP(16), sertP(8), sertP(8), 'FD');
      sertT(d, sertNil(b.skor_akhir), cx, cy - 13.5, 10.5, SRT_SERIF_B, SRT_EMAS_T, {align: 'center'});
    }
    sertT(d, sertBln(b.periode), cx, oy + 116, 9.5, SRT_SANS_B, SRT_TINTA, {align: 'center'});
    sertT(d, b.peringkat ? '#' + b.peringkat : '–', cx, oy + 126, 8.5, SRT_SANS, [122, 106, 60], {align: 'center'});
    sertT(d, sertNil(b.attendance), cx, oy + 143, 9, SRT_SANS, SRT_TINTA, {align: 'center'});
    sertT(d, sertNil(b.submission), cx, oy + 154, 9, SRT_SANS, SRT_TINTA, {align: 'center'});
    sertT(d, sertNil(b.assessment), cx, oy + 165, 9, SRT_SANS, SRT_TINTA, {align: 'center'});
  });
  d.setDrawColor(217, 200, 160); d.setLineWidth(0.6); d.line(sertP(bx + 12), sertP(oy + 131), sertP(bx + 451), sertP(oy + 131));
  [['Att.', 143], ['Sub.', 154], ['Ass.', 165]].forEach(function (k) { sertT(d, k[0], bx + 34, oy + k[1], 8.5, SRT_SANS_B, [122, 106, 60], {align: 'right'}); });
}
function sertHalRaport(d, o) {
  var x = o.isi, jb = x.jumlah_bulan || 0, skor = (x.skor !== null && x.skor !== undefined) ? String(x.skor) : '–';
  sertLatarDesain(d, SRT_LINGKAR_RAPORT); sertBingkaiDesain(d, 1005);
  if (o.pratinjau) { sertWatermark(d); }
  sertT(d, o.jenis === 'RAPORT' ? 'RAPORT KINERJA BULANAN' : (o.jenis === 'BULANAN' ? 'RAPORT KINERJA · LAMPIRAN SERTIFIKAT BULANAN' : 'RAPORT KINERJA · LAMPIRAN SERTIFIKAT'), 124, 46, 10.5, SRT_SANS_B, SRT_EMAS_T, null, 3);
  sertT(d, x.nama || '', 124, 80, 36, SRT_SERIF, SRT_TINTA);
  sertT(d, (o.jenis === 'RAPORT' || o.jenis === 'BULANAN') ? ((x.label ? x.label + ' · ' : '') + (x.peringkat ? 'Peringkat #' + x.peringkat + (x.dari_n ? ' dari ' + x.dari_n : '') + ' · ' : '') + sertBln(x.periode)) : ((x.institusi || '') + ' · ' + sertTgl(x.mulai) + ' - ' + sertTgl(x.selesai)), 124, 104, 12.5, SRT_SANS, SRT_MUTED);
  var xR = 1066, lgW = 0, xGr = 0;   // dengan logo: susunan dibalik dari halaman 1, ukuran dan jarak diperkecil sebanding (teks 11 px = 1/2 dari 22 px di halaman 1)
  if (SRT_LOGO_DATA) {
    try { var pg = d.getImageProperties(SRT_LOGO_DATA), kk = Math.min(33 / pg.width, 37 / pg.height); lgW = pg.width * kk; } catch (e) { lgW = 25; }
    xGr = 1066 - lgW - 5.5 - 1.5; xR = xGr - 8;
  }
  sertT(d, String(SRT_PEN.departemen || '').toUpperCase(), xR, 52, 11, SRT_SANS_B, SRT_TINTA, {align: 'right'}, 0);
  sertT(d, String(SRT_PEN.nama_perusahaan || '').toUpperCase(), xR, 68, 9.5, SRT_SANS_B, SRT_EMAS_T, {align: 'right'}, 0);
  if (SRT_LOGO_DATA) { sertKotak(d, xGr, 40, 1.5, 37, SRT_EMAS); sertGambarFit(d, SRT_LOGO_DATA, 1066 - lgW, 40, lgW, 37); }
  var kartu = [['SKOR AKHIR', (o.jenis === 'RAPORT' || o.jenis === 'BULANAN') ? 'bulan ' + sertBln(x.periode) : 'dari ' + jb + ' bulan', skor], ['ATTENDANCE', 'rata-rata bulan', sertNil(x.att)], ['SUBMISSION', 'rata-rata bulan', sertNil(x.sub)], ['ASSESSMENT', 'Peer + Staff', sertNil(x.ass)]];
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
  // Skor per bulan: grafik bila data >= 3 bulan (SRT_GRAFIK_MIN), selain itu tabel
  var bx = 124, by = 400;
  var bulanSemua = (x.bulan || []).slice().sort(function (p, q) { return String(p.periode) < String(q.periode) ? -1 : 1; });
  if (bulanSemua.length >= SRT_GRAFIK_MIN) { sertGrafikBulan(d, bx, by, bulanSemua.slice(-6)); } else {
  d.setFillColor(250, 248, 243); d.setDrawColor(217, 200, 160); d.setLineWidth(0.9);
  d.roundedRect(sertP(bx), sertP(by), sertP(463), sertP(196), sertP(10), sertP(10), 'FD');
  sertT(d, 'SKOR PER BULAN', bx + 12, by + 16, 10.5, SRT_SANS_B, SRT_EMAS_T, null, 2.5);
  sertKotak(d, bx + 1, by + 24, 461, 22, [239, 230, 203]);
  [['BULAN', 12, null], ['ATTEND.', 155, 'c'], ['SUBMISS.', 225, 'c'], ['ASSESS.', 295, 'c'], ['SKOR AKHIR', 368, 'c'], ['PERINGKAT', 428, 'c']].forEach(function (k) {
    sertT(d, k[0], bx + k[1], by + 39, 9.5, SRT_SANS_B, SRT_MUTED, k[2] ? {align: 'center'} : null);
  });
  var bulan = (x.bulan || []).slice(0, 5);
  if (!bulan.length) { sertT(d, 'Belum ada data bulan', bx + 12, by + 62, 10.5, SRT_SANS, SRT_MUTED); }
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
  }
  // Top strengths, recognition (menunggu penilaian dan fitur Badge)
  sertT(d, 'TOP STRENGTHS', 603, 412, 10.5, SRT_SANS_B, SRT_EMAS_T, null, 2.5);
  sertChip(d, 603, 420, 463, 34, (x.top && x.top.length) ? x.top.map(function (t) { return t.nama + ' ' + sertNil(t.nilai); }).join('  ·  ') : 'Belum tersedia: data penilaian belum cukup');
  sertT(d, 'RECOGNITION', 603, 478, 10.5, SRT_SANS_B, SRT_EMAS_T, null, 2.5);
  var rcAda = (x.recognition || []).filter(function (t) { return t.kode && sertLcnAda(t.kode, t.tier); });
  if (rcAda.length) {   // ikon perisai + nama (maks 3)
    d.setFillColor(255, 250, 240); d.setDrawColor(201, 161, 63); d.setLineWidth(0.9); d.roundedRect(sertP(603), sertP(486), sertP(463), sertP(36), sertP(10), sertP(10), 'FD');
    rcAda.slice(0, 3).forEach(function (t, k) {
      var rx = 614 + k * 150; sertLcnGambar(d, t.kode, t.tier, rx, 490, 25);
      sertT(d, sertPotongTeks(t.nama, 15), rx + 31, 503, 10, SRT_SANS_B, [107, 78, 16]);
      sertT(d, (t.tier ? t.tier : '') + (t.jumlah > 1 ? (t.tier ? ' ' : '') + '×' + t.jumlah : ''), rx + 31, 515, 9, SRT_SANS, SRT_MUTED);
    });
  } else {
    var rc = (x.recognition || []).map(function (t) { return t.nama + (t.tier ? ' (' + t.tier + ')' : '') + (t.jumlah > 1 ? ' x' + t.jumlah : ''); });
    sertChip(d, 603, 486, 463, 26, rc.length ? sertPotongTeks(rc.slice(0, 3).join(', ') + (rc.length > 3 ? ' +' + (rc.length - 3) : ''), 62) : 'Belum ada badge');
  }
  sertPar(d, '* pada indikator = juara item di timnya. Nilai Peer per indikator tampil bila sedikitnya 3 penilai valid; bila belum, tampil "-".', 603, 538, 463, 9.5, SRT_MUTED, 1.4, SRT_SANS);
  // Improvement dan koleksi badge
  sertT(d, 'IMPROVEMENT · GROWTH FOCUS', 124, 616, 10.5, SRT_SANS_B, SRT_EMAS_T, null, 2.5);
  var im = (x.improvement || []).slice(0, 2);
  if (!im.length) {
    d.setFillColor(250, 248, 243); d.setDrawColor(217, 200, 160); d.roundedRect(sertP(124), sertP(624), sertP(942), sertP(56), sertP(10), sertP(10), 'FD');
    sertT(d, 'Tidak ada Growth Focus', 136, 657, 11.5, SRT_SANS, SRT_MUTED);
  } else {   // kartu Growth Focus (AKTIF / RESOLVED) seperti desain; pil Comeback hanya bila ada
    im.forEach(function (t, k) {
      var cx = 124 + k * 477, cw = 465, aktif = t.status !== 'RESOLVED';
      d.setFillColor(250, 248, 243); d.setDrawColor(217, 200, 160); d.setLineWidth(0.9); d.roundedRect(sertP(cx), sertP(624), sertP(cw), sertP(60), sertP(10), sertP(10), 'FD');
      sertT(d, sertPotongTeks((t.kode ? t.kode + ' · ' : '') + t.nama, 44), cx + 12, 643, 11, SRT_SANS_B, SRT_TINTA);
      sertT(d, aktif ? 'AKTIF' : 'RESOLVED', cx + cw - 12, 643, 9.5, SRT_SANS_B, aktif ? [160, 120, 40] : SRT_HIJAU, {align: 'right'}, 1);
      if (t.tips) { sertPar(d, sertPotongTeks(t.tips, 150), cx + 12, 659, cw - 24, 9.5, SRT_MUTED, 1.3, SRT_SANS); }
    });
    if (x.comeback > 0) {
      d.setFillColor(255, 255, 255); d.setDrawColor.apply(d, SRT_HIJAU); d.setLineWidth(0.9); d.roundedRect(sertP(956), sertP(602), sertP(110), sertP(19), sertP(9.5), sertP(9.5), 'FD');
      sertT(d, 'Comeback ×' + x.comeback, 1011, 615, 9.5, SRT_SANS_B, SRT_HIJAU, {align: 'center'});
    }
  }
  sertT(d, 'KOLEKSI BADGE', 124, 706, 10.5, SRT_SANS_B, SRT_EMAS_T, null, 2.5);
  var klAda = (x.koleksi || []).filter(function (t) { return t.kode && sertLcnAda(t.kode, t.tier); });
  if (klAda.length) {
    klAda.slice(0, 7).forEach(function (t, k) {
      var kx = 124 + k * 135; sertLcnGambar(d, t.kode, t.tier, kx, 713, 24);
      sertT(d, sertPotongTeks(t.nama, 14), kx + 30, 726, 9.5, SRT_SANS_B, SRT_TINTA);
      sertT(d, (t.tier ? t.tier + ' ' : '') + '×' + t.jumlah, kx + 30, 738, 9, SRT_SANS, SRT_MUTED);
    });
  } else {
    var kl = (x.koleksi || []).map(function (t) { return t.nama + ' x' + t.jumlah; });
    sertT(d, kl.length ? sertPotongTeks(kl.join('  ·  '), 150) : 'Belum ada badge', 124, 730, 10.5, SRT_SANS, SRT_MUTED);
  }
  // Footer
  sertKotak(d, 124, 752, 942, 1, [214, 200, 160]);
  sertT(d, o.jenis === 'RAPORT' ? 'Raport bulanan · dokumen informasi, bukan sertifikat' : ('Halaman 2 dari 2 · Lampiran Sertifikat No : ' + (o.nomor || '—')), 124, 768, 9.5, SRT_SANS, SRT_MUTED);
  if (o.jenis !== 'RAPORT') { sertT(d, 'Kode : ' + (o.kode || '—') + '', 1066, 768, 9.5, SRT_SANS, SRT_MUTED, {align: 'right'}); }
}

/* ---------- Sertifikat bulanan (peringkat #1-#3): label Squad of the Month / Runner-up / Third Place, nomor peringkat selalu tampil ---------- */
var SRT_LABEL_BUL = {1: 'SQUAD OF THE MONTH', 2: 'RUNNER-UP', 3: 'THIRD PLACE'};
var SRT_MEDALI = {};   // gambar lencana peringkat (img/medali-1..3.png), sama dengan desain preview
function sertSiapMedali(nomor) {
  if (!(nomor >= 1 && nomor <= 3) || SRT_MEDALI[nomor]) { return Promise.resolve(); }
  return new Promise(function (ok) {
    var im = new Image();
    im.onload = function () { try { var c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); SRT_MEDALI[nomor] = c.toDataURL('image/png'); } catch (e) { } ok(); };
    im.onerror = function () { ok(); };
    im.src = '/img/medali-' + nomor + '.png';
  });
}
function sertMedali(d, cx, cy, r, nomor) {   // medali emas: cincin, wajah, bintang kecil, angka peringkat
  var P = sertP;
  d.setFillColor(150, 108, 28); d.circle(P(cx), P(cy + 3), P(r + 3), 'F');            // bayangan
  d.setFillColor(176, 134, 44); d.circle(P(cx), P(cy), P(r), 'F');                      // cincin luar
  d.setFillColor(226, 190, 96); d.circle(P(cx), P(cy), P(r - 6), 'F');                  // wajah
  d.setFillColor(244, 218, 140); d.circle(P(cx - r * 0.18), P(cy - r * 0.22), P(r * 0.55), 'F');   // kilau
  d.setDrawColor(176, 134, 44); d.setLineWidth(0.8); d.circle(P(cx), P(cy), P(r - 13), 'S');
  d.setFont('times', 'bold'); d.setFontSize(P(r * 1.05)); d.setTextColor(120, 82, 12);
  d.text(String(nomor), P(cx), P(cy + r * 0.38), {align: 'center'});
}
function sertHalBulanan(d, o) {
  var x = o.isi, skor = (x.skor !== null && x.skor !== undefined) ? String(x.skor) : '–', nom = Number(x.peringkat) || 0;
  sertLatarDesain(d, SRT_LINGKAR_DEPAN); sertKolomTile(d); sertBingkaiDesain(d, 806);
  if (o.pratinjau) { sertWatermark(d); }
  sertHeaderPerusahaan(d, 130, 58, 74);
  sertT(d, 'CERTIFICATE', 130, 231, 74, SRT_SERIF, SRT_TINTA);
  sertT(d, 'OF ACHIEVEMENT', 130, 277, 24, SRT_SANS_B, SRT_EMAS, null, 14);
  sertKotak(d, 130, 299, 96, 3, SRT_EMAS_GARIS);
  if (SRT_MEDALI[nom]) { d.addImage(SRT_MEDALI[nom], 'PNG', sertP(688), sertP(146), sertP(128), sertP(150), 'medali' + nom, 'FAST'); }
  else { sertMedali(d, 752, 208, 50, nom); }
  sertT(d, 'This certificate is proudly presented to', 130, 333, 15, SRT_SANS, SRT_MUTED, null, 1);
  sertNamaBesar(d, x.nama || '');
  sertT(d, (SRT_LABEL_BUL[nom] || x.label || '') + '  ·  PERINGKAT #' + nom, 130, 424, 17, SRT_SANS_B, SRT_EMAS_T, null, 1);
  sertPar(d, 'atas capaian kinerja pada bulan ' + sertBln(x.periode).replace(/^(\S+)/, function (m) { return m; }) + ', menempati peringkat ke-' + nom + (x.dari_n ? ' dari ' + x.dari_n + ' anggota' : '') + ' di ' + (o.group || sertJudul(SRT_PEN.departemen)) + ', dengan menunjukkan disiplin, tanggung jawab, dan kontribusi yang konsisten.', 130, 458, 650, 17, SRT_BADAN, 1.5, SRT_SANS);
  sertT(d, 'SKOR AKHIR', 130, 570, 11, SRT_SANS_B, SRT_MUTED, null, 2);
  d.setFont('times', 'bold'); d.setFontSize(sertP(34));
  var lebarSkor = d.getTextWidth(skor) / 0.75;
  sertT(d, skor, 130, 606, 34, SRT_SERIF_B, SRT_EMAS);
  sertT(d, '/ 100', 130 + lebarSkor + 4, 606, 13, SRT_SANS, SRT_MUTED);
  var garis = 130 + lebarSkor + 46;
  sertKotak(d, garis, 566, 1, 46, [201, 195, 179]);
  sertT(d, 'PERIODE', garis + 27, 570, 11, SRT_SANS_B, SRT_MUTED, null, 2);
  sertT(d, sertBln(x.periode), garis + 27, 600, 20, SRT_SERIF_B, SRT_HIJAU);
  sertBlokQrDesain(d, o, 130, 666); sertBlokTtdDesain(d, o);
}
async function sertPdf(o) {
  await sertMuatLib();
  var pe = o.penerbit || {};
  SRT_LOGO_DATA = pe.logo || '';
  SRT_PEN = {nama_perusahaan: pe.nama_perusahaan || 'BUMITAMA GUNAJAYA AGRO GROUP', departemen: pe.departemen || 'CORPORATE DEVELOPMENT'};
  o = Object.assign({}, o, {penanda: (o.penanda || []).map(function (x) { return Object.assign({ttd_data: x.ttd || ''}, x); })});   // ttd (dari server) atau ttd_data (dari layar)
  if (o.jenis === 'BULANAN' && o.isi) { await sertSiapMedali(Number(o.isi.peringkat) || 0); }
  if ((o.jenis === 'STUDENT' || o.jenis === 'BULANAN' || o.jenis === 'RAPORT') && o.isi) { try { await sertSiapLencana(o.isi); } catch (e) { } }
  var d = new window.jspdf.jsPDF({orientation: 'landscape', unit: 'pt', format: 'a4'});
  if (o.jenis === 'STUDENT') { sertHalStudent(d, o); if (!(o.isi && o.isi.ringkas)) { d.addPage(); sertHalRaport(d, o); } } else if (o.jenis === 'BULANAN') { sertHalBulanan(d, o); d.addPage(); sertHalRaport(d, o); } else if (o.jenis === 'RAPORT') { sertHalRaport(d, o); } else { sertHalPaklaring(d, o); }
  d.setProperties({title: (o.jenis === 'STUDENT' ? 'Sertifikat ' : (o.jenis === 'BULANAN' ? 'Sertifikat Bulanan ' : (o.jenis === 'RAPORT' ? 'Raport ' : 'Paklaring '))) + (o.isi.nama || '') + (o.isi.ringkas ? ' (Ringkas)' : ''), subject: o.nomor || 'Pratinjau', creator: 'TEMPS'});
  return d;
}

/* ---------- Pratinjau sebagai gambar (pdf.js dari cdnjs). Mengembalikan [dataURL halaman 1, 2, ...]; galat = pemanggil memakai cadangan. ---------- */
var SRT_PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js', SRT_PDFJS_W = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
async function sertRaster(doc, lebar) {
  await sertMuatSkrip(SRT_PDFJS, function () { return !!window.pdfjsLib; });
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = SRT_PDFJS_W;
  var pdf = await window.pdfjsLib.getDocument({data: new Uint8Array(doc.output('arraybuffer'))}).promise, hasil = [];
  for (var n = 1; n <= pdf.numPages; n++) {
    var hal = await pdf.getPage(n), v0 = hal.getViewport({scale: 1}), v = hal.getViewport({scale: (lebar || 1100) / v0.width});
    var c = document.createElement('canvas'); c.width = Math.round(v.width); c.height = Math.round(v.height);
    await hal.render({canvasContext: c.getContext('2d'), viewport: v}).promise;
    hasil.push(c.toDataURL('image/jpeg', 0.9));
  }
  return hasil;
}
