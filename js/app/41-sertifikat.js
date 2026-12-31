/* TEMPS-Web | js/app/41-sertifikat.js | Web 875 (CH-196, Modul 24) | 9 Des 2026 | STATUS: DRAF, tampilan menyusul (CH-197: logo dan tanda tangan dari 42-aset-dokumen.js, kota tersimpan di penanda_tangan_json)
   Sertifikat Student dan Surat Paklaring: tab "Sertifikat" di menu Performance, HANYA untuk Staff pengampu (hak dijaga server: aksi sertifikat_daftar dan sertifikat_terbitkan).
   Pilihan B (TD24 Revisi): PDF dan QR digambar di peramban (jsPDF + qrcode-generator, dimuat dari cdnjs saat dibutuhkan). Server hanya menyimpan catatan resmi, nomor, kode verifikasi dan hash.
   Aturan preload: sertifikat_daftar ada di CA_MENU dan dipra-muat (tingkat 5, khusus Staff); layar dari cache seketika lalu disinkron senyap; kerangka hanya bila belum ada cache; dialog membaca isian langsung dari layar.
   Yang BELUM ada (tercatat di catatan rilis): gambar tanda tangan dan logo (kolom kosong dicetak sebagai garis), badge/Recognition/Improvement Raport (menunggu T3.7), isi_json beku di server. */
var SRT = {d: null, sibuk: '', pend: null, b: null, bp: '', sub: 'BULANAN'};   // b = daftar sertifikat bulanan (sertifikat_bulanan_daftar), bp = bulan dipilih
Object.assign(KAMUS, {'Koneksi lambat': 'Slow connection', 'Penerbitan mungkin sudah tercatat. Cek daftar: bila sudah berstatus Terbit, tekan Unduh PDF. Jangan menerbitkan ulang sebelum memeriksa.': 'The issue may already be recorded. Check the list: if it shows Issued, press Download PDF. Do not issue again before checking.', 'Sertifikat': 'Certificates', 'Pratinjau': 'Preview', 'Pratinjau PDF': 'Preview PDF', 'Terbitkan': 'Issue', 'Unduh PDF': 'Download PDF', 'Sudah terbit': 'Already issued',
  'Belum lengkap': 'Incomplete', 'Siap diterbitkan': 'Ready to issue', 'Dicabut': 'Revoked', 'Terbit': 'Issued', 'Tidak ada anggota yang bisa diterbitkan dokumennya.': 'No members to issue documents for.',
  'Surat Paklaring': 'Employment Certificate', 'Sertifikat Student': 'Student Certificate', 'Nama tercetak': 'Printed name', 'Institusi': 'Institution', 'Jabatan': 'Position',
  'Mulai': 'Start', 'Selesai': 'End', 'Tanggal terbit': 'Issue date', 'Kota': 'City', 'Unit / Group': 'Unit / Group', 'Nama penanda tangan': 'Signer name', 'Jabatan penanda tangan': 'Signer position',
  'Nomor dikunci saat terbit dan tidak bisa diubah. Lanjutkan menerbitkan?': 'The number is locked once issued and cannot be changed. Continue?', 'Ya, terbitkan': 'Yes, issue', 'Kembali': 'Back',
  'Tidak dapat menerbitkan': 'Cannot issue', 'Tidak dapat membuat PDF': 'Cannot create PDF', 'Membuat PDF…': 'Creating PDF…', 'Menerbitkan…': 'Issuing…', 'Buka di tab baru': 'Open in new tab',
  'Lengkapi nama, tanggal mulai, selesai, dan tanggal terbit.': 'Please fill in the name, start, end, and issue dates.', 'Dokumen aktif': 'Active documents', 'Tarik': 'Withdraw', 'Tarik dokumen': 'Withdraw document', 'Alasan (wajib)': 'Reason (required)', 'Isi alasan minimal 5 huruf.': 'Enter a reason of at least 5 letters.',
  'Dokumen yang ditarik tidak berlaku lagi dan halaman verifikasinya menampilkan Dicabut. Nomornya bisa dipakai lagi oleh dokumen pengganti.': 'A withdrawn document is no longer valid and its verification page shows Revoked. Its number can be reused by the replacement.', 'Catatan dokumen ini tidak cocok dengan hash. PDF tidak dibuat.': 'This document record does not match its hash. No PDF was created.'});
(function () {
  if (document.getElementById('srtCss')) { return; }
  var s = document.createElement('style'); s.id = 'srtCss';
  s.textContent = '.srt-b{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px}.srt-b button{min-height:44px}' +
    '.srt-d{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px;padding-top:8px;border-top:1px solid var(--line)}' +
    '.srt-f{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin:8px 0}.srt-f label{display:block;font-size:13px;margin-bottom:2px}.srt-f input{width:100%;min-height:40px}' +
    '.srt-sub{display:flex;gap:6px;padding:4px;border-radius:14px;background:var(--glass,rgba(255,255,255,.45));border:1px solid var(--line);align-self:flex-start;max-width:100%}.srt-sub button{min-height:40px;padding:0 16px;border-radius:11px;border:0;background:transparent;color:var(--t);font-weight:600;cursor:pointer}.srt-sub button.on{background:var(--ac,#177a68);color:#fff}' +
    '.srt-pv{width:100%;height:60vh;border:1px solid var(--line);border-radius:12px;margin-top:8px;background:#fff}';
  document.head.appendChild(s);
})();

/* ---------- Layar daftar ---------- */
function sertRangka() {
  var k = '', i;
  for (i = 0; i < 3; i++) { k += skKartu('<div class="sk-hd" style="margin-bottom:8px">' + skB('38%', 18) + '<span class="sk-sp"></span>' + skB('86px', 24, ';border-radius:12px') + '</div>' + skB('56%', 12, ';margin:6px 0') + skB('120px', 44, ';border-radius:14px;margin:8px 0 0')); }
  return k;
}
async function sertMuat() {
  if (!khStaff()) { return sertSayaMuat(); }
  var w = el('skpWadah'); if (!w) { return; }
  adkData();   // hangatkan profil penanda tangan + logo (untuk isian awal dan PDF)
  var c = CA[caKunci('sertifikat_daftar', {})];
  if (c && c.r && c.r.kode_hasil === 'OK') { SRT.d = c.r.data; sertGambar(); }
  else if (SRT.d || SRT.sub !== 'SELESAI') { sertGambar(); }
  else { w.innerHTML = sertRangka(); }
  sertBulMuat();
  sertDaftarMuat();
  var r = await ambil('sertifikat_daftar', {});
  if (!el('skpWadah') || SKP.jenis !== 'SERTIFIKAT') { return; }
  if (r.kode_hasil !== 'OK') { if (!SRT.d) { el('skpWadah').innerHTML = '<div class="kartu"><p class="m">' + esc(pesanHasil(r).teks) + '</p></div>'; } return; }
  var baru = JSON.stringify(r.data), tua = SRT.d ? JSON.stringify(SRT.d) : '';
  SRT.d = r.data; if (baru !== tua || el('skpWadah').querySelector('.sk') || !el('skpWadah').children.length) { sertGambar(); }
}
function sertAdaTerbit(b) { return (b.dokumen || []).some(function (d) { return d.status === 'TERBIT' && d.masa_peran === b.masa_peran; }); }
function sertGambarInti() {
  var w = el('skpWadah'), d = SRT.d; if (!w) { return; }
  if (SRT.sub !== 'SELESAI') { return; }
  if (!d) { return; }
  if (!d.baris || !d.baris.length) { w.innerHTML = '<div class="srt-sub"><button type="button" class="s" onclick="sertSub(\'BULANAN\')">← ' + esc(tt('Kembali ke daftar')) + '</button></div>' + '<div class="kartu"><h3 style="margin:0 0 4px">' + esc(tt('Sertifikat Penyelesaian')) + '</h3><p class="m">' + esc(tt('Tidak ada anggota yang bisa diterbitkan dokumennya.')) + '</p></div>'; return; }
  w.innerHTML = '<div class="srt-sub"><button type="button" class="s" onclick="sertSub(\'BULANAN\')">← ' + esc(tt('Kembali ke daftar')) + '</button></div>' + d.baris.map(function (b, i) {
    var st = b.jenis === 'STUDENT', terbit = sertAdaTerbit(b);
    var chip = terbit ? '<span class="pn-chip pn-k2">' + esc(tt('Sudah terbit')) + '</span>' : (b.siap ? '<span class="pn-chip pn-k2">' + esc(tt('Siap diterbitkan')) + '</span>' : '<span class="pn-chip pn-k1">' + esc(tt('Belum lengkap')) + '</span>');
    var dok = (b.dokumen || []).map(function (x, j) {
      return '<div class="srt-d"><div class="grow"><b>' + esc(x.nomor) + '</b><div class="m">' + esc(x.tanggal_terbit) + ' · ' + esc(x.kode) + '</div></div>' +
        '<span class="pn-chip ' + (x.status === 'TERBIT' ? 'pn-k2' : 'pn-k0') + '">' + esc(tt(x.status === 'TERBIT' ? 'Terbit' : 'Dicabut')) + '</span>' +
        (x.status === 'TERBIT' ? '<button type="button" class="s" onclick="sertLihat(\'sertUnduh\',' + i + ',' + j + ')">' + esc(tt('Pratinjau')) + '</button><button type="button" class="s" onclick="SERT_LIHAT=false;sertUnduh(' + i + ',' + j + ')">' + esc(tt('Unduh PDF')) + '</button><button type="button" class="s" onclick="sertTarikDlg(' + i + ',' + j + ')">' + esc(tt('Tarik')) + '</button>' : '') + '</div>';
    }).join('');
    return '<div class="kartu"><div class="sk-hd" style="margin-bottom:4px"><b>' + esc(b.nama) + '</b><span class="sk-sp"></span>' + chip + '</div>' +
      '<div class="m">' + esc(tt(st ? 'Sertifikat Student' : 'Surat Paklaring')) + ' · ' + esc(b.isi.mulai || '–') + ' → ' + esc(b.isi.selesai || '–') + (b.status_akun ? ' · ' + esc(b.status_akun) : '') + '</div>' +
      (b.kurang && b.kurang.length ? '<div class="m" style="margin-top:4px">' + esc(b.kurang.join('; ')) + '</div>' : '') +
      (!terbit && sertPimpinTeks(b) ? '<div class="m" style="margin-top:4px"><b>' + esc(sertPimpinTeks(b)) + '</b></div>' : '') +
      (terbit ? '' : '<div class="srt-b"><button type="button" onclick="sertForm(' + i + ')">' + esc(tt('Pratinjau')) + ' / ' + esc(tt('Terbitkan')) + '</button></div>') + dok + '</div>';
  }).join('');
}

/* ---------- Dialog isian ---------- */
function sertIn(id, label, nilai, tipe, ph) { return '<div><label for="' + id + '">' + esc(tt(label)) + '</label><input id="' + id + '" type="' + (tipe || 'text') + '" value="' + esc(nilai || '') + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : '') + '></div>'; }
function sertForm(i) {
  var b = SRT.d.baris[i], x = b.isi, st = b.jenis === 'STUDENT', pn0 = (ADK.d && ADK.d.penanda) || {}, pf = (ADK.d && ADK.d.profil) || {}, pn = Object.assign({}, pn0, {nama_cetak: sertNamaAwal(pn0.nama_cetak, pf.nama), jabatan: pn0.jabatan || pf.jabatan || ''});
  var h = '<h3>' + esc(tt(st ? 'Sertifikat Student' : 'Surat Paklaring')) + '</h3>' + (b.terbit_beda ? '<p class="m"><b>' + esc(tt('Terbitkan ulang')) + '</b>: ' + esc(b.terbit_beda.nomor + ' (' + String(b.terbit_beda.masa_peran).replace('..', ' – ') + ') ' + tt('akan ditarik dan diganti sertifikat baru dengan periode sekarang.')) + '</p>' : '') + (sertPimpinTeks(b) ? '<div class="pita" role="note">' + esc(sertPimpinTeks(b)) + '</div>' : '') + '<div class="srt-f">' +
    sertIn('sfNama', 'Nama tercetak', x.nama) +
    (st ? sertIn('sfInst', 'Institusi', x.institusi) + (/^Sis/.test(x.status_peserta || '') ? '' : sertIn('sfNim', 'NIM', x.nim)) : sertIn('sfJab', 'Jabatan', x.jabatan)) +
    sertIn('sfMulai', 'Mulai', x.mulai, 'date') + sertIn('sfSelesai', 'Selesai', x.selesai, 'date') + sertIn('sfTerbit', 'Tanggal terbit', rkIsoHariIni(), 'date') +
    sertIn('sfKota', 'Kota', pn.kota) + sertIn('sfGrup', 'Unit / Group', 'Corporate Development Group') +
    sertIn('sfTtdN', 'Nama penanda tangan', pn.nama_cetak) + sertIn('sfTtdJ', 'Jabatan penanda tangan', pn.jabatan) + '</div>' +
    (pn0.nama_cetak ? '' : '<p class="m">Atur nama, jabatan, kota, dan gambar tanda tangan Anda di menu Konfigurasi agar terisi otomatis.</p>') +
    '<div class="srt-b"><button type="button" class="s" id="sfBPrev" onclick="sertPratinjau(' + i + ')">' + esc(tt('Pratinjau PDF')) + '</button>' +
    '<button type="button" id="sfBTerbit" onclick="sertKonfirmasi(' + i + ')">' + esc(tt(b.terbit_beda ? 'Terbitkan ulang' : 'Terbitkan')) + '</button><button type="button" class="s" onclick="tutupDlg()">' + esc(tt('Tutup')) + '</button></div><div id="sfPrev"></div>';
  dlg(h);
  ['sfMulai', 'sfSelesai'].forEach(function (id) { var e = el(id); if (e) { e.readOnly = true; e.tabIndex = -1; e.style.opacity = '.65'; e.style.pointerEvents = 'none'; } });   // Web 1159: tanggal terkunci mengikuti data akun
  var sel = el('sfSelesai'), grid = sel && sel.closest('.srt-f');
  if (grid) { grid.insertAdjacentHTML('afterend', '<p class="m">' + esc(tt(st ? 'Tanggal mulai dan selesai mengikuti data akun. Bila salah, perbaiki lewat Perubahan periode.' : 'Tanggal mulai dan selesai mengikuti data akun.')) + '</p>'); }
}
Object.assign(KAMUS, {'Tanggal mulai dan selesai mengikuti data akun. Bila salah, perbaiki lewat Perubahan periode.': 'Start and end dates follow the account data. If wrong, fix them through a Period change request.', 'Tanggal mulai dan selesai mengikuti data akun.': 'Start and end dates follow the account data.'});
function sertBaca(i) {   // isi dari layar -> {isi, meta} atau null bila belum lengkap
  var b = SRT.d.baris[i], st = b.jenis === 'STUDENT', v = function (id) { var e = el(id); return e ? String(e.value || '').trim() : ''; };
  var isi = JSON.parse(JSON.stringify(b.isi));
  isi.nama = v('sfNama'); isi.mulai = v('sfMulai'); isi.selesai = v('sfSelesai');
  if (st) { isi.institusi = v('sfInst'); isi.nim = el('sfNim') ? v('sfNim') : ''; } else { isi.jabatan = v('sfJab'); isi.masa_kerja = sertMasaKerja(isi.mulai, isi.selesai); }
  var meta = {ganti_id: b.terbit_beda ? b.terbit_beda.id : '', ganti_nomor: b.terbit_beda ? b.terbit_beda.nomor : '', jenis: b.jenis, person_id: b.person_id, tanggal_terbit: v('sfTerbit'), kota: v('sfKota'), group: v('sfGrup'), penanda: (v('sfTtdN') || v('sfKota')) ? [{nama: v('sfTtdN'), jabatan: v('sfTtdJ'), kota: v('sfKota')}] : []};
  if (!isi.nama || !isi.mulai || !isi.selesai || !meta.tanggal_terbit || isi.selesai < isi.mulai) { return null; }
  return {isi: isi, meta: meta};
}

/* ---------- Data untuk PDF: penerbit dan tanda tangan ---------- */
async function sertDataLayar(o) {   // pratinjau dan terbit baru: profil penerbit AKTIF + tanda tangan Staff dari layar
  var ak = null; try { ak = await adkData(); } catch (e) { ak = null; }
  var pe = (ak && ak.penerbit) || {}, pn = (ak && ak.penanda) || {};
  o.penerbit = {nama_perusahaan: pe.nama_perusahaan, departemen: pe.departemen, logo: (ak && ak.logo && ak.logo.gambar) || ''};
  var p0 = o.penanda && o.penanda[0];
  if (p0 && pn.ada && pn.ttd && pn.ttd.gambar && (p0.nama === pn.nama_cetak || p0.nama === ((ak && ak.profil) || {}).nama)) { o.penanda = [Object.assign({}, p0, {ttd_data: pn.ttd.gambar})]; }   // gambar hanya bila nama sama dengan nama tersimpan
  return o;
}
function sertNamaAwal(tersimpan, lengkap) {   // nama tersimpan dipakai bila memuat nama lengkap profil (mis. dengan gelar); selain itu nama lengkap profil
  var t = String(tersimpan || '').trim(), l = String(lengkap || '').trim();
  return (t && l && t.toLowerCase().indexOf(l.toLowerCase()) >= 0) ? t : (l || t);
}
function sertNomorPerkiraan(meta) {   // perkiraan dari server (sertifikat_daftar); hanya bila tahun terbit = tahun berjalan
  var nb = SRT.d && SRT.d.nomor_berikut, th = String(SRT.d && SRT.d.hari || '').substring(0, 4);
  return nb && nb[meta.jenis] && String(meta.tanggal_terbit).substring(0, 4) === th ? nb[meta.jenis] : '';
}
function sertMasaKerja(a, b) {
  var m1 = /^(\d{4})-(\d{2})-(\d{2})/.exec(a || ''), m2 = /^(\d{4})-(\d{2})-(\d{2})/.exec(b || ''); if (!m1 || !m2) { return ''; }
  var n = (m2[1] - m1[1]) * 12 + (m2[2] - m1[2]) - (Number(m2[3]) < Number(m1[3]) ? 1 : 0); if (n < 0) { return ''; }
  var th = Math.floor(n / 12), bl = n % 12, o = []; if (th) { o.push(th + ' tahun'); } if (bl) { o.push(bl + ' bulan'); }
  return o.length ? o.join(' ') : 'kurang dari 1 bulan';
}
async function sertPratinjau(i) {
  var a = sertBaca(i), p = el('sfPrev'); if (!p) { return; }
  if (!a) { p.innerHTML = '<p class="m">' + esc(tt('Lengkapi nama, tanggal mulai, selesai, dan tanggal terbit.')) + '</p>'; return; }
  p.innerHTML = '<p class="m">' + esc(tt('Membuat PDF…')) + '</p>';
  try {
    var doc = await sertPdf(await sertDataLayar({jenis: a.meta.jenis, isi: a.isi, nomor: sertNomorPerkiraan(a.meta), perkiraan: true, kode: '', tanggal_terbit: a.meta.tanggal_terbit, kota: a.meta.kota, group: a.meta.group, penanda: a.meta.penanda, pratinjau: true}));
    var url = URL.createObjectURL(doc.output('blob'));
    if (el('sfPrev')) { el('sfPrev').innerHTML = '<iframe class="srt-pv" src="' + url + '" title="' + esc(tt('Pratinjau PDF')) + '"></iframe><p class="m"><a href="' + url + '" target="_blank" rel="noopener">' + esc(tt('Buka di tab baru')) + '</a></p>'; }
  } catch (e) { if (el('sfPrev')) { el('sfPrev').innerHTML = '<p class="m">' + esc(tt('Tidak dapat membuat PDF')) + ': ' + esc(e.message) + '</p>'; } }
}
function sertKonfirmasi(i, lanjut) {
  if (!lanjut) { SRT.pend = sertBaca(i); }   // isian dibaca SEKARANG: layar konfirmasi menggantikan isi dialog
  if (!SRT.pend) { var p = el('sfPrev'); if (p) { p.innerHTML = '<p class="m">' + esc(tt('Lengkapi nama, tanggal mulai, selesai, dan tanggal terbit.')) + '</p>'; } return; }
  if (!lanjut && spjPeringatan(i)) { return; }
  var ul = !!SRT.pend.meta.ganti_id;
  dlgLanjut('<h3>' + esc(tt(ul ? 'Terbitkan ulang' : 'Terbitkan')) + '</h3><p class="m">' + esc(ul ? tt('Sertifikat lama akan DITARIK (tidak berlaku lagi) dan diganti sertifikat baru dengan kode verifikasi baru:') + ' ' + SRT.pend.meta.ganti_nomor + '. ' + tt('Lanjutkan?') : tt('Nomor dikunci saat terbit dan tidak bisa diubah. Lanjutkan menerbitkan?')) + '</p>' +
    '<div class="srt-b"><button type="button" id="sfBYa" onclick="sertTerbit(' + i + ')">' + esc(tt(ul ? 'Ya, tarik dan terbitkan ulang' : 'Ya, terbitkan')) + '</button><button type="button" class="s" onclick="dlgKembali()">' + esc(tt('Kembali')) + '</button></div>');
}

/* ---------- Terbit dan unduh ---------- */
/* Web 952: layar kemajuan NYATA. Klien mengirim progres_id; server (A_197 v1.11) mencatat tahap kerja yang sedang berjalan, klien membacanya lewat aksi ringan sertifikat_progres. */
var SRP = {student: ['Menghubungi server…', 'Memastikan Anda staf pengampu orang ini…', 'Memeriksa syarat terbit dan menghitung skor…', 'Menyusun isi sertifikat…', 'Membuat kode verifikasi, salinan dokumen, dan segel pengaman…', 'Memberi nomor sertifikat berikutnya…', 'Menyimpan sertifikat dan mencatatnya di audit…'],
  bulanan: ['Menghubungi server…', 'Memastikan Anda staf pengampu orang ini…', 'Memeriksa peringkat bulan ini (hanya peringkat 1 sampai 3)…', 'Menyusun isi sertifikat…', 'Membuat kode verifikasi, salinan dokumen, dan segel pengaman…', 'Memberi nomor sertifikat berikutnya…', 'Menyimpan sertifikat dan mencatatnya di audit…']};
