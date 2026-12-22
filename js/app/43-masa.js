/* TEMPS-Web | js/app/43-masa.js | Web 1091 | 21 Des 2026 | CH-226: Perubahan Masa Magang/Riset. Student mengajukan/menarik dari kartu Periode Magang (Profil); Staff pengampu memutuskan atau mencatat atas nama di Approval > Perubahan periode. Server: A_204 1.2 (aksi masa_*). */
var MS = {s: null, t: null, nTim: 0};
Object.assign(KAMUS, {'Tanggal lain': 'Other date', 'Perubahan periode': 'Period changes', 'Ajukan perubahan': 'Request a change', 'Usulan menunggu keputusan Staff pengampu': 'Request waiting for your supervisor Staff', 'Tarik usulan': 'Withdraw request', 'Perpanjang': 'Extend', 'Percepat': 'Shorten', 'Koreksi': 'Correct', 'Tanggal mulai': 'Start date', 'Tanggal selesai': 'End date', 'Alasan': 'Reason', 'Kirim usulan': 'Send request', 'Setujui': 'Approve', 'Setujui dengan tanggal lain': 'Approve with another date', 'Tolak': 'Reject', 'Catat atas nama Student': 'Record on behalf of Student', 'Riwayat perubahan periode': 'Period change history', 'Periode Magang': 'Internship period', 'Catatan untuk Student': 'Note for the Student', 'Alasan menolak': 'Reason for rejection'});
function msJenisNama(j) { return tt({PERPANJANG: 'Perpanjang', PERCEPAT: 'Percepat', KOREKSI: 'Koreksi'}[j] || j); }
function msTgl(t) { return t ? tglPendek(t) : '-'; }
function msPeriodeTeks(o) { return msTgl(o.mulai) + ' s.d. ' + msTgl(o.selesai); }
function msStatusPil(x) {
  var m = {PENDING: ['p-wait', 'Menunggu'], DISETUJUI: ['p-ok', 'Disetujui'], DITOLAK: ['p-bad', 'Ditolak'], DITARIK: ['p-off', 'Ditarik']}[x.status] || ['p-off', x.status];
  return '<span class="pill ' + m[0] + '" style="position:static;flex:none">' + esc(tt(m[1])) + '</span>';
}
function msBarisRiwayat(x, tampilNama) {
  return '<div class="baris" style="cursor:default;align-items:flex-start;gap:10px"><div class="grow"><b>' + (tampilNama && x.nama ? esc(x.nama) + ' · ' : '') + esc(msJenisNama(x.jenis)) + '</b>' +
    '<div class="m">' + esc(msPeriodeTeks(x.lama) + ' → ' + msPeriodeTeks(x.baru)) + '</div>' +
    (x.alasan ? '<div class="m">' + esc(tt('Alasan') + ': ' + x.alasan) + '</div>' : '') + (x.catatan ? '<div class="m">' + esc(x.catatan) + '</div>' : '') +
    (x.keputusan === 'CATAT' ? '<div class="m">' + esc(tt('Dicatat Staff pengampu atas nama Student')) + '</div>' : '') + '</div>' + msStatusPil(x) + '</div>';
}

