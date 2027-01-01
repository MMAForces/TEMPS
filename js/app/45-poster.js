/* Poster juara bulanan (tab Final & Reveal, khusus Staff, hanya sesudah Reveal). Digambar di peramban lalu diunduh sebagai PNG 1080x1350.
   Data: juara dari sertifikat_bulanan_daftar (nama lengkap, nomor sama dengan tayangan), foto dari foto_kecil, logo perusahaan aktif dari aset_dok_lihat. */
Object.assign(KAMUS, {'Unduh poster juara': 'Download winners poster', 'Membuat poster…': 'Creating poster…', 'Belum ada juara untuk bulan ini.': 'No winners for this month yet.', 'Poster gagal dibuat. Coba lagi.': 'Poster could not be created. Try again.', 'PERINGKAT TERBAIK BULAN INI': 'TOP RANKS OF THE MONTH', 'JUARA': 'RANK'});
var PSJ = {sibuk: false};
function psjGambarMuat(src) { return new Promise(function (ok) { if (!src) { ok(null); return; } var im = new Image(); im.onload = function () { ok(im); }; im.onerror = function () { ok(null); }; im.src = src; }); }
async function psjUnduh() {
  if (PSJ.sibuk || !FNL.d) { return; }
  var ym = FNL.d.bulan, b = el('psjBtn'), g = el('psjPesan'); PSJ.sibuk = true;
  if (b) { b.disabled = true; b.textContent = tt('Membuat poster…'); } if (g) { g.textContent = ''; }
  try {
    var hs = await Promise.all([ambil('sertifikat_bulanan_daftar', {periode: ym}), ambil('aset_dok_lihat', {})]);
    if (hs[0].kode_hasil !== 'OK') { if (g) { g.textContent = pesanHasil(hs[0]).teks; } return; }
    var juara = (hs[0].data.baris || []).filter(function (x) { return x.peringkat >= 1 && x.peringkat <= 3; }).sort(function (a, c) { return a.peringkat - c.peringkat; }).slice(0, 3);
    if (!juara.length || hs[0].data.periode !== ym) { if (g) { g.textContent = tt('Belum ada juara untuk bulan ini.'); } return; }
    var ids = juara.map(function (x) { return x.person_id; }), perlu = ids.filter(function (id) { return !FOTO_KECIL[id]; });
    if (perlu.length) { var f = await ambil('foto_kecil', {ids: perlu}); if (f.kode_hasil === 'OK' && f.data) { fotoTerima(f.data); } }
    var ad = hs[1].kode_hasil === 'OK' && hs[1].data ? hs[1].data : {}, pn = ad.penerbit || {};
    var src = ['/img/ikon-512.png', ad.logo ? ad.logo.gambar : ''].concat(ids.map(function (id) { return FOTO_KECIL[id] || ''; }));
    var im = await Promise.all(src.map(psjGambarMuat));
    await psjHuruf();
    var c = psjLukis({juara: juara, bulan: skpPeriodeTeks('BULAN', ym), temps: im[0], logo: im[1], foto: im.slice(2),
      perusahaan: String(pn.nama_perusahaan || '').replace(/^PT\.?\s+/i, ''), departemen: String(pn.departemen || '').replace(/\s+Department$|^Departemen\s+/i, '')});
    var blob = await new Promise(function (ok) { c.toBlob(ok, 'image/png'); });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'Poster Juara ' + skpPeriodeTeks('BULAN', ym) + '.png'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 30000);
  } catch (e) { console.error(e); if (g) { g.textContent = tt('Poster gagal dibuat. Coba lagi.'); } }
  finally { PSJ.sibuk = false; var b2 = el('psjBtn'); if (b2) { b2.disabled = false; b2.textContent = tt('Unduh poster juara'); } }
}

