/* TEMPS-Web | js/web/sesi.js | CH-177 | 7 Des 2026
   Sesi TEMPS di halaman web (keputusan pemilik 7 Des 2026: sesi berakhir setelah 30 hari tidak dipakai, OD-175-1).
   - Login Google: token Google (1 jam) ditukar ke server (aksi sesi_google) dengan token sesi TEMPS (TG1).
   - Login kata sandi: server langsung memberi token sesi TEMPS (TS1).
   Token sesi berumur 60 menit, disimpan di localStorage (kunci temps_sesi), dan diperbarui otomatis lewat aksi publik sesi_perbarui
   selama belum 30 hari tidak dipakai. Keluar menghapus token dan identitas tersimpan di perangkat ini. */
var WEB = window.WEB || {};
window.WEB = WEB;
(function () {
  var KUNCI = 'temps_sesi', SISA_PERBARUI = 300, DIAM_MS = 30 * 86400000;
  function cfg() { return window.TEMPS_CONFIG || {}; }
  function tunda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }

  // Panggilan langsung ke server A (tanpa cache/penanda sibuk aplikasi). Tidak melempar galat: gangguan jaringan = GALAT_JARINGAN.
  WEB.api = async function (aksi, data, token, opsi) {
    opsi = opsi || {};
    var ulang = opsi.ulang !== undefined ? opsi.ulang : /(_opsi|sesi_perbarui)$/.test(aksi);
    for (var coba = 0; ; coba++) {
      var ac = window.AbortController ? new AbortController() : null, tm = ac ? setTimeout(function () { ac.abort(); }, 40000) : 0;
      try {
        var r = await fetch(cfg().URL_A, {method: 'POST', redirect: 'follow', signal: ac ? ac.signal : undefined,
          body: JSON.stringify({aksi: aksi, token: token || undefined, versi_antarmuka: (typeof VERSI_ANTARMUKA !== 'undefined' ? VERSI_ANTARMUKA : cfg().VERSI_WEB),
            bahasa: (typeof BAHASA !== 'undefined' ? BAHASA : 'id'), data: data || {}})});
        var j = await r.json(); clearTimeout(tm); return j;
      } catch (e) {
        clearTimeout(tm);
        if (!ulang || coba >= 1) { return {kode_hasil: 'GALAT_JARINGAN', data: {alasan: 'Sambungan internet bermasalah atau server lambat. Coba lagi.'}}; }
        await tunda(1200);
      }
    }
  };

  function baca() { try { var s = JSON.parse(localStorage.getItem(KUNCI) || 'null'); return s && s.t ? s : null; } catch (e) { return null; } }
  WEB.adaSesi = function () { var s = baca(); return !!s && (Number(s.x) * 1000 + DIAM_MS > Date.now()); };
  WEB.jalur = function () { var s = baca(); return s ? s.j : ''; };
  WEB.simpanSesi = function (token, exp, jalur) {
    try { localStorage.setItem(KUNCI, JSON.stringify({t: token, x: Number(exp) || 0, j: jalur || (String(token).indexOf('TS1.') === 0 ? 'sandi' : 'google')})); } catch (e) {}
  };
  WEB.hapusSesi = function () { try { localStorage.removeItem(KUNCI); } catch (e) {} };
  WEB.alasanKeluar = '';

  // Token untuk panggilan bertoken. null = belum/tidak lagi masuk. Melempar galat hanya bila jaringan putus dan token sudah habis.
  var jalan = null;
  WEB.tokenSesi = function (paksa) {
    var s = baca(); if (!s) { return Promise.resolve(null); }
    var sisa = Number(s.x) - Date.now() / 1000;
    if (sisa > (paksa ? 3300 : SISA_PERBARUI)) { return Promise.resolve(s.t); }   // token yang baru terbit (< 5 menit) tidak perlu diperbarui walau diminta
    if (jalan) { return jalan; }
    jalan = (async function () {
      try {
        var j = await WEB.api('sesi_perbarui', {}, s.t);
        if (j.kode_hasil === 'OK' && j.data && j.data.token) { WEB.simpanSesi(j.data.token, j.data.exp, s.j); return j.data.token; }
        if (j.kode_hasil === 'TOKEN_KADALUWARSA' || j.kode_hasil === 'TIDAK_BERHAK') {
          var b = baca(); if (b && b.t !== s.t) { return b.t; }   // tab lain sudah memperbarui
          WEB.alasanKeluar = (j.data && j.data.alasan && !/^TOKEN_/.test(j.data.alasan)) ? j.data.alasan : 'Sesi Anda berakhir. Silakan masuk lagi.';
          WEB.hapusSesi(); return null;
        }
        if (j.kode_hasil === 'GALAT_JARINGAN') { if (sisa > 0) { return s.t; } throw new Error('Sambungan internet bermasalah. Periksa sambungan, lalu coba lagi.'); }
        // server belum mengenal sesi_perbarui (belum diperbarui): token lama dipakai selama masih berlaku
        if (sisa > 0) { return s.t; }
        WEB.alasanKeluar = 'Sesi Anda berakhir. Silakan masuk lagi.'; WEB.hapusSesi(); return null;
      } finally { jalan = null; }
    })();
    return jalan;
  };

  // ---------- Login Google (popup; bila diblokir, pengalihan halaman) ----------
  function acak() { var a = new Uint8Array(16); crypto.getRandomValues(a); return Array.prototype.map.call(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  function muatan(t) { try { return JSON.parse(decodeURIComponent(escape(atob(String(t).split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))))); } catch (e) { return {}; } }
  function urlGoogle(state, nonce) {
    var p = {client_id: cfg().GOOGLE_CLIENT_ID, redirect_uri: location.origin + '/login', response_type: 'id_token', scope: 'openid email profile',
      nonce: nonce, state: state, prompt: 'select_account'};
    return 'https://accounts.google.com/o/oauth2/v2/auth?' + Object.keys(p).map(function (k) { return k + '=' + encodeURIComponent(p[k]); }).join('&');
  }
  WEB.googleSiap = function () { return !!cfg().GOOGLE_CLIENT_ID; };
  // Mengembalikan janji {ok, pesan, batal}. Bila popup diblokir, halaman berpindah ke Google (janji tidak selesai).
  WEB.loginGoogle = function () {
    return new Promise(function (selesai) {
      if (!WEB.googleSiap()) { selesai({ok: false, pesan: 'Login Google belum diatur (ID klien kosong).'}); return; }
      var sid = acak(), nonce = acak(), state = 'p.' + sid, w = null;
      try {
        var lb = 500, tg = 640, x = Math.max(0, (window.screenX || 0) + ((window.outerWidth || lb) - lb) / 2), y = Math.max(0, (window.screenY || 0) + ((window.outerHeight || tg) - tg) / 2);
        w = window.open(urlGoogle(state, nonce), 'temps_google', 'width=' + lb + ',height=' + tg + ',left=' + Math.round(x) + ',top=' + Math.round(y));
      } catch (e) { w = null; }
      if (!w || w.closed) {
        try { sessionStorage.setItem('temps_state', 'r.' + sid); sessionStorage.setItem('temps_nonce', nonce); sessionStorage.setItem('temps_ke', WEB.ruteKembali ? WEB.ruteKembali() : '/'); } catch (e) {}
        location.href = urlGoogle('r.' + sid, nonce); return;
      }
      var bc = null, beres = false;
      function akhiri() { beres = true; try { if (bc) { bc.close(); } } catch (e) {} window.removeEventListener('storage', lewatStorage); WEB.batalGoogle = null; }
      function terima(b) {
        if (beres || !b || b.state !== state) { return; }
        akhiri();
        if (b.error) { selesai({ok: false, batal: b.error === 'access_denied', pesan: b.error === 'access_denied' ? 'Login Google dibatalkan.' : 'Login Google gagal (' + b.error + ').'}); return; }
        if (!b.id_token || muatan(b.id_token).nonce !== nonce) { selesai({ok: false, pesan: 'Balasan Google tidak cocok. Coba lagi.'}); return; }
        WEB.tukarGoogle(b.id_token).then(selesai);
      }
      function lewatStorage(ev) { if (ev.key === 'temps_masuk_balasan' && ev.newValue) { try { terima(JSON.parse(ev.newValue).b); } catch (e) {} } }
      try { bc = new BroadcastChannel('temps_masuk'); bc.onmessage = function (ev) { terima(ev.data); }; } catch (e) {}
      window.addEventListener('storage', lewatStorage);
      WEB.batalGoogle = function () { if (!beres) { akhiri(); selesai({ok: false, batal: true}); } };
    });
  };
  // Balasan cara pengalihan (dibaca js/web/balasan.js)
  WEB.balasanPengalihan = function (b) {
    var st = '', nc = '';
    try { st = sessionStorage.getItem('temps_state') || ''; nc = sessionStorage.getItem('temps_nonce') || ''; sessionStorage.removeItem('temps_state'); sessionStorage.removeItem('temps_nonce'); } catch (e) {}
    if (b.error) { return Promise.resolve({ok: false, batal: b.error === 'access_denied', pesan: b.error === 'access_denied' ? 'Login Google dibatalkan.' : 'Login Google gagal (' + b.error + ').'}); }
    if (!st || b.state !== st || !b.id_token || muatan(b.id_token).nonce !== nc) { return Promise.resolve({ok: false, pesan: 'Sesi login Google tidak ditemukan atau tidak cocok. Coba lagi.'}); }
    return WEB.tukarGoogle(b.id_token);
  };
  WEB.tukarGoogle = async function (idToken) {
    var j = await WEB.api('sesi_google', {}, idToken, {ulang: true}), a = (j.data && j.data.alasan) || '';
    if (j.kode_hasil === 'OK' && j.data && j.data.token) { WEB.simpanSesi(j.data.token, j.data.exp, 'google'); return {ok: true}; }
    if (j.kode_hasil === 'DITOLAK' && /aksi tidak dikenal/.test(a)) {   // server belum diperbarui (CH-177): pakai token Google langsung, berlaku 1 jam
      WEB.simpanSesi(idToken, muatan(idToken).exp, 'google-1jam'); return {ok: true};
    }
    if (j.kode_hasil === 'PEMELIHARAAN') { return {ok: false, pesan: 'Sistem sedang dalam pemeliharaan. Coba lagi nanti.'}; }
    if (j.kode_hasil === 'GALAT_JARINGAN') { return {ok: false, pesan: a}; }
    return {ok: false, pesan: 'Akun Google ini belum dapat dipakai masuk' + (a ? ' (' + a + ')' : '') + '.'};
  };

  // ---------- Login kata sandi ----------
  WEB.loginSandi = async function (email, sandi) {
    var j = await WEB.api('sandi_masuk', {email: email, sandi: sandi});
    if (j.kode_hasil === 'OK' && j.data && j.data.token) { WEB.simpanSesi(j.data.token, j.data.exp, 'sandi'); return {ok: true}; }
    return {ok: false, pesan: (j.data && j.data.alasan) || 'Tidak bisa masuk. Coba lagi.'};
  };

  // Keluar di tab lain: tab ini ikut kembali ke halaman masuk. Masuk di tab lain saat tab ini di halaman masuk: ikut masuk.
  window.addEventListener('storage', function (ev) {
    if (ev.key !== KUNCI) { return; }
    if (!ev.newValue && typeof SAYA !== 'undefined' && SAYA) { location.reload(); return; }
    if (ev.newValue && !ev.oldValue && WEB.diHalamanMasuk && WEB.diHalamanMasuk()) { WEB.setelahMasuk(); }
  });
})();
