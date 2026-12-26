/* TEMPS-Web | js/inti/tayang-panggung.js | 26 Des 2026
   Tampilan tayangan sesuai preview yang disetujui: panggung, huruf logam, halaman-halaman, transisi, debu cahaya, dan konfeti. Hanya tampilan. */
var V_PI = ['M50 14a36 36 0 1 0 .1 0zM50 28v23l15 10', 'M18 50L84 18 64 84 49 58zM49 58l35-40', 'M24 16h52v68H24zM36 36l5 5 9-10M58 37h9M36 58l5 5 9-10M58 59h9'];
function vDiam() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches); }
function vStage() {
  var b = [['8%', -34, -12, 9], ['30%', -14, 12, 11], ['50%', 7, -7, 13], ['70%', 14, -12, 10], ['92%', 34, 12, 9]].map(function (x) { return '<i style="left:' + x[0] + ';--a:' + x[1] + 'deg;--b:' + x[2] + 'deg;animation-duration:' + x[3] + 's"></i>'; }).join('');
  return '<div class="v-st" aria-hidden="true"><div class="v-bg"></div><div class="v-halo"></div><div class="v-bm">' + b + '</div><div class="v-lantai"></div><canvas class="v-db"></canvas><div class="v-vig"></div></div>';
}
function vHr(t, z, c, tag) {
  t = String(t).toUpperCase(); tag = tag || 'h1';
  return '<' + tag + ' class="v-G v-' + (c || 'm1') + '" style="--z:' + z + '" data-fit><span class="v-kl v-hr" style="padding-right:.06em" data-t="' + esc(t) + '">' + t.split('').map(function (x, i) { return '<span class="v-lg" style="--i:' + i + '">' + esc(x) + '</span>'; }).join('') + '</span></' + tag + '>';
}
function vOb(k, o, t, tunda) { return '<div class="v-ob" style="--o:' + o + ';--t:' + (t || 0) + 's"><canvas class="v-n3" width="500" height="688" data-g="' + k + '" data-d="' + (tunda || 100) + '" aria-hidden="true"></canvas></div>'; }
function vL3(b, z) { return lvLencana(b.kode, b.tier).replace('class="t-l3"', 'class="v-l3" style="--l:' + z + '"'); }
function vAvt(x) { return fotoAvt(String(x.nama || '?').trim().charAt(0).toUpperCase(), {id: x.id, ada_foto: x.ada_foto, jk: x.jk}); }
function vPas(akar) {
  if (!akar) { return; }
  var semua = akar.querySelectorAll('[data-fit]'), i;
  for (i = 0; i < semua.length; i++) {
    var x = semua[i], e = x.closest('.v-ad,.v-bk'); if (!e) { continue; }
    x.style.setProperty('--f', 1);
    var c = getComputedStyle(e), w = e.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight), tx = x.closest('.v-tx'); if (tx && tx.clientWidth) { w = Math.min(w, tx.clientWidth); }
    var l = x.offsetWidth; if (l > w && w > 0) { x.style.setProperty('--f', (w / l * .985).toFixed(3)); }
  }
}
/* Lima kartu pembuka (bumper dan layar isi kode). */
function vKartu(q, bulan) {
  var p = /^(.*) (\d{4})$/.exec(bulan || ''), ms = function (t, d, k) { return '<p class="v-ms' + (k ? ' ' + k : '') + '" style="--t:' + d + 's">' + esc(t) + '</p>'; }, at = function (t) { return '<p class="v-at">' + esc(t) + '</p>'; };
  if (q === 0) { return vOb('t', 18, 0) + at(tt('Live dari TEMPS')) + vHr('REVEAL TIME', 11.5) + ms(tt('Sebulan kerja keras,'), .7, 'v-bw') + ms(tt('saatnya dibuka'), .8); }
  if (q === 1) { return at(tt('Hasil bulanan')) + vHr(p ? p[1] : (bulan || tt('Peringkat squad')), 15.5) + (p ? '<p class="v-G v-ms" style="--z:7;--t:.5s;letter-spacing:.3em;margin-right:-.3em">' + p[2] + '</p>' : '') + ms(tt('Bukan cuma angka,'), .7, 'v-bw') + ms(tt('ini cerita kerja kerasmu'), .8); }
  if (q === 2) { return '<div class="v-tg3">' + vOb('n2', 17, .3, 300) + vOb('n1', 25, .5, 500) + vOb('n3', 17, .1, 100) + '</div>' + at(tt('The Golden')) + vHr('THREE', 12) + ms(tt('Siapa yang masuk?'), .8, 'v-bw'); }
  if (q === 3) { return at(tt('Skor akhir')) + vHr('3 PILAR', 13) + '<div class="v-pil">' + ['Attendance', 'Submission', 'Assessment'].map(function (n, i) { return '<div class="v-ms" style="--t:' + (.4 + i * .15) + 's"><svg viewBox="0 0 100 100" fill="none" stroke="#ffd873" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="' + V_PI[i] + '"/></svg>' + n + '</div>'; }).join('') + '</div>'; }
  return at(tt('Hampir mulai')) + vHr('STAY TUNED', 12.5) + ms(tt('Jangan ke mana-mana'), .6, 'v-bw') + '<div class="v-mt"><i></i></div>';
}
function vBumperPasang(host, q, bulan) {   // kartu baru masuk, kartu lama terlempar ke depan, disertai garis cahaya
  var l = host.querySelector('.v-bk:not(.v-pg)'); if (l) { l.classList.add('v-pg'); setTimeout(function () { l.remove(); }, vDiam() ? 0 : 560); }
  var k = document.createElement('div'); k.className = 'v-bk v-b' + (q + 1); k.innerHTML = vKartu(q, bulan) + (vDiam() ? '' : '<i class="v-sl"></i>'); host.appendChild(k); vPas(k); lv3dJalan(k);
}
function vSapu(induk, jenis, n) {
  if (!induk || vDiam()) { return; }
  var t = document.createElement('div'); t.className = 'v-sapu v-tr v-' + jenis; var h = '', i; for (i = 0; i < n; i++) { h += '<i style="--i:' + i + '"></i>'; }
  t.innerHTML = h; induk.appendChild(t); setTimeout(function () { t.remove(); }, 1700);
}
/* Debu cahaya (latar) dan konfeti dari dua sudut bawah. Antarmuka sama dengan bpFx: boost, jeda, mati, burst(n). */
function vFx(akar) {
  var db = akar.querySelector('.v-db'), kv = document.createElement('canvas'); kv.className = 'v-kv'; kv.setAttribute('aria-hidden', 'true'); kv.style.position = 'absolute'; kv.style.inset = '0'; akar.appendChild(kv);
  var x1 = db.getContext('2d'), x2 = kv.getContext('2d'), W = 0, H = 0, kf = [], la = 0, ada = 0, ro = null, st = {boost: 0, mati: false, jeda: false, diam: vDiam()};
  var debu = []; for (var i = 0; i < 42; i++) { debu.push({x: Math.random(), y: Math.random(), z: .3 + Math.random() * .9, p: Math.random() * 6}); }
  var warna = function () { return getComputedStyle(akar).getPropertyValue('--vc').trim() || '#ffcf5c'; };
  function ukur() { W = akar.clientWidth; H = akar.clientHeight; [db, kv].forEach(function (c) { c.width = W; c.height = H; }); }
  ukur(); if (window.ResizeObserver) { ro = new ResizeObserver(function () { ukur(); vPas(akar); }); ro.observe(akar); }
  st.burst = function (n) {
    if (st.diam || kf.length > 420) { return; }
    var w = warna(), p = [w, '#fff3c9', '#ffffff', '#2ec4b6', w]; if (H > W) { n *= .6; }
    for (var q = 0; q < n; q++) { var k = q % 2 ? 1 : -1; kf.push({x: W * (.5 + k * .53), y: H * .82, vx: -k * (.25 + Math.random() * .95) * W * .95, vy: -(.75 + Math.random() * 1.1) * H * 1.15, a: Math.random() * 6, v: (Math.random() - .5) * 12, s: W * (.004 + Math.random() * .006) + 1, c: p[q % 5], t: 0}); }
  };
  function bingkai(t) {
    if (st.mati || !db.isConnected) { if (ro) { ro.disconnect(); } return; }
    if (st.jeda || document.hidden || t - la < (kf.length ? 15 : 32)) { requestAnimationFrame(bingkai); return; }
    var d = Math.min(.04, (t - la) / 1000), w = warna(); la = t; x1.clearRect(0, 0, W, H);
    debu.forEach(function (b) { b.y -= d * .022 * b.z; b.p += d; if (b.y < -.03) { b.y = 1.03; } var al = (.25 + .35 * Math.sin(b.p * 1.7)) * b.z; if (al < 0) { return; } x1.globalAlpha = al; x1.fillStyle = b.z > .8 ? '#fff6d8' : w; x1.beginPath(); x1.arc((b.x + Math.sin(b.p * .5) * .012) * W, b.y * H, Math.max(.6, W * .0014 * b.z), 0, 7); x1.fill(); });
    if (kf.length || ada) { x2.clearRect(0, 0, W, H); }
    ada = kf.length; kf = kf.filter(function (k) { return k.t < 5 && k.y < H * 1.1; });
    kf.forEach(function (k) { k.t += d; k.vx *= 1 - 1.5 * d; k.vy = k.vy * (1 - 1.3 * d) + H * .95 * d; k.x += k.vx * d; k.y += k.vy * d; k.a += k.v * d; x2.save(); x2.translate(k.x, k.y); x2.rotate(k.a); x2.scale(1, Math.cos(k.a * 1.6)); x2.globalAlpha = Math.min(1, (5 - k.t) / 1.2); x2.fillStyle = k.c; x2.fillRect(-k.s, -k.s * .45, k.s * 2, k.s * .9); x2.restore(); });
    if (!st.diam) { requestAnimationFrame(bingkai); }
  }
  requestAnimationFrame(bingkai);
  return st;
}
