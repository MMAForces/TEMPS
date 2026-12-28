/* TEMPS-Web | js/app/17-admin-orang.js | dipecah dari Index.html v860 (baris 9321-10080) | Web 861 | 7 Des 2026 */
/* ---------- T1.7c-1: Pindah anggota (Administrator) ---------- */
var PA = {d: null, ketukan: {}};
async function tampilPindah(pesan) {
  muat('Memuat pemindahan anggota…');
  var r = await ambil('pindah_opsi');
  if (r.kode_hasil !== 'OK') { el('isi').innerHTML = galatBox(r); return; }
  PA.d = r.data;
  var d = r.data, h = kepala('Pindah anggota') + '<div class="kartu"><button class="s k" onclick="kembaliAsal()">‹ Kembali</button> <button onclick="paBuka()">Pindahkan anggota…</button>' +
    (pesan ? '<p class="hijau" role="status">' + esc(pesan) + '</p>' : '') + '<p class="m">Working Member berpindah ke Staff lain; Department mengikuti Staff barunya. Data sebelum tanggal berlaku tetap atas Staff lama.</p></div>';
  h += '<div class="kartu"><h3>Pemindahan terjadwal</h3>';
  if (!d.terjadwal.length) { h += '<p class="m">Tidak ada yang terjadwal.</p>'; }
  d.terjadwal.forEach(function (x, i) {
    h += '<div class="baris" style="cursor:default;align-items:flex-start"><div class="grow"><b>' + esc(x.wm_nama) + '</b><div class="m">' + esc(x.staff_lama_nama + ' → ' + x.staff_baru_nama) + ' · berlaku ' + tglPendek(x.tanggal) + '</div>' +
      (x.alasan && x.status !== 'DITAHAN' ? '<div class="m">' + esc('Alasan: ' + x.alasan) + '</div>' : '') +
      (x.status === 'DITAHAN' ? '<div style="margin-top:6px"><span class="pill p-bad" style="position:static">Ditahan</span><div class="m">' + esc(x.alasan) + '</div></div>' : '') +
      '<div class="galat" id="paGB_' + i + '" role="alert"></div><div style="margin-top:8px"><button class="s" onclick="paBatal(' + i + ')">Batalkan</button></div></div></div>';
  });
  el('isi').innerHTML = h + '</div>';
}
function paKet(k) { PA.ketukan[k] = PA.ketukan[k] || uuid(); return PA.ketukan[k]; }
async function paBatal(i) {
  var x = PA.d.terjadwal[i], g = el('paGB_' + i); g.textContent = '';
  var r = await tulisAman('pindah_batal', {id: x.id, kode_ketukan: paKet('b' + x.id)});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tampilPindah('Pemindahan terjadwal dibatalkan.'); return; }
  delete PA.ketukan['b' + x.id]; g.textContent = pesanHasil(r).teks;
}
function paBuka() {
  PA.ketukan.simpan = uuid();
  var ang = PA.d.anggota, opt = '<option value="">Pilih…</option>';
  ang.forEach(function (x) { opt += '<option value="' + esc(x.id) + '">' + esc(x.nama + ' · ' + ptLabel(x.tipe) + ' · ' + x.staff_nama + (x.dept ? ' (' + x.dept + ')' : '')) + '</option>'; });
  dlg('<h3>Pindahkan anggota</h3><p class="m">Pilih Working Member dan Staff tujuan. Tanggal hari ini berlaku langsung; tanggal berikutnya dijadwalkan.</p>' +
    '<label for="paAnggota">Working Member <span>*</span></label><select id="paAnggota" onchange="paGanti()">' + opt + '</select><div class="galat" id="paGAnggota" role="alert"></div>' +
    '<label for="paStaff">Staff tujuan <span>*</span></label><select id="paStaff"><option value="">Pilih Working Member dahulu</option></select><div class="galat" id="paGStaff" role="alert"></div>' +
    '<label for="paTgl">Tanggal berlaku</label>' + tglF('paTgl', PA.d.hari, PA.d.hari) + '<div class="galat" id="paGTgl" role="alert"></div>' +
    '<label for="paAlasan">Alasan <span>*</span></label><textarea id="paAlasan" rows="3" maxlength="200" placeholder="Tulis alasan (maks. 200 karakter)"></textarea><div class="galat" id="paGAlasan" role="alert"></div>' +
    '<div class="galat" id="paGalat" role="alert"></div><button id="paKirim" onclick="paSimpan()">Pindahkan</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
function paGanti() {
  var id = el('paAnggota').value, x = PA.d.anggota.filter(function (k) { return k.id === id; })[0], opt = '<option value="">Pilih…</option>';
  if (!x) { el('paStaff').innerHTML = '<option value="">Pilih Working Member dahulu</option>'; return; }
  var pd = {}; (x.pendamping || []).forEach(function (p) { pd[p.id] = 1; });
  var daftar = PA.d.staff.filter(function (s) { return s.id !== x.staff_id; });
  daftar.sort(function (a, b) { return (pd[b.id] ? 1 : 0) - (pd[a.id] ? 1 : 0); });   // pendamping Student ini di urutan atas (CH-084: dapat dijadikan penanggung jawab)
  daftar.forEach(function (s) { opt += '<option value="' + esc(s.id) + '">' + esc(s.nama + (s.dept ? ' (' + s.dept + ')' : '') + (pd[s.id] ? ' · pendamping saat ini' : '')) + '</option>'; });
  el('paStaff').innerHTML = opt;
}
async function paSimpan() {
  ['paGAnggota', 'paGStaff', 'paGTgl', 'paGAlasan', 'paGalat'].forEach(function (x) { el(x).textContent = ''; });
  var w = el('paAnggota').value, s = el('paStaff').value, tg = el('paTgl').value, al = el('paAlasan').value.trim(), b = el('paKirim');
  if (!w) { el('paGAnggota').textContent = tt('Pilih Working Member'); return; }
  if (!s) { el('paGStaff').textContent = tt('Pilih Staff tujuan'); return; }
  if (!al) { el('paGAlasan').textContent = tt('Alasan wajib diisi'); return; }
  b.disabled = true;
  var r = await tulisAman('pindah_simpan', {wm_id: w, staff_baru_id: s, tanggal_berlaku: tg, alasan: al, kode_ketukan: PA.ketukan.simpan});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); tampilPindah(r.data && r.data.langsung ? 'Working Member dipindahkan.' : 'Pemindahan dijadwalkan.'); return; }
  PA.ketukan.simpan = uuid(); b.disabled = false;
  var ga = r.data && r.data.galat;
  if (ga && (ga.alasan || ga.tanggal_berlaku || ga.wm_id || ga.staff_baru_id)) {
    if (ga.wm_id) { el('paGAnggota').textContent = tt(ga.wm_id); } if (ga.staff_baru_id) { el('paGStaff').textContent = tt(ga.staff_baru_id); }
    if (ga.alasan) { el('paGAlasan').textContent = tt(ga.alasan); } if (ga.tanggal_berlaku) { el('paGTgl').textContent = tt(ga.tanggal_berlaku); }
  } else { el('paGalat').textContent = pesanHasil(r).teks; }
}

