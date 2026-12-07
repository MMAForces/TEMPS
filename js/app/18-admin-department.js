/* TEMPS-Web | js/app/18-admin-department.js | dipecah dari Index.html v860 (baris 10081-10472) | Web 861 | 7 Des 2026 */
/* ---------- T1.8a: Gabung Department (Administrator) ---------- */
function tampilGabPisah() {
  var baris = function (judul, ket, fn) { return '<div class="baris" onclick="' + fn + '"><div class="grow"><b>' + esc(judul) + '</b><div class="m">' + esc(ket) + '</div></div><span aria-hidden="true">›</span></div>'; };
  el('isi').innerHTML = kepala('Gabung / Pisah Department') + '<div class="kartu"><button class="s k" onclick="kembaliAsal()">‹ Kembali</button>' +
    '<p class="m">Mengubah susunan Department: menggabungkan beberapa Department menjadi satu, atau memisahkan satu Department menjadi beberapa. Bisa langsung atau dijadwalkan.</p>' +
    baris('Gabung Department', 'Dua Department atau lebih menjadi satu', 'tampilGab()') + baris('Pisah Department', 'Satu Department menjadi dua atau lebih', 'tampilPisah()') + '</div>';
}
var GB = {d: null, f: null, langkah: 1, ket: null, hasil: null, ring: null, ketBatal: {}};
function gbKet() { GB.ket = GB.ket || uuid(); return GB.ket; }
async function tampilGab(pesan) {
  muat('Memuat Department…');
  var r = await ambil('gabung_opsi');
  if (r.kode_hasil !== 'OK') { el('isi').innerHTML = galatBox(r); return; }
  GB.d = r.data; GB.f = null; GB.hasil = null; GB.ket = null; GB.ring = null;
  var d = r.data, h = kepala('Gabung Department') + '<div class="kartu"><button class="s k" onclick="tampilGabPisah()">‹ Kembali</button> <button onclick="gbMulai()"' + (d.departments.length < 2 ? ' disabled' : '') + '>Mulai penggabungan…</button>' +
    (pesan ? '<p class="hijau" role="status">' + esc(pesan) + '</p>' : '') +
    '<p class="m">Menggabungkan dua Department atau lebih menjadi satu. Staff berpindah ke Department tujuan, Working Member mengikuti Staff-nya, dan Department sumber menjadi Inactive. Semua-atau-tidak-sama-sekali; tidak ada pembatalan setelah berlaku.</p>' +
    (d.departments.length < 2 ? '<p class="m">Dibutuhkan minimal dua Department aktif.</p>' : '') + '</div>';
  h += '<div class="kartu"><h3>Penggabungan terjadwal</h3>';
  if (!d.terjadwal.length) { h += '<p class="m">Tidak ada yang terjadwal.</p>'; }
  d.terjadwal.forEach(function (x, i) {
    h += '<div class="baris" style="cursor:default;align-items:flex-start"><div class="grow"><b>' + esc(x.sumber.join(' + ')) + '</b><div class="m">' + esc(x.ringkasan) + '</div><div class="m">Berlaku ' + tglPendek(x.tanggal) + '</div>' +
      (x.status === 'DITAHAN' ? '<div style="margin-top:6px"><span class="pill p-bad" style="position:static">Ditahan</span><div class="m">' + esc(x.alasan) + '</div></div>' : (x.alasan ? '<div class="m">' + esc('Alasan: ' + x.alasan) + '</div>' : '')) +
      '<div class="galat" id="gbGB_' + i + '" role="alert"></div><div style="margin-top:8px"><button class="s" onclick="gbBatal(' + i + ')">Batalkan</button></div></div></div>';
  });
  h += '</div>';
  if (d.riwayat.length) {
    h += '<div class="kartu"><h3>Riwayat penggabungan</h3>' + d.riwayat.map(function (x) { return '<div class="baris" style="cursor:default;padding:4px 0"><div class="grow"><b>' + esc(x.asal + ' → ' + x.hasil) + '</b><div class="m">' + tglPendek(x.tanggal) + '</div></div></div>'; }).join('') + '</div>';
  }
  el('isi').innerHTML = h;
}
async function gbBatal(i) {
  var x = GB.d.terjadwal[i], g = el('gbGB_' + i); g.textContent = '';
  GB.ketBatal[x.id] = GB.ketBatal[x.id] || uuid();
  var r = await tulisAman('gabung_batal', {id: x.id, kode_ketukan: GB.ketBatal[x.id]});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tampilGab('Penggabungan terjadwal dibatalkan.'); return; }
  delete GB.ketBatal[x.id]; g.textContent = pesanHasil(r).teks;
}
function gbMulai() { GB.f = {sumber: [], mode: '', tujuan: '', nama: '', kode: '', tgl: GB.d.hari, alasan: '', head: {}}; GB.langkah = 1; GB.ket = null; GB.ring = null; gbGambar(''); }
function gbDept(id) { return GB.d.departments.filter(function (x) { return x.id === id; })[0] || null; }
function gbBaca() {
  var f = GB.f;
  if (GB.langkah === 1) {
    f.sumber = [].slice.call(document.querySelectorAll('input[name="gbSumber"]:checked')).map(function (x) { return x.value; });
    f.tgl = el('gbTgl').value; f.alasan = el('gbAlasan').value.trim();
  } else if (GB.langkah === 2) {
    var m = document.querySelector('input[name="gbMode"]:checked'); f.mode = m ? m.value : '';
    var t = document.querySelector('input[name="gbTujuan"]:checked'); f.tujuan = t ? t.value : '';
    f.nama = el('gbNama') ? el('gbNama').value.trim() : f.nama; f.kode = el('gbKode') ? el('gbKode').value.trim() : f.kode;
  } else if (GB.langkah === 4) {
    f.head = {};
    f.sumber.forEach(function (id) { var c = document.querySelector('input[name="gbH_' + id + '"]:checked'); if (c) { f.head[id] = c.value; } });
  }
}
function gbData() { var f = GB.f; return {sumber_ids: f.sumber, tujuan_mode: f.mode, nama_baru: f.nama, kode_baru: f.mode === 'BARU' ? f.kode : '', tujuan_id: f.mode === 'SUMBER' ? f.tujuan : '', keputusan_head: f.head, tanggal_berlaku: f.tgl, alasan: f.alasan}; }
function gbLangkah(n) { return '<p class="m" style="margin:2px 0 8px">Langkah ' + n + ' dari 5</p>'; }
function gbGalat(id, t) { var e = el(id); if (e) { e.textContent = t; } }
function gbGambar(galat) {
  var f = GB.f, d = GB.d, h = kepala('Gabung Department');
  if (GB.hasil) { el('isi').innerHTML = h + gbHasil(); return; }
  h += '<div class="ban"><p style="font-weight:700">Semua-atau-tidak-sama-sekali</p><p class="cap">Tidak ada pembatalan setelah berlaku. Data sebelum tanggal berlaku tetap atas Department lama.</p></div>';
  if (GB.langkah === 1) {
    h += '<div class="kartu">' + gbLangkah(1) + '<h3>Pilih Department sumber</h3><p class="m">Pilih dua atau lebih.</p>' + d.departments.map(function (x) {
      return '<label class="cek"><input type="checkbox" name="gbSumber" value="' + esc(x.id) + '"' + (f.sumber.indexOf(x.id) >= 0 ? ' checked' : '') + (x.sibuk ? ' disabled' : '') + '> <span>' + esc(namaKode(x)) +
        '<span class="m" style="display:block">' + esc('Staff ' + x.staff + ' · Working Member ' + x.wm + ' · ' + (x.head ? 'Head: ' + x.head.nama : 'Belum ada Head') + (x.sibuk ? ' · ada operasi terjadwal' : '')) + '</span></span></label>';
    }).join('') + '<div class="galat" id="gbGS" role="alert"></div>' +
      '<label for="gbTgl">Tanggal berlaku</label>' + tglF('gbTgl', f.tgl, d.hari) + '<div class="galat" id="gbGT" role="alert"></div>' +
      '<p class="m">Hari ini berlaku langsung; tanggal berikutnya dijadwalkan.</p>' +
      '<label for="gbAlasan">Alasan <span>*</span></label><textarea id="gbAlasan" rows="3" maxlength="200" placeholder="Tulis alasan (maks. 200 karakter)">' + esc(f.alasan) + '</textarea><div class="galat" id="gbGA" role="alert"></div>' +
      '<button class="s" onclick="tampilGab()">Batal</button> <button onclick="gbLanjut(2)">Lanjut</button></div>';
  } else if (GB.langkah === 2) {
    h += '<div class="kartu">' + gbLangkah(2) + '<h3>Tentukan tujuan</h3>' +
      '<label class="cek"><input type="radio" name="gbMode" value="BARU"' + (f.mode === 'BARU' ? ' checked' : '') + ' onchange="gbBaca();gbGambar(\'\')"> <span>Department baru</span></label>' +
      (f.mode === 'BARU' ? '<label for="gbNama">Nama Department baru <span>*</span></label><input id="gbNama" maxlength="100" value="' + esc(f.nama) + '"><div class="galat" id="gbGN" role="alert"></div><label for="gbKode">Kode singkat (opsional)</label><input id="gbKode" maxlength="8" autocapitalize="characters" placeholder="Contoh: BUMI" value="' + esc(f.kode) + '"><div class="galat" id="gbGK" role="alert"></div>' : '') +
      '<label class="cek"><input type="radio" name="gbMode" value="SUMBER"' + (f.mode === 'SUMBER' ? ' checked' : '') + ' onchange="gbBaca();gbGambar(\'\')"> <span>Salah satu sumber tetap berlanjut sebagai tujuan</span></label>' +
      (f.mode === 'SUMBER' ? f.sumber.map(function (id) { var x = gbDept(id); return '<label class="cek" style="margin-left:22px"><input type="radio" name="gbTujuan" value="' + esc(id) + '"' + (f.tujuan === id ? ' checked' : '') + '> <span>' + esc(x ? x.nama : id) + '</span></label>'; }).join('') + '<div class="galat" id="gbGJ" role="alert"></div>' : '') +
      '<div class="galat" id="gbGM" role="alert"></div>' +
      '<button class="s" onclick="gbLanjut(1)">Kembali</button> <button onclick="gbLanjut(3)">Lanjut</button></div>';
  } else if (GB.langkah === 3) {
    var tot = {s: 0, w: 0};
    h += '<div class="kartu">' + gbLangkah(3) + '<h3>Ringkasan sumber</h3>' + f.sumber.map(function (id) {
      var x = gbDept(id); if (!x) { return ''; } tot.s += x.staff; tot.w += x.wm;
      return '<div class="baris" style="cursor:default;align-items:flex-start"><div class="grow"><b>' + esc(x.nama) + '</b><div class="m">' + esc('Staff ' + x.staff + ' · Working Member ' + x.wm) + '</div><div class="m">' + esc(x.head ? 'Head: ' + x.head.nama : 'Belum ada Head') + '</div></div></div>';
    }).join('') + '<p class="m">' + esc('Total: Staff ' + tot.s + ' · Working Member ' + tot.w) + '</p><p class="m">Seluruh Staff sumber otomatis ditempatkan di Department tujuan. Working Member mengikuti Staff-nya.</p>' +
      '<button class="s" onclick="gbLanjut(2)">Kembali</button> <button onclick="gbLanjut(4)">Lanjut</button></div>';
  } else if (GB.langkah === 4) {
    var adaHead = false;
    var blok = f.sumber.map(function (id) {
      var x = gbDept(id); if (!x || !x.head) { return ''; } adaHead = true;
      var v = f.head[id] || '';
      return '<div class="kartu" style="margin:8px 0"><b>' + esc('Head ' + x.nama + ': ' + x.head.nama) + '</b>' +
        '<label class="cek"><input type="radio" name="gbH_' + esc(id) + '" value="JADI_HEAD"' + (v === 'JADI_HEAD' ? ' checked' : '') + '> <span>Menjadi Head tujuan (hanya satu yang boleh)</span></label>' +
        '<label class="cek"><input type="radio" name="gbH_' + esc(id) + '" value="INACTIVE"' + (v === 'INACTIVE' ? ' checked' : '') + (x.head.admin ? ' disabled' : '') + '> <span>Tidak aktif pada tanggal berlaku</span></label>' +
        (x.head.admin ? '<p class="m">Akun Administrator tidak dapat dijadikan Inactive.</p>' : '') + '</div>';
    }).join('');
    h += '<div class="kartu">' + gbLangkah(4) + '<h3>Keputusan Head sumber</h3>' + (adaHead ? '<p class="m">Wajib diputuskan, tanpa pilihan bawaan. Head yang tidak terpilih menjadi Inactive, bukan dipindah ke Department lain.</p>' + blok : '<p class="m">Tidak ada Head pada Department sumber.</p>') +
      '<div class="galat" id="gbGH" role="alert"></div><button class="s" onclick="gbLanjut(3)">Kembali</button> <button onclick="gbLanjut(5)">Lanjut</button></div>';
  } else {
    var r = GB.ring;
    h += '<div class="kartu">' + gbLangkah(5) + '<h3>Konfirmasi</h3><p>' + esc(r.sumber.map(function (x) { return x.nama; }).join(' + ') + ' → ' + r.tujuan + (r.tujuan_baru ? ' (baru)' : '')) + '</p><ul>' +
      [r.jumlah_staff + ' Staff berpindah ke Department tujuan; ' + r.jumlah_wm + ' Working Member mengikuti Staff-nya.',
       'Department sumber yang bukan tujuan menjadi Inactive; garis keturunan tersimpan.']
      .concat(r.head.map(function (x) { return 'Head ' + x.dept_nama + ' (' + x.nama + '): ' + (x.keputusan === 'JADI_HEAD' ? 'menjadi Head tujuan' : 'menjadi Inactive'); }))
      .concat([GB.pr.langsung ? 'Berlaku hari ini.' : 'Berlaku ' + tglPendek(GB.pr.tanggal_berlaku) + ' (dijadwalkan).', 'Notifikasi dikirim ke Staff, Head, dan Working Member yang terdampak.', 'Tidak ada pembatalan setelah berlaku.'])
      .map(function (x) { return '<li class="m">' + esc(x) + '</li>'; }).join('') + '</ul>' +
      '<label for="gbKata">Ketik <b>' + esc(d.kata) + '</b> untuk melanjutkan</label><input id="gbKata" autocomplete="off" oninput="gbKataUbah()"><div class="galat" id="gbGK" role="alert"></div>' +
      (galat ? '<div class="galat" role="alert">' + esc(galat) + '</div>' : '') +
      '<button class="s" onclick="gbLanjut(4)">Kembali</button> <button id="gbSimpan" onclick="gbKirim()" disabled>Simpan</button></div>';
  }
  el('isi').innerHTML = h;
}
async function gbLanjut(n) {
  gbBaca();
  var f = GB.f, ok = true;
  ['gbGS', 'gbGT', 'gbGA', 'gbGN', 'gbGJ', 'gbGM', 'gbGH'].forEach(function (x) { gbGalat(x, ''); });
  if (n > GB.langkah) {
    if (GB.langkah === 1) {
      if (f.sumber.length < 2) { gbGalat('gbGS', tt('Pilih dua Department sumber atau lebih')); ok = false; }
      if (!f.alasan) { gbGalat('gbGA', tt('Alasan wajib diisi')); ok = false; }
      if (!f.tgl) { gbGalat('gbGT', tt('Tanggal tidak sah (AAAA-BB-HH)')); ok = false; }
    } else if (GB.langkah === 2) {
      if (!f.mode) { gbGalat('gbGM', tt('Pilih tujuan: Department baru atau salah satu sumber')); ok = false; }
      if (f.mode === 'BARU' && !f.nama) { gbGalat('gbGN', tt('Nama Department tujuan wajib diisi')); ok = false; }
      if (f.mode === 'SUMBER' && !f.tujuan) { gbGalat('gbGJ', tt('Pilih Department tujuan')); ok = false; }
    } else if (GB.langkah === 4) {
      var kurang = f.sumber.filter(function (id) { var x = gbDept(id); return x && x.head && !f.head[id]; });
      if (kurang.length) { gbGalat('gbGH', tt('Tentukan keputusan untuk setiap Head sumber')); ok = false; }
    }
    if (!ok) { return; }
    if (n === 5) {
      var r = await ambil('gabung_pratinjau', gbData());
      if (r.kode_hasil !== 'OK') {
        var ga = r.data && r.data.galat, kunci = ga ? Object.keys(ga)[0] : '', teks = (ga && ga[kunci]) || pesanHasil(r).teks;
        var ke = {sumber_ids: [1, 'gbGS'], alasan: [1, 'gbGA'], tanggal_berlaku: [1, 'gbGT'], tujuan_mode: [2, 'gbGM'], nama_baru: [2, 'gbGN'], kode_baru: [2, 'gbGK'], tujuan_id: [2, 'gbGJ'], keputusan_head: [4, 'gbGH']}[kunci];
        if (ke) { GB.langkah = ke[0]; gbGambar(''); gbGalat(ke[1], tt(teks)); } else { GB.langkah = 4; gbGambar(''); gbGalat('gbGH', tt(teks)); }
        return;
      }
      GB.ring = r.data.ringkas; GB.pr = {langsung: r.data.langsung, tanggal_berlaku: r.data.tanggal_berlaku};
    }
  }
  GB.langkah = n; gbGambar('');
}
function gbKataUbah() { var v = el('gbKata').value.replace(/\s+/g, '').toUpperCase(); el('gbSimpan').disabled = (v !== GB.d.kata); }
async function gbKirim() {
  var b = el('gbSimpan'); b.disabled = true; gbGalat('gbGK', '');
  var data = gbData(); data.konfirmasi = el('gbKata').value; data.kode_ketukan = gbKet();
  var r = await tulisAman('gabung_simpan', data);
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { GB.hasil = r.data || {}; GB.hasil.sudah = r.kode_hasil === 'SUDAH_TERCATAT'; gbGambar(''); return; }
  GB.ket = null; b.disabled = false;
  var ga = r.data && r.data.galat, kunci = ga ? Object.keys(ga)[0] : '';
  if (kunci === 'konfirmasi') { gbGalat('gbGK', ga[kunci]); return; }
  gbGalat('gbGK', pesanHasil(r).teks);
}
function gbHasil() {
  var x = GB.hasil, teks = x.langsung === false ? 'Penggabungan dijadwalkan untuk ' + tglPendek(x.tanggal_berlaku) + '. Struktur belum berubah sampai tanggal itu.' : 'Penggabungan selesai.';
  return '<div class="kartu"><h3>Selesai</h3><p class="hijau" role="status">' + esc(teks) + '</p>' +
    (x.langsung === false ? '<p class="m">Pada tanggal berlaku syarat diperiksa ulang; bila gagal, penggabungan ditahan seluruhnya dan kamu diberi tahu di Status Sistem.</p>' : '<p class="m">Notifikasi dikirim ke Staff, Head, dan Working Member yang terdampak.</p>') +
    '<p style="margin-top:12px"><button onclick="tampilGab()">Selesai</button></p></div>';
}

