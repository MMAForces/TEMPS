/* TEMPS-Web | js/web/kaca.js | Web 1111 | 21 Des 2026
   Liquid Glass (gaya iOS 26) untuk elemen melayang. Chromium (Chrome, Edge, Opera, Chrome Android): bahan kaca dengan BIAS CAHAYA di tepi (peta pergeseran SVG yang dibuat per ukuran tombol)
   + kilau tepi + bayangan. Peramban lain: kaca buram biasa (blur + saturasi + kilau tepi), tanpa bias. Tambah elemen baru: masukkan selektornya ke SEL. */
(function () {
  var SEL = '#rkFab button, #tkFab button';
  var ua = navigator.userAgent || '', kromium = /Chrome\//.test(ua) && !/CriOS|FxiOS/.test(ua) && !!(window.CSS && CSS.supports && CSS.supports('backdrop-filter', 'url(#x)'));
  var host = null, ada = {};
  function induk() {
    if (host) { return host; }
    host = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    host.setAttribute('width', '0'); host.setAttribute('height', '0'); host.setAttribute('aria-hidden', 'true'); host.style.cssText = 'position:fixed;left:-9999px;top:0;pointer-events:none';
    host.innerHTML = '<defs></defs>'; document.body.appendChild(host); return host;
  }
  /* Peta pergeseran untuk pil W x H: di sepanjang tepi (lebar B) piksel latar diambil dari arah dalam; makin ke tepi makin kuat (profil cembung). */
  function peta(W, H, B, S) {
    var c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d'), im = x.createImageData(W, H), d = im.data, R = H / 2, px, py;
    for (py = 0; py < H; py++) {
      for (px = 0; px < W; px++) {
        var cx = Math.min(Math.max(px + 0.5, R), W - R), cy = H / 2, vx = px + 0.5 - cx, vy = py + 0.5 - cy, len = Math.sqrt(vx * vx + vy * vy) || 1;
        var jarak = R - len;   // jarak ke tepi (positif di dalam)
        var m = 0, nx = 0, ny = 0;
        if (jarak < B && jarak > -1) { var t = 1 - Math.max(jarak, 0) / B; m = t * t * (3 - 2 * t); nx = -vx / len; ny = -vy / len; }   // arah ke dalam
        var i = (py * W + px) * 4;
        d[i] = Math.round(128 + 127 * nx * m); d[i + 1] = Math.round(128 + 127 * ny * m); d[i + 2] = 128; d[i + 3] = 255;
      }
    }
    x.putImageData(im, 0, 0); return c.toDataURL('image/png');
  }
  function filter(W, H) {
    var id = 'lg' + W + 'x' + H; if (ada[id]) { return id; }
    var B = Math.min(H * 0.28, 11), S = Math.min(H * 0.42, 16);
    var f = document.createElementNS('http://www.w3.org/2000/svg', 'filter'); f.setAttribute('id', id); f.setAttribute('x', '0'); f.setAttribute('y', '0'); f.setAttribute('width', W); f.setAttribute('height', H);
    f.setAttribute('filterUnits', 'userSpaceOnUse'); f.setAttribute('primitiveUnits', 'userSpaceOnUse'); f.setAttribute('color-interpolation-filters', 'sRGB');
    f.innerHTML = '<feImage href="' + peta(W, H, B, S) + '" x="0" y="0" width="' + W + '" height="' + H + '" result="p"/><feDisplacementMap in="SourceGraphic" in2="p" scale="' + (S * 2) + '" xChannelSelector="R" yChannelSelector="G"/>';
    induk().querySelector('defs').appendChild(f); ada[id] = 1; return id;
  }
  function pasang(b) {
    b.classList.add('lg');
    if (!kromium) { return; }
    var r = b.getBoundingClientRect(), W = Math.round(r.width), H = Math.round(r.height); if (W < 20 || H < 20) { return; }
    var k = W + 'x' + H; if (b._lg === k) { return; }
    b._lg = k; b.style.setProperty('--lg-f', 'url(#' + filter(W, H) + ')'); b.classList.add('lg-ref');
  }
  var t = 0;
  function pindai() { t = 0; var n = document.querySelectorAll(SEL), i; for (i = 0; i < n.length; i++) { try { pasang(n[i]); } catch (e) {} } }
  function jadwal() { if (!t) { t = requestAnimationFrame(pindai); } }
  function mulai() { if (!document.body) { return setTimeout(mulai, 30); } new MutationObserver(jadwal).observe(document.body, {childList: true, subtree: true}); window.addEventListener('resize', jadwal); jadwal(); }
  mulai();
})();
