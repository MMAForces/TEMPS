/* Kartu ucapan ulang tahun (Web 1266). Tombol "Kirim" di Beranda > Acara Mendatang > Ulang tahun, Mode Staff untuk anggota timnya, dan anggota untuk Staff-nya (CH-268), pada hari ulang tahunnya.
   Data: tim_saya (nama lengkap, jabatan, institusi), foto_kecil, aset_dok_lihat (logo dan nama perusahaan, department). Kartu digambar di peramban (PNG 1080x1350).
   Tidak ada yang terkirim otomatis: di HP membuka menu Bagikan, di laptop mengunduh gambarnya. */
Object.assign(KAMUS, {'Kirim ucapan': 'Send wishes', 'Kirim': 'Send', 'Kartu ucapan ulang tahun': 'Birthday greeting card', 'Ucapan': 'Greeting', 'Hangat': 'Warm', 'Akrab': 'Casual', 'Formal': 'Formal', 'Unduh': 'Download', 'Membuat kartu…': 'Creating card…', 'Kartu gagal dibuat. Coba lagi.': 'Card could not be created. Try again.', 'Anggota tidak ditemukan di tim Anda.': 'Member not found in your team.'});
var KU_UCAPAN = [
  ['Hangat', 'Terima kasih atas dedikasi dan semangat yang Anda bawa setiap hari. Semoga di usia yang baru, Anda selalu sehat, bahagia, dan dilapangkan jalan untuk terus bertumbuh.'],
  ['Akrab', 'Kehadiranmu membuat tim ini lebih kuat. Terima kasih untuk setiap usahamu, termasuk yang tidak selalu terlihat. Semoga tahun ini membawamu sehat, bahagia, dan makin dekat dengan cita-citamu.'],
  ['Formal', 'Selamat bertambah usia. Semoga senantiasa sehat, sukses dalam setiap langkah, dan bahagia bersama keluarga. Terima kasih atas kontribusi Anda bagi tim.']];
var KU_UCAPAN_ATASAN = [   // CH-268: ucapan dari anggota untuk Staff-nya
  ['Hangat', 'Terima kasih atas bimbingan, kesabaran, dan teladan yang Anda berikan. Semoga di usia yang baru, Anda selalu sehat, bahagia, dan dimudahkan dalam setiap langkah.'],
  ['Akrab', 'Terima kasih sudah membimbing kami dan selalu memberi ruang untuk belajar. Semoga tahun ini membawa banyak kabar baik, kesehatan, dan semangat baru.'],
  ['Formal', 'Selamat bertambah usia. Semoga senantiasa diberikan kesehatan, kebahagiaan, dan kesuksesan. Terima kasih atas arahan dan dukungan Anda bagi kami.']];