function sertProgresMulai(tombolId, jenis) {
  var tb = el(tombolId), w = tb && tb.parentNode; if (!w) { return null; }
  var tahap = SRP[jenis === 'BULANAN' ? 'bulanan' : 'student'], N = tahap.length - 1;
  var g = {p: 0, n: 0, tampil: 0, tahap: tahap, aktif: true, tm: null, pid: 'sp' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10)};
  w.innerHTML = '<div style="text-align:center;width:100%"><div class="ml-bar" role="progressbar" aria-label="' + esc(tt('Menerbitkan…')) + '" style="margin:6px auto"><i id="sgIsi"></i></div><div class="ml-t" id="sgTeks">' + esc(tt(tahap[0])) + '</div></div>';
  function teks(n) { g.tampil = n; var t = el('sgTeks'); if (t) { t.classList.add('ml-out'); setTimeout(function () { var t2 = el('sgTeks'); if (t2) { t2.textContent = tt(tahap[g.tampil]); t2.classList.remove('ml-out'); } }, 200); } }
  g.tm = setInterval(function () {   // bar mendekati batas tahap yang SEDANG berjalan (tidak melewatinya)
    var tgt = (g.n / N) * 100 - 3 + (g.n === 0 ? 8 : 0), b = el('sgIsi'); if (tgt > g.p) { g.p += (tgt - g.p) * 0.18; } if (b) { b.style.width = Math.max(0, g.p).toFixed(1) + '%'; }
    if (g.n !== g.tampil) { teks(g.n); }
  }, 250);
  (async function sedot() {   // baca tahap nyata dari server (satu permintaan pada satu waktu)
    while (g.aktif) {
      try { var r = await panggil('sertifikat_progres', {id: g.pid}, {senyap: true}); if (g.aktif && r && r.kode_hasil === 'OK' && r.data && r.data.n > g.n) { g.n = Math.min(N, r.data.n); } } catch (e) { /* tampilan saja */ }
      if (g.aktif) { await new Promise(function (ok) { setTimeout(ok, 200); }); }
    }
  })();
  return g;
}
async function sertProgresSelesai(g, ok) {
  if (!g) { return; } g.aktif = false; clearInterval(g.tm);
  if (!ok) { return; }
  var b = el('sgIsi'), t = el('sgTeks'); if (b) { b.style.width = '100%'; } if (t) { t.textContent = tt('Selesai'); }
  await new Promise(function (r) { setTimeout(r, 350); });
}
Object.assign(KAMUS, {'Menghubungi server…': 'Contacting the server…', 'Memastikan Anda staf pengampu orang ini…': 'Confirming you are this person\'s supervising Staff…', 'Memeriksa syarat terbit dan menghitung skor…': 'Checking issuance requirements and calculating the score…', 'Menyusun isi sertifikat…': 'Preparing the certificate content…', 'Membuat kode verifikasi, salinan dokumen, dan segel pengaman…': 'Creating the verification code, document copy, and security seal…', 'Memberi nomor sertifikat berikutnya…': 'Assigning the next certificate number…', 'Menyimpan sertifikat dan mencatatnya di audit…': 'Saving the certificate and recording it in the audit log…', 'Memeriksa peringkat bulan ini (hanya peringkat 1 sampai 3)…': 'Checking this month\'s ranking (ranks 1 to 3 only)…', 'Selesai': 'Done'});

async function sertTerbit(i) {
  if (SRT.sibuk) { return; }
  var a = SRT.pend; SRT.pend = null;
  if (!a) { dlgKembali(); return; }
  SRT.sibuk = 'terbit'; var pg = sertProgresMulai('sfBYa', a.meta.jenis);
  var masa = a.isi.mulai + '..' + a.isi.selesai, r;
  try {
    r = await panggil('sertifikat_terbitkan', {progres_id: pg && pg.pid, ganti_id: a.meta.ganti_id || '', jenis: a.meta.jenis, person_id: a.meta.person_id, masa_peran: masa, tanggal_terbit: a.meta.tanggal_terbit, nama_cetak: a.isi.nama, group_cetak: a.meta.group, penanda_tangan: a.meta.penanda, isi: a.isi}, {tanpaUlang: true, batasMs: 150000});
  } catch (e) { r = {kode_hasil: 'GALAT_JARINGAN', data: {alasan: e.message}}; }
  SRT.sibuk = '';
  await sertProgresSelesai(pg, !!(r && r.kode_hasil === 'OK'));
  if (r && r.kode_hasil === 'GALAT_JARINGAN') {   // koneksi putus/lambat: penerbitan bisa saja sudah tercatat di server, jadi cek daftar dan jangan menyuruh mengulang buta
    SRW.d = null; sertSegarSenyap();
    pjInfoDlg(tt('Koneksi lambat'), tt('Penerbitan mungkin sudah tercatat. Cek daftar: bila sudah berstatus Terbit, tekan Unduh PDF. Jangan menerbitkan ulang sebelum memeriksa.')); return;
  }
  if (!r || r.kode_hasil !== 'OK') { pjInfoDlg(tt('Tidak dapat menerbitkan'), pesanHasil(r).teks); return; }
  tutupDlg(); sertSetelahTerbit(r.data, a.meta.jenis, a.meta.person_id, a.isi.nama, masa, a.meta.tanggal_terbit, a.meta.ganti_id || '');   // Web 964: tambah satu baris saja, tanpa muat ulang daftar
  sertPvSetelahTerbit(r.data, a.meta.jenis, a.isi.nama, tglPanjang(a.isi.mulai) + ' – ' + tglPanjang(a.isi.selesai));
}
var SBARU = null;
function sertPvSetelahTerbit(d, jenis, nama, masa) {   // Web 961: setelah terbit: satu dialog "Sertifikat diterbitkan" = info (nomor, penerima, periode, kode) + pratinjau PDF otomatis + tombol Unduh PDF
  SBARU = {d: d, jenis: jenis}; SERT_LIHAT = true; clearInterval(SPV.tm); SPV.p = 0; SPV.batal = false;
  var st = jenis === 'STUDENT', bln = jenis === 'BULANAN';
  var br = function (k, v) { return v ? '<tr><td class="m" style="padding:3px 12px 3px 0">' + esc(tt(k)) + '</td><td><b>' + esc(v) + '</b></td></tr>' : ''; };
  dlg('<h3 class="dlg-bisa-x">' + esc(tt('Sertifikat diterbitkan')) + '<button type="button" class="pf-ik utama dlg-unduh" onclick="sertBaruAksi(false)" title="' + esc(tt('Unduh PDF')) + '" aria-label="' + esc(tt('Unduh PDF')) + '"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M7 11l5 5 5-5"/><path d="M5 21h14"/></svg></button></h3><table style="margin:8px 0 10px;text-align:left">' +
    br('Nomor', d.nomor) + br('Jenis', tt(bln ? 'Sertifikat Bulanan' : (st ? 'Sertifikat Student' : 'Paklaring'))) + br('Penerima', nama || '') + br('Periode', masa) + br('Kode verifikasi', d.kode_ringkas || d.kode || '') + '</table>' +
    '<div id="sertPvIsi" style="text-align:center;padding:10px 0 4px"><div class="ml-bar" role="progressbar" style="margin:6px auto"><i id="sertPvBar"></i></div><div class="ml-t">' + esc(tt('Menyiapkan pratinjau…')) + '</div></div>' );
  SPV.tm = setInterval(function () { var x = el('sertPvBar'); if (!x) { clearInterval(SPV.tm); return; } SPV.p += (92 - SPV.p) * 0.08; x.style.width = SPV.p.toFixed(1) + '%'; }, 300);
  sertBaruAksi(true, true);
}
async function sertBaruAksi(lihat, sudahBuka) {   // pratinjau (di dialog yang sama) atau unduhan sertifikat yang baru terbit (salinan beku dari server)
  var b = SBARU; if (!b) { return; }
  SERT_LIHAT = !!lihat; if (lihat && !sudahBuka) { return; }
  var r = null; try { r = await panggil('sertifikat_verifikasi', {kode: b.d.kode}); } catch (e) { r = null; }
  if (!r || r.kode_hasil !== 'OK' || !r.data || r.data.status !== 'TERBIT' || !r.data.salinan) { SERT_LIHAT = false; pjInfoDlg(tt('Tidak dapat membuat PDF'), tt('Gunakan Pratinjau atau Unduh PDF di daftar.')); return; }
  try {
    var v = r.data, doc = await sertPdf({jenis: v.jenis, isi: v.isi, nomor: v.nomor, kode: b.d.kode, tanggal_terbit: v.tanggal_terbit, kota: (v.penanda[0] || {}).kota || '', group: '', penanda: v.penanda, penerbit: v.penerbit});
    sertKeluar(doc, sertNamaBerkas(b.jenis, v.nama));
  } catch (e) { SERT_LIHAT = false; pjInfoDlg(tt('Tidak dapat membuat PDF'), e.message); }
}
var SERT_LIHAT = false;   // Web 946: true = tampilkan PDF di dialog (pratinjau) tanpa mengunduh
function sertLihat(fn) { SERT_LIHAT = true; var a = Array.prototype.slice.call(arguments, 1); window[fn].apply(null, a); }
var SPV = {tm: null, p: 0, batal: false};
function sertPvBuka() {   // Web 950: pratinjau: dialog langsung muncul dengan tanda memuat; PDF menyusul
  if (!SERT_LIHAT || el('sertPvIsi')) { return; }
  SPV.p = 0; SPV.batal = false; clearInterval(SPV.tm);
  dlg('<h3 class="dlg-bisa-x">' + esc(tt('Pratinjau')) + '</h3><div id="sertPvIsi" style="text-align:center;padding:10px 0 4px"><div class="ml-bar" role="progressbar" aria-label="' + esc(tt('Menyiapkan pratinjau…')) + '" style="margin:6px auto"><i id="sertPvBar"></i></div><div class="ml-t">' + esc(tt('Menyiapkan pratinjau…')) + '</div></div>');
  SPV.tm = setInterval(function () { var b = el('sertPvBar'); if (!b) { clearInterval(SPV.tm); return; } SPV.p += (92 - SPV.p) * 0.08; b.style.width = SPV.p.toFixed(1) + '%'; }, 300);
}
function sertPvTutup() { clearInterval(SPV.tm); tutupDlg(); }
function sertKeluar(doc, nama) {
  if (!SERT_LIHAT) { doc.save(nama); return; }
  clearInterval(SPV.tm); var w = el('sertPvIsi'); SERT_LIHAT = false;
  if (!w) { return; }
  var url = URL.createObjectURL(doc.output('blob'));   // dialog ditutup pengguna sebelum PDF siap: batalkan, jangan mengunduh
  var html = '<iframe class="srt-pv" src="' + url + '" title="' + esc(tt('Pratinjau PDF')) + '"></iframe><p class="m"><a href="' + url + '" target="_blank" rel="noopener">' + esc(tt('Buka di tab baru')) + '</a></p>';
  if (w) { w.style.padding = '0'; w.style.textAlign = 'left'; w.innerHTML = html; }
  else { dlg('<h3 class="dlg-bisa-x">' + esc(tt('Pratinjau')) + '</h3>' + html); }
}
Object.assign(KAMUS, {'Menyiapkan pratinjau…': 'Preparing the preview…'});
Object.assign(KAMUS, {'Pratinjau': 'Preview', 'Nomor': 'Number', 'Gunakan Pratinjau atau Unduh PDF di daftar.': 'Use Preview or Download PDF in the list.', 'Tutup': 'Close'});
var SERT_JANGKAR = null;   // Web 949: tombol yang terakhir diklik, jadi pilihan versi muncul di dekatnya (seperti popup notifikasi)
document.addEventListener('click', function (e) { var t = e.target && e.target.closest ? e.target.closest('button,a') : null; if (t) { SERT_JANGKAR = t; } }, true);
function sertPopTutup(simpanFlag) {
  var p = el('sertPop'); if (!p) { return; } if (!simpanFlag) { SERT_LIHAT = false; }
  document.removeEventListener('keydown', sertPopEsc); p.classList.add('tutup'); setTimeout(function () { if (p.parentNode) { p.parentNode.removeChild(p); } }, 170);
}
function sertPopEsc(e) { if (e.key === 'Escape') { sertPopTutup(); } }
function sertPilihUnduh(panggilan) {   // Web 942: Sertifikat Penelitian = dua berkas; pilihan Lengkap/Ringkas muncul saat tombol Unduh/Pratinjau ditekan. panggilan = awal pemanggilan fungsi, mis. 'sertUnduh(1,0'. Web 949: popup kecil di dekat tombol, bukan dialog tengah.
  sertPopTutup(true);
  var kata = SERT_LIHAT ? 'Pratinjau' : 'Unduh', ik = SERT_LIHAT ? '' : '', p = document.createElement('div'); p.id = 'sertPop';
  p.innerHTML = '<div class="nbg" onclick="sertPopTutup()"></div><div id="sertPopK" role="dialog" aria-label="' + esc(tt('Pilih versi sertifikat')) + '"><b>' + esc(tt('Pilih versi sertifikat')) + '</b>' +
    '<p class="m">' + esc(tt('Lengkap: skor akhir dan Raport (2 halaman). Ringkas: tanpa keduanya (1 halaman).')) + '</p>' +
    '<div class="srt-b"><button type="button" onclick="sertPopTutup(true);' + panggilan + ',false)">' + esc(tt(kata + ' Versi Lengkap')) + '</button><button type="button" class="s" onclick="sertPopTutup(true);' + panggilan + ',true)">' + esc(tt(kata + ' Versi Ringkas')) + '</button></div></div>';
  document.body.appendChild(p); document.addEventListener('keydown', sertPopEsc);
  var k = el('sertPopK'), a = SERT_JANGKAR && document.body.contains(SERT_JANGKAR) ? SERT_JANGKAR.getBoundingClientRect() : null, W = window.innerWidth, H = window.innerHeight, kw = k.offsetWidth, kh = k.offsetHeight, x, y;
  if (a) { x = Math.min(Math.max(10, a.right - kw), W - kw - 10); y = a.bottom + 8; if (y + kh > H - 10) { y = Math.max(10, a.top - kh - 8); k.style.transformOrigin = 'calc(100% - 24px) 100%'; } }
  else { x = (W - kw) / 2; y = (H - kh) / 3; }
  k.style.left = x + 'px'; k.style.top = y + 'px';
}
Object.assign(KAMUS, {'Lengkap: skor akhir dan Raport (2 halaman). Ringkas: tanpa keduanya (1 halaman).': 'Full: final score and Report (2 pages). Summary: without both (1 page).', 'Pratinjau Versi Lengkap': 'Preview Full Version', 'Pratinjau Versi Ringkas': 'Preview Summary Version', 'Unduh Versi Lengkap': 'Download Full Version', 'Unduh Versi Ringkas': 'Download Summary Version'});
Object.assign(KAMUS, {'Sertifikat diterbitkan': 'Certificate issued', 'Sertifikat ini punya dua berkas. Tekan Unduh PDF di daftar untuk memilih versi Lengkap atau Ringkas.': 'This certificate has two files. Press Download PDF in the list to choose the Full or Summary version.', 'Pilih versi sertifikat': 'Choose certificate version', 'Versi Lengkap memuat skor akhir dan Raport (2 halaman). Versi Ringkas tanpa keduanya (1 halaman).': 'The Full version includes the final score and the Report (2 pages). The Summary version has neither (1 page).'});
async function sertUnduh(i, j, ringkas) {   // dokumen terbit: PDF digambar dari SALINAN BEKU di server (isi, penerbit, penanda saat terbit). Dokumen lama tanpa salinan: dari catatan + profil aktif.
  var b = SRT.d.baris[i], x = b.dokumen[j], r = null;
  if (x.kode_ringkas && ringkas === undefined) { sertPilihUnduh('sertUnduh(' + i + ',' + j); return; }
  sertPvBuka();
  var kd = ringkas ? x.kode_ringkas : x.kode;
  try { r = await panggil('sertifikat_verifikasi', {kode: kd}); } catch (e) { r = null; }
  try {
    var doc;
    if (r && r.kode_hasil === 'OK' && r.data && r.data.status === 'TERBIT' && r.data.salinan) {
      var v = r.data;
      doc = await sertPdf({jenis: v.jenis, isi: v.isi, nomor: v.nomor, kode: kd, tanggal_terbit: v.tanggal_terbit, kota: (v.penanda[0] || {}).kota || '', group: x.group_cetak || '', penanda: v.penanda, penerbit: v.penerbit});
    } else if (r && r.kode_hasil === 'OK' && r.data && r.data.status === 'TIDAK_SAH') {
      pjInfoDlg(tt('Tidak dapat membuat PDF'), tt('Catatan dokumen ini tidak cocok dengan hash. PDF tidak dibuat.')); return;
    } else {
      var isi = JSON.parse(JSON.stringify(b.isi)), m = String(x.masa_peran || '').split('..');
      if (m.length === 2) { isi.mulai = m[0]; isi.selesai = m[1]; if (b.jenis !== 'STUDENT') { isi.masa_kerja = sertMasaKerja(m[0], m[1]); } }
      isi.nama = x.nama_cetak || isi.nama;
      if (b.jenis === 'STUDENT') { if (x.skor_akhir !== null && x.skor_akhir !== undefined) { isi.skor = x.skor_akhir; } if (x.jumlah_bulan !== null && x.jumlah_bulan !== undefined) { isi.jumlah_bulan = x.jumlah_bulan; } }
      doc = await sertPdf(await sertDataLayar({jenis: b.jenis, isi: isi, nomor: x.nomor, kode: x.kode, tanggal_terbit: x.tanggal_terbit, kota: ((x.penanda_tangan && x.penanda_tangan[0]) || {}).kota || '', group: x.group_cetak || '', penanda: x.penanda_tangan || []}));
    }
    var nm = sertNamaBerkas(b.jenis, x.nama_cetak || b.isi.nama || b.nama);   // Web 942: tidak lagi membaca judul dari objek PDF (doc.getProperties tidak ada di jsPDF)
    sertKeluar(doc, ringkas ? nm.replace(/\.pdf$/, ' Ringkas.pdf') : nm);
  } catch (e) { pjInfoDlg(tt('Tidak dapat membuat PDF'), e.message); }
}
function sertTarikDlg(i, j) {
  var b = SRT.d.baris[i], x = b.dokumen[j];
  dlg('<h3>' + esc(tt('Tarik dokumen')) + '</h3><p class="m">' + esc(x.nomor) + ' · ' + esc(x.nama_cetak || b.nama) + '</p><p class="m">' + esc(tt('Dokumen yang ditarik tidak berlaku lagi dan halaman verifikasinya menampilkan Dicabut. Nomornya bisa dipakai lagi oleh dokumen pengganti.')) + '</p>' +
    '<label for="sfAlasan">' + esc(tt('Alasan')) + ' <span>*</span></label><textarea id="sfAlasan" rows="3" maxlength="300" style="width:100%"></textarea><div class="galat" id="sfGalat"></div>' +
    '<div class="srt-b"><button type="button" id="sfBTarik" onclick="sertTarik(' + i + ',' + j + ')">' + esc(tt('Tarik dokumen')) + '</button><button type="button" class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button></div>');
}
async function sertTarik(i, j) {
  var x = SRT.d.baris[i].dokumen[j], al = (el('sfAlasan').value || '').trim();
  if (al.length < 5) { el('sfGalat').textContent = tt('Isi alasan minimal 5 huruf.'); return; }
  el('sfBTarik').disabled = true; el('sfGalat').textContent = '';
  var r = await tulisAman('sertifikat_cabut', {id: x.id, alasan: al}), m = pesanHasil(r);
  if (!m.ok && /tidak berstatus TERBIT/i.test(m.teks)) { m = {ok: true}; }   // Web 943: penarikan sudah tercatat (jawaban pertama lambat, percobaan ulang ditolak): anggap berhasil
  if (m.ok) { tutupDlg(); sertSetelahTarik(x.id); } else { el('sfGalat').textContent = m.teks; el('sfBTarik').disabled = false; }
}

/* ---------- PDF (digambar di peramban) ---------- */

/* ---------- WM: dokumen saya (lihat dan unduh sendiri; hanya milik sendiri, dijaga server: sertifikat_saya) ---------- */
var SRS = {d: null, r: null};   // r = raport bulanan saya (raport_bulanan_saya)
function sertSayaRangka() { return skKartu('<div class="sk-hd" style="margin-bottom:8px">' + skB('38%', 18) + '<span class="sk-sp"></span>' + skB('86px', 24, ';border-radius:12px') + '</div>' + skB('56%', 12, ';margin:6px 0') + skB('120px', 44, ';border-radius:14px;margin:8px 0 0')); }
async function sertSayaMuat() {   // Web 1157: tab Sertifikat & Raport WM aktif = kartu yang sama dengan akun Inactive (keputusan pemilik 22 Des 2026)
  var w = el('skpWadah'); if (!w) { return; }
  SRT.sub = 'BULANAN';
  w.innerHTML = '<div id="spjWadah"></div><div id="inaDok"></div>';
  spjMuat();
  if (!Object.keys(INA_PV).length) { try { await inaPvMuat(); } catch (e) { } if (!el('inaDok') || SKP.jenis !== 'SERTIFIKAT') { return; } }
  inaDokMuat();
}
function sertSayaGambar() { if (SRD.d && el('srdWadah')) { sertDaftarGambar(); } }   // Web 987: Raport Bulanan jadi baris tabel; data raport tiba -> gambar ulang tabel
function sertSubHtml() {   // pemilih dua bagian: Sertifikat Bulanan | Sertifikat Penyelesaian (bukan kartu, jadi tidak ikut melekat di atas)
  var a = SRT.sub !== 'SELESAI';
  return '<div class="srt-sub" role="tablist"><button type="button" role="tab" aria-selected="' + a + '" class="' + (a ? 'on' : '') + '" onclick="sertSub(\'BULANAN\')">' + esc(tt('Sertifikat Bulanan')) + '</button>' +
    '<button type="button" role="tab" aria-selected="' + (!a) + '" class="' + (a ? '' : 'on') + '" onclick="sertSub(\'SELESAI\')">' + esc(tt('Sertifikat Penyelesaian')) + '</button></div>';
}
function sertSub(v) { SRT.sub = v; if (khStaff()) { sertGambar(); } else { sertSayaMuat(); } }
async function sertSayaUnduh(j, ringkas) {
  var x = SRS.d.dokumen[j], r = null, kd = ringkas ? x.kode_ringkas : x.kode;
  if (x.butuh_feedback) { fbForm(); return; }
  if (x.kode_ringkas && ringkas === undefined) { sertPilihUnduh('sertSayaUnduh(' + j); return; }
  sertPvBuka();
  try { r = await panggil('sertifikat_verifikasi', {kode: kd}); } catch (e) { r = null; }
  if (!r || r.kode_hasil !== 'OK' || !r.data || r.data.status !== 'TERBIT' || !r.data.salinan) { pjInfoDlg(tt('Tidak dapat membuat PDF'), tt('Dokumen ini belum bisa diunduh sendiri. Hubungi Staff pengampu.')); return; }
  try {
    var v = r.data, doc = await sertPdf({jenis: v.jenis, isi: v.isi, nomor: v.nomor, kode: kd, tanggal_terbit: v.tanggal_terbit, kota: (v.penanda[0] || {}).kota || '', group: '', penanda: v.penanda, penerbit: v.penerbit});
    sertKeluar(doc, ringkas ? sertNamaBerkas(v.jenis, v.nama).replace(/\.pdf$/, ' Ringkas.pdf') : sertNamaBerkas(v.jenis, v.nama));
  } catch (e) { pjInfoDlg(tt('Tidak dapat membuat PDF'), e.message); }
}
Object.assign(KAMUS, {'Unduh Versi Lengkap': 'Download Full Version', 'Unduh Versi Ringkas': 'Download Summary Version', 'Verifikasi Versi Lengkap': 'Verify Full Version', 'Verifikasi Versi Ringkas': 'Verify Summary Version', 'Sertifikat Penelitian': 'Research Certificate', 'Belum ada dokumen yang terbit untuk kamu.': 'No documents have been issued for you yet.', 'Halaman verifikasi': 'Verification page', 'Dokumen ini sudah dicabut dan tidak berlaku.': 'This document has been revoked and is not valid.', 'Dokumen ini belum bisa diunduh sendiri. Hubungi Staff pengampu.': 'This document cannot be downloaded yet. Please contact your Staff.', 'Sertifikat': 'Certificate'});


