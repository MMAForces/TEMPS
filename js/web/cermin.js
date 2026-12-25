/* Web 1209: kerangka loading memakai bentuk asli.
   Setelah data tampil, posisi dan ukuran kotak halaman dicatat (TANPA teks, gambar, atau data apa pun).
   Saat kerangka yang sama muncul lagi di lebar layar yang sama, catatan itu yang digambar.
   Belum ada catatan = kerangka bawaan tetap dipakai. */
(function () {
  'use strict';
  if (!window.MutationObserver) { return; }
  var SIMPAN = 'temps_cermin_2', MAKS = 80, pantau = [], memo = null;

  function baca() { if (memo) { return memo; } try { memo = JSON.parse(localStorage.getItem(SIMPAN) || '{}') || {}; } catch (e) { memo = {}; } return memo; }
  function tulis(k, v) {
    var m = baca(); v.t = Date.now(); m[k] = v;
    var ks = Object.keys(m);
    if (ks.length > MAKS) { ks.sort(function (a, b) { return m[a].t - m[b].t; }); ks.slice(0, ks.length - MAKS).forEach(function (x) { delete m[x]; }); }
    try { localStorage.setItem(SIMPAN, JSON.stringify(m)); } catch (e) { try { localStorage.removeItem(SIMPAN); } catch (e2) { } memo = {}; }
  }
  function cap(s) { var h = 5381, i = s.length; while (i) { h = (h * 33) ^ s.charCodeAt(--i); } return (h >>> 0).toString(36); }
  function halaman() { var p = ''; try { p += HAL; } catch (e) { } try { p += '|' + MODE; } catch (e2) { } return p; }
  function punyaSk(n) { return n.nodeType === 1 && !n.classList.contains('skc') && (n.classList.contains('sk-b') || !!n.querySelector('.sk-b')); }

  // ---- mencatat bentuk asli ----
  function tampak(cs) { return cs.display !== 'none' && cs.visibility !== 'hidden' && cs.opacity !== '0'; }
  function berisi(cs) {
    var bg = cs.backgroundColor, adaBg = bg && bg !== 'transparent' && !/,\s*0\)$/.test(bg);
    return adaBg || cs.backgroundImage !== 'none' || (parseFloat(cs.borderTopWidth) > 0 && parseFloat(cs.borderLeftWidth) > 0 && cs.borderTopStyle !== 'none');
  }
  // Web 1231: kepala kartu yang menempel (sticky) diukur di tempat aslinya, bukan di posisi menempel saat halaman digulir
  function ukurDiam(anak, lebar) {
    var asal = [];
    anak.forEach(function (a) {
      [a].concat(Array.prototype.slice.call(a.querySelectorAll('*'))).forEach(function (el) {
        if (getComputedStyle(el).position !== 'sticky') { return; }
        asal.push([el, el.getAttribute('style')]);
        ['top', 'right', 'bottom', 'left'].forEach(function (k) { el.style.setProperty(k, 'auto', 'important'); });
        el.style.setProperty('position', 'relative', 'important');
      });
    });
    try { return ukur(anak, lebar); }
    finally { asal.forEach(function (x) { if (x[1] === null) { x[0].removeAttribute('style'); } else { x[0].setAttribute('style', x[1]); } }); }
  }

  function ukur(anak, lebar) {
    var kotak = [], atas = null, kiri = 0, batas = Math.round(window.innerHeight * 1.6), tinggi = 0;
    function taruh(j, r, radius) {
      if (kotak.length >= 450 || r.width < 6 || r.height < 6) { return; }
      var y = Math.round(r.top - atas), x = Math.round(r.left - kiri);
      if (y > batas || y < -4 || x >= lebar || x + r.width <= 0) { return; }
      var h = Math.round(Math.min(r.height, batas - y)), w = Math.round(Math.min(r.width, lebar - x));
      kotak.push([j, x, y, w, h, radius || 0]);
      if (y + h > tinggi) { tinggi = y + h; }
    }
    function teks(n) {
      if (!n.nodeValue.trim()) { return; }
      var rg = document.createRange(); rg.selectNodeContents(n);
      var rs = rg.getClientRects();
      for (var i = 0; i < rs.length; i++) { var r = rs[i], t = Math.max(8, Math.round(r.height * 0.62)); taruh(3, {left: r.left, top: r.top + (r.height - t) / 2, width: r.width, height: t}, 7); }
    }
    function jelajah(el, dalam) {
      if (el.nodeType === 3) { teks(el); return; }
      if (el.nodeType !== 1 || dalam > 14) { return; }
      var cs = getComputedStyle(el);
      if (!tampak(cs) || el.classList.contains('sr-only')) { return; }
      var r = el.getBoundingClientRect(), radius = parseFloat(cs.borderTopLeftRadius) || 0;
      if (r.width && r.height && r.top - atas > batas) { return; }
      var tag = el.tagName.toUpperCase();
      if (el.classList.contains('kartu')) { taruh(0, r, radius); }
      else if (/^(IMG|SVG|CANVAS|VIDEO|INPUT|SELECT|TEXTAREA|IFRAME)$/.test(tag)) { if (cs.position !== 'fixed') { taruh(1, r, radius); } return; }
      else if (cs.position === 'fixed') { return; }
      else if (r.height >= 6 && berisi(cs)) {
        if (r.height <= 64 && r.width <= lebar * 0.9) { taruh(1, r, radius); return; }
        taruh(2, r, radius);
      }
      for (var c = el.firstChild; c; c = c.nextSibling) { jelajah(c, dalam + 1); }
    }
    anak.forEach(function (a) {
      var r = a.getBoundingClientRect();
      if (atas === null && r.height) { atas = r.top; kiri = a.parentNode.getBoundingClientRect().left; }
      if (atas !== null) { jelajah(a, 0); }
    });
    return kotak.length >= 3 && tinggi >= 40 ? {H: tinggi, W: lebar, k: kotak} : null;
  }

  // ---- menggambar ----
  function gambar(c) {
    var d = document.createElement('div');
    d.className = 'skc'; d.setAttribute('aria-hidden', 'true'); d.style.height = c.H + 'px';
    d.innerHTML = c.k.map(function (b) {
      return '<i class="skc-' + b[0] + '" style="left:' + (b[1] / c.W * 100).toFixed(3) + '%;top:' + b[2] + 'px;width:' + (b[3] / c.W * 100).toFixed(3) + '%;height:' + b[4] + 'px;border-radius:' + Math.min(b[5], b[4] / 2) + 'px"></i>';
    }).join('');
    return d;
  }

  function lepas(p) { if (p.cermin && p.cermin.parentNode) { p.cermin.parentNode.removeChild(p.cermin); } p.cermin = null; p.host.removeAttribute('data-skc'); }

  function selesai(p) {
    clearTimeout(p.jam);
    p.jam = setTimeout(function () {
      var i = pantau.indexOf(p); if (i < 0) { return; } pantau.splice(i, 1);
      if (!p.host.isConnected || halaman() !== p.hal || window.innerWidth !== p.vw) { return; }
      if (p.host.querySelector('.sk-b, .galat')) { return; }
      var anak = Array.prototype.slice.call(p.host.children, p.awal);
      var lebar = Math.round(p.host.getBoundingClientRect().width);
      if (!anak.length || lebar < 80) { return; }
      var c = ukurDiam(anak, lebar); if (c) { tulis(p.kunci, c); }
    }, 900);
  }

  function pasang(host) {
    var i, p = null;
    for (i = 0; i < pantau.length; i++) { if (pantau[i].host === host) { p = pantau[i]; break; } }
    var anak = Array.prototype.filter.call(host.children, function (x) { return !x.classList.contains('skc') && !x.classList.contains('sr-only'); });
    var sk = anak.filter(punyaSk);
    if (!sk.length) { if (p) { lepas(p); selesai(p); } return; }
    var awal = anak.indexOf(sk[0]);
    var tanda = cap(sk.map(function (x) { return x.outerHTML.replace(/ data-[a-z-]+="[^"]*"/g, ''); }).join(''));
    var nama = host.id || String(host.className || host.tagName).split(' ')[0];
    var kunci = halaman() + '|' + nama + '|' + tanda + '|' + window.innerWidth;
    if (p && p.kunci === kunci && (!p.cermin || p.cermin.parentNode === host)) { clearTimeout(p.jam); return; }
    if (p) { lepas(p); clearTimeout(p.jam); pantau.splice(pantau.indexOf(p), 1); }
    p = {host: host, kunci: kunci, awal: awal, hal: halaman(), vw: window.innerWidth, cermin: null, jam: 0};
    pantau.push(p);
    var c = baca()[kunci], lebar = host.getBoundingClientRect().width;
    // hanya bila seluruh sisa isi adalah kerangka, dan lebarnya sama dengan saat dicatat
    if (c && sk.length === anak.length - awal && Math.abs(lebar - c.W) <= 3) {
      p.cermin = gambar(c); host.setAttribute('data-skc', ''); host.appendChild(p.cermin);
    }
  }

  function indukKerangka(b) {   // wadah yang isinya akan diganti: orang tua dari lapisan kerangka terluar
    var x = b.parentElement, luar = null;
    while (x && x !== document.body) { if (x.classList.contains('sk') || x.getAttribute('aria-hidden') === 'true') { luar = x; } x = x.parentElement; }
    return luar ? luar.parentElement : b.parentElement;
  }

  function periksa(daftar) {
    var host = [];
    function tambah(h) { if (h && h !== document.body && host.indexOf(h) < 0) { host.push(h); } }
    daftar.forEach(function (m) {
      var t = m.target;
      if (t.closest && t.closest('.skc')) { return; }
      Array.prototype.forEach.call(m.addedNodes, function (n) {
        if (!punyaSk(n)) { return; }
        var b = n.classList.contains('sk-b') ? [n] : n.querySelectorAll('.sk-b');
        for (var i = 0; i < b.length; i++) { tambah(indukKerangka(b[i])); }
      });
      pantau.forEach(function (p) { if (p.host === t || p.host.contains(t)) { tambah(p.host); } });
    });
    pantau.slice().forEach(function (p) { if (!p.host.isConnected) { clearTimeout(p.jam); pantau.splice(pantau.indexOf(p), 1); } });
    host.forEach(function (h) { try { pasang(h); } catch (e) { } });
  }

  try { localStorage.removeItem('temps_cermin_1'); } catch (e) { }   // catatan lama bisa berbentuk rusak
  new MutationObserver(periksa).observe(document.body, {childList: true, subtree: true});
})();
