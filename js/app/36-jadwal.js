/* TEMPS-Web | js/app/36-jadwal.js | dipecah dari Index.html v860 (baris 18327-18614) | Web 861 | 7 Des 2026 */
/* ---------- T2.2: Jadwal mingguan Danton Harian / Admin Harian (Modul 04) ---------- */
var JAD = {d: null, minggu: '', senin0: '', tim: '', daftar: null, edit: {}, adm: undefined, alasan: '', ket: null, cache: {}, info: '', basi: false, sibuk: false};
function jadAdm() { return MODE === 'ADMINISTRATOR'; }
function jadButuhTim() { return jadAdm() || ((SAYA.roles || []).indexOf('EXECUTIVE') >= 0 && MODE !== 'STAFF'); }
function jadWadah() { return el('jadWadah'); }
function jadData(x) { x = x || {}; if (jadButuhTim() && JAD.tim) { x.tim_id = JAD.tim; } if (JAD.minggu) { x.minggu = JAD.minggu; } return x; }
function jadTambahHari(t, n) { var p = t.split('-'), d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + n)); return d.getUTCFullYear() + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + d.getUTCDate()).slice(-2); }
function jadTgl(t) { return t.substring(8, 10) + '/' + t.substring(5, 7); }
function jadAdaEdit() { return Object.keys(JAD.edit).length > 0 || JAD.adm !== undefined; }
function jadG(t, html) { var g = el('jadG'); if (g) { if (html) { g.innerHTML = html; } else { g.textContent = t || ''; } } }
function jadReset() { JAD.edit = {}; JAD.adm = undefined; JAD.alasan = ''; JAD.ket = null; JAD.info = ''; JAD.basi = false; JAD.mode = 'lihat'; JAD.tulis = null; JAD.sar = -1; }
function jadOrang(id) {   // Index 853: cari data orang (id, nama, foto) di semua minggu bulan yang tampil
  if (!id) { return null; }
  var daftar = [], i, j, d, kd, hr;
  if (typeof JBLN !== 'undefined' && JBLN.data) { Object.keys(JBLN.data).forEach(function (k) { if (JBLN.data[k]) { daftar.push(JBLN.data[k]); } }); }
  for (j = 0; j < daftar.length; j++) {
    d = daftar[j]; kd = d.kandidat || []; hr = d.hari || [];
    for (i = 0; i < kd.length; i++) { if (kd[i].id === id) { return kd[i]; } }
    for (i = 0; i < hr.length; i++) { if (hr[i].danton && hr[i].danton.id === id) { return hr[i].danton; } if (hr[i].admin && hr[i].admin.id === id) { return hr[i].admin; } }
    if (d.admin_awal && d.admin_awal.id === id) { return d.admin_awal; }
  }
  return null;
}
function jadNama(id) { if (!id) { return ''; } var o = jadOrang(id); return o ? o.nama : '—'; }
function jadInit() {   // Index 853: hanya tampilan bulan; Administrator dan Executive tidak menyusun jadwal tim
  var jaga = !!(SEGAR_JALAN && JBLN.bln && jadWadah() && (mbAdaUbah() || Object.keys(JBLN.ubahWs).length));   // Index 857: render ulang oleh Sync tidak membuang minggu yang sedang diedit
  JAD.d = null; JAD.tim = '';
  if (!jaga) { JAD.edit = {}; JBLN.ubahWs = {}; JBLN.adm = {}; JBLN.alasan = ''; JBLN.info = ''; JBLN.ket = null; JBLN.basi = false; JBLN.tulis = null; JBLN.data = {}; }
  var w = jadWadah(); if (!w) { return; }
  if (jadButuhTim()) { w.innerHTML = '<div class="kartu"><p class="m">Jadwal Danton dan Admin Harian disusun oleh Staff dan anggota tim masing-masing.</p></div>'; return; }
  return jadMuatBulan(JBLN.bln || hariIniISO().substring(0, 7), false, jaga);
}
var JBLN = {bln: '', minggu: [], data: {}, galat: '', info: '', tulis: null, sar: -1, fokus: undefined, alasan: '', sibuk: false, ubahWs: {}, adm: {}, ket: null, basi: false};   // Index 853: satu-satunya tampilan jadwal (bulanan); JM tetap untuk jam picker
var NAMA_BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
var NAMA_BLN_PDK = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
var NAMA_HARI_PENDEK = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
var MB_PERISAI = '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>', MB_PAPAN = '<path d="M9 4h6v3H9zM6 5.5h12V21H6z"/>';   // ikon yang sama dengan RKH dan Submission
function hariIniISO() { return new Date(Date.now() + 7 * 3600 * 1000).toISOString().substring(0, 10); }   // tanggal hari ini di WIB
function jadSenin(tgl) { var p = tgl.split('-'), dw = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])).getUTCDay(); return jadTambahHari(tgl, -((dw + 6) % 7)); }
function jkCss() {   // Index 853: gaya kartu minggu dan kalender bulanan
  return '<style>.jsel{position:relative}.jsar{position:absolute;left:0;right:0;top:100%;margin-top:4px;z-index:30;max-height:220px;overflow:auto;background:var(--pm-bg);border:1px solid var(--line);border-radius:12px;box-shadow:var(--shadow)}.jsar:empty{display:none}.jsar-i{padding:8px 10px;font-size:13px;color:var(--t);cursor:pointer}.jsar-i.on,.jsar-i:hover{background:var(--chip)}.jb-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 10px}.jb-sel{min-width:200px;padding:7px 10px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--t);font:inherit}.jb-leg{display:flex;gap:14px;font-size:12px;color:var(--m)}.jb-wk{padding:12px 14px 14px;margin-bottom:12px}.jb-wk.jb-ed{outline:1.5px solid var(--ac);outline-offset:-1px}.jb-wh{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:10px}.jb-wt{font-size:14px;font-weight:700;display:flex;gap:8px;align-items:center;flex-wrap:wrap}.jb-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px}.jb-c{border-radius:14px;padding:8px 9px;background:linear-gradient(155deg,color-mix(in srgb,var(--b) 12%,var(--solid)),color-mix(in srgb,var(--b) 4%,var(--solid)));border:1px solid color-mix(in srgb,var(--b) 18%,transparent);min-height:88px;display:flex;flex-direction:column;gap:6px;min-width:0;transition:box-shadow .18s,border-color .18s}.jb-c:hover{border-color:color-mix(in srgb,var(--b) 38%,transparent)}.jb-c.jb-lewat,.jb-c.jb-luar{opacity:.6}.jb-c.jb-td{background:linear-gradient(155deg,color-mix(in srgb,var(--b) 30%,var(--solid)),color-mix(in srgb,var(--b) 12%,var(--solid)));border-color:var(--b);box-shadow:0 0 0 1px var(--b),0 8px 18px -10px var(--b)}.jb-c.jb-td .jb-d span{color:var(--b)}.jb-c.jb-lb{background:linear-gradient(155deg,color-mix(in srgb,var(--e) 13%,var(--solid)),color-mix(in srgb,var(--e) 5%,var(--solid)));border-color:color-mix(in srgb,var(--e) 24%,transparent)}.jb-c.jb-kosong{background:transparent;border:1px dashed color-mix(in srgb,var(--b) 40%,transparent)}.jb-ed .jb-c:not(.jb-lewat):not(.jb-lb):not(.jb-luar){background:var(--solid);border-color:color-mix(in srgb,var(--b) 34%,transparent)}.jb-ed .jb-c.jb-td{background:linear-gradient(155deg,color-mix(in srgb,var(--b) 18%,var(--solid)),var(--solid))}.jb-c.jb-ubah{box-shadow:inset 3px 0 0 var(--ok);border-color:color-mix(in srgb,var(--ok) 45%,transparent)}.jb-c.jb-galat{box-shadow:0 0 0 1.5px var(--e)}.jb-d{font-size:14px;font-weight:700;display:flex;justify-content:space-between;align-items:baseline;gap:4px}.jb-d small{font-size:10px;font-weight:400;color:var(--m)}.jb-lb .jb-d{color:var(--e)}.jb-r{display:flex;align-items:center;gap:5px;min-width:0}.jb-ik{width:13px;height:13px;flex:none}.jb-dn{font-size:12.5px;font-weight:600}.jb-dn .jb-ik{color:var(--ac)}.jb-ad{font-size:11.5px;color:var(--m)}.jb-ad .jb-ik{color:var(--purfg)}.jb-wk{background:linear-gradient(180deg,color-mix(in srgb,var(--b) 5%,var(--card)),var(--card))}.jb-r .avt{width:18px;height:18px;font-size:9px;flex:none}.jb-r .n{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.jb-r .jsel{flex:1;min-width:0}.jb-ft{margin-top:12px;display:grid;gap:8px}.jb-fb{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}.jb-bt{display:flex;gap:8px}.jb-ka{display:flex;align-items:center;gap:8px;flex:none}.jb-ka button:not(.jb-ib){padding:7px 14px;min-height:34px}#mbG:empty{margin:0}#mbG:not(:empty){margin:8px 0 0}.jb-wh{flex-wrap:wrap}.jb-ib{width:34px;height:34px;padding:0;display:flex;align-items:center;justify-content:center;border-radius:50%}@media (max-width:700px){.jb-grid{grid-template-columns:1fr}.jb-c{min-height:0}}</style>';
}
function jadBulanPilih(v) {   // pilih bulan dari daftar (seperti filter bulan di RKH dan Submission)
  if (mbAdaUbah() && !confirm('Perubahan yang belum disimpan akan hilang. Lanjutkan?')) { jadGambarBulan(false); return; }
  mbReset(); jadMuatBulan(v);
}
function mbReset() { JAD.edit = {}; JBLN.ubahWs = {}; JBLN.adm = {}; JBLN.alasan = ''; JBLN.info = ''; JBLN.tulis = null; JBLN.sar = -1; JBLN.ket = null; JBLN.basi = false; }
function jadMingguBulan(bln) {   // daftar Senin tiap minggu yang menyentuh bulan itu
  var p = bln.split('-'), jumlah = new Date(Date.UTC(+p[0], +p[1], 0)).getUTCDate(), akhir = bln + '-' + ('0' + jumlah).slice(-2), ws = [];
  for (var s0 = jadSenin(bln + '-01'); s0 <= akhir; s0 = jadTambahHari(s0, 7)) { ws.push(s0); }
  return ws;
}
function jadDariCache(m) { return caAda('jadwal_lihat', {minggu: m}) ? CA[caKunci('jadwal_lihat', {minggu: m})].r.data : null; }   // Index 857: cache global (CA_MENU), bukan JAD.cache
function jadSkMinggu() {   // kerangka seukuran kartu minggu: judul + tombol bulat di kanan + 7 sel hari
  var sel = ''; for (var i = 0; i < 7; i++) { sel += skB('100%', 88, ';border-radius:14px'); }
  return skKartu('<div class="jb-wh"><div style="flex:1">' + skB('26%', 16) + skB('40%', 11, ';margin-top:8px') + '</div>' + skB('34px', 34, ';border-radius:50%;flex:none') + '</div><div class="jb-grid">' + sel + '</div>', 'jb-wk');
}
function jadMuatBulan(bln, paksa, jaga) {   // tampil seketika dari cache bila ada; lalu dibaca segar di latar (hanya digambar ulang bila berbeda)
  var w = jadWadah(); if (!w) { return; }
  var lama = jaga ? JBLN.data : {}, ws = jadMingguBulan(bln), semua = !paksa;
  JBLN.bln = bln; JBLN.galat = ''; JBLN.data = {}; JBLN.minggu = ws;
  ws.forEach(function (m) {
    var c = (jaga && JBLN.ubahWs[m] && lama[m]) ? lama[m] : (paksa ? null : jadDariCache(m));   // minggu yang sedang diedit tetap memakai data yang dipakai saat mulai mengedit
    if (c) { JBLN.data[m] = c; } else { semua = false; }
  });
  jadGambarBulan(!semua);
  return mbAmbil(bln, semua, paksa);
}
function mbAmbil(bln, segar, paksa) {
  return Promise.all(JBLN.minggu.map(function (m) {
    var d = {minggu: m}, e = CA[caKunci('jadwal_lihat', d)], tua = !!paksa || !e || e.wajib || (Date.now() - (e.t || 0) > 30000);   // jendela segar 30 dtk; selain itu dilayani cache
    return ambil('jadwal_lihat', d, tua ? {langsung: true, senyap: true} : {senyap: true}).then(function (r) { return {m: m, r: r}; });
  })).then(function (hasil) {
    if (JBLN.bln !== bln || !jadWadah()) { return; }
    var beda = false, galat = '';
    hasil.forEach(function (o) {
      if (o.r.kode_hasil !== 'OK') { if (!JBLN.data[o.m]) { galat = (o.r.data && o.r.data.alasan) || o.r.kode_hasil; } return; }
      var lama = JBLN.data[o.m], baru = o.r.data;
      if (lama && JBLN.ubahWs[o.m] && lama.versi !== baru.versi) { JBLN.basi = true; beda = true; return; }   // jangan menimpa pekerjaan yang belum disimpan
      if (!lama || JSON.stringify(lama) !== JSON.stringify(baru)) { JBLN.data[o.m] = baru; beda = true; }
    });
    if (galat !== JBLN.galat) { JBLN.galat = galat; beda = true; }
    if (beda || !segar) { jadGambarBulan(false); }
  });
}
function mbMuatUlang() { var b = JBLN.bln; mbReset(); jadMuatBulan(b, true); }
function mbAdaUbah() { return Object.keys(JAD.edit).length > 0 || Object.keys(JBLN.adm).some(function (k) { return JBLN.adm[k] !== undefined; }); }
function mbHari(tg) {   // cari hari di minggu mana pun dalam bulan ini
  for (var a = 0; a < JBLN.minggu.length; a++) {
    var d = JBLN.data[JBLN.minggu[a]];
    if (!d || !d.hari) { continue; }
    for (var i = 0; i < d.hari.length; i++) { if (d.hari[i].tanggal === tg) { return {ws: JBLN.minggu[a], d: d, i: i, x: d.hari[i]}; } }
  }
  return null;
}
function mbNilai(tg) { var h = mbHari(tg); if (!h) { return ''; } return JAD.edit[tg] !== undefined ? JAD.edit[tg] : (h.x.danton ? h.x.danton.id : ''); }
function mbAwalAdmin(ws) { var d = JBLN.data[ws]; if (JBLN.adm[ws] !== undefined) { return JBLN.adm[ws]; } return d && d.admin_awal ? d.admin_awal.id : ''; }
function mbAdmin(tg) {   // Admin Harian: hari pertama minggu dari admin_awal, selainnya Danton hari kerja sebelumnya
  var h = mbHari(tg); if (!h) { return ''; }
  if (h.i === 0) { return mbAwalAdmin(h.ws); }
  return mbNilai(h.d.hari[h.i - 1].tanggal);
}
function mbBisaMinggu(ws) { var d = JBLN.data[ws]; return !!(d && d.bisa_susun && d.status !== 'BELUM_FINAL' && (d.hari || []).some(function (x) { return !x.lewat; })); }
function mbBisaUbah(tg) { var h = mbHari(tg); return !!(h && JBLN.ubahWs[h.ws] && h.d.bisa_susun && !h.x.lewat); }   // hari yang sudah lewat terkunci
function mbBerikut(tg) {   // hari berikutnya di minggu yang sama yang dapat diubah
  var h = mbHari(tg); if (!h) { return undefined; }
  for (var i = h.i + 1; i < h.d.hari.length; i++) { if (mbBisaUbah(h.d.hari[i].tanggal)) { return h.d.hari[i].tanggal; } }
  return undefined;
}
function mbSaran(tg) {
  var h = mbHari(tg); if (!h) { return []; }
  var cand = h.x.pilihan.slice(), dn = mbNilai(tg), t = (JBLN.tulis || '').toLowerCase();
  if (dn && cand.indexOf(dn) < 0) { cand.push(dn); }
  return cand.filter(function (id) { return !t || jadNama(id).toLowerCase().indexOf(t) >= 0; });
}
function mbSaranIsi(tg) {
  var list = mbSaran(tg), s = el('mbS' + tg); if (JBLN.sar >= list.length) { JBLN.sar = list.length - 1; }
  if (!s) { return; }
  s.innerHTML = list.length ? list.map(function (id, k) { return '<div class="jsar-i' + (k === JBLN.sar ? ' on' : '') + '" role="option" onmousedown="event.preventDefault();mbPilihSaran(\'' + tg + '\',\'' + esc(id) + '\')">' + esc(jadNama(id)) + '</div>'; }).join('') : '<div class="jsar-i m">Tidak ada nama yang cocok</div>';
}
function mbKetik(tg, teks) { JBLN.tulis = teks; JBLN.sar = 0; mbSaranIsi(tg); }
function mbFokus(tg) { JBLN.tulis = ''; JBLN.sar = -1; mbSaranIsi(tg); }
function mbLepas(tg) {   // ketikan yang tidak dipilih dibatalkan
  JBLN.tulis = null; JBLN.sar = -1;
  var s = el('mbS' + tg), inp = el('mbD' + tg), nid = mbNilai(tg);
  if (s) { s.innerHTML = ''; }
  if (inp) { inp.value = nid ? jadNama(nid) : ''; }
}
function mbPilih(tg, id) { var h = mbHari(tg), asal = h && h.x.danton ? h.x.danton.id : ''; if (id === asal) { delete JAD.edit[tg]; } else { JAD.edit[tg] = id; } }
function mbPilihSaran(tg, id) { var nx = mbBerikut(tg); JBLN.tulis = null; JBLN.sar = -1; mbPilih(tg, id); JBLN.fokus = nx; jadGambarBulan(false); }
function mbTombol(e, tg) {   // panah pilih saran, Enter pilih lalu pindah ke hari berikutnya, Esc batal
  var list = mbSaran(tg);
  if (e.key === 'ArrowDown') { e.preventDefault(); JBLN.sar = Math.min(list.length - 1, JBLN.sar + 1); mbSaranIsi(tg); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); JBLN.sar = Math.max(0, JBLN.sar - 1); mbSaranIsi(tg); }
  else if (e.key === 'Enter') {
    e.preventDefault();
    var pilih = (JBLN.sar >= 0 && list[JBLN.sar] !== undefined) ? list[JBLN.sar] : (list.length === 1 ? list[0] : undefined);
    if (pilih !== undefined) { mbPilihSaran(tg, pilih); } else { JBLN.tulis = null; JBLN.fokus = mbBerikut(tg); jadGambarBulan(false); }
  }
  else if (e.key === 'Escape') { e.preventDefault(); JBLN.tulis = null; JBLN.fokus = tg; jadGambarBulan(false); }
}
function mbPilihAdmin(ws, v) { var a = JBLN.data[ws] && JBLN.data[ws].admin_awal ? JBLN.data[ws].admin_awal.id : ''; JBLN.adm[ws] = (v === a) ? undefined : v; jadGambarBulan(false); }
function mbUbah(ws) {   // ikon pensil: minggu itu menjadi dapat diedit langsung di kalender
  if (mbAdaUbah() && !JBLN.ubahWs[ws] && !confirm('Perubahan di minggu lain yang belum disimpan akan hilang. Lanjutkan?')) { return; }
  if (!JBLN.ubahWs[ws]) { JAD.edit = {}; JBLN.adm = {}; JBLN.alasan = ''; JBLN.ket = null; }
  JBLN.ubahWs = {}; JBLN.ubahWs[ws] = true; JBLN.info = ''; JBLN.basi = false; jadGambarBulan(false);
}
function mbBatal() { JAD.edit = {}; JBLN.adm = {}; JBLN.ubahWs = {}; JBLN.alasan = ''; JBLN.info = ''; JBLN.tulis = null; JBLN.ket = null; JBLN.basi = false; jadGambarBulan(false); }
function mbG(t) { var g = el('mbG'); if (g) { g.textContent = t || ''; } }
async function mbIsi(ws) {   // Isi otomatis bergantian untuk hari yang masih kosong (draft saja)
  var d = JBLN.data[ws]; if (!d) { return; }
  var isi = {}; d.hari.forEach(function (x) { isi[x.tanggal] = mbNilai(x.tanggal); });
  var data = {minggu: ws, isi: isi}, aw = JBLN.adm[ws];
  if (aw !== undefined) { data.admin_awal_id = aw; } else if (d.admin_awal && d.admin_awal.perlu_manual) { data.admin_awal_id = d.admin_awal.id; }
  mbG('');
  var r = await ambil('jadwal_isi_otomatis', data);
  if (r.kode_hasil !== 'OK') { mbG((r.data && r.data.alasan) || r.kode_hasil); return; }
  var u = r.data.usulan || {}, banyak = 0;
  d.hari.forEach(function (x) {
    if (!x.lewat && u[x.tanggal]) { var asal = x.danton ? x.danton.id : ''; if (u[x.tanggal] !== asal) { JAD.edit[x.tanggal] = u[x.tanggal]; banyak++; } }
  });
  JBLN.info = banyak ? (banyak + ' hari diisi otomatis. Periksa, ubah bila perlu, lalu Simpan.') : 'Tidak ada hari kosong yang dapat diisi.';
  jadGambarBulan(false);
  if (r.data.gagal && r.data.gagal.length) { mbG('Tidak ada kandidat yang memenuhi aturan untuk: ' + r.data.gagal.join(', ') + '. Isi manual.'); }
}
async function mbSimpan(ws) {   // simpan satu minggu dengan versinya sendiri
  var d = JBLN.data[ws]; if (!d || JBLN.sibuk) { return; }
  var final = d.status === 'FINAL', al = el('mbAlasan') ? el('mbAlasan').value.trim() : JBLN.alasan, perubahan = {};
  (d.hari || []).forEach(function (x) { if (JAD.edit[x.tanggal] !== undefined) { perubahan[x.tanggal] = JAD.edit[x.tanggal]; } });
  if (final && !al) { mbG('Alasan wajib diisi untuk perubahan jadwal Final.'); return; }
  JBLN.sibuk = true; JBLN.alasan = al; mbG('');
  var b = el('mbSimpan'); if (b) { b.disabled = true; }
  var data = {minggu: ws, versi: d.versi, perubahan: perubahan, alasan: al, kode_ketukan: JBLN.ket || (JBLN.ket = uuid())};
  if (JBLN.adm[ws] !== undefined) { data.admin_awal_id = JBLN.adm[ws]; }
  JBLN.tulis = null; jadGambarBulan(false);   // Index 860: tombol langsung "Menyimpan…" dan terkunci selama server bekerja
  var r = await tulisAman('jadwal_simpan', data);
  if (r.data && r.data.ms && window.console) { console.log('jadwal_simpan ms', r.data.ms); }
  if (r.kode_hasil !== 'OK' && r.kode_hasil !== 'SUDAH_TERCATAT' && (r.kode_hasil === 'BERUBAH' || r.kode_hasil === 'SIBUK' || r.kode_hasil === 'GALAT_JARINGAN')) {
    // Index 860: jawaban tidak jelas (server lambat, terputus, atau simpan pertama sudah berhasil): cek langsung ke server apakah perubahan sudah tersimpan
    var cek = await ambil('jadwal_lihat', {minggu: ws}, {langsung: true, senyap: true});
    if (cek && cek.kode_hasil === 'OK' && cek.data && cek.data.status !== 'BELUM_FINAL') {
      var kini = {}; (cek.data.hari || []).forEach(function (x) { kini[x.tanggal] = x.danton ? x.danton.id : ''; });
      var cocok = Object.keys(perubahan).length > 0 && Object.keys(perubahan).every(function (tg) { return kini[tg] === perubahan[tg]; });
      if (cocok) { r = {kode_hasil: 'OK', data: {jadwal: cek.data}}; }
    }
  }
  JBLN.sibuk = false;
  if (!jadWadah()) { return; }
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') {
    var tadiDraft = d.status !== 'FINAL', j = r.data && r.data.jadwal;
    if (j) { JBLN.data[ws] = j; }
    Object.keys(perubahan).forEach(function (tg) { delete JAD.edit[tg]; });
    JBLN.adm = {}; JBLN.ubahWs = {}; JBLN.alasan = ''; JBLN.ket = null;
    JBLN.info = (tadiDraft && j && j.status === 'FINAL') ? 'Tersimpan. Jadwal lengkap dan valid, sehingga langsung menjadi Final.' : 'Tersimpan.';
    jadGambarBulan(false);
    mbAmbil(JBLN.bln, true);   // minggu berikutnya dapat berubah (Admin Harian hari pertama)
    return;
  }
  if (r.kode_hasil === 'BERUBAH') { JBLN.basi = true; jadGambarBulan(false); return; }
  jadGambarBulan(false); mbG((r.data && r.data.alasan) || pesanHasil(r).teks);
}
function mbIk(p) { return '<svg class="jb-ik" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>'; }
function mbAvt(id) { var o = jadOrang(id); return o ? fotoAvt(awalNama(o.nama), {id: o.id, ada_foto: o.ada_foto !== false, jk: o.jk}) : ''; }   // Index 854: server jadwal belum membawa info foto; foto kecil diminta lewat fotoMuat (yang tanpa foto tetap inisial)
function mbOrangBaris(id, kelas, ikon, kosong) { return '<div class="jb-r ' + kelas + '">' + mbIk(ikon) + (id ? mbAvt(id) + '<span class="n">' + esc(jadNama(id)) + '</span>' : '<span class="n">' + esc(kosong) + '</span>') + '</div>'; }
function mbRentang(ws) {
  var a = ws, b = jadTambahHari(ws, 6), ta = +a.substring(8, 10), tb = +b.substring(8, 10), ma = NAMA_BLN_PDK[+a.substring(5, 7) - 1], mb = NAMA_BLN_PDK[+b.substring(5, 7) - 1];
  return ta + (ma === mb ? '' : ' ' + ma) + ' – ' + tb + ' ' + mb;
}
function mbKartuMinggu(ws) {
  var d = JBLN.data[ws], ubah = !!JBLN.ubahWs[ws], jdl = mbRentang(ws);
  if (!d) { return '<div class="kartu jb-wk"><div class="jb-wh"><div class="jb-wt">' + esc(jdl) + '</div></div><p class="m">Minggu ini tidak dapat dimuat.</p></div>'; }
  var hari = d.hari || [], idx = {}, libur = {}, hariIni = hariIniISO(), masalah = 0, jml = 0, k, tg;
  hari.forEach(function (x, i) { idx[x.tanggal] = i; if (JAD.edit[x.tanggal] !== undefined) { jml++; } });
  (d.libur || []).forEach(function (x) { libur[x.tanggal] = x.nama; });
  if (JBLN.adm[ws] !== undefined) { jml++; }
  var final = d.status === 'FINAL', bisa = mbBisaMinggu(ws), semuaLewat = hari.length > 0 && hari.every(function (x) { return x.lewat; });
  var st = {DRAFT: ['p-wait', 'Draft'], FINAL: ['p-ok', 'Final'], KOSONG: ['p-off', 'Belum disusun'], BELUM_FINAL: ['p-off', 'Belum final']}[d.status] || ['p-off', d.status];
  var sel = '';
  if (d.status === 'BELUM_FINAL') {
    sel = '<p class="m">Jadwal minggu ini belum final. Draft hanya terlihat oleh Staff dan Employee tim; jadwal Final akan tampil di sini.</p>';
  } else {
    sel = '<div class="jb-grid">';
    for (k = 0; k < 7; k++) {
      tg = jadTambahHari(ws, k);
      var lbl = NAMA_HARI_PENDEK[k] + ' ' + (+tg.substring(8, 10)), luar = tg.substring(0, 7) !== JBLN.bln, kl = 'jb-c' + (luar ? ' jb-luar' : '') + (tg === hariIni ? ' jb-td' : '');
      var kecil = tg === hariIni ? '<small>hari ini</small>' : (luar ? '<small>' + NAMA_BLN_PDK[+tg.substring(5, 7) - 1] + '</small>' : '');
      if (idx[tg] === undefined) {
        sel += '<div class="' + kl + ' jb-lb"><div class="jb-d"><span>' + esc(lbl) + '</span>' + kecil + '</div><div class="jb-r jb-ad">' + esc(libur[tg] ? klNama(libur[tg], tg) : (k === 6 ? (BAHASA === 'en' ? 'Sunday' : 'Minggu') : (BAHASA === 'en' ? 'Day off' : 'Libur'))) + '</div></div>';
        continue;
      }
      var i = idx[tg], x = hari[i], dn = mbNilai(tg), ad = mbAdmin(tg), sama = !!(dn && ad && dn === ad), edit = ubah && mbBisaUbah(tg);
      if (sama) { masalah++; }
      sel += '<div class="' + kl + (x.lewat ? ' jb-lewat' : '') + (!dn && !edit ? ' jb-kosong' : '') + (JAD.edit[tg] !== undefined ? ' jb-ubah' : '') + (sama ? ' jb-galat' : '') + '"><div class="jb-d"><span>' + esc(lbl) + '</span>' + kecil + '</div>';
      if (edit) {
        sel += '<div class="jb-r jb-dn">' + mbIk(MB_PERISAI) + '<div class="jsel"><input id="mbD' + tg + '" class="jk-in" type="text" value="' + esc(dn ? jadNama(dn) : '') + '" placeholder="Ketik nama" autocomplete="off" role="combobox" aria-expanded="false" aria-label="Danton Harian ' + esc(jadTgl(tg)) + '" oninput="mbKetik(\'' + tg + '\',this.value)" onfocus="mbFokus(\'' + tg + '\')" onblur="mbLepas(\'' + tg + '\')" onkeydown="mbTombol(event,\'' + tg + '\')" style="font-size:12px;padding:4px 6px"><div class="jsar" id="mbS' + tg + '" role="listbox"></div></div></div>';
      } else {
        sel += mbOrangBaris(dn, 'jb-dn', MB_PERISAI, 'Belum diisi');
      }
      if (i === 0 && ubah && d.admin_awal && d.admin_awal.perlu_manual) {
        sel += '<div class="jb-r jb-ad">' + mbIk(MB_PAPAN) + '<select id="mbAw" class="jk-in" aria-label="Admin Harian hari pertama" onchange="mbPilihAdmin(\'' + ws + '\',this.value)" style="font-size:11px;padding:3px 4px">' +
          '<option value="">— belum diisi —</option>' + d.kandidat.map(function (c) { return '<option value="' + esc(c.id) + '"' + (c.id === ad ? ' selected' : '') + '>' + esc(c.nama) + '</option>'; }).join('') + '</select></div>';
      } else {
        sel += mbOrangBaris(ad, 'jb-ad', MB_PAPAN, '—');
      }
      if (sama) { sel += '<div class="galat" role="alert" style="font-size:10.5px">Sama dengan Admin Harian</div>'; }
      (x.masalah || []).filter(function (m) { return !sama && m.indexOf('tidak memenuhi syarat') >= 0; }).forEach(function (m) { sel += '<div class="galat" role="alert" style="font-size:10.5px">' + esc(m) + '</div>'; });
      sel += '</div>';
    }
    sel += '</div>';
  }
  var diubah = d.diubah_oleh ? '<div class="m" style="font-size:11.5px;margin-top:2px">' + esc('Terakhir diubah oleh ' + d.diubah_oleh.nama + (d.diubah_oleh.waktu ? ' · ' + jadTgl(d.diubah_oleh.waktu.substring(0, 10)) + ' ' + d.diubah_oleh.waktu.substring(11, 16) : '')) + '</div>' : '';
  var kanan = '';
  if (ubah) {   // Index 854: Isi otomatis (ikon), Batal, Simpan sebaris dengan judul minggu
    kanan = (final ? '' : '<button class="s jb-ib" aria-label="Isi otomatis bergantian" title="Isi otomatis bergantian" onclick="mbIsi(\'' + ws + '\')"><svg viewBox="0 0 24 24" aria-hidden="true" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/></svg></button>') +
      '<button class="s" onclick="mbBatal()">Batal</button><button id="mbSimpan" title="' + (jml ? jml + ' perubahan belum disimpan' : 'Belum ada perubahan') + '" onclick="mbSimpan(\'' + ws + '\')"' + (jml && !masalah && !JBLN.sibuk ? '' : ' disabled') + '>' + (JBLN.sibuk ? 'Menyimpan…' : (jml ? 'Simpan (' + jml + ')' : 'Simpan')) + '</button>';
  }
  else if (bisa) { kanan = '<button class="s jb-ib" aria-label="Ubah minggu ' + esc(jdl) + '" title="Ubah minggu ini" onclick="mbUbah(\'' + ws + '\')"><svg viewBox="0 0 24 24" aria-hidden="true" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/></svg></button>'; }
  else if (semuaLewat) { kanan = '<span class="m" style="font-size:11.5px;display:flex;align-items:center;gap:4px"><svg viewBox="0 0 24 24" aria-hidden="true" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + IK.lock + '</svg>Sudah lewat</span>'; }
  var h = '<div class="kartu jb-wk' + (ubah ? ' jb-ed' : '') + '"><div class="jb-wh"><div><div class="jb-wt">' + esc(jdl) + '<span class="pill ' + st[0] + '" style="position:static">' + esc(st[1]) + '</span>' + (ubah ? '<span class="pill p-wait" style="position:static">Sedang diedit</span>' : '') + '</div>' + diubah + '</div><div class="jb-ka">' + kanan + '</div></div>' + sel;
  if (ubah) {
    h += (final ? '<div class="jb-ft"><label for="mbAlasan">Alasan perubahan <span>*</span> <span class="m">· wajib karena minggu Final</span></label><input id="mbAlasan" maxlength="200" value="' + esc(JBLN.alasan) + '" oninput="JBLN.alasan=this.value" style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--t);font:inherit"></div>' : '') + '<div class="galat" id="mbG" role="alert"></div>';
  }
  return h + '</div>';
}
function jadGambarBulan(memuat) {
  var w = jadWadah(); if (!w) { return; }
  var p = JBLN.bln.split('-'), h = jkCss(), y = +p[0], mo = +p[1] - 1, opsi = '';
  for (var n = -3; n <= 4; n++) {   // pilihan bulan: 3 bulan ke belakang sampai 4 bulan ke depan
    var t = new Date(Date.UTC(y, mo + n, 1)), v = t.getUTCFullYear() + '-' + ('0' + (t.getUTCMonth() + 1)).slice(-2);
    opsi += '<option value="' + v + '"' + (v === JBLN.bln ? ' selected' : '') + '>' + esc(NAMA_BLN[t.getUTCMonth()] + ' ' + t.getUTCFullYear()) + '</option>';
  }
  h += '<div class="jb-top tab-lengket"><select class="jb-sel" aria-label="Pilih bulan" onchange="jadBulanPilih(this.value)">' + opsi + '</select><span class="grow"></span><span class="jb-leg"><span class="jb-r jb-dn">' + mbIk(MB_PERISAI) + 'Danton</span><span class="jb-r jb-ad">' + mbIk(MB_PAPAN) + 'Admin Harian</span></span></div>';
  if (JBLN.info) { h += '<div class="pita" role="status">' + esc(JBLN.info) + '</div>'; }
  if (JBLN.basi) { h += '<div class="pita" role="alert">Jadwal ini baru saja diubah orang lain. <button class="s" onclick="mbMuatUlang()">Muat ulang</button> (perubahan Anda yang belum disimpan akan hilang)</div>'; }
  if (memuat) {   // kerangka seukuran kartu minggu
    JBLN.minggu.forEach(function () { h += jadSkMinggu(); });
    w.innerHTML = h; return;
  }
  if (JBLN.galat) { h += '<div class="pita" role="alert">Sebagian minggu tidak dapat dimuat (' + esc(JBLN.galat) + ').</div>'; }
  JBLN.minggu.forEach(function (ws) { h += mbKartuMinggu(ws); });
  w.innerHTML = h; if (typeof fotoMuat === 'function') { fotoMuat(); }
  if (JBLN.fokus) { var fk = el('mbD' + JBLN.fokus); JBLN.fokus = undefined; if (fk) { fk.focus(); } }
}
async function tampilJadwalAdmin() {   // Administrator: pilih tim lalu lihat / koreksi jadwal (Lainnya)
  el('isi').innerHTML = kepala('Jadwal mingguan tim') + '<div class="kartu"><button class="s k" onclick="kembaliAsal()">‹ Kembali</button><p class="m">Jadwal Danton dan Admin Harian disusun oleh Staff dan anggota tim masing-masing.</p></div><div id="jadPilih"></div><div id="jadWadah"></div>';
  jadInit();
}