/* ---------- CH-198: Sertifikat bulanan (Staff menerbitkan #1-#3 setelah Reveal + FINAL) ---------- */
Object.assign(KAMUS, {'Belum terbit otomatis. Pastikan profil tanda tangan Anda terisi di Konfigurasi, lalu coba lagi.': 'Not issued automatically. Make sure your signature profile is filled in Configuration, then try again.', 'Coba terbitkan': 'Try issuing', 'Sertifikat Bulanan': 'Monthly Certificate', 'Sertifikat Penyelesaian': 'Completion Certificate', 'Belum ada bulan yang sudah di-reveal.': 'No month has been revealed yet.', 'Tidak ada anggota peringkat 1 sampai 3 pada bulan ini.': 'No members ranked 1 to 3 this month.', 'Bulan': 'Month', 'Raport Bulanan': 'Monthly Report', 'Unduh Raport': 'Download report', 'Raport bulan yang sudah dibuka (Reveal) bisa kamu unduh.': 'Reports for months already revealed can be downloaded.', 'Peringkat': 'Rank', 'dari': 'of'});
function sertTglUi(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || '')); return m ? Number(m[3]) + ' ' + tglNamaBulan(Number(m[2]) - 1) + ' ' + m[1] : String(iso || ''); }   // Web 982: tanggal di layar mengikuti bahasa (PDF tetap Indonesia lewat sertTgl)
function sertBlnUi(p) { var m = /^(\d{4})-(\d{2})$/.exec(String(p || '')); return m ? tglNamaBulan(Number(m[2]) - 1) + ' ' + m[1] : String(p || ''); }
function sertBlnTeks(p) { var m = /^(\d{4})-(\d{2})$/.exec(String(p || '')); return m ? SKP_BLN_PDF[Number(m[2]) - 1] + ' ' + m[1] : String(p || ''); }
function sertBulHtml() {
  var d = SRT.b;
  if (!d) { return skKartu('<div class="sk-hd" style="margin-bottom:8px">' + skB('42%', 18) + '<span class="sk-sp"></span>' + skB('110px', 28, ';border-radius:12px') + '</div>' + skB('60%', 12, ';margin:6px 0') + skB('100%', 44, ';border-radius:12px')); }
  if (!d.tersedia || !d.tersedia.length) { return '<div class="kartu"><h3 style="margin:0 0 4px">' + esc(tt('Sertifikat Bulanan')) + '</h3><p class="m">' + esc(tt('Belum ada bulan yang sudah di-reveal.')) + '</p></div>'; }
  var opsi = d.tersedia.map(function (p) { return '<option value="' + esc(p) + '"' + (p === d.periode ? ' selected' : '') + '>' + esc(sertBlnUi(p)) + '</option>'; }).join('');
  var isi = (d.baris || []).map(function (b, i) {
    var terbit = (b.dokumen || []).some(function (x) { return x.status === 'TERBIT'; });
    var chip = terbit ? '<span class="pn-chip pn-k2">' + esc(tt('Sudah terbit')) + '</span>' : (b.siap ? '<span class="pn-chip pn-k2">' + esc(tt('Siap diterbitkan')) + '</span>' : '<span class="pn-chip pn-k1">' + esc(tt('Belum lengkap')) + '</span>');
    var dok = (b.dokumen || []).map(function (x, j) {
      return '<div class="srt-d"><div class="grow"><b>' + esc(x.nomor) + '</b><div class="m">' + esc(x.tanggal_terbit) + ' · ' + esc(x.kode) + '</div></div><span class="pn-chip ' + (x.status === 'TERBIT' ? 'pn-k2' : 'pn-k0') + '">' + esc(tt(x.status === 'TERBIT' ? 'Terbit' : 'Dicabut')) + '</span>' +
        (x.status === 'TERBIT' ? '<button type="button" class="s" onclick="sertLihat(\'sertBulUnduh\',' + i + ',' + j + ')">' + esc(tt('Pratinjau')) + '</button><button type="button" class="s" onclick="SERT_LIHAT=false;sertBulUnduh(' + i + ',' + j + ')">' + esc(tt('Unduh PDF')) + '</button><button type="button" class="s" onclick="sertBulTarikDlg(' + i + ',' + j + ')">' + esc(tt('Tarik')) + '</button>' : '') + '</div>';
    }).join('');
    return '<div style="margin-top:10px"><div class="sk-hd" style="margin-bottom:4px"><b>#' + esc(b.peringkat) + ' ' + esc(b.nama) + '</b><span class="sk-sp"></span>' + chip + '</div><div class="m">' + esc(b.label) + ' · ' + esc(tt('Skor akhir')) + ' ' + esc(String(b.skor === null ? '–' : b.skor).replace('.', ',')) + '</div>' +
      (b.kurang && b.kurang.length ? '<div class="m">' + esc(b.kurang.join('; ')) + '</div>' : '') +
      (terbit || !b.siap ? '' : '<div class="m" style="margin-top:4px">' + esc(tt('Belum terbit otomatis. Pastikan profil tanda tangan Anda terisi di Konfigurasi, lalu coba lagi.')) + '</div>') + dok + '</div>';
  }).join('');
  return '<div class="kartu"><div class="sk-hd" style="margin-bottom:4px"><h3 style="margin:0">' + esc(tt('Sertifikat Bulanan')) + '</h3><span class="sk-sp"></span><label class="m" for="srtBulPil" style="margin-right:6px">' + esc(tt('Bulan')) + '</label><select id="srtBulPil" onchange="sertBulMuat(this.value)">' + opsi + '</select>' + (sertBulSemuaSiap().length ? '<button type="button" id="srtBulSemua" onclick="sertBulSemuaDlg()">' + esc(tt('Terbitkan semua')) + '</button>' : '') + '</div>' +
    (isi || '<p class="m">' + esc(tt('Tidak ada anggota peringkat 1 sampai 3 pada bulan ini.')) + '</p>') + '</div>';
}
function sertBulGambar() { if (SRD.d && el('srdWadah')) { sertDaftarGambar(); } }   // tombol Terbitkan semua ada di judul tabel
async function sertBulMuat(p) {
  var par = p ? {periode: p} : (SRT.bp ? {periode: SRT.bp} : {});
  if (p) { SRT.bp = p; }
  var c = CA[caKunci('sertifikat_bulanan_daftar', par)];
  if (c && c.r && c.r.kode_hasil === 'OK') { SRT.b = c.r.data; sertBulGambar(); }
  var r = await ambil('sertifikat_bulanan_daftar', par);
  if (r.kode_hasil !== 'OK') { return; }
  var baru = JSON.stringify(r.data), tua = SRT.b ? JSON.stringify(SRT.b) : '';
  SRT.b = r.data; if (baru !== tua || !c) { sertBulGambar(); }
}
function sertBulForm(i) {
  var b = SRT.b.baris[i], pn0 = (ADK.d && ADK.d.penanda) || {}, pf = (ADK.d && ADK.d.profil) || {}, pn = Object.assign({}, pn0, {nama_cetak: sertNamaAwal(pn0.nama_cetak, pf.nama), jabatan: pn0.jabatan || pf.jabatan || ''});
  dlg('<h3>' + esc(tt('Sertifikat Bulanan')) + '</h3><p class="m">#' + esc(b.peringkat) + ' · ' + esc(b.label) + ' · ' + esc(sertBlnUi(SRT.b.periode)) + '</p><div class="srt-f">' +
    sertIn('sbNama', 'Nama tercetak', b.nama) + sertIn('sbTerbit', 'Tanggal terbit', rkIsoHariIni(), 'date') + sertIn('sbKota', 'Kota', pn.kota) + sertIn('sbGrup', 'Unit / Group', 'Corporate Development Group') +
    sertIn('sbTtdN', 'Nama penanda tangan', pn.nama_cetak) + sertIn('sbTtdJ', 'Jabatan penanda tangan', pn.jabatan) + '</div>' +
    '<div class="srt-b"><button type="button" class="s" onclick="sertBulPratinjau(' + i + ')">' + esc(tt('Pratinjau PDF')) + '</button><button type="button" id="sbBTerbit" onclick="sertBulKonfirmasi(' + i + ')">' + esc(tt('Terbitkan')) + '</button><button type="button" class="s" onclick="tutupDlg()">' + esc(tt('Tutup')) + '</button></div><div id="sbPrev"></div>');
}
function sertBulBaca(i) {
  var b = SRT.b.baris[i], v = function (id) { var e = el(id); return e ? String(e.value || '').trim() : ''; };
  var m = {jenis: 'BULANAN', person_id: b.person_id, nama: v('sbNama'), tanggal_terbit: v('sbTerbit'), kota: v('sbKota'), group: v('sbGrup'), penanda: (v('sbTtdN') || v('sbKota')) ? [{nama: v('sbTtdN'), jabatan: v('sbTtdJ'), kota: v('sbKota')}] : []};
  return (m.nama && m.tanggal_terbit) ? m : null;
}
async function sertBulPratinjau(i) {
  var m = sertBulBaca(i), p = el('sbPrev'); if (!p) { return; }
  if (!m) { p.innerHTML = '<p class="m">' + esc(tt('Lengkapi nama, tanggal mulai, selesai, dan tanggal terbit.')) + '</p>'; return; }
  p.innerHTML = '<p class="m">' + esc(tt('Membuat PDF…')) + '</p>';
  try {
    var isi = Object.assign({}, SRT.b.baris[i].isi, {nama: m.nama});
    var doc = await sertPdf(await sertDataLayar({jenis: 'BULANAN', isi: isi, nomor: SRT.b.nomor_berikut || '', perkiraan: true, kode: '', tanggal_terbit: m.tanggal_terbit, kota: m.kota, group: m.group, penanda: m.penanda, pratinjau: true}));
    var url = URL.createObjectURL(doc.output('blob'));
    if (el('sbPrev')) { el('sbPrev').innerHTML = '<iframe class="srt-pv" src="' + url + '" title="' + esc(tt('Pratinjau PDF')) + '"></iframe><p class="m"><a href="' + url + '" target="_blank" rel="noopener">' + esc(tt('Buka di tab baru')) + '</a></p>'; }
  } catch (e) { if (el('sbPrev')) { el('sbPrev').innerHTML = '<p class="m">' + esc(tt('Tidak dapat membuat PDF')) + ': ' + esc(e.message) + '</p>'; } }
}
function sertBulKonfirmasi(i) {
  SRT.pend = sertBulBaca(i);
  if (!SRT.pend) { var p = el('sbPrev'); if (p) { p.innerHTML = '<p class="m">' + esc(tt('Lengkapi nama, tanggal mulai, selesai, dan tanggal terbit.')) + '</p>'; } return; }
  dlgLanjut('<h3>' + esc(tt('Terbitkan')) + '</h3><p class="m">' + esc(tt('Nomor dikunci saat terbit dan tidak bisa diubah. Lanjutkan menerbitkan?')) + '</p><div class="srt-b"><button type="button" id="sfBYa" onclick="sertBulTerbit(' + i + ')">' + esc(tt('Ya, terbitkan')) + '</button><button type="button" class="s" onclick="dlgKembali()">' + esc(tt('Kembali')) + '</button></div>');
}
async function sertBulTerbit(i) {
  if (SRT.sibuk) { return; }
  var m = SRT.pend; SRT.pend = null; if (!m) { dlgKembali(); return; }
  SRT.sibuk = 'terbit'; var pg = sertProgresMulai('sfBYa', 'BULANAN');
  var r;
  try { r = await panggil('sertifikat_terbitkan', {progres_id: pg && pg.pid, jenis: 'BULANAN', person_id: m.person_id, masa_peran: SRT.b.periode, tanggal_terbit: m.tanggal_terbit, nama_cetak: m.nama, group_cetak: m.group, penanda_tangan: m.penanda, isi: {}}, {tanpaUlang: true}); }
  catch (e) { r = {kode_hasil: 'GALAT_JARINGAN', data: {alasan: e.message}}; }
  SRT.sibuk = '';
  await sertProgresSelesai(pg, !!(r && r.kode_hasil === 'OK'));
  if (r && r.kode_hasil === 'GALAT_JARINGAN') { SRW.d = null; sertSegarSenyap(); pjInfoDlg(tt('Koneksi lambat'), tt('Penerbitan mungkin sudah tercatat. Cek daftar: bila sudah berstatus Terbit, tekan Unduh PDF. Jangan menerbitkan ulang sebelum memeriksa.')); return; }
  if (!r || r.kode_hasil !== 'OK') { pjInfoDlg(tt('Tidak dapat menerbitkan'), pesanHasil(r).teks); return; }
  tutupDlg(); var per_ = SRT.b.periode; sertSetelahTerbit(r.data, 'BULANAN', m.person_id, m.nama, per_, m.tanggal_terbit, '');   // Web 946: tidak ada unduhan otomatis; Web 964: tambah satu baris saja
  sertPvSetelahTerbit(r.data, 'BULANAN', m.nama, per_);
}
async function sertBulUnduh(i, j) {
  var x = SRT.b.baris[i].dokumen[j], r = null;
  sertPvBuka();
  try { r = await panggil('sertifikat_verifikasi', {kode: x.kode}); } catch (e) { r = null; }
  if (!r || r.kode_hasil !== 'OK' || !r.data || r.data.status !== 'TERBIT' || !r.data.salinan) { pjInfoDlg(tt('Tidak dapat membuat PDF'), tt('Catatan dokumen ini tidak cocok dengan hash. PDF tidak dibuat.')); return; }
  try {
    var v = r.data, doc = await sertPdf({jenis: v.jenis, isi: v.isi, nomor: v.nomor, kode: x.kode, tanggal_terbit: v.tanggal_terbit, kota: (v.penanda[0] || {}).kota || '', group: '', penanda: v.penanda, penerbit: v.penerbit});
    sertKeluar(doc, sertNamaBerkas('BULANAN', v.nama));
  } catch (e) { pjInfoDlg(tt('Tidak dapat membuat PDF'), e.message); }
}
function sertBulTarikDlg(i, j) {
  var b = SRT.b.baris[i], x = b.dokumen[j];
  dlg('<h3>' + esc(tt('Tarik dokumen')) + '</h3><p class="m">' + esc(x.nomor) + ' · ' + esc(b.nama) + '</p><p class="m">' + esc(tt('Dokumen yang ditarik tidak berlaku lagi dan halaman verifikasinya menampilkan Dicabut. Nomornya bisa dipakai lagi oleh dokumen pengganti.')) + '</p>' +
    '<label for="sfAlasan">' + esc(tt('Alasan')) + ' <span>*</span></label><textarea id="sfAlasan" rows="3" maxlength="300" style="width:100%"></textarea><div class="galat" id="sfGalat"></div>' +
    '<div class="srt-b"><button type="button" id="sfBTarik" onclick="sertBulTarik(' + i + ',' + j + ')">' + esc(tt('Tarik dokumen')) + '</button><button type="button" class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button></div>');
}
async function sertBulTarik(i, j) {
  var x = SRT.b.baris[i].dokumen[j], al = (el('sfAlasan').value || '').trim();
  if (al.length < 5) { el('sfGalat').textContent = tt('Isi alasan minimal 5 huruf.'); return; }
  el('sfBTarik').disabled = true; el('sfGalat').textContent = '';
  var r = await tulisAman('sertifikat_cabut', {id: x.id, alasan: al}), m = pesanHasil(r);
  if (!m.ok && /tidak berstatus TERBIT/i.test(m.teks)) { m = {ok: true}; }   // Web 943: penarikan sudah tercatat (jawaban pertama lambat, percobaan ulang ditolak): anggap berhasil
  if (m.ok) { tutupDlg(); sertSetelahTarik(x.id); } else { el('sfGalat').textContent = m.teks; el('sfBTarik').disabled = false; }
}

/* ---------- WM: raport bulanan sendiri (semua anggota, bulan yang sudah di-Reveal) ---------- */
function sertRaportHtml() {
  var d = SRS.r;
  if (!d || !d.bulan || !d.bulan.length) { return ''; }
  return '<div class="kartu"><h3 style="margin:0 0 4px">' + esc(tt('Raport Bulanan')) + '</h3><p class="m">' + esc(tt('Raport bulan yang sudah dibuka (Reveal) bisa kamu unduh.')) + '</p>' + d.bulan.map(function (b, k) {
    return '<div class="srt-d"><div class="grow"><b>' + esc(sertBlnUi(b.periode)) + '</b><div class="m">' + esc(tt('Skor akhir')) + ' ' + esc(String(b.skor).replace('.', ',')) + (b.peringkat ? ' · ' + esc(tt('Peringkat')) + ' #' + esc(b.peringkat) + (b.dari_n ? ' ' + esc(tt('dari')) + ' ' + esc(b.dari_n) : '') : '') + (b.label ? ' · ' + esc(b.label) : '') + '</div></div>' +
      '<button type="button" class="s" onclick="sertRaportUnduh(' + k + ')">' + esc(tt('Unduh Raport')) + '</button></div>';
  }).join('') + '</div>';
}
async function sertRaportMuat() {
  var c = CA[caKunci('raport_bulanan_saya', {})];
  if (c && c.r && c.r.kode_hasil === 'OK') { SRS.r = c.r.data; }
  var r = await ambil('raport_bulanan_saya', {});
  if (r.kode_hasil !== 'OK' || !el('skpWadah') || SKP.jenis !== 'SERTIFIKAT') { return; }
  var baru = JSON.stringify(r.data), tua = SRS.r ? JSON.stringify(SRS.r) : '';
  SRS.r = r.data; if (baru !== tua) { sertSayaGambar(); }
}
async function sertRaportUnduh(k) {
  var b = SRS.r.bulan[k], r = null;
  try { r = await panggil('raport_bulanan_saya', {periode: b.periode}); } catch (e) { r = null; }
  if (!r || r.kode_hasil !== 'OK' || !r.data || !r.data.isi) { pjInfoDlg(tt('Tidak dapat membuat PDF'), pesanHasil(r).teks); return; }
  try {
    var doc = await sertPdf({jenis: 'RAPORT', isi: r.data.isi, nomor: '', kode: '', tanggal_terbit: '', penanda: [], penerbit: r.data.penerbit});
    sertKeluar(doc, 'Raport ' + String(r.data.isi.nama || '').replace(/[^A-Za-z0-9 ._-]/g, '').trim().replace(/\s+/g, ' ') + ' ' + b.periode + '.pdf');
  } catch (e) { pjInfoDlg(tt('Tidak dapat membuat PDF'), e.message); }
}

function sertBulSemuaSiap() {   // baris bulan yang dipilih: siap diterbitkan dan belum ada yang berstatus TERBIT
  return ((SRT.b && SRT.b.baris) || []).filter(function (b) { return b.siap && !(b.dokumen || []).some(function (x) { return x.status === 'TERBIT'; }); });
}
Object.assign(KAMUS, {'Terbitkan semua': 'Issue all', 'Akan menerbitkan': 'Will issue', 'sertifikat untuk bulan': 'certificates for the month', 'Berhasil': 'Succeeded', 'Gagal': 'Failed', 'Tidak ada yang gagal.': 'Nothing failed.', 'Selesai': 'Done'});
function sertBulSemuaDlg() {   // konfirmasi sebelum menerbitkan semua calon #1-#3 yang siap pada bulan ini
  if (SRT.sibuk) { return; }
  var siap = sertBulSemuaSiap(); if (!siap.length || !SRT.b) { return; }
  var daftar = siap.map(function (b) { return '#' + b.peringkat + ' ' + b.nama; }).join('; ');
  dlg('<h3>' + esc(tt('Terbitkan semua')) + '</h3><p class="m">' + esc(tt('Akan menerbitkan')) + ' ' + siap.length + ' ' + esc(tt('sertifikat untuk bulan')) + ' ' + esc(sertBlnUi(SRT.b.periode)) + ': ' + esc(daftar) + '.</p><p class="m">' + esc(tt('Nomor dikunci saat terbit dan tidak bisa diubah. Lanjutkan menerbitkan?')) + '</p><div class="srt-b"><button type="button" id="srtBulSemuaYa" onclick="sertBulSemuaJalan()">' + esc(tt('Ya, terbitkan')) + '</button><button type="button" class="s" onclick="tutupDlg()">' + esc(tt('Kembali')) + '</button></div>');
}
async function sertBulSemuaJalan() {   // menerbitkan semua calon #1-#3 yang siap pada bulan yang dipilih (satu panggilan ke server)
  if (SRT.sibuk) { return; }
  var siap = sertBulSemuaSiap(), periode = SRT.b && SRT.b.periode; if (!siap.length || !periode) { tutupDlg(); return; }
  SRT.sibuk = 'semua'; var bt = el('srtBulSemuaYa'); if (bt) { bt.disabled = true; bt.textContent = tt('Menerbitkan…'); }
  var r; try { r = await panggil('sertifikat_bulanan_terbitkan', {periode: periode}, {tanpaUlang: true}); } catch (e) { r = null; }
  SRT.sibuk = '';
  var h = r && r.data, gagal = (h && h.gagal) || [];
  SRW.d = null; sertSegarSenyap();   // Web 964: tanpa kerangka
  if (!r || r.kode_hasil !== 'OK') { pjInfoDlg(tt('Tidak dapat menerbitkan'), (h && h.alasan) || pesanHasil(r).teks); return; }
  var teks = tt('Berhasil') + ': ' + (siap.length - gagal.length) + '. ' + (gagal.length ? tt('Gagal') + ': ' + gagal.map(function (x) { return x.nama + ': ' + x.alasan; }).join('; ') : tt('Tidak ada yang gagal.'));
  pjInfoDlg(tt('Selesai'), teks);
}