/* ---------- T2.7b (CH-084): Staff pendamping Student ---------- */
var PND = {d: null, ket: {}, wm: '', dari: 'S'};
function pndKet(k) { PND.ket[k] = PND.ket[k] || uuid(); return PND.ket[k]; }
function pndOk(r) { return r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT'; }
function pndSubStudent(a) {   // pendamping dan tombol usul di bawah baris Student pada kartu anggota (hanya penanggung jawab)
  var i = -1; (PND.d ? PND.d.pj : []).forEach(function (x, k) { if (x.wm_id === a.id) { i = k; } });
  if (i < 0) { return ''; }
  var x = PND.d.pj[i], h = '<div class="pnd-s">';
  if (!x.pendamping.length) { h += '<span class="m">Belum ada pendamping</span>'; }
  x.pendamping.forEach(function (p) {
    h += '<div class="m" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' + esc('Pendamping: ' + p.staff_nama) + ' <span class="pill ' + (p.status === 'AKTIF' ? 'p-ok' : 'p-wait') + '" style="position:static">' + (p.status === 'AKTIF' ? 'Aktif' : 'Menunggu persetujuan') + '</span>' +
      '<button class="s" onclick="pndLepasBuka(\'' + esc(p.id) + '\',\'' + esc(p.status) + '\',\'S\')">' + (p.status === 'AKTIF' ? 'Lepas' : 'Batalkan usulan') + '</button></div>';
  });
  return h + '<div><button class="s" onclick="pndUsulBuka(' + i + ')">Usulkan pendamping…</button></div></div>';
}
function pndHtmlMendampingi(md) {
  var h = '<div class="pnd-dv"></div><h3 style="margin:0 0 2px">Student yang saya dampingi</h3><p class="m" style="margin:0 0 6px">Hanya lihat: RKH dan kehadiran Student, tanpa data pribadi.</p>';
  md.forEach(function (x) {
    h += '<div class="baris" style="cursor:default"><div class="grow"><b>' + esc(x.wm_nama) + '</b><div class="m">' + esc('Penanggung jawab: ' + x.pj_nama + (x.berlaku_dari ? ' · sejak ' + x.berlaku_dari : '')) + '</div></div>' +
      '<button class="s" onclick="pndKerjaBuka(\'' + esc(x.wm_id) + '\')">Lihat kerja</button> <button class="s" onclick="pndLepasBuka(\'' + esc(x.id) + '\',\'AKTIF\',\'W\')">' + esc(tt('Batalkan pendampingan')) + '</button></div>';
  });
  return h;
}
function pndUsulBuka(i) {
  var x = PND.d.pj[i], ada = {}, opt = '<option value="">Pilih Staff…</option>';
  x.pendamping.forEach(function (p) { ada[p.staff_id] = 1; });
  PND.d.calon.filter(function (c) { return !ada[c.id]; }).forEach(function (c) { opt += '<option value="' + esc(c.id) + '">' + esc(c.nama + (c.dept ? ' (' + c.dept + ')' : '')) + '</option>'; });
  PND.wm = x.wm_id; PND.ket.usul = uuid();
  dlg('<h3>Usulkan pendamping</h3><p class="m">' + esc('Untuk ' + x.wm_nama + '. Pendamping berlaku setelah disetujui Staff yang Anda usulkan.') + '</p>' +
    '<label for="pndStaff">Staff pendamping <span>*</span></label><select id="pndStaff">' + opt + '</select><div class="galat" id="pndGStaff" role="alert"></div>' +
    '<label for="pndCatatan">Catatan (opsional)</label><textarea id="pndCatatan" rows="3" maxlength="300" placeholder="Mis. alasan membutuhkan pendamping"></textarea>' +
    '<div class="galat" id="pndGalat" role="alert"></div><button id="pndKirim" onclick="pndUsulKirim()">Usulkan</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
async function pndUsulKirim() {
  ['pndGStaff', 'pndGalat'].forEach(function (x) { el(x).textContent = ''; });
  var s = el('pndStaff').value, b = el('pndKirim');
  if (!s) { el('pndGStaff').textContent = 'Pilih Staff pendamping'; return; }
  b.disabled = true;
  var r = await tulisAman('pendamping_usul', {wm_id: PND.wm, staff_id: s, catatan: el('pndCatatan').value.trim(), kode_ketukan: PND.ket.usul});
  if (pndOk(r)) { tutupDlg(); timSaya(); return; }
  PND.ket.usul = uuid(); b.disabled = false; el('pndGalat').textContent = pesanHasil(r).teks;
}
function pndLepasBuka(id, status, dari) {
  PND.dari = dari; PND.ket.lepas = uuid(); var aktif = status === 'AKTIF';
  var sendiri = dari === 'W', judul = sendiri ? tt('Batalkan pendampingan') : (aktif ? 'Lepas pendamping' : 'Batalkan usulan');
  dlg('<h3>' + esc(judul) + '</h3><p class="m">' + (sendiri ? esc(tt('Anda tidak lagi dapat melihat RKH dan kehadiran Student ini. Riwayat tetap tersimpan.')) : (aktif ? 'Pendamping tidak lagi dapat melihat RKH dan kehadiran Student ini. Riwayat tetap tersimpan.' : 'Usulan ini dibatalkan.')) + '</p>' +
    '<label for="pndAlasan">Alasan <span>*</span></label><textarea id="pndAlasan" rows="3" maxlength="300" placeholder="Tulis alasan (maks. 300 karakter)"></textarea><div class="galat" id="pndGAlasan" role="alert"></div>' +
    '<div class="galat" id="pndGalat" role="alert"></div><button id="pndKirim" onclick="pndLepasKirim(\'' + esc(id) + '\')">' + (sendiri ? esc(judul) : (aktif ? 'Lepas' : 'Batalkan usulan')) + '</button> <button class="s" onclick="tutupDlg()">Tutup</button>');
}
async function pndLepasKirim(id) {
  ['pndGAlasan', 'pndGalat'].forEach(function (x) { el(x).textContent = ''; });
  var al = el('pndAlasan').value.trim(), b = el('pndKirim');
  if (!al) { el('pndGAlasan').textContent = 'Alasan wajib diisi'; return; }
  b.disabled = true;
  var r = await tulisAman('pendamping_lepas', {id: id, alasan: al, kode_ketukan: PND.ket.lepas});
  if (pndOk(r)) { tutupDlg(); if (PND.dari === 'A') { tampilPendamping('Pendamping dilepas.'); } else { timSaya(); } return; }
  PND.ket.lepas = uuid(); b.disabled = false; el('pndGalat').textContent = pesanHasil(r).teks;
}
async function pndKerjaBuka(wmId) {   // hanya baca: RKH dan kehadiran Student (7 hari terakhir sampai besok)
  dlg('<h3>Kerja Student</h3><div class="kartu tengah"><div class="spin"></div>Memuat…</div>');
  var r = await ambil('pendamping_kerja', {wm_id: wmId}, {langsung: true});
  if (r.kode_hasil !== 'OK') { dlg('<h3>Kerja Student</h3><div class="galat" role="alert">' + esc(pesanHasil(r).teks) + '</div><button class="s" onclick="tutupDlg()">Tutup</button>'); return; }
  var d = r.data, h = '<h3>' + esc(d.siswa.nama) + '</h3><p class="m">' + esc('Penanggung jawab: ' + d.pj_nama + ' · hanya lihat') + '</p>';
  if (!d.hari.length) { h += '<p class="m">Tidak ada data kerja pada rentang ini.</p>'; }
  d.hari.forEach(function (x) {
    var s = CI_STATUS[x.kehadiran.status] || ['p-off', x.kehadiran.status];
    h += '<div class="baris" style="cursor:default;align-items:flex-start"><div class="grow"><b>' + tglPendek(x.tanggal) + '</b> <span class="pill ' + s[0] + '">' + esc(s[1]) + '</span>' +
      (x.kehadiran.waktu_hadir ? '<div class="m">' + esc('Hadir ' + x.kehadiran.waktu_hadir + (x.kehadiran.menit_terlambat ? ' · terlambat ' + x.kehadiran.menit_terlambat + ' menit' : '')) + '</div>' : '') +
      (x.kehadiran.ket ? '<div class="m">' + esc(x.kehadiran.ket) + '</div>' : '') +
      '<div class="m" style="margin-top:4px">' + (x.rkh.ada ? esc('RKH ' + (x.rkh.disubmit ? 'sudah disubmit' : 'belum disubmit')) : 'RKH belum ada') + '</div>';
    x.rkh.aktivitas.forEach(function (a) {
      h += '<div class="m">' + esc((a.jam_mulai || '') + '–' + (a.jam_selesai || '') + ' · ' + [a.main, a.sub, a.category].filter(function (v) { return v; }).join(' › ') + (a.pic ? ' · PIC ' + a.pic : '')) + '</div>';
    });
    h += '</div></div>';
  });
  dlg(h + '<div style="margin-top:10px"><button class="s" onclick="tutupDlg()">Tutup</button></div>');
}
/* Administrator: usulan dan daftar pendamping aktif */
async function tampilPendamping(pesan) {
  if (apBalik()) { return; }
  muat('Memuat pendamping Student…');
  var r = await ambil('pendamping_daftar', {}, {langsung: true});
  if (r.kode_hasil !== 'OK') { el('isi').innerHTML = galatBox(r); return; }
  var d = r.data;
  var h = kepala('Pendamping Student') + '<div class="kartu"><button class="s k" onclick="kembaliAsal()">‹ Kembali</button>' + (pesan ? '<p class="hijau" role="status">' + esc(pesan) + '</p>' : '') +
    '<p class="m">Penanggung jawab mengusulkan Staff pendamping untuk Student. Pendamping hanya dapat melihat RKH dan kehadiran Student.</p></div>';
  h += '<div class="kartu"><h3 style="margin:0 0 6px">Usulan menunggu</h3>';
  if (!d.usulan.length) { h += '<p class="m">Tidak ada usulan.</p>'; }
  d.usulan.forEach(function (x) {
    h += '<div class="baris" style="cursor:default;align-items:flex-start"><div class="grow"><b>' + esc(x.staff_nama) + '</b> <span class="m">diusulkan mendampingi</span> <b>' + esc(x.wm_nama) + '</b>' +
      '<div class="m">' + esc('Staff pendamping untuk Student ' + x.wm_nama + ' · diusulkan oleh ' + (x.pengusul_nama || x.pj_nama) + (x.alasan ? ' · Alasan: ' + x.alasan : '')) + '</div><div class="galat" id="pndAG_' + esc(x.id) + '" role="alert"></div>' +
      '<div class="m">' + esc(tt('Menunggu persetujuan') + ' ' + x.staff_nama) + '</div></div></div>';
  });
  h += '</div><div class="kartu"><h3 style="margin:0 0 6px">Pendamping aktif</h3>';
  if (!d.aktif.length) { h += '<p class="m">Belum ada pendamping aktif.</p>'; }
  d.aktif.forEach(function (x) {
    h += '<div class="baris" style="cursor:default"><div class="grow"><b>' + esc(x.staff_nama) + '</b> <span class="m">mendampingi</span> <b>' + esc(x.wm_nama) + '</b><div class="m">' + esc('Penanggung jawab: ' + x.pj_nama + (x.berlaku_dari ? ' · sejak ' + x.berlaku_dari : '')) + '</div></div></div>';
  });
  el('isi').innerHTML = h + '</div>';
}
async function pndPutus(id, kep, alasan) {
  var g = el('pndAG_' + id); if (g) { g.textContent = ''; }
  var r = await tulisAman('pendamping_putus', {id: id, keputusan: kep, alasan: alasan || '', kode_ketukan: pndKet('p' + id + kep)});
  if (pndOk(r)) { delete PND.ket['p' + id + kep]; tutupDlg(); AP.pndSaya = (AP.pndSaya || []).filter(function (x) { return x.id !== id; }); apPndGambar(); apMuatPnd(); if (typeof segarTindakan === 'function') { segarTindakan(true); } return; }
  delete PND.ket['p' + id + kep];
  if (el('pndGalat')) { el('pndKirim').disabled = false; el('pndGalat').textContent = pesanHasil(r).teks; } else if (g) { g.textContent = pesanHasil(r).teks; }
}
function pndTolakBuka(id) {
  dlg('<h3>Tolak usulan</h3><label for="pndAlasan">Alasan <span>*</span></label><textarea id="pndAlasan" rows="3" maxlength="300" placeholder="Tulis alasan (maks. 300 karakter)"></textarea><div class="galat" id="pndGAlasan" role="alert"></div>' +
    '<div class="galat" id="pndGalat" role="alert"></div><button id="pndKirim" onclick="pndTolakKirim(\'' + esc(id) + '\')">Tolak</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
function pndTolakKirim(id) {
  el('pndGAlasan').textContent = ''; var al = el('pndAlasan').value.trim();
  if (!al) { el('pndGAlasan').textContent = 'Alasan wajib diisi'; return; }
  el('pndKirim').disabled = true; pndPutus(id, 'TOLAK', al);
}

/* ---------- T1.7c-2: Mutasi Staff (Administrator) ---------- */
var MU = {d: null, langkah: 1, f: null, ketukan: {}};
function muKet(k) { MU.ketukan[k] = MU.ketukan[k] || uuid(); return MU.ketukan[k]; }
function muTujuanTeks(t, dept) { return t === 'KELUAR_GROUP' ? 'Keluar Group' : (dept ? 'Pindah Department' + ' → ' + dept : 'Pindah Department'); }
async function tampilMutasi(pesan) {
  muat('Memuat mutasi Staff…');
  var r = await ambil('mutasi_opsi');
  if (r.kode_hasil !== 'OK') { el('isi').innerHTML = galatBox(r); return; }
  MU.d = r.data; MU.f = null; MU.langkah = 1;
  var d = r.data, h = kepala('Mutasi Staff') + '<div class="kartu"><button class="s k" onclick="kembaliAsal()">‹ Kembali</button> <button onclick="muMulai()">Catat mutasi…</button>' +
    (pesan ? '<p class="hijau" role="status">' + esc(pesan) + '</p>' : '') +
    '<p class="m">Staff pindah Department atau keluar Group. Anda memutuskan setiap anggota tim: ikut Staff atau ditinggal ke Staff lain. Data sebelum tanggal berlaku tetap atas Department lama.</p></div>';
  h += '<div class="kartu"><h3>Mutasi terjadwal</h3>';
  if (!d.terjadwal.length) { h += '<p class="m">Tidak ada yang terjadwal.</p>'; }
  d.terjadwal.forEach(function (x, i) {
    h += '<div class="baris" style="cursor:default;align-items:flex-start"><div class="grow"><b>' + esc(x.staff_nama) + '</b><div class="m">' + esc(muTujuanTeks(x.tujuan, x.dept_baru)) + '</div>' +
      '<div class="m">Berlaku ' + tglPendek(x.tanggal) + ' · Opsi ' + x.opsi + '</div>' +
      '<div class="m">' + esc('Ikut: ' + x.ikut + ' · Ditinggal: ' + x.tinggal) + '</div>' +
      (x.alasan && x.status !== 'DITAHAN' ? '<div class="m">' + esc('Alasan: ' + x.alasan) + '</div>' : '') +
      (x.status === 'DITAHAN' ? '<div style="margin-top:6px"><span class="pill p-bad" style="position:static">Ditahan</span><div class="m">' + esc(x.alasan) + '</div></div>' : '') +
      '<div class="galat" id="muGB_' + i + '" role="alert"></div><div style="margin-top:8px"><button class="s" onclick="muBatalTerjadwal(' + i + ')">Batalkan</button></div></div></div>';
  });
  h += '</div><div class="kartu"><h3>Operasi mutasi</h3>';
  if (!d.berjalan.length) { h += '<p class="m">Tidak ada operasi yang berjalan atau terhenti.</p>'; }
  d.berjalan.forEach(function (x, i) {
    var pil = x.status === 'SELESAI' ? '<span class="pill p-ok" style="position:static">Selesai</span>' : x.status === 'DIBATALKAN' ? '<span class="pill p-bad" style="position:static">Dibatalkan</span>' : (x.status === 'MEMBALIK' ? '<span class="pill p-wait" style="position:static">Sedang dibatalkan</span>' : '<span class="pill p-wait" style="position:static">Sedang diproses</span>');
    h += '<div class="baris" style="cursor:default;align-items:flex-start"><div class="grow"><b>' + esc(x.staff_nama) + '</b><div class="m"><span>' + esc(muTujuanTeks(x.tujuan, '')) + '</span>' + (x.tanggal ? ' · ' + tglPendek(x.tanggal) : '') + '</div>' +
      '<div style="margin-top:6px">' + pil + '</div>' +
      (x.status === 'SELESAI' && x.dibuat ? '<div class="m">' + esc(fmtW(x.dibuat)) + '</div>' : '') + (x.status !== 'DIBATALKAN' && x.status !== 'SELESAI' ? '<div class="m">' + esc('Langkah ' + x.selesai + ' dari ' + x.total) + '</div>' : '') +
      (x.alasan_batal ? '<div class="m">' + esc(/gagal/i.test(x.alasan_batal) ? 'Dibatalkan otomatis karena satu langkah gagal berulang. Perubahan sudah dikembalikan seperti semula.' : x.alasan_batal) + '</div>' : '') +
      '<div class="galat" id="muGL_' + i + '" role="alert"></div>' +
      (x.status !== 'DIBATALKAN' && x.status !== 'SELESAI' ? '<div style="margin-top:8px"><button class="s" id="muLB_' + i + '" onclick="muLanjutkan(' + i + ')">Lanjutkan sekarang</button></div>' : '') + '</div></div>';
  });
  el('isi').innerHTML = h + '</div>';
}
async function muBatalTerjadwal(i) {
  var x = MU.d.terjadwal[i], g = el('muGB_' + i); g.textContent = '';
  var r = await tulisAman('mutasi_batal', {id: x.id, kode_ketukan: muKet('b' + x.id)});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tampilMutasi('Mutasi terjadwal dibatalkan.'); return; }
  delete MU.ketukan['b' + x.id]; g.textContent = pesanHasil(r).teks;
}
async function muLanjutkan(i) {
  var x = MU.d.berjalan[i], g = el('muGL_' + i), b = el('muLB_' + i); g.textContent = ''; b.disabled = true;
  var r = await tulisAman('mutasi_lanjut', {id: x.id, kode_ketukan: uuid()});
  if (r.kode_hasil === 'OK') {
    var st = r.data && r.data.status;
    tampilMutasi(st === 'SELESAI' ? 'Mutasi selesai.' : (st === 'DIBATALKAN' ? 'Mutasi dibatalkan dan dikembalikan ke keadaan awal.' : 'Masih diproses; akan dilanjutkan otomatis.')); return;
  }
  b.disabled = false; g.textContent = pesanHasil(r).teks;
}

function muMulai() {
  MU.ketukan = {}; MU.f = {staff_id: '', tujuan: '', dept: '', tgl: MU.d.hari, alasan: '', kep: {}, semuaStaff: ''};
  muTampil1('');
}
function muStaff() { return MU.d.staff.filter(function (s) { return s.id === MU.f.staff_id; })[0] || null; }
function muTampil1(galat) {
  var f = MU.f, d = MU.d, opt = '<option value="">Pilih Staff…</option>', optD = '<option value="">Pilih Department…</option>';
  d.staff.forEach(function (s) { opt += '<option value="' + esc(s.id) + '"' + (f.staff_id === s.id ? ' selected' : '') + '>' + esc(s.nama + (s.admin ? ' (Administrator)' : '') + ' · ' + (s.dept || '-') + ' · ' + s.anggota.length + ' anggota') + '</option>'; });
  var cur = muStaff();
  d.departments.forEach(function (x) { if (cur && x.id === cur.dept_id) { return; } optD += '<option value="' + esc(x.id) + '"' + (f.dept === x.id ? ' selected' : '') + '>' + esc(x.nama) + '</option>'; });
  el('isi').innerHTML = kepala('Mutasi Staff') + '<div class="kartu"><div class="m">Langkah 1 dari 3 · Tujuan</div>' +
    '<label for="muStaff">Staff <span>*</span></label><select id="muStaff" onchange="muGantiStaff()">' + opt + '</select><div class="galat" id="muGStaff" role="alert"></div>' +
    '<p>Tujuan mutasi <span>*</span></p>' +
    '<label class="rd' + (f.tujuan === 'PINDAH_DEPT' ? ' on' : '') + '"><input type="radio" name="muTujuan" value="PINDAH_DEPT"' + (f.tujuan === 'PINDAH_DEPT' ? ' checked' : '') + ' onchange="muGantiTujuan()"><span><b>Pindah Department dalam Group</b><span class="m">Staff tetap aktif di Department lain</span></span></label>' +
    '<label class="rd' + (f.tujuan === 'KELUAR_GROUP' ? ' on' : '') + '"' + (cur && cur.admin ? ' style="opacity:.55"' : '') + '><input type="radio" name="muTujuan" value="KELUAR_GROUP"' + (f.tujuan === 'KELUAR_GROUP' ? ' checked' : '') + (cur && cur.admin ? ' disabled' : '') + ' onchange="muGantiTujuan()"><span><b>Keluar Group</b><span class="m">' + (cur && cur.admin ? 'Tidak tersedia untuk akun Administrator. Untuk keluar dari organisasi, gunakan Ganti Group Department.' : 'Staff menjadi Inactive; seluruh tim wajib dipindahkan') + '</span></span></label>' +
    '<div class="galat" id="muGTujuan" role="alert"></div>' +
    '<div id="muBlokDept"' + (f.tujuan === 'PINDAH_DEPT' ? '' : ' hidden') + '><label for="muDept">Department tujuan <span>*</span></label><select id="muDept">' + optD + '</select><div class="galat" id="muGDept" role="alert"></div></div>' +
    '<label for="muTgl">Tanggal berlaku</label>' + tglF('muTgl', f.tgl, d.hari) + '<div class="galat" id="muGTgl" role="alert"></div>' +
    '<p class="m">Tanggal hari ini berlaku langsung; tanggal berikutnya dijadwalkan. Satu tanggal untuk seluruh mutasi.</p>' +
    '<label for="muAlasan">Alasan <span>*</span></label><textarea id="muAlasan" rows="3" maxlength="200" placeholder="Tulis alasan (maks. 200 karakter)">' + esc(f.alasan) + '</textarea><div class="galat" id="muGAlasan" role="alert"></div>' +
    (galat ? '<div class="galat" role="alert">' + esc(galat) + '</div>' : '') +
    '<button onclick="muLanjut1()">Lanjut</button> <button class="s" onclick="tampilMutasi()">Batal</button></div>';
}
function muBaca1() {
  var f = MU.f; f.staff_id = el('muStaff').value; f.dept = el('muDept') ? el('muDept').value : f.dept; f.tgl = el('muTgl').value; f.alasan = el('muAlasan').value.trim();
  var t = document.querySelector('input[name="muTujuan"]:checked'); f.tujuan = t ? t.value : '';
}
function muGantiStaff() { var f = MU.f; muBaca1(); f.kep = {}; f.dept = ''; tanpaAnim(600); muTampil1(''); }
function muGantiTujuan() {   // T1.81: hanya blok Department tujuan yang dianimasikan; kartu tidak dirender ulang
  var f = MU.f; muBaca1(); if (f.tujuan === 'KELUAR_GROUP') { f.dept = ''; } f.kep = {};
  var b = el('muBlokDept'); if (!b) { muTampil1(''); return; }
  Array.prototype.forEach.call(document.querySelectorAll('label.rd'), function (l) { var i = l.querySelector('input[name="muTujuan"]'); if (i) { l.classList.toggle('on', i.checked); } });
  if (f.tujuan !== 'PINDAH_DEPT' && el('muDept')) { el('muDept').value = ''; }
  bukaBlok(b, f.tujuan === 'PINDAH_DEPT'); var g = el('muGTujuan'); if (g) { g.textContent = ''; }
}
function muLanjut1() {
  muBaca1();
  var f = MU.f, ok = true;
  ['muGStaff', 'muGTujuan', 'muGDept', 'muGTgl', 'muGAlasan'].forEach(function (x) { el(x).textContent = ''; });
  if (!f.staff_id) { el('muGStaff').textContent = tt('Pilih Staff'); ok = false; }
  if (!f.tujuan) { el('muGTujuan').textContent = tt('Pilih tujuan mutasi'); ok = false; }
  if (f.tujuan === 'PINDAH_DEPT' && !f.dept) { el('muGDept').textContent = tt('Pilih Department tujuan'); ok = false; }
  if (!f.tgl) { el('muGTgl').textContent = tt('Tanggal tidak sah (AAAA-BB-HH)'); ok = false; }
  if (!f.alasan) { el('muGAlasan').textContent = tt('Alasan wajib diisi'); ok = false; }
  if (!ok) { return; }
  var s = muStaff();
  if (s && s.anggota.length === 0) { MU.langkah = 3; muTampil3(''); return; }   // tim kosong: tidak ada yang diputuskan
  MU.langkah = 2; muTampil2();
}

function muTujuanStaffOpsi(pilih) {
  var f = MU.f, opt = '<option value="">Pilih Staff tujuan…</option>';
  MU.d.staff.forEach(function (s) { if (s.id === f.staff_id) { return; } opt += '<option value="' + esc(s.id) + '"' + (pilih === s.id ? ' selected' : '') + '>' + esc(s.nama + (s.dept ? ' (' + s.dept + ')' : '')) + '</option>'; });
  return opt;
}
function muKartu(i) {
  var f = MU.f, a = muStaff().anggota[i], k = f.kep[a.id] || {}, keluar = f.tujuan === 'KELUAR_GROUP';
  var h = '<b>' + esc(a.nama) + '</b><div class="m">' + esc(a.tipe + (a.jabatan ? ' · ' + a.jabatan : '')) + '</div>';
  h += '<label class="rd' + (k.pilihan === 'IKUT' ? ' on' : '') + '"' + (keluar ? ' style="opacity:.5"' : '') + '><input type="radio" name="muP' + i + '" value="IKUT"' + (k.pilihan === 'IKUT' ? ' checked' : '') + (keluar ? ' disabled' : '') + ' onchange="muPilih(' + i + ',\'IKUT\')"><span><b>Ikut Staff</b><span class="m">' +
    (keluar ? 'Tidak tersedia: Staff menjadi Inactive, seluruh tim wajib dipindahkan' : 'Tetap di tim Staff ini; Department ikut berganti') + '</span></span></label>';
  h += '<label class="rd' + (k.pilihan === 'TINGGAL' ? ' on' : '') + '"><input type="radio" name="muP' + i + '" value="TINGGAL"' + (k.pilihan === 'TINGGAL' ? ' checked' : '') + ' onchange="muPilih(' + i + ',\'TINGGAL\')"><span><b>Ditinggal</b><span class="m">Dipindahkan ke Staff lain</span></span></label>';
  if (k.pilihan === 'TINGGAL') {
    h += '<label for="muS' + i + '">Pindah ke Staff <span>*</span></label><select id="muS' + i + '" onchange="muStaffPilih(' + i + ')">' + muTujuanStaffOpsi(k.staff) + '</select>';
  }
  return h;
}
function muHitung() {
  var s = muStaff(), n = s.anggota.length, sudah = 0;
  s.anggota.forEach(function (a) { var k = MU.f.kep[a.id]; if (k && (k.pilihan === 'IKUT' || (k.pilihan === 'TINGGAL' && k.staff))) { sudah++; } });
  return {n: n, sudah: sudah};
}
function muPerbaruiProgres() {
  var c = muHitung(), p = el('muProgres'), b = el('muLanjut2');
  if (p) { p.textContent = c.sudah + ' dari ' + c.n + ' anggota sudah diputuskan'; }
  if (b) { b.disabled = c.sudah < c.n; }
}
function muTampil2() {
  var f = MU.f, s = muStaff(), keluar = f.tujuan === 'KELUAR_GROUP';
  var h = kepala('Mutasi Staff') + '<div class="kartu"><div class="m">Langkah 2 dari 3 · Keputusan per anggota</div><p><b>' + esc(s.nama) + '</b> · <span>' + esc(muTujuanTeks(f.tujuan, '')) + '</span></p>' +
    '<p class="m">' + (keluar ? 'Staff menjadi Inactive; seluruh tim wajib dipindahkan.' : 'Tidak ada pilihan awal. Setiap anggota harus Anda putuskan.') + '</p>' +
    '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center"><button class="s"' + (keluar ? ' disabled' : '') + ' onclick="muSemuaIkut()">Pilih semua ikut</button>' +
    '<select id="muSemuaStaff" aria-label="Staff tujuan untuk semua yang ditinggal">' + muTujuanStaffOpsi(f.semuaStaff) + '</select><button class="s" onclick="muSemuaTinggal()">Pilih semua ditinggal</button></div>' +
    '<div class="galat" id="muGSemua" role="alert"></div><p id="muProgres" class="m" role="status"></p></div>';
  s.anggota.forEach(function (a, i) { h += '<div class="kartu" id="muK' + i + '">' + muKartu(i) + '</div>'; });
  h += '<div class="kartu"><div class="galat" id="muG2" role="alert"></div><button id="muLanjut2" onclick="muLanjut2()">Lanjut</button> <button class="s" onclick="muTampil1(\'\')">‹ Kembali</button></div>';
  el('isi').innerHTML = h; muPerbaruiProgres();
}
function muPilih(i, v) {
  var a = muStaff().anggota[i], k = MU.f.kep[a.id] || {};
  MU.f.kep[a.id] = {pilihan: v, staff: v === 'TINGGAL' ? (k.staff || '') : ''};
  var k2 = el('muK' + i); k2.innerHTML = muKartu(i);
  var c = k2.querySelector('input:checked'); if (c) { c.focus(); }
  muPerbaruiProgres();
}
function muStaffPilih(i) { var a = muStaff().anggota[i]; MU.f.kep[a.id].staff = el('muS' + i).value; muPerbaruiProgres(); }
function muSemuaIkut() {
  if (MU.f.tujuan === 'KELUAR_GROUP') { return; }
  muStaff().anggota.forEach(function (a) { MU.f.kep[a.id] = {pilihan: 'IKUT', staff: ''}; });
  el('muGSemua').textContent = ''; muTampil2();
}
function muSemuaTinggal() {
  var v = el('muSemuaStaff').value; el('muGSemua').textContent = '';
  if (!v) { el('muGSemua').textContent = tt('Pilih Staff tujuan'); return; }
  MU.f.semuaStaff = v;
  muStaff().anggota.forEach(function (a) { MU.f.kep[a.id] = {pilihan: 'TINGGAL', staff: v}; });
  muTampil2();
}
function muLanjut2() {
  var c = muHitung(); el('muG2').textContent = '';
  if (c.sudah < c.n) { el('muG2').textContent = (c.n - c.sudah) + ' anggota belum diputuskan'; return; }
  MU.langkah = 3; muTampil3('');
}
function muKeputusan() {
  return muStaff().anggota.map(function (a) { var k = MU.f.kep[a.id]; return {wm_id: a.id, pilihan: k.pilihan, staff_baru_id: k.pilihan === 'TINGGAL' ? k.staff : ''}; });
}
function muTampil3(galat) {
  var f = MU.f, s = muStaff(), kep = muKeputusan(), ikut = kep.filter(function (k) { return k.pilihan === 'IKUT'; }).length, tinggal = kep.length - ikut;
  var opsi = !kep.length ? 0 : (ikut === kep.length ? 1 : (ikut === 0 ? 2 : 3));
  var dept = f.tujuan === 'PINDAH_DEPT' ? (MU.d.departments.filter(function (x) { return x.id === f.dept; })[0] || {}).nama : '';
  var namaStaff = function (id) { var x = MU.d.staff.filter(function (z) { return z.id === id; })[0]; return x ? x.nama : ''; };
  var h = kepala('Mutasi Staff') + '<div class="kartu"><div class="m">Langkah 3 dari 3 · Ringkasan</div>' +
    '<p><b>' + esc(s.nama) + '</b></p><p>' + esc(muTujuanTeks(f.tujuan, dept)) + '</p>' +
    '<p class="m">Berlaku ' + tglPendek(f.tgl) + ' · ' + (f.tgl <= MU.d.hari ? 'Langsung' : 'Dijadwalkan') + '</p>' +
    '<p class="m">' + esc('Alasan: ' + f.alasan) + '</p>' +
    (opsi ? '<p><b>' + esc('Opsi ' + opsi) + '</b></p><p class="m">' + esc('Ikut: ' + ikut + ' · Ditinggal: ' + tinggal) + '</p>' : '<p class="m">Staff ini tidak memiliki anggota Active.</p>');
  kep.forEach(function (k) {
    var a = s.anggota.filter(function (x) { return x.id === k.wm_id; })[0];
    h += '<div class="baris" style="cursor:default"><div class="grow"><b>' + esc(a.nama) + '</b><div class="m">' + (k.pilihan === 'IKUT' ? esc('Ikut Staff') : esc('Pindah ke ' + namaStaff(k.staff_baru_id))) + '</div></div></div>';
  });
  h += '<p class="m">Semua-atau-tidak-sama-sekali: bila ada langkah yang gagal, seluruh mutasi dikembalikan ke keadaan awal.</p>' +
    '<div class="galat" id="muG3" role="alert">' + esc(galat || '') + '</div><button id="muKirim" onclick="muKirim()">Simpan mutasi</button> <button class="s" onclick="' + (s.anggota.length ? 'muTampil2()' : 'muTampil1(\'\')') + '">‹ Kembali</button></div>';
  el('isi').innerHTML = h;
}
async function muKirim() {
  var f = MU.f, b = el('muKirim'), g = el('muG3'); g.textContent = ''; b.disabled = true;
  var r = await tulisAman('mutasi_simpan', {staff_id: f.staff_id, tujuan: f.tujuan, dept_baru_id: f.dept, tanggal_berlaku: f.tgl, alasan: f.alasan, keputusan: muKeputusan(), kode_ketukan: muKet('simpan')});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') {
    var d = r.data || {}, pesan = 'Mutasi dijadwalkan.';
    if (d.langsung) { pesan = d.status === 'SELESAI' ? 'Mutasi selesai.' : 'Mutasi sedang diproses; akan dilanjutkan otomatis. Anda juga dapat menekan Lanjutkan sekarang.'; }
    tampilMutasi(pesan); return;
  }
  MU.ketukan.simpan = uuid(); b.disabled = false;
  var ga = r.data && r.data.galat;
  g.textContent = ga && ga.keputusan ? ga.keputusan : pesanHasil(r).teks;
}

/* ---------- T1.7d-2: Perpindahan Person Type (Administrator) ---------- */
var PT = {d: null, f: null, ketukan: {}};
var PT_LABEL_UI = {STUDENT: 'Student', EMPLOYEE: 'Employee', STAFF: 'Staff', DEPT_HEAD: 'Department Head', GROUP_HEAD: 'Group Department Head'};
function ptKet(k) { PT.ketukan[k] = PT.ketukan[k] || uuid(); return PT.ketukan[k]; }
function ptLabel(t) { return PT_LABEL_UI[t] || t; }
async function tampilTipe(pesan) {
  muat('Memuat promosi / demosi…');
  var r = await ambil('tipe_opsi');
  if (r.kode_hasil !== 'OK') { el('isi').innerHTML = galatBox(r); return; }
  PT.d = r.data; PT.f = null;
  var rt = await ambil('tindak_daftar'); PT.tl = (rt.kode_hasil === 'OK' && rt.data.daftar) ? rt.data.daftar : [];
  var d = r.data, h = kepala('Promosi / Demosi') + '<div class="kartu"><button class="s k" onclick="kembaliAsal()">‹ Kembali</button> <button onclick="ptMulai()">Catat promosi / demosi…</button>' +
    (pesan ? '<p class="hijau" role="status">' + esc(pesan) + '</p>' : '') +
    '<p class="m">Mengubah Person Type seseorang (mis. Student atau Employee menjadi Staff, Student menjadi Employee, Employee kembali menjadi Student, Staff menjadi Head, Head kembali menjadi Staff, atau Head pindah unit). Akun, email, dan riwayat tetap satu. Peran lama berakhir sehari sebelum tanggal berlaku.</p></div>';
  h += ptKartuMenunggu();
  h += '<div class="kartu"><h3>Perpindahan terjadwal</h3>';
  if (!d.terjadwal.length) { h += '<p class="m">Tidak ada yang terjadwal.</p>'; }
  d.terjadwal.forEach(function (x, i) {
    h += '<div class="baris" style="cursor:default;align-items:flex-start"><div class="grow"><b>' + esc(x.nama) + '</b><div class="m">' + esc(ptLabel(x.tipe_lama) + ' → ' + ptLabel(x.tipe_baru) + (x.unit ? ' · ' + x.unit : '')) + '</div>' +
      '<div class="m">Berlaku ' + tglPendek(x.tanggal) + '</div>' +
      (x.status === 'DITAHAN' ? '<div style="margin-top:6px"><span class="pill p-bad" style="position:static">Ditahan</span><div class="m">' + esc(x.alasan) + '</div></div>' : (x.alasan ? '<div class="m">' + esc('Alasan: ' + x.alasan) + '</div>' : '')) +
      '<div class="galat" id="ptGB_' + i + '" role="alert"></div><div style="margin-top:8px"><button class="s" onclick="ptBatal(' + i + ')">Batalkan</button></div></div></div>';
  });
  h += '</div>';
  if (d.riwayat.length) {
    h += '<div class="kartu"><h3>Riwayat terbaru</h3>' + d.riwayat.map(function (x) {
      return '<div class="baris" style="cursor:default;padding:4px 0"><div class="grow"><b>' + esc(x.nama) + '</b><div class="m">' + esc(x.tipe_lama === x.tipe_baru ? ptLabel(x.tipe_baru) + ' · pindah unit' : ptLabel(x.tipe_lama) + ' → ' + ptLabel(x.tipe_baru)) + ' · ' + tglPendek(x.tanggal) + '</div></div></div>';
    }).join('') + '</div>';
  }
  el('isi').innerHTML = h;
}
var KURANG_LABEL = {institusi: 'Data institusi', periode: 'Periode', kontak_darurat: 'Kontak darurat', no_karyawan: 'No. Karyawan', tanggal_masuk: 'Tanggal masuk kerja', pendidikan: 'Pendidikan terakhir'};
function ptKartuMenunggu() {
  var tl = PT.tl || [], h = '<div class="kartu"><h3>Menunggu pengguna</h3><p class="m">Perpindahan yang masih menunggu pengguna melengkapi data. Selama menunggu, Administrator dapat membatalkan, dan perpindahan dikembalikan seperti semula.</p>';
  if (!tl.length) { return h + '<p class="m">Tidak ada.</p></div>'; }
  tl.forEach(function (x, i) {
    var lbl = x.status === 'MENUNGGU' ? ['p-wait', 'Menunggu'] : (x.status === 'SELESAI' ? ['p-ok', 'Selesai'] : ['p-bad', 'Dibatalkan']);
    h += '<div class="baris" style="cursor:default;align-items:flex-start"><div class="grow"><b>' + esc(x.nama) + '</b> <span class="pill ' + lbl[0] + '" style="position:static">' + esc(tt(lbl[1])) + '</span>' +
      '<div class="m">' + esc(ptLabel(x.tipe_lama) + ' → ' + ptLabel(x.tipe_baru) + ' · ' + tt('berlaku') + ' ') + tglPendek(x.tanggal) + '</div>' +
      (x.status === 'MENUNGGU' ? '<div class="m">' + esc(tt('Belum dilengkapi') + ': ' + (x.kurang || []).map(function (k) { return tt(KURANG_LABEL[k] || LBL_PF[k] || k); }).join(', ')) + '</div>' +
        '<div style="margin-top:8px"><button class="s" onclick="tlBatalBuka(' + i + ')">Batalkan</button></div>' : '') +
      (x.status === 'DIBATALKAN' && x.alasan_batal ? '<div class="m">' + esc(tt('Alasan batal') + ': ' + x.alasan_batal) + '</div>' : '') + '</div></div>';
  });
  return h + '</div>';
}
function tlBatalBuka(i) {
  var x = PT.tl[i];
  dlg('<h3>Batalkan perpindahan?</h3><p class="m">' + esc(x.nama + ' akan dikembalikan dari ' + ptLabel(x.tipe_baru) + ' menjadi ' + ptLabel(x.tipe_lama) + '.') + '</p>' +
    '<label for="tlAlasan">Alasan <span>*</span></label><textarea id="tlAlasan" rows="3" maxlength="200" placeholder="Tulis alasan (maks. 200 karakter)"></textarea><div class="galat" id="tlGA" role="alert"></div>' +
    '<button id="tlKirim" onclick="tlBatalKirim(' + i + ')">Batalkan perpindahan</button> <button class="s" onclick="tutupDlg()">Kembali</button>');
}
async function tlBatalKirim(i) {
  var x = PT.tl[i], a = (el('tlAlasan').value || '').trim(), g = el('tlGA'), b = el('tlKirim');
  g.textContent = ''; if (!a) { g.textContent = tt('Alasan wajib diisi'); return; }
  b.disabled = true;
  var r = await tulisAman('tindak_batal', {id: x.id, alasan: a, kode_ketukan: ptKet('tl' + x.id)});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); tampilTipe('Perpindahan dibatalkan dan dikembalikan.'); return; }
  delete PT.ketukan['tl' + x.id]; b.disabled = false; g.textContent = pesanHasil(r).teks;
}
async function ptBatal(i) {
  var x = PT.d.terjadwal[i], g = el('ptGB_' + i); g.textContent = '';
  var r = await tulisAman('tipe_batal', {id: x.id, kode_ketukan: ptKet('b' + x.id)});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tampilTipe('Perpindahan terjadwal dibatalkan.'); return; }
  delete PT.ketukan['b' + x.id]; g.textContent = pesanHasil(r).teks;
}
function ptMulai() { PT.f = {orang: '', tipe: '', unit: '', staff: '', jabatan: '', tgl: PT.d.hari, alasan: ''}; ptForm(''); }
function ptOrang() { var f = PT.f; return PT.d.orang.filter(function (o) { return o.id === f.orang; })[0] || null; }
function ptBaca() {
  var f = PT.f; f.orang = el('ptOrang').value; f.tipe = el('ptTipe') ? el('ptTipe').value : f.tipe;
  f.unit = el('ptUnit') ? el('ptUnit').value : f.unit; f.staff = el('ptStaff') ? el('ptStaff').value : f.staff; f.jabatan = el('ptJab') ? el('ptJab').value : f.jabatan;
  f.tgl = el('ptTgl').value; f.alasan = el('ptAlasan').value.trim();
}
function ptGantiOrang() { var f = PT.f; ptBaca(); f.tipe = ''; f.unit = ''; f.staff = ''; f.jabatan = ''; ptForm(''); }
function ptGantiTipe() { var f = PT.f; ptBaca(); f.unit = ''; f.staff = ''; f.jabatan = ''; ptForm(''); }
function ptForm(galat) {
  var f = PT.f, d = PT.d, o = ptOrang();
  var optO = '<option value="">Pilih orang…</option>' + d.orang.map(function (x) { return '<option value="' + esc(x.id) + '"' + (f.orang === x.id ? ' selected' : '') + '>' + esc(x.nama + ' · ' + ptLabel(x.tipe) + (x.unit ? ' · ' + x.unit : '')) + '</option>'; }).join('');
  var h = kepala('Promosi / Demosi') + '<div class="kartu"><div class="m">Catat promosi / demosi Person Type</div>' +
    '<label for="ptOrang">Orang <span>*</span></label><select id="ptOrang" onchange="ptGantiOrang()">' + optO + '</select><div class="galat" id="ptGOrang" role="alert"></div>';
  if (o) {
    h += '<div class="m">' + esc('Saat ini: ' + ptLabel(o.tipe) + (o.unit ? ' · ' + o.unit : '')) + '</div>';
    if (o.admin) { h += '<p class="m">Akun Administrator hanya dapat dipromosikan (Department Head atau Group Department Head). Peran Administrator tetap dipertahankan.</p>'; }
    if (o.tipe === 'STAFF' && o.tim > 0) { h += '<p class="galat" role="alert">' + esc('Staff ini masih memiliki ' + o.tim + ' Working Member Active. Pindahkan atau akhiri dahulu lewat Mutasi Staff atau Pindah anggota.') + '</p>'; }
    h += '<label for="ptTipe">Person Type baru <span>*</span></label><select id="ptTipe" onchange="ptGantiTipe()"><option value="">Pilih…</option>' +
      o.jalur.map(function (t) { return '<option value="' + t + '"' + (f.tipe === t ? ' selected' : '') + '>' + esc(t === o.tipe ? ptLabel(t) + ' (pindah unit)' : ptLabel(t)) + '</option>'; }).join('') + '</select><div class="galat" id="ptGTipe" role="alert"></div>';
    if (f.tipe === 'STAFF' || f.tipe === 'DEPT_HEAD') {
      h += '<label for="ptUnit">Department <span>*</span></label><select id="ptUnit"><option value="">Pilih Department…</option>' + d.departments.map(function (x) {
        var isi = f.tipe === 'DEPT_HEAD' && x.head && x.head.id !== o.id;
        return '<option value="' + esc(x.id) + '"' + (f.unit === x.id ? ' selected' : '') + (isi ? ' disabled' : '') + '>' + esc(x.nama + (f.tipe === 'DEPT_HEAD' && x.head ? ' (Head: ' + x.head.nama + ')' : '')) + '</option>';
      }).join('') + '</select><div class="galat" id="ptGUnit" role="alert"></div>';
      if (f.tipe === 'DEPT_HEAD') { h += '<p class="m">Posisi Head harus kosong. Department yang Head-nya sudah terisi tidak dapat dipilih.</p>'; }
    }
    if (f.tipe === 'GROUP_HEAD') {
      h += '<p class="m">' + esc('Group Department aktif: ' + (d.grup ? d.grup.nama : '-') + (d.grup && d.grup.head ? '. Posisi Head sedang terisi oleh ' + d.grup.head.nama + ' dan harus dikosongkan dahulu.' : '. Posisi Head kosong.')) + '</p><div class="galat" id="ptGUnit" role="alert"></div>';
    }
    if (f.tipe === 'EMPLOYEE') {
      h += '<label for="ptStaff">Staff pengampu <span>*</span></label><select id="ptStaff"><option value="">Pilih Staff…</option>' + d.staff.map(function (x) { return '<option value="' + esc(x.id) + '"' + (f.staff === x.id ? ' selected' : '') + '>' + esc(x.nama + ' · ' + x.dept) + '</option>'; }).join('') + '</select><div class="galat" id="ptGStaff" role="alert"></div>' +
        '<label for="ptJab">Jabatan Formal Employee <span>*</span></label><select id="ptJab"><option value="">Pilih jabatan…</option>' + d.jabatan.filter(function (x) { return x.tipe === 'EMPLOYEE'; }).map(function (x) { return '<option value="' + esc(x.id) + '"' + (f.jabatan === x.id ? ' selected' : '') + '>' + esc(x.nama) + '</option>'; }).join('') + '</select><div class="galat" id="ptGJab" role="alert"></div>' + jbTombol('pt');
    }
    if (f.tipe === 'STUDENT') {
      h += '<label for="ptStaff">Staff pengampu <span>*</span></label><select id="ptStaff"><option value="">Pilih Staff…</option>' + d.staff.map(function (x) { return '<option value="' + esc(x.id) + '"' + (f.staff === x.id ? ' selected' : '') + '>' + esc(x.nama + ' · ' + x.dept) + '</option>'; }).join('') + '</select><div class="galat" id="ptGStaff" role="alert"></div>' +
        '<label for="ptJab">Jabatan Formal Student <span>*</span></label><select id="ptJab"><option value="">Pilih jabatan…</option>' + d.jabatan.filter(function (x) { return x.tipe === 'STUDENT'; }).map(function (x) { return '<option value="' + esc(x.id) + '"' + (f.jabatan === x.id ? ' selected' : '') + '>' + esc(x.nama + (x.jenis_institusi ? ' (' + tt(x.jenis_institusi === 'SEKOLAH_MENENGAH' ? 'Sekolah Menengah' : 'Perguruan Tinggi') + ')' : '')) + '</option>'; }).join('') + '</select><div class="galat" id="ptGJab" role="alert"></div>' + jbTombol('pt') +
        '<p class="m">Jenis institusi mengikuti jabatan yang Anda pilih. Nama institusi, periode, dan kontak darurat diisi oleh pengguna sendiri saat login berikutnya. Selama belum diisi, perpindahan ini muncul di Menunggu pengguna dan dapat dibatalkan.</p>';
    }
  }
  h += '<label for="ptTgl">Tanggal berlaku</label>' + tglF('ptTgl', f.tgl, d.hari) + '<div class="galat" id="ptGTgl" role="alert"></div>' +
    '<p class="m">Hari ini berlaku langsung; tanggal berikutnya dijadwalkan. Akun tetap Active. Data wajib yang belum terisi diminta pada login berikutnya.</p>' +
    '<label for="ptAlasan">Alasan <span>*</span></label><textarea id="ptAlasan" rows="3" maxlength="200" placeholder="Tulis alasan (maks. 200 karakter)">' + esc(f.alasan) + '</textarea><div class="galat" id="ptGAlasan" role="alert"></div>' +
    (galat ? '<div class="galat" role="alert">' + esc(galat) + '</div>' : '') +
    '<button id="ptKirim" onclick="ptKirim()"' + (o && o.tipe === 'STAFF' && o.tim > 0 ? ' disabled' : '') + '>Simpan</button> <button class="s" onclick="tampilTipe()">Batal</button></div>';
  el('isi').innerHTML = h; formGrid(el('ptOrang').closest('.kartu'));
}
async function ptKirim() {
  ptBaca();
  var f = PT.f, ok = true;
  ['ptGOrang', 'ptGTipe', 'ptGUnit', 'ptGStaff', 'ptGJab', 'ptGTgl', 'ptGAlasan'].forEach(function (x) { if (el(x)) { el(x).textContent = ''; } });
  if (!f.orang) { el('ptGOrang').textContent = tt('Pilih orang'); ok = false; }
  if (f.orang && !f.tipe) { el('ptGTipe').textContent = tt('Pilih Person Type baru'); ok = false; }
  if ((f.tipe === 'STAFF' || f.tipe === 'DEPT_HEAD') && !f.unit) { el('ptGUnit').textContent = tt('Pilih Department'); ok = false; }
  if ((f.tipe === 'EMPLOYEE' || f.tipe === 'STUDENT') && !f.staff) { el('ptGStaff').textContent = tt('Pilih Staff pengampu'); ok = false; }
  if ((f.tipe === 'EMPLOYEE' || f.tipe === 'STUDENT') && !f.jabatan) { el('ptGJab').textContent = tt('Pilih Jabatan Formal'); ok = false; }
  if (!f.tgl) { el('ptGTgl').textContent = tt('Isi tanggal berlaku'); ok = false; }
  if (!f.alasan) { el('ptGAlasan').textContent = tt('Alasan wajib diisi'); ok = false; }
  if (!ok) { return; }
  var b = el('ptKirim'); b.disabled = true;
  var r = await tulisAman('tipe_simpan', {person_id: f.orang, tipe_baru: f.tipe, unit_id: f.unit, staff_id: f.staff, jabatan_id: f.jabatan, tanggal_berlaku: f.tgl, alasan: f.alasan, kode_ketukan: ptKet('simpan')});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { delete PT.ketukan.simpan; tampilTipe((r.data && r.data.langsung) ? 'Promosi / demosi selesai.' : 'Promosi / demosi dijadwalkan.'); return; }
  PT.ketukan.simpan = uuid(); b.disabled = false;
  var ga = r.data && r.data.galat, kunci = ga ? Object.keys(ga)[0] : '';
  var peta = {person_id: 'ptGOrang', tipe_baru: 'ptGTipe', unit_id: 'ptGUnit', staff_id: 'ptGStaff', jabatan_id: 'ptGJab', tanggal_berlaku: 'ptGTgl', alasan: 'ptGAlasan'};
  if (kunci && peta[kunci] && el(peta[kunci])) { el(peta[kunci]).textContent = ga[kunci]; } else { el('ptGAlasan').textContent = pesanHasil(r).teks; }
}