/* ---------- Student: kartu di Profil ---------- */
function msKartuIsi(d, p) {
  var h = '<h3 class="lk1">' + esc(tt('Periode Magang')) + '</h3><p>' + esc((p.periode.mulai || '—') + ' s.d. ' + (p.periode.selesai || '—')) + '</p>';
  if (!d) { return h; }
  if (d.pending) {
    var x = d.pending;
    h += '<div class="pita">' + esc(tt('Usulan menunggu keputusan Staff pengampu')) + '</div>' + msBarisRiwayat(x, false) + '<div class="galat" id="msGalat" role="alert"></div><button class="s dg" id="msTarik" onclick="msTarik(\'' + esc(x.id) + '\')">' + esc(tt('Tarik usulan')) + '</button>';
  } else if (d.aktif) {
    h += '<p class="m">' + esc(tt(d.ada_pengampu ? 'Perubahan periode perlu persetujuan Staff pengampu Anda.' : 'Anda belum punya Staff pengampu aktif. Hubungi Administrator.')) + '</p>' + (d.ada_pengampu ? '<button onclick="msBukaAjukan()">' + esc(tt('Ajukan perubahan')) + '</button>' : '');
  }
  if (d.riwayat && d.riwayat.length) { h += '<h4>' + esc(tt('Riwayat perubahan periode')) + '</h4>' + d.riwayat.slice(0, 5).map(function (x) { return msBarisRiwayat(x, false); }).join(''); }
  return h;
}
async function msMuatKartu() {
  var w = el('msKartu'); if (!w || !PF || !PF.p || !PF.p.periode) { return; }
  var r = await ambil('masa_lihat', {}); if (!el('msKartu')) { return; }
  if (r.kode_hasil !== 'OK' || !r.data || !r.data.student) { return; }
  MS.s = r.data; var h = msKartuIsi(r.data, PF.p);
  if (w.getAttribute('data-h') !== h) { w.setAttribute('data-h', h); w.innerHTML = h; }
}
function msSlotProfil(p) { return '<div class="kartu" id="msKartu">' + msKartuIsi(MS.s, p) + '</div>'; }
function msTglSet(id, iso) {   // isi kolom tanggal TEMPS (tglF): nilai ISO di kolom tersembunyi, tampilan dd/mm/yyyy di kolom terlihat
  var h = el(id), w = h && h.previousElementSibling, t = w && w.querySelector('.tgl-i'); if (!h) { return; }
  h.value = iso || ''; if (t) { t.value = /^\d{4}-\d{2}-\d{2}$/.test(iso || '') ? iso.slice(8) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4) : ''; }
}
function msBukaAjukan() {
  var s = MS.s; if (!s) { return; }
  var per = s.periode;
  dlg('<h3>' + esc(tt('Ajukan perubahan')) + '</h3><p class="m">' + esc(tt('Periode sekarang') + ': ' + msPeriodeTeks(per)) + '</p>' +
    '<label for="msJenis">' + esc(tt('Jenis perubahan')) + '</label><select id="msJenis" onchange="msJenisUbah()"><option value="PERPANJANG">' + esc(tt('Perpanjang')) + '</option><option value="PERCEPAT">' + esc(tt('Percepat')) + '</option><option value="KOREKSI">' + esc(tt('Koreksi')) + '</option></select>' +
    '<div id="msMulaiW" hidden><label for="msMulai">' + esc(tt('Tanggal mulai')) + ' <span>*</span></label>' + tglF('msMulai', per.mulai) + '</div>' +
    '<label for="msSelesai">' + esc(tt('Tanggal selesai')) + ' <span>*</span></label>' + tglF('msSelesai', per.selesai) +
    '<label for="msAlasan">' + esc(tt('Alasan')) + ' <span>*</span></label><textarea id="msAlasan" rows="3" maxlength="300" placeholder="' + esc(tt('Jelaskan alasan perubahan (minimal 10 huruf)')) + '"></textarea>' +
    '<p class="m" id="msPetunjuk"></p><div class="galat" id="msG" role="alert"></div>' +
    '<button id="msKirim" onclick="msKirim()">' + esc(tt('Kirim usulan')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
  msJenisUbah();
}
function msJenisUbah() {
  var j = el('msJenis').value, w = el('msMulaiW'), pt = el('msPetunjuk'); if (!w) { return; }
  w.hidden = j !== 'KOREKSI';
  pt.textContent = tt({PERPANJANG: 'Perpanjang: tanggal selesai baru harus setelah tanggal selesai sekarang. Dapat diajukan sampai H-1 tanggal selesai.', PERCEPAT: 'Percepat: tanggal selesai baru harus sebelum tanggal selesai sekarang, paling cepat besok.', KOREKSI: 'Koreksi: ubah tanggal mulai dan/atau selesai. Tanggal selesai tidak boleh sudah lewat.'}[j]);
}
async function msKirim() {
  var g = el('msG'), b = el('msKirim'); g.textContent = '';
  var j = el('msJenis').value, d = {jenis: j, selesai: el('msSelesai').value, alasan: el('msAlasan').value};
  if (j === 'KOREKSI') { d.mulai = el('msMulai').value; }
  if (String(d.alasan).trim().length < 10) { g.textContent = tt('Alasan wajib diisi (minimal 10 huruf)'); return; }
  b.disabled = true;
  var r = await tulisAman('masa_ajukan', d);
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); caKosongkanKerja_(); MS.s = null; if (PF && PF.p) { gambarProfil(); } return; }
  b.disabled = false; g.textContent = pesanHasil(r).teks;
}
async function msTarik(id) {
  var b = el('msTarik'), g = el('msGalat'); if (b) { b.disabled = true; }
  var r = await tulisAman('masa_tarik', {id: id});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { caKosongkanKerja_(); MS.s = null; if (PF && PF.p) { gambarProfil(); } return; }
  if (b) { b.disabled = false; } if (g) { g.textContent = pesanHasil(r).teks; }
}
function caKosongkanKerja_() { CA = {}; }   // cache memori dikosongkan setelah menulis (aturan 4)