var KU_ATASAN = {};
var KU = {d: null, blob: null, urut: 0, tunda: null};
function kuTombol(x, t) {   // dipakai bdUltahBaris: pada harinya, bukan diri sendiri; Mode Staff untuk anggota tim, anggota untuk Staff-nya (x.atasan dari server)
  if (bdSelisih(t) > 0 || !x.id || (PROF_C && x.id === PROF_C.person_id)) { return ''; }
  if (khStaff() ? x.tim === false : !x.atasan) { return ''; }
  if (!khStaff()) { KU_ATASAN[x.id] = x.atasan; }
  return '<button type="button" class="ku-b" onclick="kuBuka(\'' + esc(x.id) + '\',\'' + esc(t) + '\')"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 3 10.5 13.5M21 3l-6.5 18-4-7.5L3 9.5z"/></svg>' + esc(tt('Kirim ucapan')) + '</button>';
}
async function kuBuka(id, tanggal) {
  var n = ++KU.urut; KU.d = null; KU.blob = null;
  var keAtasan = !khStaff(); KU.pilihan = keAtasan ? KU_UCAPAN_ATASAN : KU_UCAPAN;
  dlg('<h3>' + esc(tt('Kartu ucapan ulang tahun')) + '</h3><div id="kuIsi"><p class="m">' + esc(tt('Membuat kartu…')) + '</p></div><button type="button" class="s" onclick="tutupDlg()">Tutup</button>');
  try {
    var hs = await Promise.all([keAtasan ? {kode_hasil: 'OK', data: {}} : ambil('tim_saya', {}, {cache: true}), ambil('aset_dok_lihat', {})]);
    if (n !== KU.urut || !el('kuIsi')) { return; }
    if (hs[0].kode_hasil !== 'OK') { el('kuIsi').innerHTML = '<p class="m">' + esc(pesanHasil(hs[0]).teks) + '</p>'; return; }
    var a0 = KU_ATASAN[id], m = keAtasan ? (a0 && {nama_lengkap: a0.nama_lengkap, jabatan: a0.jabatan, ada_foto: true}) : (hs[0].data.anggota || []).filter(function (a) { return a.id === id; })[0];
    if (!m) { el('kuIsi').innerHTML = '<p class="m">' + esc(tt('Anggota tidak ditemukan di tim Anda.')) + '</p>'; return; }
    if (m.ada_foto && !FOTO_KECIL[id]) { var f = await ambil('foto_kecil', {ids: [id]}); if (f.kode_hasil === 'OK' && f.data) { fotoTerima(f.data); } }
    var ad = hs[1].kode_hasil === 'OK' ? hs[1].data : {}, pn = ad.penerbit || {};
    var im = await Promise.all([FOTO_KECIL[id] || '', ad.logo ? ad.logo.gambar : '', '/img/ikon-512.png'].map(psjGambarMuat));
    if (document.fonts && document.fonts.load) { await Promise.all(['800 24px Montserrat', '900 80px Montserrat', '400 28px "DM Sans"', '700 27px "DM Sans"'].map(function (x) { return document.fonts.load(x).catch(function () {}); })); }
    if (n !== KU.urut || !el('kuIsi')) { return; }
    KU.d = {nama: m.nama_lengkap || m.nama || '', sub: (m.tipe === 'STUDENT' || m.tipe === 'WM_STUDENT' || m.institusi) ? (m.institusi || '') : (m.jabatan || ''), tanggal: tanggal,
      perusahaan: String(pn.nama_perusahaan || '').replace(/^PT\.?\s+/i, ''), departemen: String(pn.departemen || '').replace(/\s+Department$|^Departemen\s+/i, ''), foto: im[0], logo: im[1], temps: im[2]};
    el('kuIsi').innerHTML = '<img id="kuImg" class="ku-img" alt="' + esc(tt('Kartu ucapan ulang tahun')) + '"><div class="ku-op">' + KU.pilihan.map(function (u, i) { return '<button type="button" class="ku-o' + (i ? '' : ' on') + '" onclick="kuPilih(' + i + ')">' + esc(tt(u[0])) + '</button>'; }).join('') + '</div><textarea id="kuTeks" rows="4" maxlength="240" aria-label="' + esc(tt('Ucapan')) + '" oninput="kuTunda()"></textarea><div class="ku-aksi"><button type="button" id="kuKirim" onclick="kuKirim()">' + esc(tt('Kirim ucapan')) + '</button><button type="button" class="s" onclick="kuUnduh()">' + esc(tt('Unduh')) + '</button></div>';
    el('kuTeks').value = KU.pilihan[0][1]; kuGambar();
  } catch (e) { console.error(e); if (n === KU.urut && el('kuIsi')) { el('kuIsi').innerHTML = '<p class="m">' + esc(tt('Kartu gagal dibuat. Coba lagi.')) + '</p>'; } }
}
function kuPilih(i) { var t = el('kuTeks'); if (!t) { return; } t.value = KU.pilihan[i][1]; document.querySelectorAll('.ku-o').forEach(function (b, j) { b.classList.toggle('on', i === j); }); kuGambar(); }
function kuTunda() { KU.blob = null; clearTimeout(KU.tunda); KU.tunda = setTimeout(kuGambar, 300); }
function kuGambar() {
  var t = el('kuTeks'), img = el('kuImg'); if (!t || !img || !KU.d) { return; }
  var c = kuLukis(KU.d, t.value), n = KU.urut; KU.blob = null; img.src = c.toDataURL('image/png');
  c.toBlob(function (b) { if (n === KU.urut) { KU.blob = b; } }, 'image/png');
}
function kuNamaBerkas() { return 'Kartu Ulang Tahun ' + String(KU.d.nama).replace(/[^\p{L}\p{N} .\-]/gu, '') + '.png'; }
function kuUnduh() {
  if (!KU.blob || !KU.d) { return; }
  var a = document.createElement('a'); a.href = URL.createObjectURL(KU.blob); a.download = kuNamaBerkas(); document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function () { URL.revokeObjectURL(a.href); }, 30000);
}
function kuKirim() {   // gambar sudah disiapkan, sehingga menu Bagikan dipanggil langsung dari ketukan
  if (!KU.blob || !KU.d) { return; }
  var f = null; try { f = new File([KU.blob], kuNamaBerkas(), {type: 'image/png'}); } catch (e) { f = null; }
  if (f && window.matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({files: [f]})) {
    navigator.share({files: [f]}).catch(function (e) { if (!e || e.name !== 'AbortError') { kuUnduh(); } });
  } else { kuUnduh(); }
}

