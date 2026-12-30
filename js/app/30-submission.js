/* TEMPS-Web | js/app/30-submission.js | dipecah dari Index.html v860 (baris 15780-16722) | Web 861 | 7 Des 2026 */
/* ===== T2.6: Submission harian (Admin Harian / Staff mengisi; Staff mereview; peran lain melihat) ===== */
var SM = {tgl: '', cache: {}, d: null, daftar: null, kotor: false, per: null, rev: '', mode: 'daftar', fil: 'semua', langsung: false, peranDaftar: '', lipat: true, y: 0, masuk: '', pindah: false};   // Index 537: mode 'daftar' = kartu per hari; 'form' = form Submission hari itu
var SM_STATUS = {BELUM_DIBUKA: ['p-off', 'Belum dibuka'], BELUM_DIISI: ['p-wait', 'Belum diisi'], DRAFT: ['p-wait', 'Draf'], SUBMITTED: ['p-wait', 'Menunggu review Staff'], REVISION: ['p-wait', 'Revision'], APPROVED: ['p-ok', 'Approved']};
var SM_RIWAYAT = {SUBMIT: 'Submit', REVISION_A: 'Revision (a)', REVISION_B: 'Revision (b)', APPROVE: 'Approve', ADMIN_HANGUS: 'Admin Harian tidak Submit sampai 23:59', TANDA_T1: 'Tanda T1 dipasang', TANDA_T2: 'Tanda T2 dipasang',
  TANDA_T3: 'Tanda T3 dipasang', TANDA_CABUT: 'Tanda dilepas', TANDA_T3_CABUT: 'Tanda T3 dilepas', FOLLOW_UP: 'Pernyataan sudah follow up'};
