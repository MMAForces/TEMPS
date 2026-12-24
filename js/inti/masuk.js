(function () {
  var C = window.TEMPS_CONFIG, API = window.TEMPS_API;
  var $ = function (id) { return document.getElementById(id); };

  // ---- Balasan Google (alur redirect): token ada di fragmen alamat (#id_token=...) ----
  var REDIR = location.origin + '/login';
  var balasan = null;
  (function () {
    var h = location.hash ? location.hash.slice(1) : '';
    if (!h || (h.indexOf('id_token=') < 0 && h.indexOf('error=') < 0)) { return; }
    var q = new URLSearchParams(h);
    balasan = {id_token: q.get('id_token'), error: q.get('error'), state: q.get('state') || ''};
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  })();
  // Jendela popup: kirim token ke halaman utama (lewat BroadcastChannel, tahan pemutusan opener oleh Google), lalu tutup
  if (balasan && balasan.state.indexOf('p.') === 0) {
    try { var bc = new BroadcastChannel('temps_masuk'); bc.postMessage(balasan); bc.close(); } catch (e) {}
    try { localStorage.setItem('temps_masuk_balasan', JSON.stringify({b: balasan, t: Date.now()})); } catch (e) {}
    window.close();
    document.body.textContent = 'Login selesai. Silakan tutup jendela ini.';
    return;
  }

  // Tema terang/gelap (disimpan bila browser mengizinkan)
  var tema = 'terang';
  try { tema = localStorage.getItem('temps_tema') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'gelap' : 'terang'); } catch (e) {}
  function pasangTema(t) { document.documentElement.setAttribute('data-tema', t); try { localStorage.setItem('temps_tema', t); } catch (e) {} tema = t; }
  pasangTema(tema);
  $('btnTema').addEventListener('click', function () { pasangTema(tema === 'gelap' ? 'terang' : 'gelap'); });

  function pesan(teks, jenis) { var p = $('pesan'); p.textContent = teks || ''; p.className = 'pesan' + (jenis ? ' ' + jenis : ''); }
  function isiDaftar(el, pasangan) {
    el.textContent = '';
    pasangan.forEach(function (p) {
      var dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = p[0]; dd.textContent = p[1]; el.appendChild(dt); el.appendChild(dd);
    });
  }

  // Pemeriksaan sambungan tanpa login
  API.panggil('ping', {}, {publik: true}).then(function (j) {
    isiDaftar($('daftarPing'), [['Status', j.kode_hasil === 'OK' ? 'tersambung' : String(j.kode_hasil)], ['Server', (j.data && j.data.nama) || '-'], ['Waktu respons', j.ms_klien + ' ms (server ' + (j.ms_server || '?') + ' ms)']]);
  }).catch(function (e) {
    isiDaftar($('daftarPing'), [['Status', 'GAGAL: ' + (e && e.message ? e.message : e)]]);
  });

  // Layar status untuk pendaftar (PENDING dan REJECTED), meniru teks di aplikasi lama
  function tampilStatus(kartu, d, ada) {
    var isi = $('isiStatus');
    if (d.status === 'PENDING') {
      isi.innerHTML = '<h3>Menunggu persetujuan</h3><p class="m">Pendaftaran Anda sudah kami terima dan sedang ditinjau Administrator.</p>' +
        (ada && ada.diajukan_pada ? '<p class="m">Dikirim: ' + ada.diajukan_pada + '</p>' : '') +
        '<p class="m">Data tidak dapat diubah selama menunggu. Kabar keputusan dikirim lewat email; periksa juga folder spam.</p>';
    } else {
      isi.innerHTML = '<h3>Pendaftaran ditolak</h3><p class="m">Pendaftaran Anda ditolak. Hubungi Administrator bila perlu.</p>' +
        (ada && ada.alasan_tolak ? '<p class="m">Alasan penolakan: ' + ada.alasan_tolak + '</p>' : '') +
        '<button id="btnDaftarUlang" type="button">Daftar ulang</button>';
      var bu = $('btnDaftarUlang');
      if (bu) { bu.addEventListener('click', function () { TEMPS_DAFTAR.ulang(Object.assign({}, (ada && ada.data_lama) || {}, {alasan_tolak: ada && ada.alasan_tolak}), { selesai: function () { tampilStatus(kartu, {status: 'PENDING'}, {diajukan_pada: new Date().toISOString().slice(0, 10)}); }, keluar: keluarDariDaftar }); }); }
    }
    $('kartuMasuk').hidden = true; $('kartuHasil').hidden = true; $('kartuDaftar').hidden = true; kartu.hidden = false;
  }
  function keluarDariDaftar() { API.pasangToken(null); $('kartuDaftar').hidden = true; $('kartuMasuk').hidden = false; pesan(''); }

  async function tampilkanSaya() {
    var j = await API.panggil('siapa_saya', {ringan: true});
    if (j.kode_hasil !== 'OK') { throw new Error(j.kode_hasil + (j.data && j.data.alasan ? ': ' + j.data.alasan : '')); }
    var d = j.data || {};
    window.TEMPS_SAYA_EMAIL = d.email || '';
    if (d.status === 'TIDAK_TERDAFTAR') {
      $('kartuMasuk').hidden = true; $('kartuHasil').hidden = true; $('kartuStatus').hidden = true;
      TEMPS_DAFTAR.buka({ selesai: function () { tampilStatus($('kartuStatus'), {status: 'PENDING'}, {diajukan_pada: new Date().toISOString().slice(0, 10)}); }, keluar: keluarDariDaftar });
      return;
    }
    if (d.status === 'PENDING' || d.status === 'REJECTED') {
      var rs = await API.panggil('registrasi_status', {});
      var ada = rs.kode_hasil === 'OK' && rs.data && rs.data.ada ? rs.data : null;
      tampilStatus($('kartuStatus'), d, ada);
      return;
    }
    isiDaftar($('daftarHasil'), [
      ['Nama', d.nama || '-'], ['Email', d.email || '-'], ['Status akun', d.status || '-'],
      ['Peran', (d.roles || []).join(', ') || '-'], ['Mode', (d.mode_boleh || []).join(', ') || '-'],
      ['Waktu respons', j.ms_klien + ' ms (server ' + (j.ms_server || '?') + ' ms)']
    ]);
    $('kartuMasuk').hidden = true; $('kartuHasil').hidden = false;
  }

  $('formSandi').addEventListener('submit', async function (ev) {
    ev.preventDefault();
    var b = $('btnMasuk'); b.disabled = true; pesan('Memeriksa… (bisa 2-4 detik)');
    try {
      var j = await API.panggil('sandi_masuk', {email: $('isiEmail').value.trim(), sandi: $('isiSandi').value}, {publik: true});
      if (j.kode_hasil !== 'OK') { pesan((j.data && j.data.alasan) || 'Tidak bisa masuk.', 'salah'); return; }
      API.pasangToken(j.data.token); $('isiSandi').value = ''; pesan('');
      await tampilkanSaya();
    } catch (e) { pesan('Gangguan: ' + (e && e.message ? e.message : e), 'salah'); }
    finally { b.disabled = false; }
  });

  $('btnKeluarStatus').addEventListener('click', function () {
    API.pasangToken(null); $('kartuStatus').hidden = true; $('kartuMasuk').hidden = false; pesan('');
  });
  $('btnKeluar').addEventListener('click', function () {
    API.pasangToken(null); $('kartuHasil').hidden = true; $('kartuMasuk').hidden = false; pesan('');
  });

  // ---- Masuk Google: popup dulu; bila popup diblokir, otomatis pindah halaman (redirect) ----
  function acak() { var a = new Uint8Array(16); crypto.getRandomValues(a); return Array.prototype.map.call(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  function nonceDariToken(t) { try { return JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).nonce; } catch (e) { return null; } }
  function urlGoogle(state, nonce) {
    return 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
      client_id: C.GOOGLE_CLIENT_ID, redirect_uri: REDIR, response_type: 'id_token',
      scope: 'openid email profile', nonce: nonce, state: state, prompt: 'select_account'
    }).toString();
  }
  async function selesaiGoogle(b, nonceHarap, stateHarap) {
    if (b.error) { pesan('Login Google dibatalkan atau ditolak (' + b.error + ').', 'salah'); return; }
    if (!b.id_token || b.state !== stateHarap || nonceDariToken(b.id_token) !== nonceHarap) { pesan('Balasan Google tidak cocok. Coba lagi.', 'salah'); return; }
    pesan('Memeriksa akun Google…');
    try { API.pasangToken(b.id_token); await tampilkanSaya(); pesan(''); }
    catch (e) { API.pasangToken(null); pesan('Gangguan: ' + (e && e.message ? e.message : e), 'salah'); }
  }

  // Kembali dari redirect: cocokkan state dan nonce yang disimpan sebelum pindah halaman
  if (balasan) {
    var sS = null, sN = null;
    try { sS = sessionStorage.getItem('temps_state'); sN = sessionStorage.getItem('temps_nonce'); sessionStorage.removeItem('temps_state'); sessionStorage.removeItem('temps_nonce'); } catch (e) {}
    if (sS && sN) { selesaiGoogle(balasan, sN, sS); } else { pesan('Sesi login Google tidak ditemukan. Coba lagi.', 'salah'); }
  }

  $('tombolGoogle').addEventListener('click', function () {
    if (!C.GOOGLE_CLIENT_ID) { $('catatGoogle').hidden = false; return; }
    var nonce = acak(), sid = acak();
    var stateP = 'p.' + sid, stateR = 'r.' + sid;
    // window.open harus dipanggil langsung dari klik (tanpa await) agar tidak dianggap popup liar
    var w = null;
    try { w = window.open(urlGoogle(stateP, nonce), 'temps_google', 'width=500,height=650,left=' + Math.max(0, (screen.width - 500) / 2) + ',top=' + Math.max(0, (screen.height - 650) / 2)); } catch (e) {}
    if (!w || w.closed) {
      // Popup diblokir (mis. AdGuard): pindah halaman ke Google, kembali ke sini membawa token
      try { sessionStorage.setItem('temps_state', stateR); sessionStorage.setItem('temps_nonce', nonce); } catch (e) {}
      location.href = urlGoogle(stateR, nonce);
      return;
    }
    pesan('Selesaikan login di jendela Google…');
    var selesai = false, bc = null;
    function terima(b) {
      if (selesai || !b || b.state !== stateP) { return; }
      selesai = true; if (bc) { try { bc.close(); } catch (e) {} } window.removeEventListener('storage', lewatStorage);
      selesaiGoogle(b, nonce, stateP);
    }
    function lewatStorage(ev) { if (ev.key === 'temps_masuk_balasan' && ev.newValue) { try { terima(JSON.parse(ev.newValue).b); } catch (e) {} } }
    try { bc = new BroadcastChannel('temps_masuk'); bc.onmessage = function (ev) { terima(ev.data); }; } catch (e) {}
    window.addEventListener('storage', lewatStorage);
  });
})();
