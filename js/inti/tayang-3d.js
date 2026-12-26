/* TEMPS-Web | js/inti/tayang-3d.js | 26 Des 2026
   Objek 3D tayangan (angka, piala, podium, bingkai badge): gambar hasil render yang diputar bingkai demi bingkai di kanvas. Perangkat tidak menghitung 3D. Hiasan saja. */
var T3 = {g: {}, url: function (k) { return '/img/tayang/' + k + '.webp'; }};
function lv3dMuat() { ['n1', 'n2', 'n3', 't', 'p1', 'p2', 'p3', 's1', 's2', 's3'].forEach(function (k) { if (!T3.g[k]) { T3.g[k] = new Image(); T3.g[k].src = T3.url(k); } }); }
function lv3d(k, tunda) { return '<span class="t3d" aria-hidden="true"><canvas width="500" height="688" data-g="' + k + '" data-d="' + (tunda || 100) + '"></canvas></span>'; }
function lv3dJalan(akar) {
  if (!akar) { return; } lv3dMuat();
  var diam = !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
  akar.querySelectorAll('.t3d canvas').forEach(function (c) {
    if (c._j) { return; } c._j = 1;
    var m = T3.g[c.dataset.g], x = c.getContext('2d'), t0 = performance.now() + Number(c.dataset.d), J = c.dataset.g === 't' ? 9 : 15, l = 0, lahir = performance.now();
    var satu = function (q, a) { var w = m.naturalWidth / 5, h = m.naturalHeight / Math.ceil(J / 5); x.globalAlpha = a; x.drawImage(m, q % 5 * w, Math.floor(q / 5) * h, w, h, 0, 0, 500, 510); };
    var lukis = function (p) {
      var q = Math.min(J - 1, Math.floor(p)), f = p - q; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, 500, 688); satu(q, 1); if (f > .04 && q < J - 1) { satu(q + 1, f); }
      x.globalAlpha = .24; x.save(); x.translate(0, 944); x.scale(1, -1); x.drawImage(c, 0, 0, 500, 510, 0, 0, 500, 510); x.restore(); x.globalAlpha = 1;
      x.globalCompositeOperation = 'destination-out'; var g = x.createLinearGradient(0, 505, 0, 640); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 505, 500, 183);
    };
    (function langkah(t) {
      t = t || performance.now();
      if (!c.isConnected && t - lahir > 1500) { return; }
      if (c.isConnected && m.complete && m.naturalWidth && t - l > 30) {
        l = t; if (diam) { lukis(J - 4); return; }
        var s = (t - t0) / 1000, T = J === 9 ? .9 : 1.5, p = Math.min(1, Math.max(0, s / T)); lukis(p < 1 ? (J - 4) * (1 - Math.pow(1 - p, 2.6)) : J - 4 + Math.sin((s - T) * .9) * 3);
      }
      requestAnimationFrame(langkah);
    })();
  });
}
/* Lencana asli TEMPS di dalam bingkai logam. */
function lvLencana(kode, tier) {
  var isi = (typeof lcnLogo === 'function' ? lcnLogo(kode, tier, 64) : '').replace(/^<svg[^>]*>|<\/svg>$/g, '');
  return '<span class="t-l3" aria-hidden="true"><svg viewBox="-8 -8 80 88"><svg width="64" height="72" viewBox="0 0 64 72">' + isi + '</svg><path d="M32 9L52 16v14C42 38 22 38 12 30V16z" fill="#fff" opacity=".13"/><image href="' + T3.url(tier === 'Silver' ? 's2' : (tier === 'Bronze' ? 's3' : 's1')) + '" x="-8" y="-8" width="80" height="88"/></svg></span>';
}
