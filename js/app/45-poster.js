/* Poster juara bulanan (tab Final & Reveal, khusus Staff, hanya sesudah Reveal). Digambar di peramban lalu diunduh sebagai PNG 1080x1350.
   Data: juara dari sertifikat_bulanan_daftar (nama lengkap, nomor sama dengan tayangan), foto dari foto_kecil, logo perusahaan aktif dari aset_dok_lihat. */
Object.assign(KAMUS, {'Unduh poster juara': 'Download winners poster', 'Membuat poster…': 'Creating poster…', 'Belum ada juara untuk bulan ini.': 'No winners for this month yet.', 'Poster gagal dibuat. Coba lagi.': 'Poster could not be created. Try again.'});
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
    var logo = hs[1].kode_hasil === 'OK' && hs[1].data.logo ? hs[1].data.logo.gambar : '';
    var src = ['/img/tayang/p1.webp', '/img/tayang/p2.webp', '/img/tayang/p3.webp', '/img/ikon-512.png', logo].concat(ids.map(function (id) { return FOTO_KECIL[id] || ''; }));
    var im = await Promise.all(src.map(psjGambarMuat));
    if (document.fonts && document.fonts.load) { await Promise.all(['800 24px Montserrat', '900 80px Montserrat', '400 36px "DM Sans"', '700 32px "DM Sans"'].map(function (x) { return document.fonts.load(x).catch(function () {}); })); }
    var c = psjLukis({juara: juara, bulan: skpPeriodeTeks('BULAN', ym), podium: im.slice(0, 3), temps: im[3], logo: im[4], foto: im.slice(5)});
    var blob = await new Promise(function (ok) { c.toBlob(ok, 'image/png'); });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'Poster Juara ' + skpPeriodeTeks('BULAN', ym) + '.png'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 30000);
  } catch (e) { console.error(e); if (g) { g.textContent = tt('Poster gagal dibuat. Coba lagi.'); } }
  finally { PSJ.sibuk = false; var b2 = el('psjBtn'); if (b2) { b2.disabled = false; b2.textContent = tt('Unduh poster juara'); } }
}

