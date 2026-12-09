/* TEMPS-Web | js/web/verifikasi.js | Web 879 (CH-197, Modul 24) | 9 Des 2026
   Halaman publik verifikasi. Dibuka dari QR (/verify?kode=...) dan LANGSUNG memeriksa: tidak ada kolom kode dan tombol periksa.
   Memanggil aksi publik sertifikat_verifikasi. Semua teks dari server disisipkan sebagai teks (bukan HTML); gambar hanya data URL dari server.
   Pratinjau sertifikat + raport digambar di peramban dari SALINAN BEKU dokumen (jsPDF + pdf.js), bisa diperbesar dan diunduh sebagai PDF. */
(function () {
  var T = {
    id: {judul: 'Verifikasi Dokumen', cek: 'Memeriksa dokumen…', asli: 'Dokumen ASLI dan sah', asliK: 'Data di bawah cocok dengan catatan resmi penerbit.', cabut: 'Dokumen ini dicabut dan tidak berlaku', cabutK: 'Dokumen dengan kode ini sudah ditarik oleh penerbitnya.',
      tidaksah: 'Keaslian tidak dapat dipastikan', tidaksahK: 'Catatan dokumen ini tidak cocok dengan tanda keasliannya. Jangan dijadikan acuan; hubungi penerbit.', tidakada: 'Kode tidak ditemukan', tidakadaK: 'Tidak ada dokumen dengan kode ini. Pindai ulang QR atau periksa dokumen yang Anda pegang.',
      gagal: 'Tidak dapat menghubungi server', gagalK: 'Periksa koneksi lalu muat ulang halaman ini.', jenis: 'Jenis', st: 'Sertifikat Student', bl: 'Sertifikat Bulanan', pk: 'Surat Paklaring', nomor: 'Nomor', nama: 'Nama', masa: 'Masa', terbit: 'Tanggal terbit', skor: 'Skor akhir', penerbit: 'Penerbit', ttd: 'Penanda tangan',
      dokumen: 'Dokumen', sert: 'Sertifikat', raport: 'Raport', besar: 'Ketuk gambar untuk memperbesar.', unduh: 'Unduh PDF', membuat: 'Menyiapkan pratinjau…', tanpaPv: 'Pratinjau tidak tersedia untuk dokumen ini. Data di atas tetap dari catatan resmi.', gagalPv: 'Pratinjau tidak dapat dibuat. Anda masih bisa mengunduh PDF.',
      cat: 'Halaman ini menampilkan isi dokumen untuk membuktikan keasliannya. Tidak ada daftar atau pencarian nama.', tema: 'Tema', bln: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'], dari: 'dari', bulanN: 'bulan penilaian'},
    en: {judul: 'Document Verification', cek: 'Checking document…', asli: 'Document is GENUINE and valid', asliK: 'The data below matches the issuer\'s official record.', cabut: 'This document has been revoked and is not valid', cabutK: 'The issuer has withdrawn the document with this code.',
      tidaksah: 'Authenticity cannot be confirmed', tidaksahK: 'This document\'s record does not match its authenticity mark. Do not rely on it; contact the issuer.', tidakada: 'Code not found', tidakadaK: 'No document has this code. Scan the QR again or check the document you hold.',
      gagal: 'Cannot reach the server', gagalK: 'Check your connection and reload this page.', jenis: 'Type', st: 'Student Certificate', bl: 'Monthly Certificate', pk: 'Employment Letter', nomor: 'Number', nama: 'Name', masa: 'Period', terbit: 'Issue date', skor: 'Final score', penerbit: 'Issuer', ttd: 'Signer',
      dokumen: 'Document', sert: 'Certificate', raport: 'Report card', besar: 'Tap an image to enlarge.', unduh: 'Download PDF', membuat: 'Preparing preview…', tanpaPv: 'No preview is available for this document. The data above still comes from the official record.', gagalPv: 'The preview could not be created. You can still download the PDF.',
      cat: 'This page shows the document\'s content to prove its authenticity. There is no list or name search.', tema: 'Theme', bln: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], dari: 'from', bulanN: 'assessment month(s)'}
  };
  var L = 'id', DATA = null, STATUS = '', PV = null, KODE = new URLSearchParams(location.search).get('kode') || '';
  try { var b0 = localStorage.getItem('temps_bahasa'); L = (b0 === 'en' || b0 === 'EN') ? 'en' : 'id'; } catch (e) { }
  function t(k) { return T[L][k]; }
  function tgl(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || '')); return m ? Number(m[3]) + ' ' + t('bln')[Number(m[2]) - 1] + ' ' + m[1] : String(iso || ''); }
  function masa(x) { if (/^\d{4}-\d{2}$/.test(String(x || ''))) { return tgl(x + '-01').replace(/^\d+\s/, ''); } var a = String(x || '').split('..'); return a.length === 2 ? tgl(a[0]) + ' – ' + tgl(a[1]) : String(x || ''); }
  function node(tag, kelas, teks) { var n = document.createElement(tag); if (kelas) { n.className = kelas; } if (teks !== undefined) { n.textContent = teks; } return n; }
  function kartu() { var k = node('div', 'kartu'); k.style.margin = '12px 0 0'; return k; }
  function baris(dl, a, v) { if (v === '' || v === null || v === undefined) { return; } dl.appendChild(node('dt', '', a)); dl.appendChild(node('dd', '', String(v))); }
  function gambarAman(u) { return /^data:image\/(png|jpeg);base64,[A-Za-z0-9+\/=]+$/.test(String(u || '')) ? u : ''; }

  function tombol() {
    var g = document.documentElement.getAttribute('data-tema') === 'gelap';
    document.getElementById('vfTema').textContent = g ? '☀' : '☾'; document.getElementById('vfTema').setAttribute('aria-label', t('tema'));
    document.getElementById('vfBhs').textContent = L === 'id' ? 'EN' : 'ID';
    document.getElementById('vfCat').textContent = t('cat'); document.title = t('judul') + ' - TEMPS'; document.documentElement.lang = L;
  }
  document.getElementById('vfTema').onclick = function () {
    var g = document.documentElement.getAttribute('data-tema') === 'gelap', n = g ? 'terang' : 'gelap';
    document.documentElement.setAttribute('data-tema', n); try { localStorage.setItem('temps_tema', n); } catch (e) { } tombol();
  };
  document.getElementById('vfBhs').onclick = function () { L = L === 'id' ? 'en' : 'id'; try { localStorage.setItem('temps_bahasa', L); } catch (e) { } tombol(); gambar(); };

  function kartuStatus(kelas, judul, ket) {
    var k = kartu(); k.className = 'kartu vf-' + kelas; var s = node('div', 'vf-st'); s.appendChild(node('div', 'vf-ik', kelas === 'ok' ? '✓' : (kelas === 'warn' ? '!' : '✕')));
    var d = node('div'); d.appendChild(node('h2', '', judul)); d.appendChild(node('p', 'm', ket)); s.appendChild(d); k.appendChild(s); return k;
  }
  function gambar() {
    var r = document.getElementById('vfIsi'); r.textContent = '';
    if (STATUS === 'CEK') { var k0 = kartu(); k0.appendChild(node('p', 'm', t('cek'))); r.appendChild(k0); return; }
    if (STATUS === 'GAGAL') { r.appendChild(kartuStatus('bad', t('gagal'), t('gagalK'))); return; }
    if (STATUS === 'TIDAK_ADA') { r.appendChild(kartuStatus('bad', t('tidakada'), t('tidakadaK'))); return; }
    if (STATUS === 'DICABUT') { r.appendChild(kartuStatus('bad', t('cabut'), t('cabutK'))); return; }
    if (STATUS === 'TIDAK_SAH') { r.appendChild(kartuStatus('warn', t('tidaksah'), t('tidaksahK'))); return; }
    var d = DATA, pe = d.penerbit || {}, pn = (d.penanda && d.penanda[0]) || {}, st = d.jenis === 'STUDENT' || d.jenis === 'BULANAN', logo = gambarAman(pe.logo);
    var st0 = kartu(); st0.className = 'kartu vf-ok vf-lekat vf-baris';   // satu kartu satu baris: kop penerbit di kiri, status di ujung kanan; menempel di atas saat digulir
    var kop = node('div', 'vf-kop');
    if (d.salinan && (logo || pe.nama_perusahaan)) {   // kop dari salinan beku dokumen
      if (logo) { var im = node('img'); im.alt = ''; im.src = logo; kop.appendChild(im); }
      var tk = node('div'); tk.appendChild(node('b', '', pe.departemen || '')); tk.appendChild(node('span', '', pe.nama_perusahaan || '')); kop.appendChild(tk);
    }
    st0.appendChild(kop);
    var sk = node('div', 'vf-st vf-kn'); sk.appendChild(node('div', 'vf-ik', '✓'));
    var sd = node('div'); sd.appendChild(node('h2', '', t('asli'))); sd.appendChild(node('p', 'm', t('asliK'))); sk.appendChild(sd); st0.appendChild(sk);
    r.appendChild(st0);
    var g = node('div', 'vf-g'); g.style.marginTop = '12px'; var kd = kartu(); kd.style.margin = '0'; var dl = node('dl', 'vf-dl');
    baris(dl, t('jenis'), t(d.jenis === 'BULANAN' ? 'bl' : (st ? 'st' : 'pk'))); baris(dl, t('nomor'), d.nomor); baris(dl, t('nama'), d.nama); baris(dl, t('masa'), masa(d.masa_peran)); baris(dl, t('terbit'), tgl(d.tanggal_terbit));
    if (st && d.skor_akhir !== null && d.skor_akhir !== undefined) { baris(dl, t('skor'), d.skor_akhir + ' / 100' + (d.jumlah_bulan ? ' (' + t('dari') + ' ' + d.jumlah_bulan + ' ' + t('bulanN') + ')' : '')); }
    baris(dl, t('penerbit'), [pe.departemen, pe.nama_perusahaan].filter(Boolean).join(' – ')); baris(dl, t('ttd'), [pn.nama, pn.jabatan].filter(Boolean).join(', '));
    kd.appendChild(dl); g.appendChild(kd); r.appendChild(g);
    var kv = kartu(); kv.appendChild(node('b', '', t('dokumen')));
    if (!d.salinan) { kv.appendChild(node('p', 'm', t('tanpaPv'))); r.appendChild(kv); return; }
    if (PV === null) { kv.appendChild(node('p', 'm', t('membuat'))); } else if (PV === false) { kv.appendChild(node('p', 'm', t('gagalPv'))); } else {
      kv.appendChild(node('p', 'm', t('besar'))); var gr = node('div', 'vf-pv');
      PV.forEach(function (u, n) { var f = node('figure'); f.appendChild(node('figcaption', '', n === 0 ? t('sert') : t('raport'))); var im2 = node('img'); im2.alt = ''; im2.src = u; im2.onclick = function () { var b = document.getElementById('vfBesar'); b.firstChild.src = u; b.classList.add('on'); }; f.appendChild(im2); gr.appendChild(f); });
      kv.appendChild(gr);
    }
    var bt = node('div', 'vf-b'), bu = node('button', '', t('unduh')); bu.type = 'button'; bu.onclick = unduh; bt.appendChild(bu); kv.appendChild(bt); r.appendChild(kv);
  }
  function opsiPdf() {
    var d = DATA, pn = d.penanda || [];
    return {jenis: d.jenis, isi: d.isi, nomor: d.nomor, kode: KODE, tanggal_terbit: d.tanggal_terbit, kota: (pn[0] || {}).kota || '', group: '', penanda: pn.map(function (x) { return {nama: x.nama, jabatan: x.jabatan, kota: x.kota, ttd_data: gambarAman(x.ttd)}; }), penerbit: {nama_perusahaan: d.penerbit.nama_perusahaan, departemen: d.penerbit.departemen, logo: gambarAman(d.penerbit.logo)}};
  }
  async function unduh() {
    try { var doc = await window.sertPdf(opsiPdf()); doc.save(window.sertNamaBerkas(DATA.jenis, DATA.nama)); } catch (e) { PV = false; gambar(); }
  }
  async function buatPratinjau() {
    try { var doc = await window.sertPdf(opsiPdf()); PV = await window.sertRaster(doc, 1100); } catch (e) { PV = false; }
    gambar();
  }
  async function periksa() {
    STATUS = 'CEK'; gambar(); var r;
    if (!KODE) { STATUS = 'TIDAK_ADA'; gambar(); return; }
    try { r = await window.TEMPS_API.panggil('sertifikat_verifikasi', {kode: KODE}, {publik: true}); } catch (e) { STATUS = 'GAGAL'; gambar(); return; }
    if (!r || r.kode_hasil !== 'OK' || !r.data) { STATUS = 'TIDAK_ADA'; gambar(); return; }
    if (r.data.status === 'DICABUT') { STATUS = 'DICABUT'; gambar(); return; }   // publik hanya tahu: dicabut (tanpa tanggal, alasan, atau pengganti)
    if (r.data.status === 'TIDAK_SAH') { STATUS = 'TIDAK_SAH'; gambar(); return; }
    DATA = r.data; STATUS = 'TERBIT'; PV = DATA.salinan ? null : false; gambar();
    if (DATA.salinan) { buatPratinjau(); }
  }
  tombol(); periksa();
})();