// ---------- Lukisan ----------
// WEB 1325: poster terang "panggung marmer" bergaya TEMPS (kepala toska, podium bergaris logam, pita JUARA); kaki sama dengan kartu lain.
var PSJ_HURUF = null;
function psjHuruf() {   // Cinzel 900 untuk judul; bila gagal dimuat, peramban memakai huruf cadangan
  if (!PSJ_HURUF) {
    PSJ_HURUF = new Promise(function (ok) {
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Cinzel:wght@900&display=swap';
      l.onload = ok; l.onerror = function () { PSJ_HURUF = null; ok(); }; document.head.appendChild(l); setTimeout(ok, 4000);
    });
  }
  return PSJ_HURUF.then(function () {
    if (!document.fonts || !document.fonts.load) { return null; }
    return Promise.all(['900 80px Cinzel', '900 60px Montserrat', '800 30px Montserrat', '700 27px "DM Sans"', '400 33px "DM Sans"'].map(function (x) { return document.fonts.load(x).catch(function () {}); }));
  });
}
function psjLukis(d) {
  var W = 1080, H = 1350, P = Math.PI, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d'), bawah = H - 64;
  var EMAS = ['#fff1bd', '#e0ac3a', '#a8741a', '#f7d778', '#b98420'], PERAK = ['#ffffff', '#b9c4cd', '#7d8a95', '#e9eef2', '#929ea8'], PERUNGGU = ['#ffd9bd', '#cf8550', '#8c4a22', '#eeb083', '#9a572b'];
  var MET = {1: EMAS, 2: PERAK, 3: PERUNGGU}, ANGKA = {1: '#a8741a', 2: '#66737e', 3: '#9a572b'};
  function lin(x0, y0, x1, y1, st) { var g = x.createLinearGradient(x0, y0, x1, y1); st.forEach(function (w, i) { g.addColorStop(i / (st.length - 1), w); }); return g; }
  function bulat(a, y, r, w) { x.fillStyle = w; x.beginPath(); x.arc(a, y, r, 0, 2 * P); x.fill(); }
  function bayang(w, blur, y) { x.shadowColor = w; x.shadowBlur = blur; x.shadowOffsetY = y || 0; }
  function sinar(a, y, r, rgb, al) { var g = x.createRadialGradient(a, y, 0, a, y, r); g.addColorStop(0, 'rgba(' + rgb + ',' + al + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); x.fillStyle = g; x.fillRect(a - r, y - r, 2 * r, 2 * r); }
  function teks(t, a, y, font, warna, spasi, maks) { x.save(); x.font = font; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; if (spasi && 'letterSpacing' in x) { x.letterSpacing = spasi + 'px'; } x.fillStyle = warna; x.fillText(t, a, y, maks); x.restore(); }
  var benih = 7, acak = function () { benih = (benih * 16807) % 2147483647; return benih / 2147483647; };
  // latar, sorot lampu, pola titik, serpihan
  x.fillStyle = lin(0, 0, 0, H, ['#f1faf8', '#fbf8ee', '#f2ead3']); x.fillRect(0, 0, W, H);
  for (var i = -7; i <= 7; i++) { x.fillStyle = i % 2 ? 'rgba(222,178,74,.10)' : 'rgba(18,138,129,.08)'; x.beginPath(); x.moveTo(540, -220); x.lineTo(540 + i * 170 - 55, 1290); x.lineTo(540 + i * 170 + 55, 1290); x.fill(); }
  sinar(540, 560, 520, '255,255,255', .95); sinar(40, 1000, 420, '64,190,170', .28); sinar(1040, 380, 360, '64,190,170', .22);
  for (i = 0; i < 9; i++) { for (var j = 0; j < 7; j++) { bulat(36 + i * 22, 330 + j * 22, 2.4, 'rgba(18,138,129,.20)'); bulat(868 + i * 22, 300 + j * 22, 2.4, 'rgba(18,138,129,.20)'); } }
  var WR = ['#d9a832', '#128a81', '#f1cd6c', '#5fd3bc'];
  for (i = 0; i < 90; i++) { var a = acak() * W, y = 330 + acak() * 430; if (a > 150 && a < 930 && y > 300) { continue; } x.save(); x.translate(a, y); x.rotate(acak() * 6); x.globalAlpha = .55 + acak() * .4; x.fillStyle = WR[i % 4]; if (i % 3) { x.fillRect(-9, -4, 18, 8); } else { bulat(0, 0, 4 + acak() * 3, WR[i % 4]); } x.restore(); }
  // kepala toska dan judul
  x.save(); bayang('rgba(10,70,65,.25)', 24, 10); x.fillStyle = lin(0, 0, 0, 282, ['#0b5a55', '#128a81']); x.beginPath(); x.moveTo(0, 0); x.lineTo(W, 0); x.lineTo(W, 262); x.quadraticCurveTo(540, 322, 0, 262); x.fill(); x.restore();
  x.strokeStyle = lin(0, 0, W, 0, EMAS); x.lineWidth = 8; x.beginPath(); x.moveTo(-4, 264); x.quadraticCurveTo(540, 324, 1084, 264); x.stroke();
  teks(tt('PERINGKAT TERBAIK BULAN INI'), 540, 82, '700 23px Montserrat, sans-serif', '#bdeee4', 9, 960);
  x.save(); bayang('rgba(0,0,0,.35)', 10, 5); teks('THE GOLDEN THREE', 540, 178, '900 80px Cinzel, Montserrat, serif', '#ffe7a0', 0, 980); x.restore();
  teks(d.bulan, 540, 234, '400 33px "DM Sans", sans-serif', '#eafff7');
  // tempat: urutan daftar menentukan podium (tengah, kiri, kanan), peringkat menentukan warna; juara seri tidak saling menimpa
  var TEMPAT = [{px: 368, top: 830, w: 344, cx: 540, cy: 562, r: 148, ny: 978, fs: 31, sf: 78, turun: 90, my: 714, mr: 40},
    {px: 52, top: 898, w: 316, cx: 210, cy: 676, r: 114, ny: 1042, fs: 27, sf: 60, turun: 70, my: 792, mr: 32},
    {px: 712, top: 940, w: 316, cx: 870, cy: 718, r: 114, ny: 1078, fs: 27, sf: 60, turun: 68, my: 834, mr: 32}];
  function podium(t, m) {
    x.save(); bayang('rgba(15,80,70,.24)', 34, 14); x.fillStyle = lin(t.px, 0, t.px + t.w, 0, ['#e6efea', '#ffffff', '#dde9e3']); x.fillRect(t.px, t.top + 26, t.w, bawah - t.top - 26); x.restore();
    x.fillStyle = lin(0, t.top, 0, t.top + 26, ['#ffffff', '#e6efea']); x.beginPath(); x.moveTo(t.px + 22, t.top); x.lineTo(t.px + t.w - 22, t.top); x.lineTo(t.px + t.w, t.top + 26); x.lineTo(t.px, t.top + 26); x.fill();
    x.fillStyle = lin(t.px, 0, t.px + t.w, 0, MET[m]); x.fillRect(t.px, t.top + 26, t.w, 9);
    x.save(); x.globalAlpha = .15; x.strokeStyle = '#5f8a80'; x.lineWidth = 1.5; for (var i = 0; i < 5; i++) { x.beginPath(); var a = t.px + acak() * t.w, y = t.top + 40 + acak() * 80; x.moveTo(a, y); for (var k = 0; k < 5; k++) { a = Math.max(t.px, Math.min(t.px + t.w, a + acak() * 60 - 30)); y += acak() * 55; x.lineTo(a, Math.min(y, bawah)); } x.stroke(); } x.restore();
    x.fillStyle = lin(t.px, 0, t.px + t.w, 0, ['#0b5a55', '#128a81', '#0b5a55']); x.fillRect(t.px, bawah - 92, t.w, 92);
    x.fillStyle = lin(t.px, 0, t.px + t.w, 0, MET[m]); x.fillRect(t.px, bawah - 92, t.w, 5);
    teks(tt('JUARA') + ' ' + m, t.px + t.w / 2, bawah - 34, '800 24px Montserrat, sans-serif', '#eafff7', 7);
  }
  function foto(j, im, t, m) {
    var ri = t.r - 20;
    x.save(); bayang('rgba(70,55,20,.30)', 30, 14); bulat(t.cx, t.cy, t.r, lin(t.cx - t.r, t.cy - t.r, t.cx + t.r, t.cy + t.r, MET[m])); x.restore();
    bulat(t.cx, t.cy, t.r - 14, '#fff'); bulat(t.cx, t.cy, ri, lin(t.cx, t.cy - ri, t.cx, t.cy + ri, ['#d8ece8', '#a9d0c9']));
    x.save(); x.beginPath(); x.arc(t.cx, t.cy, ri, 0, 2 * P); x.clip();
    if (im) { var sisi = Math.min(im.width, im.height); x.imageSmoothingQuality = 'high'; x.drawImage(im, (im.width - sisi) / 2, (im.height - sisi) / 2, sisi, sisi, t.cx - ri, t.cy - ri, ri * 2, ri * 2); }
    else { teks(inisialPsj(j.nama), t.cx, t.cy + ri * .16, '800 ' + Math.round(ri * .6) + 'px Montserrat, sans-serif', '#0f4f4b'); }
    x.restore();
  }
  function medali(t, m) {
    var r = t.mr, cx = t.cx, cy = t.my;
    x.save(); [-1, 1].forEach(function (s) { x.fillStyle = s < 0 ? '#0f6e68' : '#128a81'; x.beginPath(); x.moveTo(cx + s * r * .2, cy); x.lineTo(cx + s * r * 1.05, cy + r * 1.85); x.lineTo(cx + s * r * .62, cy + r * 1.6); x.lineTo(cx + s * r * .28, cy + r * 1.95); x.lineTo(cx - s * r * .18, cy + r * .4); x.fill(); });
    bayang('rgba(60,45,10,.35)', 14, 6); bulat(cx, cy, r, lin(cx - r, cy - r, cx + r, cy + r, MET[m])); x.restore();
    x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 3; x.beginPath(); x.arc(cx, cy, r - 7, 0, 2 * P); x.stroke();
    teks(String(m), cx, cy + r * .36, '900 ' + Math.round(r * 1.05) + 'px Montserrat, sans-serif', '#3b2a05');
  }
  function mahkota(cx, by, s) {
    x.save(); x.translate(cx, by); x.scale(s, s); bayang('rgba(120,80,0,.35)', 14, 6); x.fillStyle = lin(-80, -100, 80, 0, EMAS);
    x.beginPath(); x.moveTo(-70, 0); x.lineTo(-86, -72); x.lineTo(-40, -40); x.lineTo(0, -96); x.lineTo(40, -40); x.lineTo(86, -72); x.lineTo(70, 0); x.closePath(); x.fill(); x.restore();
    x.save(); x.translate(cx, by); x.scale(s, s); [[-86, -76], [0, -101], [86, -76]].forEach(function (q) { bulat(q[0], q[1], 10, lin(q[0] - 10, q[1] - 10, q[0] + 10, q[1] + 10, EMAS)); });
    x.fillStyle = lin(0, -16, 0, 10, EMAS); x.fillRect(-72, -6, 144, 20); bulat(0, 4, 6, '#d23b52'); bulat(-40, 4, 5, '#1c9d85'); bulat(40, 4, 5, '#1c9d85'); x.restore();
  }
  function nama(j, t) {   // maksimal 2 baris di dalam lebar podium; huruf dikecilkan agar tidak ada kata terpotong
    var fs = t.fs, maks = t.w - 36, baris;
    for (;;) {
      x.font = '700 ' + fs + 'px "DM Sans", sans-serif'; baris = [''];
      String(j.nama || '').split(/\s+/).forEach(function (kt) { var z = baris.length - 1, coba = (baris[z] + ' ' + kt).trim(); if (x.measureText(coba).width > maks && baris[z]) { baris.push(kt); } else { baris[z] = coba; } });
      if (baris.length <= 2 || fs <= 18) { break; }
      fs -= 2;
    }
    baris = baris.slice(0, 2);
    var naik = baris.length > 1 ? fs * .6 : 0, tg = fs * 1.2;
    baris.forEach(function (z, i) { teks(z, t.px + t.w / 2, t.ny - naik + tg * i, '700 ' + fs + 'px "DM Sans", sans-serif', '#123432', 0, maks); });
    teks(skpAngka(j.skor), t.px + t.w / 2, t.ny - naik + tg * (baris.length - 1) + t.turun, '900 ' + t.sf + 'px Montserrat, sans-serif', ANGKA[MET[j.peringkat] ? j.peringkat : 3], 0, maks);
  }
  d.juara.slice(0, 3).forEach(function (j, n) {
    var t = TEMPAT[n], m = MET[j.peringkat] ? j.peringkat : 3;
    podium(t, m); foto(j, d.foto[n], t, m); nama(j, t); medali(t, m);
  });
  if (d.juara[0] && d.juara[0].peringkat === 1) { mahkota(540, TEMPAT[0].cy - TEMPAT[0].r - 2, .9); }
  // kaki: garis, logo perusahaan dan departemen di kiri, TEMPS di kanan (sama dengan kartu lain)
  x.fillStyle = '#fbf8ee'; x.fillRect(0, bawah, W, 64);
  x.strokeStyle = 'rgba(79,107,103,.4)'; x.lineWidth = 1; x.beginPath(); x.moveTo(28, bawah); x.lineTo(W - 28, bawah); x.stroke();
  x.save(); pgKakiIsi(x, W, H, d.temps, {logo: d.logo, nama: d.perusahaan, departemen: d.departemen}, {nama: '#0B4F4D', sub: '#4F6B67', temps: '#0B4F4D', fontTemps: '800 30px Montserrat, sans-serif', spasiTemps: '1px', ukuran: 40}); x.restore();
  return c;
}
function inisialPsj(n) { return String(n || '').split(/\s+/).slice(0, 2).map(function (z) { return z.charAt(0).toUpperCase(); }).join(''); }