function smData(x) { x = x || {}; if (rkButuhTim() && RK.tim) { x.tim_id = RK.tim; } return x; }
function smWkt(w) { w = String(w || ''); return w.length >= 16 ? w.substring(8, 10) + '/' + w.substring(5, 7) + ' | ' + w.substring(11, 16) : '—'; }
function smInit() {
  if (!el('smWadah')) { return; }
  if (!SM.tgl) { SM.tgl = rkIsoHariIni(); }
  if (rkButuhTim() && !RK.tim) { el('smWadah').innerHTML = '<div class="kartu"><p class="m">Pilih tim di atas.</p></div>'; return; }
  if (SM.mode === 'daftar') { smDaftarMuat(); return; }
  smMuat();
}
function smTim() { SM.cache = {}; SM.d = null; SM.daftar = null; SM.bulan = ''; SM.kotor = false; smInit(); }
function smPilihTgl(t) {
  if (!t || t === SM.tgl) { return; }
  var pindah = function () { tutupDlg(); SM.tgl = t; SM.kotor = false; SM.d = SM.cache[t] || null; smMuat(); };
  if (SM.kotor) {   // isian yang belum terkirim disimpan dulu; dialog hanya muncul bila penyimpanan gagal
    SM.tujuan = t;
    Promise.resolve(smSimpanOto()).then(function () { if (SM.kotor) { dlg('<h3>Pindah tanggal?</h3><p class="m">Perubahan terakhir belum dapat disimpan. Bila pindah, isian itu hilang.</p><button onclick="smPindahYa()">Pindah</button> <button class="s" onclick="tutupDlg()">Tetap di sini</button>'); } else { pindah(); } });
    return;
  }
  pindah();
}
function smPindahYa() { var t = SM.tujuan; tutupDlg(); SM.tgl = t; SM.kotor = false; SM.d = SM.cache[t] || null; smMuat(); }
async function smMuat(paksa) {
  var w = el('smWadah'); if (!w || SM.mode !== 'form') { return; }
  var tgl = SM.tgl, lama = paksa ? null : SM.cache[tgl];
  if (lama) { SM.d = lama; smGambar(); } else { w.innerHTML = smSkForm(); w.className = ''; smMasuk(); }
  var r = await ambil('sub_lihat', smData({tanggal: tgl}));
  if (!el('smWadah') || tgl !== SM.tgl || SM.mode !== 'form') { return; }
  if (r.kode_hasil !== 'OK') { if (!lama) { el('smWadah').innerHTML = '<div class="kartu rk-k1 sm-k">' + smKepala() + '<p class="m">' + esc(pesanHasil(r).teks) + '</p></div>'; } return; }
  var baru = JSON.stringify(r.data), tua = lama ? JSON.stringify(lama) : '';
  SM.cache[tgl] = r.data;
  if (SM.kotor && lama) { return; }   // jangan menimpa isian yang sedang diketik
  SM.d = r.data;
  if (baru !== tua) { smGambar(); }
  smMuatDaftar();
}
async function smMuatDaftar() {
  var r = await ambil('sub_daftar', smData({tanggal: rkIsoHariIni()}));
  if (r.kode_hasil !== 'OK') { if (SM.mode === 'daftar' && !SM.daftar && el('smWadah')) { el('smWadah').innerHTML = '<div class="kartu"><p class="m">' + esc(pesanHasil(r).teks) + '</p></div>'; } return; }
  var tua = JSON.stringify(SM.daftar || null); SM.daftar = r.data.hari; SM.peranDaftar = r.data.peran || '';
  if (SM.mode === 'daftar' && tua !== JSON.stringify(SM.daftar)) { smDaftarGambar(); }
}
// ----- Index 540: daftar kartu per hari, disamakan dengan daftar Task/Project (header + filter "Tampilkan", grup berjudul, kartu tombol, peralihan geser, posisi gulir diingat) -----
function smDaftarMuat() {
  var w = el('smWadah'); if (!w) { return; }
  w.className = 'pj-w';
  if (!SM.daftar) { var e = CA[caKunci('sub_daftar', smData({tanggal: rkIsoHariIni()}))]; if (e && e.r && e.r.kode_hasil === 'OK' && e.r.data) { SM.daftar = e.r.data.hari; SM.peranDaftar = e.r.data.peran || ''; } }
  if (SM.daftar) { smDaftarGambar(); } else { w.innerHTML = smDaftarRangka(); smMasuk(); }
  smMuatDaftar();
}
function smDaftarRangka() {
  var a = skKartu('<div class="sk-hd" style="margin-bottom:8px">' + skB('22%', 20) + '<span class="sk-sp"></span>' + skB('130px', 30, ';border-radius:15px') + '</div>'), k = '', i;
  for (i = 0; i < 4; i++) { k += skKartu('<div class="sk-hd" style="margin-bottom:8px">' + skB('34%', 18) + '<span class="sk-sp"></span>' + skB('96px', 24, ';border-radius:12px') + '</div>' + skB('58%', 12) + skB('100%', 12, ';margin:14px 0 0')); }
  return a + '<div class="pj-g">' + k + '</div><span class="sr-only" role="status">' + esc(tt('Memuat…')) + '</span>';
}
function smBelumAda(x, h0) { return (x.status === 'BELUM_DIBUKA' || x.status === 'BELUM_DIISI') && !x.hangus && !x.saya_pengisi && x.tanggal !== h0; }
function smTindakan(x) { return !!x.perlu_review || (!!x.saya_pengisi && ['DRAFT', 'REVISION', 'BELUM_DIISI'].indexOf(x.status) >= 0); }
function smChipStatus(x) {
  var s = SM_STATUS[x.status] || ['p-off', x.status], t = esc(tt(s[1] === 'Menunggu review Staff' ? 'Review Staff' : s[1]));   // Index 766: label dipersingkat di kartu
  if (x.status === 'APPROVED') { return '<span class="pn-chip pn-k3">' + t + '</span>'; }
  if (x.status === 'REVISION' && x.saya_pengisi) { return '<span class="pn-chip tk-tl">' + t + '</span>'; }
  return '<span class="pn-chip ' + (s[0] === 'p-off' ? 'pn-k0' : 'pn-k1') + '">' + t + '</span>';
}
function smTglPanjang(t) {   // Index 546: format "Selasa, 24 November 2026"
  var p = t.split('-'), d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])), en = BAHASA === 'en';
  var hr = en ? ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] : ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  var bl = en ? ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] : ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  return hr[d.getUTCDay()] + ', ' + p[2] + ' ' + bl[+p[1] - 1] + ' ' + p[0];
}
function smKartuHtml(x) {
  var h0 = rkIsoHariIni(), tind = smTindakan(x), t = esc(x.tanggal), grupT = KT_GRUP === 'T';
  var rel = x.tanggal === h0 ? tt('Hari ini') : (x.tanggal === rkGeser(h0, -1) ? tt('Kemarin') : '');
  var gil = tind ? (x.perlu_review ? tt('Keputusan Anda') : (SM.peranDaftar === 'STAFF' && x.saya_pengisi ? tt('Isi sebagai Staff') : tt('Giliran Anda'))) : '';
  var info = [];
  if (x.hangus) { info.push(tt('Nilai Admin 0 · Staff yang mengisi')); }
  if (x.submit_pertama && x.hangus) { info.push(tt('Submit Staff') + ' ' + smWkt(x.submit_pertama)); }   // Index 541: Submit pertama setelah hari hangus adalah milik Staff, bukan Admin terlambat
  else if (x.submit_pertama) { info.push(tt('Submit pertama') + ' ' + smWkt(x.submit_pertama) + ' · ' + (x.menit_terlambat > 0 ? tt('terlambat') + ' ' + durTeks(Math.round(x.menit_terlambat)) : tt('tepat waktu'))); }
  else if (x.tenggat_admin && !x.hangus) { info.push(tt('Deadline Submit Admin') + ' ' + x.tenggat_admin + ' WIB'); }
  else if (!x.hangus) { info.push(tt('Belum disubmit')); }
  var adm = x.admin_harian_nama ? '<span class="sm-ao dk-tip" data-tip="' + esc(tt('Admin Harian')) + '"><span class="sm-lb">' + esc(tt('Admin Harian') + (x.draft ? ' (draft)' : '')) + ' :</span>' + fotoAvt(awalNama(x.admin_harian_nama), {id: x.admin_harian_id || '', ada_foto: !!x.admin_foto, jk: x.admin_jk || ''}) + '<b>' + esc(x.admin_harian_nama) + '</b></span>' : '';   // Index 546: hanya Admin Harian (foto + nama), di ujung kanan baris keterangan
  return '<button type="button" class="kartu pj-k sm-k2' + (tind ? ' pj-perlu' : '') + '" onclick="smBuka(\'' + t + '\')"><div class="pn-st"><h2>' + esc(smTglPanjang(x.tanggal)) + '</h2><span class="grow"></span>' +
    (tind && !grupT ? '<span class="pn-chip pj-tn">' + esc(tt('Tindakan')) + '</span>' : '') + smChipStatus(x) + (x.hangus ? '<span class="pn-chip tk-tl">' + esc(tt('Tidak submit')) + '</span>' : '') + '</div>' +
    '<div class="tk-bw" style="margin-top:10px"><div class="tk-td">' + ktAwal(rel, gil) + info.map(function (z) { return esc(z); }).join(' · ') + '</div>' + adm + '</div></button>';
}
function smGrupHtml(judul, arr, lipat, grupTindakan) {
  KT_GRUP = grupTindakan ? 'T' : '';
  var n = ' <span class="dk-gn">' + arr.length + '</span>', g = '<div class="pj-g">' + arr.map(smKartuHtml).join('') + '</div>'; KT_GRUP = '';
  if (!lipat) { return '<div class="dk-sec"><div class="dk-gh">' + esc(judul) + n + '</div>' + g + '</div>'; }
  var buka = !SM.lipat;
  return '<div class="dk-sec"><button type="button" class="dk-gh dk-gl' + (buka ? ' buka' : '') + '" aria-expanded="' + buka + '" onclick="smLipat()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>' + esc(judul) + n + '</button>' + (buka ? g : '') + '</div>';
}
function smLipat() { SM.lipat = !SM.lipat; smDaftarGambar(); }
function smDaftarGambar() {
  var w = el('smWadah'); if (!w || SM.mode !== 'daftar') { return; }
  var dariSk = !!w.querySelector('.sk'); w.className = 'pj-w';
  var l = SM.daftar || [], h0 = rkIsoHariIni(), fil = SM.fil;
  var kep = '<div class="kartu pj-lh pj-1b"><div class="pn-st"><h2>' + esc(tt('Daftar Submission')) + '</h2><span class="grow"></span>' +
    ((fil === 'semua' || fil === 'approved') && l.some(function (x) { return x.status === 'APPROVED'; }) ? smBulanDd(l) : '') +
    ddHtml(tt('Tampilkan'), [['semua', tt('Semua')], ['tindakan', tt('Perlu tindakan')], ['jalan', tt('Sedang berjalan')], ['review', tt('Menunggu Staff')], ['approved', tt('Approved')]], fil, 'smFilter') + '</div></div>';
  var kosong = '<div class="kartu"><p class="m">' + esc(l.length ? tt('Tidak ada Submission pada pilihan ini.') : tt('Belum ada Submission.')) + '</p></div>';
  var desc = function (a, b) { return a.tanggal < b.tanggal ? 1 : (a.tanggal > b.tanggal ? -1 : 0); };
  var isi = '';
  if (fil !== 'semua') {
    var f = l.filter(function (x) { return fil === 'tindakan' ? smTindakan(x) : (fil === 'jalan' ? (!smTindakan(x) && !smBelumAda(x, h0) && x.status !== 'APPROVED') : (fil === 'review' ? x.status === 'SUBMITTED' : x.status === 'APPROVED')); }).sort(desc);
    isi = fil === 'approved' ? (l.length ? smRiwayatHtml(tt('Approved'), f) : kosong) : (f.length ? smGrupHtml(tt(fil === 'tindakan' ? 'Perlu tindakan' : (fil === 'jalan' ? 'Sedang berjalan' : 'Menunggu Staff')), f, false, fil === 'tindakan') : kosong);
  } else {
    var rank = function (x) { return x.status === 'REVISION' ? 0 : (x.perlu_review ? 1 : 2); };   // Index 554: Riwayat = hanya yang benar-benar selesai (Approved); yang belum selesai tetapi bukan giliran saya masuk "Sedang berjalan"
    var tind = l.filter(smTindakan).sort(function (a, b) { return rank(a) - rank(b) || (a.tanggal < b.tanggal ? -1 : 1); });
    var lipat = function (x) { return smBelumAda(x, h0); };
    var jalan = l.filter(function (x) { return !smTindakan(x) && !lipat(x) && x.status !== 'APPROVED'; }).sort(desc), rest = l.filter(function (x) { return !smTindakan(x) && x.status === 'APPROVED'; }).sort(desc), kos = l.filter(function (x) { return !smTindakan(x) && lipat(x); }).sort(desc);
    if (tind.length) { isi += smGrupHtml(tt('Perlu tindakan Anda'), tind, false, true); }
    if (jalan.length) { isi += smGrupHtml(tt('Sedang berjalan'), jalan, false); }
    if (rest.length) { isi += smRiwayatHtml(tt('Riwayat'), rest); }
    if (kos.length) { isi += smGrupHtml(tt('Belum ada Submission'), kos, true); }
    if (!isi) { isi = kosong; }
  }
  w.innerHTML = kep + isi;
  smMasuk(dariSk); if (typeof fotoMuat === 'function') { fotoMuat(); } dkLhUkur();
}
function smFilter(v) { SM.fil = v; smDaftarGambar(); }
/* Index 649 (CH-159): Riwayat Submission dibatasi per bulan (pemilih seperti Performance Bulanan); data hari sudah ada di klien, jadi tanpa tambahan panggilan server */
function smBulanDd(l) {   // Index 650: pemilih bulan ada di kartu header, sejajar dengan filter Tampilkan
  var ini = rkIsoHariIni().slice(0, 7), pilih = SM.bulan || ini, m = {}; m[ini] = 1; l.forEach(function (x) { if (x.status === 'APPROVED') { m[String(x.tanggal).slice(0, 7)] = 1; } }); m[pilih] = 1;
  return ddHtml(tt('Bulan'), Object.keys(m).sort().reverse().map(function (b) { return [b, skpPeriodeTeks('BULAN', b) + (b === ini ? ' · ' + tt('bulan ini') : '')]; }), pilih, 'smBulanPilih');
}
function smRiwayatHtml(judul, arr) {
  var pilih = SM.bulan || rkIsoHariIni().slice(0, 7);
  var sub = arr.filter(function (x) { return String(x.tanggal).slice(0, 7) === pilih; });
  var kep = '<div class="dk-gh">' + esc(judul) + ' <span class="dk-gn">' + sub.length + '</span></div>';
  return '<div class="dk-sec">' + kep + (sub.length ? '<div class="pj-g">' + sub.map(smKartuHtml).join('') + '</div>' : '<div class="kartu"><p class="m">' + esc(tt('Belum ada Submission pada bulan yang dipilih.')) + '</p></div>') + '</div>';
}
function smBulanPilih(v) { SM.bulan = v; smDaftarGambar(); }
/* peralihan daftar ↔ form: sama dengan Task/Project (halaman lama bergeser keluar, halaman baru masuk dari sisi berlawanan, kartu muncul bergantian; posisi gulir daftar diingat) */
function smPindah(arah, set) {
  var w = el('smWadah'); if (SM.pindah) { return; }
  if (arah === 'maju') { SM.y = window.scrollY || window.pageYOffset || 0; }
  var pulih = function () { if (arah === 'mundur') { var y = SM.y; SM.y = 0; ypPulihMulai(y); } };
  var lanjut = function () { SM.pindah = false; SM.masuk = arah; window.scrollTo(0, 0); set(); if (SM.mode === 'form') { smMuat(); } else { smDaftarMuat(); pulih(); } };
  if (!w || !w.animate || pjKurang()) { SM.masuk = ''; set(); if (SM.mode === 'form') { smMuat(); } else { smDaftarMuat(); pulih(); } return; }
  SM.pindah = true;
  var k = w.animate([{opacity: 1, transform: 'none'}, {opacity: 0, transform: 'translateX(' + (arah === 'maju' ? -36 : 36) + 'px) scale(.99)'}], {duration: 190, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards'});
  k.finished.then(function () { k.cancel(); lanjut(); }, function () { try { k.cancel(); } catch (x) { /* abaikan */ } lanjut(); });
}
function smMasuk(halus) {
  var a = SM.masuk; SM.masuk = ''; var w = el('smWadah');
  if ((!a && !halus) || !w || !w.animate || pjKurang()) { return; }
  var dx = a === 'maju' ? 44 : (a === 'mundur' ? -44 : 0), E = 'cubic-bezier(.22,1,.36,1)', n = [];
  Array.prototype.forEach.call(w.querySelectorAll(':scope > .kartu, :scope .pj-g > .kartu, :scope > .sm-w > .kartu, :scope .sm-ph > .pita, :scope .sm-gr > .kartu, :scope .sm-kanan > .kartu'), function (c) { n.push(c); });
  n.forEach(function (c, i) { c.animate([{opacity: 0, transform: 'translate(' + dx + 'px,' + (dx ? 0 : 10) + 'px) scale(.985)'}, {opacity: 1, transform: 'none'}], {duration: 520, delay: Math.min(i, 7) * 55, easing: E, fill: 'backwards'}); });
}
function smBuka(t) { smPindah('maju', function () { SM.tgl = t; SM.mode = 'form'; SM.kotor = false; SM.d = SM.cache[t] || null; }); }
function smKembali() {
  var pergi = function () { tutupDlg(); smPindah('mundur', function () { SM.mode = 'daftar'; SM.kotor = false; }); };
  if (SM.kotor) { SM.pergi = true; Promise.resolve(smSimpanOto()).finally(function () { SM.pergi = false; }).then(function () { if (SM.kotor) { dlg('<h3>' + esc(tt('Kembali ke daftar?')) + '</h3><p class="m">Perubahan terakhir belum dapat disimpan. Bila kembali, isian itu hilang.</p><button onclick="SM.kotor=false;smKembali()">' + esc(tt('Kembali')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Tetap di sini')) + '</button>'); } else { pergi(); } }); return; }
  pergi();
}
function smKepala() {   // header lengket seperti RKH: "Hari ini ▾"; di kanan: status, tombol Simpan draf dan Submit (bila boleh mengisi)
  var d = SM.d && SM.d.tanggal === SM.tgl ? SM.d : null, st = d ? (SM_STATUS[d.status] || ['p-off', d.status]) : null, k = '';
  if (st) { k += smChipStatus({status: d.status, saya_pengisi: !!(d.hak && d.hak.isi)}); }
  // Web 1175: di HP status dan "belum lengkap" pindah ke baris tanggal (seperti RKH); di komputer tetap di kanan header
  var cl = d && d.dibuka && d.hak.isi && d.celah && d.celah.length ? '<button type="button" class="sm-cl" onclick="smLompatCelah()">' + d.celah.length + ' ' + esc(tt('belum lengkap')) + '</button>' : '';
  var hp = k || cl ? '<span class="sm-hpm">' + k + cl + '</span>' : '';
  if (k) { k = '<span class="sm-dk">' + k + '</span>'; }
  if (d && d.dibuka && d.hak.isi) { k = '<span class="pn-sv" id="smSv" role="status" aria-live="polite"></span>' + (cl ? '<span class="sm-dk">' + cl + '</span>' : '') + k + '<button type="button" class="rk-tb" id="smKirimB" onclick="smKonfirmSubmit()">Submit</button>'; }
  var put = !!(d && d.hak && d.hak.putus), tun = put ? (+d.usulan_tertunda || 0) : 0;   // Index 642: tombol review Staff pindah ke header (seperti Submit); usulan activity yang belum diputuskan = Approve mati + keterangan di bawah tombol
  if (put) { k += '<button type="button" class="rk-tb" id="smApproveB"' + (tun ? ' disabled title="' + esc(tt('Putuskan dulu usulan activity baru di Approval.')) + '"' : '') + ' onclick="smApproveDlg()">Approve</button><button type="button" class="rk-tb s" id="smRevisiB" onclick="smRevisiDlg()">Revision…</button>'; }
  setTimeout(function () { try { smTombolSubmit(); } catch (e) { /* abaikan */ } }, 0);
  var cat = '';   // Web 1175: keterangan "Draf boleh disimpan…" dihapus (permintaan pemilik 23 Des)
  var bn = tun ? '<button type="button" class="sm-bn" onclick="smKeKatalog()" role="status"><span>' + esc('Ada ' + tun + ' usulan activity baru yang belum diputuskan. Putuskan dulu di Approval sebelum Approve.') + '</span><b>' + esc(tt('Buka Approval')) + ' ›</b></button>' : '';   // Skema 1 (pemilik 27 Nov): banner satu baris di bawah baris judul, dapat diklik ke Katalog
  return '<div class="rk-hd sm-hd">' + rkHdIsi('sm', k ? '<div class="sm-ka"><div class="rk-ha">' + k + '</div>' + cat + '</div>' : '', hp) + '</div>' + bn;
}
function smKeKatalog() { apBuka('KAT'); }   // CH-250: usulan diputuskan di Approval > Katalog & Lokasi (sejak Index 788 tidak lagi ada di Profil)

// ----- v190: roda jam (jam | menit) -----
var JM = {el: null, jam: 0, mnt: 0};
function jmBuka(inp) {
  if (el('jmSheet')) { return; }
  var m = /^(\d{1,2}):(\d{2})/.exec(inp.value || ''), sk = new Date();
  JM.el = inp; JM.jam = m ? Math.min(23, +m[1]) : sk.getHours(); JM.mnt = m ? Math.min(59, +m[2]) : sk.getMinutes();
  var sh = document.createElement('div'); sh.id = 'jmSheet'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true');
  var kol = function (id, n) { var h = ''; for (var i = 0; i < n; i++) { h += '<div class="jm-i" data-v="' + i + '">' + (i < 10 ? '0' : '') + i + '</div>'; } return '<div class="jm-c" id="' + id + '" tabindex="0">' + h + '</div>'; };
  sh.innerHTML = '<div class="jm-k"><div class="jm-t">' + esc(inp.getAttribute('data-judul') || 'Pilih waktu') + '</div><div class="jm-w">' + kol('jmJ', 24) + '<div class="jm-sp">:</div>' + kol('jmM', 60) + '</div>' +
    '<div class="jm-a"><button type="button" class="s" onclick="jmTutup()">Batal</button><button type="button" onclick="jmOk()">Konfirmasi</button></div><button type="button" class="jm-h" onclick="jmKosong()">Kosongkan waktu</button></div>';
  document.body.appendChild(sh);
  sh.addEventListener('mousedown', function (e) { if (e.target === sh) { jmTutup(); } });
  document.addEventListener('keydown', jmKey);
  [['jmJ', JM.jam], ['jmM', JM.mnt]].forEach(function (a) {
    var c = el(a[0]); c.scrollTop = a[1] * 40; jmTandai(c);
    c.addEventListener('scroll', function () { if (c._r) { return; } c._r = requestAnimationFrame(function () { c._r = 0; jmTandai(c); }); }, {passive: true});
    c.addEventListener('click', function (e) { var i = e.target.closest ? e.target.closest('.jm-i') : null; if (i) { c.scrollTo({top: +i.getAttribute('data-v') * 40, behavior: 'smooth'}); } });
  });
  setTimeout(function () { var c = el('jmJ'); if (c) { c.focus({preventScroll: true}); } }, 30);
}
function jmTandai(c) {
  var n = Math.max(0, Math.min(c.children.length - 1, Math.round(c.scrollTop / 40)));
  Array.prototype.forEach.call(c.children, function (x, i) { x.classList.toggle('on', i === n); });
  if (c.id === 'jmJ') { JM.jam = n; } else { JM.mnt = n; }
}
function jmKey(e) { if (e.key === 'Escape') { jmTutup(); } else if (e.key === 'Enter') { jmOk(); } }
function jmTutup() { document.removeEventListener('keydown', jmKey); var x = el('jmSheet'); if (x) { tutupAnim(x); } }
function jmOk() {
  var i = JM.el; if (i) { i.value = (JM.jam < 10 ? '0' : '') + JM.jam + ':' + (JM.mnt < 10 ? '0' : '') + JM.mnt; i.dispatchEvent(new Event('input', {bubbles: true})); i.dispatchEvent(new Event('change', {bubbles: true})); }
  jmTutup();
}
function jmKosong() { var i = JM.el; if (i) { i.value = ''; i.dispatchEvent(new Event('input', {bubbles: true})); i.dispatchEvent(new Event('change', {bubbles: true})); } jmTutup(); }
KAMUS_POLA.push([new RegExp("^Ada (\\d+) usulan activity baru yang belum diputuskan\\. Putuskan dulu di Approval sebelum Approve\\.$"), "There are $1 new activity proposals not yet decided. Decide them in Approval before Approve."]);
Object.assign(KAMUS, {"Buka Approval": "Open Approval", "Putuskan dulu usulan activity baru di Approval.": "Decide the new activity proposals in Approval first.", "Approve menghitung nilai dan mengunci Submission. Revision mengembalikannya ke pengisi dengan alasan.": "Approve calculates the score and locks the Submission. Revision returns it to the filler with a reason.", "belum lengkap": "incomplete", "Belum dapat Submit": "Cannot submit yet", "Sedang menyimpan…": "Saving…", "Sampai 3 sesi dalam sehari.": "Up to 3 sessions per day.", "Belum ada waktu. Pilih jam mulai sampai selesai.": "No time yet. Pick a start and end time.", "Lengkapi dulu hal berikut sebelum Submit:": "Please complete the following before submitting:", "Kembali ke form": "Back to the form", "alasan tidak terlaksana wajib diisi": "reason for Not Run is required", "waktu kirim wajib diisi karena sudah dicentang direkap": "send time is required because it is ticked as recapped", "PIC wajib diisi": "PIC is required", "Terlaksana": "Running", "Tidak terlaksana": "Not Run", "Alasan tidak terlaksana": "Not Run reason", "Jumlah aktivitas": "Number of activities", "Orang": "People", "Deadline (WIB)": "Deadline (WIB)", "Waktu dan Planning": "Time and Planning", "Planning bukan komponen nilai.": "Planning is not a score component.", "Draf boleh disimpan kapan pun. Submit mengunci form sampai Staff memutuskan.": "Drafts can be saved anytime. Submit locks the form until Staff decides.", "Submit pertama": "First submit", "Submit terakhir": "Last submit", "Waktu dinilai": "Time scored", "Activity Report terakhir": "Last Activity Report", "Submit Admin Harian": "Daily Admin Submit", "Planning accuracy": "Planning accuracy", "Unplanned": "Unplanned"});
Object.assign(KAMUS, {"Belum ada Submission.": "No Submission yet.", "Submit Staff": "Staff submitted", "Kembali ke daftar Submission": "Back to Submission list", "Perlu tindakan Anda": "Needs your action", "Terbaru": "Latest", "Belum ada Submission": "No Submission yet", "Menunggu Staff": "Awaiting Staff", "Perlu tindakan": "Needs action", "Giliran Anda": "Your turn", "Giliran Anda (isi sebagai Staff)": "Your turn (fill in as Staff)", "Menunggu keputusan Anda": "Awaiting your decision", "Nilai Admin 0 · Staff yang mengisi": "Admin score 0 · Staff fills in", "Admin tidak Submit": "Admin did not Submit", "Belum disubmit": "Not submitted yet", "terlambat": "late", "tepat waktu": "on time", "Deadline Submit Admin": "Admin Submit deadline", "Buka": "Open", "Kemarin": "Yesterday", "Kembali ke daftar?": "Back to list?", "Kembali": "Back", "Tetap di sini": "Stay here", "Belum ada hari kerja.": "No working days yet.", "Semua": "All", "Approved": "Approved"});
Object.assign(KAMUS, {"Isi sebagai Staff": "Fill in as Staff", "Tidak ada Submission pada pilihan ini.": "No Submission in this selection.", "Admin Harian": "Daily Admin", "Submission": "Submission", "Daftar": "List"});
function smLompatCelah() {   // Index 536: lompat ke isian yang masih kosong (waktu kirim / PIC activity RUNNING, lalu waktu Daily Report)
  var tuju = null;
  Array.prototype.forEach.call(document.querySelectorAll('#smWadah .smItem[data-run="1"]'), function (c) {
    if (tuju) { return; }
    var k = c.querySelector('[data-f="kirim"]'), pc = c.querySelector('[data-f="pic"]');
    if (k && !k.value && !smTanpaAr(c)) { tuju = k; } else if (pc && !pc.value) { tuju = pc; }
  });
  if (!tuju) { var dr = el('smDr'); if (dr && !dr.value) { tuju = dr; } }
  if (!tuju) { window.scrollTo({top: 0, behavior: 'smooth'}); return; }
  tuju.scrollIntoView({block: 'center', behavior: 'smooth'});
  try { tuju.focus({preventScroll: true}); } catch (e) {}
}
/* CH-275: kegiatan ber-PIC Staff tidak wajib Activity Report; bila Danton mengganti PIC aktual ke anggota, isiannya muncul lagi */
function smTanpaAr(c) { var st = c.getAttribute('data-stf'), pc = c.querySelector('[data-f="pic"]'); if (!st) { return false; } return pc ? pc.value === st : c.getAttribute('data-tanpaar') === '1'; }
function smPicGanti(sel) {
  var c = sel.closest('.smItem'); if (!c) { return; }
  var t = smTanpaAr(c);
  Array.prototype.forEach.call(c.querySelectorAll('.smArF'), function (x) { x.style.display = t ? 'none' : ''; });
  var ket = c.querySelector('.smArKet'); if (ket) { ket.hidden = !t; }
}
function smPill(t, kls) { return '<span class="pill ' + (kls || 'p-wait') + '" style="position:static;margin-right:4px">' + esc(t) + '</span>'; }
function smTanda(d) {
  if (!d.tanda_daftar || !d.tanda_daftar.length) { return ''; }
  return '<div class="kartu"><h3 class="lk1">Tanda pada Submission (' + d.tanda_daftar.length + ')</h3><p class="m">Dipasang Admin Harian setelah peringatan berlapis. Bila tanda keliru, gunakan Revision (a).</p>' +
    d.tanda_daftar.map(function (x) {
      return '<div class="baris" style="cursor:default;align-items:flex-start"><div class="grow"><b>' + esc(x.jenis + ' · ' + x.tanda_label) + '</b><div class="m">' + esc(x.label) + (x.pic_nama ? ' · ' + esc(x.pic_nama) : '') + '</div>' +
        '<div class="m">Alasan: ' + esc(x.alasan || '—') + '</div><div class="m">Akibat: ' + esc(x.akibat) + '</div></div></div>';
    }).join('') + '</div>';
}
function smItemHtml(x, j, d, edit, no) {
  var run = x.status === 'RUNNING', p = d.pilihan, adaD = d.daily_report.ada_danton, t3 = d.tanda_daily_report.aktif;
  var h = '<div class="smItem ak-b" data-j="' + j + '" data-ref="' + esc(x.ref) + '" data-id="' + esc(x.id) + '" data-sub="' + esc(x.sub_id) + '" data-usul="' + (j === 'T' && x.usulan_pending ? 1 : 0) + '" data-dl="' + esc(String(x.dl_dasar)) + '" data-kirim="' + esc(x.waktu_kirim || '') + '" data-lembur="' + esc(String(x.menit_lembur || 0)) + '" data-pic="' + esc(x.pic_nama || '') + '" data-tanda="' + esc(x.tanda || '') + '" data-wr="' + esc(x.waktu_realisasi || '') + '" data-run="' + (run ? 1 : 0) + '"' + (x.pic_staff ? ' data-stf="' + esc(x.pic_staff) + '" data-tanpaar="' + (x.tanpa_ar ? 1 : 0) + '"' : '') + '>';
  var tanpa = !!x.tanpa_ar, sembunyi = tanpa ? ' style="display:none"' : '';
  h += '<div class="ak-t"><div class="grow"><b>' + (no ? no + '. ' : '') + esc(x.sub || x.nama) + '</b>' + (j === 'T' && x.usul_sub_baru ? ' <span class="pn-chip pn-k1">' + esc(tt('Baru')) + '</span>' : '') + (j === 'R' ? ' <span class="m">(' + esc(x.jam_mulai + ' - ' + x.jam_selesai) + ')</span>' : (x.waktu_realisasi && !edit ? ' <span class="m smWrH">(' + esc(sjTeks(x.waktu_realisasi)) + ')</span>' : '')) + '</div>' +
    (j === 'T' && edit ? pjIb('hapus', 'Hapus aktivitas tambahan', 'smHapusTambahan(this)') : '') + '</div>';   // Index 566: judul Sub menempel (sticky); tombol hapus ikon di ujung kanan judul
  h += '<div class="ak-h">' + (j === 'T' ? '' : '<div class="grow"><div class="m">' + esc(x.category || x.main || '') + '</div></div>') + '<div class="smPk">' + '<span class="pill p-ok smNilai" style="position:static" hidden></span>' +
    (x.usul_terkirim && j === 'T' ? smPill('Usulan menunggu review Staff') : '') + (x.tanda ? smPill(x.tanda + ' · ' + x.tanda_label) : '') + (run && x.menit_terlambat > 0 ? smPill('Terlambat ' + durTeks(x.menit_terlambat), 'p-off') : '') +
    (!run ? smPill(tt('Tidak terlaksana'), 'p-off') : '') + (!edit ? (run && !tanpa ? '<span class="pill sm-dl" style="position:static;margin:0">Waktu kirim report <b>' + esc(x.waktu_kirim || '—') + '</b>' + (x.waktu_kirim ? ' WIB' : '') + '</span>' : '')   // WEB 1154: saat melihat, waktu kirim yang ditonjolkan
      : (x.dl_dasar !== '' && x.dl_dasar !== undefined ? '<span class="pill sm-dl smDlB smArF" style="position:static;margin:0' + (run && !tanpa ? '' : ';display:none') + '">Deadline report <b class="smDl">' + esc(x.tenggat || '') + '</b> WIB</span>' : '')) + '</div></div>';
  if (!edit) {
    h += '<div class="m">PIC: ' + esc(x.pic_nama || '—') + (x.anggota_nama.length ? ' · Anggota: ' + esc(x.anggota_nama.join(', ')) : '') + '</div>' + (x.catatan_ajakan || []).map(function (t) { return '<div class="m">' + esc(tt('Catatan')) + ': ' + esc(t) + '</div>'; }).join('');
    if (!run) { h += '<div class="m">' + esc(tt('Alasan tidak terlaksana')) + ': ' + esc(x.alasan_not_run || '—') + '</div>'; }
    else {
      var kaki = [];
      if (x.dl_dasar !== '' && x.dl_dasar !== undefined && !tanpa) { kaki.push('Deadline report: ' + esc(x.tenggat || '—') + ' WIB'); }
      if (x.menit_lembur) { kaki.push('Lembur ' + x.menit_lembur + ' mnt'); }
      if (adaD && !x.tanda && !t3 && !tanpa) { kaki.push('Ceklis: ' + (x.ceklis ? 'ya' : 'belum')); }
      if (kaki.length) { h += '<div class="m">' + kaki.join(' · ') + '</div>'; }
    }
    if (x.tanda_alasan) { h += '<div class="m">Alasan tanda: ' + esc(x.tanda_alasan) + '</div>'; }
    return h + '</div>';
  }
  if (j === 'T') { h += '<div class="sm-wr"><span class="m sm-wrl">' + esc(tt('Waktu realisasi')) + ' (' + esc(tt('opsional')) + ')</span><div class="sm-wrb" role="button" tabindex="0" aria-label="' + esc(tt('Atur waktu')) + '" onclick="smJamBuka(this)" onkeydown="if(event.target===this&&(event.key===\'Enter\'||event.key===\' \')){smJamBuka(this);event.preventDefault();}"><span class="smWrT">' + smWrPil(x.waktu_realisasi) + '</span></div></div>'; }   // Index 575: kolom selebar kartu, klik membuka pemilih waktu (tanpa tombol ikon jam)
  h += '<div class="sm-r4' + (j === 'T' ? ' sm-t' : '') + (j === 'R' && !run ? ' smX' : '') + '">';
  if (j === 'R') {
    h += '<div class="sm-g sm-st"><label>Status</label><select data-f="status" onchange="smStatus(this)"><option value="RUNNING"' + (run ? ' selected' : '') + '>' + esc(tt('Terlaksana')) + '</option><option value="NOT_RUN"' + (!run ? ' selected' : '') + '>' + esc(tt('Tidak terlaksana')) + '</option></select></div>';
  }
  h += '<div class="smRun smRunF" style="display:' + (run ? '' : 'none') + '"><div class="sm-g sm-g2"><div class="smArF"' + sembunyi + '><label>Waktu kirim Activity Report</label><input type="text" readonly class="jm-in" data-f="kirim" data-judul="Waktu kirim Activity Report" placeholder="--:--" onclick="jmBuka(this)" value="' + esc(x.waktu_kirim) + '"></div>' +
    '<div><label>Lembur (menit)</label><input type="number" min="0" max="1440" data-f="lembur" value="' + esc(String(x.menit_lembur || 0)) + '"></div></div>' +
    '<div class="sm-g sm-g3"><label>PIC aktual</label><select data-f="pic"' + (x.pic_staff ? ' onchange="smPicGanti(this)"' : '') + '><option value="">Pilih PIC</option>' + (x.pic_id && x.pic_id === x.pic_rkh_id && !p.anggota.some(function (a) { return a.id === x.pic_id; }) ? '<option value="' + esc(x.pic_id) + '" selected>' + esc(x.pic_nama) + '</option>' : '') + p.anggota.map(function (a) { return '<option value="' + esc(a.id) + '"' + (x.pic_id === a.id ? ' selected' : '') + '>' + esc(a.nama) + '</option>'; }).join('') + '</select>' + (x.pic_izin_mulai && !x.pic_id ? '<p class="m">' + esc(tt('PIC rencana izin sebagian hari')) + ' (' + esc(x.pic_izin_mulai) + '). ' + esc(tt('Pilih PIC aktual yang benar-benar memimpin kegiatan ini.')) + '</p>' : '') + '</div></div>';
  h += '<div class="smNot" style="display:' + (run ? 'none' : '') + '"><label>' + esc(tt('Alasan tidak terlaksana')) + ' <span>*</span></label><input data-f="alasan" maxlength="300" value="' + esc(x.alasan_not_run) + '"></div></div>';
  h += '<div class="smRun" style="display:' + (run ? '' : 'none') + '">';
  if (x.pic_staff) { h += '<p class="m smArKet" style="margin:0 0 6px"' + (tanpa ? '' : ' hidden') + '>' + esc(tt('PIC Staff: Activity Report tidak diwajibkan.')) + '</p>'; }
  h += '<details><summary class="m" style="cursor:pointer">Anggota aktual (' + x.anggota_ids.length + ')</summary>' + p.anggota.map(function (a) {
    return '<label style="display:flex;gap:8px;align-items:center;margin-top:4px"><input type="checkbox" style="width:auto" data-f="agg" value="' + esc(a.id) + '"' + (x.anggota_ids.indexOf(a.id) >= 0 ? ' checked' : '') + '> ' + esc(a.nama) + '</label>'; }).join('') + '</details>';
  if (adaD) {
    if (x.tanda) { h += '<p class="m" style="margin-top:6px">Ceklis: ' + esc(x.ceklis_label) + '</p>'; }
    else if (t3) { h += '<p class="m" style="margin-top:6px">Ceklis: ' + esc(x.ceklis_label) + '</p>'; }
    else { h += '<label class="sm-ck smArF"' + sembunyi + '><input type="checkbox" data-f="ceklis"' + (x.ceklis ? ' checked' : '') + '> Sudah direkap di Daily Report oleh Danton Harian</label>'; }
  }
  h += '</div>';
  if (x.tanda_alasan) { h += '<div class="m">Alasan tanda: ' + esc(x.tanda_alasan) + '</div>'; }
  return h + '</div>';
}
function smKelompok(l, j, d, edit) {   // v194: dikelompokkan per Main (nomor) dan Sub (nomor) mengikuti urutan katalog Staff, sama seperti RKH
  var grup = [], peta = {}, nU = function (v) { return v === undefined || v === null ? 9999 : v; }, jm = function (a, b) { return a.jam_mulai < b.jam_mulai ? -1 : (a.jam_mulai > b.jam_mulai ? 1 : 0); };
  l.slice().sort(function (a, b) { return nU(a.um) - nU(b.um) || jm(a, b); }).forEach(function (r) { var k = r.main || ''; if (!peta[k]) { peta[k] = {nama: k, l: []}; grup.push(peta[k]); } peta[k].l.push(r); });
  grup.forEach(function (g) { g.l.sort(function (a, b) { return nU(a.us) - nU(b.us) || jm(a, b); }); });
  return grup.map(function (g, gi) {
    return '<div class="ak-g">' + (g.nama ? '<div class="ak-gh"><span class="ak-gn">' + (gi + 1) + '.</span>' + esc(g.nama) + (j === 'T' && g.l.some(function (z) { return z.usul_main_baru; }) ? '<span class="pn-chip pn-k1" style="margin-left:8px">' + esc(tt('Baru')) + '</span>' : '') + '<span class="ak-gc" title="' + esc(tt('Jumlah aktivitas')) + '">' + g.l.length + '</span></div>' : '') + g.l.map(function (x, i) { return smItemHtml(x, j, d, edit, i + 1); }).join('') + '</div>';
  }).join('');
}
function smMnt(v) { var m = /^(\d{1,2}):(\d{2})/.exec(v || ''); return m ? (+m[1]) * 60 + (+m[2]) : null; }
function smHm(m) { m = Math.max(0, Math.round(m)); var j = Math.floor(m / 60), n = m % 60; return (j < 10 ? '0' : '') + j + ':' + (n < 10 ? '0' : '') + n; }
function smNilaiTelat(telat, pn) { if (telat <= 0) { return 100; } var t = Math.min(telat, pn.maks); return Math.round((100 - (100 - pn.min) * t / pn.maks) * 100) / 100; }

/* Index 559: pada tata letak dua kolom, kolom yang lebih pendek menempel (sticky) agar tidak ada ruang kosong di bawahnya. Bila kolom pendek lebih tinggi dari layar, ia berhenti saat dasarnya terlihat. Berlaku untuk Submission (.sm-gr), Profil (.pf-grid) dan Beranda (.bd-g); kolom lain yang lebih pendek ikut menempel. */
var STK_PINDAI = null, STK_RO = (typeof ResizeObserver !== 'undefined') ? new ResizeObserver(function () { stikiTunda(); }) : null, STK_ADA = typeof WeakSet !== 'undefined' ? new WeakSet() : null;
function stikiTunda() { if (STK_PINDAI) { return; } STK_PINDAI = setTimeout(function () { STK_PINDAI = null; try { stikiPindai(); } catch (e) { /* abaikan */ } }, 80); }
/* Web 1160: header yang menempel diberi jarak dari kartu atas, sebesar jarak sebelum digulir */
function stkJarak(t) { return parseFloat(getComputedStyle(t).marginBottom) || 10; }
function stkPino(w, t) { var jr = stkJarak(t); w.style.setProperty('--pino', (t.offsetHeight + jr) + 'px'); w.style.setProperty('--jr', jr + 'px'); }
/* Web 1160: halaman tanpa kartu judul di atas (Profil, Konfigurasi, Tim, Jadwal, Administrator, dll.): header kartu yang menempel diberi jarak dari header halaman atau baris tab yang lepas.
   Dikecualikan: Beranda (acuan pemilik), halaman berkartu judul (diatur --pino), dan tab yang memang menyambung dengan kartunya. */
function stkTanpaJudul() {   // Web 1162: halaman yang tidak punya kartu judul di atas (dipakai juga oleh rapatKepala agar kartunya tidak ditarik)
  return !document.querySelector('#isi .rk-top, #isi .sm-top, #isi .pj-hd, #isi .pj-lh, #isi .pn-lk, #isi .dfHead, #isi .bd-w, #isi .tb-wrap[data-tb="nilai"], #isi .tb-wrap[data-tb="apr"], #isi .tb-wrap[data-tb="perf"], #isi .tb-wrap[data-tb="lg"]');
}
function stkTanpaKartuAtas() {
  var lain = !stkTanpaJudul();
  var bar = document.querySelector('#isi .tim-atas, #isi .tab-lengket'), t = bar && bar.offsetParent ? bar.offsetHeight : 0;
  var daftar = [], puncak = Infinity, hh = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hh')) || 68;
  Array.prototype.forEach.call(document.querySelectorAll('#isi .kartu > .lk1'), function (l) {
    var pakai = !lain && !l.parentNode.parentNode.closest('.kartu');
    l.classList.toggle('jrk', pakai);
    if (!pakai || !l.offsetParent) { return; }
    daftar.push(l); puncak = Math.min(puncak, l.parentNode.getBoundingClientRect().top + window.scrollY + l.parentNode.clientTop);
  });
  // Web 1162: posisi menempel = posisi awal kartu paling atas, jadi judul tidak bergeser saat digulir dan tidak pernah terdorong turun sebelum digulir
  var jt = Math.max(-1, Math.min(40, puncak - hh - t));
  daftar.forEach(function (l) { l.style.setProperty('--atas', t + 'px'); l.style.setProperty('--jt', (isFinite(jt) ? jt : 9) + 'px'); });
}
function stikiPindai() {
  Array.prototype.forEach.call(document.querySelectorAll('#tkWadah, #pjWadah'), function (w) { var hd = w.querySelector(':scope > .pj-hd'); if (hd) { stkPino(w, hd); } });
  stkTanpaKartuAtas();
  Array.prototype.forEach.call(document.querySelectorAll('#isi .kartu > .lk1'), function (l) { l.style.setProperty('--kr', getComputedStyle(l.parentNode).borderTopLeftRadius); });   // sudut header menempel mengikuti sudut kartunya (beda di layar kecil)
  Array.prototype.forEach.call(document.querySelectorAll('.sm-w, .rk-w'), function (w) { var t = w.querySelector(':scope > .sm-top, :scope > .rk-top'); if (t) { stkPino(w, t); } var l = w.querySelector('.kartu > .lk1'); if (l) { w.style.setProperty('--lhh', l.offsetHeight + 'px'); } var gh = w.querySelector('.ak-gh'); if (gh) { w.style.setProperty('--ghh', gh.offsetHeight + 'px'); }
    // Index 639: tinggi judul kartu dan judul Main diukur PER kartu dan PER kelompok (judul yang melipat jadi 2 baris tidak lagi menutupi Sub yang menempel di bawahnya)
    Array.prototype.forEach.call(w.querySelectorAll('.kartu'), function (k) { var kl = k.querySelector(':scope > .lk1'); if (kl) { k.style.setProperty('--lhh', kl.offsetHeight + 'px'); k.style.setProperty('--lk1', kl.offsetHeight + 'px'); if (STK_RO && STK_ADA && !STK_ADA.has(kl)) { STK_ADA.add(kl); STK_RO.observe(kl); } } });
    Array.prototype.forEach.call(w.querySelectorAll('.ak-g'), function (g) { var h = g.querySelector(':scope > .ak-gh'); g.style.setProperty('--ghh', (h ? h.offsetHeight : 0) + 'px'); if (h && STK_RO && STK_ADA && !STK_ADA.has(h)) { STK_ADA.add(h); STK_RO.observe(h); } });
  });   // judul kartu Submission menempel tepat di bawah header tanggal
  Array.prototype.forEach.call(document.querySelectorAll('.sm-gr, .rk-gr, .pf-grid, .bd-g'), function (g) {
    var k = Array.prototype.filter.call(g.children, function (c) { return getComputedStyle(c).display !== 'contents'; });
    // Web 1285: susunan kolom tidak dibongkar-pasang lagi bila ukurannya tidak berubah (dulu terulang tiap detik mengikuti hitung mundur dan membuat halaman bergeser sendiri)
    var ukur = function () { return [window.innerWidth, window.innerHeight, getComputedStyle(g).getPropertyValue('--hh'), getComputedStyle(g).getPropertyValue('--angh')].concat(k.map(function (c) { return c.offsetHeight + ':' + c.style.position + ':' + c.style.top; })).join('|'); };
    if (g._stk && g._stk === ukur()) { return; }
    g._stk = '';
    k.forEach(function (c) { c.style.position = ''; c.style.top = ''; c.style.alignSelf = ''; });
    if (k.length < 2) { return; }
    var ai = getComputedStyle(g).alignItems; if (ai === 'stretch' || ai === 'normal') { return; }   // tampilan yang memang menyamakan tinggi
    if (STK_RO && STK_ADA && !STK_ADA.has(g)) { STK_ADA.add(g); k.forEach(function (c) { STK_RO.observe(c); }); }
    var baris = [];   // kelompokkan kolom yang berada pada baris yang sama
    k.forEach(function (c) { var r = c.getBoundingClientRect(); if (r.width < 10) { return; } var b = baris.filter(function (x) { return Math.abs(x.t - r.top) <= 6; })[0]; if (!b) { b = {t: r.top, l: []}; baris.push(b); } b.l.push(c); });
    var hh = parseFloat(getComputedStyle(g).getPropertyValue('--hh')) || 68, dasar = hh + (g.classList.contains('sm-gr') ? 92 : (g.classList.contains('rk-gr') ? 96 : (g.classList.contains('bd-g') ? (parseFloat(getComputedStyle(g).getPropertyValue('--angh')) || 0) + (g.parentNode.classList.contains('bd-wm') ? 11 : 14) : 12)));   // Index 678: kolom Beranda menempel di bawah kartu angka
    baris.forEach(function (b) {
      if (b.l.length < 2) { return; }
      var maks = Math.max.apply(null, b.l.map(function (c) { return c.offsetHeight; }));
      b.l.forEach(function (c) {
        var h = c.offsetHeight; if (maks - h < 12) { return; }
        var top = dasar; if (dasar + h > window.innerHeight - 12) { top = window.innerHeight - 12 - h; }
        c.style.position = 'sticky'; c.style.top = top + 'px'; c.style.alignSelf = 'start';
      });
    });
    g._stk = ukur();
  });
}
(function () {
  var mulai = function () { stikiTunda(); window.addEventListener('resize', stikiTunda); if (typeof MutationObserver !== 'undefined') { new MutationObserver(stikiTunda).observe(document.body, {childList: true, subtree: true}); } };
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', mulai); } else { mulai(); }
})();
function smPlanLive() {   // Index 557: Planning accuracy dan Unplanned dihitung langsung dari isian layar (tanpa menunggu draf tersimpan). Rumus sama dengan server: akurasi = Running terencana / terencana; unplanned = tambahan / (Running terencana + tambahan). Basis = angka server, dikoreksi selisih isian layar terhadap data yang tersimpan.
  var d = SM.d, w = el('smWadah'), pl = d && d.planning; if (!d || !w || !pl || !d.hak || !d.hak.isi || !el('smPlAk')) { return; }
  var rp = pl.running_terencana, rt = pl.tambahan, nT = 0;
  Array.prototype.forEach.call(w.querySelectorAll('.smItem'), function (c) {
    if (c.getAttribute('data-j') === 'R') { var st = c.querySelector('[data-f="status"]'); if (st) { rp += (st.value === 'RUNNING' ? 1 : 0) - (c.getAttribute('data-run') === '1' ? 1 : 0); } }
    else { nT++; }
  });
  rt += nT - (d.tambahan || []).length;
  var ak = pl.terencana ? Math.round(rp * 1000 / pl.terencana) / 10 : null, un = (rp + rt) ? Math.round(rt * 1000 / (rp + rt)) / 10 : null;
  el('smPlAk').textContent = ak === null ? '—' : ciNilai(ak) + '%'; el('smPlUn').textContent = un === null ? '—' : ciNilai(un) + '%';
}
function smHitung() {
  try { smPlanLive(); } catch (e) { /* abaikan */ }
  try { smTombolSubmit(); } catch (e) { /* abaikan */ }   // v195: deadline mengikuti menit lembur dan nilai waktu kirim tampil langsung (pratinjau; nilai resmi dihitung saat Approve)
  var d = SM.d, w = el('smWadah'); if (!d || !w || !d.par_nilai) { return; }
  var pn = d.par_nilai, maks = -1, edit = !!d.hak.isi, adaT2 = false, t2n = [];
  Array.prototype.forEach.call(w.querySelectorAll('.smItem'), function (c) {
    var f = function (n) { return c.querySelector('[data-f="' + n + '"]'); }, dasar = parseInt(c.getAttribute('data-dl'), 10), nl = c.querySelector('.smNilai');
    if (c.getAttribute('data-j') === 'T' && !isNaN(dasar)) { var wrl = sjParse(c.getAttribute('data-wr')), akh = pn.akhir; if (wrl.length && wrl[wrl.length - 1][1] > akh) { akh = wrl[wrl.length - 1][1]; } dasar = akh + pn.ar; }   // CH-144: jam selesai realisasi yang melewati akhir jam kerja menggeser deadline
    var run = f('status') ? f('status').value === 'RUNNING' : c.getAttribute('data-run') === '1';
    if (isNaN(dasar) || !run) { if (nl) { nl.hidden = true; } return; }
    var lembur = edit && f('lembur') ? (parseInt(f('lembur').value, 10) || 0) : (parseInt(c.getAttribute('data-lembur'), 10) || 0), tg = Math.min(pn.tutup, dasar + Math.max(0, lembur));
    if (tg > maks) { maks = tg; }
    var dl = c.querySelector('.smDl'); if (dl) { dl.textContent = smHm(tg); }
    var kirim = smTanpaAr(c) ? null : smMnt(edit && f('kirim') ? f('kirim').value : c.getAttribute('data-kirim'));
    if (kirim !== null && c.getAttribute('data-tanda') !== 'T1' && (edit && f('ceklis') ? !f('ceklis').checked : c.getAttribute('data-tanda') === 'T2')) { adaT2 = true; var bn = c.querySelector('.ak-t b'); t2n.push(bn ? bn.textContent.replace(/^\d+\.\s*/, '') : 'Activity'); }   // Index 572: ada activity terkirim tetapi belum direkap Danton
    var pic = edit && f('pic') && f('pic').value ? f('pic').options[f('pic').selectedIndex].text : c.getAttribute('data-pic');
    if (nl) { if (kirim === null || c.getAttribute('data-tanda') === 'T1') { nl.hidden = true; } else { nl.textContent = 'Nilai : ' + ciNilai(smNilaiTelat(kirim - tg, pn)) + ' ➔ ' + (pic || '—'); nl.hidden = false; } }
  });
  if (maks < 0) { maks = Math.min(pn.tutup, pn.akhir + pn.ar); }
  var dr = Math.min(pn.tutup, maks + pn.dr), adm = Math.min(pn.tutup, dr + pn.adm);
  var dA = el('smDlAr'); if (dA) { dA.textContent = smHm(maks); }
  var dD = el('smDlDr'); if (dD) { dD.textContent = smHm(dr); }
  var dM = el('smDlAdm'); if (dM) { dM.textContent = smHm(adm); }
  var dd = el('smDrDl'); if (dd) { dd.textContent = smHm(dr); }
  var dn = el('smDrNilai');
  if (dn) { var kd = smMnt(el('smDr') ? el('smDr').value : d.daily_report.waktu_kirim); if (kd === null || d.tanda_daily_report.aktif) { dn.hidden = true; } else { dn.textContent = 'Nilai : ' + ciNilai(adaT2 ? (pn.t2 !== undefined ? pn.t2 : 50) : smNilaiTelat(kd - dr, pn)) + ' ➔ ' + (d.danton.nama || 'Danton'); dn.hidden = false; } }
  if (dn) {   // Index 573: keterangan penyebab nilai Danton turun
    var kt = el('smDrKet'), tampil = adaT2 && !dn.hidden;
    if (tampil && !kt) { var wd0 = dn.parentNode; wd0.insertAdjacentHTML('afterend', '<div class="m" id="smDrKet" style="margin-top:6px"></div>'); kt = el('smDrKet'); }
    if (kt) { kt.hidden = !tampil; if (tampil) { kt.textContent = tt('Nilai turun ke minimum karena ada Activity Report yang sudah dikirim tetapi belum dicentang direkap di Daily Report') + ': ' + t2n.join(', ') + '.'; } }
  }
  var an = el('smAdmNilai'), wd = d.waktu && d.waktu.waktu_dinilai;
  if (an) {   // Web 1159: setelah Approved tidak lagi tertulis "pratinjau"; yang menerima nilai resmi memakai nilai resmi
    var ok = d.status === 'APPROVED', res = ok && d.nilai && d.nilai.admin, teks = smAdmTeks(d, pn, adm, wd, ok, res);
    an.textContent = teks; an.hidden = !teks; }
}
function smAdmTeks(d, pn, adm, wd, ok, res) {
  if (!wd || !d.admin_harian.id || (ok && !res && d.hangus)) { return ''; }
  var mm = smMnt(String(wd).substring(11, 16)) + (String(wd).substring(0, 10) > d.tanggal ? 1440 : 0);
  return 'Nilai Submit : ' + ciNilai(res ? res.nilai : smNilaiTelat(mm - adm, pn)) + ' ➔ ' + (d.admin_harian.nama || 'Admin Harian') + (res ? '' : ' (' + tt(ok ? 'perkiraan dari waktu kirim' : 'pratinjau; nilai resmi dihitung saat Approve') + ')');
}
function smStatus(s) {
  var c = s.closest('.smItem'), run = s.value === 'RUNNING';
  Array.prototype.forEach.call(c.querySelectorAll('.smRun'), function (z) { z.style.display = run ? '' : 'none'; }); c.querySelector('.smNot').style.display = run ? 'none' : ''; var r4 = c.querySelector('.sm-r4'); if (r4 && c.getAttribute('data-j') === 'R') { r4.classList.toggle('smX', !run); }
  var db = c.querySelector('.smDlB'); if (db) { db.style.display = run ? '' : 'none'; }
  smHitung();
}
function smNilaiHtml(d) {   // Web 1191: satu kartu bersegmen (RKH, Activity Report, Daily Report, Admin Submission); isi laporan dibuka lewat pop up
  var n = d.nilai; if (!n) { return ''; }
  var nm = {}, semua = d.rencana.concat(d.tambahan); semua.forEach(function (x) { nm[x.ref] = x; });
  var TKET = {T1: 'tidak dikirim dan tidak direkap', T2: 'ada activity yang belum direkap di Daily Report (nilai minimum)', T3: 'Daily Report tidak dikirim'};
  var baris = function (judul, sub, v, tanda, telat) { return '<div class="nw-r' + (telat ? ' nw-t' : '') + '"><div class="grow"><span class="nw-j">' + esc(judul) + '</span><div class="m">' + esc(sub) + '</div>' + (tanda ? '<div class="m">' + esc(tanda) + '</div>' : '') + '</div><span class="nw-v">' + esc(v) + '</span></div>'; };
  var seg = function (judul, angka, isi) { return '<div class="nw-s"><div class="nw-h"><b>' + esc(judul) + '</b><b>' + esc(angka) + '</b></div>' + isi + '</div>'; };
  var lambat = function (o) { return o.telat ? ' · ' + tt('terlambat') + ' ' + durTeks(o.telat) : ''; };
  var tanda = function (o) { return o.tanda ? 'Tanda: ' + (TKET[o.tanda] || o.tanda) : ''; };
  var h = '<div class="kartu"><h3 class="lk1">' + esc(tt('Nilai waktu kirim')) + '</h3><p class="m">' + esc(tt('Dihitung saat Approve. 100 bila tepat waktu; turun sampai batas minimum bila terlambat.')) + '</p>';
  if (n.rkh) { h += seg('RKH', ciNilai(n.rkh.nilai), baris('Danton' + (d.danton.nama ? ' · ' + d.danton.nama : ''), 'kirim ' + (n.rkh.kirim || 'tidak disubmit') + ' · deadline ' + n.rkh.tenggat, ciNilai(n.rkh.nilai), '', false)); }
  var batal = semua.filter(function (x) { return x.status === 'NOT_RUN'; });
  if (n.ar.length || batal.length) {
    var rata = n.ar.length ? n.ar.reduce(function (t, a) { return t + Number(a.nilai); }, 0) / n.ar.length : null;
    h += seg('Activity Report (' + (n.ar.length + batal.length) + ')', rata === null ? '—' : tt('Rata-rata') + ' ' + ciNilai(Math.round(rata * 10) / 10), '<div class="nw-g">' + n.ar.map(function (a) {
      var x = nm[a.ref];
      return baris(a.nama, 'PIC ' + (x ? x.pic_nama : '—') + ' · kirim ' + (a.kirim || '—') + ' · deadline ' + a.tenggat + lambat(a), ciNilai(a.nilai), tanda(a), a.telat);
    }).join('') + batal.map(function (x) { return baris(x.sub || x.nama, tt('Tidak terlaksana') + ' · ' + tt('tidak dinilai'), '—', '', false); }).join('') + '</div>');
  }
  if (n.dr) { h += seg('Daily Report', ciNilai(n.dr.nilai), baris('Danton' + (d.danton.nama ? ' · ' + d.danton.nama : ''), 'kirim ' + (n.dr.kirim || '—') + ' · deadline ' + n.dr.tenggat + lambat(n.dr), ciNilai(n.dr.nilai), tanda(n.dr), n.dr.telat)); }
  if (n.admin) { h += seg('Admin Submission', ciNilai(n.admin.nilai), baris('Admin Harian' + (d.admin_harian.nama ? ' · ' + d.admin_harian.nama : ''), 'Submit ' + (n.admin.kirim || '—') + ' · deadline ' + n.admin.tenggat + lambat(n.admin), ciNilai(n.admin.nilai), n.admin.ket === 'TIDAK_SUBMIT' ? 'Tidak Submit' : '', n.admin.telat)); }
  return h + (d.status === 'APPROVED' && !d.hak.isi ? '<button type="button" class="s nw-btn" onclick="smLaporanDlg()">' + esc(tt('Lihat isi laporan')) + '</button>' : '') + '</div>';
}
function smAvOrang(o) { return o && o.id ? '<span class="sm-ao">' + fotoAvt(awalNama(o.nama), o) + '<b>' + esc(o.nama || '—') + '</b></span>' : '<b>—</b>'; }
function smLaporanDlg() {   // Web 1191: isi Activity Report dan Daily Report saat sudah Approved
  var d = SM.d; if (!d) { return; }
  dlg('<h3 class="dlg-bisa-x">' + esc(tt('Isi laporan')) + '</h3><div class="nw-isi"><h4>Activity Report (' + d.rencana.length + ')</h4>' + (d.rencana.length ? smKelompok(d.rencana, 'R', d, false) : '<p class="m">' + esc(tt('Tidak ada activity pada RKH Final.')) + '</p>') + '</div>' +
    (d.daily_report.ada_danton ? '<div class="nw-isi">' + smDrKartu(d, false, smAvOrang) + '</div>' : '') + '<button type="button" class="s" onclick="tutupDlg()">' + esc(tt('Tutup')) + '</button>');
}
function smDrKartu(d, edit, smAv) {
  var h2 = '';
    h2 += '<div class="kartu"><h3 class="sm-h lk1">Daily Report</h3><div class="sm-dp">' + smAv(d.danton) + '<span class="m">Danton</span></div>' + (edit && !d.tanda_daily_report.aktif ? '<div><label for="smDr">Waktu kirim Daily Report</label><input type="text" readonly class="jm-in" id="smDr" data-judul="Waktu kirim Daily Report" placeholder="--:--" onclick="jmBuka(this)" value="' + esc(d.daily_report.waktu_kirim) + '" oninput="SM.kotor=true"></div>' :
      '<p class="m">Deadline daily report: <b id="smDrDl" style="font-weight:inherit">' + esc(d.daily_report.tenggat) + '</b> WIB</p>') + '<div class="sm-dd">' + (edit && !d.tanda_daily_report.aktif ? '<span class="pill sm-dl" style="position:static;margin:0">Deadline daily report <b id="smDrDl">' + esc(d.daily_report.tenggat) + '</b> WIB</span>' : '<span class="pill sm-dl" style="position:static;margin:0">Waktu kirim <b>' + esc(d.daily_report.waktu_kirim || '—') + '</b>' + (d.daily_report.waktu_kirim ? ' WIB' : '') + '</span>') + ' <span class="pill p-ok" id="smDrNilai" style="position:static" hidden></span></div></div>';
  return h2;
}
function smGambar() {
  if (SJ.inl) { document.removeEventListener('keydown', sjEsc, true); SJ.inl = null; SJ.ed = null; SJ.seret = ''; var pj = el('smJamPop'); if (pj) { pj.remove(); } }   // pop up waktu ikut hilang bila form digambar ulang
  var d = SM.d, w = el('smWadah'); if (!w || !d || SM.mode !== 'form') { return; }
  SM.kotor = false; var dariSk = !!w.querySelector('.sk'); w.className = '';
  var edit = d.hak.isi, st = SM_STATUS[d.status] || ['p-off', d.status];
  var smAv = smAvOrang, ringkas = d.status === 'APPROVED' && !!d.nilai && !edit;   // Web 1191: Approved = Activity Report dan Daily Report digantikan kartu Nilai waktu kirim
  var perlu = d.status === 'REVISION' && edit && d.hak.pengisi === 'ADMIN_HARIAN' ? ' perlu' : '';
  var h = '<div id="smForm" class="sm-w" oninput="SM.kotor=true;smHitung();smOtomatis()" onchange="SM.kotor=true;smHitung();smOtomatis()">' +
    '<div class="kartu rk-k1 sm-k sm-top' + perlu + '">' + smKepala() + '' + '</div>';
  var kol = function (j, b, x) { return '<div class="sm-c"><div class="sm-cj"><span>' + esc(tt(j)) + '</span>' + (x || '') + '</div>' + b + '</div>'; };
  var br = function (l, v, id) { return '<div class="sm-br"><span>' + esc(tt(l)) + '</span><b' + (id ? ' id="' + id + '"' : '') + '>' + v + '</b></div>'; };
  var smPt = function (o, peran, svg) { return o && o.id ? '<div class="sm-pt"><span class="sm-pa">' + fotoAvt(awalNama(o.nama), o) + '<i class="sm-pb" aria-hidden="true">' + svg + '</i></span><span class="sm-pn"><b>' + esc(o.nama || '—') + '</b><span class="m">' + peran + '</span></span></div>' : ''; };
  var orang = '<div class="sm-org">' + smPt(d.admin_harian && d.admin_harian.id ? d.admin_harian : (d.admin_draft || d.admin_harian), 'Admin Harian' + (d.admin_harian && d.admin_harian.id ? '' : (d.admin_draft ? ' (draft)' : '')), '<svg viewBox="0 0 24 24"><path d="M9 4h6v3H9zM6 5.5h12V21H6z"/></svg>') + smPt(d.danton && d.danton.id ? d.danton : (d.danton_draft || d.danton), 'Danton' + (d.danton && d.danton.id ? '' : (d.danton_draft ? ' (draft)' : '')), '<svg viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/></svg>') + '</div>';
  if (!d.dibuka) { h += '<div class="kartu sm-rg">' + kol('Orang', orang) + '<div class="sm-c sm-cw"><p class="m" style="margin:0">' + esc(d.alasan_tutup) + '</p></div></div></div>'; w.innerHTML = h; smMasuk(dariSk); return; }
  var pt = '';
  d.catatan.forEach(function (c) { pt += '<div class="pita">' + esc(c) + '</div>'; });
  if (d.revisi_terakhir) { pt += '<div class="pita"><b>Dikembalikan (Revision ' + esc(d.revisi_terakhir.jenis) + ')</b>: ' + esc(d.revisi_terakhir.alasan) + '</div>'; }
  if (d.hak.isi && d.hak.pengisi === 'STAFF') { pt += '<div class="pita">Anda mengisi sebagai Staff (Mode Staff). Setelah Submit, Submission langsung disetujui otomatis.</div>'; }
  if (d.tanda_daily_report.aktif) { pt += '<div class="pita"><b>T3 · Daily Report tidak dikirim</b>: ' + esc(d.tanda_daily_report.alasan || '') + '</div>'; }
  if (pt) { h += '<div class="sm-ph">' + pt + '</div>'; }
  var dl = br('Activity Report terakhir', esc(d.tenggat.ar_terakhir), 'smDlAr') + (d.danton.id ? br('Daily Report', esc(d.tenggat.daily_report), 'smDlDr') : '') + (d.tenggat.admin ? br('Submit Admin Harian', esc(d.tenggat.admin), 'smDlAdm') : '');
  var wk = d.waktu.submit_pertama ? br('Submit pertama', esc(smWkt(d.waktu.submit_pertama))) + (d.waktu.submit_terakhir !== d.waktu.submit_pertama ? br('Submit terakhir', esc(smWkt(d.waktu.submit_terakhir))) : '') + (d.waktu.waktu_dinilai ? br('Waktu dinilai', esc(smWkt(d.waktu.waktu_dinilai))) : '') : br('Submit pertama', '—');
  if (d.planning) { wk += br('Planning accuracy', d.planning.akurasi === null ? '—' : esc(ciNilai(d.planning.akurasi)) + '%', 'smPlAk') + br('Unplanned', d.planning.unplanned === null ? '—' : esc(ciNilai(d.planning.unplanned)) + '%', 'smPlUn') ; }
  h += '<div class="kartu sm-rg">' + kol('Orang', orang) + kol('Deadline (WIB)', dl) + kol('Waktu dan Planning', wk + '<div class="m" id="smAdmNilai" hidden></div>', d.planning ? '<span class="pill sm-np" style="position:static;margin:0">' + esc(tt('Planning bukan komponen nilai.')) + '</span>' : '') + '</div>';
  if (edit) { h += '<div class="galat" id="smGalat"></div>'; }
  var kiri = '<div class="kartu sm-kiri"><h3 class="sm-h lk1">Activity Report (' + d.rencana.length + ')</h3>' + (d.rencana.length ? smKelompok(d.rencana, 'R', d, edit) : '<p class="m">Tidak ada activity pada RKH Final.</p>') + '</div>';
  var kanan = '', kanDr = '';
  if (d.daily_report.ada_danton) {
    kanDr += smDrKartu(d, edit, smAv);
  }
  if (edit || d.tambahan.length) {
    kanan = '<div class="kartu sm-tb' + (d.tambahan.length ? '' : ' sm-tb0') + '" id="smTamb"><h3 class="sm-h sm-hb lk1"><span>Aktivitas tambahan (' + d.tambahan.length + ')</span>' +
      (edit ? pjIb('tambah', 'Aktivitas tambahan', 'smTambahDlg()') : '') + '</h3>' + (d.tambahan.length ? smKelompok(d.tambahan, 'T', d, edit) : '') + '</div>';
  }
  kanan += kanDr;   // Index 559: Aktivitas tambahan di atas, Daily Report di bawah
  if (ringkas) { h += smNilaiHtml(d) + (d.tambahan.length ? kanan.substring(0, kanan.length - kanDr.length) : ''); }
  else { h += '<div class="sm-gr">' + kiri + (kanan ? '<div class="sm-kanan">' + kanan + '</div>' : '') + '</div>'; }
  h += '</div>';
  h += smTanda(d) + (ringkas ? '' : smNilaiHtml(d));
  if (d.riwayat && d.riwayat.length) {
    h += '<div class="kartu"><h3 class="lk1">Riwayat (' + d.riwayat.length + ')</h3><ol class="pj-tl">' + d.riwayat.map(function (r, ri) {   // Index 573: garis waktu seperti riwayat Project/Task
      var a = /^TANDA_(T1|T2|CABUT)$/.test(r.jenis) ? String(r.alasan).substring(String(r.alasan).indexOf('|') + 1) : r.alasan;
      var wn = r.jenis === 'ADMIN_HANGUS' ? ' tolak' : (/^(TANDA_|REVISION)/.test(r.jenis) ? ' act' : '');
      return '<li class="pj-te' + wn + (ri === d.riwayat.length - 1 ? ' pj-tlast' : '') + '"><div class="pj-tk"><i></i></div><div class="pj-tc"><b>' + esc(SM_RIWAYAT[r.jenis] || r.jenis) + '</b><div class="m">' + esc(smWkt(r.waktu)) + (r.pelaku_nama ? ' · ' + esc(r.pelaku_nama) : '') + '</div>' + (a ? '<div class="m">' + esc(a) + '</div>' : '') + '</div></li>'; }).join('') + '</ol></div>';
  }
  w.innerHTML = h; smMasuk(dariSk);
  smHitung();
  if (edit) { SM.sig = smSigForm(); }
}
// ----- mengumpulkan isian form -----
function smKumpul() {
  var d = SM.d, p = {tanggal: d.tanggal, versi: d.versi, rencana: [], tambahan: []};
  Array.prototype.forEach.call(document.querySelectorAll('#smWadah .smItem'), function (c) {
    var f = function (n) { return c.querySelector('[data-f="' + n + '"]'); }, j = c.getAttribute('data-j'), o = {};
    var st = f('status') ? f('status').value : 'RUNNING';
    if (j === 'R') { o.rkh_activity_id = c.getAttribute('data-ref'); o.status = st; }
    else { o.id = c.getAttribute('data-id'); if (c.getAttribute('data-usul') !== '1') { o.sub_id = c.getAttribute('data-sub'); } o.waktu_realisasi = c.getAttribute('data-wr') || ''; }
    if (st === 'NOT_RUN') { o.alasan_not_run = f('alasan') ? f('alasan').value : ''; }
    else {
      o.waktu_kirim = f('kirim') ? f('kirim').value : ''; o.menit_lembur = f('lembur') && f('lembur').value !== '' ? f('lembur').value : 0; o.pic_id = f('pic') ? f('pic').value : '';
      o.anggota_ids = Array.prototype.map.call(c.querySelectorAll('[data-f="agg"]:checked'), function (z) { return z.value; });
      if (f('ceklis')) { o.ceklis = f('ceklis').checked; }
    }
    (j === 'R' ? p.rencana : p.tambahan).push(o);
  });
  if (el('smDr')) { p.waktu_daily_report = el('smDr').value; }
  return p;
}
function smGalatDaftar(r) {
  var g = r.data && r.data.galat;
  return pesanHasil(r).teks + (g && g.daftar && g.daftar.length > 1 ? ' — ' + g.daftar.slice(0, 5).join('; ') : '');
}
function smTerima(r) {   // jawaban tulis OK: pakai form segar dari server
  delete SM.cache[SM.tgl];
  if (r.data && r.data.form) { SM.cache[SM.tgl] = r.data.form; SM.d = r.data.form; SM.kotor = false; smGambar(); smMuatDaftar(); } else { SM.kotor = false; smMuat(true); }
}
/* Simpan draf otomatis (seperti Peer): 1,8 detik setelah perubahan terakhir; hanya mengirim bila isi berubah; satu permintaan pada satu waktu; form tidak digambar ulang sehingga ketikan dan gulir tidak terganggu */
function smSv(st, teks) {   // keterangan di header, menggantikan sementara pil status: Menyimpan… / Tersimpan / Gagal menyimpan
  SM.svSt = st; try { smTombolSubmit(); } catch (e) { /* abaikan */ }   // Index 568: Submit diredupkan selama Menyimpan…
  var n = el('smSv'); if (!n) { return; } clearTimeout(SM.svT);
  var pil = document.querySelector('#smWadah .sm-hd .sm-st');
  if (!st) { n.className = 'pn-sv'; n.innerHTML = ''; if (pil) { pil.hidden = false; } return; }
  n.className = 'pn-sv pn-sv-' + st; n.innerHTML = '<i class="pn-ic" aria-hidden="true"></i><span>' + esc(teks) + '</span>'; if (pil) { pil.hidden = true; }
  if (st === 'ok') { SM.svT = setTimeout(function () { smSv(''); }, 3000); }
}
function smOtomatis() {
  var d = SM.d; if (!d || !d.dibuka || !d.hak || !d.hak.isi) { return; }
  clearTimeout(SM.tmr); smSv('menyimpan', tt('Menyimpan…')); SM.tmr = setTimeout(function () { smSimpanOto(); }, 1800);
}
function smSigForm() { var q = smKumpul(); delete q.versi; return JSON.stringify(q); }
function smSimpanOto() {
  clearTimeout(SM.tmr); SM.tmr = null;
  if (SM.jalan) { SM.ulang = true; return SM.janji; }
  var d = SM.d; if (!d || !el('smForm') || d.tanggal !== SM.tgl) { return Promise.resolve(); }
  var p = smKumpul(), q = JSON.parse(JSON.stringify(p)); delete q.versi; var sig = JSON.stringify(q), tg = SM.tgl;
  if (sig === SM.sig) { SM.kotor = false; smSv('ok', tt('Tersimpan')); return Promise.resolve(); }
  SM.jalan = true;
  SM.janji = (async function () {
    var r = await tulisAman('sub_simpan', smData(p));
    SM.jalan = false;
    if (tg !== SM.tgl || !el('smForm')) { return; }
    if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') {
      var f = r.data && r.data.form;
      if (f) { SM.cache[tg] = f; if (SM.d) { SM.d.versi = f.versi; } }
      SM.sig = sig; khPesan('smGalat', '');
      if (!SM.tmr && !SM.ulang) { SM.kotor = false; smSv('ok', tt('Tersimpan')); }
    } else if (r.kode_hasil === 'BERUBAH') {
      SM.kotor = false; SM.ulang = false; smSv(''); smMuat(true); toastKh('Form sudah diubah di tempat lain; dimuat ulang.'); return;
    } else { khPesan('smGalat', smGalatDaftar(r)); smSv('gagal', tt('Gagal menyimpan')); }
    if (SM.ulang) { SM.ulang = false; smSimpanOto(); }
  })();
  return SM.janji;
}
async function smSiapTulis() {   // sebelum Submit / tambah / hapus: hentikan penunda dan tunggu simpan otomatis yang sedang jalan, agar versi form tidak bentrok
  clearTimeout(SM.tmr); SM.tmr = null; SM.ulang = false;
  if (SM.jalan && SM.janji) { await SM.janji; }
}
function smGalatKeras() {   // Index 566: hal yang pasti ditolak server saat Submit (alasan tidak terlaksana, waktu kirim untuk yang sudah dicentang direkap, PIC); tombol Submit diredupkan dan menjelaskan alasannya
  var d = SM.d, w = el('smWadah'), out = []; if (!d || !w || !d.hak || !d.hak.isi) { return out; }
  Array.prototype.forEach.call(w.querySelectorAll('.smItem'), function (c) {
    var f = function (n) { return c.querySelector('[data-f="' + n + '"]'); }, j = c.getAttribute('data-j');
    if (j === 'T' && !c.getAttribute('data-sub') && c.getAttribute('data-usul') !== '1') { return; }
    var b = c.querySelector('.ak-t b'), nm = (b ? b.textContent : '') || 'Activity', run = f('status') ? f('status').value === 'RUNNING' : c.getAttribute('data-run') === '1';
    if (!run) { if (!(f('alasan') && f('alasan').value.trim())) { out.push(nm + ': ' + tt('alasan tidak terlaksana wajib diisi')); } }
    else {
      if (f('ceklis') && f('ceklis').checked && !smTanpaAr(c) && !(f('kirim') && f('kirim').value)) { out.push(nm + ': ' + tt('waktu kirim wajib diisi karena sudah dicentang direkap')); }
      if (f('pic') && !f('pic').value) { out.push(nm + ': ' + tt('PIC wajib diisi')); }
    }
  });
  return out;
}
function smCelahLokal() {   // Index 569: tebak celah T1/T2/T3 dari isi form agar peringatan langsung tampil tanpa menunggu server (server tetap yang memutuskan saat tombol di dialog ditekan)
  var d = SM.d, w = el('smWadah'), out = []; if (!d || !w || !d.hak || !d.hak.isi) { return out; }
  var ada = !!(d.daily_report && d.daily_report.ada_danton), dre = el('smDr'), dr = dre ? dre.value : '';
  Array.prototype.forEach.call(w.querySelectorAll('.smItem'), function (c) {
    var f = function (n) { return c.querySelector('[data-f="' + n + '"]'); }, j = c.getAttribute('data-j');
    if (j === 'T' && !c.getAttribute('data-sub') && c.getAttribute('data-usul') !== '1') { return; }
    var run = f('status') ? f('status').value === 'RUNNING' : c.getAttribute('data-run') === '1'; if (!run || smTanpaAr(c)) { return; }
    var kirim = f('kirim') ? f('kirim').value : '', ck = f('ceklis') ? f('ceklis').checked : false, tn = c.getAttribute('data-tanda') || '', jn = '';
    if (!kirim) { if (!ck) { jn = 'T1'; } } else if (ada && dr && !ck) { jn = 'T2'; }
    if (!jn || tn === jn) { return; }
    var b = c.querySelector('.ak-t b'), sub = (b ? b.textContent : '').replace(/^\d+\.\s*/, ''), gh = c.closest('.ak-g'), gn = gh && gh.querySelector('.ak-gh') ? gh.querySelector('.ak-gh').childNodes[1] : null;
    var lb = (gn ? gn.textContent + ' – ' : '') + sub, pc = f('pic'), pn = pc && pc.selectedOptions && pc.selectedOptions[0] ? pc.selectedOptions[0].text : (c.getAttribute('data-pic') || '');
    out.push({pesan: jn === 'T1' ? lb + ': Activity Report belum dikirim' + (pn ? ' oleh ' + pn : '') + ' (waktu kirim belum ada)' : lb + ': sudah dikirim PIC tetapi belum direkap di Daily Report Danton (ceklis verifikasi belum tercentang)', terbuka: true});
  });
  if (ada && !dr && !(d.tanda_daily_report && d.tanda_daily_report.aktif)) { out.push({pesan: 'Waktu kirim Daily Report belum ada: Danton belum mengirim Daily Report', terbuka: true}); }
  return out;
}
function smTombolSubmit() {
  var b = el('smKirimB'); if (!b) { return; }
  var g = smGalatKeras(); b.classList.toggle('mati', g.length > 0); b.setAttribute('aria-disabled', g.length > 0 ? 'true' : 'false');
  if (g.length) { b.title = tt('Belum dapat Submit') + ': ' + g[0] + (g.length > 1 ? ' (+' + (g.length - 1) + ')' : ''); } else { b.removeAttribute('title'); b.removeAttribute('data-tt'); }
}
function smKonfirmSubmit() {
  var gk = smGalatKeras();
  if (gk.length) { dlg('<h3>' + esc(tt('Belum dapat Submit')) + '</h3><p class="m">' + esc(tt('Lengkapi dulu hal berikut sebelum Submit:')) + '</p><ul class="m">' + gk.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul><button onclick="tutupDlg()">' + esc(tt('Kembali ke form')) + '</button>'); return; }
  var cl = smCelahLokal();
  if (cl.length) { smPeringatan({tahap: 1, daftar: cl, bisa_konfirmasi: true}, ''); return; }   // langsung tampilkan peringatan, tanpa dialog konfirmasi dan tanpa menunggu server
  dlg('<h3>Submit Submission?</h3><p class="m">' + (smStaffIsi() ? 'Waktu Submit memakai waktu sistem. Karena Anda Staff, Submission langsung disetujui (Approve otomatis) dan form terkunci.' : 'Waktu Submit memakai waktu sistem. Setelah Submit, form terkunci sampai Staff memutuskan Approve atau Revision.') + '</p><div class="galat" id="smGalatD"></div>' +
    '<button id="smKirimD" onclick="smKirim(false)">Submit sekarang</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
async function smKirim(follow, alasan) {
  var b = el('smKirimD'), sb = b ? sibukPasang_(b) : null;   // Index 642: tombol berputar (bukan sekadar mati) sejak diklik, juga selama menunggu simpan otomatis selesai; Batal dan X ikut dikunci
  try { return await smKirimIsi_(follow, alasan); } finally { if (sb) { sibukSelesai(sb); } }
}
async function smKirimIsi_(follow, alasan) {
  await smSiapTulis();
  var p = smData(smKumpul());
  if (follow) { p.follow_up = true; }
  if (alasan !== undefined) { p.konfirmasi_tanda = {alasan: alasan}; }
  var r = await tulisAman('sub_submit', p);
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { var ap = r.data && r.data.auto_approve, apg = r.data && r.data.auto_approve_gagal; tutupDlg(); smTerima(r); toastKh(ap ? 'Submission disubmit dan langsung disetujui.' : (apg ? 'Submission disubmit, tetapi Approve otomatis gagal: ' + apg + '. Setujui secara manual.' : 'Submission disubmit. Menunggu review Staff.')); return; }
  if (r.kode_hasil === 'BERUBAH') { tutupDlg(); SM.kotor = false; smMuat(true); toastKh('Form sudah diubah di tempat lain; dimuat ulang.'); return; }
  var per = r.data && r.data.galat && r.data.galat.peringatan;
  if (per) { SM.per = per; smPeringatan(per, (r.data && r.data.alasan) || ''); return; }
  var g = r.data && r.data.galat;
  dlg('<h3>Belum dapat disubmit</h3><p class="m">' + esc((r.data && r.data.alasan) || pesanHasil(r).teks) + '</p>' + (g && g.daftar && g.daftar.length ? '<ul class="m">' + g.daftar.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') +
    '<button onclick="tutupDlg()">Kembali ke form</button>');
}
function smPeringatan(per, alasanServer) {
  if (per.tahap === 2) {
    dlg('<h3>Konfirmasi tanda</h3><p class="m">Tanda berikut akan dipasang dan memengaruhi nilai. Staff akan diberi tahu dan dapat memeriksanya.</p>' +
      per.daftar.map(function (x) { return '<div class="baris" style="cursor:default;align-items:flex-start"><div class="grow"><b>' + esc(x.jenis + ' · ' + x.tanda_label) + '</b><div class="m">' + esc(x.label) + '</div><div class="m">Akibat: ' + esc(x.akibat) + '</div></div></div>'; }).join('') +
      '<label for="smAlasanT">Alasan <span>*</span></label><textarea id="smAlasanT" rows="3" maxlength="300" placeholder="Mis. sudah dihubungi lewat WhatsApp pukul …, tetapi laporan belum dikirim"></textarea>' +
      '<div class="galat" id="smGalatD">' + esc(alasanServer && alasanServer.indexOf('Alasan') === 0 ? alasanServer : '') + '</div><button id="smKirimD" onclick="smKonfirmasiTanda()">Konfirmasi dan Submit</button> <button class="s" onclick="tutupDlg()">Batal</button>');
    return;
  }
  dlg('<h3>Ada laporan yang belum lengkap</h3><p class="m">Hubungi Danton atau PIC (mis. lewat WhatsApp) untuk melengkapinya, lalu Submit lagi. Hanya bila memang tidak ada, Anda dapat menyatakan sudah follow up.</p>' +
    per.daftar.map(function (x) {
      return '<div class="baris" style="cursor:default;align-items:flex-start"><div class="grow"><b>' + esc(x.pesan) + '</b>' + (x.terbuka ? '' : '<div class="m">Konfirmasi tanda baru dapat dilakukan mulai pukul ' + esc(x.jendela_buka) + ' WIB.</div>') + '</div></div>'; }).join('') +
    (per.bisa_konfirmasi ? '' : '<div class="pita" style="margin-top:6px">' + esc(alasanServer || 'Jendela konfirmasi belum terbuka.') + '</div>') +
    '<div class="galat" id="smGalatD"></div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button onclick="tutupDlg()">Kembali ke form</button>' +
    (per.bisa_konfirmasi ? '<button class="s" id="smKirimD" onclick="smKirim(true)">Sudah saya follow up, tetapi belum dilengkapi</button>' : '') + '</div>');
}
function smKonfirmasiTanda() {
  var a = (el('smAlasanT').value || '').trim();
  if (!a) { khPesan('smGalatD', 'Alasan wajib diisi.'); return; }
  smKirim(true, a);
}
// ----- tambah aktivitas tambahan -----
/* ---------- CH-144: pemilih waktu realisasi aktivitas tambahan (tampilan dan cara pakai seperti pemilih waktu RKH: batang jam digeser, Mulai/Selesai dengan ‹ ›, sampai 3 sesi; tanpa batang ketersediaan orang) ---------- */
var SJ = {host: '', s: [], ed: null, cb: null, lo: 300, hi: 1380, seret: ''};
function sjParse(t) { return String(t || '').split(',').map(function (x) { var m = /^(\d{1,2}:\d{2})-(\d{1,2}:\d{2})$/.exec(x.trim()); return m ? [rkMenit(m[1]), rkMenit(m[2])] : null; }).filter(function (x) { return x && x[0] < x[1]; }); }
function sjTulis(s) { return s.map(function (x) { return rkJamTeks(x[0]) + '-' + rkJamTeks(x[1]); }).join(','); }
function sjTeks(t) { return sjParse(t).map(rkTeksRg).join(', '); }
function sjMulai(host, teks, cb) { SJ.host = host; SJ.s = sjParse(teks); SJ.cb = cb || null; SJ.ed = null; SJ.seret = ''; sjGambar(); }
function sjPersen(m) { return Math.max(0, Math.min(100, (m - SJ.lo) / (SJ.hi - SJ.lo) * 100)); }
function sjLangkah() { var l = (typeof RK !== 'undefined' && RK && RK.d && RK.d.pilihan && RK.d.pilihan.langkah) ? +RK.d.pilihan.langkah : 30; return l >= 5 && l <= 120 ? l : 30; }
function sjJamKerja() { return ((SM.d && SM.d.jam_kerja) || []).map(function (j) { return [rkMenit(j[0]), rkMenit(j[1])]; }).filter(function (j) { return !isNaN(j[0]) && !isNaN(j[1]) && j[0] < j[1]; }); }
function sjGambar() {   // daftar sesi (sama dengan form RKH): chip waktu + tambah waktu
  var w = el(SJ.host); if (!w) { return; }
  var s = SJ.s, h = '', kl = function (i) { return 'onclick="sjUbah(' + i + ')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){sjUbah(' + i + ');event.preventDefault();}"'; };
  var tambah = s.length < 3 ? '<button type="button" class="s ses-t" onclick="sjUbah(' + s.length + ')">＋ ' + esc(tt('Tambah waktu')) + '</button>' : '';
  var pil = SJ.host === 'smJamI' || SJ.host === 'smJamW';   // Index 578: di form Submission jam terpilih selalu berbentuk pil
  if (pil && !s.length) { h = '<div class="m" style="margin:4px 0">' + esc(tt('Belum ada waktu. Pilih jam mulai sampai selesai.')) + '</div>' + tambah; }
  else if (!s.length) { h = '<div class="rentang kosong" role="button" tabindex="0" ' + kl(0) + '>' + esc(tt('Pilih jam mulai sampai selesai')) + '</div>'; }
  else if (s.length === 1 && !pil) { h = '<div class="rentang" role="button" tabindex="0" ' + kl(0) + '>' + esc(rkTeksRg(s[0])) + '</div>' + tambah; }
  else {
    h = '<div class="ses-w">' + s.map(function (x, i) { return '<span class="ses-p"><button type="button" class="ses-e" aria-label="' + esc(tt('Ubah waktu')) + ' ' + (i + 1) + '" onclick="sjUbah(' + i + ')">' + esc(rkTeksRg(x)) + '</button><button type="button" class="ses-x2" aria-label="' + esc(tt('Hapus waktu')) + ' ' + (i + 1) + '" onclick="sjHapus(' + i + ')">✕</button></span>'; }).join('') + '</div>' + tambah;
  }
  w.innerHTML = h;
}
function sjUbah(i) {   // buka pemilih waktu (lembar dari bawah, sama dengan pemilih Waktu Kegiatan RKH)
  if (el('sjSheet')) { return; }
  var x = SJ.s[i], a = null, b = null, baru = false;
  if (x) { a = x[0]; b = x[1]; }
  else {
    baru = true;
    var bl = sjJamKerja().filter(function (j) { return !SJ.s.some(function (z) { return j[0] < z[1] && z[0] < j[1]; }); })[0];
    if (bl) { a = Math.max(SJ.lo, bl[0]); b = Math.min(SJ.hi, bl[1]); }
  }
  SJ.ed = {i: i, a: a, b: b, baru: baru}; SJ.seret = '';
  var jk = sjJamKerja(), judul = tt('Waktu realisasi'); if (SJ.s.length > 1 || i > 0) { judul += ' · ke-' + (i + 1); }
  var gt = jk.map(function (j) { var m1 = Math.max(j[0], SJ.lo), s1 = Math.min(j[1], SJ.hi); return m1 < s1 ? '<i class="g1" style="left:' + sjPersen(m1) + '%;width:' + (sjPersen(s1) - sjPersen(m1)) + '%"></i>' : ''; }).join('');
  var ax = ''; for (var t = SJ.lo; t <= SJ.hi; t += 60) { ax += '<span style="left:' + sjPersen(t) + '%">' + ('0' + Math.floor(t / 60)).slice(-2) + '</span>'; }
  var tg = SM.d && SM.d.tanggal ? khTgl(SM.d.tanggal) : '';
  var sh = document.createElement('div'); sh.id = 'sjSheet'; sh.className = 'rjs'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true');
  sh.innerHTML = '<div class="rj-c"><div class="ps-h"><div class="ps-top"><button type="button" aria-label="Tutup" onclick="sjBatal()">✕</button><button type="button" id="sjSimpan" onclick="sjSimpan()" disabled>Simpan</button></div>' +
    '<div class="ps-lbl">' + esc(judul) + '</div><div class="ps-r"><span id="sjR"></span> <span id="sjDur" class="rj-dur"></span></div></div>' +
    '<div class="rj-p"><div class="m">Jam kerja ' + esc(tg) + (tg ? ': ' : '') + (jk.length ? jk.map(function (j) { return esc(rkJamTeks(j[0]) + '–' + rkJamTeks(j[1])); }).join(', ') : 'libur') + '. Geser gagang atau ketuk batang.</div>' +
    '<div class="rj-st" id="sjSt"><div class="gt rj-gt">' + gt + '</div><div class="rj-bl" id="sjBl"></div><div class="rj-h" id="sjHa"><i></i></div><div class="rj-h" id="sjHb"><i></i></div></div>' +
    '<div class="gt-ax" aria-hidden="true">' + ax + '</div>' +
    '<div class="rj-f"><div><div class="rj-fl">Mulai</div><div class="rj-fb"><button type="button" aria-label="Mulai lebih awal" onclick="sjGeser(\'a\',-1)">‹</button><b id="sjFa">--:--</b><button type="button" aria-label="Mulai lebih lambat" onclick="sjGeser(\'a\',1)">›</button></div></div>' +
    '<div><div class="rj-fl">Selesai</div><div class="rj-fb"><button type="button" aria-label="Selesai lebih awal" onclick="sjGeser(\'b\',-1)">‹</button><b id="sjFb">--:--</b><button type="button" aria-label="Selesai lebih lambat" onclick="sjGeser(\'b\',1)">›</button></div></div></div>' +
    '<div id="sjChip" class="rj-chip"></div><div class="rj-i m" id="sjInfo" aria-live="polite"></div></div></div>';
  var hk = (SJ.inl && SJ.inl.isConnected) ? null : (el('dlg') && el('dlg').firstElementChild);   // lembar masuk ke dalam kotak dialog yang sedang terbuka: batas bawahnya = batas bawah kotak
  if (hk) { SJ.hk = hk; SJ.hkPos = hk.style.position; SJ.hkMin = hk.style.minHeight; hk.style.position = 'relative'; hk.style.minHeight = '620px'; var h3 = hk.querySelector('h3'); if (h3) { sh.style.top = (h3.offsetTop + h3.offsetHeight + 6) + 'px'; sh.style.borderRadius = '0 0 26px 26px'; } hk.appendChild(sh); }   // batas atas = di bawah judul dialog (judul tetap terlihat)
  else { SJ.hk = null; if (SJ.inl && SJ.inl.isConnected) { sh.className = 'rjs sjin'; SJ.inl.appendChild(sh); } else { sh.className = 'rjs sjs'; document.body.appendChild(sh); } }
  document.addEventListener('keydown', sjEsc, true);
  sh.addEventListener('mousedown', function (e) { if (e.target === sh) { sjBatal(); } });
  var st = el('sjSt');
  st.addEventListener('pointerdown', function (e) { e.preventDefault(); try { st.setPointerCapture(e.pointerId); } catch (x) {} sjTitik(e, true); });
  st.addEventListener('pointermove', function (e) { if (SJ.seret) { sjTitik(e, false); } });
  st.addEventListener('pointerup', function () { SJ.seret = ''; }); st.addEventListener('pointercancel', function () { SJ.seret = ''; });
  sjSegar();
}
function sjEsc(e) { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); sjBatal(); } }
function sjTutupSheet() {
  document.removeEventListener('keydown', sjEsc, true); var s = el('sjSheet'); if (s) { tutupAnim(s); } SJ.ed = null; SJ.seret = '';
  if (SJ.popClose) { var pc = SJ.popClose; SJ.popClose = null; pc(); }   // Index 579: pop up waktu ikut tertutup begitu Simpan/Batal
  var hk = SJ.hk, ps = SJ.hkPos, mn = SJ.hkMin; SJ.hk = null;
  if (hk) { setTimeout(function () { if (!el('sjSheet')) { hk.style.position = ps || ''; hk.style.minHeight = mn || ''; } }, 260); }
}
function sjHapus(i) { SJ.s.splice(i, 1); SJ.ed = null; sjGambar(); if (SJ.cb) { SJ.cb(sjTulis(SJ.s)); } }
function sjTitik(e, awal) {
  var st = el('sjSt'), ed = SJ.ed; if (!st || !ed) { return; }
  var L = sjLangkah(), r = st.getBoundingClientRect(), m = SJ.lo + (e.clientX - r.left) / r.width * (SJ.hi - SJ.lo); m = Math.round(m / L) * L; m = Math.max(SJ.lo, Math.min(SJ.hi, m));
  if (awal) {
    if (ed.a === null || ed.b === null) { ed.a = Math.min(m, SJ.hi - L); ed.b = Math.min(SJ.hi, ed.a + 60); SJ.seret = 'b'; }
    else { SJ.seret = Math.abs(m - ed.a) <= Math.abs(m - ed.b) ? 'a' : 'b'; }
  }
  if (SJ.seret === 'a') { ed.a = Math.min(m, ed.b - L); } else if (SJ.seret === 'b') { ed.b = Math.max(m, ed.a + L); }
  sjSegar();
}
function sjGeser(k, n) {
  var ed = SJ.ed, L = sjLangkah(); if (!ed || ed.a === null || ed.b === null) { return; }
  if (k === 'a') { ed.a = Math.max(SJ.lo, Math.min(ed.b - L, ed.a + n * L)); } else { ed.b = Math.min(SJ.hi, Math.max(ed.a + L, ed.b + n * L)); }
  sjSegar();
}
function sjPasang(a, b) { SJ.ed.a = a; SJ.ed.b = b; sjSegar(); }
function sjSemuaKerja() {   // "Seluruh jam kerja": semua blok jam kerja menjadi sesi (maks 3), lalu pemilih ditutup
  var bl = []; sjJamKerja().forEach(function (j) { var m1 = Math.max(j[0], SJ.lo), s1 = Math.min(j[1], SJ.hi); if (m1 < s1) { bl.push([m1, s1]); } });
  bl = bl.slice(0, 3); if (!bl.length) { return; }
  SJ.s = bl; sjTutupSheet(); sjGambar(); if (SJ.cb) { SJ.cb(sjTulis(SJ.s)); }
}
function sjSegar() {
  var ed = SJ.ed; if (!ed || !el('sjBl')) { return; }
  var a = ed.a, b = ed.b, ada = a !== null && b !== null, bl = el('sjBl'), ha = el('sjHa'), hb = el('sjHb');
  bl.style.display = ha.style.display = hb.style.display = ada ? '' : 'none';
  if (ada) { bl.style.left = sjPersen(a) + '%'; bl.style.width = (sjPersen(b) - sjPersen(a)) + '%'; ha.style.left = sjPersen(a) + '%'; hb.style.left = sjPersen(b) + '%'; }
  el('sjR').textContent = ada ? rkJamTeks(a) + ' – ' + rkJamTeks(b) : 'Pilih jam';
  var dur = ada ? (b - a) / 60 : 0; el('sjDur').textContent = ada ? '· ' + (dur === Math.floor(dur) ? dur : String(dur.toFixed(1)).replace('.', ',')) + ' ' + tt('jam') : '';
  el('sjFa').textContent = a !== null ? rkJamTeks(a) : '--:--'; el('sjFb').textContent = b !== null ? rkJamTeks(b) : '--:--';
  var urut = ['pertama', 'kedua', 'ketiga'], blok = [], ch = [];
  sjJamKerja().forEach(function (j) { var m1 = Math.max(j[0], SJ.lo), s1 = Math.min(j[1], SJ.hi); if (m1 < s1) { blok.push([m1, s1]); } });
  blok = blok.slice(0, 3);
  if (blok.length > 1) { blok.forEach(function (z, i) { ch.push(['Jam ' + urut[i] + ' · ' + rkJamTeks(z[0]) + '–' + rkJamTeks(z[1]), z[0], z[1]]); }); ch.push(['Seluruh jam kerja', 'semua', 'semua']); }
  else if (blok.length === 1) { ch.push(['Seluruh jam kerja · ' + rkJamTeks(blok[0][0]) + '–' + rkJamTeks(blok[0][1]), blok[0][0], blok[0][1]]); }
  var semuaOn = blok.length > 1 && SJ.s.length === blok.length && SJ.s.every(function (z, i) { return z[0] === blok[i][0] && z[1] === blok[i][1]; });
  el('sjChip').innerHTML = ch.map(function (c) {
    if (c[1] === 'semua') { return '<button type="button" class="chip' + (semuaOn ? ' on' : '') + '" onclick="sjSemuaKerja()">' + esc(c[0]) + '</button>'; }
    return '<button type="button" class="chip' + (a === c[1] && b === c[2] ? ' on' : '') + '" onclick="sjPasang(' + c[1] + ',' + c[2] + ')">' + esc(c[0]) + '</button>';
  }).join('');
  var tbr = ada ? SJ.s.filter(function (x, k) { return k !== ed.i && a < x[1] && x[0] < b; })[0] : null, info = '', galat = false;
  if (tbr) { galat = true; info = tt('Bertumpuk dengan waktu lain.') + ' (' + rkTeksRg(tbr) + ')'; }
  else if (!ada) { info = 'Ketuk batang atau geser gagang untuk memilih jam.'; }
  el('sjInfo').textContent = info; el('sjInfo').className = 'rj-i m' + (galat ? ' rf-bad' : ''); el('sjSimpan').disabled = !ada || !!tbr;
}
function sjSimpan() {
  var ed = SJ.ed; if (!ed || ed.a === null || ed.b === null) { return; }
  if (SJ.s.some(function (x, k) { return k !== ed.i && ed.a < x[1] && x[0] < ed.b; })) { return; }
  if (SJ.s[ed.i]) { SJ.s[ed.i] = [ed.a, ed.b]; } else { SJ.s.push([ed.a, ed.b]); }
  SJ.s.sort(function (p, q) { return p[0] - q[0]; }); sjTutupSheet(); sjGambar(); if (SJ.cb) { SJ.cb(sjTulis(SJ.s)); }
}
function sjBatal() { sjTutupSheet(); }
/* waktu realisasi pada kartu aktivitas tambahan */
function smWrPil(wr) {   // Index 579: jam terpilih tampil sebagai pil dengan x di dalam kolom (seperti lokasi di RKH); klik pil = ubah, x = hapus, klik area kosong = tambah
  var l = sjParse(wr);
  if (!l.length) { return '<span class="m smWrK">' + esc(tt('Pilih jam mulai sampai selesai')) + '</span>'; }
  return l.map(function (x, i) { return '<span class="ses-p"><button type="button" class="ses-e" aria-label="' + esc(tt('Ubah waktu')) + ' ' + (i + 1) + '" onclick="event.stopPropagation();smJamBuka(this,' + i + ')">' + esc(rkTeksRg(x)) + '</button><button type="button" class="ses-x2" aria-label="' + esc(tt('Hapus waktu')) + ' ' + (i + 1) + '" onclick="event.stopPropagation();smJamHapus(this,' + i + ')">✕</button></span>'; }).join('');
}
function smJamHapus(b, i) {
  var c = b.closest('.smItem'); if (!c) { return; }
  var l = sjParse(c.getAttribute('data-wr') || ''); l.splice(i, 1);
  c.setAttribute('data-wr', sjTulis(l)); smWrTampil(c); SM.kotor = true; smHitung(); smOtomatis();
}
function smJamBuka(btn, idx) {   // Index 579: langsung pemilih waktu (tanpa daftar). Layar lebar: pop up selebar kartu Aktivitas tambahan; layar sempit: lembar dari bawah
  var c = btn.closest('.smItem'); if (!c || el('sjSheet')) { return; }
  sjMulai('smJamH', c.getAttribute('data-wr') || '', function (t) { c.setAttribute('data-wr', t); smWrTampil(c); SM.kotor = true; smHitung(); smOtomatis(); });
  var i = idx === undefined ? SJ.s.length : idx;
  if (i >= 3) { toastKh(tt('Sampai 3 sesi dalam sehari.')); return; }
  SJ.inl = null; SJ.popClose = null;
  if (window.innerWidth >= 1100) {
    var tb = el('smTamb') || c, rr = tb.getBoundingClientRect(), rf = c.querySelector('.sm-wrb').getBoundingClientRect();
    var pop = document.createElement('div'); pop.id = 'smJamPop'; pop.className = 'sm-jp'; pop.setAttribute('role', 'dialog');
    pop.innerHTML = '<div class="sm-jpb" onclick="smJamInTutup()"></div><div class="sm-jpk" id="smJamPk"><div id="smJamIE"></div></div>';
    document.body.appendChild(pop);
    var pk = el('smJamPk'); pk.style.left = Math.max(8, rr.left) + 'px'; pk.style.width = Math.min(rr.width, window.innerWidth - 16) + 'px';
    pk.style.top = Math.max(8, Math.min(rf.top - 12, window.innerHeight - 600)) + 'px';
    SJ.inl = el('smJamIE'); SJ.popClose = function () { smJamPopLepas(); SJ.inl = null; };
  }
  sjUbah(i);
}
function smJamInTutup() {   // menutup pop up; waktu yang sedang diatur tetapi belum disimpan dibuang
  var f = SJ.popClose; SJ.popClose = null;
  if (SJ.ed) { sjTutupSheet(); }
  SJ.inl = null; SJ.ed = null;
  smJamPopLepas();
}
function smJamPopLepas() {   // Index 581: pop up waktu keluar dengan animasi, lalu dilepas (id dilepas dulu agar bisa dibuka lagi seketika)
  var w = el('smJamPop'); if (!w) { return; }
  var kurang = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (kurang) { w.remove(); return; }
  w.id = ''; w.classList.add('tutup'); setTimeout(function () { if (w.parentNode) { w.remove(); } }, 200);
}
function smJamKartu(btn) {
  var c = btn.closest('.smItem'); if (!c) { return; }
  dlg('<span class="dlg-bisa-x"></span><h3>' + esc(tt('Waktu realisasi')) + '</h3><p class="m">' + esc(tt('Opsional. Sampai 3 sesi dalam sehari.')) + '</p><div id="smJamW"></div><div class="galat" id="smGalatD"></div><div style="margin-top:12px"><button type="button" onclick="smJamKartuTutup()">' + esc(tt('Selesai')) + '</button></div>');
  sjMulai('smJamW', c.getAttribute('data-wr') || '', function (t) { c.setAttribute('data-wr', t); smWrTampil(c); SM.kotor = true; smHitung(); smOtomatis(); });
  SM.jamKartu = c;
  var dd = el('dlg'); if (dd) { dd.addEventListener('mousedown', function (e) { if (e.target === dd && !SJ.ed && !el('sjSheet')) { smJamKartuTutup(); } }); }   // klik di luar pop up menutup (Esc lewat tombol X dialog)
}
function smJamKartuTutup() { if (SJ.ed) { var g = el('smGalatD'); if (g) { g.textContent = tt('Simpan atau batalkan waktu yang sedang diatur dulu.'); } return; } tutupDlg(); SM.jamKartu = null; }
function smWrTampil(c) {
  var t = sjTeks(c.getAttribute('data-wr') || '');
  Array.prototype.forEach.call(c.querySelectorAll('.smWrH'), function (n) { n.textContent = t ? '(' + t + ')' : ''; });
  Array.prototype.forEach.call(c.querySelectorAll('.smWrT'), function (n) { n.innerHTML = smWrPil(c.getAttribute('data-wr') || ''); });
}

async function smTambahDlg() {
  var d = SM.d; if (!d) { return; }
  var ok = await rkKatalogSiap(); if (!ok) { toastKh('Katalog activity tim belum dapat dimuat. Coba lagi.'); return; }
  var kat = KAT.d;
  var mainOpsi = '<option value="">Pilih Main</option>' + kat.main.filter(function (m) { return m.status === 'ACTIVE'; }).map(function (m) { return '<option value="' + esc(m.id) + '">' + esc(m.nama) + '</option>'; }).join('') + '<option value="__BARU__">＋ Usulkan Main baru…</option>';
  var pic = '<option value="">' + esc(tt('Pilih PIC')) + '</option>' + (d.pilihan.anggota || []).map(function (a) { return '<option value="' + esc(a.id) + '">' + esc(a.nama) + '</option>'; }).join('');
  var agg = (d.pilihan.anggota || []).map(function (a) { return '<label style="display:flex;gap:8px;align-items:center;margin-top:4px"><input type="checkbox" style="width:auto" class="smTAgg" value="' + esc(a.id) + '"> ' + esc(a.nama) + '</label>'; }).join('');
  dlg('<h3>Aktivitas tambahan</h3><p class="m">Pekerjaan di luar RKH. Pilih Main dan Sub dari katalog, atau usulkan yang baru ' + (smStaffIsi() ? '(Anda Staff, jadi usulan langsung disetujui dan masuk katalog Anda; pilih Category-nya).' : 'untuk direview Staff (Submit tetap boleh; Staff memutuskan usulan sebelum Approve).') + '</p>' +
    '<label for="smTMain">Main activity</label><select id="smTMain" onchange="smTMainGanti()">' + mainOpsi + '</select>' +
    '<div id="smTMainBW" style="display:none"><label for="smTMainBaru">Nama Main baru</label><input id="smTMainBaru" maxlength="100"></div>' +
    '<div id="smTSubBox"><label for="smTSubIn">Sub activity</label><div id="smTSubSel">' + smTSubHtml('') + '</div></div>' +
    '<div id="smTU" style="display:none"><div id="smTCatW">' + (smStaffIsi() ? usulCatHtml('smTCat', 'smTCatBaru', '', '') : '') + '</div></div>' +
    '<label>' + esc(tt('Waktu realisasi')) + ' <span class="m">(' + esc(tt('opsional')) + ')</span></label><div id="smJamW"></div>' +
    '<label for="smTPic">PIC <span class="m">(' + esc(tt('opsional')) + ')</span></label><select id="smTPic">' + pic + '</select>' +
    '<details style="margin-top:8px"><summary class="m" style="cursor:pointer">' + esc(tt('Anggota')) + ' (' + esc(tt('opsional')) + ')</summary>' + agg + '</details>' +
    '<div class="galat" id="smGalatD"></div><button id="smKirimD" onclick="smTambahSimpan()">Tambahkan</button> <button class="s" onclick="tutupDlg()">Batal</button>');
  SM.tsubs = []; sjMulai('smJamW', '', null);
}
function smTMainGanti() {   // Main berganti: pilihan Sub dikosongkan (CH-165: semua Sub dalam satu aktivitas tambahan harus dari Main yang sama)
  var m = el('smTMain').value;
  SM.tsubs = []; el('smTSubSel').innerHTML = smTSubHtml(m); smTUsul(); smTSubGambar();
}
function smStaffIsi() { return !!(SM.d && SM.d.hak && SM.d.hak.isi && SM.d.hak.pengisi === 'STAFF'); }   // Index 627
function smTUsul() {   // blok usulan: nama Main baru bila Main baru; Category (Staff) hanya bila ada usulan Sub baru atau Main baru
  var m = el('smTMain').value, mb = m === '__BARU__', ada = (SM.tsubs || []).some(function (x) { return x.t === 'usul'; });
  el('smTU').style.display = (mb || ada) ? '' : 'none'; el('smTMainBW').style.display = mb ? '' : 'none'; el('smTCatW').style.display = (mb || ada) ? '' : 'none';
}
// ---- Index 660 (CH-165 tahap 3): pemilih Sub pada aktivitas tambahan, bergaya pil seperti form rencana; maksimal RK_MAKS_SUB, semua dari satu Main ----
function smTSubHtml(m) {
  if (!m) { return '<div class="m">Pilih Main activity dulu.</div>'; }
  var staff = smStaffIsi();
  return '<div class="lok-tw"><div class="lok-ti" onclick="var n=el(\'smTSubIn\');if(n){n.focus();}"><span class="lok-pl" id="smTSubC" role="group" aria-label="Sub terpilih"></span>' +
    '<input id="smTSubIn" type="text" maxlength="100" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="smTSubDd" oninput="smTSubCari()" onfocus="smTSubCari()" onblur="setTimeout(smTSubTutup,150)" onkeydown="smTSubKey(event)"></div>' +
    '<div class="lok-dd" id="smTSubDd" role="listbox" hidden></div></div>' +
    '<div class="m">' + (m === '__BARU__' ? 'Ketik nama Sub baru lalu tekan Enter; boleh lebih dari satu.' : 'Pilih dari daftar, atau ketik nama yang belum ada untuk mengusulkan Sub baru' + (staff ? ' (langsung masuk katalog Anda).' : ' (menunggu review Staff).')) + ' Maksimal ' + RK_MAKS_SUB + ' Sub.</div>';
}
function smTSubPil() { return (SM.tsubs || []).map(function (x) { return x.t === 'usul' ? {t: 'usul', v: x.v, nama: x.v, usul: true} : {t: 'id', v: x.v, nama: rkSubNamaId(x.v)}; }); }
function smTSubGambar() {
  var w = el('smTSubC'); if (!w) { return; }
  var pil = smTSubPil();
  w.innerHTML = pil.map(function (x, n) {
    return '<span class="lok-c on' + (x.usul ? ' tun' : '') + '">' + esc(x.nama) + (x.usul ? ' · usulan baru' : '') + '<button type="button" class="lok-x" aria-label="Hapus ' + esc(x.nama) + '" onmousedown="event.preventDefault()" onclick="smTSubHapus(' + n + ')">✕</button></span>';
  }).join('');
  var i = el('smTSubIn'); if (i) { i.placeholder = pil.length ? (pil.length < RK_MAKS_SUB ? '＋ Sub lain' : '') : (el('smTMain') && el('smTMain').value === '__BARU__' ? 'Ketik nama Sub baru' : 'Ketik atau pilih Sub activity'); }
  smTUsul(); smTSubCari(true);
}
function smTSubTutup() { var d = el('smTSubDd'); if (d) { d.hidden = true; } SM.tsubAktif = -1; var i = el('smTSubIn'); if (i) { i.setAttribute('aria-expanded', 'false'); } }
function smTSubCari(jagaTutup) {
  var i = el('smTSubIn'), d = el('smTSubDd'), m = el('smTMain') ? el('smTMain').value : ''; if (!i || !d) { return; }
  if (jagaTutup === true && document.activeElement !== i) { smTSubTutup(); return; }
  var pil = smTSubPil();
  if (pil.length >= RK_MAKS_SUB) { smTSubTutup(); return; }
  var tek = i.value.replace(/\s+/g, ' ').trim(), q = tek.toLowerCase(), pakai = {};
  pil.forEach(function (x) { if (!x.usul) { pakai[x.v] = true; } });
  var boleh = {}; ((SM.d && SM.d.pilihan && SM.d.pilihan.katalog) || []).forEach(function (k) { boleh[k.sub_id] = 1; });
  var semua = m === '__BARU__' ? [] : ((KAT.d && KAT.d.sub) || []).filter(function (x) { return x.main_id === m && boleh[x.id]; });
  var sisa = semua.filter(function (x) { return !pakai[x.id] && (!q || x.nama.toLowerCase().indexOf(q) >= 0); });
  sisa.sort(function (a, b) { var pa = a.nama.toLowerCase().indexOf(q) === 0 ? 0 : 1, pb = b.nama.toLowerCase().indexOf(q) === 0 ? 0 : 1; return pa - pb || (a.nama.toLowerCase() < b.nama.toLowerCase() ? -1 : 1); });
  var h = sisa.slice(0, 60).map(function (x) { return '<div class="lok-o" role="option" data-id="' + esc(x.id) + '" onmousedown="event.preventDefault();smTSubPilih(\'' + esc(x.id) + '\')">' + esc(x.nama) + '</div>'; }).join('');
  var persis = q && (semua.some(function (x) { return x.nama.toLowerCase() === q; }) || pil.some(function (x) { return x.usul && x.v.toLowerCase() === q; }));
  if (q && !persis) { h += '<div class="lok-o baru" role="option" data-baru="1" onmousedown="event.preventDefault();smTSubUsul()">+ Usulkan “' + esc(tek) + '” sebagai Sub baru</div>'; }
  if (!h) { smTSubTutup(); return; }
  d.innerHTML = h; d.hidden = false; ddLihat(d); i.setAttribute('aria-expanded', 'true'); SM.tsubAktif = q ? 0 : -1;
  if (q && d.firstChild) { d.firstChild.classList.add('on'); }
}
function smTSubPilih(id) {
  var i = el('smTSubIn'); SM.tsubs = SM.tsubs || [];
  if (SM.tsubs.length < RK_MAKS_SUB && !SM.tsubs.some(function (x) { return x.t === 'id' && x.v === id; })) { SM.tsubs.push({t: 'id', v: id}); }
  if (i) { i.value = ''; } khPesan('smGalatD', ''); smTSubGambar(); smTSubTutup(); if (i) { i.focus(); }
}
function smTSubUsul() {
  var i = el('smTSubIn'); if (!i) { return; }
  var teks = i.value.replace(/\s+/g, ' ').trim(); if (!teks) { return; }
  SM.tsubs = SM.tsubs || [];
  if (SM.tsubs.length < RK_MAKS_SUB && !SM.tsubs.some(function (x) { return x.t === 'usul' && x.v.toLowerCase() === teks.toLowerCase(); })) { SM.tsubs.push({t: 'usul', v: teks}); }
  i.value = ''; khPesan('smGalatD', ''); smTSubGambar(); smTSubTutup(); i.focus();
}
function smTSubHapus(n) { SM.tsubs.splice(n, 1); smTSubGambar(); var i = el('smTSubIn'); if (i) { i.focus(); } }
function smTSubKey(e) {
  var i = e.target, os = Array.prototype.slice.call(document.querySelectorAll('#smTSubDd .lok-o')), dd = el('smTSubDd');
  var tanda = function () { os.forEach(function (o, n) { o.classList.toggle('on', n === SM.tsubAktif); }); if (os[SM.tsubAktif]) { os[SM.tsubAktif].scrollIntoView({block: 'nearest'}); } };
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault(); if (dd && dd.hidden) { smTSubCari(); os = Array.prototype.slice.call(document.querySelectorAll('#smTSubDd .lok-o')); }
    if (!os.length) { return; }
    SM.tsubAktif = e.key === 'ArrowDown' ? Math.min(os.length - 1, SM.tsubAktif + 1) : Math.max(0, SM.tsubAktif - 1); tanda(); return;
  }
  if (e.key === 'Enter') { e.preventDefault(); if (os[SM.tsubAktif]) { var o = os[SM.tsubAktif]; if (o.getAttribute('data-baru')) { smTSubUsul(); } else { smTSubPilih(o.getAttribute('data-id')); } } return; }
  if (e.key === 'Escape') { if (dd && !dd.hidden) { e.stopPropagation(); smTSubTutup(); } return; }
  if (e.key === 'Backspace' && i.value === '' && i.selectionStart === 0 && i.selectionEnd === 0) {
    var pil = smTSubPil(), akhir = pil[pil.length - 1]; if (!akhir) { return; }
    e.preventDefault(); SM.tsubs.pop(); if (akhir.usul) { i.value = akhir.v; }
    smTSubGambar(); i.focus(); try { i.setSelectionRange(i.value.length, i.value.length); } catch (x) { /* abaikan */ }
  }
}
async function smTambahSimpan() {
  var m = el('smTMain').value, b = el('smKirimD'), pil = SM.tsubs || [];
  if (!m) { khPesan('smGalatD', 'Pilih Main.'); return; }
  if (!pil.length) { khPesan('smGalatD', 'Pilih atau ketik minimal satu Sub.'); return; }
  if (SJ.ed) { khPesan('smGalatD', 'Simpan atau batalkan waktu yang sedang diatur dulu.'); return; }
  await smSiapTulis();
  var p = smKumpul(), n = {};
  // Index 660 (CH-165 tahap 3): beberapa Sub dalam satu aktivitas tambahan; pil pertama = Sub utama, sisanya tambahan (katalog dan usulan boleh dicampur)
  var ids = pil.filter(function (x) { return x.t === 'id'; }).map(function (x) { return x.v; }), us = pil.filter(function (x) { return x.t === 'usul'; }).map(function (x) { return x.v; });
  if (ids.length) { n.sub_id = ids[0]; if (ids.length > 1) { n.sub_tambahan = ids.slice(1); } }
  if (us.length) {
    var u0 = ids.length ? 0 : 1; if (!ids.length) { n.usul_sub_nama = us[0]; }
    if (us.length > u0) { n.usul_sub_tambahan = us.slice(u0); }
    if (m === '__BARU__') {
      var mn = el('smTMainBaru').value.trim(); if (!mn) { khPesan('smGalatD', 'Isi nama Main baru.'); return; }
      n.usul_main_nama = mn;
    } else { n.usul_main_id = m; }
    if (!ids.length && !n.usul_sub_nama) { n.usul_sub_nama = us[0]; }
    if (smStaffIsi()) { var gc = usulCatAmbil('smTCat', 'smTCatBaru', n); if (gc) { khPesan('smGalatD', gc); return; } }
  } else if (m === '__BARU__') { khPesan('smGalatD', 'Main baru perlu minimal satu Sub baru.'); return; }
  var wr = sjTulis(SJ.s); if (wr) { n.waktu_realisasi = wr; }
  var pic = el('smTPic').value; if (pic) { n.pic_id = pic; }
  var ag = Array.prototype.map.call(document.querySelectorAll('#dlg .smTAgg:checked'), function (z) { return z.value; }); if (ag.length) { n.anggota_ids = ag; }
  p.tambahan.push(n);
  // Index 569: aktivitas tambahan langsung tampil (dengan ikon menyimpan) sementara data dikirim diam-diam; bila gagal, kartu dicabut dan alasan ditampilkan
  var tmp = smTambahSementara(m, '', n), data = smData(p);
  tutupDlg();
  var r = await tulisAman('sub_simpan', data);
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { smTambahBuang(tmp, true); smTerima(r); toastKh('Aktivitas tambahan disimpan.'); return; }
  smTambahBuang(tmp, false);
  if (r.kode_hasil === 'BERUBAH') { SM.kotor = false; smMuat(true); return; }
  toastKh(smGalatDaftar(r));
}
function smTambahSementara(m, v, n) {   // kartu sementara dari isian dialog; dicabut/diganti begitu server menjawab
  var d = SM.d, tb = el('smTamb'), w = el('smWadah'); if (!d || !tb) { return null; }
  var tx = function (id) { var e = el(id); return e && e.selectedOptions && e.selectedOptions[0] ? e.selectedOptions[0].text : ''; };
  var nm = (SM.tsubs || []).filter(function (x) { return x.t === 'id'; }).concat((SM.tsubs || []).filter(function (x) { return x.t === 'usul'; })).map(function (x) { return x.t === 'usul' ? x.v : rkSubNamaId(x.v); });
  var baru = (SM.tsubs || []).some(function (x) { return x.t === 'usul'; }), sub = rkSubGabung(nm), main = n.usul_main_nama || tx('smTMain');
  var ag = (n.anggota_ids || []).map(function (id) { var o = (d.pilihan.anggota || []).filter(function (z) { return z.id === id; })[0]; return o ? o.nama : ''; }).filter(Boolean);
  var it = {ref: 'tmp', id: '', sub_id: n.sub_id || '', sub: sub, nama: sub, main: main, category: '', um: 0, us: 0, jam_mulai: '', jam_selesai: '', dl_dasar: '', waktu_kirim: '', menit_lembur: 0, pic_id: n.pic_id || '', pic_nama: tx('smTPic') && n.pic_id ? tx('smTPic') : '', anggota_ids: n.anggota_ids || [], anggota_nama: ag, usul_sub_baru: !!baru, usul_main_baru: !!(n.usul_main_nama && !n.usul_main_id), status: 'RUNNING', alasan_not_run: '', tanda: '', tanda_label: '', ceklis: false, ceklis_label: '', menit_terlambat: 0, usulan_pending: !!baru, tenggat: '', waktu_realisasi: n.waktu_realisasi || ''};
  var t = document.createElement('div'); t.innerHTML = smKelompok([it], 'T', d, true);
  var g = t.firstChild, nm = g.querySelector('.ak-gh') ? g.querySelector('.ak-gh').childNodes[1].textContent : '', ada = null;
  Array.prototype.forEach.call(tb.querySelectorAll('.ak-g'), function (x) { var h = x.querySelector('.ak-gh'); if (h && nm && h.childNodes[1].textContent === nm) { ada = x; } });
  var kartu = g.querySelector('.smItem'); kartu.setAttribute('data-tmp', '1');
  var ib = kartu.querySelector('.ak-t .pj-ib'); if (ib) { ib.remove(); }
  kartu.querySelector('.ak-t').insertAdjacentHTML('beforeend', '<span class="pn-sv pn-sv-menyimpan smTmpSv"><i class="pn-ic"></i><span>' + esc(tt('Menyimpan…')) + '</span></span>');
  if (ada) { ada.appendChild(kartu); var gc = ada.querySelector('.ak-gc'); if (gc) { gc.textContent = ada.querySelectorAll('.smItem').length; } g = null; } else { tb.appendChild(g); }
  tb.classList.remove('sm-tb0');
  var th = tb.querySelector('.sm-h > span'); if (th) { th.textContent = 'Aktivitas tambahan (' + tb.querySelectorAll('.smItem').length + ')'; }
  if (w) { w.classList.add('smTunggu'); }
  return {kartu: kartu, grup: g};
}
function smTambahBuang(t, ok) {   // ok: server sudah menjawab OK (kartu akan digambar ulang dari data server); gagal: kartu sementara dicabut
  var w = el('smWadah'); if (w) { w.classList.remove('smTunggu'); }
  if (!t || ok) { return; }
  var tb = el('smTamb'), k = t.kartu, g = k.closest('.ak-g'); k.remove();
  if (g && !g.querySelector('.smItem')) { g.remove(); } else if (g) { var gc = g.querySelector('.ak-gc'); if (gc) { gc.textContent = g.querySelectorAll('.smItem').length; } }
  if (tb) { var n = tb.querySelectorAll('.smItem').length; if (!n) { tb.classList.add('sm-tb0'); } var th = tb.querySelector('.sm-h > span'); if (th) { th.textContent = 'Aktivitas tambahan (' + n + ')'; } }
}
async function smHapusTambahan(btn) {
  await smSiapTulis();
  var c = btn.closest('.smItem'), g = c.closest('.ak-g'); c.parentNode.removeChild(c);
  if (g) {   // Main yang tidak punya Sub lagi ikut hilang; jumlah dan nomor diperbarui langsung
    var sisa = g.querySelectorAll('.smItem').length;
    if (!sisa) { g.parentNode.removeChild(g); } else { var gc = g.querySelector('.ak-gc'); if (gc) { gc.textContent = sisa; } }
    var tb = el('smTamb'); if (tb) { Array.prototype.forEach.call(tb.querySelectorAll('.ak-g'), function (x, i) { var gn = x.querySelector('.ak-gn'); if (gn) { gn.textContent = (i + 1) + '.'; } }); var th = tb.querySelector('.sm-h > span'); if (th) { th.textContent = 'Aktivitas tambahan (' + tb.querySelectorAll('.smItem').length + ')'; } }
  }
  try { smPlanLive(); } catch (e) { /* abaikan */ }
  var p = smKumpul(); btn.disabled = true;
  var r = await tulisAman('sub_simpan', smData(p));
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { smTerima(r); toastKh('Aktivitas tambahan dihapus.'); return; }
  SM.kotor = false; smMuat(true); toastKh(pesanHasil(r).teks);
}
// ----- keputusan Staff -----
function smApproveDlg() {
  dlg('<h3>Approve Submission?</h3><p class="m">Nilai waktu kirim dihitung dan Submission dikunci. Periksa dulu tanda (bila ada) dan isinya.</p><div class="galat" id="smGalatD"></div>' +
    '<button id="smKirimD" onclick="smPutus(\'APPROVE\')">Approve</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
function smRevisiDlg() {
  dlg('<h3>Revision</h3><p class="m">Kembalikan Submission ke pengisi. Pilih jenis alasan:</p>' +
    '<label style="display:flex;gap:8px;align-items:flex-start;margin-top:6px"><input type="radio" name="smJenis" value="a" style="width:auto"> <span><b>(a) Catatan Admin keliru</b><br><span class="m">Waktu yang dinilai menjadi Submit berikutnya.</span></span></label>' +
    '<label style="display:flex;gap:8px;align-items:flex-start;margin-top:6px"><input type="radio" name="smJenis" value="b" style="width:auto"> <span><b>(b) Permintaan lain</b><br><span class="m">Waktu yang dinilai tetap Submit pertama.</span></span></label>' +
    '<label for="smAlasanR">Alasan <span>*</span></label><textarea id="smAlasanR" rows="3" maxlength="300"></textarea><div class="galat" id="smGalatD"></div>' +
    '<button id="smKirimD" onclick="smPutus(\'REVISION\')">Kembalikan</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
async function smPutus(k) {
  var b = el('smKirimD'), p = {tanggal: SM.d.tanggal, keputusan: k};
  if (k === 'REVISION') {
    var j = document.querySelector('input[name="smJenis"]:checked'), a = (el('smAlasanR').value || '').trim();
    if (!j) { khPesan('smGalatD', 'Pilih jenis alasan (a) atau (b).'); return; }
    if (!a) { khPesan('smGalatD', 'Alasan wajib diisi.'); return; }
    p.jenis = j.value; p.alasan = a;
  }
  if (b) { b.disabled = true; }
  var r = await tulisAman('sub_putus', smData(p));
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); smTerima(r); toastKh(k === 'APPROVE' ? 'Submission disetujui.' : 'Submission dikembalikan.'); return; }
  if (r.kode_hasil === 'BERUBAH') { tutupDlg(); smMuat(true); return; }
  khPesan('smGalatD', pesanHasil(r).teks); if (b) { b.disabled = false; }
}

Object.assign(KAMUS, {'PIC Staff: Activity Report tidak diwajibkan.': 'Staff PIC: Activity Report is not required.', 'Lihat isi laporan': 'View report content', 'Isi laporan': 'Report content', 'Rata-rata': 'Average', 'tidak dinilai': 'not scored', 'terlambat': 'late', 'Nilai waktu kirim': 'Submission time score'});