/* ---------- T1.23: tambah jabatan baru (inline) dan Ganti Jabatan Formal ---------- */
var JB = {buka: {}, ket: {}};
function jbTipe(pf) { if (pf === 'pt') { return PT.f ? PT.f.tipe : ''; } var o = gjOrang(); return o ? o.tipe : ''; }
function jbTombol(pf) {
  return JB.buka[pf] ? jbBlok(pf) : '<div style="margin:6px 0"><button class="s" type="button" onclick="jbBuka(\'' + pf + '\')">＋ Tambah jabatan baru</button></div>';
}
function jbBlok(pf) {
  var t = jbTipe(pf), o = pf === 'gj' ? gjOrang() : null, awal = o ? (o.jenis_institusi || '') : '';
  return '<div class="kartu" style="margin:8px 0;background:#f7f7f7"><label for="' + pf + 'JbNama">Nama jabatan baru <span>*</span></label><input id="' + pf + 'JbNama" maxlength="100">' +
    (t === 'STUDENT' ? '<label for="' + pf + 'JbInst">Jenis institusi <span>*</span></label><select id="' + pf + 'JbInst"><option value="">Pilih…</option>' +
      '<option value="SEKOLAH_MENENGAH"' + (awal === 'SEKOLAH_MENENGAH' ? ' selected' : '') + '>Sekolah Menengah</option><option value="PERGURUAN_TINGGI"' + (awal === 'PERGURUAN_TINGGI' ? ' selected' : '') + '>Perguruan Tinggi</option></select>' : '') +
    '<div class="galat" id="' + pf + 'JbG" role="alert"></div><button type="button" id="' + pf + 'JbKirim" onclick="jbKirim(\'' + pf + '\')">Simpan jabatan</button> <button class="s" type="button" onclick="jbTutup(\'' + pf + '\')">Batal</button></div>';
}
function jbGambar(pf) { if (pf === 'pt') { ptBaca(); ptForm(''); } else { gjBaca(); gjForm(''); } }
function jbBuka(pf) { JB.buka[pf] = true; jbGambar(pf); }
function jbTutup(pf) { JB.buka[pf] = false; jbGambar(pf); }
async function jbKirim(pf) {
  var t = jbTipe(pf), g = el(pf + 'JbG'), nama = (el(pf + 'JbNama').value || '').trim().replace(/\s+/g, ' '), inst = el(pf + 'JbInst') ? el(pf + 'JbInst').value : '';
  g.textContent = '';
  if (!nama) { g.textContent = tt('Isi nama jabatan'); return; }
  if (t === 'STUDENT' && !inst) { g.textContent = tt('Pilih jenis institusi'); return; }
  var b = el(pf + 'JbKirim'); b.disabled = true;
  var kunci = pf + '|' + nama.toLowerCase() + '|' + inst; JB.ket[kunci] = JB.ket[kunci] || uuid();
  var r = await tulisAman('jabatan_tambah', {nama: nama, person_type_berlaku: t, jenis_institusi: t === 'STUDENT' ? inst : '', kode_ketukan: JB.ket[kunci]});
  if (r.kode_hasil !== 'OK' && r.kode_hasil !== 'SUDAH_TERCATAT') { delete JB.ket[kunci]; b.disabled = false; var ga = r.data && r.data.galat; g.textContent = (ga && ga.jenis_institusi) || pesanHasil(r).teks; return; }
  var o = await ambil(pf === 'pt' ? 'tipe_opsi' : 'ganti_jabatan_opsi');
  if (o.kode_hasil === 'OK') {
    var daftar = o.data.jabatan, baru = daftar.filter(function (x) { return x.tipe === t && String(x.nama).toLowerCase() === nama.toLowerCase(); })[0];
    if (pf === 'pt') { PT.d.jabatan = daftar; ptBaca(); if (baru) { PT.f.jabatan = baru.id; } }
    else { GJ.d.jabatan = daftar; gjBaca(); if (baru) { GJ.f.jab = baru.id; } }
  }
  JB.buka[pf] = false; if (pf === 'pt') { ptForm(''); } else { gjForm(''); }
}