/* ---------- CH-206: Daftar Nomor (Staff). Semua Staff melihat semua tim; tombol Tarik hanya untuk Staff pengampu dokumen itu (boleh_tarik dari server). Dokumen dicabut disembunyikan. ---------- */
Object.assign(KAMUS, {'Daftar Nomor': 'Number List', 'Cari nomor atau nama': 'Search number or name', 'dokumen': 'documents', 'dari': 'of', 'Semua dokumen yang masih berlaku. Tarik hanya untuk anggota yang kamu ampu.': 'All documents that are still valid. Withdraw only for members you supervise.', 'Belum ada dokumen yang terbit.': 'No documents have been issued yet.', 'Tidak ada yang cocok dengan filter.': 'Nothing matches the filters.', 'Semua jenis': 'All types', 'Semua penerima': 'All recipients', 'Semua tim': 'All teams', 'Semua peringkat': 'All ranks', 'Tanpa peringkat': 'No rank', 'Tahun sebelumnya': 'Previous year', 'Tahun berikutnya': 'Next year', 'Periode': 'Period', 'Penerima': 'Recipient', 'Tgl terbit': 'Issue date', 'Aksi': 'Action', 'Paklaring': 'Employment certificate'});
var SRD = {d: null, k: '', q: '', tampil: [], tahun: '', jenis: '', penerima: '', tim: '', peringkat: '', f: {nomor: [], jenis: [], penerima: [], ket: []}, ob: {k: 'tgl', a: -1}};   // d = data server; tampil = baris setelah filter
function sertJudulDaftar() { return tt(khStaff() ? 'Daftar Sertifikat' : 'Daftar Sertifikat & Raport'); }   // Web 988: WM: tabel memuat sertifikat dan Raport
function sertDaftarKode(x) { return /Raport/i.test(String(x.jenis)) ? 'RAPORT' : /Student/i.test(String(x.jenis)) ? 'STUDENT' : (/Paklaring/i.test(String(x.jenis)) ? 'PAKLARING' : 'BULANAN'); }   // server mengirim label teks, bukan kode
async function sertDaftarMuat() {
  if (!el('skpWadah')) { return; }
  sertDaftarTempel();
  var w = el('srdWadah'); if (!w) { return; }
  var nama = khStaff() ? 'sertifikat_semua_daftar_staff' : 'sertifikat_saya_daftar';
  var c = CA[caKunci(nama, {})];
  if (c && c.r && c.r.kode_hasil === 'OK') { SRD.d = c.r.data; sertDaftarGambar(); }
  else if (SRD.d) { sertDaftarGambar(); }
  else { w.innerHTML = sertDaftarKerangka(); }
  var r = await ambil(nama, {});
  if (!el('srdWadah') || SKP.jenis !== 'SERTIFIKAT') { return; }
  if (r.kode_hasil !== 'OK') { if (!SRD.d) { el('srdWadah').innerHTML = '<div class="kartu"><p class="m">' + esc(pesanHasil(r).teks) + '</p></div>'; } return; }
  var baru = JSON.stringify(r.data), tua = SRD.d ? JSON.stringify(SRD.d) : '';
  SRD.d = r.data; if (baru !== tua || !el('srdTb')) { sertDaftarGambar(); }
}
function sertDaftarSemuaBaris() {   // Web 987: untuk WM, Raport Bulanan (yang sudah di-Reveal) ikut sebagai baris tabel; tanpa nomor/tanggal terbit
  var b = (SRD.d && SRD.d.baris) || [];
  if (khStaff() || !SRS.r || !SRS.r.bulan) { return b; }
  var nm = (b[0] && b[0].nama) || (typeof SAYA !== 'undefined' && SAYA && SAYA.nama) || '', tm = (b[0] && b[0].tim_nama) || '';
  return b.concat(SRS.r.bulan.map(function (r, k) { return {raport: true, rk: k, id: 'raport-' + r.periode, nomor: '', kode: '', jenis: 'Raport Bulanan', nama: nm, tim_nama: tm, periode: r.periode, peringkat: r.peringkat || null, keterangan: r.label || '', ket_dari: r.dari_n || 0, skor: r.skor, tanggal_terbit: '', boleh_tarik: false}; }));
}
function sertDaftarThn(x) { var m = /^(\d{4})/.exec(String(x.periode || '')) || /^(\d{4})/.exec(String(x.tanggal_terbit || '')); return m ? m[1] : ''; }
function sertDaftarTahunList() { var t = {}; sertDaftarSemuaBaris().forEach(function (x) { var y = sertDaftarThn(x); if (y) { t[y] = 1; } }); return Object.keys(t).sort().reverse(); }
function sertDaftarUnik(k) { var t = {}, o = []; sertDaftarSemuaBaris().forEach(function (x) { var v = x[k]; if (v && !t[v]) { t[v] = 1; o.push(v); } }); return o.sort(function (a, b) { return a.localeCompare(b, 'id'); }); }
var SRD_IK = {
  feedback: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
  lihat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  unduh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="M7 11l5 5 5-5"/><path d="M5 21h14"/></svg>',
  riwayat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  tarik: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
  terbit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>'
};
function sertStaffSaya() {   // calon terbit selalu anggota tim Staff yang sedang login: pakai nama tim yang sama dengan baris dokumennya
  var b = (SRD.d && SRD.d.baris) || [], i;
  for (i = 0; i < b.length; i++) { if (b[i].boleh_tarik && b[i].tim_nama) { return b[i].tim_nama; } }
  return (typeof SAYA !== 'undefined' && SAYA && SAYA.nama) || '–';
}
Object.assign(KAMUS, {'Batalkan pembebasan': 'Cancel exemption', 'Final report dibebaskan': 'Final report waived'});
function sertTundaBaris() {   // calon Student/Paklaring yang belum terbit: tampil di tabel sebagai baris "Menunggu terbit"
  var o = [];
  ((SRT.d && SRT.d.baris) || []).forEach(function (b, i) {
    // Web 939: juga di jendela H-7 (terbit lebih awal). Web 932: Student yang masa magangnya sudah berakhir atau di jendela H-7 dan HANYA kurang final report tetap tampil, dengan tombol Bebaskan (Staff pengampu)
    var kurang = b.kurang || [], bebasSaja = b.jenis === 'STUDENT' && !b.siap && (!!b.berakhir || !!b.jendela) && !b.terlarang && kurang.length > 0 && kurang.every(function (k) { return /final report/.test(k); });
    if (sertAdaTerbit(b) || (!b.siap && !bebasSaja)) { return; }   // Web 929: hanya yang syaratnya lengkap (server: masa berakhir, final report, bukan Mundur/Lainnya)
    o.push({tunda: true, si: i, ganti: b.terbit_beda || null, bebas: bebasSaja, bebasAda: !!b.bebas, bebasBatal: !!b.bebas_batal, jendela: !!b.jendela, sisa: b.sisa_hari, nomor: '', kode: '', jenis: b.jenis === 'STUDENT' ? 'Sertifikat Student' : 'Paklaring', nama: b.nama, tim_nama: '', periode: ((b.isi && b.isi.mulai) || '') + '..' + ((b.isi && b.isi.selesai) || ''), siap: !!b.siap, kurang: kurang, pimpin: sertPimpinTeks(b), peringkat: null, keterangan: '', skor: null, tanggal_terbit: ''});
  });
  return o;
}
function sertDaftarSaring() {   // Web 968: filter kolom multi-pilih (SRD.f) + urutan (SRD.ob); baris calon terbit selalu paling atas, lalu yang sudah terbit (default: tanggal terbit terbaru)
  var q = String(SRD.q || '').toLowerCase(), F = SRD.f;
  var tunda = sertTundaBaris().filter(function (x) {
    if (F.jenis.length && F.jenis.indexOf(sertDaftarKode(x)) < 0) { return false; }
    if (F.penerima.length && F.penerima.indexOf(x.nama) < 0) { return false; }
    if (F.nomor.length) { return false; }
    if (F.ket.length && F.ket.indexOf('TANPA') < 0) { return false; }
    return !q || (x.nama || '').toLowerCase().indexOf(q) >= 0;
  });
  var biasa = sertDaftarSemuaBaris().filter(function (x) {
    if (SRD.tahun && sertDaftarThn(x) !== SRD.tahun) { return false; }
    if (F.jenis.length && F.jenis.indexOf(sertDaftarKode(x)) < 0) { return false; }
    if (F.penerima.length && F.penerima.indexOf(x.nama) < 0) { return false; }
    if (F.nomor.length && F.nomor.indexOf(x.nomor) < 0) { return false; }
    if (SRD.tim && x.tim_nama !== SRD.tim) { return false; }
    if (F.ket.length && F.ket.indexOf(x.peringkat ? String(x.peringkat) : 'TANPA') < 0) { return false; }
    return !q || ((x.nomor || '') + ' ' + (x.nama || '')).toLowerCase().indexOf(q) >= 0;
  });
  var kunci = {nomor: function (x) { return x.nomor; }, jenis: function (x) { return x.jenis; }, periode: function (x) { return x.periode; }, nama: function (x) { return x.nama; },
    ket: function (x) { return x.peringkat ? Number(x.peringkat) : null; }, skor: function (x) { return x.skor === null || x.skor === undefined || x.skor === '' ? null : Number(x.skor); }, tgl: function (x) { return x.tanggal_terbit || (x.raport ? x.periode + '-31' : ''); }};
  var kf = kunci[SRD.ob.k] || kunci.tgl, ar = SRD.ob.a || -1, bd = function (u, v) { return typeof u === 'number' && typeof v === 'number' ? u - v : String(u).localeCompare(String(v), 'id', {numeric: true}); };
  biasa.sort(function (x, y) {
    var u = kf(x), v = kf(y), un = u === null || u === undefined || u === '', vn = v === null || v === undefined || v === '';
    if (un !== vn) { return un ? 1 : -1; }   // kosong selalu di bawah
    var c = un ? 0 : bd(u, v); if (c) { return c * ar; }
    return bd(x.nomor || '', y.nomor || '') * ar;
  });
  SRD.nBiasa = biasa.length; SRD.nTunda = tunda.length;
  SRD.tampil = tunda.concat(biasa);
  return SRD.tampil;
}
function sertDaftarOpsi(daftar, pilih, labelKosong) {
  return '<option value="">' + esc(tt(labelKosong)) + '</option>' + daftar.map(function (p) {
    var v = Array.isArray(p) ? p[0] : p, l = Array.isArray(p) ? tt(p[1]) : p;
    return '<option value="' + esc(v) + '"' + (v === pilih ? ' selected' : '') + '>' + esc(l) + '</option>';
  }).join('');
}
function sertDaftarSel(kunci, label, opsi) { return '<select aria-label="' + esc(tt(label)) + '" onchange="sertDaftarSet(\'' + kunci + '\',this.value)">' + opsi + '</select>'; }
function sertKet(x) {   // keterangan tidak pernah kosong
  if (x.peringkat) { return '#' + x.peringkat + (x.keterangan ? ' ' + x.keterangan : ''); }
  return tt(x.jenis || '');
}
var SRD_BLN3 = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'], SRD_BLN3_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function srdBlnNama() { return BAHASA === 'en' ? SRD_BLN3_EN : SRD_BLN3; }   // Web 982: nama bulan mengikuti bahasa
function srdBln3(p) { var m = /^(\d{4})-(\d{2})$/.exec(String(p || '')); return m ? srdBlnNama()[Number(m[2]) - 1] + ' ' + m[1] : String(p || ''); }
function srdTgl3(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || '')); return m ? Number(m[3]) + ' ' + srdBlnNama()[Number(m[2]) - 1] + ' ' + m[1] : String(iso || '–'); }
function srdAksi(x, i) {   // tombol aksi satu baris
  if (x.tunda) { return (x.bebas ? '<button type="button" class="s" onclick="sertBebasBuka(' + x.si + ')">' + esc(tt('Bebaskan…')) + '</button>' : pfIkon('utama', tt(x.ganti ? 'Terbitkan ulang' : 'Terbitkan'), 'sertForm(' + x.si + ')', SRD_IK.terbit) + (x.bebasBatal ? pfIkon('', tt('Batalkan pembebasan'), 'sertBebasBatalBuka(' + x.si + ')', SRD_IK.tarik) : '')); }
  if (x.butuh_feedback) { return '<button type="button" class="s" onclick="fbForm()">' + esc(tt('Isi feedback')) + '</button>'; }
  if (x.raport) { return pfIkon('', tt('Pratinjau'), 'sertLihat(\'sertDaftarUnduh\',' + i + ')', SRD_IK.lihat) + pfIkon('utama', tt('Unduh'), 'SERT_LIHAT=false;sertDaftarUnduh(' + i + ')', SRD_IK.unduh); }
  return pfIkon('', tt('Pratinjau'), 'sertLihat(\'sertDaftarUnduh\',' + i + ')', SRD_IK.lihat) + pfIkon('utama', tt('Unduh'), 'SERT_LIHAT=false;sertDaftarUnduh(' + i + ')', SRD_IK.unduh) + (khStaff() ? pfIkon('', tt('Riwayat'), 'sertRiwayatDlg(' + i + ')', SRD_IK.riwayat) : '') + (khStaff() && x.feedback ? pfIkon('', tt('Feedback'), 'fbLihat(' + i + ')', SRD_IK.feedback) : '') + (x.boleh_tarik ? pfIkon('bahaya', tt('Tarik'), 'sertDaftarTarikDlg(' + i + ')', SRD_IK.tarik) : '') + (x.boleh_tarik && sertDaftarKode(x) === 'STUDENT' && sertSudahSelesai(x) && !x.versi_final ? pfIkon('', tt('Perbarui skor'), 'sertPerbaruiDlg(' + i + ')', SRD_IK.terbit) : '');
}
function srdPer(x) { return /^\d{4}-\d{2}$/.test(x.periode || '') ? srdBln3(x.periode) : (/^\d{4}-\d{2}-\d{2}\.\.\d{4}-\d{2}-\d{2}$/.test(x.periode || '') ? x.periode.split('..').map(srdTgl3).join(' – ') : (x.periode || '–')); }
function sertDaftarTabel() {   // isi tbody
  var b = SRD.tampil;
  if (!b.length) { return '<tr><td colspan="8" class="kiri" style="color:var(--m);padding:14px 18px">' + esc(tt(sertDaftarSemuaBaris().length ? 'Tidak ada yang cocok dengan filter.' : 'Belum ada dokumen yang terbit.')) + '</td></tr>'; }
  return b.map(function (x, i) {
    var per = /^\d{4}-\d{2}$/.test(x.periode || '') ? srdBln3(x.periode) : (/^\d{4}-\d{2}-\d{2}\.\.\d{4}-\d{2}-\d{2}$/.test(x.periode || '') ? x.periode.split('..').map(srdTgl3).join(' – ') : (x.periode || '–'));
    var sk = (x.skor !== null && x.skor !== undefined && x.skor !== '') ? String(x.skor).replace('.', ',') : '–';
    if (x.tunda) {
      return '<tr class="srd-tunda"><td class="kiri"><span class="srd-nn">' + esc(tt('Belum ada nomor')) + '</span></td><td class="kiri">' + esc(tt(x.jenis || '')) + '</td><td class="kiri">' + esc(per) + '</td><td class="kiri">' + esc(x.nama || '') + '<div class="m">' + esc(tt('Tim staff')) + ': ' + esc(sertStaffSaya()) + '</div></td>' +
        '<td class="kiri"><span class="pn-chip ' + (x.siap ? 'pn-k2' : 'pn-k1') + '">' + esc(tt(x.siap ? 'Siap diterbitkan' : 'Belum lengkap')) + '</span>' + (x.kurang.length ? '<div class="m">' + esc(x.kurang.join('; ')) + '</div>' : '') + (x.pimpin ? '<div class="m"><b>' + esc(x.pimpin) + '</b></div>' : '') + (x.ganti ? '<div class="m">' + esc(tt('Mengganti') + ' ' + x.ganti.nomor + ' · ' + tt('periode berubah sejak terbit')) + '</div>' : '') + (x.bebasAda ? '<div class="m">' + esc(tt('Final report dibebaskan')) + '</div>' : '') + (x.jendela ? '<div class="m">' + esc(tt('Terbit lebih awal') + ' · ' + (BAHASA === 'en' ? 'D-' : 'H-') + x.sisa + ' · ' + tt('skor dihitung sampai hari terbit')) + '</div>' : '') + '</td><td class="pt-c">–</td><td class="kiri">–</td>' +
        '<td class="kiri srd-ak">' + srdAksi(x, i) + '</td></tr>';
    }
    if (x.raport) {
      return '<tr><td class="kiri"><span class="srd-nn">–</span></td><td class="kiri">' + esc(tt('Raport Bulanan')) + '</td><td class="kiri">' + esc(per) + '</td><td class="kiri">' + esc(x.nama || '') + '<div class="m">' + esc(tt('Tim staff')) + ': ' + esc(x.tim_nama || '–') + '</div></td>' +
        '<td class="kiri">' + (x.peringkat ? pkLencana(x.peringkat) + ' ' : '') + esc(x.peringkat ? (x.keterangan || '') + (x.ket_dari ? ' · ' + tt('dari') + ' ' + x.ket_dari : '') : '–') + '</td><td class="pt-c"><b>' + esc(sk) + '</b></td><td class="kiri">–</td>' +
        '<td class="kiri srd-ak">' + srdAksi(x, i) + '</td></tr>';
    }
    return '<tr><td class="kiri"><b>' + esc(x.nomor) + '</b></td><td class="kiri">' + esc(tt(x.jenis || '')) + '</td><td class="kiri">' + esc(per) + '</td><td class="kiri">' + esc(x.nama || '') + '<div class="m">' + esc(tt('Tim staff')) + ': ' + esc(x.tim_nama || '–') + '</div></td>' +
      '<td class="kiri">' + (x.peringkat ? pkLencana(x.peringkat) + ' ' : '') + esc(x.peringkat ? (x.keterangan || '') : sertKet(x)) + '</td><td class="pt-c"><b>' + esc(sk) + '</b></td><td class="kiri">' + esc(srdTgl3(x.tanggal_terbit)) + '</td>' +
      '<td class="kiri srd-ak">' + srdAksi(x, i) + '</td></tr>';
  }).join('');
}
function sertDaftarRingkas() { return (SRD.nBiasa || 0) + ' ' + tt('dari') + ' ' + sertDaftarSemuaBaris().length + ' ' + tt('dokumen') + (SRD.nTunda ? ' · ' + SRD.nTunda + ' ' + tt('menunggu terbit') : ''); }
var SRD_KOL = ['Nomor', 'Jenis', 'Periode', 'Penerima', 'Keterangan', 'Skor', 'Tgl terbit', 'Aksi'];
var SRD_LEBAR = ['16%', '10%', '13%', '15%', '14%', '8%', '9%', '118px'];
var SRD_FUNNEL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h18l-7 8.5V20l-4-2v-4.5z"/></svg>';
function sertDaftarColgroup() { return '<colgroup>' + SRD_LEBAR.map(function (w, n) { if (n === 7 && khStaff()) { w = '224px'; } /* sampai 6 ikon aksi satu baris */ return '<col style="width:' + w + '">'; }).join('') + '</colgroup>'; }
function sertDaftarKerangka() {   // kerangka seukuran tabel asli (judul, header kolom, 8 baris); hanya bila belum ada cache
  var tr = '', i, th = SRD_KOL.map(function (h, n) { return '<th class="' + (n === 5 ? '' : 'kiri') + '">' + esc(tt(h)) + '</th>'; }).join('');
  for (i = 0; i < 8; i++) { tr += '<tr><td colspan="8" style="padding:8px 12px">' + skB('100%', 38, ';margin:0;border-radius:8px') + '</td></tr>'; }
  return '<div class="kartu pf pk-t" aria-busy="true"><div class="srd-sc"><table class="pf-t srd-t">' + sertDaftarColgroup() + '<thead><tr class="pf-jd"><th colspan="8"><div class="pf-jb"><h2>' + esc(sertJudulDaftar()) + '</h2></div></th></tr><tr class="pf-k">' + th + '</tr></thead><tbody>' + tr + '</tbody></table></div></div><span class="sr-only" role="status">' + esc(tt('Memuat…')) + '</span>';
}
function srdHf(label, daftar, aktif, fn) {   // filter di header kolom (seperti Excel): ikon corong, menu pilihan; corong menyala bila filter aktif
  var on = String(aktif || '') !== '', cur = daftar.filter(function (x) { return String(x[0]) === String(aktif || ''); })[0] || daftar[0];
  return '<div class="th-in"><span class="th-l">' + esc(tt(label)) + '</span><div class="dd hf' + (on ? ' on' : '') + '" data-fn="' + fn + '"><button type="button" class="dd-b hf-b" aria-haspopup="listbox" aria-expanded="false" aria-label="' + esc(tt('Filter')) + ' ' + esc(tt(label)) + '" title="' + esc(tt('Filter')) + ' ' + esc(tt(label)) + '" onclick="ddBuka(this)">' + SRD_FUNNEL + '<span class="dd-t" hidden>' + esc(cur[1]) + '</span></button><ul class="dd-l" role="listbox" aria-label="' + esc(tt(label)) + '" hidden>' +
    daftar.map(function (x) { return '<li role="option" tabindex="-1" data-v="' + esc(x[0]) + '" aria-selected="' + (String(x[0]) === String(cur[0]) ? 'true' : 'false') + '" onclick="ddPilih(this)"><span>' + esc(x[1]) + '</span></li>'; }).join('') + '</ul></div></div>';
}
/* Web 969: judul kolom bisa diklik untuk urut (panah ↑↓); ikon corong = filter multi-pilih (centang) di menu solid */
function srdOpsi(k) {
  if (k === 'jenis') { return [['BULANAN', tt('Sertifikat Bulanan')], ['STUDENT', tt('Sertifikat Student')], ['PAKLARING', 'Paklaring']].concat(khStaff() ? [] : [['RAPORT', tt('Raport Bulanan')]]); }
  if (k === 'ket') { return [['1', '#1 Squad of the Month'], ['2', '#2 Runner-up'], ['3', '#3 Third Place'], ['TANPA', tt('Tanpa peringkat')]]; }
  var t = {}, o = [], tambah = function (v) { if (v && !t[v]) { t[v] = 1; o.push([v, v]); } };
  sertDaftarSemuaBaris().forEach(function (x) { tambah(k === 'nomor' ? x.nomor : x.nama); });
  if (k === 'penerima') { sertTundaBaris().forEach(function (x) { tambah(x.nama); }); }
  return o.sort(function (a, b) { return String(a[0]).localeCompare(String(b[0]), 'id', {numeric: true}); });
}
function srdKolMenu(k, label, filter, kunciUrut) {   // k = kunci filter; kunciUrut = kunci urutan; semua di dalam satu menu
  var on = (filter && SRD.f[k] && SRD.f[k].length) || SRD.ob.k === kunciUrut && kunciUrut !== 'tgl', ar = SRD.ob.k === kunciUrut ? (SRD.ob.a > 0 ? '↑' : '↓') : '';
  return '<div class="th-in"><span class="th-l">' + esc(tt(label)) + '</span>' +
    '<div class="srd-mw" data-k="' + k + '" data-f="' + (filter ? 1 : 0) + '" data-u="' + kunciUrut + '"><button type="button" class="srd-mb' + (on ? ' on' : '') + '" aria-haspopup="true" aria-expanded="false" aria-label="' + esc(tt(filter ? 'Filter dan urutkan' : 'Urutkan')) + ' ' + esc(tt(label)) + '" title="' + esc(tt(filter ? 'Filter dan urutkan' : 'Urutkan')) + '" onclick="srdMBuka(this)">' + (filter ? SRD_FUNNEL : srdIkonUrut(kunciUrut)) + '</button></div></div>';
}
var SRD_SORT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4v16M4 16l4 4 4-4M16 20V4m-4 4l4-4 4 4"/></svg>';
var SRD_UP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
var SRD_DN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>';
function srdIkonUrut(u) { var a = SRD.ob.k === u ? SRD.ob.a : 0; return a > 0 ? SRD_UP : (a < 0 ? SRD_DN : SRD_SORT); }   // kolom urut-saja: ikon ↑↓ bila tidak dipilih, satu panah bila dipilih
function srdUrutTeks(u, a) {
  var t = u === 'tgl' || u === 'periode' ? (a > 0 ? 'Terlama → terbaru' : 'Terbaru → terlama') : (u === 'skor' || u === 'ket' ? (a > 0 ? 'Terendah → tertinggi' : 'Tertinggi → terendah') : (a > 0 ? 'A → Z' : 'Z → A'));
  return tt(t);
}
function srdMenuEl() { var m = el('srdMenu'); if (!m) { m = document.createElement('div'); m.id = 'srdMenu'; m.className = 'srd-mn'; m.hidden = true; document.body.appendChild(m); } return m; }
function srdMTutup() { var m = el('srdMenu'); if (m) { m.hidden = true; m.removeAttribute('data-k'); } Array.prototype.forEach.call(document.querySelectorAll('.srd-mb[aria-expanded="true"]'), function (b) { b.setAttribute('aria-expanded', 'false'); }); }
function srdMBuka(b) {
  var m = srdMenuEl(), w = b.parentNode, k = w.getAttribute('data-k'), u = w.getAttribute('data-u'), f = w.getAttribute('data-f') === '1', sama = !m.hidden && m.getAttribute('data-k') === k; srdMTutup(); if (sama) { return; }
  var cur = SRD.ob.k === u ? SRD.ob.a : 0, h = '<div class="srd-ms"><button type="button" class="' + (cur < 0 ? 'on' : '') + '" onclick="srdUrut(\'' + u + '\',-1)">' + esc(srdUrutTeks(u, -1)) + '</button><button type="button" class="' + (cur > 0 ? 'on' : '') + '" onclick="srdUrut(\'' + u + '\',1)">' + esc(srdUrutTeks(u, 1)) + '</button></div>';
  if (f) {
    var o = srdOpsi(k), pilih = SRD.f[k];
    h += '<input type="search" class="srd-mq" placeholder="' + esc(tt('Cari…')) + '" aria-label="' + esc(tt('Cari…')) + '" oninput="srdMCari(this)"><div class="srd-mx"><button type="button" onclick="srdMSemua(true)">' + esc(tt('Pilih semua')) + '</button><button type="button" onclick="srdMSemua(false)">' + esc(tt('Hapus pilihan')) + '</button></div><div class="srd-ml">' +
      o.map(function (x) { return '<label class="srd-ck"><input type="checkbox" data-v="' + esc(x[0]) + '"' + (pilih.indexOf(String(x[0])) >= 0 ? ' checked' : '') + ' onchange="srdMCek(this)"><span>' + esc(x[1]) + '</span></label>'; }).join('') + '</div>';
  }
  m.innerHTML = h; m.setAttribute('data-k', k); m.hidden = false; b.setAttribute('aria-expanded', 'true');
  var r = b.getBoundingClientRect(); m.style.top = (r.bottom + 6) + 'px'; m.style.left = Math.max(8, Math.min(r.left, window.innerWidth - 240)) + 'px';
}
document.addEventListener('click', function (e) { if (e.target.closest && !e.target.closest('.srd-mw') && !e.target.closest('#srdMenu')) { srdMTutup(); } });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { srdMTutup(); } });
window.addEventListener('scroll', function (e) { var t = e && e.target; if (t && t.nodeType === 1 && t.closest && t.closest('#srdMenu')) { return; } srdMTutup(); }, true);   // Web 978: gulir DI DALAM menu kolom tidak menutupnya
function srdMCari(inp) { var q = inp.value.toLowerCase(); Array.prototype.forEach.call(inp.parentNode.querySelectorAll('.srd-ck'), function (l) { l.hidden = !!q && l.textContent.toLowerCase().indexOf(q) < 0; }); }
function srdTerap() {   // hanya isi tabel, ringkasan, dan penanda header yang diperbarui (menu tidak tertutup)
  if (!SRD.d || !el('srdTb')) { return; }
  sertDaftarSaring(); el('srdTb').innerHTML = sertDaftarTabel(); if (el('srdRingkas')) { el('srdRingkas').textContent = sertDaftarRingkas(); }
  srdHpIsi();
  Array.prototype.forEach.call(document.querySelectorAll('.srd-mw'), function (w) { var kk = w.getAttribute('data-k'), uu = w.getAttribute('data-u'); w.querySelector('.srd-mb').classList.toggle('on', (w.getAttribute('data-f') === '1' && SRD.f[kk].length > 0) || (SRD.ob.k === uu && uu !== 'tgl')); });
  Array.prototype.forEach.call(document.querySelectorAll('.srd-mw[data-f="0"] .srd-mb'), function (bt) { bt.innerHTML = srdIkonUrut(bt.parentNode.getAttribute('data-u')); });
}
function srdMCek(cb) { var m = el('srdMenu'), k = m.getAttribute('data-k'), v = cb.getAttribute('data-v'), a = SRD.f[k], i = a.indexOf(v); if (cb.checked && i < 0) { a.push(v); } if (!cb.checked && i >= 0) { a.splice(i, 1); } srdTerap(); }
function srdMSemua(pilih) {
  var m = el('srdMenu'), k = m.getAttribute('data-k'), a = [];
  Array.prototype.forEach.call(m.querySelectorAll('.srd-ck'), function (l) { var c = l.querySelector('input'); if (!l.hidden) { c.checked = pilih; } if (c.checked) { a.push(c.getAttribute('data-v')); } });
  SRD.f[k] = a; srdTerap();
}
function srdUrut(u, a) {   // pilih arah urut; memilih yang sama lagi = kembali ke bawaan (tanggal terbit terbaru)
  SRD.ob = (SRD.ob.k === u && SRD.ob.a === a) ? {k: 'tgl', a: -1} : {k: u, a: a};
  srdTerap(); var m = el('srdMenu'); if (m && !m.hidden) { var bt = document.querySelector('.srd-mw[data-k="' + m.getAttribute('data-k') + '"] .srd-mb'); if (bt) { srdMTutup(); } }
}
/* Web 1240: HP - kartu per dokumen + satu tombol Filter (lembar bawah). Desktop tetap tabel. */
function srdKartu() {
  var b = SRD.tampil;
  if (!b.length) { return '<div class="kartu"><p class="m">' + esc(tt(sertDaftarSemuaBaris().length ? 'Tidak ada yang cocok dengan filter.' : 'Belum ada dokumen yang terbit.')) + '</p></div>'; }
  return b.map(function (x, i) {
    var sk = (x.skor !== null && x.skor !== undefined && x.skor !== '') ? String(x.skor).replace('.', ',') : '';
    var meta = esc(tt(x.jenis || '')) + ' · ' + esc(srdPer(x));
    var bawah = x.tunda ? '<span class="pn-chip ' + (x.siap ? 'pn-k2' : 'pn-k1') + '">' + esc(tt(x.siap ? 'Siap diterbitkan' : 'Belum lengkap')) + '</span>' : (x.peringkat ? '<span class="srm-pk">' + pkLencana(x.peringkat) + ' ' + esc(x.keterangan || '') + '</span>' : '');
    var cat = x.tunda ? [x.kurang.join('; '), x.pimpin, x.ganti ? tt('Mengganti') + ' ' + x.ganti.nomor + ' · ' + tt('periode berubah sejak terbit') : '', x.bebasAda ? tt('Final report dibebaskan') : '', x.jendela ? tt('Terbit lebih awal') + ' · ' + (BAHASA === 'en' ? 'D-' : 'H-') + x.sisa + ' · ' + tt('skor dihitung sampai hari terbit') : ''].filter(Boolean) : [];
    return '<div class="kartu srm-k' + (x.tunda ? ' tunda' : '') + '"><div class="srm-a"><b>' + esc(x.nama || '') + '</b>' + (sk ? '<span class="srm-sk">' + esc(sk) + '</span>' : '') + '</div>' +
      (x.raport ? '' : '<div class="' + (x.tunda ? 'srd-nn' : 'srm-no') + '">' + esc(x.tunda ? tt('Belum ada nomor') : x.nomor) + '</div>') +
      '<div class="m">' + meta + '</div><div class="m">' + esc(tt('Tim staff')) + ': ' + esc(x.tunda ? sertStaffSaya() : (x.tim_nama || '–')) + (x.tunda || x.raport ? '' : ' · ' + esc(tt('Tgl terbit')) + ' ' + esc(srdTgl3(x.tanggal_terbit))) + '</div>' +
      (cat.length ? cat.map(function (c) { return '<div class="m">' + esc(c) + '</div>'; }).join('') : '') +
      '<div class="srm-b">' + bawah + '<span class="grow"></span><span class="srm-ak">' + srdAksi(x, i) + '</span></div></div>';
  }).join('');
}
function srdJumlahFilter() {
  var th = sertDaftarTahunList();
  return (SRD.f.jenis.length ? 1 : 0) + (SRD.f.ket.length ? 1 : 0) + (SRD.f.nomor.length || SRD.f.penerima.length ? 1 : 0) + (SRD.tim ? 1 : 0) + (th.length && SRD.tahun !== th[0] ? 1 : 0) + (SRD.ob.k !== 'tgl' || SRD.ob.a !== -1 ? 1 : 0);
}
function srdHpIsi() {
  var n = srdJumlahFilter(), k = el('srmList'); if (!k) { return; }
  k.innerHTML = srdKartu(); el('srmRingkas').textContent = sertDaftarRingkas();
  el('srmFn').textContent = n || ''; el('srmFn').hidden = !n;
}
function srdLembarTutup() { var m = el('srmSheet'); if (m) { m.remove(); } }
function srdLembar() {
  var m = el('srmSheet');
  if (!m) { m = document.createElement('div'); m.id = 'srmSheet'; m.className = 'srm-s'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', tt('Filter')); m.onclick = function (e) { if (e.target === m) { srdLembarTutup(); } }; document.body.appendChild(m); }
  var pil = function (daftar, aktif, fn) { return '<div class="srm-pl">' + daftar.map(function (x) { var on = aktif(x[0]); return '<button type="button" class="' + (on ? 'on' : '') + '" aria-pressed="' + (on ? 'true' : 'false') + '" data-v="' + esc(x[0]) + '" onclick="' + fn + '(this.getAttribute(\'data-v\'))">' + esc(x[1]) + '</button>'; }).join('') + '</div>'; };
  var multi = function (k) { return function (v) { return v ? SRD.f[k].indexOf(v) >= 0 : !SRD.f[k].length; }; };
  var tim = sertDaftarUnik('tim_nama').map(function (v) { return [v, v]; }), gulir = m.firstChild ? m.firstChild.scrollTop : 0;
  m.innerHTML = '<div class="srm-l"><div class="srm-h"><h3>' + esc(tt('Filter')) + '</h3><button type="button" class="srm-rs" onclick="srdHpUlang()">' + esc(tt('Atur ulang')) + '</button></div>' +
    '<h4>' + esc(tt('Jenis')) + '</h4>' + pil([['', tt('Semua')]].concat(srdOpsi('jenis')), multi('jenis'), 'srdHpJenis') +
    (khStaff() && tim.length ? '<h4>' + esc(tt('Tim staff')) + '</h4>' + pil([['', tt('Semua tim')]].concat(tim), function (v) { return SRD.tim === v; }, 'srdHpTim') : '') +
    '<h4>' + esc(tt('Peringkat')) + '</h4>' + pil([['', tt('Semua')], ['1', '#1'], ['2', '#2'], ['3', '#3'], ['TANPA', tt('Tanpa peringkat')]], multi('ket'), 'srdHpKet') +
    '<h4>' + esc(tt('Tahun')) + '</h4>' + pil(sertDaftarTahunList().map(function (y) { return [y, y]; }), function (v) { return SRD.tahun === v; }, 'srdHpTahun') +
    '<h4>' + esc(tt('Urutkan')) + '</h4>' + pil([['tgl', tt('Terbaru')], ['nomor', tt('Nomor')], ['nama', tt('Nama')]], function (v) { return SRD.ob.k === v; }, 'srdHpUrut') +
    '<button type="button" class="srm-ok" onclick="srdLembarTutup()">' + esc(tt('Tampilkan') + ' ' + SRD.tampil.length + ' ' + tt('dokumen')) + '</button></div>';
  m.firstChild.scrollTop = gulir;
}
function srdHpTerap() { sertDaftarGambar(); srdLembar(); }
function srdHpMulti(k, v) { var a = SRD.f[k], i = a.indexOf(v); if (!v) { SRD.f[k] = []; } else if (i < 0) { a.push(v); } else { a.splice(i, 1); } srdHpTerap(); }
function srdHpJenis(v) { srdHpMulti('jenis', v); }
function srdHpKet(v) { srdHpMulti('ket', v); }
function srdHpTim(v) { SRD.tim = v; srdHpTerap(); }
function srdHpTahun(v) { SRD.tahun = v; srdHpTerap(); }
function srdHpUrut(v) { SRD.ob = {k: v, a: v === 'tgl' ? -1 : 1}; srdHpTerap(); }
function srdHpUlang() { SRD.f = {nomor: [], jenis: [], penerima: [], ket: []}; SRD.ob = {k: 'tgl', a: -1}; SRD.tim = ''; SRD.tahun = ''; srdHpTerap(); }
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { srdLembarTutup(); } });
function sertDaftarGambar() {
  var w = el('srdWadah'), d = SRD.d; if (!w || !d) { return; }
  var daftarTahun = sertDaftarTahunList();
  if (daftarTahun.indexOf(SRD.tahun) < 0) { SRD.tahun = daftarTahun.length ? daftarTahun[0] : ''; }
  sertDaftarSaring();
  var idx = daftarTahun.indexOf(SRD.tahun), uk = function (k) { return sertDaftarUnik(k).map(function (v) { return [v, v]; }); }, sm = tt('Semua');
  var tim = '<span class="pt-kel"><span class="pt-lb">' + esc(tt('Tim staff')) + ':</span>' + ddHtml(tt('Tim staff'), [['', tt('Semua tim')]].concat(uk('tim_nama')), SRD.tim, 'srdPTim') + '</span>';
  var cari = '<span class="srd-cw"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input id="srdQ" type="search" value="' + esc(SRD.q) + '" placeholder="' + esc(tt('Cari nomor atau nama')) + '" aria-label="' + esc(tt('Cari nomor atau nama')) + '" oninput="sertDaftarCari(this.value)" class="srd-cari"></span>';
  var pager = '<span class="pt-kel"><span class="pt-lb">' + esc(tt('Tahun')) + ':</span>' + ddHtml(tt('Tahun'), daftarTahun.length ? daftarTahun.map(function (y) { return [y, y]; }) : [['', '–']], SRD.tahun, 'srdPTahun') + '</span>';   // Web 967: pemilih tahun berupa dropdown
  var KOL_K = ['nomor', 'jenis', 'periode', 'nama', 'ket', 'skor', 'tgl'], KOL_F = {nomor: 1, jenis: 1, nama: 1, ket: 1}   /* kolom lain: menu hanya berisi urutan */, hf = {};
  KOL_K.forEach(function (kk, n) { hf[n] = srdKolMenu(kk === 'nama' ? 'penerima' : kk, SRD_KOL[n], !!KOL_F[kk], kk); });
  var th = SRD_KOL.map(function (h, n) { return '<th class="' + (n === 5 ? '' : 'kiri') + (hf[n] ? ' hf-th' : '') + '">' + (hf[n] || esc(tt(h))) + '</th>'; }).join('');
  var fokus = document.activeElement && document.activeElement.id === 'srmQ';
  var hp = '<div class="srm"><div class="srm-jd"><h2>' + esc(sertJudulDaftar()) + '</h2>' + sertSemuaTombol().replace(' id="srtBulSemua"', '') + '</div><div class="srm-f">' + cari.replace('id="srdQ"', 'id="srmQ"') +
    '<button type="button" class="srm-fb" onclick="srdLembar()">' + SRD_FUNNEL + '<span>' + esc(tt('Filter')) + '</span><i id="srmFn" hidden></i></button></div><div id="srmList"></div><p class="m" id="srmRingkas"></p></div>';
  w.innerHTML = '<div class="kartu pf pk-t"><div class="srd-hd"><table class="pf-t srd-t">' + sertDaftarColgroup() + '<thead><tr class="pf-jd"><th colspan="8"><div class="pf-jb"><h2>' + esc(sertJudulDaftar()) + '</h2>' + sertSemuaTombol() + '<span class="grow"></span>' + cari + '<span class="pt-sp" aria-hidden="true">|</span>' + (khStaff() ? tim + '<span class="pt-sp" aria-hidden="true">|</span>' : '') + pager + '</div></th></tr><tr class="pf-k">' + th + '</tr></thead></table></div><div class="srd-sc"><table class="pf-t srd-t srd-bd">' + sertDaftarColgroup() + '<tbody id="srdTb">' + sertDaftarTabel() + '</tbody></table></div>' +
    '<p class="m" id="srdRingkas" style="padding:8px 18px 12px;margin:0">' + esc(sertDaftarRingkas()) + '</p></div>' + hp;
  srdHpIsi();
  if (fokus) { var q = el('srmQ'); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
}
async function sertDaftarUnduh(i, ringkas) {   // unduh PDF dari tabel: Student/Paklaring lewat jalur lengkap, bulanan lewat salinan beku di server
  var x = SRD.tampil[i]; if (!x || x.tunda) { return; }
  if (x.butuh_feedback) { fbForm(); return; }
  if (x.kode_ringkas && ringkas === undefined) { sertPilihUnduh('sertDaftarUnduh(' + i); return; }   // Sertifikat Penelitian: pilih Lengkap/Ringkas dulu
  sertPvBuka();
  if (x.raport) { return sertRaportUnduh(x.rk); }
  var jk = sertDaftarKode(x), b = (SRT.d && SRT.d.baris) || [], a, j, kd = ringkas ? x.kode_ringkas : x.kode;
  if (jk !== 'BULANAN') { for (a = 0; a < b.length; a++) { for (j = 0; j < (b[a].dokumen || []).length; j++) { if (b[a].dokumen[j].id === x.id) { return sertUnduh(a, j, !!ringkas); } } } }
  if (!kd) { pjInfoDlg(tt('Tidak dapat membuat PDF'), tt('Kode dokumen belum tersedia. Segarkan halaman lalu coba lagi.')); return; }
  var r = null; try { r = await panggil('sertifikat_verifikasi', {kode: kd}); } catch (e) { r = null; }
  if (!r || r.kode_hasil !== 'OK' || !r.data || r.data.status !== 'TERBIT' || !r.data.salinan) { pjInfoDlg(tt('Tidak dapat membuat PDF'), tt('Catatan dokumen ini tidak cocok dengan hash. PDF tidak dibuat.')); return; }
  try {
    var v = r.data, doc = await sertPdf({jenis: v.jenis, isi: v.isi, nomor: v.nomor, kode: kd, tanggal_terbit: v.tanggal_terbit, kota: (v.penanda[0] || {}).kota || '', group: '', penanda: v.penanda, penerbit: v.penerbit});
    var nm2 = sertNamaBerkas(jk, v.nama); sertKeluar(doc, ringkas ? nm2.replace(/\.pdf$/, ' Ringkas.pdf') : nm2);
  } catch (e) { pjInfoDlg(tt('Tidak dapat membuat PDF'), e.message); }
}
function sertSemuaTombol() {   // Terbitkan semua (sertifikat bulanan siap terbit, bulan terpilih) di judul tabel; hanya bila ada
  var n = sertBulSemuaSiap().length, p = SRT.b && SRT.b.periode;
  return n ? '<button type="button" id="srtBulSemua" class="srd-semua" onclick="sertBulSemuaDlg()">' + esc(tt('Terbitkan semua')) + (p ? ' · ' + esc(sertBlnUi(p)) : '') + ' (' + n + ')</button>' : '';
}
function sertDaftarSet(k, v) { SRD[k] = v; sertDaftarGambar(); }
function srdPJenis(v) { sertDaftarSet('jenis', v); } function srdPTim(v) { sertDaftarSet('tim', v); } function srdPPenerima(v) { sertDaftarSet('penerima', v); } function srdPPeringkat(v) { sertDaftarSet('peringkat', v); }
function srdPTahun(v) { SRD.tahun = v; sertDaftarGambar(); }
function sertDaftarGeser(d) { var l = sertDaftarTahunList(), i = l.indexOf(SRD.tahun) + d; if (i < 0 || i >= l.length) { return; } SRD.tahun = l[i]; sertDaftarGambar(); }
function sertDaftarCari(v) { SRD.q = String(v || ''); if (!SRD.d || !el('srdTb')) { return; } sertDaftarSaring(); el('srdTb').innerHTML = sertDaftarTabel(); if (el('srdRingkas')) { el('srdRingkas').textContent = sertDaftarRingkas(); } srdHpIsi(); }
function sertSudahSelesai(x) { var m = /\.\.(\d{4}-\d{2}-\d{2})$/.exec(String(x.periode || '')); return !!m && m[1] < new Date(Date.now() + 7 * 3600000).toISOString().substring(0, 10); }
function sertPerbaruiDlg(i) {
  var x = SRD.tampil[i]; if (!x) { return; }
  dlg('<h3>' + esc(tt('Perbarui skor (versi final)')) + '</h3><p class="m">' + esc(x.nomor) + ' · ' + esc(x.nama || '') + '</p><p class="m">' + esc(tt('Skor, jumlah bulan, dan Raport diambil ulang dari data terbaru. Nomor dan QR tetap sama; versi lama disimpan sebagai riwayat. Versi final juga dibuat otomatis beberapa hari setelah periode selesai.')) + '</p><div class="galat" id="sfGalat"></div>' +
    '<div class="srt-b"><button type="button" id="sfBPerbarui" onclick="sertPerbarui(' + i + ')">' + esc(tt('Perbarui skor')) + '</button><button type="button" class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button></div>');
}
async function sertPerbarui(i) {
  var x = SRD.tampil[i]; if (!x) { return; }
  el('sfBPerbarui').disabled = true; el('sfGalat').textContent = '';
  var r = await tulisAman('sertifikat_perbarui', {id: x.id}, {batasMs: 120000}), m = pesanHasil(r);   // Web 979: batas tunggu 120 dtk (dulu 40 dtk memicu kirim ulang); server mengenali kirim ulang (A_206 1.3)
  if (m.ok) { tutupDlg(); sertSetelahPerbarui(); } else { el('sfGalat').textContent = m.teks; el('sfBPerbarui').disabled = false; }
}
Object.assign(KAMUS, {'Terbit lebih awal': 'Issued early', 'skor dihitung sampai hari terbit': 'score counted up to issue date', 'Perbarui skor': 'Update score', 'Perbarui skor (versi final)': 'Update score (final version)', 'Skor, jumlah bulan, dan Raport diambil ulang dari data terbaru. Nomor dan QR tetap sama; versi lama disimpan sebagai riwayat. Versi final juga dibuat otomatis beberapa hari setelah periode selesai.': 'Score, month count and Raport are re-pulled from the latest data. Number and QR stay the same; the old version is kept as history. A final version is also created automatically a few days after the period ends.'});
function sertDaftarTarikDlg(i) {
  var x = SRD.tampil[i]; if (!x || !x.boleh_tarik) { return; }
  dlg('<h3>' + esc(tt('Tarik dokumen')) + '</h3><p class="m">' + esc(x.nomor) + ' · ' + esc(x.nama || '') + '</p><p class="m">' + esc(tt('Dokumen yang ditarik tidak berlaku lagi dan halaman verifikasinya menampilkan Dicabut. Nomornya bisa dipakai lagi oleh dokumen pengganti.')) + '</p>' +
    '<label for="sfAlasan">' + esc(tt('Alasan')) + ' <span>*</span></label><textarea id="sfAlasan" rows="3" maxlength="300" style="width:100%"></textarea><div class="galat" id="sfGalat"></div>' +
    '<div class="srt-b"><button type="button" id="sfBTarik" onclick="sertDaftarTarik(' + i + ')">' + esc(tt('Tarik dokumen')) + '</button><button type="button" class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button></div>');
}
/* Web 964: setelah terbit: HANYA tambah satu dokumen ke daftar yang sudah tampil (tanpa kerangka, tanpa kosongkan). Baris calon langsung hilang, baris terbit langsung muncul; data segar dibaca senyap di latar. */
function sertSetelahTerbit(d, jenis, personId, nama, masa, tanggal, gantiId) {
  SRW.d = null;
  var JL = {STUDENT: 'Sertifikat Student', PAKLARING: 'Paklaring', BULANAN: 'Sertifikat Bulanan'};
  var dok = {id: d.id, nomor: d.nomor, kode: d.kode, kode_ringkas: d.kode_ringkas || '', status: 'TERBIT', masa_peran: masa, tanggal_terbit: tanggal || ''};
  [jenis === 'BULANAN' ? SRT.b : SRT.d].forEach(function (D) {
    if (!D || !D.baris) { return; }
    D.baris.forEach(function (b) {
      if (b.person_id !== personId || (jenis !== 'BULANAN' && b.jenis !== jenis)) { return; }
      b.dokumen = (b.dokumen || []).map(function (x) { if (gantiId && x.id === gantiId) { x.status = 'DICABUT'; } return x; });
      b.dokumen.push(dok); b.terbit_beda = null;
    });
  });
  if (SRD.d && SRD.d.baris) {
    var tim = ''; SRD.d.baris.forEach(function (x) { if (!tim && x.nama === nama && x.tim_nama) { tim = x.tim_nama; } });
    if (!tim) { try { tim = sertStaffSaya() || ''; } catch (e) {} }
    if (gantiId) { SRD.d.baris = SRD.d.baris.filter(function (x) { return x.id !== gantiId; }); }
    SRD.d.baris.unshift({id: d.id, nomor: d.nomor, kode: d.kode, kode_ringkas: d.kode_ringkas || '', jenis: JL[jenis] || jenis, nama: nama, tim_nama: tim, periode: masa, peringkat: null, keterangan: '', skor: null, tanggal_terbit: tanggal || '', penanda: [], boleh_tarik: true});
    SRD.d.jumlah = SRD.d.baris.length;
  }
  try { if (el('srdWadah') && SRD.d) { sertDaftarGambar(); } } catch (e) {}
  sertSegarSenyap();
}
/* Web 964: setelah tarik dokumen: daftar TIDAK dikosongkan (tanpa kerangka). Baris dicabut langsung hilang dari daftar terbit dan baris calon langsung muncul bila syaratnya lengkap; data segar dibaca senyap di latar. */
function sertSetelahTarik(id) {
  SRW.d = null;
  if (SRD.d && SRD.d.baris) { SRD.d.baris = SRD.d.baris.filter(function (r) { return r.id !== id; }); }
  if (SRT.d && SRT.d.baris) { SRT.d.baris.forEach(function (b) { (b.dokumen || []).forEach(function (d) { if (d.id === id) { d.status = 'DICABUT'; if (b.bebas) { b.bebas_batal = true; } } }); }); }   // Web 976: Student yang dibebaskan langsung boleh dibatalkan pembebasannya setelah sertifikat ditarik (server menyusul)
  if (SRT.b && SRT.b.baris) { SRT.b.baris.forEach(function (b) { (b.dokumen || []).forEach(function (d) { if (d.id === id) { d.status = 'DICABUT'; } }); }); }
  try { if (el('srdWadah') && SRD.d) { sertDaftarGambar(); } } catch (e) {}
  sertSegarSenyap();
}
function sertSetelahPerbarui() {   // Web 979: baris TIDAK dihapus (dulu memakai rutin Tarik sehingga baris sempat hilang); data segar dibaca senyap
  SRW.d = null; sertSegarSenyap();
}
async function sertSegarSenyap() {
  var L = {langsung: true};
  try {
    var rs = await Promise.all([ambil('sertifikat_semua_daftar_staff', {}, L), ambil('sertifikat_daftar', {}, L), ambil('sertifikat_bulanan_daftar', SRT.bp ? {periode: SRT.bp} : {}, L), ambil('sertifikat_riwayat_semua', {}, L)]);
    if (rs[3] && rs[3].kode_hasil === 'OK') { SRW.d = rs[3].data; }   // Web 980: Riwayat ikut disegarkan di latar, jadi saat dibuka sudah terbaru
    if (!el('skpWadah') || SKP.jenis !== 'SERTIFIKAT') { return; }
    var a = rs[0], b = rs[1], c = rs[2], ubah = false;
    if (a && a.kode_hasil === 'OK') { SRD.d = a.data; ubah = true; }
    if (b && b.kode_hasil === 'OK') { SRT.d = b.data; ubah = true; }
    if (c && c.kode_hasil === 'OK' && SRT.b) { SRT.b = c.data; }
    if (ubah && el('srdWadah')) { sertDaftarGambar(); }
  } catch (e) {}
}
async function sertDaftarTarik(i) {
  var x = SRD.tampil[i]; if (!x) { return; }
  var al = (el('sfAlasan').value || '').trim();
  if (al.length < 5) { el('sfGalat').textContent = tt('Isi alasan minimal 5 huruf.'); return; }
  el('sfBTarik').disabled = true; el('sfGalat').textContent = '';
  var r = await tulisAman('sertifikat_cabut', {id: x.id, alasan: al}), m = pesanHasil(r);
  if (!m.ok && /tidak berstatus TERBIT/i.test(m.teks)) { m = {ok: true}; }   // Web 943: penarikan sudah tercatat (jawaban pertama lambat, percobaan ulang ditolak): anggap berhasil
  if (m.ok) { tutupDlg(); sertSetelahTarik(x.id); } else { el('sfGalat').textContent = m.teks; el('sfBTarik').disabled = false; }
}
(function () {
  if (document.getElementById('srdCss')) { return; }
  var s = document.createElement('style'); s.id = 'srdCss';
  s.textContent = '.srd-f{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px}' +
    '.srd-f select,.srd-f input[type=search]{min-height:40px;border-radius:12px;padding:0 10px;border:1px solid var(--line);background:var(--glass,#fff);color:var(--t);font:inherit;max-width:100%}' +
    '.srd-f input[type=search]{flex:1 1 220px}' +
    '.srd-yr{display:inline-flex;align-items:center;gap:2px;border-radius:15px;padding:2px 4px;border:1px solid var(--line)}' +
    '.srd-yr button{min-width:36px;min-height:36px;border:0;background:transparent;cursor:pointer;color:var(--t);font-size:18px}' +
    '.srd-yr button:disabled{opacity:.35;cursor:default}.srd-yr b{min-width:52px;text-align:center}' +
    '.srd-w{overflow-x:auto}.srd-t{width:100%;border-collapse:collapse;font-size:13px;min-width:680px}' +
    '.srd-t th,.srd-t td{padding:8px 10px;border-bottom:1px solid var(--line);text-align:left;vertical-align:middle;white-space:nowrap}' +
    '.srd-t th{font-weight:700;opacity:.85}.srd-t .num{text-align:right}';
  document.head.appendChild(s);
})();

/* ---------- CH-207: Daftar Nomor digabung ke tab Sertifikat; tombol Riwayat per baris (data preload + cache) ---------- */
Object.assign(KAMUS, {'Riwayat': 'History', 'Riwayat dokumen': 'Document history', 'Belum ada riwayat.': 'No history yet.', 'Dicabut pada': 'Withdrawn on', 'Alasan pencabutan': 'Withdrawal reason', 'Memuat…': 'Loading…', 'Memperbarui…': 'Updating…'});
var SRW = {d: null};   // d = riwayat semua dokumen (sertifikat_riwayat_semua), TERBIT dan DICABUT
function sertBarHtml() {   // bilah atas: pilih bulan + Terbitkan semua + Student/Paklaring
  var d = SRT.b, h = '<div id="srtBar" class="kartu srt-bar">';
  if (!d) { return ''; }
  var siap = sertBulSemuaSiap(), tunda = (d.baris || []).filter(function (b) { return !b.siap && !(b.dokumen || []).some(function (x) { return x.status === 'TERBIT'; }); });
  if (!(d.tersedia || []).length || (!siap.length && !tunda.length)) { return ''; }   // bilah hanya muncul bila ada yang perlu diterbitkan
  var opsi = (d.tersedia || []).map(function (p) { return '<option value="' + esc(p) + '"' + (p === d.periode ? ' selected' : '') + '>' + esc(sertBlnUi(p)) + '</option>'; }).join('');
  h += '<div class="sk-hd" style="margin:0"><b>' + esc(tt('Terbitkan sertifikat bulanan')) + '</b><span class="sk-sp"></span>' +
    (opsi ? '<label class="m" for="srtBulPil" style="margin-right:6px">' + esc(tt('Bulan')) + '</label><select id="srtBulPil" onchange="sertBulMuat(this.value)">' + opsi + '</select>' : '') +
    (siap.length ? '<button type="button" id="srtBulSemua" onclick="sertBulSemuaDlg()">' + esc(tt('Terbitkan semua')) + ' (' + siap.length + ')</button>' : '') +
    '</div>';
  if (tunda.length) { h += '<p class="m" style="margin:6px 0 0">' + esc(tt('Belum lengkap')) + ': ' + esc(tunda.map(function (b) { return '#' + b.peringkat + ' ' + b.nama + ((b.kurang && b.kurang.length) ? ' (' + b.kurang.join('; ') + ')' : ''); }).join(' · ')) + '</p>'; }
  return h + '</div>';
}
function sertGambar() {
  var w = el('skpWadah'); if (!w) { return; }
  SRT.sub = 'BULANAN';
  w.innerHTML = '<div id="srdWadah"></div>';
  if (SRD.d) { sertDaftarGambar(); } else { sertDaftarMuat(); }
}
function sertDaftarTempel() { var s = el('skpWadah'); if (!s || el('srdWadah') || SRT.sub === 'SELESAI') { return; } s.insertAdjacentHTML('beforeend', '<div id="srdWadah" style="margin-top:12px"></div>'); }
function sertJam(t) { var m = /(\d{2}:\d{2})/.exec(String(t || '')); return m ? m[1] + ' WIB' : ''; }
Object.assign(KAMUS, {'Terbitkan sertifikat': 'Issue certificates', 'Student / Paklaring': 'Student / Termination letter', 'Kembali ke daftar': 'Back to list', 'Semua sertifikat bulan ini sudah terbit.': 'All certificates this month are issued.', 'Keterangan': 'Description', 'Daftar Sertifikat': 'Certificate List', 'Filter': 'Filter', 'Tim staff': 'Staff team', 'Terbitkan sertifikat bulanan': 'Issue monthly certificates', 'Menunggu terbit': 'awaiting issue', 'Belum ada nomor': 'No number yet', 'Unduh': 'Download', 'Kode dokumen belum tersedia. Segarkan halaman lalu coba lagi.': 'Document code not available yet. Refresh the page and try again.'});
function sertRiwayatBaris(x) {   // dokumen orang yang sama DAN jenis yang sama dengan baris yang ditekan (TERBIT dan DICABUT)
  var baris = (SRW.d && SRW.d.baris) || [], me = null;
  baris.forEach(function (r) { if (!me && r.id === x.id) { me = r; } });
  return me ? baris.filter(function (r) { return r.person_id === me.person_id && r.jenis === me.jenis; }) : [];
}
function sertRiwayatIsi(x) {   // garis waktu seperti riwayat Project: per tanggal, terbaru di atas, dengan jam
  var w = el('srwIsi'); if (!w || !SRW.d) { return; }
  var b = sertRiwayatBaris(x);
  if (!b.length) { w.innerHTML = '<p class="m">' + esc(tt('Belum ada riwayat.')) + '</p>'; return; }
  var ev = [];
  b.forEach(function (r) {
    var per = /^\d{4}-\d{2}$/.test(r.periode || '') ? sertBlnUi(r.periode) : (/^\d{4}-\d{2}-\d{2}\.\.\d{4}-\d{2}-\d{2}$/.test(r.periode || '') ? r.periode.split('..').map(sertTglUi).join(' – ') : (r.periode || ''));
    var wt = String(r.waktu_terbit || r.tanggal_terbit || '').replace(' ', 'T'), wc = String(r.dicabut_pada || '').replace(' ', 'T');
    ev.push({w: wt, k: 'terbit', judul: tt('Terbit'), nomor: r.nomor, per: per, alasan: ''});
    (r.perbarui || []).forEach(function (u) { ev.push({w: String(u.waktu || '').replace(' ', 'T'), k: 'perbarui', judul: tt(u.sebab === 'PROJECT' ? 'Project diperbarui' : 'Skor diperbarui') + (u.versi ? ' (' + tt('versi') + ' ' + u.versi + ')' : ''), nomor: r.nomor, per: per, alasan: ''}); });
    if (r.status === 'DICABUT') { ev.push({w: wc || wt, k: 'cabut', judul: tt('Dicabut'), nomor: r.nomor, per: per, alasan: r.alasan_cabut || ''}); }
  });
  ev.sort(function (a, c) { return a.w < c.w ? 1 : (a.w > c.w ? -1 : (a.k === c.k ? 0 : (a.k === 'cabut' ? -1 : 1))); });
  var grup = [], idx = {};
  ev.forEach(function (e) { var t = e.w.substring(0, 10); if (!Object.prototype.hasOwnProperty.call(idx, t)) { idx[t] = grup.length; grup.push({t: t, ev: []}); } grup[idx[t]].ev.push(e); });
  w.innerHTML = '<ol class="pj-tl">' + grup.map(function (g, gi) {
    return '<li class="pj-dg"><div class="pj-dgt">' + esc(g.t ? sertTglUi(g.t) : '–') + '</div><ol class="pj-dgl">' + g.ev.map(function (e, ei) {
      var akhir = gi === grup.length - 1 && ei === g.ev.length - 1, jam = sertJam(e.w);
      return '<li class="pj-te srw-' + e.k + (akhir ? ' pj-tlast' : '') + '"><div class="pj-tk"><i></i></div><div class="pj-tc"><b class="srw-j">' + esc(e.judul) + (jam ? ' <span class="srw-jam">· ' + esc(jam) + '</span>' : '') + '</b><div class="srw-n">' + esc(e.nomor) + '</div>' + (e.per ? '<div class="m">' + esc(e.per) + '</div>' : '') + (e.alasan ? '<div class="m pj-ww">' + esc(tt('Alasan pencabutan')) + ': ' + esc(e.alasan) + '</div>' : '') + '</div></li>';
    }).join('') + '</ol></li>';
  }).join('') + '</ol>';
}
async function sertRiwayatSegar(x) {   // data dari cache tampil seketika; lalu diperbarui dari server di latar
  var w = el('srwIsi');
  try {
    var r = await ambil('sertifikat_riwayat_semua', {});
    if (r && r.kode_hasil === 'OK') { SRW.d = r.data; sertRiwayatIsi(x); }
    var mu = el('srwMuat'); if (mu) { mu.remove(); }
    else if (w && !SRW.d) { w.innerHTML = '<p class="galat">' + esc(tt('Riwayat belum bisa dimuat.')) + ' ' + esc(pesanHasil(r).teks) + '</p>'; }
  } catch (e) { if (w && !SRW.d) { w.innerHTML = '<p class="galat">' + esc(tt('Riwayat belum bisa dimuat.')) + ' ' + esc(e.message || '') + '</p>'; } }
}
function sertRiwayatDlg(i) {
  var x = SRD.tampil[i]; if (!x) { return; }
  dlg('<h3>' + esc(tt('Riwayat dokumen')) + '</h3><p class="m">' + esc(x.nama || '') + ' · ' + esc(tt(x.jenis || '')) + '</p><div id="srwIsi"><p class="m">' + esc(tt('Memuat…')) + '</p></div><div class="srt-b"><button type="button" class="s" onclick="tutupDlg()">' + esc(tt('Tutup')) + '</button></div>');
  var c = CA[caKunci('sertifikat_riwayat_semua', {})];
  if (c && c.r && c.r.kode_hasil === 'OK') { SRW.d = c.r.data; }
  sertRiwayatIsi(x);
  var wm = el('srwIsi'); if (wm && SRW.d) { wm.insertAdjacentHTML('afterbegin', '<p class="m" id="srwMuat">' + esc(tt('Memperbarui…')) + '</p>'); }   // Web 980: penanda saat data dari cache sedang disegarkan
  sertRiwayatSegar(x);
}

// Web 932: Staff membebaskan syarat final report dari Daftar Sertifikat (dialog sama dengan Tim Saya, server bebas_tandai)
function sertBebasBatalBuka(i) {   // Web 936: Staff yang membebaskan dapat membatalkan dari tab ini (juga untuk Student yang sudah Inactive), selama Sertifikat belum terbit
  var b = (SRT.d && SRT.d.baris || [])[i]; if (!b || !b.person_id || !b.bebas_batal) { return; }
  bbBatalDialog({id: b.person_id, nama: b.nama});
}
function sertBebasBuka(i) {
  var b = (SRT.d && SRT.d.baris || [])[i]; if (!b || !b.person_id) { return; }
  bbDialog({id: b.person_id, nama: b.nama}, '');
}

/* ===== Web 940 (CH-211): Laporan Magang untuk Student (Modul 24, M24-BR-16..19).
   Pintu: kartu di Beranda (aktif dan Inactive), baris di Profil, tautan notifikasi N-87/N-89. Halaman penuh 'laporan_magang' tidak ada di menu bawah (menu Beranda/Profil tetap menyala).
   Data: lapmag_saya (cache menu + pra-muat; awalan 'lapmag' = kelompok kerja). Tulis: lapmag_berkas_tambah/hapus, lapmag_ajukan, lapmag_perpanjangan_ajukan; baca berkas: lapmag_unduh (lewat pjLihatBerkas/pjUnduhBerkas). ===== */
var LM = {d: null, tolak: false, sibuk: false, galat: '', ketukan: ''};
var LM_LANGKAH = ['Siapkan berkas', 'Ajukan', 'Ditinjau Staff', 'Disetujui'];
function lmPeran() { return !!SAYA && MODE !== 'ADMINISTRATOR' && ((SAYA.roles || []).indexOf('WM_STUDENT') >= 0 || SAYA.status === 'INACTIVE'); }
function lmCache() { var e = CA[caKunci('lapmag_saya', {})]; return (e && e.r && e.r.kode_hasil === 'OK') ? e.r.data : null; }
function lmAda(d) { return !!d && !!d.sudah_dibuka && !(d.final_lain && (d.final_lain.project_completed || d.final_lain.dibebaskan)); }
function lmSelisih(a, b) { var x = String(a).split('-'), y = String(b).split('-'); return Math.round((Date.UTC(+x[0], x[1] - 1, +x[2]) - Date.UTC(+y[0], y[1] - 1, +y[2])) / 864e5); }
function lmPil(d) {
  if (d.status === 'DISETUJUI') { return ['p-ok', 'Disetujui']; }
  if (d.status === 'DIAJUKAN') { return ['p-off', 'Menunggu tinjauan']; }
  if (d.tingkat === 'TERLAMBAT_BERAT') { return ['p-bad', 'Terlambat berat']; }
  if (d.tingkat === 'TERLAMBAT') { return ['p-wait', 'Terlambat']; }
  if (d.status === 'DIKEMBALIKAN') { return ['p-wait', 'Perlu revisi']; }
  return ['p-off', 'Draf'];
}
function lmInfo(d) {   // {label, nilai, sub, telat}
  if (d.status === 'DISETUJUI') { return {label: 'Selesai', nilai: 'Disetujui', sub: 'Syarat final report terpenuhi.', telat: false}; }
  if (d.status === 'DIAJUKAN') { return {label: 'Sedang ditinjau', nilai: 'Menunggu Staff', sub: 'Hitungan batas berhenti selama laporan ditinjau.', telat: false}; }
  var label = d.fase === 'REVISI' ? 'Batas revisi' : 'Batas pengajuan', nilai = d.batas ? tglPendek(d.batas) : '–', sub = '', telat = false;
  if (d.hari_lewat > 0) { sub = (d.tingkat === 'TERLAMBAT_BERAT' ? 'Terlambat berat ' : 'Terlambat ') + d.hari_lewat + ' hari'; telat = true; }
  else if (d.batas) { var n = lmSelisih(d.batas, rkIsoHariIni()); sub = n > 0 ? 'Sisa ' + n + ' hari' : 'Batas hari ini'; }
  return {label: label, nilai: nilai, sub: sub, telat: telat};
}
function lmLangkahHtml(d) {
  var cur = d.status === 'DISETUJUI' ? 5 : (d.status === 'DIAJUKAN' ? 3 : 1), h = '<div class="lm-stp" role="list">';
  LM_LANGKAH.forEach(function (n, i) {
    var no = i + 1, sel = no < cur, aktif = no === cur;
    h += '<div class="lm-st' + (sel ? ' sel' : '') + (aktif ? ' aktif' : '') + '" role="listitem"' + (aktif ? ' aria-current="step"' : '') + '>' + (no > 1 ? '<i class="lm-ln' + (no <= cur ? ' sel' : '') + '"></i>' : '') +
      '<span class="lm-dot">' + (sel ? '&#10003;' : no) + '</span><span class="lm-sn">' + esc(tt(n)) + '</span></div>';
  });
  return h + '</div>';
}
function lmPeriode(d) { return tt('Masa magang') + ' ' + tglPendek(d.masa.mulai) + ' ' + tt('s.d.') + ' ' + tglPendek(d.masa.selesai); }
/* Web 1186 (CH-247): Leader Project yang belum selesai diberi tahu Laporan Magang bisa jadi tidak diperlukan, beserta Project yang dipimpin. */
function lmDipimpinHtml(d) {
  var l = (d && d.final_lain && d.final_lain.dipimpin) || [];
  if (!l.some(function (x) { return x.status !== 'COMPLETED'; })) { return ''; }
  var ok = d.status === 'DISETUJUI';
  return '<div class="pita lm-pimpin" role="note"><div><b>' + esc(tt(ok ? 'Ini bukan Laporan Akhir Project; Project masih berjalan.' : 'Ini bukan laporan Project.')) + '</b></div>' + (ok ? '' : '<div>' + esc(tt('Kalau kamu terlibat di minimal 1 Project yang sudah Selesai, Laporan Magang tidak diperlukan.')) + '</div>') + '<div class="cap">' + esc(tt('Project yang kamu pimpin')) + '</div>' +
    l.map(function (x) { return '<div class="lm-pp"><b>' + esc(x.nama) + '</b>' + '<span class="lm-pa">' + pjChipX(PJ_STATUS, x.status) + (x.id ? '<button type="button" class="s lm-mini" onclick="lmBukaProject(\'' + esc(x.id) + '\')">' + esc(tt('Buka Project')) + '</button>' : '') + '</span></div>'; }).join('') + '</div>';
}
function lmBukaProject(id) { PJ.id = id; PJ.det = null; PJ.ren = null; buka('project'); }
function lmKartuBeranda(d) {
  if (!lmAda(d) || (d.status === 'DISETUJUI' && !lmDipimpinHtml(d))) { return ''; }
  var p = lmPil(d), f = lmInfo(d);
  return '<div class="kartu lm-k"><div class="lm-kh"><div style="min-width:0"><h3 style="margin:0">' + esc(tt('Laporan Magang')) + '</h3><div class="cap">' + esc(lmPeriode(d)) + '</div></div><span class="pill ' + p[0] + '">' + esc(tt(p[1])) + '</span></div>' + lmLangkahHtml(d) + lmDipimpinHtml(d) +
    '<div class="lm-kb"><div style="min-width:0"><div class="lm-nilai">' + esc(f.nilai) + '</div><div class="cap' + (f.telat ? ' lm-tl' : '') + '">' + esc(tt(f.label) + (f.sub ? ' · ' + tt(f.sub) : '')) + '</div></div><button type="button" onclick="lmBuka()">' + esc(tt('Buka')) + '</button></div></div>';
}
function lmSlot() { return '<div id="lmBeranda">' + ((lmPeran() && !LM.tolak) ? lmKartuBeranda(lmCache()) : '') + '</div>'; }
async function lmBerandaInit() {
  if (!lmPeran() || LM.tolak) { return; }
  var r = await ambil('lapmag_saya', {}, {cache: true, senyap: true});
  if (r.kode_hasil === 'DITOLAK') { LM.tolak = true; return; }
  if (r.kode_hasil !== 'OK') { return; }
  var s = el('lmBeranda'); if (!s) { return; }
  var h = lmKartuBeranda(r.data); if (s.innerHTML !== h) { s.innerHTML = h; }
}
function lmProfSlot() { var d = (lmPeran() && !LM.tolak) ? lmCache() : null; return '<div id="lmProfBaris">' + (lmAda(d) ? lmProfBaris(d) : '') + '</div>'; }
function lmProfBaris(d) {
  var p = lmPil(d), f = lmInfo(d);
  return '<div class="baris" onclick="lmBuka()"><div class="grow">' + esc(tt('Laporan Magang')) + '<div class="cap">' + esc(d.status === 'DISETUJUI' ? tt('Disetujui') : tt(f.label) + ' ' + f.nilai) + '</div></div><span class="pill ' + p[0] + '">' + esc(tt(p[1])) + '</span><span aria-hidden="true">›</span></div>';
}
async function lmProfInit() {
  if (!lmPeran() || LM.tolak) { return; }
  var r = await ambil('lapmag_saya', {}, {cache: true, senyap: true});
  if (r.kode_hasil === 'DITOLAK') { LM.tolak = true; return; }
  if (r.kode_hasil !== 'OK') { return; }
  var s = el('lmProfBaris'); if (!s) { return; }
  var h = lmAda(r.data) ? lmProfBaris(r.data) : ''; if (s.innerHTML !== h) { s.innerHTML = h; }
}
function lmBuka() { if (HAL !== 'laporan_magang') { DARI_BARIS = true; ASAL = HAL; ASAL_Y = window.scrollY || 0; } buka('laporan_magang'); }
function lmKembali() { ASAL = ASAL || 'beranda'; kembaliAsal(); }
function lmRangka() {
  var dot = [1, 2, 3, 4].map(function () { return '<div style="flex:1">' + skB('28px', 28, ';border-radius:50%;margin:0 auto') + skB('70%', 10, ';margin:8px auto 0') + '</div>'; }).join('');
  return skKartu(skB('40%', 20) + skB('56%', 12, ';margin-top:6px') + '<div style="display:flex;gap:10px;margin-top:16px">' + dot + '</div>') +
    '<div class="lm-grid"><div>' + skKartu(skB('30%', 12) + skB('50%', 28, ';margin:8px 0') + skB('40%', 12)) + skKartu(skB('44%', 18) + skB('86%', 12, ';margin-top:8px') + skB('64%', 12, ';margin-top:6px')) + '</div>' + skKartu(skB('44%', 18) + skBaris() + skBaris() + skB('100%', 78, ';border-radius:18px;margin-top:10px')) + '</div>';
}
function lmIsiHtml(d) {
  var h = '<div class="lm-kembali"><button type="button" class="s" onclick="lmKembali()">‹ ' + esc(tt('Kembali')) + '</button></div>';
  if (!lmAda(d)) {
    var f0 = d && d.final_lain || {}, t = f0.project_completed ? 'Project kamu sudah COMPLETED, jadi Laporan Magang tidak diperlukan.' : (f0.dibebaskan ? 'Syarat final report kamu dibebaskan oleh Staff pengampu, jadi Laporan Magang tidak diperlukan.' : (d && d.buka_mulai ? 'Laporan Magang baru dapat dikirim mulai ' + tglPendek(d.buka_mulai) + '.' : 'Laporan Magang belum tersedia untuk akun ini.'));
    return h + '<div class="kartu"><h3>' + esc(tt('Laporan Magang')) + '</h3><p class="m">' + esc(tt(t)) + '</p></div>';
  }
  var p = lmPil(d), f = lmInfo(d), ed = d.boleh_ubah;
  h += '<div class="kartu"><div class="lm-kh"><div style="min-width:0"><div class="cap">' + esc(lmPeriode(d)) + '</div></div><span class="pill ' + p[0] + '">' + esc(tt(p[1])) + '</span></div>' + lmLangkahHtml(d) + '</div>';
  h += lmDipimpinHtml(d);
  h += '<div class="lm-grid"><div class="lm-kol">';
  h += '<div class="kartu"><div class="cap">' + esc(tt(f.label)) + '</div><div class="lm-nilai lm-besar">' + esc(f.nilai) + '</div>' + (f.sub ? '<div class="' + (f.telat ? 'lm-tl' : 'm') + '">' + esc(tt(f.sub)) + '</div>' : '') + '<div class="cap" style="margin-top:6px">' + esc(tt('Keterlambatan tidak memengaruhi skor dan tidak ada sanksi.')) + '</div></div>';
  if (d.status === 'DIKEMBALIKAN' && d.catatan) { h += '<div class="pita" role="status"><b>' + esc(tt('Catatan Staff pengampu')) + '</b><div style="margin-top:3px">' + esc(d.catatan) + '</div></div>'; }
  if (d.status === 'BELUM_DIAJUKAN' || d.status === 'DIKEMBALIKAN' || (d.perpanjangan || []).length) { h += lmPerpHtml(d); }
  h += '</div><div class="kartu lm-berkas"><h3>' + esc(tt('Berkas laporan')) + ' <span class="cap">(' + d.jumlah_berkas + ' ' + esc(tt('dari')) + ' ' + d.maks.berkas + ')</span></h3>';
  if (!d.berkas.length) { h += '<p class="m">' + esc(tt('Belum ada berkas.')) + '</p>'; }
  d.berkas.forEach(function (b) {
    var q = '{bid:' + pjQ(b.bid) + ',lampiran_id:' + pjQ(b.bid) + '}';
    h += '<div class="lm-fi"><span class="pj-ex">' + esc((pjEkstensi(b.nama) || 'file').toUpperCase()) + '</span><div class="lm-fn"><div class="lm-fnm" title="' + esc(b.nama) + '">' + esc(b.nama) + '</div><div class="cap">' + esc(pjUk(b.ukuran)) + '</div></div>' +
      '<button type="button" class="s lm-mini" onclick="pjLihatBerkas(\'lapmag_unduh\',' + q + ',this)">' + esc(tt('Lihat')) + '</button><button type="button" class="s lm-mini" onclick="pjUnduhBerkas(\'lapmag_unduh\',' + q + ',this)">' + esc(tt('Unduh')) + '</button>' +
      (ed ? '<button type="button" class="s lm-mini dg" onclick="lmHapusBuka(' + pjQ(b.bid) + ')">' + esc(tt('Hapus')) + '</button>' : '') + '</div>';
  });
  if (ed) {
    h += '<label class="lm-drop" id="lmDrop" ondragover="event.preventDefault();this.classList.add(\'seret\')" ondragleave="this.classList.remove(\'seret\')" ondrop="event.preventDefault();this.classList.remove(\'seret\');lmUnggah(Array.prototype.slice.call(event.dataTransfer.files))">' +
      '<input type="file" id="lmBerkas" multiple accept=".pdf,.docx,.xlsx,.pptx,.csv,.jpg,.jpeg,.png" onchange="lmPilih(this)"><b>' + esc(tt('Tarik berkas ke sini atau pilih berkas')) + '</b><span class="cap">' + esc(tt('PDF, Word, Excel, PowerPoint, CSV, atau gambar. Maksimal 20 MB per berkas, total 50 MB.')) + '</span></label>';
  }
  h += '<div class="cap" id="lmProg" role="status"></div><div class="galat" id="lmGalat" role="alert">' + esc(LM.galat) + '</div>';
  if (ed) { h += '<button type="button" id="lmAjukan" style="width:100%" onclick="lmAjukanBuka()">' + esc(tt(d.status === 'DIKEMBALIKAN' ? 'Ajukan revisi' : 'Ajukan laporan')) + '</button>'; }
  h += '</div></div>';
  return h;
}
function lmPerpHtml(d) {
  var h = '<div class="kartu"><h3>' + esc(tt('Perpanjangan waktu')) + '</h3>';
  (d.perpanjangan || []).forEach(function (x) {
    var k = {MENUNGGU: ['p-wait', 'Menunggu Staff'], DISETUJUI: ['p-ok', 'Disetujui'], DITOLAK: ['p-bad', 'Ditolak']}[x.status] || ['p-off', x.status];
    h += '<div class="lm-pp"><div style="flex:1;min-width:0"><b>+' + x.hari + ' ' + esc(tt('hari')) + '</b> <span class="cap">' + esc(tt(x.jenis === 'REVISI' ? 'revisi' : 'pengajuan')) + '</span><div class="cap">' + esc(x.alasan) + '</div>' + (x.catatan_putusan ? '<div class="cap">' + esc(tt('Catatan Staff') + ': ' + x.catatan_putusan) + '</div>' : '') + '</div><span class="pill ' + k[0] + '">' + esc(tt(k[1])) + '</span></div>';
  });
  if (d.boleh_perpanjang) { h += '<button type="button" class="s" onclick="lmPerpBuka()">' + esc(tt('Minta perpanjangan') + ' ' + d.hari_perpanjangan + ' ' + tt('hari')) + '</button>'; }
  else if (!(d.perpanjangan || []).length) { h += '<p class="m">' + esc(tt('Belum ada permintaan perpanjangan.')) + '</p>'; }
  return h + '</div>';
}
function lmGambar(d) {
  if (HAL !== 'laporan_magang') { return; }
  LM.d = d; el('isi').innerHTML = kepala('Laporan Magang') + lmIsiHtml(d);
}
async function tampilLaporanMagang() {
  if (LM.sibuk) { return; }
  var h0 = kepala('Laporan Magang'), c = lmCache();
  if (c) { lmGambar(c); } else { el('isi').innerHTML = h0 + lmRangka(); }
  var r = await ambil('lapmag_saya', {}, {langsung: true, senyap: !!c});   // layar ini selalu membaca segar di latar (cache hanya untuk gambar pertama)
  if (HAL !== 'laporan_magang' || LM.sibuk) { return; }
  if (r.kode_hasil === 'DITOLAK') { LM.tolak = true; LM.d = null; el('isi').innerHTML = h0 + '<div class="lm-kembali"><button type="button" class="s" onclick="lmKembali()">‹ ' + esc(tt('Kembali')) + '</button></div><div class="kartu"><h3>' + esc(tt('Laporan Magang')) + '</h3><p class="m">' + esc((r.data && r.data.alasan) || tt('Laporan Magang hanya untuk Student.')) + '</p></div>'; return; }
  if (r.kode_hasil !== 'OK') { if (!c) { el('isi').innerHTML = h0 + galatBox(r); } return; }
  if (!c || JSON.stringify(c) !== JSON.stringify(r.data)) { lmGambar(r.data); }
}
async function lmSegar(pesan) {
  LM.galat = pesan || '';
  var r = await ambil('lapmag_saya', {}, {langsung: true, senyap: true});
  if (r.kode_hasil === 'OK') { lmGambar(r.data); } else if (el('lmGalat')) { el('lmGalat').textContent = pesan || pesanHasil(r).teks; }
}
function lmGalatTampil(t) { LM.galat = t; var g = el('lmGalat'); if (g) { g.textContent = t; } }
function lmPilih(inp) { var fs = Array.prototype.slice.call(inp.files || []); inp.value = ''; if (fs.length) { lmUnggah(fs); } }
async function lmUnggah(fs) {
  var d = LM.d; if (!d || !d.boleh_ubah || LM.sibuk || !fs.length) { return; }
  lmGalatTampil('');
  var sisa = d.maks.berkas - d.jumlah_berkas;
  if (fs.length > sisa) { lmGalatTampil(tt('Maksimal') + ' ' + d.maks.berkas + ' ' + tt('berkas per laporan') + '. ' + tt('Sisa tempat') + ': ' + Math.max(0, sisa) + '.'); return; }
  var tot = d.total_ukuran || 0, i, e;
  for (i = 0; i < fs.length; i++) { e = pjBerkasCek(fs[i], false); if (e) { lmGalatTampil(fs[i].name + ': ' + e); return; } tot += fs[i].size; }
  if (tot > d.maks.total) { lmGalatTampil(tt('Total ukuran berkas laporan maksimal') + ' ' + Math.round(d.maks.total / 1048576) + ' MB.'); return; }
  LM.sibuk = true; var dr = el('lmDrop'), pr = el('lmProg'), gagal = '';
  if (dr) { dr.classList.add('sibuk'); }
  for (i = 0; i < fs.length; i++) {
    if (pr) { pr.textContent = tt('Mengunggah') + ' ' + (i + 1) + ' ' + tt('dari') + ' ' + fs.length + ': ' + fs[i].name + '…'; }
    var r, data = {nama_berkas: fs[i].name, tipe_mime: PJ_MIME_EXT[pjEkstensi(fs[i].name)], kode_ketukan: uuid()};
    try { data.isi_base64 = await pjBacaBerkas(fs[i]); r = await panggil('lapmag_berkas_tambah', data, {batasMs: 170000, tanpaUlang: true}); }
    catch (x) { r = {kode_hasil: 'GALAT_JARINGAN', data: {alasan: x.message === 'baca' ? tt('Berkas tidak dapat dibaca.') : x.message}}; }
    if (r.kode_hasil !== 'OK' && r.kode_hasil !== 'SUDAH_TERCATAT') { gagal = fs[i].name + ': ' + (r.kode_hasil === 'GALAT_JARINGAN' ? tt('Unggahan terputus atau terlalu lama. Cek jaringan lalu coba lagi.') : pesanHasil(r).teks); break; }
  }
  LM.sibuk = false;
  await lmSegar(gagal);
}
function lmHapusBuka(bid) {
  var b = ((LM.d && LM.d.berkas) || []).filter(function (x) { return x.bid === bid; })[0]; if (!b) { return; }
  LM.ketukan = uuid();
  dlg('<h3>' + esc(tt('Buang berkas?')) + '</h3><p class="m">' + esc(b.nama) + '</p><div class="galat" id="lmDGalat" role="alert"></div><button id="lmKirim" class="dg" onclick="lmAksi(\'lapmag_berkas_hapus\',{bid:' + pjQ(bid) + '})">' + esc(tt('Ya, buang')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
}
function lmAjukanBuka() {
  var d = LM.d; if (!d || !d.boleh_ubah) { return; }
  if (!d.jumlah_berkas) { lmGalatTampil(tt('Tambahkan minimal satu berkas dulu.')); return; }
  LM.ketukan = uuid();
  var rev = d.status === 'DIKEMBALIKAN', f = lmInfo(d);
  var pimpin = ((d.final_lain && d.final_lain.dipimpin) || []).some(function (x) { return x.status !== 'COMPLETED'; });
  dlg('<h3>' + esc(tt(rev ? 'Ajukan revisi laporan?' : 'Ajukan laporan?')) + '</h3>' + (pimpin ? '<div class="pita" role="alert"><b>' + esc(tt('Ini bukan laporan Project.')) + '</b><div class="cap">' + esc(tt('Laporan Akhir Project diunggah di halaman Project.')) + '</div></div>' : '') + '<p class="m">' + esc(tt('Setelah diajukan, berkas tidak bisa diubah sampai Staff pengampu menyetujui atau mengembalikan laporan. Hitungan batas berhenti selama laporan ditinjau.')) + '</p>' +
    (f.telat ? '<p class="m">' + esc(tt(f.sub) + '. ' + tt('Tidak ada sanksi dan tidak memengaruhi skor.')) + '</p>' : '') +
    '<div class="galat" id="lmDGalat" role="alert"></div><button id="lmKirim" onclick="lmAksi(\'lapmag_ajukan\',{})">' + esc(tt('Ajukan')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
}
function lmPerpBuka() {
  var d = LM.d; if (!d || !d.boleh_perpanjang) { return; }
  LM.ketukan = uuid();
  dlg('<h3>' + esc(tt('Minta perpanjangan')) + ' ' + d.hari_perpanjangan + ' ' + esc(tt('hari')) + '</h3><p class="m">' + esc(tt('Staff pengampu akan memutuskan. Permintaan boleh diajukan lagi bila masih perlu.')) + '</p><label for="lmAlasan">' + esc(tt('Alasan')) + ' <span>*</span></label><textarea id="lmAlasan" rows="3" maxlength="1000"></textarea>' +
    '<div class="galat" id="lmDGalat" role="alert"></div><button id="lmKirim" onclick="lmPerpKirim()">' + esc(tt('Kirim permintaan')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
  var a = el('lmAlasan'); if (a) { a.focus(); }
}
function lmPerpKirim() {
  var a = (el('lmAlasan').value || '').trim();
  if (a.length < 5) { el('lmDGalat').textContent = tt('Alasan wajib diisi (minimal 5 huruf).'); el('lmAlasan').focus(); return; }
  lmAksi('lapmag_perpanjangan_ajukan', {alasan: a});
}
async function lmAksi(aksi, data) {
  var b = el('lmKirim'), g = el('lmDGalat'), t0 = b ? b.textContent : ''; if (b) { b.disabled = true; b.classList.add('sibuk'); } if (g) { g.textContent = ''; }
  data.kode_ketukan = LM.ketukan; var r;
  try { r = await panggil(aksi, data, {tanpaUlang: true}); } catch (e) { r = {kode_hasil: 'GALAT_JARINGAN', data: {alasan: e.message}}; }
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); await lmSegar(''); return; }
  if (b) { b.disabled = false; b.classList.remove('sibuk'); b.textContent = t0; }
  if (g) { g.textContent = pesanHasil(r).teks; }
  if (r.kode_hasil !== 'GALAT_JARINGAN') { LM.ketukan = uuid(); }
}
Object.assign(KAMUS, {'Penerima': 'Recipient', 'Periode': 'Period', 'Kode verifikasi': 'Verification code', 'Jenis': 'Type', 'Pratinjau': 'Preview', 'Unduh PDF': 'Download PDF'});
Object.assign(KAMUS, {"Alasan wajib diisi (minimal 5 huruf).": "A reason is required (at least 5 letters).", "Bebaskan…": "Waive…", "Belum ada berkas.": "No files yet.", "Belum ada permintaan perpanjangan.": "No extension requests yet.", "Berkas laporan": "Report files", "Buang berkas?": "Discard file?", "Cari…": "Search…", "Catatan Staff": "Staff note", "Catatan Staff pengampu": "Supervising Staff note", "Hapus pilihan": "Clear selection", "Keterlambatan tidak memengaruhi skor dan tidak ada sanksi.": "Lateness does not affect the score and there is no penalty.", "Kirim permintaan": "Send request", "Laporan Magang": "Internship Report", "Laporan Magang hanya untuk Student.": "The Internship Report is for Students only.", "Masa magang": "Internship period", "Mengunggah": "Uploading", "PDF, Word, Excel, PowerPoint, CSV, atau gambar. Maksimal 20 MB per berkas, total 50 MB.": "PDF, Word, Excel, PowerPoint, CSV, or images. Maximum 20 MB per file, 50 MB in total.", "Perpanjangan waktu": "Time extension", "Pilih semua": "Select all", "Riwayat belum bisa dimuat.": "History could not be loaded.", "Setelah diajukan, berkas tidak bisa diubah sampai Staff pengampu menyetujui atau mengembalikan laporan. Hitungan batas berhenti selama laporan ditinjau.": "Once submitted, the files cannot be changed until the supervising Staff approves or returns the report. The deadline count pauses while the report is under review.", "Sisa tempat": "Slots left", "Staff pengampu akan memutuskan. Permintaan boleh diajukan lagi bila masih perlu.": "The supervising Staff will decide. You may request again if still needed.", "Tambahkan minimal satu berkas dulu.": "Add at least one file first.", "Tarik berkas ke sini atau pilih berkas": "Drag files here or choose files", "Tidak ada sanksi dan tidak memengaruhi skor.": "No penalty and no effect on the score.", "Total ukuran berkas laporan maksimal": "Total report file size maximum", "Ya, buang": "Yes, discard", "berkas per laporan": "files per report", "menunggu terbit": "awaiting issue", "s.d.": "to"});   // Web 982: teks Daftar Sertifikat dan Laporan Magang yang belum punya terjemahan

Object.assign(KAMUS, {'Sertifikat & Raport': 'Certificates & Report Cards', 'Daftar Sertifikat & Raport': 'Certificates & Report Cards List', 'Raport Bulanan': 'Monthly Report Card', 'Raport bulanan': 'Monthly report card', 'Unduh Raport': 'Download report card', 'Raport bulan yang sudah dibuka (Reveal) bisa kamu unduh.': 'Report cards for months already revealed can be downloaded.'});   // Web 988: istilah Raport = Report Card (beda dari Final Report/Laporan Magang)
Object.assign(KAMUS, {'Kalau kamu terlibat di minimal 1 Project yang sudah Selesai, Laporan Magang tidak diperlukan.': 'Once you take part in at least one completed Project, the internship report is not needed.', 'Project yang kamu pimpin': 'Projects you lead'});

/* ---------- CH-253: Project yang dicetak di sertifikat (paling banyak 3). Student memilih; Staff diingatkan bila Student belum memilih. ---------- */
var SPJ = {d: null, pil: null, sibuk: false, galat: '', info: ''};
function spjGambar() {
  var w = el('spjWadah'); if (!w) { return; }
  var d = SPJ.d;
  if (!d || !d.tampil) { w.innerHTML = ''; return; }
  var pil = SPJ.pil || d.terpilih, pimpin = d.project.some(function (p) { return p.pimpin; });
  var sama = pil.slice().sort().join() === d.terpilih.slice().sort().join();
  w.innerHTML = '<div class="kartu spj"><div class="spj-hd"><h2>' + esc(tt('Project di sertifikat')) + '</h2><span class="pn-chip pn-k0">' + pil.length + ' / ' + d.maks + '</span></div>' +
    '<p class="m">' + esc(tt(pimpin ? 'Pilih paling banyak 3, minimal 1 yang kamu pimpin. Bisa diganti kapan saja.' : 'Pilih paling banyak 3. Bisa diganti kapan saja.')) + '</p>' +
    d.project.map(function (p) {
      var on = pil.indexOf(p.id) >= 0;
      return '<label class="spj-it' + (on ? ' on' : '') + '"><input type="checkbox"' + (on ? ' checked' : '') + (SPJ.sibuk ? ' disabled' : '') + ' onchange="spjUbah(\'' + esc(p.id) + '\',this.checked)"><span>' + esc(p.nama) + '</span>' + (p.pimpin ? '<span class="pn-chip pn-k2">' + esc(tt('Dipimpin')) + '</span>' : '') + '</label>';
    }).join('') +
    (d.terbit ? '<p class="m">' + esc(tt('Sertifikat sudah terbit. Bila diganti, nomor dan kode verifikasi tetap; unduh ulang PDF untuk tampilan baru.')) + '</p>' : (!d.sudah && sama ? '<p class="m">' + esc(tt('Belum kamu pilih. Yang tercentang adalah urutan otomatis.')) + '</p>' : '')) +
    (SPJ.galat ? '<p class="m spj-gl" role="alert">' + esc(tt(SPJ.galat)) + '</p>' : '') + (SPJ.info ? '<p class="m" role="status">' + esc(tt(SPJ.info)) + '</p>' : '') +
    '<button type="button" id="spjB" onclick="spjSimpan()"' + (SPJ.sibuk || (sama && (d.sudah || d.terbit)) ? ' disabled' : '') + '>' + esc(tt(SPJ.sibuk ? 'Menyimpan…' : 'Simpan pilihan')) + '</button></div>';
}
async function spjMuat() {
  if (!el('spjWadah')) { return; }
  var c = CA[caKunci('sertifikat_project_lihat', {})];
  if (c && c.r && c.r.kode_hasil === 'OK') { SPJ.d = c.r.data; }
  spjGambar();
  var r = await ambil('sertifikat_project_lihat', {});
  if (!r || r.kode_hasil !== 'OK' || !el('spjWadah')) { return; }
  if (JSON.stringify(r.data) !== JSON.stringify(SPJ.d) || !el('spjWadah').children.length) { SPJ.d = r.data; spjGambar(); }
}
function spjUbah(id, on) {
  var d = SPJ.d; if (!d || SPJ.sibuk) { return; }
  var pil = (SPJ.pil || d.terpilih).filter(function (x) { return x !== id; });
  SPJ.galat = ''; SPJ.info = '';
  if (on) { if (pil.length >= d.maks) { SPJ.galat = 'Sudah 3 Project. Hapus satu centang dulu.'; } else { pil.push(id); } }
  SPJ.pil = pil; spjGambar();
}
async function spjSimpan() {
  var d = SPJ.d; if (!d || SPJ.sibuk) { return; }
  var pil = SPJ.pil || d.terpilih, pimpin = d.project.some(function (p) { return p.pimpin; });
  SPJ.info = '';
  if (!pil.length) { SPJ.galat = 'Pilih minimal 1 Project.'; spjGambar(); return; }
  if (pimpin && !d.project.some(function (p) { return p.pimpin && pil.indexOf(p.id) >= 0; })) { SPJ.galat = 'Minimal 1 Project yang kamu pimpin harus tetap tercantum.'; spjGambar(); return; }
  SPJ.sibuk = true; SPJ.galat = ''; spjGambar();
  var r; try { r = await panggil('sertifikat_project_simpan', {ids: pil}); } catch (e) { r = {kode_hasil: 'GALAT_JARINGAN', data: {alasan: e.message}}; }
  SPJ.sibuk = false;
  if (!r || r.kode_hasil !== 'OK') { SPJ.galat = pesanHasil(r).teks; spjGambar(); return; }
  SPJ.d = Object.assign({}, d, {terpilih: r.data.terpilih, sudah: true}); SPJ.pil = null; SPJ.info = 'Pilihan disimpan.'; spjGambar();
  if (r.data.diperbarui && r.data.diperbarui.length) {   // isi sertifikat berubah: buang gambar dan PDF lama, lalu muat ulang daftar
    Object.keys(INA_PV).forEach(function (k) { delete INA_PV[k]; }); Object.keys(INA_DOC).forEach(function (k) { delete INA_DOC[k]; }); inaPvSimpanTunda();
    var w = el('inaDok'); if (w) { w.innerHTML = ''; inaDokMuat(); }
  }
}
function bukaSertProject() { SKP.jenis = 'SERTIFIKAT'; SKP.d = null; buka('performa'); }

/* Staff: sebelum menerbitkan sertifikat Student yang punya lebih dari 3 Project dan belum dipilih */
function spjPeringatan(i) {
  var b = SRT.d.baris[i], p = b && b.pilih_project;
  if (!p || p.sudah || !(p.jumlah > 3)) { return false; }
  dlgLanjut('<h3>' + esc(tt('Student belum memilih Project')) + '</h3><p class="m">' + esc((b.nama || '') + ' · ' + p.jumlah + ' ' + tt('Project selesai. Yang akan tercetak (urutan otomatis):')) + '</p><ol class="spj-ol">' +
    p.cetak.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ol><p class="m">' + esc(tt('Student tetap bisa menggantinya setelah terbit.')) + '</p><div id="spjIng"></div>' +
    '<div class="srt-b"><button type="button" class="s" id="spjBI" onclick="spjIngatkan(' + i + ')">' + esc(tt('Ingatkan Student dulu')) + '</button><button type="button" onclick="sertKonfirmasi(' + i + ',true)">' + esc(tt('Terbitkan sekarang')) + '</button><button type="button" class="s" onclick="tutupDlg()">' + esc(tt('Tutup')) + '</button></div>');
  return true;
}
async function spjIngatkan(i) {
  var b = SRT.d.baris[i], btn = el('spjBI'), o = el('spjIng'); if (!b || !o || (btn && btn.disabled)) { return; }
  if (btn) { btn.disabled = true; }
  var r; try { r = await panggil('sertifikat_project_ingatkan', {person_id: b.person_id}); } catch (e) { r = {kode_hasil: 'GALAT_JARINGAN', data: {alasan: e.message}}; }
  if (!el('spjIng')) { return; }
  if (!r || r.kode_hasil !== 'OK') { if (btn) { btn.disabled = false; } o.innerHTML = '<p class="m spj-gl">' + esc(pesanHasil(r).teks) + '</p>'; return; }
  o.innerHTML = '<p class="m" role="status">' + esc(tt(r.data.sudah ? 'Student sudah diingatkan hari ini.' : 'Pengingat terkirim ke Student.')) + '</p>';
}
Object.assign(KAMUS, {'Project di sertifikat': 'Projects on certificate', 'Pilih paling banyak 3, minimal 1 yang kamu pimpin. Bisa diganti kapan saja.': 'Pick up to 3, at least 1 that you lead. You can change it any time.', 'Pilih paling banyak 3. Bisa diganti kapan saja.': 'Pick up to 3. You can change it any time.',
  'Dipimpin': 'Led', 'Sertifikat sudah terbit. Bila diganti, nomor dan kode verifikasi tetap; unduh ulang PDF untuk tampilan baru.': 'The certificate is already issued. Changing this keeps the number and verification code; download the PDF again to see it.', 'Belum kamu pilih. Yang tercentang adalah urutan otomatis.': 'Not chosen yet. The ticked ones are the automatic order.',
  'Simpan pilihan': 'Save choice', 'Pilihan disimpan.': 'Choice saved.', 'Sudah 3 Project. Hapus satu centang dulu.': 'Already 3 projects. Untick one first.', 'Pilih minimal 1 Project.': 'Pick at least 1 project.', 'Minimal 1 Project yang kamu pimpin harus tetap tercantum.': 'At least 1 project you lead must stay listed.',
  'Student belum memilih Project': 'The student has not chosen projects', 'Project selesai. Yang akan tercetak (urutan otomatis):': 'completed projects. These will be printed (automatic order):', 'Student tetap bisa menggantinya setelah terbit.': 'The student can still change them after issue.', 'Ingatkan Student dulu': 'Remind student first', 'Terbitkan sekarang': 'Issue now', 'Pengingat terkirim ke Student.': 'Reminder sent to the student.', 'Student sudah diingatkan hari ini.': 'The student was already reminded today.', 'Project diperbarui': 'Projects updated'});
Object.assign(KAMUS, {'Ini bukan laporan Project.': 'This is not a Project report.', 'Ini bukan Laporan Akhir Project; Project masih berjalan.': 'This is not the Project Final Report; the Project is still running.', 'Laporan Akhir Project diunggah di halaman Project.': 'The Project Final Report is uploaded on the Project page.'});
Object.assign(KAMUS, {'Atur ulang': 'Reset', 'Tampilkan': 'Show', 'Terbaru': 'Newest'});
/* Web 1249 (CH-262): anggota Project Selesai sudah memenuhi syarat; Staff diberi tahu bila ia masih memimpin Project lain yang belum selesai. */
function sertPimpinTeks(b) { var l = (b && b.pimpin_berjalan) || []; return l.length ? tt('Masih memimpin Project yang belum selesai') + ': ' + l.join(', ') + '. ' + tt('Boleh diterbitkan, atau minta ia menyelesaikannya dulu.') : ''; }
Object.assign(KAMUS, {'Masih memimpin Project yang belum selesai': 'Still leading an unfinished Project', 'Boleh diterbitkan, atau minta ia menyelesaikannya dulu.': 'You can issue it, or ask them to finish it first.'});

/* ---------- CH-279: feedback penyelesaian magang/riset (server: feedback_kirim, feedback_lihat) ---------- */
var FB = {ketukan: ''};
var FB_ISIAN = [
  ['isian_1', 'Pengalaman atau pelajaran terbesar', true], ['isian_2', 'Hal yang paling membantu', true],
  ['isian_3', 'Hal yang perlu diperbaiki', false], ['isian_4', 'Saran', false]
];
function fbForm() {
  SERT_LIHAT = false; FB.ketukan = uuid();
  dlg('<h3>' + esc(tt('Feedback magang/riset')) + '</h3><p class="m">' + esc(tt('Isi sekali saja, lalu sertifikat bisa diunduh. Jawaban tidak bisa diubah dan tidak memengaruhi nilai.')) + '</p>' +
    FB_ISIAN.map(function (f) {
      return '<label for="fb_' + f[0] + '">' + esc(tt(f[1])) + ' <span>*</span></label><p class="m" style="margin:0 0 4px">' + esc(tt(f[2] ? 'Dapat ditampilkan kepada anggota lain.' : 'Hanya dibaca Staff pengampu.')) + '</p>' +
        '<textarea id="fb_' + f[0] + '" rows="3" maxlength="1000"></textarea><div class="galat" id="fbG_' + f[0] + '" role="alert"></div>';
    }).join('') +
    '<label style="display:flex;gap:8px;align-items:flex-start"><input type="checkbox" id="fbNama" style="width:auto"><span>' + esc(tt('Izinkan nama dan foto saya tampil di feedback')) + '</span></label>' +
    '<p class="m" style="margin:6px 0">' + esc(tt('Cerita tampil di halaman awal dan bisa dilihat siapa saja, bersama nama institusi dan tahun. Staff pengampu melihat nama Anda.')) + '</p>' +
    '<div class="galat" id="fbGalat" role="alert"></div><button type="button" id="fbKirimB" onclick="fbKirim()">' + esc(tt('Kirim feedback')) + '</button> <button type="button" class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
}
async function fbKirim() {
  var d = {kode_ketukan: FB.ketukan, centang_nama: el('fbNama').checked, centang_publik: el('fbNama').checked}, kurang = false, b = el('fbKirimB');
  FB_ISIAN.forEach(function (f) { d[f[0]] = el('fb_' + f[0]).value.trim(); el('fbG_' + f[0]).textContent = d[f[0]] ? '' : tt('Wajib diisi'); if (!d[f[0]]) { kurang = true; } });
  el('fbGalat').textContent = '';
  if (kurang) { return; }
  b.disabled = true;
  var r = await tulisAman('feedback_kirim', d);
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') {
    tutupDlg();
    if (el('inaDok')) { inaDokMuat(); } else if (el('srdWadah')) { sertDaftarMuat(); } else if (HAL === 'beranda' && el('inaAngka')) { inaBerandaMuat(); }
    pjInfoDlg(tt('Terima kasih'), tt('Feedback terkirim. Sertifikat sudah bisa diunduh.'));
    return;
  }
  b.disabled = false; el('fbGalat').textContent = pesanHasil(r).teks;
}
async function fbLihat(i) {
  var x = SRD.tampil[i]; if (!x || !x.person_id) { return; }
  var r = await ambil('feedback_lihat', {person_id: x.person_id});
  if (r.kode_hasil !== 'OK' || !r.data || !r.data.ada) { pjInfoDlg(tt('Feedback'), r.kode_hasil === 'OK' ? tt('Belum ada feedback.') : pesanHasil(r).teks); return; }
  dlg('<h3>' + esc(tt('Feedback')) + ' · ' + esc(r.data.nama) + '</h3>' + FB_ISIAN.map(function (f) { return '<p style="margin:10px 0 2px"><b>' + esc(tt(f[1])) + '</b></p><p class="m" style="white-space:pre-wrap;margin:0">' + esc(r.data[f[0]]) + '</p>'; }).join('') +
    '<button type="button" class="s" onclick="tutupDlg()" style="margin-top:12px">' + esc(tt('Tutup')) + '</button>');
}
Object.assign(KAMUS, {'Isi feedback': 'Give feedback', 'Feedback magang/riset': 'Internship/research feedback', 'Isi sekali saja, lalu sertifikat bisa diunduh. Jawaban tidak bisa diubah dan tidak memengaruhi nilai.': 'Fill in once, then the certificate can be downloaded. Answers cannot be changed and do not affect your score.',
  'Pengalaman atau pelajaran terbesar': 'Biggest experience or lesson', 'Hal yang paling membantu': 'What helped the most', 'Hal yang perlu diperbaiki': 'What should be improved', 'Saran': 'Suggestions', 'Dapat ditampilkan kepada anggota lain.': 'May be shown to other members.', 'Hanya dibaca Staff pengampu.': 'Read only by your supervising Staff.',
  'Izinkan nama saya terlihat oleh yang satu periode dengan saya': 'Allow people from my period to see my name', 'Kirim feedback': 'Send feedback', 'Terima kasih': 'Thank you', 'Feedback terkirim. Sertifikat sudah bisa diunduh.': 'Feedback sent. You can now download the certificate.', 'Belum ada feedback.': 'No feedback yet.'});

/* CH-280: Cerita Pengalaman. Hanya isian yang boleh dibagikan; nama tampil sesuai izin dari server. */
function crHtml(daftar) {
  if (!daftar.length) { return '<p class="m">' + esc(tt('Belum ada cerita.')) + '</p>'; }
  return daftar.map(function (c) {
    var masa = c.mulai ? tglPendek(c.mulai) + ' – ' + tglPendek(c.akhir) : c.tahun;
    return '<div class="kartu" style="margin:10px 0 0"><b>' + esc(c.nama || tt('Anonim')) + '</b><div class="cap">' + esc([c.institusi, masa].filter(Boolean).join(' · ')) + '</div>' +
      [['Pengalaman atau pelajaran terbesar', c.isian_1], ['Hal yang paling membantu', c.isian_2]].map(function (f) { return '<p style="margin:10px 0 2px" class="cap">' + esc(tt(f[0])) + '</p><p style="white-space:pre-wrap;margin:0">' + esc(f[1]) + '</p>'; }).join('') + '</div>';
  }).join('');
}
async function crBuka() {
  var r = await ambil('cerita_daftar', {});
  if (r.kode_hasil !== 'OK' || !r.data) { pjInfoDlg(tt('Cerita Pengalaman'), pesanHasil(r).teks); return; }
  dlg('<h3>' + esc(tt('Cerita Pengalaman')) + '</h3>' + crHtml(r.data.cerita) + '<button type="button" class="s" onclick="tutupDlg()" style="margin-top:12px">' + esc(tt('Tutup')) + '</button>');
}
Object.assign(KAMUS, {'Cerita Pengalaman': 'Experience Stories', 'Belum ada cerita.': 'No stories yet.', 'Anonim': 'Anonymous'});

/* CH-282: baris "Cerita saya" di Profil (hanya yang sudah mengirim feedback): tampil dengan nama, anonim, atau disembunyikan. */
var CS = {pilihan: '', ketukan: ''};
var CS_PILIHAN = [['PUBLIK', 'Tampilkan dengan nama dan foto (bisa dilihat siapa saja)'], ['NAMA', 'Tampilkan nama hanya ke yang satu periode'], ['ANONIM', 'Tampilkan anonim'], ['SEMBUNYI', 'Sembunyikan cerita saya']];
async function csProfInit() {
  var r = await ambil('cerita_saya', {}, {senyap: true});
  var s = el('csProfBaris'); if (!s || r.kode_hasil !== 'OK' || !r.data || !r.data.ada) { return; }
  CS.pilihan = r.data.pilihan;
  s.innerHTML = barisMenu('Cerita saya', 'csBuka()');
}
function csBuka() {
  CS.ketukan = uuid();
  dlg('<h3>' + esc(tt('Cerita saya')) + '</h3><p class="m">' + esc(tt('Cerita tampil di halaman awal dan bisa dilihat siapa saja, bersama nama institusi dan tahun. Staff pengampu melihat nama Anda.')) + '</p>' + CS_PILIHAN.map(function (p) {
    return '<label style="display:flex;gap:8px;align-items:flex-start;margin:8px 0"><input type="radio" name="csP" value="' + p[0] + '" style="width:auto"' + (p[0] === CS.pilihan ? ' checked' : '') + '><span>' + esc(tt(p[1])) + '</span></label>';
  }).join('') + '<div class="galat" id="csGalat" role="alert"></div><button type="button" id="csSimpanB" onclick="csSimpan()">' + esc(tt('Simpan')) + '</button> <button type="button" class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
}
async function csSimpan() {
  var c = document.querySelector('input[name="csP"]:checked'), b = el('csSimpanB'); if (!c) { return; }
  b.disabled = true;
  var r = await tulisAman('cerita_atur', {kode_ketukan: CS.ketukan, pilihan: c.value});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { CS.pilihan = c.value; tutupDlg(); return; }
  b.disabled = false; el('csGalat').textContent = pesanHasil(r).teks;
}
Object.assign(KAMUS, {'Cerita saya': 'My story', 'Cerita tampil bersama nama institusi dan tahun. Staff pengampu melihat nama Anda.': 'Stories show your institution and year. Your supervising Staff sees your name.', 'Tampilkan dengan nama (yang satu periode)': 'Show with my name (same period only)', 'Tampilkan anonim': 'Show anonymously', 'Sembunyikan cerita saya': 'Hide my story'});
Object.assign(KAMUS, {'Izinkan nama dan foto saya tampil di feedback': 'Show my name and photo on my story', 'Cerita tampil di halaman awal dan bisa dilihat siapa saja, bersama nama institusi dan tahun. Staff pengampu melihat nama Anda.': 'Stories appear on the front page, visible to anyone, with your institution and year. Your supervising Staff sees your name.', 'Tampilkan dengan nama dan foto (bisa dilihat siapa saja)': 'Show with my name and photo (visible to anyone)', 'Tampilkan nama hanya ke yang satu periode': 'Show my name to my period only'});