// ---------- Lukisan ----------
function kuBaris(x, teks, maks) {
  var out = [''];
  String(teks || '').split(/\s+/).filter(Boolean).forEach(function (k) { var z = out.length - 1, coba = out[z] ? out[z] + ' ' + k : k; if (out[z] && x.measureText(coba).width > maks) { out.push(k); } else { out[z] = coba; } });
  return out;
}
function kuLukis(d, ucapan) {
  var W = 1080, H = 1350, P = Math.PI, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
  function kotak(px, py, w, h, r) { x.beginPath(); x.moveTo(px + r, py); x.arcTo(px + w, py, px + w, py + h, r); x.arcTo(px + w, py + h, px, py + h, r); x.arcTo(px, py + h, px, py, r); x.arcTo(px, py, px + w, py, r); x.closePath(); }
  function teks(t, px, py, font, warna, rata, maks) { x.font = font; x.textAlign = rata || 'center'; x.textBaseline = 'middle'; x.fillStyle = warna; if (maks) { x.fillText(t, px, py, maks); } else { x.fillText(t, px, py); } }
  // latar
  x.fillStyle = '#041a1d'; x.fillRect(0, 0, W, H);
  x.save(); x.translate(540, 486); x.scale(1, 8 / 9); var g = x.createRadialGradient(0, 0, 0, 0, 0, 900); g.addColorStop(0, '#2f7560'); g.addColorStop(.45, '#10443f'); g.addColorStop(1, '#041a1d'); x.fillStyle = g; x.fillRect(-1100, -1100, 2200, 2400); x.restore();
  // confetti (acak berbiji: hasil selalu sama)
  var benih = 7, acak = function () { benih = (benih * 16807) % 2147483647; return benih / 2147483647; }, WR = ['#f6c449', '#ff8f7a', '#4fd0b6', '#ffe3a0', '#8fb8ff'];
  var larang = [[130, 190, 950, 470], [350, 470, 730, 880], [120, 880, 960, 1210], [20, 1230, 1060, 1320]], i = 0;
  while (i < 70) { var a = acak() * W, b = acak() * H; if (larang.some(function (q) { return a > q[0] && a < q[2] && b > q[1] && b < q[3]; })) { continue; } i++;
    var s = 8 + acak() * 10; x.fillStyle = WR[Math.floor(acak() * WR.length)];
    if (i % 3 === 0) { x.beginPath(); x.arc(a, b, s / 3, 0, 2 * P); x.fill(); } else { x.save(); x.translate(a, b); x.rotate(acak() * P); x.fillRect(-s / 2, -s / 5, s, s / 2.4); x.restore(); } }
  // bendera
  x.strokeStyle = '#caa25a'; x.lineWidth = 4; x.beginPath(); x.moveTo(-10, 26); x.quadraticCurveTo(540, 150, 1090, 26); x.stroke();
  for (i = 0; i < 13; i++) { var u = (i + .5) / 13; x.save(); x.translate(-10 + 1100 * u, 26 + 248 * u * (1 - u)); x.rotate(Math.atan(248 * (1 - 2 * u) / 1100)); x.fillStyle = WR[i % WR.length]; x.beginPath(); x.moveTo(-32, 0); x.lineTo(32, 0); x.lineTo(0, 66); x.closePath(); x.fill(); x.restore(); }
  // balon
  [[108, 620, 1, '#ff9d8a', '#d8584a'], [205, 780, .72, '#f9d270', '#c8901f'], [972, 590, 1, '#5fd9c0', '#14806e'], [880, 790, .72, '#a9c8ff', '#4a70c4']].forEach(function (q) {
    x.save(); x.translate(q[0], q[1]); x.scale(q[2], q[2]);
    x.strokeStyle = q[4]; x.globalAlpha = .55; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 118); x.bezierCurveTo(-18, 170, 22, 205, -4, 290); x.stroke(); x.globalAlpha = 1;
    var r = x.createRadialGradient(-25, -41, 0, -25, -41, 140); r.addColorStop(0, '#fff'); r.addColorStop(.22, q[3]); r.addColorStop(1, q[4]); x.fillStyle = r; x.beginPath(); x.ellipse(0, 0, 82, 102, 0, 0, 2 * P); x.fill();
    x.fillStyle = q[4]; x.beginPath(); x.moveTo(-12, 112); x.lineTo(0, 98); x.lineTo(12, 112); x.closePath(); x.fill(); x.restore(); });
  // judul dan tanggal
  if ('letterSpacing' in x) { x.letterSpacing = '14px'; }
  teks('SELAMAT', 547, 228, '600 34px "DM Sans", sans-serif', '#eafff7');
  if ('letterSpacing' in x) { x.letterSpacing = '0px'; }
  x.font = '900 92px Montserrat, sans-serif'; var jf = Math.min(92, 92 * 740 / Math.max(1, x.measureText('ULANG TAHUN').width)), fj = '900 ' + jf + 'px Montserrat, sans-serif';
  teks('ULANG TAHUN', 540, 308, fj, 'rgba(90,55,5,.35)');
  var gj = x.createLinearGradient(0, 265, 0, 340); gj.addColorStop(0, '#fff3c4'); gj.addColorStop(.58, '#f6c449'); gj.addColorStop(1, '#c98a22'); teks('ULANG TAHUN', 540, 303, fj, gj);
  var p = String(d.tanggal).split('-'), tgl = Number(p[2]) + ' ' + ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'][Number(p[1]) - 1] + ' ' + p[0];
  x.font = '700 25px "DM Sans", sans-serif'; var lt = x.measureText(tgl).width + 50; x.fillStyle = 'rgba(246,196,73,.12)'; kotak(540 - lt / 2, 366, lt, 48, 24); x.fill(); x.strokeStyle = 'rgba(246,196,73,.6)'; x.lineWidth = 1.5; x.stroke(); teks(tgl, 540, 391, x.font, '#ffe3a0');
  // foto
  var cx = 540, cy = 632;
  var gr = x.createLinearGradient(cx - 162, cy - 162, cx + 162, cy + 162); ['#fff3c4', '#f6c449', '#b9771a', '#ffe9a8', '#8a5a10'].forEach(function (w, i) { gr.addColorStop(i / 4, w); });
  x.save(); x.shadowColor = 'rgba(246,196,73,.65)'; x.shadowBlur = 70; x.fillStyle = gr; x.beginPath(); x.arc(cx, cy, 162, 0, 2 * P); x.fill(); x.restore();
  x.fillStyle = '#0b2f2c'; x.beginPath(); x.arc(cx, cy, 152, 0, 2 * P); x.fill();
  x.save(); x.beginPath(); x.arc(cx, cy, 147, 0, 2 * P); x.clip(); x.fillStyle = '#cfe6e0'; x.fillRect(cx - 147, cy - 147, 294, 294);
  if (d.foto) { var si = Math.min(d.foto.width, d.foto.height); x.imageSmoothingQuality = 'high'; x.drawImage(d.foto, (d.foto.width - si) / 2, (d.foto.height - si) / 2, si, si, cx - 147, cy - 147, 294, 294); }
  else { teks(inisialPsj(d.nama), cx, cy, '800 100px Montserrat, sans-serif', '#3d7f74'); }
  x.restore();
  // nama lengkap (maksimal 2 baris) dan jabatan/institusi
  var fs = 50, br; for (;;) { x.font = '800 ' + fs + 'px Montserrat, sans-serif'; br = kuBaris(x, d.nama, 620); if ((br.length <= 2 && br.every(function (z) { return x.measureText(z).width <= 620; })) || fs <= 28) { break; } fs -= 2; }
  var y = 838; br.slice(0, 2).forEach(function (z) { teks(z, 540, y, '800 ' + fs + 'px Montserrat, sans-serif', '#eafff7', 'center', 700); y += fs * 1.15; });
  y += fs / 2 + 22 - fs * 1.15;
  if (d.sub) { teks(d.sub, 540, y + 2, '700 27px "DM Sans", sans-serif', '#ffe3a0', 'center', 700); y += 40; }
  // ucapan: huruf dikecilkan bila panjang agar tidak menabrak penutup
  var fu = 28, bu, atas = y + 14, batas = 1124; for (;;) { x.font = '400 ' + fu + 'px "DM Sans", sans-serif'; bu = kuBaris(x, ucapan, 860); if (atas + bu.length * fu * 1.5 <= batas || fu <= 18) { break; } fu -= 1; }
  bu.forEach(function (z, i) { teks(z, 540, atas + fu * .8 + i * fu * 1.5, '400 ' + fu + 'px "DM Sans", sans-serif', '#eafff7', 'center', 940); });
  var ttd = Math.min(atas + bu.length * fu * 1.5 + 32, 1156);   // penutup mengikuti akhir ucapan, tetap berjarak dari pojok bawah
  teks('Salam hangat,', 540, ttd, '400 25px "DM Sans", sans-serif', '#d5ebe4'); teks('Segenap Tim', 540, ttd + 35, '700 31px "DM Sans", sans-serif', '#eafff7');
  // pojok bawah: perusahaan (kiri) dan TEMPS (kanan); tinggi logo = tinggi dua baris tulisan
  var tx = 40;
  if (d.logo) { x.fillStyle = '#fff'; kotak(40, 1268, 42, 42, 10); x.fill(); var sk = Math.min(34 / d.logo.width, 34 / d.logo.height); x.drawImage(d.logo, 61 - d.logo.width * sk / 2, 1289 - d.logo.height * sk / 2, d.logo.width * sk, d.logo.height * sk); tx = 93; }
  if (d.perusahaan) { teks(d.perusahaan, tx, 1278, '800 19px Montserrat, sans-serif', '#eafff7', 'left', 420); }
  if (d.departemen) { teks(d.departemen, tx, 1301, '400 14px "DM Sans", sans-serif', '#c4dcd5', 'left', 420); }
  if (d.temps) { x.save(); kotak(998, 1268, 42, 42, 10); x.clip(); x.drawImage(d.temps, 998, 1268, 42, 42); x.restore(); }
  if ('letterSpacing' in x) { x.letterSpacing = '1.5px'; }
  teks('TEMPS', 987, 1278, '800 21px Montserrat, sans-serif', '#eafff7', 'right');
  if ('letterSpacing' in x) { x.letterSpacing = '0px'; }
  teks('Team Management & Performance System', 987, 1301, '400 14px "DM Sans", sans-serif', '#c4dcd5', 'right');
  return c;
}
