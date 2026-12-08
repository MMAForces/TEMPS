/* TEMPS-Web | js/web/verifikasi.js | Web 872 (CH-196, Modul 24) | 9 Des 2026
   Halaman publik verifikasi dokumen. Memanggil aksi publik sertifikat_verifikasi (tanpa token). Semua teks dari server disisipkan sebagai teks biasa (bukan HTML). */
(function () {
  var f = document.getElementById('f'), k = document.getElementById('kode'), b = document.getElementById('b'), h = document.getElementById('hasil');
  function baris(dl, n, v) { if (v === '' || v === null || v === undefined) { return; } var a = document.createElement('dt'), c = document.createElement('dd'); a.textContent = n; c.textContent = v; dl.appendChild(a); dl.appendChild(c); }
  function tampil(judul, kelas, data) {
    h.textContent = ''; var kt = document.createElement('div'); kt.className = 'k'; var s = document.createElement('div'); s.className = 'st ' + kelas; s.textContent = judul; kt.appendChild(s);
    if (data) {
      var dl = document.createElement('dl'), st = data.jenis === 'STUDENT';
      baris(dl, 'Jenis', st ? 'Sertifikat Student' : 'Surat Keterangan Kerja (Paklaring)'); baris(dl, 'Nomor', data.nomor); baris(dl, 'Nama', data.nama); baris(dl, 'Masa', String(data.masa_peran || '').replace('..', ' s.d. '));
      baris(dl, 'Tanggal terbit', data.tanggal_terbit);
      if (st && data.skor_akhir !== null && data.skor_akhir !== undefined) { baris(dl, 'Skor akhir', data.skor_akhir + (data.jumlah_bulan ? ' (rata-rata ' + data.jumlah_bulan + ' bulan)' : '')); }
      if (data.status !== 'TERBIT') { baris(dl, 'Dicabut pada', data.dicabut_pada); }
      kt.appendChild(dl);
    }
    h.appendChild(kt);
  }
  async function periksa(kode) {
    b.disabled = true; h.textContent = ''; var r;
    try { r = await window.TEMPS_API.panggil('sertifikat_verifikasi', {kode: kode}, {publik: true}); } catch (e) { tampil('Tidak dapat menghubungi server. Coba lagi.', 'bad'); b.disabled = false; return; }
    b.disabled = false;
    if (r && r.kode_hasil === 'OK' && r.data) { r.data.status === 'TERBIT' ? tampil('Dokumen ASLI dan masih berlaku', 'ok', r.data) : tampil('Dokumen ini DICABUT', 'bad', r.data); return; }
    tampil('Kode tidak ditemukan. Periksa kembali penulisannya.', 'bad');
  }
  f.addEventListener('submit', function (e) { e.preventDefault(); var v = k.value.trim(); if (v) { periksa(v); } });
  var q = new URLSearchParams(location.search).get('kode'); if (q) { k.value = q.toUpperCase(); periksa(q); }
})();
