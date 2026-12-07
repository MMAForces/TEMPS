(function () {
  var C = window.TEMPS_CONFIG, API = window.TEMPS_API;
  var $ = function (id) { return document.getElementById(id); };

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

  async function tampilkanSaya() {
    var j = await API.panggil('siapa_saya', {ringan: true});
    if (j.kode_hasil !== 'OK') { throw new Error(j.kode_hasil + (j.data && j.data.alasan ? ': ' + j.data.alasan : '')); }
    var d = j.data || {};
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

  $('btnKeluar').addEventListener('click', function () {
    API.pasangToken(null); $('kartuHasil').hidden = true; $('kartuMasuk').hidden = false; pesan('');
    if (window.google && google.accounts && google.accounts.id) { google.accounts.id.disableAutoSelect(); }
  });

  // Masuk Google (Google Identity Services)
  window.TEMPS_GIS_SIAP = function () {
    if (!C.GOOGLE_CLIENT_ID) { $('catatGoogle').hidden = false; return; }
    google.accounts.id.initialize({client_id: C.GOOGLE_CLIENT_ID, callback: async function (resp) {
      pesan('Memeriksa akun Google…');
      try { API.pasangToken(resp.credential); await tampilkanSaya(); pesan(''); }
      catch (e) { API.pasangToken(null); pesan('Gangguan: ' + (e && e.message ? e.message : e), 'salah'); }
    }});
    google.accounts.id.renderButton($('tombolGoogle'), {theme: 'outline', size: 'large', text: 'signin_with', width: 280});
  };
})();
