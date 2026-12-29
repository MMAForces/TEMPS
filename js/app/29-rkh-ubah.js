/* TEMPS-Web | js/app/29-rkh-ubah.js | dipecah dari Index.html v860 (baris 15572-15779) | Web 861 | 7 Des 2026 */
/* ===== CH-148 (Index 609): ubah beberapa rencana sekaligus setelah Submit (hanya Danton dan Staff). Daftar tampil seketika dari data layar; perubahan dicatat di memori dan dikirim sekali saat Simpan semua ===== */
function rkBanyakBisa(d) { return !!(d && d.hari_kerja && !d.final && d.hak && d.hak.buat && d.rencana && (d.total_tim !== 0 || d.rencana.length)); }   // Index 617: berlaku untuk RKH draft maupun yang sudah Submit (ubah satu per satu ditiadakan)
function rkBanyakJumlah() { var B = RK.banyak; return B ? Object.keys(B.ubah).length + Object.keys(B.hapus).length + B.baru.length : 0; }
function rkBanyakBuka() {
  var d = RK.d; if (!rkBanyakBisa(d) || RK.banyak || RK.banyakMembuka) { return; }   // Index 619: tombol tetap tampil saat panel terbuka; klik ulang tidak melakukan apa-apa
  var mulai = function () {
    RK.banyakMembuka = false;
    var d2 = RK.d; if (RK.banyak || !rkBanyakBisa(d2)) { return; }
    RK.banyak = {asli: d2, ubah: {}, hapus: {}, baru: [], n: 0, kirim: false, paksa: false};
    rkKatalogSiap();   // senyap di latar: katalog siap saat Ubah/Tambah dipilih
    rkBanyakGambar();
  };
  var p = el('rkPanel');
  if (p && !p._kl) {   // Index 619: form Tambah rencana masih terbuka: ditutup dulu (animasi keluar), baru panel Ubah RKH muncul
    RK.banyakMembuka = true;
    rkPanelTutup(false, true);
    setTimeout(mulai, 230);
    return;
  }
  mulai();
}
function rkTutupFormTerbuka() {   // Index 619: setelah Submit berhasil, form/panel yang masih terbuka ditutup (perubahan Ubah RKH yang belum disimpan dibuang)
  var buang = RK.banyak ? rkBanyakJumlah() : 0;
  if (RK.banyak) { RK.d = RK.banyak.asli; RK.banyak = null; }
  RK.form = null;
  if (el('rkPanel')) { rkPanelTutup(false, true); }
  return buang;
}
function rkBanyakObj(p, lama, kunci) {   // bentuk rencana (seperti rkh_lihat) dari isian form, untuk tampilan dan ketersediaan
  var d = RK.banyak.asli, kat = KAT.d || {main: [], sub: []}, nm = function (id) { var a = d.anggota.filter(function (x) { return x.id === id; })[0]; return a ? a.nama : ''; };
  var sub = (kat.sub || []).filter(function (x) { return x.id === p.sub_id; })[0], main = sub ? (kat.main || []).filter(function (m) { return m.id === sub.main_id; })[0] : null;
  var sxNama = (p.sub_tambahan !== undefined ? p.sub_tambahan : (lama ? (lama.sub_tambahan || []) : [])).map(function (id) { var x = (kat.sub || []).filter(function (y) { return y.id === id; })[0]; return x ? x.nama : id; });
  var sxUsul = p.usul_sub_tambahan !== undefined ? p.usul_sub_tambahan.slice() : (lama ? (lama.sub_usul_tambahan || []).slice() : []);
  var usul = !!p.usul_sub_nama, adaUsul = usul || sxUsul.length > 0;   // Index 627: usulan Main/Sub baru dicatat di daftar sebelum Simpan semua
  if (usul) { sub = {nama: p.usul_sub_nama}; main = p.usul_main_nama ? {nama: p.usul_main_nama} : ((kat.main || []).filter(function (m) { return m.id === p.usul_main_id; })[0] || null); }
  var sesi = (p.sesi && p.sesi.length ? p.sesi : [[p.jam_mulai, p.jam_selesai]]).map(function (z) { return [z[0], z[1]]; });
  var kt = d.lokasi_katalog || [], lama0 = (lama && lama.lokasi) || [];
  var lok = (p.lokasi_ids || []).map(function (id) { return kt.filter(function (x) { return x.id === id; })[0] || lama0.filter(function (x) { return x.id === id; })[0] || {id: id, nama: id}; });
  return {id: kunci || p.id, tamu: lama ? lama.tamu : [], catatan: lama ? lama.catatan : [], versi: lama ? lama.versi : '', sub_id: usul ? '' : (p.sub_id || (lama ? lama.sub_id : '')), main: main ? main.nama : (lama ? lama.main : ''), sub: rkSubGabung([sub ? sub.nama : (lama ? (lama.sub_utama || lama.sub) : '')].concat(sxNama, sxUsul)), sub_usul_tambahan: sxUsul, usul_primer: usul, sub_utama: sub ? sub.nama : (lama ? (lama.sub_utama || lama.sub) : ''), sub_tambahan: p.sub_tambahan !== undefined ? p.sub_tambahan.slice() : (lama ? (lama.sub_tambahan || []) : []), category: lama ? lama.category : '', um: lama ? lama.um : 9999, us: lama ? lama.us : 9999,
    jam_mulai: p.jam_mulai, jam_selesai: p.jam_selesai, sesi: sesi, pic: {id: p.pic_id, nama: nm(p.pic_id)},
    anggota: (p.anggota_ids || []).filter(function (id) { return id !== p.pic_id; }).map(function (id) { return {id: id, nama: nm(id), rentang: (p.anggota_rentang && p.anggota_rentang[id]) || sesi, kustom: !!(p.anggota_rentang && p.anggota_rentang[id])}; }),
    lokasi: lok, pembuat: lama ? lama.pembuat : {id: d.saya_id, nama: nm(d.saya_id)}, usulan_pending: adaUsul, usul_sub_baru: adaUsul, usul_main_baru: adaUsul && !!p.usul_main_nama && !p.usul_main_id && !(kat.main || []).some(function (m) { return String(m.nama).trim().toLowerCase() === String(p.usul_main_nama).trim().toLowerCase(); }), penanda: '', bisa_ubah: true};
}
function rkBanyakD2() {   // data hari itu menurut keadaan setelah semua perubahan yang sudah dicatat
  var B = RK.banyak, d = B.asli, r2 = [];
  d.rencana.forEach(function (r) { if (B.hapus[r.id]) { return; } r2.push(B.ubah[r.id] ? rkBanyakObj(B.ubah[r.id], r) : r); });
  B.baru.forEach(function (b) { r2.push(rkBanyakObj(b.p, null, b.k)); });
  var d2 = Object.assign({}, d, {rencana: r2});
  d2.anggota = d.anggota.map(function (a) {
    var t = [];
    r2.forEach(function (r) {
      var iv = null;
      if (r.pic.id === a.id) { iv = r.sesi; } else { var q = r.anggota.filter(function (x) { return x.id === a.id; })[0]; if (q) { iv = q.rentang; } }
      if (iv) { iv.forEach(function (x) { t.push({rencana_id: r.id, sub: r.sub, mulai: x[0], selesai: x[1]}); }); }
    });
    ajkTerplot(a).forEach(function (x) { t.push(x); });   // CH-275 tahap 2: jam ajakan tetap terkunci
    t.sort(function (x, y) { return x.mulai < y.mulai ? -1 : (x.mulai > y.mulai ? 1 : 0); });
    return Object.assign({}, a, {terplot: t});
  });
  return d2;
}
function rkBanyakCelah(d2) {   // sama dengan hitungan server: jam kerja dikurangi gabungan rencana tiap orang yang diharapkan bekerja
  var jk = (d2.jam_kerja || []).map(function (z) { return [rkMenit(z[0]), rkMenit(z[1])]; }), out = [];
  d2.anggota.forEach(function (a) {
    if (!a.diharapkan) { return; }
    var iv = (a.terplot || []).map(function (x) { return [rkMenit(x.mulai), rkMenit(x.selesai)]; }).sort(function (x, y) { return x[0] - y[0]; }), g = [];
    jk.forEach(function (s) {
      var cur = s[0];
      iv.forEach(function (x) { if (x[1] <= s[0] || x[0] >= s[1]) { return; } if (x[0] > cur) { g.push([cur, Math.min(x[0], s[1])]); } cur = Math.max(cur, x[1]); });
      if (cur < s[1]) { g.push([cur, s[1]]); }
    });
    if (g.length) { out.push({id: a.id, nama: a.nama, g: g}); }
  });
  return out;
}
function rkBanyakGambar() {
  var B = RK.banyak; if (!B) { return; }
  var d2 = rkBanyakD2(), celah = rkBanyakCelah(d2), n = rkBanyakJumlah(), staff = !!(B.asli.hak && B.asli.hak.staff_pasca);
  var urut = d2.rencana.concat(B.asli.rencana.filter(function (r) { return B.hapus[r.id]; })).sort(function (a, b) { return a.jam_mulai < b.jam_mulai ? -1 : (a.jam_mulai > b.jam_mulai ? 1 : 0); });
  var baris = urut.map(function (r) {
    var kunci = String(r.id), baru = kunci.indexOf('_b') === 0, hp = !!B.hapus[kunci], ub = !!B.ubah[kunci];
    var st = hp ? '<span class="pn-chip tk-tl">' + esc(tt('Dihapus')) + '</span>' : ((r.usulan_pending && baru) ? '' : (baru || r.usulan_pending && ub) ? '<span class="pn-chip pn-k1">' + esc(tt('Belum disimpan')) + '</span>' : (ub ? '<span class="pn-chip pn-k1">' + esc(tt('Diubah')) + '</span>' : ''));
    var boleh = baru || r.bisa_ubah !== false;   // Index 617: anggota biasa pada draft hanya boleh mengubah rencana buatan sendiri
    var aksi = !boleh ? '<span class="m">' + (r.pembuat && r.pembuat.nama ? esc(tt('Dibuat oleh')) + ' ' + esc(r.pembuat.nama) : esc(tt('Dibuat orang lain'))) + '</span>' : hp ? pjIb('batalSelesai', 'Pulihkan', 'rkBanyakPulih(\'' + esc(kunci) + '\')')
      : pjIb('ubah', 'Ubah', 'rkBanyakEdit(\'' + esc(kunci) + '\')') + (ub ? pjIb('batalSelesai', 'Batalkan perubahan', 'rkBanyakBatalUbah(\'' + esc(kunci) + '\')') : '') + pjIb('hapus', baru ? 'Buang' : 'Hapus', 'rkBanyakHapus(\'' + esc(kunci) + '\')');
    return '<div class="ak-b bn-r' + (hp ? ' hp' : '') + (ub || baru ? ' ub' : '') + '"><div class="bn-t"><b class="bn-j">' + esc(rkTeksJamR(r).replace(/–/g, ' - ')) + '</b> · <span class="bn-j">' + esc(r.sub) + '</span> ' + (r.usul_sub_baru ? '<span class="pn-chip pn-k1">' + esc(tt('Baru')) + '</span> ' : '') + st + '</div><div class="bn-bw"><div class="grow">' +
      (r.main ? '<div class="m"><b>' + esc(r.main) + '</b>' + (r.usul_main_baru ? ' <span class="pn-chip pn-k1">' + esc(tt('Baru')) + '</span>' : '') + '</div>' : '') + '<div class="m">PIC ' + esc(r.pic.nama || '—') + ' · ' + (r.anggota.length ? esc(r.anggota.map(function (x) { return x.nama || x.id; }).join(', ')) : esc(tt('tanpa anggota'))) + '</div></div><div class="bn-a">' + aksi + '</div></div></div>';
  }).join('');
  var sudahSubmit = !!B.asli.submit;
  var infoSub = !sudahSubmit ? 'RKH masih draft.' + (B.asli.hak && !B.asli.hak.ubah_semua ? ' Anda hanya dapat mengubah rencana buatan sendiri.' : '') : staff ? 'RKH sudah disubmit Danton. Submit tetap berlaku asalkan RKH tetap lengkap setelah semua perubahan; Danton diberi tahu.' : 'RKH sudah disubmit. Menyimpan perubahan membatalkan Submit; Pemegang RKH wajib Submit ulang setelah RKH lengkap.';
  var h = '<div class="rf">' + rkKepala('Ubah RKH', tglPanjang(d2.tanggal), '<span class="pn-chip ' + (celah.length ? 'tk-tl' : 'pn-k2') + '" role="status" aria-live="polite">' + esc(tt(celah.length ? 'Belum lengkap' : 'Lengkap')) + '</span>') + '<div class="pita">' + esc(infoSub) + '</div>' +
    (staff && celah.length ? '<div class="m">' + esc(tt('Staff baru dapat menyimpan bila RKH lengkap.')) + '</div>' : '') +
    baris + '<div class="bn-tb"><button type="button" class="s" onclick="rkBanyakEdit(\'\')">+ ' + esc(tt('Tambah rencana')) + '</button></div>' +
    '<div class="bn-pl">' + rkSekBelumTerplot(Object.assign({}, d2, {celah: celah.map(function (c) { return {wm_id: c.id, nama: c.nama, celah: c.g.map(function (x) { return rkJamTeks(x[0]) + '–' + rkJamTeks(x[1]); })}; })})) + '</div></div>';   // Index 615: Plot jam kerja langsung mengikuti perubahan yang dicatat
  var ft = '<div class="galat" id="rkGalat" role="alert"></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button id="rkKirim" onclick="rkBanyakSimpan()"' + (!n || (staff && celah.length) ? ' disabled' : '') + '>' + esc(tt('Simpan semua')) + (n ? ' (' + n + ')' : '') + '</button> <button class="s" onclick="rkPanelTutup()">Batal</button></div>';
  rkPanelBuka(h, ft);
}
async function rkBanyakEdit(id) {   // membuka form satu rencana di dalam alur ini; RK.d sementara memakai keadaan setelah perubahan tercatat
  var B = RK.banyak; if (!B) { return; }
  RK.d = rkBanyakD2();
  await rkForm(id || '');
}
function rkBanyakKembali() { var B = RK.banyak; if (!B) { return; } RK.form = null; RK.d = B.asli; rkBanyakGambar(); }
function rkBanyakTerapkan(p, f) {   // hasil form satu rencana dicatat (belum ke server)
  var B = RK.banyak, id = f.id; p = Object.assign({}, p);
  if (!id) { B.n++; B.baru.push({k: '_b' + B.n, p: p}); }
  else if (String(id).indexOf('_b') === 0) { B.baru.forEach(function (b) { if (b.k === id) { b.p = p; } }); }
  else { p.id = id; p.versi = f.versi; B.ubah[id] = p; }
  rkBanyakKembali();
}
function rkBanyakHapus(id) { var B = RK.banyak; if (!B) { return; } if (String(id).indexOf('_b') === 0) { B.baru = B.baru.filter(function (b) { return b.k !== id; }); } else { B.hapus[id] = true; delete B.ubah[id]; } rkBanyakGambar(); }
function rkBanyakPulih(id) { if (RK.banyak) { delete RK.banyak.hapus[id]; rkBanyakGambar(); } }
function rkBanyakBatalUbah(id) { if (RK.banyak) { delete RK.banyak.ubah[id]; rkBanyakGambar(); } }
function rkDlgPanel_() {   // Index 611: bila form samping terbuka (layar lebar), popup konfirmasi muncul tepat di area form, bukan di tengah halaman
  var d = el('dlg'), p = el('rkPanel'); if (!d || !p || window.matchMedia('(max-width:899px)').matches) { return; }
  d.classList.add('rk-dlgp'); d.style.top = Math.max(0, Math.round(p.getBoundingClientRect().top)) + 'px';
}
function rkGugurDlg(fn) {
  dlg('<h3>Perubahan ini membatalkan Submit</h3><p class="m">RKH ini sudah disubmit. Bila Anda lanjut, Submit sebelumnya gugur dan Pemegang RKH wajib Submit ulang setelah RKH lengkap. Waktu kirim memakai Submit terbaru.</p><div class="galat" id="rkGalat"></div>' +
    '<button id="rkLanjut" onclick="' + fn + '">Lanjutkan dan batalkan Submit</button> <button class="s" onclick="tutupDlg()">Batal</button>');
  rkDlgPanel_();
}
function rkBanyakKonfirmTutup() {
  dlg('<h3>' + esc(tt('Buang perubahan?')) + '</h3><p class="m">' + esc(tt('Perubahan yang belum disimpan akan hilang.')) + '</p><button onclick="rkBanyakBuang()">' + esc(tt('Buang')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Kembali')) + '</button>');
  rkDlgPanel_();
}
function rkBanyakBuang() { tutupDlg(); if (RK.banyak) { RK.banyak.paksa = true; } rkPanelTutup(); }
async function rkBanyakSimpan(ok) {   // ok === true: konfirmasi "Submit gugur" sudah disetujui (dialog tampil seketika, tanpa menunggu server)
  var B = RK.banyak, b = el('rkKirim'); if (!B || B.kirim || (b && b.disabled)) { return; }
  var items = [];
  Object.keys(B.hapus).forEach(function (id) { var r = B.asli.rencana.filter(function (x) { return x.id === id; })[0]; if (r) { items.push({id: id, versi: r.versi, hapus: true}); } });
  Object.keys(B.ubah).forEach(function (id) { items.push(B.ubah[id]); });
  B.baru.forEach(function (x) { items.push(x.p); });
  if (!items.length) { return; }
  var gugur = !!B.asli.submit && !(B.asli.hak && B.asli.hak.staff_pasca);   // hanya RKH yang sudah Submit dan diubah bukan oleh Staff pendamping: Submit gugur
  if (gugur && ok !== true) { rkGugurDlg('rkBanyakSimpan(true)'); return; }
  if (ok === true) { tutupDlg(); }
  B.kirim = true; if (b) { b.disabled = true; b.textContent = 'Menyimpan…'; }
  var p = {tanggal: B.asli.tanggal, items: items};
  RK.ulang = {aksi: 'rkh_simpan_banyak', p: p};
  var r = await tulisAman('rkh_simpan_banyak', gugur ? Object.assign({}, p, {konfirmasi_gugur: true}) : p);
  B.kirim = false;
  var pulih = function () { var b2 = el('rkKirim'); if (b2) { b2.disabled = false; b2.textContent = tt('Simpan semua') + ' (' + rkBanyakJumlah() + ')'; } };
  if (rkPerluKonfirm(r)) { pulih(); return; }
  var lh = r.data && r.data.lihat;
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { RK.banyak = null; rkPanelTutup(false, true); rkSelesaiTulis(lh); toastKh(gugur && lh && !lh.submit ? 'Perubahan tersimpan. Submit gugur; Submit ulang diperlukan.' : 'Perubahan tersimpan.'); return; }
  if (r.kode_hasil === 'BERUBAH') { RK.banyak = null; rkPanelTutup(false, true); rkSelesaiTulis(lh); toastKh('Ada rencana yang baru diubah orang lain. Buka lagi "Ubah RKH" dan ulangi perubahan.'); return; }
  khPesan('rkGalat', pesanHasil(r).teks); pulih();
}
async function rkSubmitSesudah() {   // Index 732: submit berhasil → RKH langsung tampil Disubmit; server dibaca senyap, layar disegarkan hanya bila beda
  var tgl = RK.tgl, d = RK.d;
  if (d && d.tanggal === tgl) { try { var n = JSON.parse(JSON.stringify(d)); n.submit = {oleh: (SAYA && SAYA.nama) || '', waktu: jamSkrgWIB()}; rkTerapkan(n); } catch (e) { } }
  try { var r = await rkAmbil(tgl, false, true, true); if (r && r.kode_hasil === 'OK' && r.data && tgl === RK.tgl && JSON.stringify(r.data) !== JSON.stringify(RK.d)) { rkTerapkan(r.data); } } catch (e) { }
}
function rkSelesaiTulis(lh) { if (lh) { rkTerapkan(lh); } else { delete RK.cache[RK.tgl]; rkMuat(); } }   // data terbaru dari server dipakai langsung; muat ulang hanya bila tidak ikut terkirim
async function rkSegarkanForm(pesan) {   // orang lain lebih dulu menyimpan: muat ulang data server, perbarui gantt, pertahankan isian
  var tgl = RK.tgl; delete RK.cache[tgl];
  var r = await rkAmbil(tgl, false);
  if (r.kode_hasil === 'OK' && tgl === RK.tgl) { rkTerapkan(RK.cache[tgl]); }
  khPesan('rkGalat', pesan + ' Ketersediaan sudah diperbarui dari server (lihat batang merah). Ubah rentang atau lepaskan orangnya, lalu simpan lagi.');
}

function rkHapusKonfirm(id) {
  var r = rkSemuaRencana(RK.d).filter(function (x) { return x.id === id; })[0]; if (!r) { return; }
  RK.form = {id: id, versi: r.versi};
  dlg('<h3>Hapus rencana?</h3><p class="m">' + esc(rkTeksJamR(r) + ' · ' + r.sub) + (r.staff_sendiri ? '.' : '. Orang yang terplot di rencana ini akan kembali memiliki celah.') + '</p><div class="galat" id="rkGalat"></div>' +
    '<button id="rkKirim" onclick="rkHapus()">Hapus</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
function rkPerluKonfirm(r) {
  if (!(r.data && r.data.galat && r.data.galat.perlu_konfirmasi === 'YA')) { return false; }
  rkGugurDlg('rkUlangGugur()');
  return true;
}
async function rkUlangGugur() {
  var u = RK.ulang, b = el('rkLanjut'); if (!u) { return; }
  if (b) { b.disabled = true; }
  var r = await tulisAman(u.aksi, Object.assign({}, u.p, {konfirmasi_gugur: true}));
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); RK.banyak = null; rkPanelTutup(false, true); rkSelesaiTulis(r.data && r.data.lihat); toastKh('Perubahan tersimpan. Submit gugur; Submit ulang diperlukan.'); return; }
  if (r.kode_hasil === 'BERUBAH') { rkSelesaiTulis(r.data && r.data.lihat); }
  khPesan('rkGalat', pesanHasil(r).teks); if (b) { b.disabled = false; }
}
function rkInfoSubmit(d) {   // keterangan ringkas: deadline, waktu submit, nilai
  var skrg = rkSkrgMs(), n = rkNilaiSubmit(d, skrg), dtn = d.pemegang && d.pemegang.peran === 'DANTON';
  return '<p class="m" style="line-height:1.7">Deadline: <b>' + esc(rkWkt(d.tenggat_rkh)) + '</b><br>Waktu submit: <b>' + esc(rkWkt(new Date(skrg).toISOString().substring(0, 16))) + '</b><br>' +
    (dtn ? 'Nilai: <b>' + rkNilaiTeks(n.nilai) + '</b>' + (n.telat > 0 ? ' (terlambat ' + esc(durTeks(n.telat)) + ')' : ' (tepat waktu)') : 'RKH ini dijalankan Staff sehingga tidak dinilai sebagai performance Submission.') + '</p>';
}
function rkSubmitKonfirm() {
  var d = RK.d, ulang = !!(d && d.submit_ulang);
  var tutupInfo = el('rkPanel') ? '<p class="m">Form yang sedang terbuka akan ditutup' + (RK.banyak && rkBanyakJumlah() ? '; perubahan Ubah RKH yang belum disimpan dibuang' : '') + '.</p>' : '';   // Index 619
  dlg('<h3>' + (ulang ? 'Submit ulang RKH?' : 'Submit RKH?') + '</h3>' + (ulang ? '<p class="m">Submit ulang mengganti waktu kirim menjadi waktu sekarang.</p>' : '') + rkInfoSubmit(d) + tutupInfo +
    '<div class="galat" id="rkGalat"></div><button id="rkKirim" onclick="rkSubmit()">' + (ulang ? 'Ya, Submit ulang sekarang' : 'Submit sekarang') + '</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
async function rkSubmit() {
  var b = elAtas('rkKirim'); if (b) { b.disabled = true; }
  var r = await tulisAman('rkh_submit', {tanggal: RK.d.tanggal, konfirmasi_waktu: !!(RK.d && RK.d.submit_ulang)});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); var buang = rkTutupFormTerbuka(); rkSubmitSesudah(); toastKh(buang ? 'RKH disubmit. Perubahan di Ubah RKH yang belum disimpan dibuang.' : 'RKH disubmit.'); return; }   // Index 619: form yang sedang terbuka ikut ditutup
  khPesan('rkGalat', pesanHasil(r).teks); if (b) { b.disabled = false; }
}
async function rkHapus() {
  var f = RK.form, b = elAtas('rkKirim'); if (!f) { return; }
  if (b) { b.disabled = true; }
  RK.ulang = {aksi: 'rkh_hapus', p: {tanggal: RK.d.tanggal, id: f.id, versi: f.versi}};
  var r = await tulisAman('rkh_hapus', RK.ulang.p);
  if (rkPerluKonfirm(r)) { return; }
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); rkSelesaiTulis(r.data && r.data.lihat); toastKh('Rencana dihapus.'); return; }
  if (r.kode_hasil === 'BERUBAH') { rkSelesaiTulis(r.data && r.data.lihat); }
  khPesan('rkGalat', pesanHasil(r).teks); if (b) { b.disabled = false; }
}
