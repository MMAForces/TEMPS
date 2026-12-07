/* TEMPS-Web | js/app/32-clockin-peta.js | dipecah dari Index.html v860 (baris 16952-17487) | Web 861 | 7 Des 2026 */
/* ===== Index 707 (CH-169): layar Clock in dengan peta (satelit, cadangan peta jalan, cadangan skematik) ===== */
var CI_PT = {map: null, L: null, lapis: null, sat: true, lg: null, user: null, ak: null, garis: null, label: null, titik: [], token: 0, akhir: null, sk: false, esc: null, galat: 0};
var CI_LF = {js: 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js', css: 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css', p: null};
var CI_URL_SAT = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
var CI_URL_OSM = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
var CI_CACHE = 'temps-peta-v1';
function ciLeaflet() {   // memuat Leaflet sekali, paling lama 8 detik; gagal = null (layar skematik dipakai)
  if (window.L && window.L.map) { return Promise.resolve(window.L); }
  if (CI_LF.p) { return CI_LF.p; }
  CI_LF.p = new Promise(function (res) {
    var done = false, fin = function (v) { if (done) { return; } done = true; if (!v) { CI_LF.p = null; } res(v); };
    try {
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = CI_LF.css; document.head.appendChild(l);
      var s = document.createElement('script'); s.src = CI_LF.js; s.async = true;
      s.onload = function () { fin(window.L && window.L.map ? window.L : null); }; s.onerror = function () { fin(null); };
      document.head.appendChild(s);
    } catch (e) { fin(null); }
    setTimeout(function () { fin(null); }, 8000);
  });
  return CI_LF.p;
}
/* ===== Index 776 (CH-172): peta satelit Google resmi (Maps JavaScript API + GoogleMutant). Tanpa kunci / gagal = Esri seperti sebelumnya. Tile Google TIDAK disimpan di cache (syarat Google). ===== */
var CI_GM = {p: null, gagal: false};
var CI_GM_JS = 'https://unpkg.com/leaflet.gridlayer.googlemutant@0.14.1/dist/Leaflet.GoogleMutant.js';
function ciKunciPeta() { return (CI.d && CI.d.peta_kunci) || (KH_KUNCI && KH_KUNCI.kunci) || ''; }
function ciGoogleGagal() { CI_GM.gagal = true; CI_PT.gm = false; if (CI_PT.map) { try { ciPetaLapisPasang(); } catch (e) {} } }
function ciGoogle() {   // true bila Google siap dipakai sebagai lapisan dasar; false = pakai Esri
  var k = ciKunciPeta();
  if (!k || CI_GM.gagal) { return Promise.resolve(false); }
  if (window.google && window.google.maps && window.L && L.gridLayer && L.gridLayer.googleMutant) { return Promise.resolve(true); }
  if (CI_GM.p) { return CI_GM.p; }
  CI_GM.p = ciLeaflet().then(function (L) {
    if (!L) { CI_GM.p = null; return false; }
    return new Promise(function (res) {
      var done = false, fin = function (v) { if (done) { return; } done = true; if (!v) { CI_GM.gagal = true; } res(v); };
      window.gm_authFailure = function () { ciGoogleGagal(); };   // kunci salah / ditolak / penagihan belum aktif
      var plugin = function () {
        var s = document.createElement('script'); s.src = CI_GM_JS; s.async = true;
        s.onload = function () { fin(!!(window.L && L.gridLayer && L.gridLayer.googleMutant)); }; s.onerror = function () { fin(false); };
        document.head.appendChild(s);
      };
      window.__ciGmSiap = function () { try { if (window.google.maps.importLibrary) { window.google.maps.importLibrary('maps').then(plugin, function () { fin(false); }); } else { plugin(); } } catch (e) { fin(false); } };
      var g = document.createElement('script'); g.async = true; g.onerror = function () { fin(false); };
      g.src = 'https://maps.googleapis.com/maps/api/js?key=' + encodeURIComponent(k) + '&loading=async&callback=__ciGmSiap';
      document.head.appendChild(g);
      setTimeout(function () { fin(false); }, 9000);
    });
  });
  return CI_GM.p;
}
function ciTileUrl(tpl, z, x, y) { return tpl.replace('{z}', z).replace('{x}', x).replace('{y}', y); }
function ciTileAmbil(u) {   // tile disimpan di Cache API peramban: Clock in berikutnya memuat dari penyimpanan, tanpa unduh ulang
  if (!window.caches || !window.fetch) { return Promise.reject(new Error('tanpa cache')); }
  return caches.open(CI_CACHE).then(function (c) {
    return c.match(u).then(function (r) {
      if (r) { return r; }
      return fetch(u, {mode: 'cors'}).then(function (f) { if (!f.ok) { throw new Error('tile'); } try { c.put(u, f.clone()); } catch (e) {} return f; });
    });
  }).then(function (r) { return r.blob(); }).then(function (b) { return URL.createObjectURL(b); });
}
function ciTileLapis(L, tpl, opt) {
  var K = L.TileLayer.extend({
    createTile: function (koor, done) {
      var img = document.createElement('img'), u = this.getTileUrl(koor); img.alt = ''; img.setAttribute('role', 'presentation');
      img.onload = function () { done(null, img); }; img.onerror = function () { done(new Error('tile'), img); };
      ciTileAmbil(u).then(function (b) { img.src = b; }, function () { img.src = u; });
      return img;
    }
  });
  var k = new K(tpl, opt);
  k.on('tileunload', function (e) { try { if (e.tile && /^blob:/.test(e.tile.src)) { URL.revokeObjectURL(e.tile.src); } } catch (x) {} });
  return k;
}
function ciAlasJalan(L, m) {   // Index 814: peta jalan (OSM) di bawah satelit; tampil bila ubin satelit belum dimuat
  try { var a = ciTileLapis(L, CI_URL_OSM, {maxNativeZoom: 19, maxZoom: 19, attribution: null}); a.addTo(m); a.setZIndex(0); return a; } catch (e) { return null; }
}
function ciGmSatelit(L, m) {   // Index 821: satelit Google (tipe satelit) memudar masuk di atas roadmap Google saat siap
  var st = L.gridLayer.googleMutant({type: 'satellite', maxZoom: 20});
  st.setOpacity(0); st.setZIndex(2);
  st.once('load', function () {
    try { var c = st.getContainer(); if (c) { c.style.transition = 'opacity .4s'; } } catch (e) {}
    if (PETA_JENIS !== 'jalan') { st.setOpacity(1); }
  });
  st.addTo(m);
  return st;
}
function ciSatelitMuncul(L, m) {   // Index 820: satelit Esri di atas peta dasar; memudar masuk saat ubinnya siap
  var st = ciTileLapis(L, CI_URL_SAT, {maxNativeZoom: 17, maxZoom: 19, attribution: '© Esri'});
  st.setOpacity(0); st.setZIndex(2);
  st.once('load', function () {
    try { var c = st.getContainer(); if (c) { c.style.transition = 'opacity .4s'; } } catch (e) {}
    if (PETA_JENIS !== 'jalan') { st.setOpacity(1); }
  });
  st.addTo(m);
  return st;
}
function ciGoogleMuncul(k, alas, m) {   // Index 816: lapisan Google dipasang transparan; saat ubin pertama siap ia memudar masuk, lalu peta jalan dilepas
  k.setOpacity(0);
  k.once('load', function () {
    try { var c = k.getContainer(); if (c) { c.style.transition = 'opacity .3s'; } } catch (e) {}
    k.setOpacity(1);
    setTimeout(function () { try { if (alas) { m.removeLayer(alas); } } catch (e) {} }, 350);
  });
}
function ciTileXY(lat, lng, z) { var n = Math.pow(2, z), r = lat * Math.PI / 180; return [Math.floor((lng + 180) / 360 * n), Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n)]; }
var CI_PRA = '';
function ciPraMuatPeta() {   // setelah Clock in pertama dibuka/dimuat: tile di sekitar titik kerja (bukan posisi pengguna) disimpan dulu supaya layar peta instan dan hemat kuota
  try {
    var d = CI.d; if (!d || !d.bisa_clock_in || !d.titik_kerja || !d.titik_kerja.length || !window.caches || !window.fetch) { return; }
    if (navigator.connection && navigator.connection.saveData) { return; }
    if (ciKunciPeta() && !CI_GM.gagal) { ciGoogle(); return; }   // Index 780: skrip Google dimuat di latar agar peta langsung tampil saat Clock in ditekan; pemuatan peta (kuota) hanya terjadi saat peta dibuat
    var sig = JSON.stringify(d.titik_kerja); if (sig === CI_PRA) { return; } CI_PRA = sig;
    var daftar = [];
    d.titik_kerja.slice(0, 3).forEach(function (t) {
      var m = (t.radius_m || 50) + 280, dl = m / 111320, dg = m / (111320 * Math.cos(t.lintang * Math.PI / 180));
      [14, 15, 16, 17].forEach(function (z) {
        var a = ciTileXY(t.lintang + dl, t.bujur - dg, z), b = ciTileXY(t.lintang - dl, t.bujur + dg, z), n = 0;
        for (var x = a[0]; x <= b[0]; x++) { for (var y = a[1]; y <= b[1]; y++) { if (n++ < 16) { daftar.push(ciTileUrl(CI_URL_SAT, z, x, y)); } } }
      });
    });
    var i = 0, jalan = function () { if (i >= daftar.length) { return; } var u = daftar[i++]; ciTileAmbil(u).then(function (b) { try { URL.revokeObjectURL(b); } catch (e) {} }, function () {}).then(function () { setTimeout(jalan, 60); }); };
    var mulai = function () { ciLeaflet(); jalan(); jalan(); };
    if (window.requestIdleCallback) { requestIdleCallback(mulai, {timeout: 6000}); } else { setTimeout(mulai, 4000); }
  } catch (e) {}
}
function ciJarakLL(a, b) { var R = 6371000, r = Math.PI / 180, dl = (b[0] - a[0]) * r, dg = (b[1] - a[1]) * r, x = Math.sin(dl / 2) * Math.sin(dl / 2) + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dg / 2) * Math.sin(dg / 2); return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x)); }
function ciSegJarak(p, a, b) { var vx = b.x - a.x, vy = b.y - a.y, wx = p.x - a.x, wy = p.y - a.y, L2 = vx * vx + vy * vy; var t = L2 ? Math.max(0, Math.min(1, (wx * vx + wy * vy) / L2)) : 0; return Math.hypot(wx - t * vx, wy - t * vy); }
function ciSdBentuk(t, a) {   // Index 827: jarak bertanda (m) dari titik a ke tepi area; <= 0 berarti di dalam (sama dengan server). Titik acuan t = pusat hitungan
  var b = String(t.bentuk || 'LINGKARAN').toUpperCase(), r = Number(t.radius_m) || 0, la0 = Number(t.lintang), lo0 = Number(t.bujur);
  var kx = 111320 * Math.cos(la0 * Math.PI / 180), ky = 110574, pr = function (la, lo) { return {x: (lo - lo0) * kx, y: (la - la0) * ky}; };
  if (b === 'KOTAK') { var p = pr(a[0], a[1]), dx = Math.abs(p.x) - r, dy = Math.abs(p.y) - r; return (dx <= 0 && dy <= 0) ? Math.max(dx, dy) : Math.hypot(Math.max(dx, 0), Math.max(dy, 0)); }
  if (b === 'POLIGON') {
    var v = khPolyParse(t.poligon); if (v.length < 3 || v.some(function (q) { return !isFinite(q[0]) || !isFinite(q[1]); })) { return Infinity; }
    var P2 = v.map(function (q) { return pr(q[0], q[1]); }), o = pr(a[0], a[1]), dalam = false, jmin = Infinity;
    for (var i = 0, j = P2.length - 1; i < P2.length; j = i++) { var c = P2[i], e = P2[j]; if (((c.y > o.y) !== (e.y > o.y)) && (o.x < (e.x - c.x) * (o.y - c.y) / (e.y - c.y) + c.x)) { dalam = !dalam; } jmin = Math.min(jmin, ciSegJarak(o, c, e)); }
    return dalam ? -jmin : jmin;
  }
  return ciJarakLL(a, [la0, lo0]) - r;
}
function ciTerdekat(ll) { var t = null, b = 1e12; (CI_PT.titik || []).forEach(function (k) { var d = ciSdBentuk(k, ll); if (d < b) { b = d; t = k; } }); return t; }
function ciKurang() { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; }
var CI_IK_X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
function ciPetaSheet(h) { var s = el('ciPtSheet'); if (!s) { return; } s.innerHTML = h; s.classList.remove('ganti'); void s.offsetWidth; s.classList.add('ganti'); }
function ciPetaSub(t) { var s = el('ciPtSub'); if (s) { s.textContent = t; } }
function ciLangkah(n) { var l = document.querySelectorAll('#ciPt .cipt-sp li'); Array.prototype.forEach.call(l, function (x, k) { x.classList.toggle('sel', k < n - 1); x.classList.toggle('on', k === n - 1); }); var c = el('ciPtCard'); if (c) { c.classList.toggle('cari', n === 1); } }
function ciFitTanpaTombol(m, L, b, maxZ) {   // Index 844: zoom sama seperti biasa; pusat digeser menjauh dari tombol jenis peta (kiri-bawah)
  var z = Math.min(maxZ, m.getBoundsZoom(b, false, L.point(56, 56)));
  var c = m.project(b.getCenter(), z);
  m.setView(m.unproject(L.point(c.x - (90 - 60) / 2, c.y + (96 - 30) / 2), z), z, {animate: false});
}
function ciPetaPusat(anim) {   // titik pengguna + titik kerja (beserta radiusnya) selalu di tengah ruang peta yang terlihat
  var L = CI_PT.L, m = CI_PT.map, lok = CI.lok; if (!L || !m || !lok || !lok.lokasi_ada) { return; }
  var a = L.latLng(lok.lintang, lok.bujur), t = ciTerdekat([lok.lintang, lok.bujur]), b = L.latLngBounds([a]);
  if (t) { var c = L.latLng(t.lintang, t.bujur); b.extend(c); b.extend(c.toBounds((t.radius_m || 30) * 2.2)); }
  if (anim && !ciKurang()) { m.flyToBounds(b, {padding: [28, 28], maxZoom: 18, duration: 0.6}); } else { ciFitTanpaTombol(m, L, b, 18); }   // Index 844
}
function ciPetaUkur() {
  var w = document.querySelector('#ciPt .cipt-mw');
  if (w && window.ResizeObserver && !CI_PT.ro) { CI_PT.ro = new ResizeObserver(function () { clearTimeout(CI_PT.rt); CI_PT.rt = setTimeout(function () { var m = CI_PT.map; if (!m) { return; } try { m.invalidateSize(); } catch (e) {} if (CI.lok && CI.lok.lokasi_ada && (CI.hasil || CI_PT.sig)) { ciPetaPusat(false); } }, 90); }); CI_PT.ro.observe(w); } var m = CI_PT.map; if (m) { setTimeout(function () { try { m.invalidateSize(); } catch (e) {} }, 60); setTimeout(function () { try { m.invalidateSize(); } catch (e) {} }, 420); } }