var GJ = {d: null, f: null, ketukan: {}};
function gjKet(k) { GJ.ketukan[k] = GJ.ketukan[k] || uuid(); return GJ.ketukan[k]; }
function gjOrang() { var f = GJ.f; return f && GJ.d ? (GJ.d.orang.filter(function (o) { return o.id === f.orang; })[0] || null) : null; }
async function tampilGantiJabatan(pesan) {
  muat('Memuat jabatan…');
  var r = await ambil('ganti_jabatan_opsi');
  if (r.kode_hasil !== 'OK') { el('isi').innerHTML = galatBox(r); return; }
  GJ.d = r.data; GJ.f = null; JB.buka.gj = false;
  var d = r.data, h = kepala('Ganti Jabatan Formal') + '<div class="kartu"><button class="s k" onclick="kembaliAsal()">‹ Kembali</button> <button onclick="gjMulai()">Ganti jabatan…</button>' +
    (pesan ? '<p class="hijau" role="status">' + esc(pesan) + '</p>' : '') +
    '<p class="m">Mengubah Jabatan Formal Employee atau Student yang sedang berlaku, mis. karena posisi barunya. Hari ini berlaku langsung; tanggal berikutnya dijadwalkan dan dijalankan otomatis pada tanggalnya. Person Type, akun, dan tim tidak berubah. Jabatan lama tersimpan di riwayat.</p></div>';
  h += '<div class="kartu"><h3>Ganti jabatan terjadwal</h3>';
  if (!d.terjadwal.length) { h += '<p class="m">Tidak ada yang terjadwal.</p>'; }
  d.terjadwal.forEach(function (x, i) {
    h += '<div class="baris" style="cursor:default;align-items:flex-start"><div class="grow"><b>' + esc(x.nama) + '</b><div class="m">' + esc(x.jabatan_lama + ' → ' + x.jabatan_baru) + '</div>' +
      '<div class="m">' + esc(tt('berlaku') + ' ') + tglPendek(x.tanggal) + '</div>' +
      (x.status === 'DITAHAN' ? '<div style="margin-top:6px"><span class="pill p-bad" style="position:static">Ditahan</span><div class="m">' + esc(x.alasan) + '</div></div>' : (x.alasan ? '<div class="m">' + esc(tt('Alasan') + ': ' + x.alasan) + '</div>' : '')) +
      '<div class="galat" id="gjGB_' + i + '" role="alert"></div><div style="margin-top:8px"><button class="s" onclick="gjBatal(' + i + ')">Batalkan</button></div></div></div>';
  });
  h += '</div>';
  if (d.riwayat.length) {
    h += '<div class="kartu"><h3>Riwayat jabatan terbaru</h3>' + d.riwayat.map(function (x) {
      return '<div class="baris" style="cursor:default;padding:4px 0"><div class="grow"><b>' + esc(x.nama) + '</b><div class="m">' + esc(x.jabatan) + ' · ' + (x.dari ? tglPendek(x.dari) : '') + ' – ' + tglPendek(x.sampai) + '</div></div></div>';
    }).join('') + '</div>';
  }
  el('isi').innerHTML = h;
}
async function gjBatal(i) {
  var x = GJ.d.terjadwal[i], g = el('gjGB_' + i); g.textContent = '';
  var r = await tulisAman('ganti_jabatan_batal', {id: x.id, kode_ketukan: gjKet('b' + x.id)});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tampilGantiJabatan('Ganti jabatan terjadwal dibatalkan.'); return; }
  delete GJ.ketukan['b' + x.id]; g.textContent = pesanHasil(r).teks;
}
function gjMulai() { GJ.f = {orang: '', jab: '', tgl: GJ.d.hari, alasan: ''}; JB.buka.gj = false; gjForm(''); }
function gjBaca() {
  var f = GJ.f; if (!f || !el('gjOrang')) { return; }
  f.orang = el('gjOrang').value; f.jab = el('gjJab') ? el('gjJab').value : f.jab; f.tgl = el('gjTgl').value; f.alasan = el('gjAlasan').value.trim();
}
function gjGantiOrang() { gjBaca(); GJ.f.jab = ''; JB.buka.gj = false; gjForm(''); }
function gjForm(galat) {
  var f = GJ.f, d = GJ.d, o = gjOrang();
  var optO = '<option value="">Pilih orang…</option>' + d.orang.map(function (x) { return '<option value="' + esc(x.id) + '"' + (f.orang === x.id ? ' selected' : '') + '>' + esc(x.nama + ' · ' + ptLabel(x.tipe) + ' · ' + x.jabatan) + '</option>'; }).join('');
  var h = kepala('Ganti Jabatan Formal') + '<div class="kartu"><div class="m">Ganti Jabatan Formal</div>' +
    '<label for="gjOrang">Orang <span>*</span></label><select id="gjOrang" onchange="gjGantiOrang()">' + optO + '</select><div class="galat" id="gjGOrang" role="alert"></div>';
  if (!d.orang.length) { h += '<p class="m">Tidak ada orang yang dapat diganti jabatannya.</p>'; }
  else { h += '<p class="m">Hanya Employee dan Student Active yang sudah punya Jabatan Formal.</p>'; }
  if (o) {
    var opsi = d.jabatan.filter(function (x) {
      if (x.tipe !== o.tipe || x.id === o.jabatan_id) { return false; }
      return !(o.tipe === 'STUDENT' && o.jenis_institusi && x.jenis_institusi && x.jenis_institusi !== o.jenis_institusi);
    });
    h += '<div class="m">' + esc('Jabatan sekarang: ' + o.jabatan + (o.sejak ? ' (sejak ' + o.sejak + ')' : '')) + '</div>' +
      '<label for="gjJab">Jabatan baru <span>*</span></label><select id="gjJab"><option value="">Pilih jabatan…</option>' + opsi.map(function (x) {
        return '<option value="' + esc(x.id) + '"' + (f.jab === x.id ? ' selected' : '') + '>' + esc(x.nama + (x.jenis_institusi ? ' (' + tt(x.jenis_institusi === 'SEKOLAH_MENENGAH' ? 'Sekolah Menengah' : 'Perguruan Tinggi') + ')' : '')) + '</option>';
      }).join('') + '</select><div class="galat" id="gjGJab" role="alert"></div>' + jbTombol('gj');
    if (o.tipe === 'STUDENT' && o.jenis_institusi) { h += '<p class="m">Jenis institusi mengikuti jabatan lama; jabatan Student dengan jenis institusi lain tidak ditampilkan.</p>'; }
  }
  h += '<label for="gjTgl">Tanggal berlaku</label>' + tglF('gjTgl', f.tgl, d.hari) + '<div class="galat" id="gjGTgl" role="alert"></div>' +
    '<label for="gjAlasan">Alasan <span>*</span></label><textarea id="gjAlasan" rows="3" maxlength="200" placeholder="Tulis alasan (maks. 200 karakter)">' + esc(f.alasan) + '</textarea><div class="galat" id="gjGAlasan" role="alert"></div>' +
    (galat ? '<div class="galat" role="alert">' + esc(galat) + '</div>' : '') +
    '<button id="gjKirim" onclick="gjKirim()">Simpan</button> <button class="s" onclick="tampilGantiJabatan()">Batal</button></div>';
  el('isi').innerHTML = h; formGrid(el('gjOrang') ? el('gjOrang').closest('.kartu') : null);
}
async function gjKirim() {
  gjBaca();
  var f = GJ.f, ok = true;
  ['gjGOrang', 'gjGJab', 'gjGTgl', 'gjGAlasan'].forEach(function (x) { if (el(x)) { el(x).textContent = ''; } });
  if (!f.orang) { el('gjGOrang').textContent = tt('Pilih orang'); ok = false; }
  if (f.orang && !f.jab) { el('gjGJab').textContent = tt('Pilih jabatan baru'); ok = false; }
  if (!f.tgl) { el('gjGTgl').textContent = tt('Isi tanggal berlaku'); ok = false; }
  if (!f.alasan) { el('gjGAlasan').textContent = tt('Alasan wajib diisi'); ok = false; }
  if (!ok) { return; }
  var b = el('gjKirim'); b.disabled = true;
  var r = await tulisAman('ganti_jabatan_simpan', {person_id: f.orang, jabatan_baru_id: f.jab, tanggal_berlaku: f.tgl, alasan: f.alasan, kode_ketukan: gjKet('simpan')});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { delete GJ.ketukan.simpan; tampilGantiJabatan((r.data && r.data.langsung) ? 'Ganti jabatan selesai.' : 'Ganti jabatan dijadwalkan.'); return; }
  GJ.ketukan.simpan = uuid(); b.disabled = false;
  var ga = r.data && r.data.galat, kunci = ga ? Object.keys(ga)[0] : '';
  var peta = {person_id: 'gjGOrang', jabatan_baru_id: 'gjGJab', tanggal_berlaku: 'gjGTgl', alasan: 'gjGAlasan'};
  if (kunci && peta[kunci] && el(peta[kunci])) { el(peta[kunci]).textContent = ga[kunci]; } else { el('gjGAlasan').textContent = pesanHasil(r).teks; }
}

