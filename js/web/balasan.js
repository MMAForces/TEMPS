/* TEMPS-Web | js/web/balasan.js | CH-177 | 7 Des 2026
   Dimuat paling awal (di <head>). Menangkap balasan login Google pada alamat /login#id_token=...:
   - jendela popup (state berawalan "p."): balasan dikirim ke halaman asal lalu jendela ditutup, tanpa memuat aplikasi;
   - cara pengalihan (state "r."): balasan disimpan di window.TEMPS_BALASAN untuk diproses js/web/mulai.js.
   Token tidak pernah tertinggal di alamat atau riwayat peramban. */
(function () {
  var h = location.hash || '';
  if (h.indexOf('id_token=') < 0 && h.indexOf('error=') < 0) { return; }
  var q = {};
  h.slice(1).split('&').forEach(function (p) { var i = p.indexOf('='); if (i > 0) { try { q[decodeURIComponent(p.slice(0, i))] = decodeURIComponent(p.slice(i + 1).replace(/\+/g, ' ')); } catch (e) {} } });
  try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  var b = {id_token: q.id_token || '', state: q.state || '', error: q.error || ''};
  if (b.state.indexOf('p.') === 0) {
    try { var bc = new BroadcastChannel('temps_masuk'); bc.postMessage(b); bc.close(); } catch (e) {}
    try { localStorage.setItem('temps_masuk_balasan', JSON.stringify({b: b, t: Date.now()})); localStorage.removeItem('temps_masuk_balasan'); } catch (e) {}
    window.TEMPS_POPUP = true;
    try { window.close(); } catch (e) {}
    try { window.stop(); } catch (e) {}
    document.write('<!doctype html><meta charset="utf-8"><title>TEMPS</title><p style="font:15px system-ui,sans-serif;padding:24px">Login selesai. Jendela ini boleh ditutup.</p>');
    return;
  }
  window.TEMPS_BALASAN = b;
})();