/* ---------- T1.8b: Pisah Department ---------- */
var PB = {d: null, f: null, langkah: 1, ket: null, hasil: null, ring: null, pr: null, ketBatal: {}};
function pbKet() { PB.ket = PB.ket || uuid(); return PB.ket; }
async function tampilPisah(pesan) {
  muat('Memuat Department…');
  var r = await ambil('pisah_opsi');
  if (r.kode_hasil !== 'OK') { el('isi').innerHTML = galatBox(r); return; }
  PB.d = r.data; PB.f = null; PB.hasil = null; PB.ket = null; PB.ring = null;
  var d = r.data, bisa = d.departments.filter(function (x) { return x.staff.length >= 2 && !x.sibuk; }).length;
  var h = kepala('Pisah Department') + '<div class="kartu"><button class="s k" onclick="tampilGabPisah()">‹ Kembali</button> <button onclick="pbMulai()"' + (bisa < 1 ? ' disabled' : '') + '>Mulai pemisahan…</button>' +
    (pesan ? '<p class="hijau" role="status">' + esc(pesan) + '</p>' : '') +
    '<p class="m">Memisahkan satu Department menjadi dua Department baru atau lebih. Tiap Staff ditetapkan ke satu tujuan, Working Member mengikuti Staff-nya, dan Department sumber menjadi Inactive. Semua-atau-tidak-sama-sekali; tidak ada pembatalan setelah berlaku.</p>' +
    (bisa < 1 ? '<p class="m">Dibutuhkan minimal satu Department aktif dengan dua Staff atau lebih.</p>' : '') + '</div>';
  h += '<div class="kartu"><h3>Pemisahan terjadwal</h3>';
  if (!d.terjadwal.length) { h += '<p class="m">Tidak ada yang terjadwal.</p>'; }
  d.terjadwal.forEach(function (x, i) {
    h += '<div class="baris" style="cursor:default;align-items:flex-start"><div class="grow"><b>' + esc(x.sumber) + '</b><div class="m">' + esc(x.ringkasan) + '</div><div class="m">Berlaku ' + tglPendek(x.tanggal) + '</div>' +
      (x.status === 'DITAHAN' ? '<div style="margin-top:6px"><span class="pill p-bad" style="position:static">Ditahan</span><div class="m">' + esc(x.alasan) + '</div></div>' : (x.alasan ? '<div class="m">' + esc('Alasan: ' + x.alasan) + '</div>' : '')) +
      '<div class="galat" id="pbGB_' + i + '" role="alert"></div><div style="margin-top:8px"><button class="s" onclick="pbBatal(' + i + ')">Batalkan</button></div></div></div>';
  });
  h += '</div>';
  if (d.riwayat.length) {
    h += '<div class="kartu"><h3>Riwayat pemisahan</h3>' + d.riwayat.map(function (x) { return '<div class="baris" style="cursor:default;padding:4px 0"><div class="grow"><b>' + esc(x.asal + ' → ' + x.hasil) + '</b><div class="m">' + tglPendek(x.tanggal) + '</div></div></div>'; }).join('') + '</div>';
  }
  el('isi').innerHTML = h;
}
async function pbBatal(i) {
  var x = PB.d.terjadwal[i], g = el('pbGB_' + i); g.textContent = '';
  PB.ketBatal[x.id] = PB.ketBatal[x.id] || uuid();
  var r = await tulisAman('pisah_batal', {id: x.id, kode_ketukan: PB.ketBatal[x.id]});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tampilPisah('Pemisahan terjadwal dibatalkan.'); return; }
  delete PB.ketBatal[x.id]; g.textContent = pesanHasil(r).teks;
}
function pbMulai() { PB.f = {sumber: '', tgl: PB.d.hari, alasan: '', tujuan: ['', ''], kode: ['', ''], staff: {}, cara: '', head: ''}; PB.langkah = 1; PB.ket = null; PB.ring = null; pbGambar(''); }
function pbDept(id) { return PB.d.departments.filter(function (x) { return x.id === id; })[0] || null; }
function pbBaca() {
  var f = PB.f;
  if (PB.langkah === 1) {
    var r = document.querySelector('input[name="pbSumber"]:checked'), baru = r ? r.value : '';
    if (baru !== f.sumber) { f.staff = {}; f.cara = ''; f.head = ''; }
    f.sumber = baru; f.tgl = el('pbTgl').value; f.alasan = el('pbAlasan').value.trim();
  } else if (PB.langkah === 2) {
    f.tujuan = f.tujuan.map(function (n, i) { var e = el('pbN_' + i); return e ? e.value.trim() : n; });
    f.kode = f.tujuan.map(function (n, i) { var e = el('pbK_' + i); return e ? e.value.trim() : (f.kode[i] || ''); });
  } else if (PB.langkah === 3) {
    var dp = pbDept(f.sumber);
    if (dp && f.cara === 'CUSTOM') { dp.staff.forEach(function (st) { var e = el('pbS_' + st.id); if (e) { if (e.value === '') { delete f.staff[st.id]; } else { f.staff[st.id] = Number(e.value); } } }); }
  } else if (PB.langkah === 4) {
    var c = document.querySelector('input[name="pbH"]:checked'); f.head = c ? c.value : '';
  }
}
function pbData() {
  var f = PB.f, st = {};
  Object.keys(f.staff).forEach(function (k) { st[k] = f.staff[k]; });
  return {sumber_id: f.sumber, tujuan: f.tujuan.map(function (n, i) { return {nama: n, kode: (f.kode[i] || '')}; }), staff_tujuan: st, head_tujuan: f.head === '' ? '' : (f.head === 'INACTIVE' ? 'INACTIVE' : Number(f.head)), tanggal_berlaku: f.tgl, alasan: f.alasan};
}
function pbTambah() { pbBaca(); if (PB.f.tujuan.length < PB.d.maks_tujuan) { PB.f.tujuan.push(''); PB.f.kode.push(''); } pbGambar(''); }
function pbHapus(i) {
  pbBaca(); var f = PB.f; if (f.tujuan.length <= PB.d.min_tujuan) { return; }
  f.tujuan.splice(i, 1); f.kode.splice(i, 1);
  Object.keys(f.staff).forEach(function (k) { if (f.staff[k] === i) { delete f.staff[k]; } else if (f.staff[k] > i) { f.staff[k]--; } });
  if (f.cara.indexOf('SEMUA:') === 0) { var ci = Number(f.cara.split(':')[1]); f.cara = (ci === i) ? '' : (ci > i ? 'SEMUA:' + (ci - 1) : f.cara); if (f.cara === '') { f.staff = {}; } }
  if (f.head !== '' && f.head !== 'INACTIVE') { var n = Number(f.head); f.head = (n === i) ? '' : String(n > i ? n - 1 : n); }
  pbGambar('');
}
function pbCaraUbah() {
  pbBaca(); var f = PB.f, v = el('pbCara').value, dp = pbDept(f.sumber);
  f.cara = v; f.staff = {};
  if (v.indexOf('SEMUA:') === 0 && dp) { var i = Number(v.split(':')[1]); dp.staff.forEach(function (st) { f.staff[st.id] = i; }); }
  pbGambar('');
}
function pbUbahStaff() { pbBaca(); pbGambar(''); }
function pbLangkah(n) { return '<p class="m" style="margin:2px 0 8px">Langkah ' + n + ' dari 5</p>'; }
function pbGalat(id, t) { var e = el(id); if (e) { e.textContent = t; } }
function pbGambar(galat) {
  var f = PB.f, d = PB.d, h = kepala('Pisah Department');
  if (PB.hasil) { el('isi').innerHTML = h + pbHasil(); return; }
  h += '<div class="ban"><p style="font-weight:700">Semua-atau-tidak-sama-sekali</p><p class="cap">Tidak ada pembatalan setelah berlaku. Data sebelum tanggal berlaku tetap atas Department lama.</p></div>';
  var dp = pbDept(f.sumber);
  if (PB.langkah === 1) {
    h += '<div class="kartu">' + pbLangkah(1) + '<h3>Pilih Department yang dipisah</h3><p class="m">Pilih satu.</p>' + d.departments.map(function (x) {
      var off = x.sibuk || x.staff.length < 2;
      return '<label class="cek"><input type="radio" name="pbSumber" value="' + esc(x.id) + '"' + (f.sumber === x.id ? ' checked' : '') + (off ? ' disabled' : '') + '> <span>' + esc(namaKode(x)) +
        '<span class="m" style="display:block">' + esc('Staff ' + x.staff.length + ' · Working Member ' + x.wm + ' · ' + (x.head ? 'Head: ' + x.head.nama : 'Belum ada Head')) + '</span>' +
        (x.sibuk ? '<span class="m" style="display:block">Ada operasi terjadwal</span>' : (x.staff.length < 2 ? '<span class="m" style="display:block">Butuh minimal dua Staff</span>' : '')) + '</span></label>';
    }).join('') + '<div class="galat" id="pbGS" role="alert"></div>' +
      '<label for="pbTgl">Tanggal berlaku</label>' + tglF('pbTgl', f.tgl, d.hari) + '<div class="galat" id="pbGT" role="alert"></div>' +
      '<p class="m">Hari ini berlaku langsung; tanggal berikutnya dijadwalkan.</p>' +
      '<label for="pbAlasan">Alasan <span>*</span></label><textarea id="pbAlasan" rows="3" maxlength="200" placeholder="Tulis alasan (maks. 200 karakter)">' + esc(f.alasan) + '</textarea><div class="galat" id="pbGA" role="alert"></div>' +
      '<button class="s" onclick="tampilPisah()">Batal</button> <button onclick="pbLanjut(2)">Lanjut</button></div>';
  } else if (PB.langkah === 2) {
    h += '<div class="kartu">' + pbLangkah(2) + '<h3>Tentukan Department tujuan</h3><p class="m">Minimal dua, maksimal enam. Semua tujuan adalah Department baru dengan nama yang berbeda.</p>' +
      f.tujuan.map(function (n, i) {
        return '<label for="pbN_' + i + '">Nama tujuan ' + (i + 1) + ' <span>*</span></label><div style="display:flex;gap:8px;align-items:center"><input id="pbN_' + i + '" maxlength="100" value="' + esc(n) + '" style="flex:1"><input id="pbK_' + i + '" maxlength="8" aria-label="Kode singkat (opsional)" placeholder="Kode" autocapitalize="characters" value="' + esc(f.kode[i] || '') + '" style="width:84px">' +
          (f.tujuan.length > d.min_tujuan ? '<button class="s k" onclick="pbHapus(' + i + ')">Hapus</button>' : '') + '</div>';
      }).join('') + '<div class="galat" id="pbGN" role="alert"></div>' +
      (f.tujuan.length < d.maks_tujuan ? '<p><button class="s k" onclick="pbTambah()">Tambah tujuan</button></p>' : '') +
      '<button class="s" onclick="pbLanjut(1)">Kembali</button> <button onclick="pbLanjut(3)">Lanjut</button></div>';
  } else if (PB.langkah === 3) {
    var opt = function (sel) { return '<option value="">— pilih —</option>' + f.tujuan.map(function (n, i) { return '<option value="' + i + '"' + (sel === i ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join(''); };
    var cara = '<option value="">— pilih —</option>' + f.tujuan.map(function (n, i) { return '<option value="SEMUA:' + i + '"' + (f.cara === 'SEMUA:' + i ? ' selected' : '') + '>' + esc('Semua Staff ke ' + n) + '</option>'; }).join('') +
      '<option value="CUSTOM"' + (f.cara === 'CUSTOM' ? ' selected' : '') + '>Atur satu per satu</option>';
    var hitung = f.tujuan.map(function () { return 0; });
    dp.staff.forEach(function (st) { if (f.staff[st.id] !== undefined) { hitung[f.staff[st.id]]++; } });
    h += '<div class="kartu">' + pbLangkah(3) + '<h3>Tetapkan Staff ke tujuan</h3><p class="m">Tiap Staff wajib ditetapkan ke tepat satu tujuan, tanpa pilihan bawaan. Working Member mengikuti Staff-nya.</p>' +
      '<label for="pbCara">Cara penetapan Staff</label><select id="pbCara" onchange="pbCaraUbah()">' + cara + '</select>' +
      (f.cara === 'CUSTOM' ? dp.staff.map(function (st) {
        return '<div class="baris" style="cursor:default;align-items:center;gap:8px"><div class="grow"><b>' + esc(st.nama) + '</b><div class="m">Working Member ' + st.wm + '</div></div>' +
          '<select id="pbS_' + esc(st.id) + '" aria-label="' + esc(st.nama) + '" onchange="pbUbahStaff()" style="max-width:48%">' + opt(f.staff[st.id] === undefined ? -1 : f.staff[st.id]) + '</select></div>';
      }).join('') : (f.cara ? dp.staff.map(function (st) {
        return '<div class="baris" style="cursor:default;align-items:center;gap:8px"><div class="grow"><b>' + esc(st.nama) + '</b><div class="m">Working Member ' + st.wm + '</div></div><span class="m">' + esc(f.tujuan[f.staff[st.id]]) + '</span></div>';
      }).join('') : '')) +
      '<h3 style="margin-top:12px">Jumlah per tujuan</h3>' + f.tujuan.map(function (n, i) { return '<div class="baris" style="cursor:default;padding:2px 0"><div class="grow"><b>' + esc(n) + '</b></div><span class="m">' + hitung[i] + ' Staff</span></div>'; }).join('') +
      (f.cara && hitung.some(function (x) { return x === 0; }) ? '<p class="m">Tujuan tanpa Staff akan dibuat kosong.</p>' : '') +
      '<div class="galat" id="pbGSt" role="alert"></div>' +
      '<button class="s" onclick="pbLanjut(2)">Kembali</button> <button onclick="pbLanjut(4)">Lanjut</button></div>';
  } else if (PB.langkah === 4) {
    h += '<div class="kartu">' + pbLangkah(4) + '<h3>Keputusan Head sumber</h3>';
    if (dp && dp.head) {
      h += '<p class="m">Wajib diputuskan, tanpa pilihan bawaan. Head memimpin satu Department tujuan, atau menjadi Inactive.</p><b>' + esc('Head: ' + dp.head.nama) + '</b>' +
        f.tujuan.map(function (n, i) { return '<label class="cek"><input type="radio" name="pbH" value="' + i + '"' + (f.head === String(i) ? ' checked' : '') + '> <span>' + esc('Memimpin ' + n) + '</span></label>'; }).join('') +
        '<label class="cek"><input type="radio" name="pbH" value="INACTIVE"' + (f.head === 'INACTIVE' ? ' checked' : '') + (dp.head.admin ? ' disabled' : '') + '> <span>Tidak aktif pada tanggal berlaku</span></label>' +
        (dp.head.admin ? '<p class="m">Akun Administrator tidak dapat dijadikan Inactive.</p>' : '');
    } else { h += '<p class="m">Tidak ada Head pada Department sumber.</p>'; }
    h += '<div class="galat" id="pbGH" role="alert"></div><button class="s" onclick="pbLanjut(3)">Kembali</button> <button onclick="pbLanjut(5)">Lanjut</button></div>';
  } else {
    var r = PB.ring;
    h += '<div class="kartu">' + pbLangkah(5) + '<h3>Konfirmasi</h3><p><b>' + esc(r.sumber) + '</b> → ' + esc(r.tujuan.map(function (x) { return x.nama; }).join(' + ')) + '</p>' +
      r.tujuan.map(function (x) { return '<div class="baris" style="cursor:default;align-items:flex-start;padding:4px 0"><div class="grow"><b>' + esc(x.nama) + '</b><div class="m">' + esc('Staff ' + x.staff + ' · Working Member ' + x.wm) + '</div>' + (x.head ? '<div class="m">' + esc('Head: ' + r.head.nama) + '</div>' : '') + '</div></div>'; }).join('') +
      '<ul>' + [r.jumlah_staff + ' Staff berpindah ke Department tujuan; ' + r.jumlah_wm + ' Working Member mengikuti Staff-nya.', 'Department sumber menjadi Inactive; garis keturunan tersimpan.']
        .concat(r.head ? [r.head.keputusan === 'INACTIVE' ? 'Head ' + r.head.nama + ': menjadi Inactive' : 'Head ' + r.head.nama + ' memimpin ' + r.head.tujuan] : [])
        .concat([PB.pr.langsung ? 'Berlaku hari ini.' : 'Berlaku ' + tglPendek(PB.pr.tanggal_berlaku) + ' (dijadwalkan).', 'Notifikasi dikirim ke Staff, Head, dan Working Member yang terdampak.', 'Tidak ada pembatalan setelah berlaku.'])
        .map(function (x) { return '<li class="m">' + esc(x) + '</li>'; }).join('') + '</ul>' +
      '<label for="pbKata">Ketik <b>' + esc(d.kata) + '</b> untuk melanjutkan</label><input id="pbKata" autocomplete="off" oninput="pbKataUbah()"><div class="galat" id="pbGK" role="alert"></div>' +
      (galat ? '<div class="galat" role="alert">' + esc(galat) + '</div>' : '') +
      '<button class="s" onclick="pbLanjut(4)">Kembali</button> <button id="pbSimpan" onclick="pbKirim()" disabled>Simpan</button></div>';
  }
  el('isi').innerHTML = h;
}
async function pbLanjut(n) {
  pbBaca();
  var f = PB.f, ok = true;
  ['pbGS', 'pbGT', 'pbGA', 'pbGN', 'pbGSt', 'pbGH'].forEach(function (x) { pbGalat(x, ''); });
  if (n > PB.langkah) {
    if (PB.langkah === 1) {
      if (!f.sumber) { pbGalat('pbGS', tt('Pilih Department yang dipisah')); ok = false; }
      if (!f.alasan) { pbGalat('pbGA', tt('Alasan wajib diisi')); ok = false; }
      if (!f.tgl) { pbGalat('pbGT', tt('Tanggal tidak sah (AAAA-BB-HH)')); ok = false; }
    } else if (PB.langkah === 2) {
      var kosong = f.tujuan.some(function (x) { return !x; });
      var ganda = f.tujuan.some(function (x, i) { return f.tujuan.some(function (y, j) { return i !== j && x.toLowerCase() === y.toLowerCase(); }); });
      if (kosong) { pbGalat('pbGN', tt('Isi nama untuk setiap Department tujuan')); ok = false; } else if (ganda) { pbGalat('pbGN', tt('Nama tujuan tidak boleh sama satu dengan lainnya')); ok = false; }
    } else if (PB.langkah === 3) {
      var dp = pbDept(f.sumber), tanpa = dp.staff.filter(function (st) { return f.staff[st.id] === undefined; });
      if (!f.cara) { pbGalat('pbGSt', tt('Pilih cara penetapan Staff')); ok = false; }
      else if (tanpa.length) { pbGalat('pbGSt', tt('Tetapkan tujuan untuk setiap Staff')); ok = false; }
    } else if (PB.langkah === 4) {
      var dh = pbDept(f.sumber);
      if (dh && dh.head && f.head === '') { pbGalat('pbGH', tt('Tentukan keputusan untuk Head sumber')); ok = false; }
    }
    if (!ok) { return; }
    if (n === 5) {
      var r = await ambil('pisah_pratinjau', pbData());
      if (r.kode_hasil !== 'OK') {
        var ga = r.data && r.data.galat, kunci = ga ? Object.keys(ga)[0] : '', teks = (ga && ga[kunci]) || pesanHasil(r).teks;
        var ke = {sumber_id: [1, 'pbGS'], alasan: [1, 'pbGA'], tanggal_berlaku: [1, 'pbGT'], tujuan: [2, 'pbGN'], staff_tujuan: [3, 'pbGSt'], head_tujuan: [4, 'pbGH']}[kunci];
        if (ke) { PB.langkah = ke[0]; pbGambar(''); pbGalat(ke[1], tt(teks)); } else { PB.langkah = 4; pbGambar(''); pbGalat('pbGH', tt(teks)); }
        return;
      }
      PB.ring = r.data.ringkas; PB.pr = {langsung: r.data.langsung, tanggal_berlaku: r.data.tanggal_berlaku};
    }
  }
  PB.langkah = n; pbGambar('');
}
function pbKataUbah() { var v = el('pbKata').value.replace(/\s+/g, '').toUpperCase(); el('pbSimpan').disabled = (v !== PB.d.kata); }
async function pbKirim() {
  var b = el('pbSimpan'); b.disabled = true; pbGalat('pbGK', '');
  var data = pbData(); data.konfirmasi = el('pbKata').value; data.kode_ketukan = pbKet();
  var r = await tulisAman('pisah_simpan', data);
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { PB.hasil = r.data || {}; PB.hasil.sudah = r.kode_hasil === 'SUDAH_TERCATAT'; pbGambar(''); return; }
  PB.ket = null; b.disabled = false;
  var ga = r.data && r.data.galat, kunci = ga ? Object.keys(ga)[0] : '';
  if (kunci === 'konfirmasi') { pbGalat('pbGK', ga[kunci]); return; }
  pbGalat('pbGK', pesanHasil(r).teks);
}
function pbHasil() {
  var x = PB.hasil, teks = x.langsung === false ? 'Pemisahan dijadwalkan untuk ' + tglPendek(x.tanggal_berlaku) + '. Struktur belum berubah sampai tanggal itu.' : 'Pemisahan selesai.';
  return '<div class="kartu"><h3>Selesai</h3><p class="hijau" role="status">' + esc(teks) + '</p>' +
    (x.langsung === false ? '<p class="m">Pada tanggal berlaku syarat diperiksa ulang; bila gagal, pemisahan ditahan seluruhnya dan kamu diberi tahu di Status Sistem.</p>' : '<p class="m">Notifikasi dikirim ke Staff, Head, dan Working Member yang terdampak.</p>') +
    '<p style="margin-top:12px"><button onclick="tampilPisah()">Selesai</button></p></div>';
}

// Arsip (hanya baca) untuk akun lama dari Group Department yang diarsipkan
async function tampilArsip() {
  muat('Memuat arsip…');
  var r = await ambil('arsip_saya');
  if (r.kode_hasil !== 'OK') { el('isi').innerHTML = galatBox(r); return; }
  var d = r.data, h = kepala('Arsip');
  if (!d.ada) { el('isi').innerHTML = h + '<div class="kartu"><button class="s k" onclick="tampilInactive()">‹ Kembali</button><p class="m">Tidak ada arsip untuk akunmu.</p></div>'; return; }
  var lst = function (arr, f) { return arr.length ? arr.map(f).join('') : '<p class="m">Tidak ada.</p>'; };
  var baris = function (a, b, c) { return '<div class="baris" style="cursor:default;padding:4px 0"><div class="grow"><b>' + esc(a) + '</b>' + (b ? '<div class="m">' + esc(b) + '</div>' : '') + '</div><span class="m">' + esc(c) + '</span></div>'; };
  var rentang = function (x) { return tglPendek(x.dari) + ' – ' + (x.sampai ? tglPendek(x.sampai) : 'sekarang'); };
  h += '<div class="ban"><p style="font-weight:700">Arsip hanya baca</p><p class="cap">Data ini tersimpan dan tidak dapat diubah.</p></div>' +
    '<div class="kartu"><button class="s k" onclick="tampilInactive()">‹ Kembali</button><h3>' + esc(d.group.nama) + '</h3><p class="m">' + esc('Aktif ' + tglPendek(d.group.tanggal_mulai) + ' sampai diarsipkan ' + tglPendek(d.group.tanggal_arsip)) + '</p>' +
    '<p>' + esc(d.saya.nama) + '</p>' + (d.saya.periode_mulai ? '<p class="m">' + esc('Periode ' + d.saya.periode_mulai + ' s.d. ' + d.saya.periode_selesai) + '</p>' : '') +
    (d.saya.inactive_sejak ? '<p class="m">' + esc('Tidak aktif sejak ' + tglPendek(d.saya.inactive_sejak)) + '</p>' : '') + '</div>' +
    '<div class="kartu"><h3>Penempatan</h3>' + lst(d.penempatan, function (x) { return baris(x.unit, x.jenis === 'STAFF' ? 'Staff' : (x.jenis === 'DEPT_HEAD' ? 'Department Head' : 'Group Department Head'), rentang(x)); }) + '</div>' +
    (d.staff.length ? '<div class="kartu"><h3>Staff pengampu</h3>' + lst(d.staff, function (x) { return baris(x.nama, '', rentang(x)); }) + '</div>' : '') +
    (d.jabatan.length ? '<div class="kartu"><h3>Jabatan Formal</h3>' + lst(d.jabatan, function (x) { return baris(x.nama, '', rentang(x)); }) + '</div>' : '') +
    '<div class="kartu"><h3>Segera tersedia</h3><ul>' + d.belum_tersedia.map(function (x) { return '<li class="m">' + esc(x) + '</li>'; }).join('') + '</ul></div>';
  el('isi').innerHTML = h;
}

function namaKode(x) { return (x && x.kode ? x.kode + ' | ' : '') + (x ? x.nama : ''); }
function unitNama(x) { return x ? (x.kode ? '<span class="kdu">' + esc(x.kode) + '</span><span class="kds"> | </span>' : '') + esc(x.nama) : ''; }
var LN_FN = [], LN_AKHIR = '', LN_LANJUT = false;   // Index 554: sub-layar terakhir di menu Lainnya diingat saat berpindah menu
function barisMenu(teks, fn, bd) { var li = LN_FN.push(fn) - 1; return '<div class="baris" onclick="if(HAL===\'lainnya\'&&!/^buka\\(/.test(LN_FN[' + li + '])){LN_AKHIR=LN_FN[' + li + ']}el(\'isi\').dataset.akar=\'\';DARI_BARIS=true;ASAL=HAL;ASAL_Y=window.scrollY||0;setTimeout(function(){DARI_BARIS=false},0);' + fn + '"><div class="grow">' + esc(teks) + '</div>' + (bd ? bdg(bd) : '') + '<span aria-hidden="true">›</span></div>'; }

function kembaliAsal() { DARI_BARIS = false; var a = ASAL || 'lainnya', y = ASAL_Y; ASAL = ''; ASAL_Y = 0; buka(a); ypPulihMulai(y); }
(function () {
  var isi = document.getElementById('isi'); if (!isi || !window.MutationObserver) { return; }
  var ob = new MutationObserver(function () {
    if (!ASAL || isi.dataset.akar === '1') { return; }
    var ada = [].some.call(isi.querySelectorAll('button'), function (b) { return /^(‹\s*)?(Kembali|Back)$/.test(b.textContent.trim()) || /^‹/.test(b.textContent.trim()); });
    if (ada || isi.querySelector('.kembali-umum')) { return; }
    ob.disconnect();
    isi.insertAdjacentHTML('afterbegin', '<div class="kembali-umum"><button class="s k" onclick="kembaliAsal()">' + esc(tt('‹ Kembali')) + '</button></div>');
    ob.observe(isi, {childList: true});
  });
  ob.observe(isi, {childList: true});
})();