/* ---------- T1.24: Arsip peran (Administrator, hanya baca) ---------- */
var AP = {d: null, orang: '', buka: {}};
var AP_LBL = {no_karyawan: 'No. Karyawan', tanggal_masuk: 'Tanggal Masuk Kerja', pendidikan: 'Pendidikan Terakhir', pendidikan_lainnya: 'Pendidikan (isian manual)', institusi: 'Nama Institusi', institusi_tipe: 'Jenis Institusi', fakultas: 'Fakultas', jurusan: 'Jurusan', nim: 'NIM',
  jenis_keterlibatan: 'Jenis Keterlibatan', periode_mulai: 'Periode mulai', periode_selesai: 'Periode selesai', ipk: 'IPK', jenis_karya: 'Jenis karya', judul_karya: 'Judul karya', nik: 'Nomor Induk', nama_panggilan: 'Nama Panggilan', jabatan_formal_teks: 'Jabatan Formal',
  kontak_nama: 'Nama kontak', kontak_telp: 'Telepon kontak', kontak_hubungan: 'Hubungan', bank: 'Nama Bank', no_rekening: 'Nomor Rekening', nama_pemilik: 'Nama Pemilik Rekening', nama_lengkap: 'Nama Lengkap'};
function apNilai(k, v) {
  if (k === 'jenis_keterlibatan') { return lblKet(v); }
  if (k === 'institusi_tipe') { return tt(v === 'SEKOLAH_MENENGAH' ? 'Sekolah Menengah' : (v === 'PERGURUAN_TINGGI' ? 'Perguruan Tinggi' : v)); }
  return v;
}
async function tampilArsipPeran() {
  muat('Memuat arsip peran…');
  var r = await ambil('arsip_peran_daftar', AP.orang ? {person_id: AP.orang} : {});
  if (r.kode_hasil !== 'OK') { el('isi').innerHTML = galatBox(r); return; }
  AP.d = r.data; AP.buka = {};
  var d = r.data;
  var h = kepala('Arsip peran') + '<div class="kartu"><button class="s k" onclick="kembaliAsal()">‹ Kembali</button>' +
    '<p class="m">Salinan data khas peran lama yang disimpan setiap kali seseorang dipromosikan atau didemosi. Hanya dibaca, tidak dapat diubah. Nomor rekening hanya menampilkan 4 digit terakhir.</p>' +
    '<label for="apOrang">Orang</label><select id="apOrang" onchange="apSaring()"><option value="">Semua orang</option>' +
    d.orang.map(function (x) { return '<option value="' + esc(x.id) + '"' + (AP.orang === x.id ? ' selected' : '') + '>' + esc(x.nama) + '</option>'; }).join('') + '</select>' +
    (d.terpotong ? '<p class="m">Hanya menampilkan 100 arsip terbaru; pilih orang untuk menyaring.</p>' : '') + '</div>';
  if (!d.daftar.length) { h += '<div class="kartu"><p class="m">Belum ada arsip peran.</p></div>'; }
  d.daftar.forEach(function (x, i) {
    h += '<div class="kartu"><div class="baris" style="cursor:default;align-items:flex-start"><div class="grow"><b>' + esc(x.nama) + '</b><div class="m">' + esc(tt('Peran') + ': ' + ptLabel(x.tipe)) + '</div>' +
      '<div class="m">' + esc(tt('Periode') + ': ') + (x.dari ? tglPendek(x.dari) : '—') + ' – ' + (x.sampai ? tglPendek(x.sampai) : '—') + '</div>' +
      (x.catatan ? '<div class="m">' + esc(tt('Catatan') + ': ' + x.catatan) + '</div>' : '') +
      '<div style="margin-top:8px"><button class="s" id="apTb_' + i + '" onclick="apToggle(' + i + ')">Lihat isi</button></div><div id="apIsi_' + i + '" hidden></div></div></div></div>';
  });
  el('isi').innerHTML = h;
}
function apSaring() { AP.orang = el('apOrang').value; tampilArsipPeran(); }
function apToggle(i) {
  var x = AP.d.daftar[i], b = el('apIsi_' + i), t = el('apTb_' + i);
  if (!b.hidden) { b.hidden = true; t.textContent = tt('Lihat isi'); return; }
  b.innerHTML = x.data.length ? '<div style="margin-top:8px">' + x.data.map(function (f) {
    return '<div class="par"><div class="m">' + esc(tt(AP_LBL[f.kunci] || f.kunci)) + '</div><div>' + esc(apNilai(f.kunci, f.nilai)) + '</div></div>';
  }).join('') + '</div>' : '<p class="m">Isian ini kosong saat diarsipkan.</p>';
  b.hidden = false; t.textContent = tt('Sembunyikan');
}

