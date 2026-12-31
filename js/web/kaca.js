/* TEMPS-Web | js/web/kaca.js | Web 1141 | 22 Des 2026
   Liquid Glass (gaya iOS 26) untuk elemen melayang: tombol melayang RKH/Task dan bilah menu bawah (HP).
   Chromium (Chrome, Edge, Chrome Android): bias cahaya di tepi lewat peta pergeseran SVG yang dibuat per elemen dan mengikuti ukurannya.
   Peramban lain (Safari, Firefox): kaca buram biasa dari CSS (blur + saturasi + kilau tepi), tanpa bias.
   Tambah elemen baru: masukkan selektornya ke SEL dan beri gayanya di css/kaca.css. */
(function () {
  var SEL = '#rkFab button, #tkFab button, #pnFab button, .tb-wrap[data-tb="perf"]>.ar-unduh, .ina-pw>.ina-ud, #menu, #hero .hero-t, #statusIsi, body.lp #crKartu, body.lp #crHp, body.lp #vMuat, body.lp #dfIsi>.kartu';
  var ua = navigator.userAgent || '', kromium = /Chrome\//.test(ua) && !/CriOS|FxiOS/.test(ua) && !!(window.CSS && CSS.supports && CSS.supports('backdrop-filter', 'url(#x)'));
  var HP = window.matchMedia ? window.matchMedia('(max-width:899px)') : null;
  var host = null, nomor = 0;
  function defs() {
    if (host) { return host; }
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('width', '0'); s.setAttribute('height', '0'); s.setAttribute('aria-hidden', 'true'); s.style.cssText = 'position:fixed;left:-9999px;top:0;pointer-events:none';
    host = document.createElementNS('http://www.w3.org/2000/svg', 'defs'); s.appendChild(host); document.body.appendChild(s); return host;
  }
  /* Peta pergeseran untuk bentuk kapsul W x H (sudut R): di sepanjang tepi (lebar B) piksel latar diambil dari arah dalam; makin ke tepi makin kuat. */
  function peta(W, H, R, B) {
    var c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d'), im = x.createImageData(W, H), d = im.data, px, py;
    for (py = 0; py < H; py++) {
      for (px = 0; px < W; px++) {
        var cx = Math.min(Math.max(px + 0.5, R), W - R), cy = Math.min(Math.max(py + 0.5, R), H - R), vx = px + 0.5 - cx, vy = py + 0.5 - cy, len = Math.sqrt(vx * vx + vy * vy);
        var m = 0, nx = 0, ny = 0;
        if (len > 0) { var jarak = R - len; if (jarak < B && jarak > -1) { var t = 1 - Math.max(jarak, 0) / B; m = t * t * (3 - 2 * t); nx = -vx / len; ny = -vy / len; } }
        else { var dx = Math.min(px + 0.5, W - px - 0.5), dy = Math.min(py + 0.5, H - py - 0.5), dm = Math.min(dx, dy); if (dm < B) { var t2 = 1 - dm / B; m = t2 * t2 * (3 - 2 * t2); if (dx < dy) { nx = (px + 0.5 < W / 2) ? 1 : -1; } else { ny = (py + 0.5 < H / 2) ? 1 : -1; } } }
        var i = (py * W + px) * 4;
        d[i] = Math.round(128 + 127 * nx * m); d[i + 1] = Math.round(128 + 127 * ny * m); d[i + 2] = 128; d[i + 3] = 255;
      }
    }
    x.putImageData(im, 0, 0); return c.toDataURL('image/png');
  }
  function bangun(b, W, H, R) {
    var B = Math.min(H * 0.3, 12), S = Math.min(H * 0.25, 9), id = 'lg' + (++nomor);
    var f = document.createElementNS('http://www.w3.org/2000/svg', 'filter'); f.setAttribute('id', id); f.setAttribute('x', '0'); f.setAttribute('y', '0'); f.setAttribute('width', W); f.setAttribute('height', H);
    f.setAttribute('filterUnits', 'userSpaceOnUse'); f.setAttribute('primitiveUnits', 'userSpaceOnUse'); f.setAttribute('color-interpolation-filters', 'sRGB');
    f.innerHTML = '<feImage href="' + peta(W, H, R, B) + '" x="0" y="0" width="' + W + '" height="' + H + '" result="p"/><feDisplacementMap in="SourceGraphic" in2="p" scale="' + (S * 2) + '" xChannelSelector="R" yChannelSelector="G"/>';
    defs().appendChild(f);
    if (b._lgF && b._lgF.parentNode) { b._lgF.parentNode.removeChild(b._lgF); }   // buang filter lama (satu per elemen)
    b._lgF = f; b.style.setProperty('--lg-f', 'url(#' + id + ')');
  }
  function pasang(b) {
    var menu = b.id === 'menu'; if (menu && HP && HP.matches) { lubangAwal(); }
    b.classList.add('lg');
    if (!kromium) { return; }
    var r = b.getBoundingClientRect(), W = Math.round(r.width), H = Math.round(r.height); if (W < 20 || H < 20 || W > 900 || H > (b.id === 'statusIsi' || b.id === 'crKartu' || b.id === 'vMuat' || (b.parentNode && b.parentNode.id === 'dfIsi') ? 1400 : 300)) { return; }
    var R = Math.min(parseFloat(getComputedStyle(b).borderTopLeftRadius) || H / 2, H / 2, W / 2);
    var k = W + 'x' + H + 'r' + Math.round(R); if (b._lg === k) { return; }
    var now = performance.now(); if (b._lgT && now - b._lgT < 90) { setTimeout(jadwal, 100); b.classList.add('lg'); return; }   // batasi pembuatan ulang saat ukuran berubah (animasi)
    b._lg = k; b._lgT = now; bangun(b, W, H, R); b.classList.add('lg-ref');
  }
  /* Lubang kaca bilah di bawah penanda menu terpilih (dipanggil dari mnTata, 08-menu-bawah.js, tiap bingkai animasi) */
  window.kacaLubang = function (r) {
    var m = document.getElementById('menu'); if (!m || !r) { return; }
    m.style.setProperty('--hx', r.x + 'px'); m.style.setProperty('--hy', r.y + 'px'); m.style.setProperty('--hw', r.w + 'px'); m.style.setProperty('--hh', r.h + 'px');
  };
  function lubangAwal() { var n = document.getElementById('mnInd'), m = document.getElementById('menu'); if (n && m && n.offsetWidth) { var a = n.getBoundingClientRect(), b = m.getBoundingClientRect(); window.kacaLubang({x: a.left - b.left - m.clientLeft, y: a.top - b.top - m.clientTop, w: a.width, h: a.height}); } }
  var t = 0, ro = window.ResizeObserver ? new ResizeObserver(function () { jadwal(); }) : null, dipantau = [];
  function pindai() {
    t = 0; var n = document.querySelectorAll(SEL), i;
    for (i = 0; i < n.length; i++) { try { pasang(n[i]); if (ro && dipantau.indexOf(n[i]) < 0) { dipantau.push(n[i]); ro.observe(n[i]); } } catch (e) {} }
    dipantau = dipantau.filter(function (e) { if (document.contains(e)) { return true; } if (ro) { ro.unobserve(e); } return false; });
  }
  function jadwal() { if (!t) { t = requestAnimationFrame(pindai); } }
  function mulai() {
    if (!document.body) { return setTimeout(mulai, 30); }
    new MutationObserver(jadwal).observe(document.body, {childList: true, subtree: true});
    window.addEventListener('resize', jadwal); if (HP && HP.addEventListener) { HP.addEventListener('change', jadwal); } jadwal();
  }
  mulai();
})();
