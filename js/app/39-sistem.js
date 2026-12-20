/* TEMPS-Web | js/app/39-sistem.js | dipecah dari Index.html v860 (baris 19513-19652) | Web 861 | 7 Des 2026 */
/* ---------- Status Sistem (T0.7, Administrator) ---------- */
function lencanaTingkat(t) {
  var w = {HIJAU: '#1b7f3b', KUNING: '#b58105', MERAH: '#b3261e'}[t] || '#555';
  var n = {HIJAU: 'SEHAT', KUNING: 'PERHATIAN', MERAH: 'BUTUH TINDAKAN'}[t] || t;
  return '<span style="background:' + w + ';color:#fff;border-radius:12px;padding:3px 12px;font-weight:600">' + esc(n) + '</span>';
}
function bukaDitahan(layar) {
  var f = {mutasi: tampilMutasi, pindah: tampilPindah, tipe: tampilTipe, jabatanganti: tampilGantiJabatan, gabung: tampilGabPisah, pisah: tampilGabPisah, siklus: tampilSiklus, organisasi: tampilKonfigurasi}[layar];
  if (!f) { return; }
  el('isi').dataset.akar = ''; ASAL = HAL; ASAL_Y = window.scrollY || 0; f();
}
async function tampilSistem(info, tanpaMuat) {
  if (!tanpaMuat) { muat('Memuat Status Sistem…'); }
  var r = await ambil('status_sistem', {}, {cache: true});
  if (r.kode_hasil !== 'OK') { el('isi').innerHTML = galatBox(r); return; }
  var d = r.data, b = d.backup, p = d.penjadwal, u = d.uji_pemulihan, e = d.email;
  var dt = await ambil('operasi_ditahan', {}, {cache: true}); dt = dt.kode_hasil === 'OK' ? dt.data : {jumlah: 0, daftar: []};
  var pp = await ambil('peta_pemakaian_lihat', {}, {cache: true}); pp = pp.kode_hasil === 'OK' ? pp.data : null;
  if (HAL !== 'sistem') { return; }
  var catatan = d.catatan.length ? '<ul>' + d.catatan.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>' : '<p>Tidak ada catatan.</p>';
  var h = '<div class="kartu"><h3>Status Sistem ' + lencanaTingkat(d.tingkat) + '</h3>' + (info ? '<p><b>' + info + '</b></p>' : '') +
    '<p class="m">' + esc(d.sekarang) + ' WIB | sistem ' + esc(d.mode_sistem) + (d.pemeliharaan ? ' | <b>MODE PEMELIHARAAN NYALA</b>' : '') + '</p>' + catatan +
    '<button class="s" onclick="tampilSistem()">Muat ulang</button></div>';
  if (dt.jumlah > 0) {
    h += '<div class="kartu perlu" style="border-color:#d97706"><h3>Operasi terjadwal ditahan <span class="pill p-off">' + esc(dt.jumlah) + '</span></h3><p class="m">Operasi ini gagal diperiksa ulang pada tanggal berlakunya dan tidak dijalankan sama sekali. Buka layarnya untuk memperbaiki keadaan atau membatalkan.</p>' +
      dt.daftar.map(function (x) {
        return '<div class="baris" onclick="bukaDitahan(\'' + esc(x.layar) + '\')"><div class="grow"><b>' + esc(x.label) + '</b><div class="m">' + esc((x.ringkasan ? x.ringkasan + ' · ' : '') + 'berlaku ' + tglPendek(x.tanggal)) + '</div><div class="m">' + esc(x.alasan) + '</div></div><span aria-hidden="true">›</span></div>';
      }).join('') + (dt.terpotong ? '<p class="m">Hanya sebagian yang ditampilkan.</p>' : '') + '</div>';
  }
  h += '<div class="kartu"><h3>Penjadwal</h3><p>Denyut Penggerak terakhir: <b>' + (p.penggerak_umur_menit === null ? 'belum ada' : esc(p.penggerak_umur_menit) + ' menit lalu') + '</b>' +
    (p.mati ? ' <span class="galat">(tidak berdenyut)</span>' : '') + (p.dipasang_ulang ? ' | pemicu dipasang ulang otomatis' : '') + (p.dikejar ? ' | pekerjaan dikejar' : '') + '</p>' +
    '<p>Antrean audit menunggu: <b>' + esc(p.antrean_audit_menunggu) + '</b> | proses gagal 7 hari terakhir: <b>' + esc(p.gagal_7_hari) + '</b></p></div>';
  var tb = b.terakhir_berhasil;
  h += '<div class="kartu"><h3>Backup</h3><p>Backup berhasil terakhir: <b>' + (tb ? esc(fmtW(tb.waktu)) + ' (' + esc(tb.jenis) + ', ' + esc(tb.durasi_dtk) + ' dtk)' : 'belum ada') + '</b>' +
    (b.umur_jam === null ? '' : ' | umur ' + esc(b.umur_jam) + ' jam dari batas ' + esc(b.rpo_jam) + ' jam') + (b.rpo_terlampaui ? ' <span class="galat">(batas terlampaui)</span>' : '') + '</p>' +
    (b.terakhir && b.terakhir.hasil === 'GAGAL' ? '<p class="galat">Percobaan terakhir GAGAL: ' + esc(b.terakhir.galat) + '</p>' : '') +
    '<p id="bkAksi"><button onclick="bkTanya()">Backup sekarang</button></p><p class="m">Backup manual tidak masuk rotasi dan hanya 5 yang terakhir disimpan. Selama ±15-30 detik penyimpanan data pengguna ditahan sebentar.</p>';
  if (b.terbaru.length) {
    h += '<div class="gulir"><table><tr><th>Waktu</th><th>Jenis</th><th>Hasil</th><th>Detik</th><th>Keterangan</th></tr>' + b.terbaru.map(function (x) {
      return '<tr><td>' + esc(fmtW(x.waktu)) + '</td><td>' + esc(x.jenis) + '</td><td>' + esc(x.hasil) + '</td><td>' + esc(x.durasi_dtk) + '</td><td>' + esc(x.galat || '') + '</td></tr>'; }).join('') + '</table></div>';
  }
  h += '</div>';
  var pm = d.pemulih || {};
  h += '<div class="kartu"><h3>Salinan akun pemulih</h3>' + (!pm.diatur ? '<p>Belum disiapkan.</p>' :
    '<p>Penarikan terakhir: <b>' + (pm.waktu ? esc(fmtW(pm.waktu)) + ' (' + esc(pm.umur_jam) + ' jam lalu)' : 'belum ada berkas penanda') + '</b>' + (pm.hasil ? ' | hasil <b>' + esc(pm.hasil) + '</b>' : '') +
    (pm.backup_terbaru ? ' | backup terbaru di akun pemulih: <b>' + esc(pm.backup_terbaru) + '</b>' : '') + '</p>') +
    (pm.catatan ? '<p class="galat">' + esc(pm.catatan) + '</p>' : '') + '</div>';
  h += '<div class="kartu"><h3>Uji pemulihan</h3><p>Terakhir berhasil: <b>' + (u.terakhir_berhasil ? esc(u.terakhir_berhasil) : 'belum pernah') + '</b> | jatuh tempo: <b>' + (u.jatuh_tempo ? esc(u.jatuh_tempo) : '-') + '</b>' +
    (u.terlambat ? ' <span class="galat">(perlu dilakukan)</span>' : '') + '</p><p class="m">Dijalankan dari editor Apps Script dengan fungsi ujiPemulihan (tiap ' + esc(u.interval_bulan) + ' bulan).</p></div>';
  h += '<div class="kartu"><h3>Kapasitas file</h3>' + (d.kapasitas ? '<table><tr><th>File</th><th>Terpakai</th></tr>' + d.kapasitas.daftar.map(function (f) {
    return '<tr><td>' + esc(f.nama) + '</td><td>' + esc(f.persen) + '% ' + (f.tingkat !== 'HIJAU' ? '(' + esc(f.tingkat) + ')' : '') + '</td></tr>'; }).join('') + '</table><p class="m">Dihitung ' + esc(d.kapasitas.waktu) + '</p>' : '<p>Belum dihitung (dihitung sekali sehari).</p>') + '</div>';
  if (pp) {
    var ppPct = pp.batas ? Math.min(100, Math.round(pp.n * 100 / pp.batas)) : 0, ppKet = !pp.kunci_ada ? 'Kunci peta belum diatur (peta Esri dipakai)' : pp.n >= pp.batas ? 'Batas tercapai: peta beralih ke Esri' : ppPct >= 80 ? 'Mendekati batas' : 'Aman';
    h += '<div class="kartu"><h3>Pemakaian peta Google</h3><p>Bulan ' + esc(pp.bulan) + ': <b>' + esc(pp.n) + '</b> dari batas <b>' + esc(pp.batas) + '</b> (sisa ' + esc(pp.sisa) + ') | ' + esc(ppKet) + '</p>' +
      '<div class="bk-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + ppPct + '" aria-label="' + esc(tt('Pemakaian peta Google')) + '"><i style="width:' + ppPct + '%"></i></div>' +
      '<div class="baris-batas"><label>' + esc(tt('Batas per bulan')) + ' <input type="number" id="ppBatas" min="0" max="10000" step="1" value="' + esc(pp.batas) + '"></label><label>' + esc(tt('Alasan')) + ' <span>*</span> <input type="text" id="ppAlasan" maxlength="500"></label><button class="s" onclick="ppSimpan()">' + esc(tt('Simpan batas')) + '</button></div><p class="m" id="ppKet">' + (pp.tercatat ? '' : esc(tt('Belum ada pemuatan tercatat.')) + ' ') + esc(tt('Ini hitungan dari aplikasi; angka resmi ada di Google Cloud (Quotas dan Billing) dan bisa tertinggal beberapa jam.')) + '</p></div>';
  }
  h += '<div class="kartu"><h3>Email</h3><p>Sisa kuota Google: <b>' + (e.kuota_terbaca ? esc(e.kuota_sisa) : 'tidak terbaca') + '</b> | antrean menunggu: ' + esc((e.antrean && e.antrean.MENUNGGU) || 0) + ' | gagal terbaru: ' + esc(e.gagal) + '</p></div>';
  el('isi').innerHTML = h;
  if (BK_JALAN) { bkGambar(); }
}
async function ppSimpan() {   // Index 786: ubah batas pemakaian peta Google (Administrator); alasan wajib; dicatat di audit
  var inp = el('ppBatas'), al = el('ppAlasan'), ket = el('ppKet'); if (!inp || !al || !ket) { return; }
  var b = String(inp.value).trim(), a = al.value.trim();
  if (!/^\d+$/.test(b) || Number(b) > 10000) { ket.textContent = tt('Batas harus bilangan bulat 0 sampai 10.000.'); return; }
  if (!a) { ket.textContent = tt('Alasan wajib diisi.'); return; }
  ket.textContent = tt('Menyimpan…');
  var r = await ambil('peta_batas_ubah', {batas: b, alasan: a}, {langsung: true, tanpaUlang: true});
  if (r.kode_hasil !== 'OK') { ket.textContent = tt('Gagal') + ': ' + ((r.data && r.data.alasan) || r.kode_hasil); return; }
  caBasi('peta_batas_ubah');
  tampilSistem(esc(tt('Batas peta Google diubah menjadi')) + ' ' + esc(r.data.batas) + '.', true);
}
function bkTanya() {
  el('bkAksi').innerHTML = '<b>Jalankan backup sekarang?</b> Proses ini dapat memakan waktu sampai beberapa menit. <button onclick="bkJalan()">Ya, backup</button> <button class="s" onclick="tampilSistem()">Batal</button>';
}
var BK_JALAN = false, BK = {p: 0, k: 'MULAI', n: 0, m: 0, mulai: 0, st: ''};
var BK_TAHAP = {MULAI: 'Menyiapkan backup…', AUDIT: 'Mengalirkan catatan audit…', FOLDER: 'Membuat folder backup…', SALIN: 'Menyalin berkas', LAMA: 'Menyalin berkas tahun lalu…', VERIF: 'Memverifikasi salinan', CATAT: 'Mencatat hasil…', SELESAI: 'Backup selesai', GAGAL: 'Backup gagal'};
KAMUS["Menyiapkan backup…"] = "Preparing backup…"; KAMUS["Mengalirkan catatan audit…"] = "Flushing audit records…"; KAMUS["Membuat folder backup…"] = "Creating backup folder…"; KAMUS["Menyalin berkas"] = "Copying files"; KAMUS["Menyalin berkas tahun lalu…"] = "Copying last year's files…"; KAMUS["Memverifikasi salinan"] = "Verifying copies"; KAMUS["Mencatat hasil…"] = "Recording result…"; KAMUS["Backup selesai"] = "Backup complete"; KAMUS["Backup gagal"] = "Backup failed";
KAMUS["Pemakaian peta Google"] = "Google Maps usage"; KAMUS["Memuat peta satelit…"] = "Loading satellite map…"; KAMUS["Sinyal GPS masih lemah. Keluar ruangan atau dekati jendela agar lebih akurat."] = "GPS signal is still weak. Go outdoors or move near a window for better accuracy."; KAMUS["Batas per bulan"] = "Monthly limit"; KAMUS["Alasan"] = "Reason"; KAMUS["Simpan batas"] = "Save limit"; KAMUS["Menyimpan…"] = "Saving…"; KAMUS["Gagal"] = "Failed"; KAMUS["Batas harus bilangan bulat 0 sampai 10.000."] = "Limit must be a whole number from 0 to 10,000."; KAMUS["Alasan wajib diisi."] = "Reason is required."; KAMUS["Belum ada pemuatan tercatat."] = "No loads recorded yet."; KAMUS["Batas peta Google diubah menjadi"] = "Google map limit changed to"; KAMUS["Berjalan"] = "Running"; KAMUS["dtk"] = "s"; KAMUS["Jangan tutup halaman ini."] = "Do not close this page."; KAMUS["Kemajuan backup"] = "Backup progress";
function bkGambar() {   // T1.80: bar kemajuan backup di tempat tombol (tanpa mengganti halaman); mengikuti tema lewat token CSS
  var w = el('bkAksi'); if (!w) { return; }
  if (!el('bkBar')) {
    w.innerHTML = '<div class="bk-p"><div class="bk-h"><b id="bkTahap"></b><b id="bkPct"></b></div><div class="bk-bar" id="bkBar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-label="' + esc(tt('Kemajuan backup')) + '"><i id="bkBarI"></i></div><p class="m" id="bkKet"></p></div>';
  }
  var b = el('bkBar'), p = Math.round(BK.p);
  b.className = 'bk-bar' + (BK.st ? ' ' + BK.st : ''); b.setAttribute('aria-valuenow', p);
  el('bkBarI').style.width = p + '%'; el('bkPct').textContent = p + '%';
  el('bkTahap').textContent = tt(BK_TAHAP[BK.k] || BK_TAHAP.MULAI) + ((BK.k === 'SALIN' || BK.k === 'VERIF') && BK.m ? ' ' + BK.n + '/' + BK.m : '');
  el('bkKet').textContent = BK.st ? '' : tt('Berjalan') + ' ' + Math.round((Date.now() - BK.mulai) / 1000) + ' ' + tt('dtk') + ' · ' + tt('Jangan tutup halaman ini.');
}
function bkBaca(pr) {   // naik saja, tidak pernah turun; maksimal 99% sampai server benar-benar selesai
  if (pr && pr.kode_hasil === 'OK' && pr.data && pr.data.aktif) {
    BK.p = Math.max(BK.p, Math.min(99, pr.data.persen)); BK.k = pr.data.tahap || BK.k; BK.n = pr.data.n; BK.m = pr.data.m;
  }
}
async function bkJalan() {
  if (BK_JALAN || !el('bkAksi')) { return; }
  BK_JALAN = true; BK = {p: 0, k: 'MULAI', n: 0, m: 0, mulai: Date.now(), st: ''};
  bkGambar();
  var hasil = null;
  var utama = ambil('backup_manual', {}, {batasMs: 330000, tanpaUlang: true}).then(function (r) { hasil = r; });   // backup bisa lebih lama dari 40 dtk: tanpa batas pendek dan tanpa percobaan ulang
  try {
    while (!hasil) {
      await tunda(1500); if (hasil) { break; }
      bkBaca(await ambil('backup_progres', {}, {senyap: true})); bkGambar();
    }
    await utama;
    var kode = hasil.kode_hasil, info;
    if (kode === 'SIBUK') {   // backup lain (mis. harian) sedang berjalan: ikuti sampai selesai
      var t0 = Date.now();
      while (Date.now() - t0 < 330000) {
        await tunda(2000); var pr = await ambil('backup_progres', {}, {senyap: true});
        if (!(pr.kode_hasil === 'OK' && pr.data.aktif)) { break; } bkBaca(pr); bkGambar();
      }
      info = 'Ada backup lain yang tadi sedang berjalan. Periksa daftar di bawah.';
    } else if (kode === 'OK') {
      BK.p = 100; BK.k = 'SELESAI'; BK.st = 'selesai'; bkGambar(); await tunda(900);
      info = 'Backup manual selesai: ' + esc(hasil.data.nama) + ' (' + esc(hasil.data.durasi_dtk) + ' dtk).';
    } else if (kode === 'GALAT_JARINGAN') {
      info = 'Koneksi terputus saat menunggu hasil. Backup mungkin tetap berjalan; periksa daftar di bawah beberapa menit lagi.';
    } else {
      BK.k = 'GAGAL'; BK.st = 'gagal'; bkGambar(); await tunda(900);
      info = 'Backup GAGAL: ' + esc((hasil.data && (hasil.data.ket || hasil.data.alasan)) || kode);
    }
    BK_JALAN = false;
    if (HAL === 'sistem') { tampilSistem(info, true); }
  } finally { BK_JALAN = false; }
}

/* ---------- Kebijakan Privasi ---------- */
async function tampilPrivasi() {
  muat('Memuat…');
  var r = await ambil('kebijakan_privasi');
  if (r.kode_hasil !== 'OK') { el('isi').innerHTML = galatBox(r); return; }
  var t = r.data.teks;
  el('isi').innerHTML = '<div class="kartu"><h3>Kebijakan Privasi</h3><p class="m">Versi ' + esc(t ? t.versi : '-') + ', berlaku ' + esc(t ? t.berlaku_dari : '-') + '</p><div style="white-space:pre-wrap">' + esc(t ? t.isi : '(belum ada)') + '</div></div>';
}

/* WEB: awal aplikasi dipindah ke js/web/mulai.js (memeriksa sesi dulu) */