/* ---------- T1.7d-3: Ganti Group Department (Administrator) dan Arsip (akun lama) ---------- */
var GG = {d: null, langkah: 1, g: '', dp: '', ket: null, hasil: null};
function ggKet() { GG.ket = GG.ket || uuid(); return GG.ket; }
async function tampilGG() {
  muat('Memuat ringkasan…');
  var r = await ambil('group_ganti_pratinjau');
  if (r.kode_hasil !== 'OK') { el('isi').innerHTML = galatBox(r); return; }
  GG.d = r.data; GG.langkah = 1; GG.hasil = null; GG.ket = null; ggGambar('');
}
function ggBanner() { return '<div class="ban"><p style="font-weight:700">⚠ Tindakan ini tidak dapat dibatalkan</p><p class="cap">Group Department lama diarsipkan (hanya baca) dan seluruh anggotanya menjadi tidak aktif.</p></div>'; }
function ggLangkah(n) { return '<p class="m" style="margin:2px 0 8px">Langkah ' + n + ' dari 3</p>'; }
function ggBaca() { if (el('ggNamaG')) { GG.g = el('ggNamaG').value.trim(); } if (el('ggNamaD')) { GG.dp = el('ggNamaD').value.trim(); } }
function ggGambar(galat) {
  var d = GG.d, h = kepala('Ganti Group Department');
  if (!d.siap) { el('isi').innerHTML = h + '<div class="kartu"><button class="s k" onclick="kembaliAsal()">‹ Kembali</button><p class="m">' + esc(d.alasan || 'Tidak ada Group Department aktif.') + '</p></div>'; return; }
  if (GG.hasil) { el('isi').innerHTML = h + ggHasil(); return; }
  h += ggBanner();
  if (GG.langkah === 1) {
    var j = d.jumlah;
    h += '<div class="kartu"><button class="s k" onclick="kembaliAsal()">‹ Kembali</button>' + ggLangkah(1) + '<h3>Ringkasan sebelum transisi</h3>' +
      '<p class="m">' + esc('Group Department aktif: ' + d.group.nama) + '</p>' +
      '<div class="baris" style="cursor:default"><div class="grow">Working Member Active</div><b>' + j.working_member + '</b></div>' +
      '<div class="m" style="margin:0 0 6px">' + esc('Employee ' + j.employee + ' · Student ' + j.student) + '</div>' +
      '<div class="baris" style="cursor:default"><div class="grow">Staff</div><b>' + j.staff + '</b></div>' +
      '<div class="baris" style="cursor:default"><div class="grow">Department Head dan Group Department Head</div><b>' + j.head + '</b></div>' +
      '<div class="baris" style="cursor:default"><div class="grow"><b>Akun yang akan dinonaktifkan</b></div><b>' + j.akun_dinonaktifkan + '</b></div></div>';
    h += '<div class="kartu"><h3>Harus selesai dahulu</h3>' +
      ggCek(d.pending.registrasi === 0, 'Registrasi Pending: ' + d.pending.registrasi) + ggCek(d.pending.usulan_perpanjangan === 0, 'Usulan perpanjangan Pending: ' + d.pending.usulan_perpanjangan) +
      ggCek(d.pending.operasi_bertahap === 0, 'Operasi bertahap yang belum selesai: ' + d.pending.operasi_bertahap);
    if (d.blokir.length) { h += '<div class="galat" role="alert">' + d.blokir.map(function (b) { return '<div>' + esc(b) + '</div>'; }).join('') + '</div><p class="m">Selesaikan di menu Persetujuan registrasi atau Siklus akun, lalu buka halaman ini lagi.</p>'; }
    h += '</div><div class="kartu"><h3>Operasi terjadwal yang akan dibatalkan</h3>';
    if (!d.terjadwal.length) { h += '<p class="m">Tidak ada.</p>'; }
    d.terjadwal.forEach(function (x) { h += '<div class="baris" style="cursor:default;padding:4px 0"><div class="grow">' + esc(x.jenis_label + (x.pihak ? ' · ' + x.pihak : '')) + '<div class="m">' + esc('Berlaku ' + x.berlaku_dari + (x.status === 'DITAHAN' ? ' · ditahan' : '')) + '</div></div></div>'; });
    h += '</div><div class="kartu"><h3>Belum tersedia di versi ini</h3><p class="m">Modul berikut belum dibangun, jadi tidak ada datanya untuk ditangani:</p><ul>' +
      d.belum_tersedia.map(function (x) { return '<li class="m">' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="kartu"><button onclick="ggLanjut(2)"' + (d.bisa_jalan ? '' : ' disabled') + '>Lanjut</button></div>';
  } else if (GG.langkah === 2) {
    h += '<div class="kartu">' + ggLangkah(2) + '<h3>Group Department baru</h3>' +
      '<label for="ggNamaG">Nama Group Department baru <span>*</span></label><input id="ggNamaG" maxlength="100" value="' + esc(GG.g) + '"><div class="galat" id="ggGG" role="alert"></div>' +
      '<label for="ggNamaD">Nama Department awal <span>*</span></label><input id="ggNamaD" maxlength="100" value="' + esc(GG.dp) + '"><div class="galat" id="ggGD" role="alert"></div>' +
      '<p class="m">Master Jabatan Formal Working Member tetap tersedia di Group baru. Akunmu otomatis menjadi Staff di Department awal ini' + (d.pemilik.ditempatkan_kembali ? '.' : ' (hanya bila Person Type-mu Staff).') + '</p>' +
      '<button class="s" onclick="ggBaca();ggLanjut(1)">Kembali</button> <button onclick="ggLanjut(3)">Lanjut</button></div>';
  } else {
    h += '<div class="kartu">' + ggLangkah(3) + '<h3>Konfirmasi</h3><p class="m">' + esc('Group baru: ' + GG.g + ' · Department awal: ' + GG.dp) + '</p><ul>' +
      ['Group Department lama diarsipkan: data hanya baca, tidak dihapus.', 'Seluruh Working Member, Staff, dan Head lama menjadi Inactive (' + d.jumlah.akun_dinonaktifkan + ' akun).',
       'Operasi terjadwal yang belum berlaku dibatalkan (' + d.terjadwal.length + ').', 'Staff dan Head lama dapat ditempatkan kembali di Group baru lewat aktivasi ulang.',
       'Akunmu tetap Active dan ' + (d.pemilik.ditempatkan_kembali ? 'otomatis menjadi Staff di Department awal Group baru.' : 'tidak ditempatkan sebagai Staff karena Person Type-mu bukan Staff.'),
       'Email pemberitahuan dikirim ke pihak terdampak.', 'Tidak ada pembatalan setelah dijalankan.'].map(function (x) { return '<li class="m">' + esc(x) + '</li>'; }).join('') + '</ul>' +
      '<label for="ggKata">Ketik <b>' + esc(d.kata_konfirmasi) + '</b> untuk melanjutkan</label><input id="ggKata" autocomplete="off" oninput="ggKataUbah()"><div class="galat" id="ggGK" role="alert"></div>' +
      (galat ? '<div class="galat" role="alert">' + esc(galat) + '</div>' : '') +
      '<button class="s" onclick="ggLanjut(2)">Kembali</button> <button id="ggJalan" onclick="ggJalankan()" disabled>Jalankan</button></div>';
  }
  el('isi').innerHTML = h;
}
function ggCek(ok, teks) { return '<div class="baris" style="cursor:default;padding:4px 0"><span aria-hidden="true">' + (ok ? '✓' : '✕') + '</span> <div class="grow">' + esc(teks) + '</div><span class="pill ' + (ok ? 'p-ok' : 'p-bad') + '" style="position:static">' + (ok ? 'Selesai' : 'Belum') + '</span></div>'; }
function ggLanjut(n) {
  ggBaca();
  if (n === 3) {
    var ok = true; el('ggGG').textContent = ''; el('ggGD').textContent = '';
    if (!GG.g) { el('ggGG').textContent = tt('Nama Group Department wajib diisi'); ok = false; }
    if (!GG.dp) { el('ggGD').textContent = tt('Nama Department awal wajib diisi'); ok = false; }
    if (!ok) { return; }
  }
  GG.langkah = n; ggGambar('');
}
function ggKataUbah() { var v = el('ggKata').value.replace(/\s+/g, ' ').trim().toUpperCase(); el('ggJalan').disabled = (v !== GG.d.kata_konfirmasi); }
async function ggJalankan() {
  var b = el('ggJalan'); b.disabled = true; el('ggGK').textContent = '';
  var r = await tulisAman('group_ganti_jalankan', {nama_group: GG.g, nama_department: GG.dp, konfirmasi: el('ggKata').value, kode_ketukan: ggKet()});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { GG.hasil = r.data || {}; GG.hasil.sudah = r.kode_hasil === 'SUDAH_TERCATAT'; ggGambar(''); return; }
  GG.ket = null; b.disabled = false;
  var ga = r.data && r.data.galat, kunci = ga ? Object.keys(ga)[0] : '';
  if (kunci === 'konfirmasi') { el('ggGK').textContent = ga[kunci]; return; }
  if (kunci === 'nama_group' || kunci === 'nama_department') { GG.langkah = 2; ggGambar(''); el(kunci === 'nama_group' ? 'ggGG' : 'ggGD').textContent = ga[kunci]; return; }
  el('ggGK').textContent = pesanHasil(r).teks;
}
function ggHasil() {
  var x = GG.hasil, h = '<div class="kartu"><h3>Selesai</h3><p class="hijau" role="status">' + esc('Group Department diganti. Group lama diarsipkan.') + '</p>' +
    '<p>' + esc('Group baru: ' + (x.group_baru || GG.g) + (x.dept_awal ? ' · Department awal: ' + x.dept_awal : '')) + '</p>' +
    '<p class="m">' + esc((x.akun_dinonaktifkan || 0) + ' akun dinonaktifkan. Email pemberitahuan dikirim ke pihak terdampak.') + '</p>';
  if (x.dept_awal_ok === false || x.lanjut_alasan) {
    h += '<div class="galat" role="alert">' + esc('Penyiapan belum lengkap: ' + (x.lanjut_alasan || 'Department awal atau penempatan akunmu belum terbentuk.')) + '</div><div class="galat" id="ggGL" role="alert"></div><button onclick="ggLanjutkan()">Lanjutkan penyiapan</button> ';
  } else if (x.pemilik_ditempatkan) { h += '<p class="m">Akunmu sudah menjadi Staff di Department awal.</p>'; }
  if ((x.operasi_dibatalkan || []).length) {
    h += '<h3>Operasi terjadwal yang dibatalkan</h3>' + x.operasi_dibatalkan.map(function (o) { return '<div class="m">' + esc(o.jenis + ' · ' + o.berlaku_dari) + '</div>'; }).join('');
  }
  return h + '<p style="margin-top:12px"><button onclick="buka(\'lainnya\')">Selesai</button></p></div>';
}
async function ggLanjutkan() {
  var g = el('ggGL'); if (g) { g.textContent = ''; }
  var r = await tulisAman('group_ganti_lanjut', {nama_department: GG.dp || (GG.hasil && GG.hasil.dept_awal) || '', kode_ketukan: uuid()});
  if (r.kode_hasil === 'OK') { GG.hasil.dept_awal_ok = true; GG.hasil.lanjut_alasan = ''; GG.hasil.dept_awal = (r.data && r.data.dept_awal) || GG.hasil.dept_awal; GG.hasil.pemilik_ditempatkan = !!(r.data && r.data.pemilik_ditempatkan); ggGambar(''); return; }
  if (g) { g.textContent = pesanHasil(r).teks; }
}

/* ---------- Web 941: Jenjang Student (Administrator mengisi atas nama) ---------- */
var JN = {d: null, ketukan: {}, i: -1};
async function tampilJenjang(pesan) {
  var ada = !!JN.d;   // aturan preload: tampil dari cache bila ada; kerangka seukuran asli hanya bila belum ada
  if (!pesan && !ada) { el('isi').innerHTML = kepala('Jenjang Student') + skKartu(skB('44%', 20) + skB('100%', 12) + skB('100%', 44, ';border-radius:14px;margin:8px 0') + skB('100%', 44, ';border-radius:14px;margin:8px 0')); }
  var r = await ambil('jenjang_kosong_daftar', {});
  if (r.kode_hasil !== 'OK') { el('isi').innerHTML = galatBox(r); return; }
  JN.d = r.data; jnGambar(pesan);
}
function jnGambar(pesan) {
  var d = JN.d, h = kepala('Jenjang Student') + '<div class="kartu"><button class="s k" onclick="kembaliAsal()">‹ Kembali</button>' +
    '<p class="m">Student Perguruan Tinggi yang jenjangnya (D1 sampai S3) masih kosong. Sertifikat menunggu sampai jenjang terisi. Student yang masih Active bisa mengisi sendiri di Profil; Student yang sudah Inactive hanya bisa diisi di sini.</p>' +
    (pesan ? '<p class="hijau" role="status">' + esc(pesan) + '</p>' : '') + '</div><div class="kartu">';
  if (!d.daftar.length) { h += '<p class="m">Semua Student Perguruan Tinggi sudah berjenjang.</p>'; }
  d.daftar.forEach(function (x, i) {
    h += '<div class="baris" style="cursor:default;align-items:flex-start"><div class="grow"><b>' + esc(x.nama) + '</b>' +
      '<div class="m">' + esc((x.institusi || '—') + (x.periode_selesai ? ' · selesai ' + tglPendek(x.periode_selesai) : '')) + '</div>' +
      '<div style="margin-top:6px"><span class="pill ' + (x.status === 'INACTIVE' ? 'p-bad' : 'p-wait') + '" style="position:static">' + esc(x.status === 'INACTIVE' ? 'Inactive' : 'Active') + '</span> <span class="pill p-wait" style="position:static">' + esc('Jenjang belum diisi') + '</span></div>' +
      '<div style="margin-top:8px"><button onclick="jnBuka(' + i + ')">Isi jenjang</button></div></div></div>';
  });
  el('isi').innerHTML = h + '</div>';
}
function jnBuka(i) {
  var x = JN.d.daftar[i]; JN.i = i; JN.ketukan.isi = uuid();
  var opt = '<option value="">Pilih jenjang…</option>' + JN.d.opsi.map(function (o) { return '<option value="' + esc(o[0]) + '">' + esc(o[1]) + '</option>'; }).join('');
  dlg('<h3>Isi jenjang</h3><p class="m">' + esc('Atas nama ' + x.nama + '. Jenjang hanya bisa diisi bila masih kosong; tercatat di audit dan Student diberi tahu.') + '</p>' +
    '<label for="jnJenjang">Jenjang <span>*</span></label><select id="jnJenjang">' + opt + '</select><div class="galat" id="jnGJ" role="alert"></div>' +
    '<label for="jnAlasan">Alasan <span>*</span></label><textarea id="jnAlasan" maxlength="200" rows="3" placeholder="Contoh: Student sudah Inactive, dikonfirmasi lewat WhatsApp"></textarea><div class="galat" id="jnGA" role="alert"></div>' +
    '<div class="galat" id="jnGU" role="alert"></div><button id="jnLanjut" onclick="jnKonfirmasi()">Lanjut</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
function jnKonfirmasi() {
  var x = JN.d.daftar[JN.i], j = el('jnJenjang').value, a = el('jnAlasan').value.trim();
  el('jnGJ').textContent = j ? '' : tt('Pilih jenjang'); el('jnGA').textContent = a.length >= 5 ? '' : tt('Alasan minimal 5 karakter');
  if (!j || a.length < 5) { return; }
  var lbl = (JN.d.opsi.filter(function (o) { return o[0] === j; })[0] || [j, j])[1];
  JN.pilih = {j: j, a: a};
  dlg('<h3>Konfirmasi</h3><p>' + esc('Isi jenjang ' + x.nama + ' dengan ' + lbl + '?') + '</p><p class="m">' + esc('Alasan: ' + a) + '</p>' +
    '<div class="galat" id="jnGU" role="alert"></div><button id="jnSimpan" onclick="jnSimpan()">Ya, isi jenjang</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
async function jnSimpan() {
  var x = JN.d.daftar[JN.i], b = el('jnSimpan'); b.disabled = true; el('jnGU').textContent = '';
  var r = await tulisAman('jenjang_isi_admin', {person_id: x.person_id, jenjang: JN.pilih.j, alasan: JN.pilih.a, kode_ketukan: JN.ketukan.isi});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); tampilJenjang('Jenjang ' + x.nama + ' sudah diisi.'); return; }
  JN.ketukan.isi = uuid(); b.disabled = false; el('jnGU').textContent = pesanHasil(r).teks;
}
Object.assign(KAMUS, {'Jenjang Student': 'Student Level', 'Isi jenjang': 'Set level', 'Jenjang belum diisi': 'Level not set', 'Pilih jenjang': 'Choose a level', 'Alasan minimal 5 karakter': 'Reason must be at least 5 characters', 'Belum diisi': 'Not set', 'Lengkapi jenjang Anda agar Sertifikat dapat diterbitkan.': 'Please set your level so your Certificate can be issued.', 'Jenjang belum diisi. Hubungi Administrator agar Sertifikat dapat diterbitkan.': 'Level not set. Contact the Administrator so your Certificate can be issued.'});
Object.assign(KAMUS, {'Batalkan pendampingan': 'End my mentoring', 'Anda tidak lagi dapat melihat RKH dan kehadiran Student ini. Riwayat tetap tersimpan.': 'You will no longer see this Student\'s daily plan and attendance. History is kept.'});