async function ciPetaBuka() {
  tutupDlg(true); if (!CI_PT.kotak || el('ciPt')) { ciPetaBuang(true); }   // Index 787: peta ditahan saat Batal (tidak memuat ulang Google)
  var tok = ++CI_PT.token; CI_PT.titik = (CI.d && CI.d.titik_kerja) || []; CI_PT.sat = true; CI_PT.galat = 0; if (CI_PT.map) { ciPetaTitikUlang(); }   // Index 828
  var o = document.createElement('div'); o.id = 'ciPt'; o.className = 'cipt'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Clock in');
  o.innerHTML = '<div class="cipt-card cari" id="ciPtCard"><div class="cipt-top"><div class="cipt-ic" aria-hidden="true">' + CI_IK_PIN + '</div><div class="cipt-jd"><b>Clock in</b><span id="ciPtSub"></span><ol class="cipt-sp cipt-sp2" aria-label="' + esc(tt('Langkah')) + '"><li class="on"><i>1</i><span>' + esc(tt('Scan Area')) + '</span></li><li><i>2</i><span>' + esc(tt('Cek Radius')) + '</span></li><li><i>3</i><span>' + esc(tt('Check-in!')) + '</span></li></ol></div><button type="button" class="cipt-x" onclick="ciTutup()" aria-label="' + esc(tt('Tutup')) + '">' + CI_IK_X + '</button></div>' +
    '<ol class="cipt-sp" id="ciPtSp" aria-label="' + esc(tt('Langkah')) + '"><li class="on"><i>1</i><span>' + esc(tt('Scan Area')) + '</span></li><li><i>2</i><span>' + esc(tt('Cek Radius')) + '</span></li><li><i>3</i><span>' + esc(tt('Check-in!')) + '</span></li></ol>' +
    '<div class="cipt-mw"><div id="ciPtPeta" class="cipt-m"></div><div class="cipt-sc" aria-hidden="true"></div><div class="cipt-rdr" aria-hidden="true"></div><div class="cipt-phc" role="status"><i></i><span>' + esc(tt('Memuat peta satelit…')) + '</span></div></div><div id="ciPtSheet" class="cipt-sheet" aria-live="polite"></div></div>';
  document.body.appendChild(o); document.body.classList.add('cipt-buka');
  if (CI_PT.kotak) { var nk = el('ciPtPeta'); if (nk && nk.parentNode) { nk.parentNode.replaceChild(CI_PT.kotak, nk); } CI_PT.kotak = null; if (CI_PT.map) { try { CI_PT.map.invalidateSize(); } catch (e) {} } }
  o.addEventListener('mousedown', function (e) { if (e.target === o && !CI.sibuk) { ciTutup(); } });
  CI_PT.esc = function (e) { if (e.key === 'Escape') { ciTutup(); } }; document.addEventListener('keydown', CI_PT.esc);
  ciPetaSheet(ciSheetCari(null));
  ciPetaSub(tt('Mengambil lokasi…'));
  var fixP = ciPetaFix(tok);   // GPS mulai bersamaan dengan memuat peta
  var L = await ciLeaflet(); if (tok !== CI_PT.token) { return; }
  CI_PT.gm = false; CI_PT.L = L; CI_PT.sk = !L;
  if (L) { if (!CI_PT.map) { ciPetaInit(L); } ciPetaUkur(); if (CI_PT.last) { ciPetaPos(CI_PT.last); } } else { ciSkema(null, null, false); }   // Index 783: peta jalan pudar langsung tampil; satelit menyusul
  ciPetaCari(tok, fixP);   // pemeriksaan lokasi berjalan tanpa menunggu satelit
  if (L && ciKunciPeta() && !CI_GM.gagal && CI.d && CI.d.peta_boleh === true) { CI_PT.gm = !!(await Promise.race([ciGoogle(), new Promise(function (r) { setTimeout(function () { r(false); }, 6000); })])); if (tok !== CI_PT.token) { return; } }   // Index 785: izin diputuskan dari ci_lihat (tanpa menunggu server); hitungan dicatat saat peta Google dibuat
  if (L && CI_PT.map && !CI_PT.lapis) { ciPetaLapisPasang(); }
}
function ciPetaInit(L) {
  var m = L.map('ciPtPeta', {zoomControl: false, attributionControl: true, zoomSnap: 0.25, zoomAnimation: true, fadeAnimation: true, inertia: true, tap: true});
  petaKontrol(L, m);
  m.attributionControl.setPrefix(false); CI_PT.map = m; CI_PT.lg = L.layerGroup().addTo(m);
  ciPetaPh();
  var tk = CI_PT.titik;
  ciPetaTitikGambar(L);
  if (tk.length) {
    var gr = L.latLngBounds(tk.map(function (t) { return L.latLng(t.lintang, t.bujur).toBounds(((t.radius_m || 30) * 2.6)); }));
    ciFitTanpaTombol(m, L, gr, 17);   // Index 844
  } else { m.setView([-2.5, 118], 5, {animate: false}); }
}
function ciPetaLabelAtur() {   // Index 834: label di bawah pin; pindah ke kanan bila bawahnya menabrak; Index 845: bila kanan juga tertutup, pindah ke kiri
  var m = CI_PT.map; if (!m) { return; }
  var tk = [].slice.call(m.getContainer().querySelectorAll('.cipt-tk'));
  tk.forEach(function (e) { e.classList.remove('nm-kanan'); e.classList.remove('nm-kiri'); });
  function tabrak(a, b) { return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top; }
  // Index 845: cek apakah label titik i (posisi sekarang) menabrak pin atau label titik lain
  function kenaCek(i) {
    var n = tk[i].querySelector('.cipt-nm'); if (!n || !n.getBoundingClientRect().width) { return false; }
    var a = n.getBoundingClientRect();
    for (var j = 0; j < tk.length; j++) {
      if (j === i) { continue; }
      if (tabrak(a, tk[j].getBoundingClientRect())) { return true; }
      var nj = tk[j].querySelector('.cipt-nm');
      if (nj && nj.getBoundingClientRect().width && tabrak(a, nj.getBoundingClientRect())) { return true; }
    }
    return false;
  }
  var pin = tk.map(function (e) { return e.getBoundingClientRect(); });
  var lab = tk.map(function (e) { var n = e.querySelector('.cipt-nm'); return n ? n.getBoundingClientRect() : null; });
  tk.forEach(function (e, i) {
    if (!lab[i] || !lab[i].width) { return; }
    var kena = false;
    for (var j = 0; j < tk.length && !kena; j++) {
      if (j === i) { continue; }
      if (tabrak(lab[i], pin[j]) || (lab[j] && lab[j].width && tabrak(lab[i], lab[j]))) { kena = true; }
    }
    if (kena) {
      e.classList.add('nm-kanan');
      if (kenaCek(tk.indexOf(e))) { e.classList.remove('nm-kanan'); e.classList.add('nm-kiri'); }
    }
  });
}
function ciPetaTitikGambar(L) {   // Index 828: gambar ulang bentuk dan penanda titik kerja dari CI_PT.titik (data terbaru)
  if (!CI_PT.lg) { return; }
  CI_PT.lg.clearLayers();
  (CI_PT.titik || []).forEach(function (t) {
    ciBentukGambar(L, t).addTo(CI_PT.lg);
    L.marker([t.lintang, t.bujur], {icon: L.divIcon({className: 'cipt-ik', html: '<div class="cipt-tk" data-lt="' + t.lintang + '" data-ln="' + t.bujur + '"><i></i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.6"/></svg>' + (t.nama ? '<span class="cipt-nm">' + esc(t.nama) + '</span>' : '') + '</div>', iconSize: [40, 40], iconAnchor: [20, 36]}), interactive: false, keyboard: false}).addTo(CI_PT.lg);
  });
  ciPetaLabelAtur();
  setTimeout(ciPetaLabelAtur, 350); setTimeout(ciPetaLabelAtur, 900);   // Index 835: kartu masih animasi saat pertama dihitung
}
function ciPetaTitikUlang() {   // Index 828: dipanggil saat data kerja berubah sementara peta sudah ada
  var L = CI_PT.L; if (!L || !CI_PT.map || !CI_PT.lg) { return; }
  CI_PT.titik = (CI.d && CI.d.titik_kerja) || [];
  ciPetaTitikGambar(L); CI_PT.sig = ''; ciPetaGarisHapus();
}
function ciPetaPh() {   // Index 783: peta jalan (OSM) pudar sebagai tampilan sementara
  var L = CI_PT.L, m = CI_PT.map; if (!L || !m) { return; }
  var k = ciTileLapis(L, CI_URL_OSM, {maxNativeZoom: 19, maxZoom: 19, attribution: '© OpenStreetMap'});
  k.addTo(m); k.setZIndex(0); CI_PT.ph = k;
  try { k.getContainer().classList.add('cipt-phl'); } catch (e) {}
  var w = document.querySelector('#ciPt .cipt-mw'); if (w) { w.classList.add('ph'); }
}
function ciPetaPhLepas() {
  var k = CI_PT.ph, m = CI_PT.map, w = document.querySelector('#ciPt .cipt-mw'); CI_PT.ph = null;
  if (w) { w.classList.remove('ph'); }
  if (k && m) { setTimeout(function () { try { m.removeLayer(k); } catch (e) {} }, ciKurang() ? 0 : 800); }
}
function ciPetaReveal(k) {   // lapisan akhir disembunyikan sampai tile termuat, lalu disapukan ke bawah (searah garis scan)
  var m = CI_PT.map, c = null, sudah = false, tm = 0;
  var rect = function () { var s = m.getSize(), p = m.containerPointToLayerPoint([0, 0]); return {x1: p.x, y1: p.y, x2: p.x + s.x, y2: p.y + s.y}; };
  var poli = function (r, y) { return 'polygon(' + r.x1 + 'px ' + r.y1 + 'px,' + r.x2 + 'px ' + r.y1 + 'px,' + r.x2 + 'px ' + y + 'px,' + r.x1 + 'px ' + y + 'px)'; };
  try { c = k.getContainer(); if (c) { var r0 = rect(); c.style.clipPath = poli(r0, r0.y1); } } catch (e) { c = null; }
  var fin = function () {
    if (sudah) { return; } sudah = true; clearTimeout(tm);
    try {
      if (c && c.animate && CI_PT.map === m && !ciKurang()) {
        var r = rect(), an = c.animate([{clipPath: poli(r, r.y1)}, {clipPath: poli(r, r.y2)}], {duration: 750, easing: 'ease-out', fill: 'both'});
        an.onfinish = function () { try { c.style.clipPath = ''; an.cancel(); } catch (e) {} };
      } else if (c) { c.style.clipPath = ''; }
    } catch (e) { if (c) { c.style.clipPath = ''; } }
    ciPetaPhLepas();
  };
  tm = setTimeout(fin, 4500);   // jaga-jaga bila peristiwa 'load' tidak datang
  k.once('load', fin);
}
function ciPetaLapisPasang() {
  var L = CI_PT.L, m = CI_PT.map; if (!L || !m) { return; }
  if (CI_PT.lapis) { m.removeLayer(CI_PT.lapis); }
  if (CI_PT.alas) { m.removeLayer(CI_PT.alas); CI_PT.alas = null; }
  if (CI_PT.satL) { m.removeLayer(CI_PT.satL); CI_PT.satL = null; }
  CI_PT.sats = [];
  var sat = CI_PT.sat, gm = !!(CI_PT.gm && !CI_GM.gagal && L.gridLayer && L.gridLayer.googleMutant), k;
  CI_PT.galat = 0;
  if (gm) {   // Index 776: Google resmi; hybrid = satelit + nama jalan; tanpa cache tile
    try { k = L.gridLayer.googleMutant({type: 'roadmap', maxZoom: 20}); ambil('peta_izin', {}, {langsung: true, batasMs: 11000, tanpaUlang: true}).then(function () {}, function () {}); } catch (e) { gm = false; CI_GM.gagal = true; }   // hitungan pemakaian (kuota) dicatat tanpa menunggu
  }
  if (!gm) {
    k = ciTileLapis(L, sat ? CI_URL_SAT : CI_URL_OSM, sat ? {maxNativeZoom: 17, maxZoom: 19, attribution: '© Esri'} : {maxNativeZoom: 19, maxZoom: 19, attribution: '© OpenStreetMap'});
    k.on('tileerror', function () { CI_PT.galat++; if (CI_PT.sat && CI_PT.galat === 4) { CI_PT.sat = false; ciPetaLapisPasang(); } });   // satelit gagal berulang: otomatis ke peta jalan
  }
  if (gm) { CI_PT.alas = ciAlasJalan(L, m); ciGoogleMuncul(k, CI_PT.alas, m); }   // Index 816: peta jalan dulu, Google memudar masuk saat siap (tanpa batas waktu)
  else if (sat) { CI_PT.alas = ciAlasJalan(L, m); }
  k.addTo(m); k.setZIndex(1); CI_PT.lapis = k;
  if (gm && sat) { CI_PT.satL = ciGmSatelit(L, m); }   // Index 821: roadmap Google dulu, satelit Google memudar masuk
  CI_PT.sats = gm ? (CI_PT.satL ? [CI_PT.satL] : []) : (sat ? [k] : []); petaTampilkan(PETA_JENIS);
  if (CI_PT.ph) { ciPetaReveal(k); }
  var c = el('ciPtPeta'); if (c) { c.classList.toggle('jalan', !sat); c.classList.toggle('gm', gm); }
}
function ciPetaPos(p) {   // posisi hidup (selama mencari): titik biru dan lingkaran akurasi bergerak halus
  var ll = [p.latitude, p.longitude]; CI_PT.last = p;
  if (CI_PT.sk) { ciSkema(ll, null, false); return; }
  var L = CI_PT.L, m = CI_PT.map; if (!L || !m) { return; }
  if (!CI_PT.user) {
    CI_PT.user = L.marker(ll, {icon: L.divIcon({className: 'cipt-ik', html: '<div class="cipt-u"><b></b><i></i></div>', iconSize: [28, 28], iconAnchor: [14, 14]}), interactive: false, keyboard: false, zIndexOffset: 500}).addTo(m);
    CI_PT.ak = L.circle(ll, {radius: Math.max(p.accuracy, 3), color: '#3b82f6', weight: 1, fillColor: '#3b82f6', fillOpacity: 0.16, className: 'cipt-ak'}).addTo(m);
    if (!CI.hasil) { ciPetaSub(tt('Mengkalibrasi posisi…')); }   // Index 727: titik masih sementara (pudar) sampai posisi terkunci; peta baru bergerak saat terkunci
  } else { CI_PT.user.setLatLng(ll); CI_PT.ak.setLatLng(ll).setRadius(Math.max(p.accuracy, 3)); }
  var a = el('ciPtAk'); if (a) { a.textContent = '±' + Math.round(p.accuracy) + ' m'; }
  var bar = el('ciPtBar'); if (bar) { bar.style.setProperty('--ak', Math.max(0.06, Math.min(1, 1 - (p.accuracy - 15) / 85))); }
}
function ciPetaKunci() {   // Index 727: posisi final terkunci: titik jadi penuh, lalu peta bergerak ke area titik kerja + pengguna
  var c = el('ciPtPeta'), lok = CI.lok; if (c) { c.classList.add('kunci'); }
  if (!lok || !lok.lokasi_ada) { return; }
  if (CI_PT.map && CI_PT.user) { var ll = [lok.lintang, lok.bujur]; CI_PT.user.setLatLng(ll); CI_PT.ak.setLatLng(ll).setRadius(Math.max(lok.akurasi, 3)); }
  else if (CI_PT.map) { ciPetaPos({latitude: lok.lintang, longitude: lok.bujur, accuracy: lok.akurasi}); }
  ciPetaPusat(true);
}
function ciPetaFix(tok) {   // Index 709: kunci lebih cepat: akurasi baik langsung; akurasi stabil 3 detik; paling lama 12 detik
  return new Promise(function (res) {
    if (!navigator.geolocation) { res({lokasi_ada: false}); return; }
    var best = null, t0 = Date.now(), tBaik = 0, selesai = false, id = null, iv = null, ambang = (CI.d && CI.d.ambang_akurasi) || 100;
    function akhir() { if (selesai) { return; } selesai = true; try { navigator.geolocation.clearWatch(id); } catch (e) {} clearInterval(iv); CI_PT.akhir = null; res(best ? {lokasi_ada: true, lintang: best.latitude, bujur: best.longitude, akurasi: Math.round(best.accuracy)} : {lokasi_ada: false}); }
    CI_PT.akhir = akhir;
    function terima(p) {
      if (tok !== CI_PT.token) { akhir(); return; }
      if (p.timestamp && p.timestamp < t0 - 2000) { return; }   // Index 727: posisi lama dari cache HP diabaikan, harus pengukuran baru
      var c = p.coords; if (!best || c.accuracy < best.accuracy - 1) { tBaik = Date.now(); }
      if (!best || c.accuracy <= best.accuracy) { best = {latitude: c.latitude, longitude: c.longitude, accuracy: c.accuracy}; }
      ciPetaPos(best);
    }
    try { navigator.geolocation.getCurrentPosition(terima, function () {}, {enableHighAccuracy: false, timeout: 4000, maximumAge: 0}); } catch (e) {}   // posisi kasar secepatnya (peta langsung terbang)
    id = navigator.geolocation.watchPosition(terima, function () { if (!best && Date.now() - t0 > 15000) { akhir(); } }, {enableHighAccuracy: true, timeout: 20000, maximumAge: 0});
    iv = setInterval(function () {   // Index 785: tunggu akurasi bagus (<=30 m, atau <=50 m yang stabil) sampai 20 dtk; posisi kasar jaringan (±100 m) tidak lagi langsung diterima
      if (tok !== CI_PT.token) { akhir(); return; }
      var dt = Date.now() - t0; if (!best) { if (dt > 20000) { akhir(); } return; }
      if (dt > 6000 && best.accuracy > 50) { var sp = document.querySelector('#ciPtCard.cari .cipt-tx span'); if (sp) { sp.textContent = tt('Sinyal GPS masih lemah. Keluar ruangan atau dekati jendela agar lebih akurat.'); } }
      if (best.accuracy <= 30 && dt > 1800) { akhir(); }
      else if (best.accuracy <= 50 && dt > 4000 && Date.now() - tBaik > 3000) { akhir(); }
      else if (dt > 20000) { akhir(); }
    }, 400);
  });
}
function ciSheetCari(ak) {
  return '<div class="cipt-cr"><div class="cipt-rd" aria-hidden="true"><i></i><i></i><i></i><b></b></div><div class="cipt-tx"><b>' + esc(tt('Mengambil lokasi…')) + '</b><span>' + esc(tt('Biarkan layar menyala; biasanya beberapa detik. Koordinat Anda tidak disimpan.')) + '</span></div></div>' +
    '<div class="cipt-pb" id="ciPtBar" style="--ak:.06"><i></i></div><div class="cipt-ar"><span>' + esc(tt('Akurasi GPS')) + '</span><b id="ciPtAk">—</b></div>' +
    '<div class="cipt-bt"><button type="button" class="s" onclick="ciTutup()">' + esc(tt('Batal')) + '</button></div>';
}
function ciBentukGambar(L, t) {   // Index 827: area Clock in sesuai bentuk (lingkaran, persegi, poligon)
  var st = {color: '#22c55e', weight: 2, dashArray: '6 6', fillColor: '#22c55e', fillOpacity: 0.14, className: 'cipt-rad'}, b = String(t.bentuk || '').toUpperCase(), r = Number(t.radius_m) || 30;
  if (b === 'POLIGON') { var v = khPolyParse(t.poligon); if (v.length >= 3) { return L.polygon(v, st); } }
  if (b === 'KOTAK') { var dl = r / 110574, dg = r / (111320 * Math.cos(t.lintang * Math.PI / 180)); return L.rectangle([[t.lintang - dl, t.bujur - dg], [t.lintang + dl, t.bujur + dg]], st); }
  return L.circle([t.lintang, t.bujur], Object.assign({radius: r}, st));
}
function ciLokalHasil() {   // hasil sementara dihitung di HP dari titik kerja yang sudah dikenal: garis dan jarak tampil seketika; server tetap penentu
  var lok = CI.lok; if (!lok || !lok.lokasi_ada || !CI_PT.titik.length) { return null; }
  var a = [lok.lintang, lok.bujur], t = ciTerdekat(a); if (!t) { return null; }
  var ambang = (CI.d && CI.d.ambang_akurasi) || 100;
  if (lok.akurasi > ambang) { return null; }
  var tol = isFinite(lok.akurasi) && lok.akurasi > 0 ? lok.akurasi : 0, sd = ciSdBentuk(t, a), d = ciJarakLL(a, [t.lintang, t.bujur]), ok = sd <= tol;
  return {valid: ok, lokasi: {titik: t, jarak_m: Math.round(d), radius_m: t.radius_m, tipe: ok ? 'VALID' : 'LUAR'}};
}
async function ciPetaCari(tok, fixP) {
  var fix = await (fixP || ciPetaFix(tok)); if (tok !== CI_PT.token) { return; }
  CI.lok = fix; ciLangkah(2); ciPetaKunci(); ciPetaSub(tt('Memeriksa lokasi…'));
  var lk = ciLokalHasil();
  if (lk) { ciPetaGaris(lk); ciPetaSheet(ciSheetMemeriksa(lk)); } else { ciPetaSheet(ciSheetMemeriksa(null)); }
  var t0 = performance.now();
  var r = null, dCek = Object.assign({persetujuan: CI.setuju ? true : undefined, pratinjau: CI.pratinjau ? true : undefined}, CI.lok);
  for (var pc = 0; pc < 3; pc++) {   // server kadang lambat/dingin: batas 11 detik, otomatis coba lagi (bacaan saja, aman diulang)
    r = await ambil('ci_cek', dCek, {langsung: true, utama: true, batasMs: 11000, tanpaUlang: true}); if (tok !== CI_PT.token) { return; }
    if (r.kode_hasil !== 'GALAT_JARINGAN') { break; }
    if (pc < 2) { var sb = document.querySelector('#ciPtSheet .cipt-tx span'); if (sb) { sb.textContent = tt('Server lambat, mencoba lagi…'); } }
  }
  CI_PT.ms = Math.round(performance.now() - t0);
  if (r.kode_hasil !== 'OK') { ciGalatDlg(pesanHasil(r).teks); return; }
  if (r.data.perlu_persetujuan) { CI.setuju = false; CI.sibuk = false; ciPetaBuang(); ciMulai(CI.pratinjau); return; }
  CI.hasil = r.data; ciPetaHasil();
}
function ciJarakPanel(l, h) {   // Index 725: panel jarak di bawah peta: angka besar, bilah posisi terhadap radius, status dalam/luar radius (h kosong = masih memeriksa)
  var j = +l.jarak_m || 0, r = +l.radius_m || 0, S = Math.max(r * 1.5, j * 1.15, 1), pj = Math.min(100, j / S * 100), pr = Math.min(100, r / S * 100), sel = Math.abs(Math.round(r - j));
  var st = h ? (h.valid ? 'ok' : 'bad') : 'ck', sisa = r ? ' \u00b7 ' + sel + ' m ' + tt('dari batas') : '';
  var msg = !h ? tt('Memeriksa…') : (h.valid ? (j === 0 ? tt('Tepat di titik kerja') : tt('Di dalam radius') + sisa) : tt('Di luar radius') + sisa);
  return '<div class="cipt-jp ' + st + '"><div class="cipt-jn"><b id="ciPtJ" data-n="' + esc(j) + '">' + (h ? 0 : esc(j)) + '</b><u>m</u></div><div class="cipt-jt"><div class="cipt-jl"><span>' + esc(tt('dari')) + ' <strong>' + esc((l.titik && l.titik.nama) || tt('titik kerja terdekat')) + '</strong></span>' + (r ? '<small>' + esc(tt('radius')) + ' ' + esc(r) + ' m</small>' : '') + '</div><div class="cipt-gg" aria-hidden="true">' + (r ? '<i class="in" style="width:' + pr + '%"></i>' : '') + '<i class="po" style="--w:' + pj + '%"></i>' + (r ? '<em style="left:' + pr + '%"></em>' : '') + '</div><div class="cipt-jm">' + esc(msg) + '</div></div></div>';
}
function ciSheetMemeriksa(lk) {
  var t = '<div class="cipt-cr"><div class="cipt-rd sm" aria-hidden="true"><i></i><i></i><b></b></div><div class="cipt-tx"><b>' + esc(tt('Memeriksa lokasi…')) + '</b><span>' + esc(tt('Mencocokkan dengan titik kerja tim.')) + '</span></div></div>';
  if (lk) { t += ciJarakPanel(lk.lokasi, null); }
  return t + (lk ? '' : '<div class="cipt-sk2" aria-hidden="true"><i></i><i></i></div>') + '<div class="cipt-bt"><button type="button" class="s" onclick="ciTutup()">' + esc(tt('Batal')) + '</button></div>';
}
function ciPetaUlang() { if (CI.sibuk) { return; } CI.hasil = null; var cm = el('ciPtPeta'); if (cm) { cm.classList.remove('kunci'); } ciLangkah(1); ciPetaGarisHapus(); var tok = ++CI_PT.token; if (CI_PT.akhir) { try { CI_PT.akhir(); } catch (e) {} } if (CI_PT.map && CI_PT.user) { try { CI_PT.map.removeLayer(CI_PT.user); CI_PT.map.removeLayer(CI_PT.ak); } catch (e) {} CI_PT.user = null; CI_PT.ak = null; } ciPetaSheet(ciSheetCari(null)); ciPetaSub(tt('Mengambil lokasi…')); ciPetaCari(tok); }
function ciPetaGarisHapus() { CI_PT.sig = ''; var m = CI_PT.map; if (m) { ['garis', 'label'].forEach(function (k) { if (CI_PT[k]) { try { m.removeLayer(CI_PT[k]); } catch (e) {} CI_PT[k] = null; } }); } }
function ciPetaGaris(h) {
  var l = h.lokasi, lok = CI.lok; if (!lok || !lok.lokasi_ada || !l.titik) { return; }
  var sig = (h.valid ? 1 : 0) + '|' + l.jarak_m + '|' + l.titik.lintang; if (CI_PT.sig === sig && (CI_PT.garis || CI_PT.sk)) { return; } CI_PT.sig = sig; ciPetaGarisHapus();
  var a = [lok.lintang, lok.bujur], b = [l.titik.lintang, l.titik.bujur], warna = h.valid ? '#22c55e' : '#f97316', teks = (l.jarak_m === null || l.jarak_m === undefined ? Math.round(ciJarakLL(a, b)) : l.jarak_m) + ' m';
  if (CI_PT.sk) { ciSkema(a, l.titik, h.valid, teks); return; }
  var L = CI_PT.L, m = CI_PT.map; if (!L || !m) { return; }
  if (!L || !m) { return; }
  CI_PT.garis = L.polyline([a, b], {color: warna, weight: 3.5, opacity: 0.95, dashArray: '9 8', className: 'cipt-gr', lineCap: 'round'}).addTo(m);
  var t = L.latLng((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  CI_PT.label = L.marker(t, {icon: L.divIcon({className: 'cipt-ik', html: '<div class="cipt-jr' + (h.valid ? '' : ' x') + '">' + esc(teks) + '</div>', iconSize: [56, 18], iconAnchor: [28, 9]}), interactive: false, keyboard: false, zIndexOffset: 800}).addTo(m);
  var geser = function () { if (CI_PT.map !== m || !CI_PT.label) { return; } var p1 = m.latLngToLayerPoint(a), p2 = m.latLngToLayerPoint(b), dx = p1.x - p2.x, dy = p1.y - p2.y, d = Math.sqrt(dx * dx + dy * dy) || 1; var namaBawah = dy <= 0; m.getContainer().querySelectorAll('.cipt-tk').forEach(function (e) { if (Math.abs(Number(e.getAttribute('data-lt')) - b[0]) < 1e-7 && Math.abs(Number(e.getAttribute('data-ln')) - b[1]) < 1e-7) { e.classList.toggle('nm-atas', !namaBawah); } }); var nx = -dy / d, ny = dx / d; if (ny < 0) { nx = -nx; ny = -ny; } var off = 16 + 28 * Math.abs(nx) + 9 * Math.abs(ny), mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2; var nc = L.point(p2.x, p2.y + (namaBawah ? 16 : -16)); var c1 = L.point(mx + nx * off, my + ny * off), c2 = L.point(mx - nx * off, my - ny * off); var lega = function (q) { return Math.hypot(q.x - nc.x, q.y - nc.y) + 0.5 * Math.hypot(q.x - p2.x, q.y - p2.y); }; var md = lega(c1) >= lega(c2) ? c1 : c2; CI_PT.label.setLatLng(m.layerPointToLatLng(md)); };
  geser(); m.on('moveend zoomend', function () { geser(); ciPetaLabelAtur(); });   // label di samping garis (tidak menutupi garis putus-putus)
  setTimeout(function () { if (CI_PT.map === m) { try { m.invalidateSize(); } catch (e) {} ciPetaPusat(true); } }, 120);
}
function ciPetaHasil() {
  var h = CI.hasil, l = h.lokasi, x = CI_STATUS[h.status] || ['p-off', h.status], rad = l.radius_m;
  var t = '<div class="cipt-h"><span class="cipt-bd ' + (h.valid ? 'ok' : 'bad') + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + (h.valid ? '<path d="M5 12.5l4.5 4.5L19 7.5"/>' : '<path d="M12 8v5M12 16.5v.5"/><circle cx="12" cy="12" r="9"/>') + '</svg>' + esc(tt(h.valid ? 'Lokasi valid' : 'Lokasi tidak valid')) + '</span><span class="cipt-w">' + esc(h.waktu) + ' WIB</span></div>';
  if (l.jarak_m !== null && l.jarak_m !== undefined) { t += ciJarakPanel(l, h); }
  t += h.valid ? ''
    : '<p class="galat cipt-p">' + esc(l.alasan || tt('Lokasi tidak dapat divalidasi')) + '.</p><p class="m cipt-p cipt-pk">' + esc(tt('Anda dapat mengkalibrasi ulang (mengambil lokasi sekali lagi), atau melanjutkan: Clock in tetap tercatat tetapi bertanda Lokasi Tidak Valid dan nilai harian berkurang.')) + '</p>';
  t += '<div class="cipt-kt"><div><span>' + esc(tt('Jika disimpan sekarang')) + '</span><b>' + esc(x[1]) + (h.menit_terlambat ? '<span class="cipt-ld"><i> · </i>' + esc(durTeks(h.menit_terlambat)) + '</span>' : '') + '</b></div><div class="n"><span>' + esc(tt('Nilai absensi')) + '</span><b>' + esc(ciNilai(h.nilai)) + '</b></div></div>';
  if (h.ulang && h.nilai_sekarang !== null) { t += '<div class="pita">' + esc(tt('Nilai berlaku sekarang')) + ' ' + esc(ciNilai(h.nilai_sekarang)) + ' → ' + esc(tt('bila disimpan')) + ' ' + esc(ciNilai(h.nilai)) + ' (' + esc(tt('selisih')) + ' ' + esc(ciSel(h.selisih)) + ').</div>'; }
  t += '<p id="ciGalat" class="galat"></p><div class="cipt-bt">';
  if (CI.pratinjau) { t += '<div class="pita">' + esc(tt('Pratinjau uji: tidak ada yang disimpan; nilai hanya contoh (pukul 06:00).')) + '</div>'; }
  if (CI.pratinjau) { t += '<button type="button" onclick="ciPetaUlang()">' + esc(tt('Kalibrasi ulang')) + '</button>'; }
  else if (h.valid) { t += '<button type="button" id="ciSimpanT" onclick="ciSimpan(false)">' + esc(tt(h.ulang ? 'Simpan Clock in ulang' : 'Simpan Clock in')) + '</button>'; }
  else { t += '<button type="button" class="s" onclick="ciPetaUlang()">' + esc(tt('Kalibrasi ulang')) + '</button><button type="button" id="ciSimpanT" onclick="ciSimpan(true)">' + esc(tt('Lanjutkan sebagai Lokasi Tidak Valid')) + '</button>'; }
  t += '<button type="button" class="s" onclick="ciTutup()">' + esc(tt('Batal')) + '</button></div>';
  if (CI.pratinjau && CI_PT.ms) { t += '<p class="m cipt-ms">' + esc(tt('Waktu respons server')) + ': ' + (Math.round(CI_PT.ms / 100) / 10) + ' ' + esc(tt('detik')) + '</p>'; }
  ciPetaSub(tt(h.valid ? 'Lokasi valid' : 'Lokasi tidak valid')); ciLangkah(3);
  ciPetaGaris(h); ciPetaSheet(t); CI.sibuk = false;
  var j = el('ciPtJ'); if (j) { var n = +j.getAttribute('data-n') || 0; if (ciKurang() || n < 2) { j.textContent = n; } else { var t0 = performance.now(); (function s(now) { var k = Math.min(1, (now - t0) / 800); j.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1 && el('ciPtJ') === j) { requestAnimationFrame(s); } })(t0); } }
}
function ciPetaSukses(hs) {
  var x = hs && CI_STATUS[hs.status] ? CI_STATUS[hs.status][1] : 'Clock in tercatat';
  ciLangkah(4); Array.prototype.forEach.call(document.querySelectorAll('#ciPt .cipt-sp li'), function (c) { c.classList.add('sel'); c.classList.remove('on'); });
  var c = el('ciPtCard'); if (c) { c.classList.add('sukses'); }
  ciPetaSub(tt('Tercatat'));
  ciPetaSheet('<div class="cipt-ok"><svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="23"/><path d="M15 27l8 8 14-16"/></svg><b>' + esc(tt('Clock in tercatat')) + '</b><span>' + esc(tt(x)) + (hs ? ' · ' + esc(tt('Nilai absensi')) + ' ' + esc(ciNilai(hs.nilai)) : '') + '</span></div>');   // Index 838
}
function ciSkema(u, tk, valid, teks) {   // cadangan tanpa peta: gambar sendiri titik kerja, radius, posisi pengguna, garis jarak
  var c = el('ciPtPeta'); if (!c) { return; }
  var t = tk || ciTerdekat(u || [0, 0]) || (CI_PT.titik[0]) || null, W = 400, H = 400, cx = 200, cy = 170, s = '';
  if (!t) { c.innerHTML = '<div class="cipt-sk"><div class="cipt-rd big" aria-hidden="true"><i></i><i></i><i></i><b></b></div></div>'; return; }
  var r = t.radius_m || 50, dx = 0, dy = 0, ext = Math.max(r * 1.5, 60);
  if (u) { var k = Math.cos(t.lintang * Math.PI / 180); dx = (u[1] - t.bujur) * 111320 * k; dy = -(u[0] - t.lintang) * 111320; ext = Math.max(ext, Math.hypot(dx, dy) * 1.25); }
  var pm = 130 / ext, ux = cx + dx * pm, uy = cy + dy * pm, rp = r * pm, wr = valid === false ? '#f97316' : '#22c55e';
  s = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="cipt-sv" role="img" aria-label="' + esc(tt('Skema jarak ke titik kerja')) + '"><defs><pattern id="ciGr" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="rgba(255,255,255,.07)"/></pattern></defs><rect width="' + W + '" height="' + H + '" fill="url(#ciGr)"/>' +
    '<circle cx="' + cx + '" cy="' + cy + '" r="' + rp + '" fill="rgba(34,197,94,.14)" stroke="#22c55e" stroke-width="2" stroke-dasharray="6 6" class="cipt-rad"/><circle cx="' + cx + '" cy="' + cy + '" r="9" fill="#22c55e"/><circle cx="' + cx + '" cy="' + cy + '" r="9" fill="none" stroke="#22c55e" class="cipt-pl"/>';
  if (u) {
    if (tk) { s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + ux + '" y2="' + uy + '" stroke="' + wr + '" stroke-width="3.5" stroke-dasharray="9 8" stroke-linecap="round" class="cipt-gr"/><g class="cipt-jr2" transform="translate(' + ((cx + ux) / 2) + ' ' + ((cy + uy) / 2) + ')"><rect x="-34" y="-14" width="68" height="28" rx="14" fill="' + (valid ? '#15803d' : '#c2410c') + '"/><text y="5" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">' + esc(teks || '') + '</text></g>'; }
    s += '<circle cx="' + ux + '" cy="' + uy + '" r="8" fill="#3b82f6" stroke="#fff" stroke-width="3"/><circle cx="' + ux + '" cy="' + uy + '" r="8" fill="none" stroke="#3b82f6" class="cipt-pl"/>';
  }
  c.innerHTML = '<div class="cipt-sk">' + s + '</svg></div>';
}
function ciPetaBuang(senyap) {
  CI_PT.kotak = null; CI_PT.token++; if (CI_PT.akhir) { try { CI_PT.akhir(); } catch (e) {} }
  if (CI_PT.esc) { document.removeEventListener('keydown', CI_PT.esc); CI_PT.esc = null; }
  var o = el('ciPt'), m = CI_PT.map;
  CI_PT.map = null; CI_PT.lapis = null; CI_PT.ph = null; CI_PT.lg = null; CI_PT.user = null; CI_PT.ak = null; CI_PT.garis = null; CI_PT.label = null; CI_PT.sk = false; CI_PT.sig = ''; CI_PT.last = null; if (CI_PT.ro) { try { CI_PT.ro.disconnect(); } catch (e) {} CI_PT.ro = null; }
  var beres = function () { if (m) { try { m.remove(); } catch (e) {} } if (o) { o.remove(); } if (!el('ciPt')) { document.body.classList.remove('cipt-buka'); } };
  if (o && !senyap && !ciKurang() && !o.classList.contains('keluar')) { o.classList.add('keluar'); o.removeAttribute('id'); setTimeout(beres, 300); }   // keluar beranimasi; id dilepas supaya pembukaan berikutnya tidak bentrok
  else { beres(); }
}
function ciTutup() { CI.pratinjau = false; CI.lok = null; CI.ket = ''; CI.setuju = false; CI.hasil = null; CI.sibuk = false; tutupDlg(); ciPetaTahan(); }
// Index 787: Batal/tutup hanya melepas kartu; peta dan lapisan Google ditahan agar buka ulang tidak menghitung pemuatan baru.
function ciPetaTahan() {
  var m = CI_PT.map, c = el('ciPtPeta');
  if (!m || !CI_PT.lapis || !c || CI_PT.sk) { ciPetaBuang(); return; }
  CI_PT.token++; if (CI_PT.akhir) { try { CI_PT.akhir(); } catch (e) {} }
  if (CI_PT.esc) { document.removeEventListener('keydown', CI_PT.esc); CI_PT.esc = null; }
  var o = el('ciPt'); CI_PT.kotak = c;
  if (o) { o.remove(); } document.body.classList.remove('cipt-buka');
}
async function ciMulai(pratinjau) {
  if (CI.sibuk) { return; }
  CI.pratinjau = pratinjau === true;
  CI.sibuk = true; CI.ket = uuid(); CI.setuju = !!(CI.d && CI.d.persetujuan_ada);
  dlg('<h3>Clock in</h3><p class="m">Menyiapkan…</p>');
  if (!CI.setuju) {
    var r = await ambil('ci_cek', CI.pratinjau ? {pratinjau: true} : {});
    if (r.kode_hasil !== 'OK') { ciGalatDlg(pesanHasil(r).teks); return; }
    if (r.data.perlu_persetujuan) {
      dlg('<h3>Persetujuan lokasi</h3><p>' + esc(r.data.redaksi) + '</p><label style="display:flex;gap:8px;align-items:flex-start;margin:10px 0"><input type="checkbox" id="ciSetuju" onchange="el(\'ciLanjut\').disabled=!this.checked"> <span>Saya setuju lokasi saya dicek saat Clock in.</span></label>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap"><button id="ciLanjut" disabled onclick="CI.setuju=true;ciCek()">Setuju dan lanjut</button><button class="s" onclick="ciTutup()">Batal</button></div>');
      return;
    }
  }
  ciCek();
}
function ciGalatDlg(teks) { ciPetaBuang(); CI.sibuk = false; dlg('<h3>Clock in</h3><p class="galat">' + esc(teks) + '</p><button class="s" onclick="ciTutup();ciMuat()">Tutup</button>'); }
function ciCek() { ciPetaBuka(); }
function ciKartuLangsung(hs) {   // Index 728: setelah Simpan, kartu absensi langsung menampilkan status baru (tanpa kerangka); server menyegarkan senyap sesudahnya
  var d = CI.d, h = hs || CI.hasil; if (!d || !h) { CI.d = null; return; }
  var s = Object.assign({}, d.hari_ini || {}), w = String(h.waktu || '').substring(0, 8);
  s.status = h.status || s.status; s.nilai = (h.nilai === undefined ? s.nilai : h.nilai); s.menit_terlambat = h.menit_terlambat || 0; s.lokasi_tidak_valid = (h.valid === false);
  if (w) { s.waktu_hadir = d.tanggal + ' ' + w; }
  d.hari_ini = s; d.bisa_clock_in = (h.valid === false); d.bisa_ulang = (h.valid === false); CI.lokal = true;
  try { ciGambar(); } catch (e) { CI.d = null; }
}
async function ciSimpan(lanjut) {
  if (CI.sibuk) { return; }
  CI.sibuk = true; var b = el('ciSimpanT'); if (b) { b.disabled = true; }
  var data = Object.assign({}, CI.lok, {lanjut: !!lanjut, konfirmasi_ulang: !!(CI.hasil && CI.hasil.ulang), kode_ketukan: CI.ket});
  if (!(CI.d && CI.d.persetujuan_ada)) { data.persetujuan = true; }
  var r = await tulisAman('ci_simpan', data);
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') {
    var hs = r.data && r.data.hasil; ciKartuLangsung(hs); ciPetaSukses(hs);
    setTimeout(function () { ciTutup(); toastKh(hs ? 'Clock in tercatat. Nilai absensi ' + ciNilai(hs.nilai) + (hs.valid ? '.' : ' (Lokasi Tidak Valid).') : 'Clock in tercatat.'); ciMuat(); }, ciKurang() ? 400 : 1700); return;
  }
  CI.sibuk = false; khPesan('ciGalat', pesanHasil(r).teks); if (b) { b.disabled = false; }
}
/* --- Kehadiran tim (Staff, Administrator, Executive) --- */
function ciTimData(x) { x = x || {}; if (rkButuhTim() && RK.tim) { x.pemilik_id = RK.tim; } return x; }
function ciTimKunci() { return (RK.tim || '') + '|' + CI.tgl; }
function ciTimPilihTgl(t) { if (!t) { return; } CI.tgl = t; ciTimMuat(); }
async function ciTimMuat() {
  var w = el('ciWadah'); if (!w) { return; }
  if (rkButuhTim() && !RK.tim) { w.innerHTML = '<div class="kartu"><b>Kehadiran tim</b><p class="m">Pilih tim pada bagian RKH harian di bawah untuk melihat kehadiran.</p></div>'; return; }
  var k = ciTimKunci(), dat = ciTimData({tanggal: CI.tgl}), lama = CI.tim[k], ce = CA[caKunci('kh_tim', dat)];
  if (!lama && ce && !ce.wajib && ce.r && ce.r.kode_hasil === 'OK' && ce.r.data && ce.r.data.tanggal === CI.tgl) { lama = caSalin(ce.r).data; CI.tim[k] = lama; }   // Index 511: dari cache (praIsi/penyimpanan browser): tanpa kerangka
  if (lama) { ciTimGambar(lama); } else { w.innerHTML = skKartu(skKartuKepala('44%') + skAngka(2).replace(/sk-r/g, 'sk-r') + '<div style="height:6px"></div>' + skBaris2(5, '150px')); }
  var segar = !!(ce && Date.now() - (ce.tc || 0) < 10000);   // baru saja dibaca dari server: tidak perlu diulang
  var r = await ambil('kh_tim', dat, segar ? undefined : {langsung: true, senyap: true});   // selalu segarkan senyap saat dibuka (data tim berubah sepanjang pagi)
  if (!el('ciWadah') || k !== ciTimKunci()) { return; }
  if (r.kode_hasil !== 'OK') { if (!lama) { el('ciWadah').innerHTML = '<div class="kartu"><p class="m">' + esc(pesanHasil(r).teks) + '</p></div>'; } return; }
  var baru = JSON.stringify(r.data), tua = lama ? JSON.stringify(lama) : '';
  CI.tim[k] = r.data; if (baru !== tua) { ciTimGambar(r.data); }
}
function ciTimKepala(sub) {
  return '<div class="kh-h lk1"><div class="tile t-mint">' + ikon('kehadiran') + '</div><h3>' + esc(tt('Kehadiran Tim')) + '</h3>' +
    '<button type="button" class="kh-dt" aria-haspopup="dialog" aria-label="' + esc(tt('Pilih tanggal')) + '" onclick="ciTimKal()">' + esc(smTglTeks(CI.tgl)) + '<span aria-hidden="true">▾</span></button></div>' + (sub || '');
}
function ciTimKal() { rkKalBuka(CI.tgl, function (iso) { if (iso !== CI.tgl) { ciTimPilihTgl(iso); } }, []); }
function ciTimGambar(d) {
  var w = el('ciWadah'); if (!w) { return; }
  var h = '<div class="kartu kh-k">' + ciTimKepala();
  if (!d.hari_kerja) { w.innerHTML = h + '<p class="m kh-kos">' + esc(libTeks(d.tanggal, true)) + '</p>' + (khStaff() ? '<div id="rbTH"></div>' : '') + '</div>'; rbIsiTH(); return; }
  if (!d.daftar.length) { w.innerHTML = h + '<p class="m kh-kos">Belum ada anggota tim pada tanggal ini.</p>' + (khStaff() ? '<div id="rbTH"></div>' : '') + '</div>'; rbIsiTH(); return; }
  h += '<div class="kh-l">';
  d.daftar.forEach(function (x) {
    h += '<div class="kh-r"><div class="kh-n"><b>' + esc(x.nama) + '</b><span class="m">' + esc(x.tipe === 'STUDENT' ? 'Student' : 'Employee') + (x.waktu_hadir ? ' · Clock in ' + esc(x.waktu_hadir) : '') +
      (x.jarak_m !== null && x.jarak_m !== undefined ? ' · ' + esc(x.jarak_m) + ' m' : '') + '</span></div><div class="kh-p"><b class="kh-v">' + esc(ciNilai(x.nilai)) + '</b>' + ciPill(x.status, x.menit_terlambat, true) +
      (x.lokasi_tidak_valid ? '<span class="pill p-wait" style="position:static">Lokasi Tidak Valid</span>' : '') + (x.koreksi_menunggu ? '<span class="pill p-wait" style="position:static">' + esc(tt('Koreksi')) + ': ' + esc(tt('Menunggu')) + '</span>' : '') + '</div>' +
      (khAdm() && d.tanggal <= rkIsoHariIni() && x.status !== 'TIDAK_DINILAI' ? '<div class="kh-a"><button type="button" class="s ko-mini" onclick="koDlgAdmin(\'' + esc(x.id) + '\')">' + esc(tt('Koreksi kehadiran')) + '</button></div>' : '') + '</div>';
  });
  w.innerHTML = h + '</div><div id="koWadah">' + koTimHtml() + '</div>' + (khStaff() ? '<div id="rbTH"></div>' : '') + '</div>';
  rbIsiTH(); koMuat();
}
function rbIsiTH() { var th = el('rbTH'); if (th) { var dd = khStaff() && RB.lihat && RB.lihat[rbKunci(RB.tim)]; th.innerHTML = dd ? rkSekTidakHadir(dd) : ''; } }