// ---------- Lukisan ----------
function psjLukis(d) {
  var W = 1080, H = 1350, P = Math.PI, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
  function kotak(k, px, py, w, h, r) { k.beginPath(); k.moveTo(px + r, py); k.arcTo(px + w, py, px + w, py + h, r); k.arcTo(px + w, py + h, px, py + h, r); k.arcTo(px, py + h, px, py, r); k.arcTo(px, py, px + w, py, r); k.closePath(); }
  function radial(px, py, rx, ry, stops) { x.save(); x.translate(px, py); x.scale(1, ry / rx); var gr = x.createRadialGradient(0, 0, 0, 0, 0, rx); stops.forEach(function (s) { gr.addColorStop(s[0], s[1]); }); x.fillStyle = gr; x.fillRect(-rx * 3, -rx * 3, rx * 6, rx * 6); x.restore(); }
  function teks(t, px, py, font, warna, bayang, blur, geser) { x.save(); x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; if (bayang) { x.shadowColor = bayang; x.shadowBlur = blur; x.shadowOffsetY = geser || 0; } x.fillStyle = warna; x.fillText(t, px, py); x.restore(); }
  // latar, sorot lampu lembut
  x.fillStyle = '#041a1d'; x.fillRect(0, 0, W, H); radial(540, 513, 900, 800, [[0, '#2f7560'], [.45, '#10443f'], [1, '#041a1d']]);
  radial(540, 700, 450, 450, [[0, 'rgba(246,196,73,.22)'], [1, 'rgba(246,196,73,0)']]);
  var sr = document.createElement('canvas'); sr.width = W; sr.height = H; var s = sr.getContext('2d');
  [[150, -24], [345, -12], [540, 0], [735, 12], [930, 24]].forEach(function (q) {
    var sudut = (90 + q[1]) * P / 180, buka = 12 * P / 180;
    for (var i = 0; i < 24; i++) { var a0 = sudut - buka + i * buka / 12, k = 1 - Math.abs(i + .5 - 12) / 12; s.fillStyle = 'rgba(246,196,73,' + (.40 * k).toFixed(3) + ')'; s.beginPath(); s.moveTo(q[0], -80); s.arc(q[0], -80, 1500, a0, a0 + buka / 12 + .0015); s.closePath(); s.fill(); }
  });
  s.globalCompositeOperation = 'destination-in'; var m = s.createLinearGradient(0, -80, 0, 1420); m.addColorStop(0, '#000'); m.addColorStop(.45, 'rgba(0,0,0,.5)'); m.addColorStop(.92, 'rgba(0,0,0,0)'); s.fillStyle = m; s.fillRect(0, 0, W, H); x.drawImage(sr, 0, 0);
  // lantai dan podium (diperpanjang sampai tepi bawah)
  radial(540, 1110, 600, 210, [[0, 'rgba(246,196,73,.34)'], [1, 'rgba(246,196,73,0)']]);
  [[1, 20, 926, 340], [2, 720, 968, 340], [0, 354, 848, 372]].forEach(function (q) {
    var p = d.podium[q[0]]; if (!p) { return; }
    var sk = q[3] / p.width, ys = p.height - 4, h = ys * sk; x.drawImage(p, 0, 0, p.width, ys, q[1], q[2], q[3], h); x.drawImage(p, 0, ys - 1, p.width, 1, q[1], q[2] + h - .5, q[3], H - q[2] - h + 1);
  });
  var gb = x.createLinearGradient(0, H - 150, 0, H); gb.addColorStop(0, 'rgba(4,26,29,0)'); gb.addColorStop(1, 'rgba(4,26,29,.85)'); x.fillStyle = gb; x.fillRect(0, H - 150, W, 150);
  // confetti, pita, serpihan, kilau (acak berbiji: hasilnya selalu sama)
  var benih = 11, acak = function () { benih = (benih * 16807) % 2147483647; return benih / 2147483647; }, WR = ['#f6c449', '#ffe9a8', '#f2a93b', '#e3e9ee', '#5fd3bc', '#ff9d7a'], wr = function () { return WR[Math.floor(acak() * WR.length)]; };
  var larang = [[475, 20, 605, 145], [90, 195, 990, 350], [390, 370, 690, 860], [40, 540, 345, 915], [735, 575, 1040, 955], [350, 850, 730, 1350], [20, 920, 360, 1350], [720, 960, 1060, 1350]];
  function pos() { var a, b, i = 0; do { a = acak() * 1080; b = Math.pow(acak(), 1.35) * 960; } while (larang.some(function (q) { return a > q[0] && a < q[2] && b > q[1] && b < q[3]; }) && ++i < 60); return i < 60 ? [a, b] : null; }
  var i, p;
  for (i = 0; i < 70; i++) { p = pos(); if (!p) { continue; } x.save(); x.translate(p[0], p[1]); x.rotate(acak() * 6.3); x.globalAlpha = .6 + acak() * .4; x.fillStyle = wr(); var a = 8 + acak() * 12; x.beginPath(); x.moveTo(-a / 2, -a / 4); x.quadraticCurveTo(0, -a * .8, a / 2, -a / 4); x.lineTo(a / 2, a / 4); x.quadraticCurveTo(0, -a * .2, -a / 2, a / 4); x.fill(); x.restore(); }
  for (i = 0; i < 16; i++) { p = pos(); if (!p) { continue; } x.save(); x.translate(p[0], p[1]); x.rotate(acak() * 1.6 - .8); x.strokeStyle = wr(); x.lineWidth = 5 + acak() * 3; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(22, 14, -22, 28, 0, 42); x.bezierCurveTo(20, 54, -14, 66, 4, 78); x.stroke(); x.restore(); }
  [[36, 250], [1046, 190], [1030, 470], [22, 500], [120, 40], [975, 40]].forEach(function (q) { x.save(); if ('filter' in x) { x.filter = 'blur(5px)'; x.globalAlpha = .8; } else { x.globalAlpha = .4; } x.translate(q[0], q[1]); x.rotate(acak() * 6.3); x.fillStyle = wr(); x.fillRect(-22, -11, 44, 22); x.restore(); });
  [[96, 215, 20], [1000, 285, 16], [345, 500, 14], [742, 455, 22], [312, 112, 11], [790, 100, 15], [60, 720, 10], [1022, 700, 12]].forEach(function (q) { var k = q[2]; x.save(); x.translate(q[0], q[1]); x.fillStyle = '#fff6d0'; x.shadowColor = '#f6c449'; x.shadowBlur = 18; x.beginPath(); x.moveTo(0, -k); x.quadraticCurveTo(0, 0, k, 0); x.quadraticCurveTo(0, 0, 0, k); x.quadraticCurveTo(0, 0, -k, 0); x.quadraticCurveTo(0, 0, 0, -k); x.fill(); x.restore(); });
  // logo perusahaan, judul, periode
  if (d.logo) { x.fillStyle = '#fff'; kotak(x, 483, 24, 114, 114, 24); x.fill(); var sk = Math.min(96 / d.logo.width, 96 / d.logo.height), lw = d.logo.width * sk, lh = d.logo.height * sk; x.drawImage(d.logo, 540 - lw / 2, 81 - lh / 2, lw, lh); }
  var gj = x.createLinearGradient(0, 196, 0, 268); gj.addColorStop(0, '#fff3c4'); gj.addColorStop(.58, '#f6c449'); gj.addColorStop(1, '#b9771a');
  x.font = '900 80px Montserrat, sans-serif'; var jf = Math.min(80, 80 * 980 / Math.max(1, x.measureText('THE GOLDEN THREE').width));
  teks('THE GOLDEN THREE', 540, 238, '900 ' + jf + 'px Montserrat, sans-serif', 'rgba(246,196,73,.9)', 'rgba(246,196,73,.6)', 28);
  teks('THE GOLDEN THREE', 540, 244, '900 ' + jf + 'px Montserrat, sans-serif', 'rgba(90,55,5,.55)');
  teks('THE GOLDEN THREE', 540, 238, '900 ' + jf + 'px Montserrat, sans-serif', gj);
  teks(tt('Periode') + ' : ' + d.bulan, 540, 325, '400 36px "DM Sans", sans-serif', '#eafff7');
  // mahkota bagian belakang, para juara, mahkota bagian depan
  var satu = d.juara[0] && d.juara[0].peringkat === 1;
  if (satu) { psjMahkota(x, false); }
  var tata = {1: {cx: 540, cy: 561, r: 143, pl: 713, fs: 32, sy: 791, sf: 70, rot: 0, py: 700, br: '#f6c449', sk: '#f8cc55', ring: ['#fff3c4', '#f6c449', '#b9771a', '#ffe9a8', '#8a5a10'], sinar: 'rgba(246,196,73,.75)', blur: 70},
    2: {cx: 190, cy: 664, r: 116, pl: 787, fs: 28, sy: 856, sf: 62, rot: -4, py: 720, br: '#cfd8de', sk: '#e8eef3', ring: ['#ffffff', '#cfd8de', '#8d99a3', '#ffffff', '#8d99a3'], sinar: 'rgba(220,232,240,.55)', blur: 44},
    3: {cx: 890, cy: 698, r: 116, pl: 821, fs: 28, sy: 922, sf: 62, rot: 4, py: 760, br: '#e59a64', sk: '#f0ab76', ring: ['#ffd2b0', '#e59a64', '#8a4a24', '#ffd2b0', '#8a4a24'], sinar: 'rgba(229,154,100,.55)', blur: 44}};
  d.juara.forEach(function (j, n) {
    var t = tata[j.peringkat]; if (!t) { return; }
    x.save(); x.translate(t.cx, t.py); x.rotate(t.rot * P / 180); x.translate(-t.cx, -t.py);
    var gr = x.createLinearGradient(t.cx - t.r, t.cy - t.r, t.cx + t.r, t.cy + t.r); t.ring.forEach(function (w, i) { gr.addColorStop(i / 4, w); });
    x.save(); x.shadowColor = t.sinar; x.shadowBlur = t.blur; x.fillStyle = gr; x.beginPath(); x.arc(t.cx, t.cy, t.r, 0, 2 * P); x.fill(); x.restore();
    var ri = t.r - 9, f = d.foto[n];
    x.save(); x.beginPath(); x.arc(t.cx, t.cy, ri, 0, 2 * P); x.clip(); x.fillStyle = '#0b2f2c'; x.fillRect(t.cx - ri, t.cy - ri, ri * 2, ri * 2);
    if (f) { var sisi = Math.min(f.width, f.height); x.imageSmoothingQuality = 'high'; x.drawImage(f, (f.width - sisi) / 2, (f.height - sisi) / 2, sisi, sisi, t.cx - ri, t.cy - ri, ri * 2, ri * 2); }
    else { teks(inisialPsj(j.nama), t.cx, t.cy, '800 ' + Math.round(ri * .7) + 'px Montserrat, sans-serif', '#fff'); }
    x.restore(); x.strokeStyle = '#0b2f2c'; x.lineWidth = 5; x.beginPath(); x.arc(t.cx, t.cy, ri - 2.5, 0, 2 * P); x.stroke();
    var baris, fsn = t.fs, maks = 290;   // nama panjang: maksimal 2 baris, huruf dikecilkan agar tidak ada kata yang terpotong
    for (;;) { x.font = '700 ' + fsn + 'px "DM Sans", sans-serif'; baris = [''];
      String(j.nama || '').split(/\s+/).forEach(function (kt) { var z = baris.length - 1, coba = (baris[z] + ' ' + kt).trim(); if (x.measureText(coba).width > maks && baris[z]) { baris.push(kt); } else { baris[z] = coba; } });
      if (baris.length <= 2 || fsn <= 18) { break; } fsn -= 2; }
    baris = baris.slice(0, 2);
    var lb = Math.max.apply(null, baris.map(function (z) { return Math.min(maks, x.measureText(z).width); })) + 44, tg = fsn * 1.2, th = tg * baris.length + 20, atas = t.pl - (t.fs * 1.2 + 20) / 2;
    x.fillStyle = 'rgba(3,30,30,.86)'; kotak(x, t.cx - lb / 2, atas, lb, th, 18); x.fill(); x.strokeStyle = t.br; x.lineWidth = 2; x.stroke();
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; baris.forEach(function (z, i) { x.fillText(z, t.cx, atas + 10 + tg * (i + .5), maks); });
    var sy = t.sy + tg * (baris.length - 1) - (j.peringkat === 3 ? 34 : 0), fs = '900 ' + t.sf + 'px Montserrat, sans-serif';
    teks(skpAngka(j.skor), t.cx, sy + 5, fs, 'rgba(0,0,0,.35)'); teks(skpAngka(j.skor), t.cx, sy, fs, t.sk, 'rgba(0,0,0,.45)', 20);
    x.restore();
  });
  if (satu) { psjMahkota(x, true); }
  // merek TEMPS kecil di bawah
  x.textBaseline = 'middle'; x.textAlign = 'left';
  x.font = '400 13px "DM Sans", sans-serif'; var teksBawah = 'Team Management & Performance System', lebar = 51 + x.measureText(teksBawah).width, kiri = 540 - lebar / 2;
  if (d.temps) { x.save(); kotak(x, kiri, 1292, 40, 40, 10); x.clip(); x.drawImage(d.temps, kiri, 1292, 40, 40); x.restore(); }
  x.fillStyle = '#e6f5ef'; x.fillText(teksBawah, kiri + 51, 1323); x.fillStyle = '#fff'; x.font = '800 19px Montserrat, sans-serif'; x.fillText('TEMPS', kiri + 51, 1302);
  return c;
}
function inisialPsj(n) { return String(n || '').split(/\s+/).slice(0, 2).map(function (z) { return z.charAt(0).toUpperCase(); }).join(''); }
// Mahkota 3D yang melingkari puncak bingkai juara 1: bagian belakang digambar sebelum foto, bagian depan sesudahnya.
function psjMahkota(k, depan) {
  var cx = 540, cy = 466, rx = 128, ry = 31, T0 = 30, T1 = 50, N = 360, S = 8, P = Math.PI;
  function tinggi(t) { var u = ((t - P / 2) / (2 * P / S) % 1 + 1) % 1, d = Math.abs(u - .5) * 2; return T0 + T1 * Math.pow(d, 1.7); }
  function skala(t) { return .86 + .14 * (Math.sin(t) + 1) / 2; }
  function atas(t) { return [cx + rx * 1.07 * Math.cos(t), cy + ry * Math.sin(t) - tinggi(t) * skala(t)]; }
  function bawah(t) { return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; }
  function campur(a, c, v) { return a.map(function (z, i) { return Math.round(z + (c[i] - z) * v); }); }
  function warna(v) { var st = [[0, [92, 55, 6]], [.35, [176, 118, 20]], [.62, [240, 189, 62]], [.85, [255, 229, 140]], [1, [255, 252, 224]]]; for (var i = 1; i < st.length; i++) { if (v <= st[i][0]) { return campur(st[i - 1][1], st[i][1], (v - st[i - 1][0]) / (st[i][0] - st[i - 1][0])); } } return st[4][1]; }
  function rgb(a) { return 'rgb(' + a.join(',') + ')'; }
  function dinding(dari, sampai, belakang) { for (var i = 0; i < N; i++) { var t = dari + (sampai - dari) * i / N, u = t + (sampai - dari) / N * 1.6;
    var ch = belakang ? .22 + .30 * Math.abs(Math.cos(t)) : .30 + .42 * Math.max(0, Math.cos(t - P * .62)) + .55 * Math.pow(Math.max(0, Math.cos(t - P * .64)), 14) + .34 * Math.pow(Math.max(0, Math.cos(t - P * .30)), 30);
    ch = Math.min(1, ch); var p = [bawah(t), bawah(u), atas(u), atas(t)], g = k.createLinearGradient(0, atas(t)[1], 0, bawah(t)[1]);
    g.addColorStop(0, rgb(warna(Math.min(1, ch + .16)))); g.addColorStop(.6, rgb(warna(ch))); g.addColorStop(1, rgb(warna(Math.max(0, ch - .2))));
    k.fillStyle = g; k.beginPath(); k.moveTo(p[0][0], p[0][1]); for (var j = 1; j < 4; j++) { k.lineTo(p[j][0], p[j][1]); } k.closePath(); k.fill(); } }
  function garis(fn, dari, sampai, lebar, w) { k.strokeStyle = w; k.lineWidth = lebar; k.lineCap = 'round'; k.lineJoin = 'round'; k.beginPath(); for (var i = 0; i <= N; i++) { var p = fn(dari + (sampai - dari) * i / N); if (i) { k.lineTo(p[0], p[1]); } else { k.moveTo(p[0], p[1]); } } k.stroke(); }
  function naik(n) { return function (t) { var p = bawah(t); return [p[0], p[1] - n * skala(t)]; }; }
  function bola(px, py, r, c1, c2) { var g = k.createRadialGradient(px - r * .35, py - r * .4, r * .1, px, py, r); g.addColorStop(0, '#fff'); g.addColorStop(.3, c1); g.addColorStop(1, c2); k.fillStyle = g; k.beginPath(); k.arc(px, py, r, 0, 2 * P); k.fill(); }
  function hias(dari, sampai) { garis(atas, dari, sampai, 3, '#fff0b0');
    [[2, 6, '#ffe9a0', '#8a560c'], [T0 * .86, 3.5, '#fff3c4', '#a9741a']].forEach(function (q) { garis(naik(q[0]), dari, sampai, q[1] + 2, '#7a4b0a'); garis(naik(q[0]), dari, sampai, q[1], q[2]); });
    for (var i = 0; i < S; i++) { var t = ((P / 2 + i * 2 * P / S) % (2 * P) + 2 * P) % (2 * P); if (t < dari - .001 || t > sampai + .001) { continue; } var p = atas(t), sk = skala(t); bola(p[0], p[1] - 4 * sk, 8 * sk, '#ffe28a', '#9a620e'); } }
  k.save(); k.translate(540, 443); k.scale(.66, .66); k.translate(-540, -466);
  if (!depan) { dinding(P, 2 * P, true); hias(P, 2 * P); }
  else {
    k.save(); k.shadowColor = 'rgba(0,0,0,.45)'; k.shadowBlur = 14; k.shadowOffsetY = 8; garis(naik(6), 0, P, 10, '#8a560c'); k.restore();
    dinding(0, P, false); hias(0, P);
    for (var i = 0; i < 7; i++) { var t = P / 2 + (i - 3) * P / 8 * .98, p = naik(T0 * .45)(t), pip = Math.max(.45, Math.sin(t)), r = (i === 3 ? 11 : 7) * skala(t), m = i === 3 ? ['#ff5b6e', '#7d0b1c'] : (i % 2 ? ['#44e0b0', '#066247'] : ['#5aa8ff', '#0c3a82']);
      k.save(); k.translate(p[0], p[1]); k.scale(pip, 1); k.fillStyle = '#7a4b0a'; k.beginPath(); k.arc(0, 0, r + 2.5, 0, 2 * P); k.fill(); bola(0, 0, r, m[0], m[1]); k.restore(); }
  }
  k.restore();
}
