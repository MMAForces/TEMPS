// Panggilan ke server Proyek A. POST berisi teks biasa (tanpa header khusus) supaya tidak memicu preflight CORS.
(function () {
  var C = window.TEMPS_CONFIG;
  var token = null;
  function tunda(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  async function panggil(aksi, data, opsi) {
    opsi = opsi || {};
    var t0 = performance.now(), j, galat;
    for (var coba = 0; coba < 3; coba++) {
      var ac = new AbortController(), tm = setTimeout(function () { ac.abort(); }, opsi.batasMs || 40000);
      try {
        var r = await fetch(C.URL_A, {method: 'POST', redirect: 'follow', signal: ac.signal,
          body: JSON.stringify({aksi: aksi, token: opsi.publik ? undefined : token, versi_antarmuka: C.VERSI_ANTARMUKA, data: data || {}})});
        j = await r.json(); clearTimeout(tm); galat = null; break;
      } catch (e) { clearTimeout(tm); galat = e; await tunda(1200 * (coba + 1)); }
    }
    if (galat) { throw galat; }
    j.ms_klien = Math.round(performance.now() - t0);
    return j;
  }
  window.TEMPS_API = {
    panggil: panggil,
    pasangToken: function (t) { token = t || null; },
    adaToken: function () { return !!token; }
  };
})();
