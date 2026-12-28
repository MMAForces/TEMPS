/* TEMPS-Web | js/web/masuk.js | CH-177 | 7 Des 2026
   Halaman masuk (kartu kaca di atas slide, sama dengan layar sapaan aplikasi lama): Login dengan Google, email + kata sandi,
   Lupa kata sandi (kode OTP email), Daftar dengan email (kode OTP lalu formulir registrasi yang sama), dan kartu Kata sandi di Profil.
   Aturan server tetap berlaku: Administrator hanya lewat Google; kata sandi minimal 8 karakter berisi huruf dan angka. */
(function () {
  var MS = {lihat: 'masuk', email: '', pesan: '', jenisPesan: '', jeda: 0, tm: null, sibuk: false, heroCek: false};
  var G_SVG = '<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.9 2.4 30.4 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>';
  var MATA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';

  // Terjemahan Inggris (fungsi tt() aplikasi)
  var EN = {'Masuk ke TEMPS': 'Sign in to TEMPS', 'Masuk dengan Google': 'Sign in with Google', 'atau': 'or', 'Email': 'Email', 'Kata sandi': 'Password',
    'Masuk': 'Sign in', 'Lupa kata sandi?': 'Forgot password?', 'Daftar dengan email': 'Sign up with email', 'Kebijakan Privasi': 'Privacy Policy', 'Versi': 'Version',
    'Tampilkan kata sandi': 'Show password', 'Memeriksa…': 'Checking…', 'Menunggu jendela Google…': 'Waiting for the Google window…', 'Batal': 'Cancel',
    'Isi email dan kata sandi.': 'Enter your email and password.', 'Lupa kata sandi': 'Forgot password',
    'Masukkan email terdaftar. Kode verifikasi 6 angka akan dikirim ke email itu. Periksa juga folder spam.': 'Enter your registered email. A 6-digit verification code will be sent to it. Also check your spam folder.',
    'Kirim kode': 'Send code', 'Kirim ulang kode': 'Resend code', 'Kode verifikasi (6 angka)': 'Verification code (6 digits)', 'Kata sandi baru': 'New password',
    'Ulangi kata sandi': 'Repeat password', 'Simpan kata sandi': 'Save password', '‹ Kembali ke Masuk': '‹ Back to sign in', 'Mengirim…': 'Sending…', 'Menyimpan…': 'Saving…',
    'Minimal 8 karakter, berisi huruf dan angka.': 'At least 8 characters, with letters and numbers.', 'Kata sandi tidak sama.': 'Passwords do not match.',
    'Masukkan 6 angka kode dari email.': 'Enter the 6-digit code from the email.', 'Masukkan email yang benar.': 'Enter a valid email.',
    'Kata sandi tersimpan. Silakan masuk.': 'Password saved. Please sign in.',
    'Pendaftaran dengan email dan kata sandi memakai alamat Gmail. Kode verifikasi 6 angka akan dikirim ke email itu. Periksa juga folder spam.': 'Email and password sign-up uses a Gmail address. A 6-digit verification code will be sent to it. Also check your spam folder.',
    'Pendaftaran dengan email dan kata sandi hanya untuk alamat @gmail.com.': 'Email and password sign-up is only for @gmail.com addresses.',
    'Punya akun Google? Lebih mudah: pilih Masuk dengan Google.': 'Have a Google account? Easier: choose Sign in with Google.',
    'Lanjut isi formulir': 'Continue to the form', 'Akun': 'Account', 'Buat kata sandi': 'Create a password', 'Kode berlaku 10 menit.': 'The code is valid for 10 minutes.',
    'Kode verifikasi sudah dikirim ke': 'A verification code was sent to', 'Periksa juga folder spam.': 'Also check your spam folder.', 'Ketik ulang kata sandi': 'Type the password again',
    'Anda sudah keluar dari TEMPS.': 'You have signed out of TEMPS.', 'Sesi Anda berakhir. Silakan masuk lagi.': 'Your session has ended. Please sign in again.',
    'Ganti kata sandi': 'Change password', 'Kata sandi lama': 'Current password', 'Kata sandi diganti.': 'Password changed.',
    'Ganti kata sandi untuk masuk dengan email. Minimal 8 karakter, berisi huruf dan angka.': 'Change the password used to sign in with email. At least 8 characters, with letters and numbers.',
    'Anda masuk dengan Google. Kata sandi tidak wajib. Untuk bisa juga masuk dengan email dan kata sandi, keluar lalu pilih "Lupa kata sandi?" di halaman masuk.': 'You signed in with Google. A password is optional. To also sign in with email and password, sign out and choose "Forgot password?" on the sign-in page.',
    'Sesi di perangkat ini berakhir otomatis setelah 30 hari tidak dipakai.': 'The session on this device ends automatically after 30 days without use.',
    'Memeriksa akun Google…': 'Checking Google account…', 'Masalah masuk?': 'Trouble signing in?',
    'Keluar, lalu masuk lagi dengan akun yang benar. Bila tetap gagal, hubungi Administrator.': 'Sign out, then sign in again with the correct account. If it still fails, contact the Administrator.'};
  try { Object.keys(EN).forEach(function (k) { if (!KAMUS[k]) { KAMUS[k] = EN[k]; } }); } catch (e) {}
  function T(s) { return typeof tt === 'function' ? tt(s) : s; }
  function E(s) { return typeof esc === 'function' ? esc(s) : String(s); }
  function $(id) { return document.getElementById(id); }
  function emailSah(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s || '')); }
  function kebijakan(s) { s = String(s || ''); return s.length >= 8 && /[A-Za-z]/.test(s) && /[0-9]/.test(s); }

  function pesanHtml() { return '<div class="ms-pesan' + (MS.jenisPesan ? ' ' + MS.jenisPesan : '') + '" id="msPesan" role="status" aria-live="polite">' + E(MS.pesan ? T(MS.pesan) : '') + '</div>'; }
  function setPesan(t, jenis) { MS.pesan = t || ''; MS.jenisPesan = jenis || ''; var p = $('msPesan'); if (p) { p.textContent = MS.pesan ? T(MS.pesan) : ''; p.className = 'ms-pesan' + (MS.jenisPesan ? ' ' + MS.jenisPesan : ''); } }
  function kaki() { return '<p class="sp-foot"><a href="/privacy-policy" target="_blank" rel="noopener">' + E(T('Kebijakan Privasi')) + '</a> · ' + E(T('Versi')) + ' ' + (typeof VERSI_ANTARMUKA !== 'undefined' ? VERSI_ANTARMUKA : '') + '</p>'; }
  function isian(id, label, tipe, ac, nilai, ekstra) {
    var mata = tipe === 'password' ? '<button type="button" class="ms-mata" data-mata="' + id + '" aria-label="' + E(T('Tampilkan kata sandi')) + '" title="' + E(T('Tampilkan kata sandi')) + '">' + MATA + '</button>' : '';
    return '<label for="' + id + '">' + E(T(label)) + '</label><div class="ms-in' + (mata ? ' ada-mata' : '') + '"><input id="' + id + '" type="' + tipe + '" autocomplete="' + ac + '" value="' + E(nilai || '') + '"' + (ekstra || '') + '>' + mata + '</div>';
  }

  function gambar() {
    var k = $('statusIsi'); if (!k) { return; }
    var h = '<div class="sp-pane ms" data-ms="' + MS.lihat + '">';
    if (MS.lihat === 'masuk') {
      h += '<p class="sp-tgl">Team Management &amp; Performance System</p><h3 class="sp-judul">' + E(T('Masuk ke TEMPS')) + '</h3>' +
        '<div class="ms-blok"><button type="button" class="ms-google" id="msGoogle"' + (WEB.googleSiap() ? '' : ' disabled') + '>' + G_SVG + '<span>' + E(T('Masuk dengan Google')) + '</span></button></div>' +
        '<div class="ms-atau"><span>' + E(T('atau')) + '</span></div>' +
        '<form class="ms-form" id="msForm" novalidate>' + isian('msEmail', 'Email', 'email', 'username', MS.email, ' inputmode="email" autocapitalize="none" spellcheck="false"') +
        isian('msSandi', 'Kata sandi', 'password', 'current-password', '') +
        '<button type="submit" id="msMasuk">' + E(T('Masuk')) + '</button></form>' + pesanHtml() +
        '<p class="ms-link"><a href="#" data-ke="lupa">' + E(T('Lupa kata sandi?')) + '</a><span aria-hidden="true"> · </span><a href="#" data-ke="daftar">' + E(T('Daftar dengan email')) + '</a></p>';
    } else if (MS.lihat === 'lupa') {
      var lanjut = MS.lupaTahap === 2;
      h += '<p class="sp-tgl">TEMPS</p><h3 class="sp-judul">' + E(T('Lupa kata sandi')) + '</h3><p class="ms-ket">' + E(T('Masukkan email terdaftar. Kode verifikasi 6 angka akan dikirim ke email itu. Periksa juga folder spam.')) + '</p>' +
        '<form class="ms-form" id="msForm" novalidate>' + isian('msEmail', 'Email', 'email', 'username', MS.email, ' inputmode="email" autocapitalize="none" spellcheck="false"' + (lanjut ? ' readonly' : '')) +
        (lanjut ? isian('msKode', 'Kode verifikasi (6 angka)', 'text', 'one-time-code', '', ' inputmode="numeric" maxlength="6" pattern="[0-9]*"') +
          isian('msSandi', 'Kata sandi baru', 'password', 'new-password', '') + '<p class="m ms-bantu">' + E(T('Minimal 8 karakter, berisi huruf dan angka.')) + '</p>' +
          isian('msSandi2', 'Ulangi kata sandi', 'password', 'new-password', '') +
          '<button type="submit" id="msKirim">' + E(T('Simpan kata sandi')) + '</button><button type="button" class="s" id="msUlang">' + E(T('Kirim ulang kode')) + '</button>'
          : '<button type="submit" id="msKirim">' + E(T('Kirim kode')) + '</button>') + '</form>' + pesanHtml() +
        '<p class="ms-link"><a href="#" data-ke="masuk">' + E(T('‹ Kembali ke Masuk')) + '</a></p>';
    } else if (MS.lihat === 'daftar') {
      h += '<p class="sp-tgl">TEMPS</p><h3 class="sp-judul">' + E(T('Daftar dengan email')) + '</h3><p class="ms-ket">' + E(T('Pendaftaran dengan email dan kata sandi memakai alamat Gmail. Kode verifikasi 6 angka akan dikirim ke email itu. Periksa juga folder spam.')) + '</p>' +
        '<form class="ms-form" id="msForm" novalidate>' + isian('msEmail', 'Email', 'email', 'email', MS.email, ' inputmode="email" autocapitalize="none" spellcheck="false" placeholder="nama@gmail.com"') +
        '<button type="submit" id="msKirim">' + E(T('Kirim kode')) + '</button></form>' + pesanHtml() +
        '<p class="m ms-bantu">' + E(T('Punya akun Google? Lebih mudah: pilih Masuk dengan Google.')) + '</p>' +
        '<p class="ms-link"><a href="#" data-ke="masuk">' + E(T('‹ Kembali ke Masuk')) + '</a></p>';
    }
    h += kaki() + '</div>';
    k.style.height = ''; k.innerHTML = h;
    pasang();
  }

  function pindah(ke) { MS.lihat = ke; MS.lupaTahap = 1; setPesanDiam(); gambar(); fokusPertama(); }
  function setPesanDiam() { MS.pesan = ''; MS.jenisPesan = ''; }
  function fokusPertama() { var i = document.querySelector('#statusIsi .ms input:not([readonly])'); if (i && window.matchMedia('(min-width:900px)').matches) { try { i.focus(); } catch (e) {} } }
  function sibuk(b, teks) { if (!b) { return function () {}; } var lama = b.innerHTML; b.disabled = true; b.classList.add('sibuk'); if (teks) { b.textContent = T(teks); } return function () { b.disabled = false; b.classList.remove('sibuk'); b.innerHTML = lama; }; }

  function pasang() {
    var k = $('statusIsi');
    Array.prototype.forEach.call(k.querySelectorAll('[data-ke]'), function (a) { a.addEventListener('click', function (ev) { ev.preventDefault(); MS.email = (($('msEmail') || {}).value || MS.email || '').trim(); pindah(a.getAttribute('data-ke')); }); });
    Array.prototype.forEach.call(k.querySelectorAll('[data-mata]'), function (b) { b.addEventListener('click', function () { var i = $(b.getAttribute('data-mata')); if (i) { i.type = i.type === 'password' ? 'text' : 'password'; b.classList.toggle('on', i.type === 'text'); } }); });
    var g = $('msGoogle'); if (g) { g.addEventListener('click', klikGoogle); }
    var f = $('msForm'); if (f) { f.addEventListener('submit', function (ev) { ev.preventDefault(); kirim(); }); }
    var u = $('msUlang'); if (u) { u.addEventListener('click', function () { kirimKodeLupa(true); }); jedaTombol(u); }
  }

  async function klikGoogle() {
    var b = $('msGoogle'); if (MS.sibuk || !b) { return; }
    MS.sibuk = true; var pulih = sibuk(b, 'Menunggu jendela Google…');
    setPesan('');
    var batal = document.createElement('a'); batal.href = '#'; batal.className = 'ms-batal'; batal.textContent = T('Batal');
    batal.addEventListener('click', function (ev) { ev.preventDefault(); if (WEB.batalGoogle) { WEB.batalGoogle(); } });
    b.parentNode.appendChild(batal);
    var h = await WEB.loginGoogle();
    MS.sibuk = false; pulih(); if (batal.parentNode) { batal.parentNode.removeChild(batal); }
    if (h.ok) { WEB.setelahMasuk(); return; }
    if (!h.batal || h.pesan) { setPesan(h.pesan || '', h.batal ? '' : 'salah'); }
  }

  async function kirim() {
    if (MS.sibuk) { return; }
    var email = (($('msEmail') || {}).value || '').trim().toLowerCase(); MS.email = email;
    if (MS.lihat === 'masuk') {
      var sandi = ($('msSandi') || {}).value || '';
      if (!email || !sandi) { setPesan('Isi email dan kata sandi.', 'salah'); return; }
      if (!emailSah(email)) { setPesan('Masukkan email yang benar.', 'salah'); return; }
      MS.sibuk = true; var pulih = sibuk($('msMasuk'), 'Memeriksa…'); setPesan('');
      var h = await WEB.loginSandi(email, sandi);
      MS.sibuk = false; pulih();
      if (h.ok) { WEB.setelahMasuk(); } else { setPesan(h.pesan, 'salah'); var s = $('msSandi'); if (s) { s.value = ''; s.focus(); } }
      return;
    }
    if (MS.lihat === 'lupa') {
      if (MS.lupaTahap !== 2) { kirimKodeLupa(false); return; }
      var kode = (($('msKode') || {}).value || '').replace(/\s/g, ''), b1 = ($('msSandi') || {}).value || '', b2 = ($('msSandi2') || {}).value || '';
      if (!/^\d{6}$/.test(kode)) { setPesan('Masukkan 6 angka kode dari email.', 'salah'); return; }
      if (!kebijakan(b1)) { setPesan('Minimal 8 karakter, berisi huruf dan angka.', 'salah'); return; }
      if (b1 !== b2) { setPesan('Kata sandi tidak sama.', 'salah'); return; }
      MS.sibuk = true; var pl = sibuk($('msKirim'), 'Menyimpan…'); setPesan('');
      var j = await WEB.api('sandi_lupa_atur', {email: email, kode: kode, sandi_baru: b1});
      MS.sibuk = false; pl();
      if (j.kode_hasil === 'OK') { MS.lihat = 'masuk'; MS.lupaTahap = 1; MS.pesan = 'Kata sandi tersimpan. Silakan masuk.'; MS.jenisPesan = 'ok'; gambar(); var s2 = $('msSandi'); if (s2) { s2.focus(); } }
      else { setPesan((j.data && j.data.alasan) || 'Belum berhasil. Coba lagi.', 'salah'); }
      return;
    }
    if (MS.lihat === 'daftar') {
      if (!emailSah(email)) { setPesan('Masukkan email yang benar.', 'salah'); return; }
      if (!/@gmail\.com$/.test(email)) { setPesan('Pendaftaran dengan email dan kata sandi hanya untuk alamat @gmail.com.', 'salah'); return; }
      MS.sibuk = true; var pd = sibuk($('msKirim'), 'Mengirim…'); setPesan('');
      var r = await WEB.api('sandi_daftar_kode', {email: email});
      MS.sibuk = false; pd();
      if (r.kode_hasil !== 'OK') { setPesan((r.data && r.data.alasan) || 'Belum berhasil. Coba lagi.', 'salah'); return; }
      MS.jedaSampai = Date.now() + ((r.data && r.data.jeda_detik) || 60) * 1000;
      WEB.mulaiDaftarSandi(email);
    }
  }

  async function kirimKodeLupa(ulang) {
    var email = (($('msEmail') || {}).value || MS.email || '').trim().toLowerCase(); MS.email = email;
    if (!emailSah(email)) { setPesan('Masukkan email yang benar.', 'salah'); return; }
    var b = ulang ? $('msUlang') : $('msKirim');
    MS.sibuk = true; var pl = sibuk(b, 'Mengirim…');
    var j = await WEB.api('sandi_lupa_kirim', {email: email});
    MS.sibuk = false; pl();
    if (j.kode_hasil !== 'OK') { setPesan((j.data && j.data.alasan) || 'Belum berhasil. Coba lagi.', 'salah'); return; }
    MS.jedaSampai = Date.now() + ((j.data && j.data.jeda_detik) || 60) * 1000;
    if (!ulang) { MS.lupaTahap = 2; MS.pesan = (j.data && j.data.pesan) || ''; MS.jenisPesan = 'ok'; gambar(); var kk = $('msKode'); if (kk) { kk.focus(); } }
    else { setPesan((j.data && j.data.pesan) || '', 'ok'); jedaTombol($('msUlang')); }
  }
  function jedaTombol(b) {
    if (!b) { return; }
    var t = T('Kirim ulang kode');
    (function langkah() {
      if (!b.isConnected) { return; }
      var s = Math.ceil(((MS.jedaSampai || 0) - Date.now()) / 1000);
      if (s > 0) { b.disabled = true; b.textContent = t + ' (' + s + ')'; setTimeout(langkah, 1000); } else { b.disabled = false; b.textContent = t; }
    })();
  }

  // ---------- Dipanggil aplikasi ----------
  WEB.diHalamanMasuk = function () { var k = $('statusIsi'); return !!(k && k.querySelector('.ms') && !$('vStatus').hidden); };
  WEB.tampilMasuk = function (pesan) {
    try { if (typeof mlHenti === 'function') { mlHenti(); } } catch (e) {}
    lihat('vStatus');
    var sb = $('statusBantu'); if (sb) { sb.hidden = true; }
    MS.lihat = 'masuk'; MS.lupaTahap = 1; MS.pesan = pesan || WEB.alasanKeluar || ''; MS.jenisPesan = MS.pesan ? 'info' : ''; WEB.alasanKeluar = '';
    gambar(); fokusPertama();
    if (WEB.ruteSet) { WEB.ruteSet('/login'); }
    if (!MS.heroCek) { MS.heroCek = true; try { heroDariCache(); } catch (e) {} }
  };
  WEB.bahasaBerubah = function () { if (WEB.diHalamanMasuk()) { MS.email = (($('msEmail') || {}).value || MS.email || '').trim(); gambar(); } };
  WEB.setelahMasuk = function () {
    /* Web 1272: masuk kedua kali di halaman yang sama (sesudah Keluar atau sesi berakhir) memuat ulang halaman, supaya tidak ada sisa data akun sebelumnya di memori
       dan semua menu mulai dari keadaan utuh (dulu kartu Pekerjaan Tim dan tab Sertifikat gagal tampil sesudah keluar lalu masuk lagi). */
    if (WEB.pernahMasuk && WEB.adaSesi()) {
      var tuju = ''; try { tuju = sessionStorage.getItem('temps_ke') || ''; sessionStorage.removeItem('temps_ke'); } catch (e) {}
      lihat('vMuat'); location.replace(tuju && tuju.charAt(0) === '/' && tuju.charAt(1) !== '/' ? tuju : '/'); return;
    }
    WEB.pernahMasuk = true;
    WEB.alasanKeluar = ''; SAYA = null; TOKEN = null; MODE = '';
    try { REG.sandi = null; } catch (e) {}
    try { identitasHapus(); } catch (e) {}
    try { cpHapusSemua(); } catch (e) {}
    var ke = ''; try { ke = sessionStorage.getItem('temps_ke') || ''; sessionStorage.removeItem('temps_ke'); } catch (e) {}
    if (ke && WEB.ruteAwalDari) { WEB.ruteAwalDari(ke); }
    lihat('vMuat'); mulai();
  };
  WEB.setelahKeluar = function () {
    WEB.hapusSesi();
    try { identitasHapus(); } catch (e) {}
    try { REG.sandi = null; } catch (e) {}
    if (WEB.ruteKeluar) { WEB.ruteKeluar(); }
    WEB.tampilMasuk('Anda sudah keluar dari TEMPS.');
  };

  // ---------- Daftar dengan email + kata sandi (formulir registrasi aplikasi) ----------
  WEB.mulaiDaftarSandi = function (email) {
    REG.sandi = {email: email};
    SAYA = {email: email, status: 'TIDAK_TERDAFTAR', nama: '', roles: [], mode_boleh: []};
    tampilDaftar();
  };
  WEB.daftarAkunHtml = function (v) {
    v = v || {};
    function baris(f, label, tipe, ac, ph, ekstra) {
      var g = REG.galat && REG.galat[f];
      return '<label>' + E(T(label)) + ' <span>*</span></label><input data-f="' + f + '" type="' + tipe + '" autocomplete="' + ac + '" maxlength="' + (f === 'kode' ? 6 : 100) + '" placeholder="' + E(T(ph)) + '" value="' + E(v[f] || '') + '"' + (ekstra || '') + '>' + (g ? '<div class="galat">' + E(g) + '</div>' : '');
    }
    return '<h4>' + E(T('Akun')) + '</h4><p class="m">' + E(T('Kode verifikasi sudah dikirim ke')) + ' <b>' + E(REG.sandi.email) + '</b>. ' + E(T('Kode berlaku 10 menit.')) + ' ' + E(T('Periksa juga folder spam.')) +
      ' <a href="#" id="dfKodeUlang" onclick="WEB.daftarKodeUlang(this);return false">' + E(T('Kirim ulang kode')) + '</a></p>' +
      baris('kode', 'Kode verifikasi (6 angka)', 'text', 'one-time-code', '123456', ' inputmode="numeric" pattern="[0-9]*"') +
      baris('sandi', 'Buat kata sandi', 'password', 'new-password', 'Minimal 8 karakter, berisi huruf dan angka.') +
      baris('sandi2', 'Ulangi kata sandi', 'password', 'new-password', 'Ketik ulang kata sandi');
  };
  WEB.daftarKodeUlang = async function (a) {
    if (!REG.sandi || a.getAttribute('aria-disabled') === 'true') { return; }
    var s = Math.ceil(((MS.jedaSampai || 0) - Date.now()) / 1000);
    if (s > 0) { a.textContent = T('Kirim ulang kode') + ' (' + s + ')'; return; }
    a.setAttribute('aria-disabled', 'true'); a.textContent = T('Mengirim…');
    var r = await WEB.api('sandi_daftar_kode', {email: REG.sandi.email});
    MS.jedaSampai = Date.now() + ((r.data && r.data.jeda_detik) || 60) * 1000;
    a.removeAttribute('aria-disabled'); a.textContent = (r.data && (r.data.pesan || r.data.alasan)) || T('Kirim ulang kode');
  };
  WEB.daftarSandiKirim = async function (d) {
    var g = {};
    if (!/^\d{6}$/.test(String(d.kode || '').replace(/\s/g, ''))) { g.kode = T('Masukkan 6 angka kode dari email.'); }
    if (!kebijakan(d.sandi)) { g.sandi = T('Minimal 8 karakter, berisi huruf dan angka.'); }
    else if (String(d.sandi) !== String(d.sandi2 || '')) { g.sandi2 = T('Kata sandi tidak sama.'); }
    if (Object.keys(g).length) { return {kode_hasil: 'DITOLAK', data: {alasan: 'Periksa isian yang bertanda', galat: g}}; }
    var x = Object.assign({}, d); delete x.sandi2; x.email = REG.sandi.email; x.kode = String(d.kode).replace(/\s/g, '');
    var r = await WEB.api('sandi_daftar_kirim', x, null, {ulang: true});
    if (r.kode_hasil === 'DITOLAK' && r.data && !r.data.galat && /kode/i.test(r.data.alasan || '')) { r.data.galat = {kode: r.data.alasan}; }
    if (r.kode_hasil !== 'OK') { return r; }
    var email = REG.sandi.email, m = await WEB.loginSandi(email, d.sandi);
    REG.sandi = null;
    if (m.ok) { WEB.setelahMasuk(); }
    else { MS.email = email; WEB.tampilMasuk((r.data && r.data.pesan) || 'Registrasi terkirim. Masuk dengan email dan kata sandi Anda untuk melihat status persetujuan.'); }
    return {kode_hasil: 'WEB_SELESAI'};
  };

  // ---------- Kartu Kata sandi di Profil ----------
  WEB.profilSandi = function (p) { Promise.resolve(p).then(function () { setTimeout(kartuSandi, 0); }, function () {}); };
  function kartuSandi() {
    if (typeof HAL === 'undefined' || HAL !== 'profil' || !SAYA || SAYA.status !== 'ACTIVE' || (SAYA.roles || []).indexOf('ADMINISTRATOR') >= 0) { return; }
    var isi = $('isi'); if (!isi || isi.dataset.akar !== '1' || $('webSandiKartu') || !isi.children.length) { return; }
    var h = '<div class="kartu" id="webSandiKartu"><h3>' + E(T('Kata sandi')) + '</h3>';
    if (WEB.jalur() === 'sandi') {
      h += '<p class="m">' + E(T('Ganti kata sandi untuk masuk dengan email. Minimal 8 karakter, berisi huruf dan angka.')) + '</p><form id="wsForm" class="ms-form" novalidate>' +
        isian('wsLama', 'Kata sandi lama', 'password', 'current-password', '') + isian('wsBaru', 'Kata sandi baru', 'password', 'new-password', '') + isian('wsBaru2', 'Ulangi kata sandi', 'password', 'new-password', '') +
        '<div class="galat" id="wsGalat" role="alert"></div><div class="ms-pesan ok" id="wsOk" role="status"></div><button type="submit" id="wsSimpan">' + E(T('Ganti kata sandi')) + '</button></form>';
    } else {
      h += '<p class="m">' + E(T('Anda masuk dengan Google. Kata sandi tidak wajib. Untuk bisa juga masuk dengan email dan kata sandi, keluar lalu pilih "Lupa kata sandi?" di halaman masuk.')) + '</p>';
    }
    h += '<p class="m">' + E(T('Sesi di perangkat ini berakhir otomatis setelah 30 hari tidak dipakai.')) + '</p></div>';
    isi.insertAdjacentHTML('beforeend', h);
    try { if (typeof tataKolom === 'function') { tataKolom(isi); } } catch (e) {}
    var kartu = $('webSandiKartu');
    Array.prototype.forEach.call(kartu.querySelectorAll('[data-mata]'), function (b) { b.addEventListener('click', function () { var i = $(b.getAttribute('data-mata')); if (i) { i.type = i.type === 'password' ? 'text' : 'password'; b.classList.toggle('on', i.type === 'text'); } }); });
    var f = $('wsForm'); if (!f) { return; }
    f.addEventListener('submit', async function (ev) {
      ev.preventDefault();
      var lama = $('wsLama').value, b1 = $('wsBaru').value, b2 = $('wsBaru2').value, gl = $('wsGalat'), ok = $('wsOk');
      gl.textContent = ''; ok.textContent = '';
      if (!lama || !kebijakan(b1)) { gl.textContent = T('Minimal 8 karakter, berisi huruf dan angka.'); return; }
      if (b1 !== b2) { gl.textContent = T('Kata sandi tidak sama.'); return; }
      var pl = sibuk($('wsSimpan'), 'Menyimpan…'), t = null;
      try { t = await WEB.tokenSesi(false); } catch (e) {}
      var j = t ? await WEB.api('sandi_ubah', {sandi_lama: lama, sandi_baru: b1}, t) : {kode_hasil: 'TOKEN_KADALUWARSA', data: {}};
      pl();
      if (j.kode_hasil === 'OK') { if (j.data && j.data.token) { WEB.simpanSesi(j.data.token, j.data.exp, 'sandi'); } f.reset(); ok.textContent = T('Kata sandi diganti.'); }
      else { gl.textContent = (j.data && j.data.alasan) || ('Belum berhasil (' + j.kode_hasil + ').'); }
    });
  }
})();