/* ---------- Staff: tab Approval > Perubahan periode ---------- */
function msTimHtml(d) {
  var m = d.menunggu || [];
  var h = '<div class="kartu"><h3 style="margin:0 0 4px">' + esc(tt('Perubahan periode')) + ' ' + (m.length ? '<span class="pill p-wait" style="position:static">' + m.length + '</span>' : '') + '</h3>';
  if (!m.length) { h += '<p class="m">' + esc(tt('Tidak ada usulan perubahan periode yang menunggu.')) + '</p>'; }
  if (m.length) { h += '<div class="msl">'; }
  m.forEach(function (x) {
    h += '<div class="msk"><div class="msk-i"><div><b>' + esc(x.nama) + '</b> · ' + esc(msJenisNama(x.jenis)) + '</div>' +
      '<div class="m">' + esc(tt('Periode sekarang') + ': ' + msPeriodeTeks(x.periode_kini)) + '</div><div class="m">' + esc(tt('Usulan') + ': ' + msPeriodeTeks(x.baru)) + '</div><div class="m">' + esc(tt('Alasan') + ': ' + x.alasan) + '</div></div>' +
      '<div class="msk-a"><button onclick="msPutus(\'' + esc(x.id) + '\',\'SETUJU\')">' + esc(tt('Setujui')) + '</button><button class="s" onclick="msPutusDlg(\'' + esc(x.id) + '\',\'SETUJU_LAIN\')">' + esc(tt(window.matchMedia('(max-width:600px)').matches ? 'Tanggal lain' : 'Setujui dengan tanggal lain')) + '</button><button class="s dg" onclick="msPutusDlg(\'' + esc(x.id) + '\',\'TOLAK\')">' + esc(tt('Tolak')) + '</button></div><div class="galat" id="msG' + esc(x.id) + '" role="alert"></div></div>';
  });
  if (m.length) { h += '</div>'; }
  h += '</div><div class="kartu"><h3 style="margin:0 0 4px">' + esc(tt('Catat atas nama Student')) + '</h3><p class="m">' + esc(tt('Dipakai bila Student tidak dapat mengajukan sendiri (mis. perpanjangan sesudah H-1). Berlaku langsung.')) + '</p>' +
    ((d.anggota || []).length ? '<button onclick="msBukaCatat()">' + esc(tt('Catat atas nama Student')) + '</button>' : '<p class="m">' + esc(tt('Belum ada Student aktif di tim Anda.')) + '</p>') + '</div>';
  if ((d.riwayat || []).length) { h += '<div class="kartu"><h3 style="margin:0 0 4px">' + esc(tt('Riwayat perubahan periode')) + '</h3>' + d.riwayat.map(function (x) { return msBarisRiwayat(x, true); }).join('') + '</div>'; }
  return h;
}
async function apMuatPer() {
  var w = el('apPer'); if (!w) { return; }
  var ce = CA[caKunci('masa_tim_lihat', {})];
  if (!w.innerHTML && !(ce && !ce.wajib)) { w.innerHTML = skKartu(skKartuKepala('46%') + skB('72%', 12, ';margin:0 0 8px') + skBaris2(3, '84px')); }
  var r = await ambil('masa_tim_lihat', {}); if (!el('apPer')) { return; }
  if (r.kode_hasil !== 'OK') { if (w.querySelector('.sk')) { w.innerHTML = AP.h.per || ''; } return; }
  MS.t = r.data; MS.nTim = (r.data.menunggu || []).length;
  var h = msTimHtml(r.data); AP.h.per = h;
  if (w.getAttribute('data-h') !== h) { w.setAttribute('data-h', h); w.innerHTML = h; }
  apSegarAngka();
}
async function msPutus(id, kep, extra) {
  var g = el('msG' + id), d = Object.assign({id: id, keputusan: kep}, extra || {}); if (g) { g.textContent = ''; }
  var r = await tulisAman('masa_putuskan', d);
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); CA = {}; AP.h.per = ''; apMuatPer(); return; }
  var t = pesanHasil(r).teks; if (el('msDG')) { el('msDG').textContent = t; if (el('msDK')) { el('msDK').disabled = false; } } else if (g) { g.textContent = t; }
}
function msPutusDlg(id, kep) {
  var x = ((MS.t && MS.t.menunggu) || []).filter(function (q) { return q.id === id; })[0]; if (!x) { return; }
  var lain = kep === 'SETUJU_LAIN';
  dlg('<h3>' + esc(tt(lain ? 'Setujui dengan tanggal lain' : 'Tolak')) + '</h3><p class="m">' + esc(x.nama + ' · ' + msJenisNama(x.jenis) + ' · ' + tt('Usulan') + ': ' + msPeriodeTeks(x.baru)) + '</p>' +
    (lain ? (x.jenis === 'KOREKSI' ? '<label for="msDM">' + esc(tt('Tanggal mulai')) + ' <span>*</span></label>' + tglF('msDM', x.baru.mulai) : '') + '<label for="msDS">' + esc(tt('Tanggal selesai')) + ' <span>*</span></label>' + tglF('msDS', x.baru.selesai) : '') +
    '<label for="msDC">' + esc(tt(lain ? 'Catatan untuk Student' : 'Alasan menolak')) + ' <span>*</span></label><textarea id="msDC" rows="3" maxlength="300"></textarea><div class="galat" id="msDG" role="alert"></div>' +
    '<button id="msDK" onclick="msPutusKirim(\'' + esc(id) + '\',\'' + kep + '\')">' + esc(tt(lain ? 'Setujui' : 'Tolak')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
}
function msPutusKirim(id, kep) {
  var c = el('msDC').value; if (String(c).trim().length < 5) { el('msDG').textContent = tt('Catatan wajib diisi'); return; }
  el('msDK').disabled = true; var e = {catatan: c};
  if (kep === 'SETUJU_LAIN') { e.selesai = el('msDS').value; if (el('msDM')) { e.mulai = el('msDM').value; } }
  msPutus(id, kep, e);
}
function msBukaCatat() {
  var a = (MS.t && MS.t.anggota) || [];
  dlg('<h3>' + esc(tt('Catat atas nama Student')) + '</h3><label for="msCS">Student</label><select id="msCS" onchange="msCatatPilih()">' + a.map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.nama) + '</option>'; }).join('') + '</select>' +
    '<p class="m" id="msCP"></p><label for="msCJ">' + esc(tt('Jenis perubahan')) + '</label><select id="msCJ" onchange="msCatatPilih()"><option value="PERPANJANG">' + esc(tt('Perpanjang')) + '</option><option value="PERCEPAT">' + esc(tt('Percepat')) + '</option><option value="KOREKSI">' + esc(tt('Koreksi')) + '</option></select>' +
    '<div id="msCMW" hidden><label for="msCM">' + esc(tt('Tanggal mulai')) + ' <span>*</span></label>' + tglF('msCM', '') + '</div><label for="msCT">' + esc(tt('Tanggal selesai')) + ' <span>*</span></label>' + tglF('msCT', '') +
    '<label for="msCA">' + esc(tt('Alasan')) + ' <span>*</span></label><textarea id="msCA" rows="3" maxlength="300" placeholder="' + esc(tt('Minimal 10 huruf')) + '"></textarea><div class="galat" id="msCG" role="alert"></div>' +
    '<button id="msCK" onclick="msCatatKirim()">' + esc(tt('Catat')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
  msCatatPilih(true);
}
function msCatatPilih(awal) {
  var a = (MS.t && MS.t.anggota) || [], p = a.filter(function (q) { return q.id === el('msCS').value; })[0]; if (!p) { return; }
  el('msCP').textContent = tt('Periode sekarang') + ': ' + msPeriodeTeks(p.periode); el('msCMW').hidden = el('msCJ').value !== 'KOREKSI';
  if (awal !== false) { msTglSet('msCM', p.periode.mulai); msTglSet('msCT', p.periode.selesai); }
}
async function msCatatKirim() {
  var g = el('msCG'), b = el('msCK'); g.textContent = '';
  var j = el('msCJ').value, d = {student_id: el('msCS').value, jenis: j, selesai: el('msCT').value, alasan: el('msCA').value}; if (j === 'KOREKSI') { d.mulai = el('msCM').value; }
  if (String(d.alasan).trim().length < 10) { g.textContent = tt('Alasan wajib diisi (minimal 10 huruf)'); return; }
  b.disabled = true; var r = await tulisAman('masa_catat', d);
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); CA = {}; AP.h.per = ''; apMuatPer(); return; }
  b.disabled = false; g.textContent = pesanHasil(r).teks;
}

(function () { var k = {'Alasan penolakan': 'Rejection reason', 'Alasan koreksi': 'Correction reason', 'wajib bila waktu lebih awal': 'required if the time is earlier', 'Alasan tidak terlaksana': 'Reason not carried out'}; Object.keys(k).forEach(function (x) { if (!KAMUS.hasOwnProperty(x)) { KAMUS[x] = k[x]; } }); })();
