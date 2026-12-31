/* TEMPS-Web | js/app/06-project-selesai.js | dipecah dari Index.html v860 (baris 5432-6069) | Web 861 | 7 Des 2026 */
/* ---------- T4.11 (Index 440): Penyelesaian Project: Laporan Akhir, perpanjangan, lampiran, status Nonaktif ---------- */
var PY = {id: '', lp: null, lm: null};
var PJ_LP_ST = {BELUM_DIAJUKAN: ['Belum diajukan', 'pn-k0'], DIAJUKAN: ['Menunggu review', 'pn-k1'], DIKEMBALIKAN: ['Dikembalikan', 'pn-k1'], DISETUJUI: ['Disetujui', 'pn-k2']};
var PJ_KEP = {MENUNGGU: ['Menunggu', 'pn-k1'], SETUJU: ['Setuju', 'pn-k2'], KEMBALI: ['Mengembalikan', 'pn-k1'], DITUTUP: ['Ditutup', 'pn-k0']};
var PJ_PB_ST = {DIAJUKAN: ['Menunggu persetujuan', 'pn-k1'], DISETUJUI: ['Disetujui', 'pn-k2'], DITOLAK: ['Ditolak', 'pn-k0']};
var PJ_PP_ST = {MENUNGGU: ['Menunggu', 'pn-k1'], DISETUJUI: ['Disetujui', 'pn-k2'], DITOLAK: ['Ditolak', 'pn-k0']};
var PJ_MIME_EXT = {pdf: 'application/pdf', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', csv: 'text/csv', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png'};
function pjQ(x) { return '\'' + esc(x) + '\''; }
function pjPeranTeks(id) { var t = ((PJ.det && PJ.det.tim) || []).filter(function (r) { return r.person_id === id && !r.berlaku_sampai; })[0]; return t ? ' (' + (t.peran === 'LEADER' ? 'Leader' : 'Member') + ')' : ''; }
function pjUk(b) { b = +b || 0; return b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' KB' : pjMb(b) + ' MB'; }
function pjMb(b) { var s = String(Math.round((+b || 0) / 1048576 * 10) / 10); return BAHASA === 'en' ? s : s.replace('.', ','); }
function pjChipX(tab, k) { var x = tab[k] || [k, 'pn-k0']; return '<span class="pn-chip ' + x[1] + '">' + esc(tt(x[0])) + '</span>'; }
function pjTgl(s) { s = String(s || '').slice(0, 10); return s.length === 10 ? pjTglK(s) + ' ' + s.slice(0, 4) : '–'; }
function pjLpBaris(k, v) { return '<div class="pj-r"><span class="m">' + esc(k) + '</span><span>' + v + '</span></div>'; }
function pjPyKerangka(n) { return skKartu(skB('40%', 20) + skB('90%', 12) + skB('100%', n || 48, ';border-radius:14px') + skB('70%', 12)); }
async function pjPyMuat() {
  var id = PJ.id, d0 = {project_id: id};
  if (PY.id !== id) { PY = {id: id, lp: null, lm: null}; }
  var kc = function (a) { var c = CA[caKunci(a, d0)]; return c && c.r && c.r.kode_hasil === 'OK' ? c.r.data : null; };
  if (!PY.lp && kc('proyek_laporan_info')) { PY.lp = kc('proyek_laporan_info'); }
  if (!PY.lm && kc('proyek_lampiran_daftar')) { PY.lm = kc('proyek_lampiran_daftar'); }
  pjPyGambar();
  var h = await Promise.all([ambil('proyek_laporan_info', d0), ambil('proyek_lampiran_daftar', d0)]);
  if (PJ.id !== id || !el('pjPyW')) { return; }
  var b = false;
  if (h[0].kode_hasil === 'OK' && JSON.stringify(h[0].data) !== JSON.stringify(PY.lp)) { PY.lp = h[0].data; b = true; }
  if (h[1].kode_hasil === 'OK' && JSON.stringify(h[1].data) !== JSON.stringify(PY.lm)) { PY.lm = h[1].data; b = true; }
  if (b) { pjPyGambar(); }
}
function pjPyGambar() { pjBawahGambar(); }
/* bagian bawah halaman Project: Lampiran (kiri) dan Laporan Akhir (kanan); kartu Riwayat menempel di bawah kolom yang lebih pendek supaya tidak ada ruang kosong */
/* Riwayat Project: aktivitas Laporan Akhir (diajukan, dikembalikan/disetujui oleh reviewer, permintaan dan keputusan perpanjangan deadline) */
function pjRwLaporan(lp) {
  var ev = [], tg = function (w, t) { return {t: String(w || t || '').slice(0, 10) || String(t || ''), w: String(w || t || '')}; };
  ((lp && lp.putaran) || []).forEach(function (r) {
    var sub = BAHASA === 'en' ? 'Submission #' + r.putaran : 'Submit ke-' + r.putaran, x = tg(r.waktu, r.tanggal_diajukan);
    ev.push({t: x.t, w: x.w, k: 'lap', judul: tt('Laporan Akhir diajukan'), isi: sub + ' · ' + (r.nama_berkas || '') + ' (' + pjUk(r.ukuran) + ')', oleh: tt('Diajukan oleh') + ' ' + (r.diajukan_oleh_nama || '–') + ' (Leader)', alasan: ''});
    (r.review || []).forEach(function (v) {
      if (v.keputusan !== 'SETUJU' && v.keputusan !== 'KEMBALI') { return; }   // MENUNGGU/DITUTUP bukan keputusan
      var ok = v.keputusan === 'SETUJU', y = tg(v.waktu, v.tanggal);
      ev.push({t: y.t, w: y.w, k: ok ? 'lap' : 'tolak', judul: tt(ok ? 'Laporan Akhir disetujui' : 'Laporan Akhir dikembalikan'), isi: sub, oleh: tt(ok ? 'Disetujui oleh' : 'Dikembalikan oleh') + ' ' + (v.nama || '–') + ' (Staff)', alasan: v.catatan || ''});
    });
  });
  ((lp && lp.pembaruan) || []).forEach(function (x) {
    var sub = (BAHASA === 'en' ? 'Update #' : 'Pembaruan ke-') + x.nomor, f = tg(x.waktu, x.tanggal_diajukan), isi = sub + ' · ' + (x.nama_berkas || '') + ' (' + pjUk(x.ukuran) + ')', st = x.peran === 'STAFF';
    ev.push({t: f.t, w: f.w, k: 'lap', judul: tt(st ? 'Laporan Akhir diperbarui' : 'Pembaruan Laporan Akhir diajukan'), isi: isi, oleh: tt(st ? 'Diperbarui oleh' : 'Diajukan oleh') + ' ' + (x.diajukan_oleh_nama || '–') + ' (' + (st ? 'Staff' : 'Leader') + ')', alasan: x.alasan || ''});
    if (!st && (x.status === 'DISETUJUI' || x.status === 'DITOLAK')) {
      var ok = x.status === 'DISETUJUI', y = tg(x.waktu_putusan, x.tanggal_putusan);
      ev.push({t: y.t, w: y.w, k: ok ? 'lap' : 'tolak', judul: tt(ok ? 'Pembaruan Laporan Akhir disetujui' : 'Pembaruan Laporan Akhir ditolak'), isi: isi, oleh: tt(ok ? 'Disetujui oleh' : 'Ditolak oleh') + ' ' + (x.pemutus_nama || '–') + ' (Staff)', alasan: x.catatan_putusan || ''});
    }
  });
  (lp && lp.perpanjangan || []).forEach(function (p) {
    var jn = tt(p.jenis === 'REVISI' ? 'revisi' : 'pengajuan'), x = tg(p.waktu, ''), isi = jn + ' · +' + p.hari + ' ' + tt('hari');
    ev.push({t: x.t, w: x.w, k: 'lap', judul: tt('Perpanjangan deadline diminta'), isi: isi, oleh: tt('Diminta oleh') + ' ' + (p.pemohon_nama || '–') + ' (Leader)', alasan: p.alasan || ''});
    if (p.status === 'DISETUJUI' || p.status === 'DITOLAK') {
      var ok = p.status === 'DISETUJUI', y = tg(p.waktu_putusan, p.tanggal_putusan);
      ev.push({t: y.t, w: y.w, k: ok ? 'lap' : 'tolak', judul: tt(ok ? 'Perpanjangan deadline disetujui' : 'Perpanjangan deadline ditolak'), isi: isi, oleh: tt(ok ? 'Disetujui oleh' : 'Ditolak oleh') + ' ' + (p.pemutus_nama || '–') + ' (Staff)', alasan: p.catatan_putusan || ''});
    }
  });
  return ev;
}
function pjScUjung(b) {
  if (!b) { return; }
  var m = b.scrollHeight - b.clientHeight > 6, u = b.scrollTop + b.clientHeight >= b.scrollHeight - 4, k = b.parentNode;
  if (k && k.classList) { k.classList.toggle('pj-fm', m); k.classList.toggle('pj-fu', u); }
}
function pjScAtur() {
  /* kartu yang diregangkan setinggi kartu sebelahnya: area gulir diperpanjang sampai tepi bawah kartu (efek putih pas di dasar kartu) */
  Array.prototype.forEach.call(document.querySelectorAll('.pj-sc'), function (b) {
    b.style.maxHeight = '';
    var k = b.parentNode, slack = k && k.getBoundingClientRect ? (k.getBoundingClientRect().bottom - 1) - b.getBoundingClientRect().bottom : 0;
    if (slack > 2 && b.scrollHeight > b.clientHeight + 6) { b.style.maxHeight = (b.clientHeight + slack) + 'px'; }
    pjScUjung(b);
  });
}
window.addEventListener('resize', function () { pjScAtur(); });
/* Index 768: tepi bawah bagian lengket yang sedang menempel (header, tab sub menu, judul grup, kartu judul); tooltip melayang tidak boleh menutupinya */
function tipBatasAtas() {
  var m = 0, h = document.querySelector('header'); if (h) { m = h.getBoundingClientRect().bottom; }
  document.querySelectorAll('#wsTab,.tb-wrap,.tab-lengket,.pj-lh,.rk-top,.sm-top,.dk-sec>.dk-gh,.kartu.pin,.kartu>.lk1,.rk-hd,.dfHead,.tim-atas').forEach(function (n) {
    var cs = getComputedStyle(n); if ((cs.position !== 'sticky' && cs.position !== 'fixed') || cs.visibility === 'hidden' || cs.display === 'none') { return; }
    var r = n.getBoundingClientRect(), st = parseFloat(cs.top);
    if (r.height > 0 && !isNaN(st) && Math.abs(r.top - st) <= 2 && r.bottom > m) { m = r.bottom; }
  });
  return Math.min(m, window.innerHeight * 0.6);
}
/* CH-244: SEMUA tooltip memakai satu gaya (seperti tombol di Gantt): elemen melayang (fixed) agar tidak terpotong tepi area gulir/dialog.
   Atribut title dipindah sementara ke data-tt saat disorot (agar tooltip bawaan peramban tidak muncul), lalu dikembalikan. */
(function () {
  var T = null, A = null, SEL = '[data-tip],[title],[data-tt]';
  function tip() { if (!T) { T = document.createElement('div'); T.id = 'pjTipF'; T.setAttribute('role', 'tooltip'); document.body.appendChild(T); } return T; }
  function cari(e) { var b = e.target && e.target.closest && e.target.closest(SEL); return b && !b.matches('iframe,option,optgroup,.bt-act,abbr') ? b : null; }   // .bt-act punya tooltip sendiri (gtTip)
  function pulih() { if (!A) { return; } var t = A.getAttribute('data-tt'); if (t !== null) { if (!A.getAttribute('title')) { A.setAttribute('title', t); } A.removeAttribute('data-tt'); } A = null; }
  function tampil(b) {
    var j = b.getAttribute('title'); if (j) { b.setAttribute('data-tt', j); b.removeAttribute('title'); if (!b.getAttribute('aria-label') && !b.textContent.trim()) { b.setAttribute('aria-label', j); } }
    A = b;
    var t = b.getAttribute('data-tt') || b.getAttribute('data-tip'); if (!t) { return; }
    var d = tip(); d.classList.remove('on'); d.textContent = t; d.style.left = '0px'; d.style.top = '0px';
    var r = b.getBoundingClientRect(), w = d.offsetWidth, h = d.offsetHeight, mn = document.querySelector('main'), ik = b.matches('.pj-ib');
    var kiri = (mn && mn.contains(b) ? mn.getBoundingClientRect().left : 0) + 8, x = Math.min(Math.max(kiri, ik ? r.right - w : r.left + r.width / 2 - w / 2), window.innerWidth - w - 8), y = r.bottom + 8;
    if (b.closest('.sm-wrb') || y + h > window.innerHeight - 8) { y = r.top - h - 8; }   /* tombol jam Waktu realisasi: tooltip di atas supaya tidak menutupi isian di bawahnya */
    var bt = mn && mn.contains(b) ? tipBatasAtas() : 0; if (y < bt + 4) { y = Math.min(r.bottom + 8, window.innerHeight - h - 8); if (y < bt + 4) { y = bt + 4; } }   /* Index 768: tidak pernah menutupi header/tab yang menempel */
    d.style.left = x + 'px'; d.style.top = y + 'px'; d.classList.add('on');
  }
  function sembunyi() { if (T) { T.classList.remove('on'); } }
  document.addEventListener('mouseover', function (e) { var b = cari(e); if (b !== A) { pulih(); sembunyi(); } if (b) { tampil(b); } });
  document.addEventListener('mouseout', function (e) { if (A && !(e.relatedTarget && A.contains(e.relatedTarget))) { pulih(); sembunyi(); } });
  document.addEventListener('focusin', function (e) { var b = cari(e); if (b && b.matches(':focus-visible')) { pulih(); tampil(b); } });
  document.addEventListener('focusout', function () { pulih(); sembunyi(); });
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('button,a,input,select')) { sembunyi(); } }, true);
  window.addEventListener('scroll', sembunyi, true);
})();
/* Index 534: kartu yang bisa digulir. Saat isinya habis digulir, gulir yang sama berhenti sejenak (tidak menggulir halaman); gulir berikutnya melanjutkan menggulir halaman di posisi kursor yang sama */
(function () {
  var G = {el: null, dir: 0, last: 0, hold: 0, pass: false};
  function gulirEl(n, dy) {
    while (n && n !== document.body && n !== document.documentElement && n.nodeType === 1) {
      var o = getComputedStyle(n).overflowY;
      if ((o === 'auto' || o === 'scroll') && n.scrollHeight > n.clientHeight + 2 && n.clientHeight < window.innerHeight * 0.85) { return n; }
      n = n.parentNode;
    }
    return null;
  }
  document.addEventListener('wheel', function (e) {
    if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaY) < Math.abs(e.deltaX) || !e.deltaY) { return; }
    var el = gulirEl(e.target); if (!el) { return; }
    var dir = e.deltaY > 0 ? 1 : -1, habis = dir > 0 ? el.scrollTop + el.clientHeight >= el.scrollHeight - 1 : el.scrollTop <= 0;
    var now = Date.now(), gap = now - G.last; G.last = now;
    if (!habis) { G.el = null; return; }
    if (G.el !== el || G.dir !== dir || gap > 600) { G.el = el; G.dir = dir; G.hold = now + 380; G.pass = false; }
    if (G.pass) { return; }
    if (now < G.hold) { e.preventDefault(); return; }
    G.pass = true;
  }, {passive: false});
})();
/* CH-244: tanda Tetap Leader/Member (ditandai, batas diubah, dibatalkan) */
function pjRwTetap(d) {
  var tgl = function (x) { return x ? pjTglK(x) + ' ' + x.slice(0, 4) : '–'; };
  return ((d && d.riwayat_tetap) || []).map(function (e) {
    var nm = e.peran === 'LEADER' ? 'Leader' : 'Member', batal = e.jenis === 'BATAL', ubah = e.jenis === 'UBAH';
    return {t: String(e.waktu || '').slice(0, 10), w: String(e.waktu || ''), k: batal ? 'tolak' : 'tl', judul: tt(batal ? 'Tetap ' + nm + ' dibatalkan' : ubah ? 'Batas tetap ' + nm + ' diubah' : 'Ditandai tetap ' + nm),
      isi: (e.nama || '–') + ' · ' + (ubah ? tgl(e.lama) + ' ' + tt('diubah menjadi') + ' ' + tgl(e.sampai) : tt('s.d.') + ' ' + tgl(e.sampai)), oleh: tt(batal ? 'Dibatalkan oleh' : ubah ? 'Diubah oleh' : 'Ditandai oleh') + ' ' + (e.oleh_nama || '–') + ' (Staff)', alasan: e.alasan || ''};
  });
}
/* Riwayat lampiran (Index 466): lampiran ditambah/dihapus tampil di Riwayat Project (data dari server: lm.riwayat) */
function pjRwLampiran(lm) {
  return (lm.riwayat || []).map(function (e) {
    var hapus = e.jenis === 'HAPUS', w = String(e.waktu || ''), nama = e.lampiran === 'BERKAS' ? e.nama : tt('Tautan');
    return {t: w.slice(0, 10), w: w, k: hapus ? 'lamph' : 'lamp', judul: tt(hapus ? 'Lampiran dihapus' : 'Lampiran ditambah'), isi: e.judul + ' · ' + tt(e.kategori) + ' (' + nama + ')' + (!hapus && e.activity ? ' · ' + e.activity : ''),
      oleh: e.oleh_nama ? tt(hapus ? 'Dihapus oleh' : 'Ditambah oleh') + ' ' + e.oleh_nama + pjPeranTeks(e.oleh) : '', alasan: hapus ? (e.alasan || '') : ''};
  });
}
function pjBawahGambar() {
  var w = el('pjPyW'); if (!w) { return; }
  var d = PJ.det || {}, ok = PY.id === PJ.id, lp = ok ? PY.lp : null, lm = ok ? PY.lm : null, perluLp = d.status === 'READY_FOR_COMPLETION' || d.status === 'COMPLETED';
  var arsip = typeof pjArsip === 'function' && pjArsip(); if (arsip) { lm = arPjLampiran(lm); lp = arPjLaporan(lp); }   // CH-242
  var L = lm ? pjLmHtml(lm) : pjPyKerangka(48), R = lp ? pjLpHtml(lp) : (perluLp ? pjPyKerangka(90) : '');
  var rwSemua = arsip ? [] : (PJ.rw && PJ.rw.length ? PJ.rw : []).concat(pjRwTetap(d)).concat(lp ? pjRwLaporan(lp) : []).concat(lm ? pjRwLampiran(lm) : []);
  var rw = rwSemua.length ? '<div class="kartu pj-wide" id="pjRwK"><div class="pn-st"><h2>' + esc(tt('Riwayat Project')) + '</h2></div>' + pjRiwayatHtml(rwSemua) + pjRwTombol() + '</div>' : '';
  w.innerHTML = '<div class="pj-cl" id="pjCL">' + L + '</div><div class="pj-cl" id="pjCR">' + R + '</div>';
  if (rw) { w.insertAdjacentHTML('beforeend', rw); pjSeimbang(); }
  pjScAtur(); if (typeof tkCdMulai === 'function') { tkCdMulai(); }
}
var PJ_PROG_AWAL = 30;
function pjRinciHtml(e) {
  if (!e.rinci || !e.rinci.length) { return ''; }
  var v = function (x) { return x === '' || x === null || x === undefined ? tt('kosong') : String(x); };
  return '<details class="pj-dt"><summary>' + esc(tt('Rincian')) + ' (' + e.rinci.length + ')</summary><ul>' + e.rinci.map(function (r) {
    return '<li><b>' + esc(r.activity) + '</b> · ' + esc(pjTglK(r.minggu)) + ': ' + esc(v(r.lama)) + ' ' + esc(tt('menjadi')) + ' ' + esc(v(r.baru)) + '</li>';
  }).join('') + (e.lebih > 0 ? '<li class="m">' + esc(tt('dan')) + ' ' + e.lebih + ' ' + esc(tt('lainnya')) + '</li>' : '') + '</ul></details>';
}
function pjRwSemua() { PJ.rwSemua = !PJ.rwSemua; var k = el('pjRwK'); if (k) { k.querySelector('.pj-tl').outerHTML = pjRiwayatHtml(PJ.rw); var b = k.querySelector('.pj-rws'); if (b) { b.outerHTML = pjRwTombol(); } } }
function pjRwTombol() { var n = (PJ.rw || []).filter(function (e) { return e.k === 'prog'; }).length; return n > PJ_PROG_AWAL ? '<button type="button" class="s pj-rws" onclick="pjRwSemua()">' + esc(PJ.rwSemua ? tt('Sembunyikan') : tt('Tampilkan semua Update Progress') + ' (' + n + ')') + '</button>' : '<span class="pj-rws" hidden></span>'; }
function pjRiwayatHtml(ev) {
  var np = 0;
  var u = ev.map(function (e, i) { return {e: e, i: i}; }).sort(function (a, b) { return (b.e.t || '').localeCompare(a.e.t || '') || (b.e.w || '').localeCompare(a.e.w || '') || a.i - b.i; }).map(function (x) { return x.e; })
    .filter(function (e) { if (e.k !== 'prog') { return true; } np++; return PJ.rwSemua || np <= PJ_PROG_AWAL; });
  var grup = [], idx = {};
  u.forEach(function (e) { var t = /^\d{4}-\d{2}-\d{2}$/.test(e.t) ? e.t : ''; if (!Object.prototype.hasOwnProperty.call(idx, t)) { idx[t] = grup.length; grup.push({t: t, ev: []}); } grup[idx[t]].ev.push(e); });
  return '<ol class="pj-tl">' + grup.map(function (g, gi) {
    var tg = g.t ? pjTglK(g.t) + ' ' + g.t.slice(0, 4) : '–';
    return '<li class="pj-dg"><div class="pj-dgt">' + esc(tg) + '</div><ol class="pj-dgl">' + g.ev.map(function (e, ei) {
      var akhir = gi === grup.length - 1 && ei === g.ev.length - 1;
      return '<li class="pj-te ' + esc(e.k) + (akhir ? ' pj-tlast' : '') + '"><div class="pj-tk"><i></i></div><div class="pj-tc"><b>' + esc(e.judul) + '</b><div>' + esc(e.isi) + '</div>' + (e.oleh ? '<div class="m">' + esc(e.oleh) + '</div>' : '') + (e.alasan ? '<div class="m pj-ww">' + esc(tt('Alasan')) + ': ' + esc(e.alasan) + '</div>' : '') + pjRinciHtml(e) + '</div></li>';
    }).join('') + '</ol></li>';
  }).join('') + '</ol>';
}
/* Riwayat selalu selebar layar di bawah Lampiran dan Laporan Akhir (tinggi keduanya disamakan lewat CSS) */
function pjSeimbang() { var w = el('pjPyW'), k = el('pjRwK'); if (w && k && k.parentNode !== w) { w.appendChild(k); } }
(function () { var t = null; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { if (el('pjCL')) { pjSeimbang(); } }, 150); }); })();
function pjLpRepoHtml(lp) {   // Web 1132: bukan anggota tim; hanya versi Laporan Akhir yang sudah disetujui
  var v = lp.versi, h = '<div class="kartu"><div class="pn-st"><h2>' + esc(tt('Laporan Akhir')) + '</h2><span class="grow"></span>' + (v ? pjChipX(PJ_LP_ST, 'DISETUJUI') : '') + '</div>';
  if (!v) { return h + '<p class="m">' + esc(tt('Belum ada Laporan Akhir yang disetujui.')) + '</p></div>'; }
  var fn = v.jenis === 'PEMBARUAN' ? 'pjPb' : 'pjLp';
  return h + '<div class="pj-ww"><b>' + esc(v.nama_berkas) + '</b><div class="m">' + esc(pjUk(v.ukuran) + (v.tanggal ? ' · ' + pjTgl(v.tanggal) : '')) + '</div></div><div class="pj-ab">' +
    pjIb('lihat', 'Lihat', fn + 'Lihat(' + (+v.nomor) + ',this)') + pjIb('simpan', 'Unduh Laporan Akhir', fn + 'Unduh(' + (+v.nomor) + ',this)') + '</div></div>';
}
function pjLmRepoHtml(lm) {   // Web 1132: hanya daftar (judul, kategori, Activity); tanpa berkas, tautan, atau aksi
  var h = '<div class="kartu"><div class="pn-st"><h2>' + esc(tt('Lampiran')) + '</h2></div><p class="m">' + esc(tt('Hanya daftar. Isi lampiran hanya dapat dibuka oleh tim Project.')) + '</p>';
  if (!(lm.lampiran || []).length) { return h + '<p class="m">' + esc(tt('Belum ada lampiran.')) + '</p></div>'; }
  h += '<div class="pj-sc" onscroll="pjScUjung(this)">';
  lm.lampiran.forEach(function (x) {
    h += '<div class="pj-rd"><div class="pj-rv" style="padding-left:0"><b class="pj-ww">' + esc(x.judul) + '</b><span class="pn-chip pn-k0 pj-rva">' + esc(tt(x.kategori)) + '</span>' + (x.activity ? '<div class="m">' + esc(x.activity) + '</div>' : '') + '</div></div>';
  });
  return h + '</div></div>';
}
function pjLpHtml(lp) {
  if (lp.hanya_lihat) { return pjLpRepoHtml(lp); }
  var d = PJ.det || {}, a = lp.aksi || {}, bt = lp.batas, h = '', pp = lp.perpanjangan || [], rs = (lp.putaran || []).slice().reverse(), sdhBaris = false;
  if (!(d.status === 'READY_FOR_COMPLETION' || d.status === 'COMPLETED' || rs.length || pp.length)) { return ''; }
  h += '<div class="kartu"><div class="pn-st"><h2>' + esc(tt('Laporan Akhir')) + '</h2><span class="grow"></span>' + pjChipX(PJ_LP_ST, lp.status_laporan) + (a.perbarui ? pjIb('impor', 'Perbarui Laporan Akhir', 'pjPbBuka()', true) : '') + '</div>';
  if (lp.butuh_leader && d.status === 'READY_FOR_COMPLETION') { h += '<div class="pj-bn">' + esc(tt('Project butuh Leader. Laporan Akhir tertahan sampai Staff menunjuk Leader baru.')) + '</div>'; }
  if (bt && bt.fase === 'REVIEW') { h += '<p class="m">' + esc(tt('Laporan sedang direview; hitungan deadline berhenti.')) + '</p>'; }
  else if (bt && bt.batas) {
    var tk = bt.tingkat === 'TERLAMBAT_BERAT' ? 'Terlambat berat' : bt.tingkat === 'TERLAMBAT' ? 'Terlambat' : '';
    h += (!bt.dijeda ? tkCdHtml(bt.batas) : '') + pjLpBaris(tt(bt.fase === 'REVISI' ? 'Deadline revisi' : 'Deadline pengajuan'), esc(pjTgl(bt.batas)) + (tk ? ' <span class="pn-chip pj-tlt">' + esc(tt(tk)) + ' · ' + esc(String(bt.hari_lewat)) + ' ' + esc(tt('hari')) + '</span>' : '') + (bt.dijeda ? ' <span class="m">(' + esc(tt('dijeda')) + ')</span>' : ''));
  }
  if (lp.ditandai_berubah) { h += '<div class="pj-wn" role="status"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l9.5 17h-19z"/><path d="M12 10v4M12 17.5v.01"/></svg><span>' + esc(tt('Isi Project berubah setelah laporan diajukan.')) + '</span></div>'; }
  /* Index 466: satu garis waktu: pengajuan (Submit) dan pembaruan digabung, TERBARU di atas dan disorot; perpanjangan deadline di bawahnya. Semua berada di area gulir (maks. 2 baris lampiran) dengan efek putih di bawah. */
  var ent = [], tl = function (kls, isi) { return '<li class="pj-lte ' + kls + '"><div class="pj-ltk"><i></i></div><div class="pj-ltc">' + isi + '</div></li>'; };
  rs.forEach(function (r) {
    var sx = '<div class="pj-rd"><div class="pj-mq"><div class="pj-mt"><b>' + esc(BAHASA === 'en' ? 'Submission #' + r.putaran : 'Submit ke-' + r.putaran) + '</b> ' + pjChipX(PJ_LP_ST, r.status) + '<!--baru-->' + pjSub([esc(r.nama_berkas)], esc(pjUk(r.ukuran) + ' · ' + r.diajukan_oleh_nama + ' (Leader) · ' + pjTgl(r.tanggal_diajukan)), r.nama_berkas) + '</div><div class="pj-mr"><div class="pj-a">' +
      pjIb('lihat', 'Lihat', 'pjLpLihat(' + (+r.putaran) + ',this)') + pjIb('simpan', 'Unduh Laporan Akhir', 'pjLpUnduh(' + (+r.putaran) + ',this)') + '</div></div></div>';
    (r.review || []).forEach(function (v) {
      var aks = '';   // tombol keputusan sejajar dengan baris reviewer yang menunggu keputusan (rapi: nama, status, tombol)
      if (v.saya && v.keputusan === 'MENUNGGU' && a.putuskan) { aks = pjIb('revisi', 'Kembalikan laporan', 'pjLpKembaliBuka()') + ((d.aksi_status || []).indexOf('KEMBALI_ON_PROGRESS') >= 0 ? pjIb('batalSelesai', 'Kembalikan ke Berjalan', 'pjKembaliJalanBuka()') : '') + pjIb('selesai', 'Setujui', 'pjLpSetujuBuka()', true); sdhBaris = true; }
      sx += '<div class="pj-rv"><span>' + esc(v.nama) + '</span>' + pjChipX(PJ_KEP, v.keputusan) + (aks ? '<span class="pj-a pj-rva">' + aks + '</span>' : '') + (v.catatan ? '<div class="m pj-ww">' + esc(tt('Catatan')) + ' : ' + esc(v.catatan) + '</div>' : '') + '</div>';
    });
    ent.push({w: String(r.tanggal_diajukan || ''), n: +r.putaran || 0, k: 'lsb', perlu: false, html: sx + '</div>'});
  });
  (lp.pembaruan || []).forEach(function (x) {
    var tunggu = x.status === 'DIAJUKAN' && a.perbarui_putuskan, pengaju = x.diajukan_oleh_nama + ' (' + (x.peran === 'STAFF' ? 'Staff' : 'Leader') + ')';
    var sx = '<div class="pj-rd"><div class="pj-mq"><div class="pj-mt"><b>' + esc(BAHASA === 'en' ? 'Update #' + x.nomor : 'Pembaruan ke-' + x.nomor) + '</b> ' + pjChipX(PJ_PB_ST, x.status) + '<!--baru-->' + (tunggu ? ' <span class="pn-chip pn-k1">' + esc(tt('Perlu tindakan')) + '</span>' : '') +
      pjSub([esc(x.nama_berkas)], esc(pjUk(x.ukuran) + ' · ' + pengaju + ' · ' + pjTgl(x.tanggal_diajukan)), x.nama_berkas) + '<div class="m pj-ww">' + esc(x.alasan) + '</div>' +
      '</div><div class="pj-mr">' +
      (x.aktif ? '<span class="pn-chip pn-k2">' + esc(tt('Versi aktif')) + '</span>' : '') + '<div class="pj-a">' +
      pjIb('lihat', 'Lihat', 'pjPbLihat(' + (+x.nomor) + ',this)') + pjIb('simpan', 'Unduh Laporan Akhir', 'pjPbUnduh(' + (+x.nomor) + ',this)') +
      (tunggu ? pjIb('keluarkan', 'Tolak', "pjPbPutuskanBuka('TOLAK')") + pjIb('selesai', 'Setujui', "pjPbPutuskanBuka('SETUJU')", true) : '') + '</div></div></div>' +
      (x.catatan_putusan ? '<div class="pj-rv"><span>' + esc(x.pemutus_nama || '–') + '</span><span class="pn-chip ' + (x.status === 'DITOLAK' ? 'pn-k1' : 'pn-k2') + '">' + esc(tt(x.status === 'DITOLAK' ? 'Ditolak' : 'Setuju')) + '</span><div class="m pj-ww">' + esc(tt('Catatan')) + ' : ' + esc(x.catatan_putusan) + '</div></div>' : '') + '</div>';
    ent.push({w: String(x.tanggal_diajukan || ''), n: +x.nomor || 0, k: 'pb', perlu: tunggu, html: sx});
  });
  ent.sort(function (p, q) { return q.w.localeCompare(p.w) || (q.k === 'pb' ? 1 : 0) - (p.k === 'pb' ? 1 : 0) || q.n - p.n; });
  var cnt = '';
  if (ent.length) {
    cnt += '<ol class="pj-ltl">' + ent.map(function (e, i) {
      return tl(e.k + (i === 0 ? ' baru' : '') + (e.perlu ? ' perlu' : ''), e.html.replace('<!--baru-->', i === 0 ? ' <span class="pn-chip pn-k2">' + esc(tt('Terbaru')) + '</span>' : ''));
    }).join('') + '</ol>';
  }
  if (pp.length) {
    cnt += '<h3 class="pj-sh">' + esc(tt('Perpanjangan deadline')) + '</h3><ol class="pj-ltl">' + pp.slice().reverse().map(function (p) {
      return tl('pp', '<div class="pj-mq"><div class="pj-mt"><b>' + esc(tt(p.jenis === 'REVISI' ? 'Revisi' : 'Pengajuan')) + ' · +' + esc(String(p.hari)) + ' ' + esc(tt('hari')) + '</b> ' + pjChipX(PJ_PP_ST, p.status) + '<div class="m pj-1" title="' + esc(p.alasan) + '">' + esc(p.alasan) + ' · ' + esc(p.pemohon_nama) + (p.catatan_putusan ? ' · ' + esc(p.catatan_putusan) : '') + '</div></div>' +
        (p.status === 'MENUNGGU' && a.perpanjangan_putuskan ? '<div class="pj-a">' + pjIb('keluarkan', 'Tolak', 'pjPpPutuskanBuka(' + pjQ(p.id) + ',\'TOLAK\')') + pjIb('selesai', 'Setujui', 'pjPpPutuskanBuka(' + pjQ(p.id) + ',\'SETUJU\')', true) + '</div>' : '') + '</div>');
    }).join('') + '</ol>';
  }
  if (cnt) { h += '<div class="pj-sc" onscroll="pjScUjung(this)">' + cnt + '</div>'; }
  var tb = '';
  if (a.ajukan) { tb += pjIb(lp.status_laporan === 'DIKEMBALIKAN' ? 'revisi' : 'impor', lp.status_laporan === 'DIKEMBALIKAN' ? 'Ajukan revisi' : lp.dipimpin_staff ? 'Unggah Laporan Akhir' : 'Ajukan Laporan Akhir', 'pjLpAjukanBuka()', true); }
  if (a.perpanjangan_ajukan) { tb += pjIb('kalenderPena', 'Minta perpanjangan', 'pjPpAjukanBuka()'); }
  if (!sdhBaris && (d.aksi_status || []).indexOf('KEMBALI_ON_PROGRESS') >= 0) { tb += pjIb('batalSelesai', 'Kembalikan ke Berjalan', 'pjKembaliJalanBuka()'); }
  if (!sdhBaris && a.putuskan) { tb += pjIb('revisi', 'Kembalikan laporan', 'pjLpKembaliBuka()') + pjIb('selesai', 'Setujui', 'pjLpSetujuBuka()', true); }
  if (tb) { h += '<div class="pj-ab">' + tb + '</div>'; }
  if (!rs.length && !pp.length && !tb && d.status === 'READY_FOR_COMPLETION') { h += '<p class="m">' + esc(tt(lp.dipimpin_staff ? 'Belum ada Laporan Akhir. Unggah satu berkas PDF untuk menyelesaikan Project.' : 'Belum ada Laporan Akhir. Leader mengajukannya dalam bentuk satu berkas PDF.')) + '</p>'; }
  return h + '</div>';
}
/* baris keterangan satu baris: bagian panjang (nama berkas/tautan) dipotong dengan …, sisanya tetap utuh */
function pjSub(panjang, sisa, penuh) { return '<div class="pj-ln m"><span class="pj-fn" title="' + esc(penuh || '') + '">' + panjang.join('') + '</span><span class="pj-rs"> · ' + sisa + '</span></div>'; }
// Link Drive yang seharusnya sudah disalin (CH-284..287) tetapi masih link asli.
function pjLmBelumSalin(x, st) { return (st === 'COMPLETED' || st === 'READY_FOR_COMPLETION') && x.jenis === 'TAUTAN' && !x.dari_tautan && /^https:\/\/(drive|docs)\.google\.com\//i.test(x.alamat || ''); }
async function pjLmSalin(b) {   // CH-288
  var id = PJ.id, teks = b.textContent; b.disabled = true; b.textContent = tt('Menyalin… bisa sampai 2 menit');
  var r = await tulisAman('proyek_lampiran_salin', {project_id: id});
  if (r.kode_hasil !== 'OK' && r.kode_hasil !== 'SUDAH_TERCATAT') { b.disabled = false; b.textContent = teks; dlg('<h3>' + esc(tt('Lanjutkan salin')) + '</h3><p>' + esc(pesanHasil(r).teks) + '</p><button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>'); return; }
  var d = r.data || {}, belum = d.belum || [];
  PY = {id: '', lp: null, lm: null}; pjSesudah('proyek_lampiran_salin', {project_id: id}, r);
  dlg('<h3 class="dlg-bisa-x">' + esc(tt('Hasil penyalinan')) + '</h3><p>' + (+d.disalin || 0) + ' ' + esc(tt('link tersalin.')) + '</p>' + (belum.length ? '<ul>' + belum.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') + (d.lanjut ? '<p class="m">' + esc(tt('Sisanya dilanjutkan di belakang layar. Cek lagi beberapa menit.')) + '</p>' : ''));
}
function pjLmHtml(lm) {
  if (lm.hanya_lihat) { return pjLmRepoHtml(lm); }
  var k = lm.kuota || {}, ada = (lm.lampiran || []).length, st = (PJ.det || {}).status, h = '<div class="kartu"><div class="pn-st"><h2>' + esc(tt('Lampiran')) + '</h2><span class="grow"></span>' +
    (lm.bisa_tambah ? pjIb('tautan', 'Tambah tautan', "pjLmBuka('TAUTAN')") + pjIb('impor', 'Unggah berkas', "pjLmBuka('BERKAS')", true) : '') + '</div>';
  if (lm.bisa_tambah || k.terpakai > 0) { h += '<div class="pj-kt' + (k.peringatan ? ' w' : '') + '"><i style="width:' + Math.min(100, +k.persen || 0) + '%"></i></div><p class="m">' + pjMb(k.terpakai) + ' / ' + pjMb(k.batas) + ' MB' + (k.peringatan ? ' · ' + esc(tt('Kuota hampir penuh.')) : '') + '</p>'; }
  if (!lm.bisa_tambah) { h += '<p class="m">' + esc(tt(st === 'COMPLETED' ? 'Project sudah selesai; lampiran tidak dapat ditambah.' : st === 'INACTIVE' ? 'Project nonaktif; lampiran tidak dapat ditambah.' : 'Hanya anggota Project Team dan Staff pemilik yang dapat menambah lampiran.')) + '</p>'; }
  if (!ada) { return h + '<p class="m">' + esc(tt('Belum ada lampiran.')) + '</p></div>'; }
  var belum = lm.lampiran.filter(function (x) { return pjLmBelumSalin(x, st); }).length;
  if (belum) { h += '<div class="pita" role="status">' + belum + ' ' + esc(tt('link Drive belum disalin ke folder Project.')) + (lm.bisa_salin ? ' <button type="button" id="pjSalinBtn" onclick="pjLmSalin(this)">' + esc(tt('Lanjutkan salin')) + '</button>' : '') + '</div>'; }
  else if ((st === 'COMPLETED' || st === 'READY_FOR_COMPLETION') && lm.lampiran.some(function (x) { return x.dari_tautan; })) { h += '<p class="m" role="status">✓ ' + esc(tt('Semua link Drive sudah disalin ke folder Project.')) + '</p>'; }
  h += '<div class="pj-sc" onscroll="pjScUjung(this)"><div class="pj-lg">';
  (lm.lampiran || []).forEach(function (x) {
    var berkas = x.jenis === 'BERKAS', nama = berkas ? x.nama_berkas : x.alamat, ext = berkas ? (pjEkstensi(x.nama_berkas) || 'file').toUpperCase() : 'LINK', pg = ((x.pengunggah || {}).nama || '') + pjPeranTeks((x.pengunggah || {}).id), tg = pjTgl(x.dibuat_pada) + (x.activity ? ' · ' + x.activity : '');
    h += '<div class="pj-lt"><div class="pj-lth"><span class="pj-ex' + (berkas ? '' : ' l') + '">' + esc(ext) + '</span><span class="pn-chip pn-k0">' + esc(tt(x.kategori)) + '</span></div>' +
      '<div class="pj-1" title="' + esc(x.judul) + '"><b>' + esc(x.judul) + '</b></div><div class="pj-1 m" title="' + esc(nama) + '">' + esc(nama) + '</div><div class="pj-1 m">' + esc((berkas ? pjUk(x.ukuran) + ' · ' : '') + pg) + '</div>' + (x.dari_tautan ? '<div class="m">✓ ' + esc(tt('Salinan dari link Drive. Pemilik asli boleh menutup lagi akses link-nya.')) + '</div>' : pjLmBelumSalin(x, st) ? '<div class="m" role="note"><b>⚠ ' + esc(tt('Belum disalin.')) + '</b> ' + esc(tt('Jangan tutup akses link-nya.')) + '</div>' : '') + '<div class="pj-1 m" title="' + esc(tg) + '">' + esc(tg) + '</div><div class="pj-a">' +
      (berkas ? pjIb('lihat', 'Lihat', 'pjLmLihat(' + pjQ(x.id) + ',this)') + pjIb('simpan', 'Unduh', 'pjLmUnduh(' + pjQ(x.id) + ',this)') : pjIb('lihat', 'Lihat', 'pjLmLihatTautan(' + pjQ(x.id) + ')') + pjIb('tautan', 'Buka tautan', 'pjLmTautan(' + pjQ(x.id) + ')')) +
      (x.bisa_hapus ? pjIb('hapus', 'Hapus lampiran', 'pjLmHapusBuka(' + pjQ(x.id) + ')') : '') + '</div></div>';
  });
  h += '</div></div>';
  return h + '</div>';
}
/* ---------- unduh / unggah ---------- */
var PV = {nama: '', blob: null, url: ''}, PV_LIB = null;
var PDFJS_URL = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js', PDFJS_W = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
function pjB64Blob(b64, tipe) { var s = atob(b64), n = s.length, u = new Uint8Array(n); for (var i = 0; i < n; i++) { u[i] = s.charCodeAt(i); } return new Blob([u], {type: tipe}); }
function pjInfoDlg(judul, teks) { dlg('<h3>' + esc(judul) + '</h3><p class="m">' + esc(teks) + '</p><button type="button" onclick="tutupDlg()">' + esc(tt('Tutup')) + '</button>'); }
async function pjAmbilBerkas(aksi, data, btn) {
  var r;
  try { r = await panggil(aksi, data, {batasMs: 170000, tanpaUlang: true}); } catch (e) { r = {kode_hasil: 'GALAT_JARINGAN', data: {alasan: e.message}}; }
  return r;
}
/* Cache berkas di memori (isi lampiran dan putaran Laporan tidak pernah berubah): buka ulang atau unduh setelah pernah dimuat = seketika, tanpa memanggil server. Dibersihkan saat keluar. Batas 60 MB; yang paling lama dibuang dulu. */
var PV_CACHE = {}, PV_URUT = [], PV_PDF = {}, PV_BATAS = 60 * 1024 * 1024;
function pvKunci(aksi, data) { return aksi + '|' + String(data.project_id || '') + '|' + String(data.lampiran_id || (data.pembaruan ? 'u' + data.pembaruan : data.putaran) || ''); }
function pvSimpan(k, nama, blob) {
  if (PV_CACHE[k]) { return; }
  PV_CACHE[k] = {nama: nama, blob: blob}; PV_URUT.push(k);
  var tot = function () { return PV_URUT.reduce(function (t, x) { return t + ((PV_CACHE[x] && PV_CACHE[x].blob.size) || 0); }, 0); };
  while (PV_URUT.length > 1 && tot() > PV_BATAS) { var d = PV_URUT.shift(); delete PV_CACHE[d]; delete PV_PDF[d]; }
}
async function pjBlobBerkas(aksi, data, btn) {   // {ok, nama, blob, kunci} atau {ok:false, r}
  var k = pvKunci(aksi, data);
  if (PV_CACHE[k]) { return {ok: true, nama: PV_CACHE[k].nama, blob: PV_CACHE[k].blob, kunci: k}; }
  var r = await pjAmbilBerkas(aksi, data, btn);
  if (r.kode_hasil !== 'OK') { return {ok: false, r: r}; }
  var nama = r.data.nama_berkas || 'berkas', blob = pjB64Blob(r.data.isi_base64, r.data.tipe_mime || 'application/octet-stream');
  pvSimpan(k, nama, blob);
  return {ok: true, nama: nama, blob: blob, kunci: k};
}
async function pjUnduhBerkas(aksi, data, btn) {
  var b = await pjBlobBerkas(aksi, data, btn);
  if (!b.ok) { pjInfoDlg(tt('Tidak dapat mengunduh'), pesanHasil(b.r).teks); return; }
  pjEkUnduh(b.blob, b.nama);
}
var PV_TK = 0, PV_TM = 0;
/* WEB 1156: pratinjau seperti sertifikat (pemilik 22 Des): jendela langsung muncul dengan bilah proses; isi menyusul. Ditutup sebelum siap = dibatalkan (berkas tetap masuk cache). */
async function pjLihatBerkas(aksi, data, btn) {
  if (PV_CACHE[pvKunci(aksi, data)]) { var c = await pjBlobBerkas(aksi, data); PV_TK++; pjPvBuka(c.nama, c.blob, c.kunci); return; }
  var tk = ++PV_TK, p = 0; clearInterval(PV_TM);
  dlg(pjPvKepala(tt('Pratinjau')) + '<div class="pj-pv" id="pvMuat" data-tk="' + tk + '" style="text-align:center;padding:10px 0 4px"><div class="ml-bar" role="progressbar" aria-label="' + esc(tt('Menyiapkan pratinjau…')) + '" style="margin:6px auto"><i id="pvBar"></i></div><div class="ml-t">' + esc(tt('Menyiapkan pratinjau…')) + '</div></div>');
  var dd = el('dlg'); if (dd) { dd.classList.add('pj-pvd'); }
  PV_TM = setInterval(function () { var i = el('pvBar'); if (!i) { clearInterval(PV_TM); return; } p += (92 - p) * 0.08; i.style.width = p.toFixed(1) + '%'; }, 300);
  var b = await pjBlobBerkas(aksi, data);
  var w = el('pvMuat'), d = el('dlg');
  if (tk !== PV_TK || !w || !d || d.classList.contains('keluar') || w.getAttribute('data-tk') !== String(tk)) { return; }   // ditutup atau sudah diganti pratinjau lain
  clearInterval(PV_TM);
  if (!b.ok) { tutupDlg(true); pjInfoDlg(tt('Tidak dapat membuka'), pesanHasil(b.r).teks); return; }
  pjPvBuka(b.nama, b.blob, b.kunci);
}
function pjPbUnduh(n, b) { pjUnduhBerkas('proyek_laporan_unduh', {project_id: PJ.id, pembaruan: n}, b); }
function pjPbLihat(n, b) { pjLihatBerkas('proyek_laporan_unduh', {project_id: PJ.id, pembaruan: n}, b); }
function pjPbBuka() {
  PJ.ketukan = uuid(); var leader = PY.lp && PY.lp.aksi && PY.lp.aksi.perbarui_peran === 'LEADER';
  dlg('<h3>' + esc(tt('Perbarui Laporan Akhir')) + '</h3><p class="m">' + esc(tt(leader ? 'Satu berkas PDF hasil revisi, maksimal 20 MB. Pembaruan Leader berlaku setelah disetujui Staff pemilik.' : 'Satu berkas PDF hasil revisi, maksimal 20 MB. Pembaruan Staff pemilik langsung menjadi versi aktif; versi lama tetap tersimpan.')) + '</p>' +
    '<label for="pjBerkas">' + esc(tt('Berkas PDF')) + ' <span>*</span></label><input type="file" id="pjBerkas" accept="application/pdf,.pdf">' +
    '<label for="pjAlasan">' + esc(tt('Alasan pembaruan')) + ' <span>*</span></label><textarea id="pjAlasan" rows="3" maxlength="300"></textarea><div class="galat" id="pjGalat" role="alert"></div><button id="pjKirim" onclick="pjPbKirim()">' + esc(tt(leader ? 'Ajukan pembaruan' : 'Terapkan pembaruan')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
}
function pjPbKirim() {
  var f = el('pjBerkas').files[0], e = pjBerkasCek(f, true), al = el('pjAlasan').value.trim();
  if (e) { el('pjGalat').textContent = e; return; }
  if (!al) { el('pjGalat').textContent = tt('Alasan pembaruan wajib diisi.'); el('pjAlasan').focus(); return; }
  pjUnggah('proyek_laporan_perbarui', {nama_berkas: f.name, tipe_mime: 'application/pdf', alasan: al}, f);
}
function pjPbPutuskanBuka(kep) {
  pjDlgCatatan(tt(kep === 'SETUJU' ? 'Setujui pembaruan Laporan Akhir?' : 'Tolak pembaruan Laporan Akhir?'), tt(kep === 'SETUJU' ? 'Versi ini menjadi Laporan Akhir yang aktif. Versi lama tetap tersimpan.' : 'Leader diberi tahu. Versi aktif tidak berubah.'), 'Catatan', tt(kep === 'SETUJU' ? 'Setujui' : 'Tolak'),
    "pjTulisTim('proyek_laporan_perbarui_putuskan',{keputusan:'" + kep + "',catatan:el('pjAlasan').value.trim()})", kep === 'TOLAK', 1000);
}
function pjLpUnduh(p, b) { pjUnduhBerkas('proyek_laporan_unduh', {project_id: PJ.id, putaran: p}, b); }
function pjLpLihat(p, b) { pjLihatBerkas('proyek_laporan_unduh', {project_id: PJ.id, putaran: p}, b); }
function pjLmUnduh(id, b) { pjUnduhBerkas('proyek_lampiran_unduh', {project_id: PJ.id, lampiran_id: id}, b); }
function pjLmLihat(id, b) { pjLihatBerkas('proyek_lampiran_unduh', {project_id: PJ.id, lampiran_id: id}, b); }
function pjLmTautan(id) { var x = ((PY.lm && PY.lm.lampiran) || []).filter(function (y) { return y.id === id; })[0]; if (x && x.alamat) { window.open(x.alamat, '_blank', 'noopener'); } }
function pjPvKepala(nama, kanan) { return '<div class="pj-kkh pj-pvh dlg-bisa-x"><b class="pj-1" title="' + esc(nama) + '">' + esc(nama) + '</b><span class="pj-a">' + (kanan || '') + '</span></div>'; }   // tombol X dipasang sebaris oleh dlgX_ (header flex)
function pjLmLihatTautan(id) {
  var x = ((PY.lm && PY.lm.lampiran) || []).filter(function (y) { return y.id === id; })[0]; if (!x) { return; }
  dlg(pjPvKepala(x.judul) + '<div class="pj-pv"><p class="m">' + esc(tt('Alamat tautan')) + '</p><p class="pj-ww">' + esc(x.alamat) + '</p><div class="pj-ab"><button type="button" class="s" onclick="pjSalin(' + pjQ(id) + ',this)">' + esc(tt('Salin')) + '</button><button type="button" onclick="pjLmTautan(' + pjQ(id) + ')">' + esc(tt('Buka di tab baru')) + '</button></div></div>');
  var dd = el('dlg'); if (dd) { dd.classList.add('pj-pvd'); }
}
function pjSalin(id, b) {
  var x = ((PY.lm && PY.lm.lampiran) || []).filter(function (y) { return y.id === id; })[0]; if (!x) { return; }
  var ok = function () { b.textContent = tt('Tersalin'); };
  try { navigator.clipboard.writeText(x.alamat).then(ok, function () {}); } catch (e) {}
}
function pjPvUnduh() { if (PV.blob) { pjEkUnduh(PV.blob, PV.nama || 'berkas'); } }
function pjPvBuka(nama, blob, kunci) {
  var e = pjEkstensi(nama), isi;
  if (PV.url) { try { URL.revokeObjectURL(PV.url); } catch (x) {} PV.url = ''; }
  PV.nama = nama; PV.blob = blob;
  if (e === 'pdf') { isi = '<div class="pj-pdf" id="pjPdf"><p class="m">' + esc(tt('Memuat pratinjau…')) + '</p></div>'; }
  else if (e === 'jpg' || e === 'jpeg' || e === 'png') { PV.url = URL.createObjectURL(blob); isi = '<img class="pj-img" alt="" src="' + PV.url + '">'; }
  else if (e === 'csv') { isi = '<pre class="pj-pre" id="pjPre"></pre>'; }
  else { isi = '<p class="m">' + esc(tt('Jenis berkas ini tidak dapat dipratinjau. Unduh untuk membukanya.')) + '</p>'; }
  dlg(pjPvKepala(nama, pjIb('simpan', 'Unduh', 'pjPvUnduh()')) + '<div class="pj-pv">' + isi + '</div>');
  var dd = el('dlg'); if (dd) { dd.classList.add('pj-pvd'); }
  if (e === 'pdf') { pjPdfGambar(blob, kunci); }
  if (e === 'csv' && blob.text) { blob.text().then(function (t) { var p = el('pjPre'); if (p) { p.textContent = t.slice(0, 200000); } }); }
}
function pjMuatPdfjs() {
  if (PV_LIB) { return PV_LIB; }
  PV_LIB = new Promise(function (ok, gagal) {
    var s = document.createElement('script'); s.src = PDFJS_URL;
    s.onload = async function () { try { var t = await (await fetch(PDFJS_W)).text(); window.pdfjsLib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob([t], {type: 'text/javascript'})); ok(window.pdfjsLib); } catch (x) { gagal(x); } };
    s.onerror = function () { gagal(new Error('lib')); }; document.head.appendChild(s);
  });
  PV_LIB.catch(function () { PV_LIB = null; });
  return PV_LIB;
}
async function pjPdfGambar(blob, kunci) {
  var w = el('pjPdf'), MAKS = 40, simpan = [];
  try {
    var ck = kunci && PV_PDF[kunci];
    if (ck && w) { w.innerHTML = ck.img.map(function (u) { return '<img class="pj-pg" alt="" src="' + u + '">'; }).join('') + (ck.lebih ? '<p class="m">' + esc(tt('Pratinjau menampilkan 40 halaman pertama; unduh untuk membaca semuanya.')) + '</p>' : ''); return; }
    var lib = await pjMuatPdfjs(), doc = await lib.getDocument({data: await blob.arrayBuffer()}).promise, n = Math.min(doc.numPages, MAKS);
    if (!el('pjPdf')) { return; } w = el('pjPdf'); w.innerHTML = '';
    var lebar = Math.max(280, w.clientWidth - 4), dpr = Math.min(2, window.devicePixelRatio || 1);
    for (var i = 1; i <= n; i++) {
      if (!el('pjPdf')) { return; }
      var pg = await doc.getPage(i), v0 = pg.getViewport({scale: 1}), v = pg.getViewport({scale: lebar / v0.width * dpr}), c = document.createElement('canvas');
      c.width = Math.floor(v.width); c.height = Math.floor(v.height); c.className = 'pj-pg'; w.appendChild(c);
      await pg.render({canvasContext: c.getContext('2d'), viewport: v}).promise;
      try { simpan.push(c.toDataURL('image/jpeg', 0.85)); } catch (z) { simpan = null; }
    }
    if (kunci && simpan && simpan.length === n && PV_CACHE[kunci]) { PV_PDF[kunci] = {img: simpan, lebih: doc.numPages > n}; var ks = Object.keys(PV_PDF); while (ks.length > 4) { delete PV_PDF[ks.shift()]; } }
    if (doc.numPages > n) { w.insertAdjacentHTML('beforeend', '<p class="m">' + esc(tt('Pratinjau menampilkan 40 halaman pertama; unduh untuk membaca semuanya.')) + '</p>'); }
  } catch (x) { var w2 = el('pjPdf'); if (w2) { w2.innerHTML = '<p class="m">' + esc(tt('Pratinjau tidak dapat ditampilkan. Gunakan tombol Unduh.')) + '</p>'; } }
}
function pjBacaBerkas(f) { return new Promise(function (ok, gagal) { var rd = new FileReader(); rd.onload = function () { var s = String(rd.result), i = s.indexOf(','); ok(s.slice(i + 1)); }; rd.onerror = function () { gagal(new Error('baca')); }; rd.readAsDataURL(f); }); }
function pjEkstensi(n) { var i = String(n || '').lastIndexOf('.'); return i > 0 ? n.slice(i + 1).toLowerCase() : ''; }
async function pjUnggah(aksi, data, f) {
  var g = el('pjGalat'), b = el('pjKirim'), t0 = b ? b.textContent : ''; if (b) { b.disabled = true; b.classList.add('sibuk'); b.textContent = tt('Mengunggah…'); } if (g) { g.textContent = ''; }
  var r;
  try { data.isi_base64 = await pjBacaBerkas(f); data.project_id = PJ.id; data.kode_ketukan = PJ.ketukan; r = await panggil(aksi, data, {batasMs: 170000, tanpaUlang: true}); }
  catch (e) { r = {kode_hasil: 'GALAT_JARINGAN', data: {alasan: e.message === 'baca' ? tt('Berkas tidak dapat dibaca.') : e.message}}; }
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); PY = {id: '', lp: null, lm: null}; pjSesudah(aksi, data, r); return true; }
  if (b) { b.disabled = false; b.classList.remove('sibuk'); b.textContent = t0; } if (g) { g.textContent = r.kode_hasil === 'GALAT_JARINGAN' ? tt('Unggahan terputus atau terlalu lama. Cek jaringan lalu coba lagi.') : pesanHasil(r).teks; }
  if (r.kode_hasil !== 'GALAT_JARINGAN') { PJ.ketukan = uuid(); }
  return false;
}
function pjBerkasCek(f, pdf) {
  if (!f) { return tt('Pilih berkas dulu.'); }
  var e = pjEkstensi(f.name);
  if (pdf && e !== 'pdf') { return tt('Laporan Akhir harus berupa satu berkas PDF.'); }
  if (!PJ_MIME_EXT[e]) { return tt('Jenis berkas tidak diizinkan (diizinkan: pdf, docx, xlsx, pptx, csv, jpg, jpeg, png).'); }
  if (!f.size) { return tt('Berkas kosong.'); }
  if (f.size > 20 * 1024 * 1024) { return tt('Ukuran berkas maksimal 20 MB.'); }
  return '';
}
/* ---------- dialog catatan generik ---------- */
function pjDlgCatatan(judul, ket, lk, tombol, fn, wajib, maks) {
  PJ.ketukan = uuid();
  dlg('<h3>' + esc(judul) + '</h3>' + (ket ? '<p class="m">' + esc(ket) + '</p>' : '') + '<label for="pjAlasan">' + esc(tt(lk)) + (wajib ? ' <span>*</span>' : ' (' + esc(tt('opsional')) + ')') + '</label><textarea id="pjAlasan" rows="3" maxlength="' + (maks || 200) + '"></textarea>' +
    '<div class="galat" id="pjGalat" role="alert"></div><button id="pjKirim" onclick="' + (wajib ? "if(!el('pjAlasan').value.trim()){el('pjGalat').textContent=tt('" + lk + " wajib diisi.');el('pjAlasan').focus();return;}" : '') + fn + '">' + esc(tombol) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
  var a = el('pjAlasan'); if (a) { a.focus(); }
}
/* ---------- CH-234: Project Selesai dibuka untuk perbaikan (Staff pemilik, alasan wajib, tertutup sendiri 3 hari) ---------- */
function pjBukaWaktu(s) { s = String(s || ''); return s ? pjTglK(s.slice(0, 10)) + ' ' + s.slice(0, 4) + ', ' + s.slice(11, 16).replace(':', '.') + ' WIB' : '–'; }
function pjBukaHtml(d) {
  var p = d.perbaikan; if (!p || d.status !== 'COMPLETED' || (!p.pemilik && !p.aktif && !p.bisa_buka && !(p.riwayat || []).length)) { return ''; }
  var kepala = p.aktif ? '<b>' + esc(tt('Dibuka untuk perbaikan')) + '</b> · ' + esc(tt('sampai')) + ' ' + esc(pjBukaWaktu(p.sampai)) : p.pemilik ? '<b>' + esc(tt('Project sudah Selesai. Perubahan Anda langsung tersimpan.')) + '</b>' : '<b>' + esc(tt('Project Selesai terkunci')) + '</b>';   // CH-235
  var tombol = p.bisa_tutup ? '<button type="button" class="s" onclick="pjBukaTutup()">' + esc(tt('Tutup perbaikan')) + '</button>' : p.bisa_buka ? '<button type="button" class="s" onclick="pjBukaBuka()">' + esc(tt('Buka perbaikan')) + '</button>' : '';
  var riw = (p.riwayat || []).map(function (r) { return '<p class="m" style="margin:6px 0 0">' + esc(pjBukaWaktu(r.dibuka)) + ' · ' + esc(r.oleh_nama || '–') + ' · ' + esc(r.alasan) + (r.ditutup ? ' · ' + esc(tt('ditutup')) + ' ' + esc(pjBukaWaktu(r.ditutup)) : '') + '</p>'; }).join('');
  return '<div class="kartu pj-buka"><div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between"><span>' + kepala + '</span>' + tombol + '</div>' +
    (riw ? '<details style="margin-top:6px"><summary>' + esc(tt('Riwayat perbaikan')) + ' (' + p.riwayat.length + ')</summary>' + riw + '</details>' : '') + '</div>';
}
function pjBukaBuka() { pjDlgCatatan(tt('Buka Project untuk perbaikan?'), tt('Anggota tim yang masih Active dapat mengubah Project ini lagi. Status tetap Selesai. Tertutup sendiri setelah 3 hari.'), 'Alasan', tt('Buka perbaikan'), "pjTulisTim('proyek_perbaikan', {aksi: 'BUKA', alasan: el('pjAlasan').value.trim()})", true); }
function pjBukaTutup() {
  PJ.ketukan = uuid();
  dlg('<h3>' + esc(tt('Tutup perbaikan?')) + '</h3><p class="m">' + esc(tt('Project terkunci kembali.')) + '</p><div class="galat" id="pjGalat" role="alert"></div><button id="pjKirim" onclick="pjTulisTim(\'proyek_perbaikan\', {aksi: \'TUTUP\'})">' + esc(tt('Tutup perbaikan')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
}
/* ---------- Laporan Akhir ---------- */
function pjLpAjukanBuka() {
  PJ.ketukan = uuid(); var rev = PY.lp && PY.lp.status_laporan === 'DIKEMBALIKAN', st = !!(PY.lp && PY.lp.dipimpin_staff);   // CH-269
  dlg('<h3>' + esc(tt(rev ? 'Ajukan revisi Laporan Akhir' : st ? 'Unggah Laporan Akhir' : 'Ajukan Laporan Akhir')) + '</h3><p class="m">' + esc(tt(st ? 'Satu berkas PDF, maksimal 20 MB. Anda tidak perlu menyetujui laporan sendiri. Bila ada anggota tim Staff lain, Staff tersebut mereview; bila tidak ada, Project langsung Selesai.' : 'Satu berkas PDF, maksimal 20 MB. Reviewer (Staff pemilik dan Staff pengampu anggota) akan diberi tahu.')) + '</p>' +
    '<label for="pjBerkas">' + esc(tt('Berkas PDF')) + ' <span>*</span></label><input type="file" id="pjBerkas" accept="application/pdf,.pdf"><div class="galat" id="pjGalat" role="alert"></div><button id="pjKirim" onclick="pjLpAjukanKirim()">' + esc(tt(st ? 'Unggah laporan' : 'Ajukan laporan')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
}
function pjLpAjukanKirim() {
  var f = el('pjBerkas').files[0], e = pjBerkasCek(f, true); if (e) { el('pjGalat').textContent = e; return; }
  pjUnggah('proyek_laporan_ajukan', {nama_berkas: f.name, tipe_mime: 'application/pdf'}, f);
}
function pjLpSetujuBuka() { pjDlgCatatan(tt('Setujui Laporan Akhir?'), tt('Bila semua Reviewer setuju, Project menjadi Selesai (COMPLETED) dan terkunci.'), 'Catatan', tt('Setujui'), "pjTulisTim('proyek_laporan_putuskan',{keputusan:'SETUJU',catatan:el('pjAlasan').value.trim()})", false, 1000); }
function pjLpKembaliBuka() { pjDlgCatatan(tt('Kembalikan Laporan Akhir'), tt('Leader memperbaiki lalu mengajukan ulang. Satu Reviewer cukup untuk mengembalikan.'), 'Catatan', tt('Kembalikan laporan'), "pjTulisTim('proyek_laporan_putuskan',{keputusan:'KEMBALI',catatan:el('pjAlasan').value.trim()})", true, 1000); }
function pjPpAjukanBuka() {
  var rev = PY.lp && PY.lp.status_laporan === 'DIKEMBALIKAN';
  pjDlgCatatan(tt('Minta perpanjangan deadline'), tt(rev ? 'Staff pemilik memutuskan. Bila disetujui, deadline revisi bertambah.' : 'Staff pemilik memutuskan. Bila disetujui, deadline pengajuan bertambah.'), 'Alasan', tt('Kirim permohonan'), "pjTulisTim('proyek_perpanjangan_ajukan',{alasan:el('pjAlasan').value.trim()})", true, 200);
}
function pjPpPutuskanBuka(id, kep) {
  pjDlgCatatan(tt(kep === 'SETUJU' ? 'Setujui perpanjangan?' : 'Tolak perpanjangan?'), tt(kep === 'SETUJU' ? 'Deadline bertambah sesuai permohonan.' : 'Deadline tetap.'), 'Catatan', tt(kep === 'SETUJU' ? 'Setujui' : 'Tolak'),
    "pjTulisTim('proyek_perpanjangan_putuskan',{perpanjangan_id:" + pjQ(id) + ",keputusan:'" + kep + "',catatan:el('pjAlasan').value.trim()})", false, 200);
}
/* ---------- status Nonaktif / aktif kembali / kembali ke Berjalan (Staff pemilik) ---------- */
function pjNonaktifBuka() {
  PJ.ketukan = uuid();
  dlg('<h3>' + esc(tt('Nonaktifkan Project')) + '</h3><p class="m">' + esc(tt('Hitungan deadline Laporan Akhir berhenti selama Project nonaktif. Anggota diberi tahu.')) + '</p>' +
    '<label class="cek"><input type="radio" name="pjJenis" value="POSTPONED" checked><span>' + esc(tt('Ditunda (dapat dilanjutkan)')) + '</span></label><label class="cek"><input type="radio" name="pjJenis" value="CANCELLED"><span>' + esc(tt('Dibatalkan')) + '</span></label>' +
    '<label for="pjAlasan">' + esc(tt('Alasan')) + ' <span>*</span></label><textarea id="pjAlasan" rows="3" maxlength="200"></textarea><div class="galat" id="pjGalat" role="alert"></div><button id="pjKirim" onclick="pjNonaktifKirim()">' + esc(tt('Nonaktifkan')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
}
function pjNonaktifKirim() {
  var a = el('pjAlasan').value.trim(), j = document.querySelector('input[name=pjJenis]:checked');
  if (!a) { el('pjGalat').textContent = tt('Alasan wajib diisi.'); return; }
  pjTulisTim('proyek_status', {aksi: 'INACTIVE', jenis: j ? j.value : 'POSTPONED', alasan: a});
}
function pjAktifBuka() { pjDlgCatatan(tt('Aktifkan kembali Project?'), tt('Status kembali seperti sebelum nonaktif. Hitungan deadline Laporan Akhir berlanjut.'), 'Alasan', tt('Aktifkan kembali'), "pjTulisTim('proyek_status',{aksi:'AKTIF_KEMBALI',alasan:el('pjAlasan').value.trim()})", true, 200); }
function pjKembaliJalanBuka() {
  PJ.ketukan = uuid();
  var lp = PY.lp || {}, rev = lp.status_laporan === 'DIAJUKAN';
  dlg('<h3>' + esc(tt('Kembalikan ke Berjalan')) + '</h3><p class="m">' + esc(tt('Project kembali Berjalan. Deadline pengajuan Laporan Akhir dihitung ulang otomatis saat Project siap diselesaikan lagi.')) + '</p>' +
    (rev ? '<p class="pj-wn">' + esc(tt('Laporan Akhir yang sedang direview akan otomatis dikembalikan.')) + '</p>' : '') +
    '<label for="pjAlasan">' + esc(tt('Alasan')) + ' <span>*</span></label><textarea id="pjAlasan" rows="3" maxlength="200"></textarea><div class="galat" id="pjGalat" role="alert"></div><button id="pjKirim" onclick="pjKembaliJalanKirim()">' + esc(tt('Kembalikan ke Berjalan')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
}
function pjKembaliJalanKirim() {
  var a = el('pjAlasan').value.trim();
  if (!a) { el('pjGalat').textContent = tt('Alasan wajib diisi.'); return; }
  pjTulisTim('proyek_status', {aksi: 'KEMBALI_ON_PROGRESS', alasan: a});
}
/* ---------- Lampiran ---------- */
function pjLmBuka(jenis) {
  PJ.ketukan = uuid(); var lm = PY.lm || {}, ber = jenis === 'BERKAS';
  var kat = (lm.kategori || ['Rancangan', 'Data', 'Dokumentasi', 'Lainnya']).map(function (k) { return '<option value="' + esc(k) + '">' + esc(tt(k)) + '</option>'; }).join('');
  var act = ((PJ.ren && PJ.ren.aktivitas) || []).filter(function (a) { return a.status !== 'CANCELLED'; }).map(function (a) { return '<option value="' + esc(a.id) + '">' + esc(a.nama) + '</option>'; }).join('');
  dlg('<h3>' + esc(tt(ber ? 'Unggah berkas' : 'Tambah tautan')) + '</h3>' + (ber ? '<p class="m">' + esc(tt('pdf, docx, xlsx, pptx, csv, jpg, png. Maksimal 20 MB per berkas; kuota Project 50 MB.')) + '</p><label for="pjBerkas">' + esc(tt('Berkas')) + ' <span>*</span></label><input type="file" id="pjBerkas" accept=".pdf,.docx,.xlsx,.pptx,.csv,.jpg,.jpeg,.png">' :
    '<label for="pjAlamat">' + esc(tt('Alamat tautan (https://)')) + ' <span>*</span></label><input id="pjAlamat" maxlength="500" autocomplete="off" inputmode="url"><div class="pita" role="note">' + esc(tt('File atau folder Google Drive: atur berbagi ke "Siapa saja yang memiliki link" (Pelihat). Siapa pun yang punya link ini bisa membuka dan meneruskan file. Jangan masukkan data pribadi yang tidak perlu. Saat Project diselesaikan, file atau folder disalin ke folder Project; folder besar dilanjutkan di belakang layar.')) + '</div>') +
    '<label for="pjJudul">' + esc(tt('Judul')) + ' <span>*</span></label><input id="pjJudul" maxlength="100" autocomplete="off"><label for="pjKat">' + esc(tt('Kategori')) + '</label><select id="pjKat">' + kat + '</select>' +
    '<label for="pjAct">' + esc(tt('Activity terkait')) + ' (' + esc(tt('opsional')) + ')</label><select id="pjAct"><option value="">–</option>' + act + '</select><div class="galat" id="pjGalat" role="alert"></div><button id="pjKirim" onclick="pjLmKirim(\'' + jenis + '\')">' + esc(tt(ber ? 'Unggah' : 'Tambah')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
}
function pjLmKirim(jenis) {
  var j = el('pjJudul').value.trim(), d = {judul: j, kategori: el('pjKat').value, activity_id: el('pjAct').value};
  if (jenis === 'BERKAS') {
    var f = el('pjBerkas').files[0], e = pjBerkasCek(f, false); if (e) { el('pjGalat').textContent = e; return; }
    if (!j) { el('pjGalat').textContent = tt('Judul wajib diisi.'); return; }
    d.nama_berkas = f.name; d.tipe_mime = PJ_MIME_EXT[pjEkstensi(f.name)]; pjUnggah('proyek_lampiran_tambah', d, f); return;
  }
  d.alamat = el('pjAlamat').value.trim();
  if (!d.alamat) { el('pjGalat').textContent = tt('Alamat tautan wajib diisi.'); return; }
  if (!j) { el('pjGalat').textContent = tt('Judul wajib diisi.'); return; }
  pjTulisTim('proyek_lampiran_tautan', d);
}
function pjLmHapusBuka(id) { pjDlgCatatan(tt('Hapus lampiran?'), tt('Berkas dipindah ke Tempat Sampah Drive. Pengunggah, Leader, dan Staff pemilik dapat menghapus.'), 'Alasan', tt('Hapus'), "pjTulisTim('proyek_lampiran_hapus',{lampiran_id:" + pjQ(id) + ",alasan:el('pjAlasan').value.trim()})", false, 200); }
async function pjTambahBuka() {
  PJ.ketukan = uuid(); dlg('<h3>' + esc(tt('Tambah anggota')) + '</h3>' + skB('100%', 44, ';border-radius:14px'));
  var r = await pjOpsiMuat(); if (!el('dlg')) { return; }
  var ada = {}; ((PJ.det && PJ.det.tim) || []).forEach(function (t) { if (!t.berlaku_sampai && t.status !== 'DITOLAK') { ada[t.person_id] = 1; } });
  pjpMulai('tbh', {opsi: ((PJ.opsi && PJ.opsi.orang) || []).filter(function (x) { return !ada[x.id]; }), maks: 1, ph: tt('Ketik untuk mencari nama')});
  pjDlgMasuk('<h3>' + esc(tt('Tambah anggota')) + '</h3><p class="m">' + esc(tt('Anggota dari tim Staff lain menunggu persetujuan Staff pengampunya.')) + '</p>' + pjpHtml('tbh', tt('Anggota'), true) +
    '<div class="galat" id="pjGalat" role="alert"></div><button id="pjKirim" onclick="pjTambahKirim()">' + esc(tt('Tambah')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
  pjpGambar('tbh'); var pi = el('pjp_tbh'); if (pi) { pi.focus(); }
}
function pjTambahKirim() { var v = PJPK.tbh.ids[0] || ''; if (!v) { el('pjGalat').textContent = tt('Pilih anggota dulu.'); return; } pjTulisTim('proyek_anggota_tambah', {person_id: v}); }
function pjLeaderBuka(pid) { pjDlgAlasan(tt('Jadikan Leader'), tt('Leader lama menjadi Member.'), tt('Ganti Leader'), "pjTulisTim('proyek_leader_ganti',{person_id:'" + pid + "',alasan:el('pjAlasan').value.trim()})", false); }
function pjTetapOrang(pid) { return ((PJ.det && PJ.det.tim) || []).filter(function (x) { return x.person_id === pid; })[0] || {}; }
function pjTetapBuka(pid) {   // CH-243: batas dipilih sendiri (paling cepat hari ini); dipakai juga untuk mengubah batas
  var t = pjTetapOrang(pid), ldr = t.peran === 'LEADER', lama = t.tetap_sampai || '', per = t.periode_selesai || ''; PJ.ketukan = uuid();
  var judul = lama ? (ldr ? 'Ubah batas tetap Leader' : 'Ubah batas tetap Member') : (ldr ? 'Tetap Leader sampai selesai?' : 'Tetap Member sampai selesai?');
  var ket = ldr ? 'tetap memimpin Project ini setelah periodenya berakhir. Ia hanya bisa membuka Project ini. Tidak masuk RKH, kehadiran, atau penilaian.' : 'tetap menjadi anggota Project ini setelah periodenya berakhir. Ia hanya bisa membuka Project ini, mengisi progress, dan menambah lampiran. Tidak masuk RKH, kehadiran, atau penilaian.';
  dlg('<h3>' + esc(tt(judul)) + '</h3><p class="m">' + esc((t.nama ? t.nama + ' ' : '') + tt(ket)) + '</p>' + (per ? '<p class="m">' + esc(tt('Periodenya berakhir') + ' ' + pjTglK(per) + ' ' + per.slice(0, 4) + '. ' + tt('Pilih tanggal sesudahnya agar tanda ini berpengaruh.')) + '</p>' : '') +
    '<label>' + esc(tt('Berlaku sampai')) + ' <span>*</span></label>' + tglF('pjSampai', lama, rkIsoHariIni(), true) +
    '<label for="pjAlasan">' + esc(tt('Alasan')) + ' <span>*</span></label><textarea id="pjAlasan" rows="3" maxlength="200"></textarea><div class="galat" id="pjGalat" role="alert"></div>' +
    '<button id="pjKirim" onclick="pjTetapKirim(\'' + pid + '\')">' + esc(tt(lama ? 'Simpan' : 'Tandai')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
}
function pjTetapKirim(pid) {
  var g = el('pjGalat'), tg = el('pjSampai').value, al = el('pjAlasan').value.trim();
  if (!tg) { g.textContent = tt('Pilih tanggal batasnya.'); return; }
  if (tg < rkIsoHariIni()) { g.textContent = tt('Tanggal batas paling cepat hari ini.'); return; }
  if (!al) { g.textContent = tt('Alasan wajib diisi.'); el('pjAlasan').focus(); return; }
  pjTulisTim('proyek_leader_tetap', {person_id: pid, tandai: true, sampai: tg, alasan: al});
}
function pjCantumBuka(pid) {   // CH-254
  var t = ((PJ.det && PJ.det.tim) || []).filter(function (x) { return x.person_id === pid && x.bisa_cantum; })[0]; if (!t) { return; }
  var ya = !!t.di_sertifikat; PJ.ketukan = uuid();
  dlg('<h3>' + esc(tt(ya ? 'Batal cantumkan di sertifikat?' : 'Cantumkan di sertifikat?')) + '</h3><p class="m">' + esc(ya ? tt('Nama Project ini tidak akan tercetak di sertifikat') + ' ' + t.nama + '.' : tt('Nama Project ini akan tercetak di sertifikat') + ' ' + t.nama + ', ' + tt('sama seperti Project yang selesai. Syarat terbit tidak berubah: Laporan Magang tetap harus disetujui. Tidak bisa diubah setelah sertifikatnya terbit.')) + '</p>' +
    '<div class="galat" id="pjGalat" role="alert"></div><button id="pjKirim" onclick="pjTulisTim(\'proyek_cantum_sertifikat\',{person_id:\'' + esc(pid) + '\',tandai:' + (ya ? 'false' : 'true') + '})">' + esc(tt(ya ? 'Ya, batalkan' : 'Cantumkan')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Kembali')) + '</button>');
}
Object.assign(KAMUS, {'Di sertifikat': 'On certificate', 'Cantumkan di sertifikat': 'List on certificate', 'Batal cantumkan di sertifikat': 'Remove from certificate', 'Cantumkan di sertifikat?': 'List on certificate?', 'Batal cantumkan di sertifikat?': 'Remove from certificate?', 'Cantumkan': 'List it', 'Nama Project ini akan tercetak di sertifikat': 'This project name will be printed on the certificate of', 'Nama Project ini tidak akan tercetak di sertifikat': 'This project name will not be printed on the certificate of',
  'sama seperti Project yang selesai. Syarat terbit tidak berubah: Laporan Magang tetap harus disetujui. Tidak bisa diubah setelah sertifikatnya terbit.': 'just like a completed project. Issue requirements stay the same: the Internship Report must still be approved. It cannot be changed after the certificate is issued.',
  'Agar nama Project ini tercantum di sertifikat Student, buka menu titik tiga di namanya.': 'To list this project on a student certificate, open the three-dot menu next to the name.'});
function pjTetapCabut(pid) { var ldr = pjTetapOrang(pid).peran === 'LEADER'; PJ.ketukan = uuid(); dlg('<h3>' + esc(tt(ldr ? 'Batalkan tetap Leader?' : 'Batalkan tetap Member?')) + '</h3><p class="m">' + esc(tt(ldr ? 'Bila akunnya sudah tidak aktif, ia keluar dari Project dan Project butuh Leader baru.' : 'Bila akunnya sudah tidak aktif, ia keluar dari Project.')) + '</p><div class="galat" id="pjGalat" role="alert"></div><button id="pjKirim" onclick="pjTulisTim(\'proyek_leader_tetap\',{person_id:\'' + pid + '\',tandai:false})">' + esc(tt('Ya, batalkan')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Kembali')) + '</button>'); }
function pjKeluarBuka(pid) { pjDlgAlasan(tt('Keluarkan anggota'), '', tt('Keluarkan'), "pjTulisTim('proyek_anggota_keluar',{person_id:'" + pid + "',alasan:el('pjAlasan').value.trim()})", false); }
function pjTarikBuka(pid) { pjDlgAlasan(tt('Tarik anggota'), tt('Anggota dari tim Anda ditarik dari Project ini.'), tt('Tarik'), "pjTulisTim('proyek_anggota_tarik',{person_id:'" + pid + "',alasan:el('pjAlasan').value.trim()})", true); }
function pjPutusDlg(proyekId, pid, nama) {
  PJ.ketukan = uuid(); PJ.putus = {pr: proyekId, pid: pid};
  dlg('<h3>' + esc(tt('Putuskan permohonan')) + '</h3><p>' + esc(nama) + '</p><label for="pjAlasan">' + esc(tt('Alasan')) + ' (' + esc(tt('opsional')) + ')</label><textarea id="pjAlasan" rows="3" maxlength="200"></textarea><div class="galat" id="pjGalat" role="alert"></div>' +
    '<button id="pjKirim" onclick="pjPutusKirim(\'SETUJU\')">' + esc(tt('Setujui')) + '</button> <button class="s" onclick="pjPutusKirim(\'TOLAK\')">' + esc(tt('Tolak')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
}
function pjPutusBuka(i) { var m = PJ.menunggu[i]; if (m) { pjPutusDlg(m.project_id, m.person_id, m.nama + ' · ' + m.project); } }
function pjPutusBukaDetail(pid) { var t = ((PJ.det && PJ.det.tim) || []).filter(function (x) { return x.person_id === pid; })[0]; pjPutusDlg(PJ.id, pid, (t ? t.nama : '') + ' · ' + (PJ.det ? PJ.det.nama : '')); }
function pjPutusLokal(pr, pid, kep) {   // Index 734: putusan langsung tampil dari data kiriman (tanpa kerangka), lalu dicocokkan senyap dengan server
  PJ.menunggu = (PJ.menunggu || []).filter(function (x) { return !(x.project_id === pr && x.person_id === pid); });
  if (PJ.det && PJ.det.id === pr) { (PJ.det.tim || []).forEach(function (r) { if (r.person_id === pid && r.status === 'MENUNGGU') { r.status = kep === 'SETUJU' ? 'DISETUJUI' : 'DITOLAK'; r.bisa_putus = false; } }); barisDari_(PJ.daftar, PJ.det); }
  if (HAL === 'approval') { if (el('apPrj')) { apPrjGambar(); apMuatPrj(); } else { tampilApproval(); } }
  else if (PJ.id && PJ.det && el('pjWadah')) { pjDetailGambar(); pjCocok(pr); }
  else { tampilProject(); }
}
async function pjPutusKirim(kep) {
  var g = el('pjGalat'); if (g) { g.textContent = ''; }
  var r = await tulisAman('proyek_anggota_putus', {project_id: PJ.putus.pr, person_id: PJ.putus.pid, keputusan: kep, alasan: el('pjAlasan').value.trim(), kode_ketukan: PJ.ketukan});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); pjPutusLokal(PJ.putus.pr, PJ.putus.pid, kep); return; }
  PJ.ketukan = uuid(); if (g) { g.textContent = pesanHasil(r).teks; }
}

function petaHalaman(kode) {
  return {beranda: tampilBeranda, rkh: tampilRKH, jadwal: tampilJadwalHal, submission: tampilSubmissionHal, kehadiran: tampilKehadiran,
    project: tampilProject,
    task: tampilTask,
    tugas: function () { buka('task'); },
    nilai: tampilNilai,
    performa: tampilPerforma,
    approval: tampilApproval,
    laporan_magang: tampilLaporanMagang,
    arsip_kerja: tampilArsipKerja, sert_raport: tampilSertRaportIna,
    tim: function () { return tampilTim(); },
    profil: function () { var p = tampilProfil(); if (window.WEB && WEB.profilSandi) { WEB.profilSandi(p); } return p; }, sistem: function () { return tampilSistem(); }, konfigurasi: function () { return khStaff() ? tampilKonfigurasiStaff() : tampilKonfigurasi(); }, audit: function () { return tampilAudit(); }, lainnya: tampilLainnya}[kode];
}
/* CH-107: saat halaman digambar ulang (Sync), bagian yang masih kosong menunggu data dikembalikan ke isi lamanya agar konten tidak pernah hilang; data baru menimpanya begitu tiba */
function isiSnap() {
  var snap = {}, i = el('isi'); if (!i) { return snap; }
  Array.prototype.forEach.call(i.querySelectorAll('[id]'), function (n) { if (n.children.length && n.innerHTML.trim() && !/^(dlg|rkPanel)/.test(n.id)) { snap[n.id] = n.innerHTML; } });
  return snap;
}
function isiPulih(snap) {
  Object.keys(snap || {}).forEach(function (id) { var n = el(id); if (n && !n.children.length && !n.innerHTML.trim() && (el('isi') || document.body).contains(n)) { n.innerHTML = snap[id]; } });
}
/* WEB 1154: gambar ulang tanpa kedip: browser menahan gambar layar lama (View Transition, tanpa animasi) sampai halaman baru siap; browser lama memakai cara lama */
async function gambarUlang(f, hal, y, buka) {
  var pr = null, snap = isiSnap();
  var kerja = async function () {
    try {
      pr = f(); isiPulih(snap);
      await Promise.race([pr, tunda(2500)]); await tunda(80); isiPulih(snap);
      var gbr = Array.prototype.map.call(el('isi').querySelectorAll('img'), function (g) { return g.decode ? g.decode().catch(function () {}) : null; });
      await Promise.race([Promise.all(gbr), tunda(600)]);
    } catch (e) {}
    if (HAL !== hal) { return; }
    if (buka) { Array.prototype.forEach.call(el('isi').querySelectorAll('details'), function (d, ix) { if (buka[ix] !== undefined) { d.open = buka[ix]; } }); }
    window.scrollTo(0, y);
  };
  if (document.startViewTransition && !document.hidden) {
    try { var vt = document.startViewTransition(kerja); vt.ready.catch(function () {}); await vt.updateCallbackDone; } catch (e) { if (!pr) { await kerja(); } }
  } else { await kerja(); }
  try { await pr; } catch (e) {}
  if (HAL === hal) { isiPulih(snap); }
  return snap;
}
async function segarTampilan() {   // render ulang halaman menu aktif dari cache terbaru, tanpa kerangka/loading, mempertahankan gulir dan panel yang terbuka
  var i = el('isi'); if (SEGAR_JALAN || !i || i.dataset.akar !== '1' || !i.offsetParent || !(SAYA && TOKEN)) { return; }
  var a = document.activeElement;
  if (el('dlg') || (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && i.contains(a))) { return; }   // jangan mengganggu dialog atau isian yang sedang diketik
  var f = petaHalaman(HAL), hal = HAL; if (!f || HAL === 'audit' || HAL === 'lainnya') { return; }
  var y = window.pageYOffset, buka = Array.prototype.map.call(i.querySelectorAll('details'), function (d) { return d.open; });
  SEGAR_JALAN = true;
  try { await gambarUlang(f, hal, y, buka); } finally { SEGAR_JALAN = false; }
}
async function sinkronManual() {
  if (SYNC.n > 0) { return; }
  Object.keys(CA).forEach(function (k) { CA[k].t = 0; });   // semua entri dianggap basi: layar aktif membaca ulang ke server di latar
  RK.tT = {};
  sinkMulai(); var t0 = Date.now();
  var pra = praSemua(true);   // CH-102: segar ulang global: semua menu dibaca ulang ke cache sementara
  try { if (typeof praMuatProfil === 'function') { praMuatProfil(); } if (typeof notifPraMuat === 'function') { notifPraMuat(); } } catch (e) {}
  var i = el('isi');
  if (i && i.dataset.akar === '1' && petaHalaman(HAL) && HAL !== 'audit' && HAL !== 'lainnya') {
    var f = petaHalaman(HAL), hal = HAL, y = window.pageYOffset, snap = null;
    SEGAR_JALAN = true; try { snap = await gambarUlang(f, hal, y); } finally { SEGAR_JALAN = false; }
    try { await Promise.race([pra, tunda(20000)]); } catch (e) {}
    if (HAL === hal) { isiPulih(snap); }
  } else {
  try { await Promise.race([pra, tunda(20000)]); } catch (e) {}
  }
  var sisa = 900 - (Date.now() - t0); if (sisa > 0) { await tunda(sisa); }
  sinkSelesai(true);
}
/* T1.66: sinkron global otomatis tiap 5 menit; ditunda bila ada modal/detail/isian aktif */
var AUTO_SYNC_MS = 300000;
function autoSyncBoleh() {
  if (!(SAYA && TOKEN) || document.hidden || SYNC.n > 0 || SEGAR_JALAN) { return false; }
  var i = el('isi'); if (!i || i.dataset.akar !== '1' || !i.offsetParent) { return false; }   // sedang di layar detail / sub-menu
  if (BK_JALAN) { return false; }   // T1.80: jangan menyegarkan layar saat backup berjalan
  if (el('dlg') || el('tglPop') || el('tlSheet') || el('perSheet') || document.querySelector('#notifPop.on,#profPop.on')) { return false; }   // modal / panel terbuka
  var a = document.activeElement; if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) { return false; }
  return true;
}
setInterval(function () { if (autoSyncBoleh()) { sinkronManual(); } }, AUTO_SYNC_MS);
/* CH-178 (Web 862): penggabungan bacaan LATAR. Pra-muat dan sinkron senyap yang terjadi bersamaan (jendela 30 ms) dikirim sebagai SATU aksi 'lot' (maks. 4):
   lebih sedikit eksekusi Apps Script serentak (batas 30) dan token/konteks tidak diperiksa berulang. Permintaan dari layar yang dibuka pengguna TIDAK digabung
   (tidak boleh menunggu bacaan latar yang lebih lambat). Gagal/ditolak/ditunda dalam bentuk apa pun = diulang satu per satu lewat jalur lama (hasil sama seperti sebelumnya).
   Matikan: TEMPS_CONFIG.LOT = false di js/config.js. */
var LOT = {q: [], tm: 0, maks: 4, jeda: 30, tolak: {}};
function lotBoleh(aksi, opsi) {
  return !!(opsi && opsi.senyap) && !opsi.publik && !opsi.tanpaUlang && !opsi.batasMs && !opsi.lot_ && !LOT.tolak[aksi]
    && !(window.TEMPS_CONFIG && window.TEMPS_CONFIG.LOT === false) && CA_BACA.test(aksi) && !/(_gambar|_kecil)$/.test(aksi) && !/^(siapa_saya|slide_hero_daftar|logo_lihat)$/.test(aksi);   // Web 1272: aksi publik tidak boleh digabung (server menolak seluruh gabungan)
}
function lotMasuk(aksi, data, opsi) {
  return new Promise(function (ok, gagal) {
    LOT.q.push({a: aksi, d: data || {}, m: MODE, o: opsi, ok: ok, gagal: gagal});
    if (!LOT.tm) { LOT.tm = setTimeout(lotKirim, LOT.jeda); }
  });
}
function lotSatu(b) { panggilInti(b.a, b.d, Object.assign({}, b.o, {lot_: true})).then(b.ok, b.gagal); }
function lotKirim() {
  LOT.tm = 0; var semua = LOT.q; LOT.q = [];
  while (semua.length) {
    var paket = semua.splice(0, LOT.maks);
    if (paket.length === 1) { lotSatu(paket[0]); } else { lotJalan(paket); }
  }
}
async function lotJalan(paket) {
  var t0 = performance.now(), j = null, tm = 0;
  try {
    await segarkanToken(false);
    var ac = window.AbortController ? new AbortController() : null; tm = ac ? setTimeout(function () { ac.abort(); }, 60000) : 0;
    var r = await fetch(URL_A, {method: 'POST', redirect: 'follow', signal: ac ? ac.signal : undefined,
      body: JSON.stringify({aksi: 'lot', token: TOKEN, versi_antarmuka: VERSI_ANTARMUKA, bahasa: BAHASA,
        data: {permintaan: paket.map(function (b) { return {aksi: b.a, mode: b.m, data: b.d}; })}})});
    j = await r.json();
  } catch (e) { j = null; }
  clearTimeout(tm);
  var hs = j && j.kode_hasil === 'OK' && j.data && j.data.hasil;
  if (!hs || hs.length !== paket.length) {
    if (j && j.kode_hasil === 'DITOLAK') { paket.forEach(function (b) { LOT.tolak[b.a] = 1; }); }   // server menolak gabungan: aksi ini tidak digabung lagi
    paket.forEach(lotSatu); return;
  }
  var ms = Math.round(performance.now() - t0);
  paket.forEach(function (b, i) {
    var h = hs[i];
    if (!h || /^(TOKEN_KADALUWARSA|PERLU_MUAT_ULANG|PEMELIHARAAN|DITUNDA)$/.test(h.kode_hasil)) { lotSatu(b); return; }   // jalur lama menangani penyegaran token, muat ulang, pemeliharaan
    h.ms_klien = ms; b.ok(h);
  });
}
/* CH-180 (Web 864): bacaan yang sama (mode+bahasa+aksi+data) yang sedang berjalan tidak dikirim dua kali: pemanggil berikutnya memakai hasilnya (salinan). Penulisan menaikkan penanda DD.w
   (saat mulai dan selesai) sehingga bacaan sesudah penulisan tidak ikut bacaan yang dimulai sebelumnya. Pemanggil layar tidak menunggu butir yang masih antre di 'lot'.
   Bila yang pertama gagal, pemanggil berikutnya mengirim sendiri. Matikan: TEMPS_CONFIG.DEDUPE = false di js/config.js. */
var DD = {m: {}, w: 0};
function ddBoleh(aksi, opsi) {
  return !opsi.publik && !opsi.lot_ && !(window.TEMPS_CONFIG && window.TEMPS_CONFIG.DEDUPE === false) && CA_BACA.test(aksi) && !/(_gambar|_kecil)$/.test(aksi) && aksi !== 'siapa_saya';
}
async function panggilInti(aksi, data, opsi) {
  opsi = opsi || {};
  if (!CA_BACA.test(aksi)) { DD.w++; try { return await panggilInti0(aksi, data, opsi); } finally { DD.w++; } }
  if (!ddBoleh(aksi, opsi)) { return panggilInti0(aksi, data, opsi); }
  var k = MODE + '|' + BAHASA + '|' + aksi + '|' + JSON.stringify(data || {}) + '|' + DD.w, e = DD.m[k];
  if (e && (opsi.senyap || !e.lot)) {
    var s = await e.s;
    if (s) { return JSON.parse(s); }
    return panggilInti0(aksi, data, opsi);   // yang pertama gagal: kirim sendiri
  }
  var ent = {lot: lotBoleh(aksi, opsi), p: null, s: null};
  ent.p = panggilInti0(aksi, data, opsi);
  ent.s = ent.p.then(function (r) { return r && typeof r === 'object' ? JSON.stringify(r) : null; }, function () { return null; });
  if (!e) { DD.m[k] = ent; }
  try { return await ent.p; } finally { if (DD.m[k] === ent) { delete DD.m[k]; } }
}
async function panggilInti0(aksi, data, opsi) {
  opsi = opsi || {};
  var ses = sesSiap(aksi, opsi);   // CH-180: bacaan lanjutan sesudah penulisan (undefined untuk bacaan)
  if (lotBoleh(aksi, opsi)) { return lotMasuk(aksi, data, opsi); }
  if (!URL_A) throw new Error('URL_A belum dipasang di proyek B.');
  if (!opsi.publik) await segarkanToken(false);
  for (var coba = 0; coba < 2; coba++) {
    var t0 = performance.now();
    var r, j;
    for (var jar = 0; ; jar++) {
      try {
        var ac = window.AbortController ? new AbortController() : null, tm = ac ? setTimeout(function () { ac.abort(); }, opsi.batasMs || 40000) : 0;   // tidak menggantung selamanya
        r = await fetch(URL_A, {method: 'POST', redirect: 'follow', signal: ac ? ac.signal : undefined,
          body: JSON.stringify({aksi: aksi, token: opsi.publik ? undefined : TOKEN, mode: MODE, versi_antarmuka: VERSI_ANTARMUKA, bahasa: BAHASA, data: data || {}, sesudah: ses})});
        j = await r.json(); clearTimeout(tm); break;
      } catch (e) {
        clearTimeout(tm);
        if (jar >= 2 || opsi.tanpaUlang) { throw e; }          // gangguan jaringan atau server dingin: coba lagi dua kali sebelum menyerah
        await tunda(1200 * (jar + 1));
      }
    } j.ms_klien = Math.round(performance.now() - t0);
    if (j.kode_hasil === 'TOKEN_KADALUWARSA' && coba === 0) { await segarkanToken(true); continue; }
    if (j.kode_hasil === 'PERLU_MUAT_ULANG') el('pitaMuat').hidden = false;
    if (j.kode_hasil === 'TOKEN_KADALUWARSA') { cpHapusSemua(); lihat('vSesi'); }
    if (j.kode_hasil === 'PEMELIHARAAN') { tampilStatus({status: 'PEMELIHARAAN'}); }
    return j;
  }
}

KAMUS["Memuat aplikasi…"] = "Loading app…"; KAMUS["Aplikasi siap"] = "App ready";
/* T4.15 */ KAMUS["Pembaruan Laporan Akhir"] = "Final Report updates"; KAMUS["Perbarui Laporan Akhir"] = "Update Final Report"; KAMUS["Versi aktif"] = "Active version"; KAMUS["Menunggu persetujuan"] = "Awaiting approval"; KAMUS["Alasan pembaruan"] = "Reason for the update"; KAMUS["Alasan pembaruan wajib diisi."] = "The reason for the update is required."; KAMUS["Ajukan pembaruan"] = "Submit update"; KAMUS["Terapkan pembaruan"] = "Apply update"; KAMUS["Satu berkas PDF hasil revisi, maksimal 20 MB. Pembaruan Leader berlaku setelah disetujui Staff pemilik."] = "One revised PDF file, maximum 20 MB. A Leader's update takes effect once the owner Staff approves it."; KAMUS["Satu berkas PDF hasil revisi, maksimal 20 MB. Pembaruan Staff pemilik langsung menjadi versi aktif; versi lama tetap tersimpan."] = "One revised PDF file, maximum 20 MB. An owner Staff update becomes the active version right away; older versions are kept."; KAMUS["Setujui pembaruan Laporan Akhir?"] = "Approve the Final Report update?"; KAMUS["Tolak pembaruan Laporan Akhir?"] = "Reject the Final Report update?"; KAMUS["Versi ini menjadi Laporan Akhir yang aktif. Versi lama tetap tersimpan."] = "This version becomes the active Final Report. Older versions are kept."; KAMUS["Leader diberi tahu. Versi aktif tidak berubah."] = "The Leader is notified. The active version stays."; KAMUS["Laporan Akhir diperbarui"] = "Final Report updated"; KAMUS["Pembaruan Laporan Akhir diajukan"] = "Final Report update submitted"; KAMUS["Pembaruan Laporan Akhir disetujui"] = "Final Report update approved"; KAMUS["Pembaruan Laporan Akhir ditolak"] = "Final Report update rejected"; KAMUS["Diperbarui oleh"] = "Updated by";
/* CH-127 */ KAMUS["Otomatis dari sistem"] = "Automatic (system)"; KAMUS["Buka asesmen"] = "Open assessment"; KAMUS["hari ini"] = "today"; KAMUS["jam"] = "at"; KAMUS["Lihat asesmen"] = "View assessment"; KAMUS["Sudah mengisi semua"] = "All completed"; KAMUS["besok"] = "tomorrow"; KAMUS["Tidak menilai"] = "Did not assess"; KAMUS["Dikecualikan"] = "Excused";
/* T4.17 */ KAMUS["Deadline diubah menjadi"] = "Deadline changed to"; KAMUS["Deadline dihapus"] = "Deadline removed"; KAMUS["Cari Task"] = "Search tasks"; KAMUS["Semua peran"] = "All roles"; KAMUS["Untuk saya"] = "For me"; KAMUS["Saya buat"] = "Created by me"; KAMUS["Buat Task"] = "Create Task"; KAMUS["Tidak ada Task pada pilihan ini."] = "No tasks match this filter."; KAMUS["Belum ada Task."] = "No tasks yet."; KAMUS["Tanpa deadline"] = "No deadline"; KAMUS["Deadline"] = "Deadline"; KAMUS["Selesai terlambat"] = "Completed late"; KAMUS["Task pribadi"] = "Personal Task"; KAMUS["Perbarui progress"] = "Update progress"; KAMUS["Ringkasan"] = "Summary"; KAMUS["Pembuat"] = "Creator"; KAMUS["Mode"] = "Mode"; KAMUS["Masing-masing"] = "Individual"; KAMUS["Bersama"] = "Shared"; KAMUS["Deadline"] = "Deadline"; KAMUS["Dibuat"] = "Created"; KAMUS["Penerima"] = "Assignees"; KAMUS["Anda"] = "You"; KAMUS["Belum ada catatan."] = "No notes yet."; KAMUS["Tulis catatan"] = "Write a note"; KAMUS["Catatan tidak dapat diubah setelah dikirim."] = "Notes cannot be edited after sending."; KAMUS["Kirim catatan"] = "Send note"; KAMUS["Riwayat Task"] = "Task History"; KAMUS["Catatan tidak boleh kosong."] = "Note cannot be empty."; KAMUS["progress Anda sendiri"] = "your own progress"; KAMUS["Progress 100% menyelesaikan Task dan tidak dapat dibuka kembali."] = "Progress 100% completes the Task and it cannot be reopened."; KAMUS["Progress harus bilangan bulat 0 sampai 100."] = "Progress must be a whole number from 0 to 100."; KAMUS["Ya, selesaikan Task"] = "Yes, complete the Task"; KAMUS["Mode progress"] = "Progress mode"; KAMUS["Bersama: satu progress untuk semua penerima"] = "Shared: one progress for all assignees"; KAMUS["Masing-masing: tiap penerima mengisi progress sendiri"] = "Individual: each assignee reports own progress"; KAMUS["Tanpa konteks"] = "No context"; KAMUS["Konteks"] = "Context"; KAMUS["Deskripsi"] = "Description"; KAMUS["Pilih nama penerima dari daftar atau hapus ketikannya."] = "Pick an assignee from the list or clear the text."; KAMUS["Pilih minimal satu penerima."] = "Select at least one assignee."; KAMUS["Penerima tidak tersedia."] = "No assignee available."; KAMUS["Task untuk satu atau lebih anggota Tim Anda."] = "A task for one or more members of your team."; KAMUS["Task untuk rekan satu Tim; Staff pengampu diberi tahu."] = "A task for peers in your team; your Staff is notified."; KAMUS["Pengingat pribadi: hanya Anda yang melihatnya."] = "Personal reminder: only you can see it."; KAMUS["Tindak lanjut ke Staff pengampu Anda"] = "Follow up to your managing Staff"; KAMUS["Task dibuat"] = "Task created"; KAMUS["Progress berubah"] = "Progress changed"; KAMUS["Status berubah"] = "Status changed"; KAMUS["Penerima ditambah"] = "Assignee added"; KAMUS["Penerima keluar"] = "Assignee left"; KAMUS["Staff pengampu berganti"] = "Managing Staff changed"; KAMUS["Sub-task ditambah"] = "Sub-task added"; KAMUS["Progress Sub-task"] = "Sub-task progress"; KAMUS["Sub-task dibatalkan"] = "Sub-task cancelled"; KAMUS["Judul diubah"] = "Title changed"; KAMUS["Deskripsi diubah"] = "Description changed"; KAMUS["Deadline diubah"] = "Deadline changed"; KAMUS["Konteks diubah"] = "Context changed"; KAMUS["Belum mulai"] = "Not started"; KAMUS["Mode progress "] = "Progress mode"; KAMUS["Task untuk rekan satu Tim (Anda boleh ikut menjadi penerima). Bila hanya Anda yang dipilih, Task menjadi Pengingat. Staff pengampu diberi tahu."] = "A task for peers in your team (you may be an assignee too). If only you are selected, it becomes a Reminder. Your Staff is notified."; KAMUS["Hari"] = "Days"; KAMUS["Jam"] = "Hours"; KAMUS["Menit"] = "Minutes"; KAMUS["Sisa waktu"] = "Time left"; KAMUS["Semua jenis"] = "All types"; KAMUS["Pilih penerima"] = "Select assignees"; KAMUS["Semua tim (termasuk saya)"] = "Whole team (including me)"; KAMUS["Semua tim"] = "Whole team"; KAMUS["Semua kecuali saya"] = "Everyone except me"; KAMUS["penerima"] = "assignees"; KAMUS["Nama penerima"] = "Assignee names";
/* CH-125 */ KAMUS["Ubah deadline"] = "Change deadline"; KAMUS["Kosongkan tanggal untuk menghapus deadline."] = "Clear the date to remove the deadline.";
/* T4.16 */ KAMUS["Lampiran ditambah"] = "Attachment added"; KAMUS["Lampiran dihapus"] = "Attachment deleted"; KAMUS["Ditambah oleh"] = "Added by"; KAMUS["Tautan"] = "Link"; KAMUS["Terbaru"] = "Latest";
/* T4.11 */ KAMUS["Laporan Akhir diajukan"] = "Final Report submitted"; KAMUS["Laporan Akhir disetujui"] = "Final Report approved"; KAMUS["Laporan Akhir dikembalikan"] = "Final Report returned"; KAMUS["Perpanjangan deadline diminta"] = "Deadline extension requested"; KAMUS["Perpanjangan deadline disetujui"] = "Deadline extension approved"; KAMUS["Perpanjangan deadline ditolak"] = "Deadline extension rejected"; KAMUS["Dikembalikan oleh"] = "Returned by"; KAMUS["Diminta oleh"] = "Requested by"; KAMUS["s.d. Minggu Ini"] = "To date (this week)"; KAMUS["sel diubah oleh"] = "cells changed by"; KAMUS["Update Progress"] = "Update Progress"; KAMUS["kosong"] = "empty"; KAMUS["lainnya"] = "more"; KAMUS["dan"] = "and"; KAMUS["banyak Activity"] = "several Activities"; KAMUS["Tampilkan semua Update Progress"] = "Show all Progress updates"; KAMUS["Dihapus oleh"] = "Deleted by"; KAMUS["Direvisi oleh"] = "Revised by"; KAMUS["Diajukan oleh"] = "Submitted by"; KAMUS["Disetujui oleh"] = "Approved by"; KAMUS["Ditolak oleh"] = "Rejected by"; KAMUS["Timeline Project direvisi"] = "Project Timeline revised"; KAMUS["Usulan revisi Timeline ditolak"] = "Timeline revision proposal rejected"; KAMUS["Revisi Timeline disetujui"] = "Timeline revision approved"; KAMUS["Activity dihapus"] = "Activity deleted"; KAMUS["Riwayat Project"] = "Project history"; KAMUS["Lihat"] = "View"; KAMUS["Tidak dapat membuka"] = "Cannot open"; KAMUS["Memuat pratinjau…"] = "Loading preview…"; KAMUS["Jenis berkas ini tidak dapat dipratinjau. Unduh untuk membukanya."] = "This file type cannot be previewed. Download it to open."; KAMUS["Pratinjau menampilkan 40 halaman pertama; unduh untuk membaca semuanya."] = "The preview shows the first 40 pages; download to read all."; KAMUS["Pratinjau tidak dapat ditampilkan. Gunakan tombol Unduh."] = "The preview cannot be shown. Use the Download button."; KAMUS["Salin"] = "Copy"; KAMUS["Tersalin"] = "Copied"; KAMUS["Buka di tab baru"] = "Open in new tab"; KAMUS["Alamat tautan"] = "Link address"; KAMUS["Hanya anggota Project Team dan Staff pemilik yang dapat menambah lampiran."] = "Only Project Team members and the owner Staff can add attachments."; KAMUS["Project sudah selesai; lampiran tidak dapat ditambah."] = "The Project is completed; attachments can no longer be added."; KAMUS["Project nonaktif; lampiran tidak dapat ditambah."] = "The Project is inactive; attachments cannot be added."; KAMUS["Laporan Akhir"] = "Final Report"; KAMUS["Lampiran"] = "Attachments"; KAMUS["Belum diajukan"] = "Not submitted"; KAMUS["Menunggu review"] = "Awaiting review"; KAMUS["Dikembalikan"] = "Returned"; KAMUS["Disetujui"] = "Approved"; KAMUS["Menunggu"] = "Pending"; KAMUS["Setuju"] = "Approved"; KAMUS["Mengembalikan"] = "Returned it"; KAMUS["Ditutup"] = "Closed"; KAMUS["Ditolak"] = "Rejected"; KAMUS["Rancangan"] = "Design"; KAMUS["Data"] = "Data"; KAMUS["Dokumentasi"] = "Documentation"; KAMUS["Project butuh Leader. Laporan Akhir tertahan sampai Staff menunjuk Leader baru."] = "The Project needs a Leader. The Final Report is on hold until Staff appoints a new Leader."; KAMUS["Laporan sedang direview; hitungan deadline berhenti."] = "The report is under review; the deadline count is paused."; KAMUS["Deadline revisi"] = "Revision deadline"; KAMUS["Deadline pengajuan"] = "Submission deadline"; KAMUS["Terlambat"] = "Late"; KAMUS["Terlambat berat"] = "Severely late"; KAMUS["hari"] = "days"; KAMUS["dijeda"] = "paused"; KAMUS["Isi Project berubah setelah laporan diajukan."] = "Project content changed after the report was submitted."; KAMUS["Putaran"] = "Round"; KAMUS["Unduh Laporan Akhir"] = "Download Final Report"; KAMUS["Perpanjangan deadline"] = "Deadline extension"; KAMUS["Revisi"] = "Revision"; KAMUS["Pengajuan"] = "Submission"; KAMUS["Setujui"] = "Approve"; KAMUS["Tolak"] = "Reject"; KAMUS["Ajukan revisi"] = "Submit revision"; KAMUS["Ajukan Laporan Akhir"] = "Submit Final Report"; KAMUS["Kembalikan laporan"] = "Return report"; KAMUS["Minta perpanjangan"] = "Request extension"; KAMUS["Kembalikan ke Berjalan"] = "Return to In progress"; KAMUS["Belum ada Laporan Akhir. Leader mengajukannya dalam bentuk satu berkas PDF."] = "No Final Report yet. The Leader submits it as a single PDF file."; KAMUS["Kuota hampir penuh."] = "Quota almost full."; KAMUS["Belum ada lampiran."] = "No attachments yet."; KAMUS["Tambah tautan"] = "Add link"; KAMUS["Unggah berkas"] = "Upload file"; KAMUS["Unduh"] = "Download"; KAMUS["Buka tautan"] = "Open link"; KAMUS["Hapus lampiran"] = "Delete attachment"; KAMUS["Tidak dapat mengunduh"] = "Cannot download"; KAMUS["Berkas tidak dapat dibaca."] = "The file cannot be read."; KAMUS["Unggahan terputus atau terlalu lama. Cek jaringan lalu coba lagi."] = "The upload was interrupted or took too long. Check the network and try again."; KAMUS["Mengunggah…"] = "Uploading…"; KAMUS["Pilih berkas dulu."] = "Choose a file first."; KAMUS["Laporan Akhir harus berupa satu berkas PDF."] = "The Final Report must be a single PDF file."; KAMUS["Jenis berkas tidak diizinkan (diizinkan: pdf, docx, xlsx, pptx, csv, jpg, jpeg, png)."] = "File type not allowed (allowed: pdf, docx, xlsx, pptx, csv, jpg, jpeg, png)."; KAMUS["Berkas kosong."] = "The file is empty."; KAMUS["Ukuran berkas maksimal 20 MB."] = "Maximum file size is 20 MB."; KAMUS["Ajukan revisi Laporan Akhir"] = "Submit Final Report revision"; KAMUS["Satu berkas PDF, maksimal 20 MB. Reviewer (Staff pemilik dan Staff pengampu anggota) akan diberi tahu."] = "One PDF file, maximum 20 MB. Reviewers (owner Staff and members' supervising Staff) will be notified."; KAMUS["Berkas PDF"] = "PDF file"; KAMUS["Ajukan laporan"] = "Submit report"; KAMUS["Setujui Laporan Akhir?"] = "Approve the Final Report?"; KAMUS["Bila semua Reviewer setuju, Project menjadi Selesai (COMPLETED) dan terkunci."] = "If all Reviewers approve, the Project becomes Completed (COMPLETED) and can no longer be changed."; KAMUS["Catatan"] = "Note"; KAMUS["Catatan wajib diisi."] = "Note is required."; KAMUS["Kembalikan Laporan Akhir"] = "Return the Final Report"; KAMUS["Leader memperbaiki lalu mengajukan ulang. Satu Reviewer cukup untuk mengembalikan."] = "The Leader fixes it and submits again. One Reviewer is enough to return it."; KAMUS["Minta perpanjangan deadline"] = "Request deadline extension"; KAMUS["Staff pemilik memutuskan. Bila disetujui, deadline revisi bertambah."] = "The owner Staff decides. If approved, the revision deadline is extended."; KAMUS["Staff pemilik memutuskan. Bila disetujui, deadline pengajuan bertambah."] = "The owner Staff decides. If approved, the submission deadline is extended."; KAMUS["Kirim permohonan"] = "Send request"; KAMUS["Setujui perpanjangan?"] = "Approve the extension?"; KAMUS["Tolak perpanjangan?"] = "Reject the extension?"; KAMUS["Deadline bertambah sesuai permohonan."] = "The deadline is extended as requested."; KAMUS["Deadline tetap."] = "The deadline stays."; KAMUS["Nonaktifkan Project"] = "Deactivate Project"; KAMUS["Hitungan deadline Laporan Akhir berhenti selama Project nonaktif. Anggota diberi tahu."] = "The Final Report deadline count pauses while the Project is inactive. Members are notified."; KAMUS["Ditunda (dapat dilanjutkan)"] = "Postponed (can be resumed)"; KAMUS["Dibatalkan"] = "Cancelled"; KAMUS["Ditunda"] = "Postponed"; KAMUS["Nonaktifkan"] = "Deactivate"; KAMUS["Aktifkan kembali Project?"] = "Reactivate the Project?"; KAMUS["Status kembali seperti sebelum nonaktif. Hitungan deadline Laporan Akhir berlanjut."] = "The status returns to what it was before. The Final Report deadline count resumes."; KAMUS["Aktifkan kembali"] = "Reactivate"; KAMUS["Project kembali Berjalan. Deadline pengajuan Laporan Akhir dihitung ulang otomatis saat Project siap diselesaikan lagi."] = "The Project returns to In progress. The Final Report submission deadline is recalculated automatically when the Project is ready to be completed again."; KAMUS["Laporan Akhir yang sedang direview akan otomatis dikembalikan."] = "The Final Report under review will be returned automatically."; KAMUS["Deadline baru pengajuan Laporan Akhir"] = "New Final Report submission deadline"; KAMUS["Deadline baru wajib diisi."] = "The new deadline is required."; KAMUS["Unggah"] = "Upload"; KAMUS["Tambah"] = "Add"; KAMUS["Berkas"] = "File"; KAMUS["pdf, docx, xlsx, pptx, csv, jpg, png. Maksimal 20 MB per berkas; kuota Project 50 MB."] = "pdf, docx, xlsx, pptx, csv, jpg, png. Maximum 20 MB per file; Project quota 50 MB."; KAMUS["Alamat tautan (https://)"] = "Link address (https://)"; KAMUS["Judul"] = "Title"; KAMUS["Kategori"] = "Category"; KAMUS["Activity terkait"] = "Related Activity"; KAMUS["Judul wajib diisi."] = "Title is required."; KAMUS["Alamat tautan wajib diisi."] = "Link address is required."; KAMUS["Hapus lampiran?"] = "Delete attachment?"; KAMUS["Berkas dipindah ke Tempat Sampah Drive. Pengunggah, Leader, dan Staff pemilik dapat menghapus."] = "The file moves to the Drive Trash. The uploader, the Leader, and the owner Staff can delete."; KAMUS["Hapus"] = "Delete";
var ML = {p: 0, cap: 30, t: null, t1: null, t2: null};
var MLQ = {q: [], jalan: false, tunggu: [], gen: 0};
var ML_PINDAH = false;
function mlKurang() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
function mlTahap(n) {   // T1.68: tahap loading masuk antrean; tiap teks tampil minimal ~0,45 dtk dengan transisi geser-pudar
  var tk = {1: ['Menghubungkan ke server…', 30], 2: ['Memeriksa akun…', 68], 3: ['Memuat aplikasi…', 92], 4: ['Aplikasi siap', 100]}[n]; if (!tk) { return; }
  MLQ.q.push(tk); mlJalan();
}
function mlSiapEfek(t) {   // "Aplikasi siap": teks hijau menyala + ikon centang bergambar sendiri
  t.classList.add('ml-siap');
  t.innerHTML = '<svg class="ml-ck" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M7.6 12.4l3 3 5.8-6.4"/></svg><span>' + esc(tt('Aplikasi siap')) + '</span>';
  var b = el('mlIsi'); if (b && b.parentNode) { b.parentNode.classList.add('siap'); }
}
async function mlJalan() {
  if (MLQ.jalan) { return; } MLQ.jalan = true; var g = MLQ.gen;
  while (MLQ.q.length && g === MLQ.gen) {
    var tk = MLQ.q.shift(); ML.cap = tk[1]; var t = el('muatTeks');
    if (t && t.textContent !== tt(tk[0])) {
      if (mlKurang()) { t.textContent = tt(tk[0]); }
      else {
        t.classList.add('ml-out'); await tunda(190); if (g !== MLQ.gen) { break; }
        t.textContent = tt(tk[0]); t.classList.remove('ml-out'); t.classList.add('ml-in'); void t.offsetWidth; t.classList.remove('ml-in');
      }
    }
    if (t && tk[1] === 100 && g === MLQ.gen) { mlSiapEfek(t); }
    await tunda(MLQ.q.length || tk[1] < 100 ? 450 : 0);
  }
  if (g === MLQ.gen) { MLQ.jalan = false; var w = MLQ.tunggu; MLQ.tunggu = []; w.forEach(function (f) { f(); }); }
}
function mlKosong() { return new Promise(function (ok) { if (!MLQ.jalan && !MLQ.q.length) { ok(); } else { MLQ.tunggu.push(ok); } }); }
async function mlSiap() {   // tampilkan "Aplikasi siap" sebentar (T4.12: tahan dipangkas dari 1000 ke 400 ms; dilewati bila tab tersembunyi), lalu isi kartu loading memudar sebelum berganti layar
  await mlKosong(); mlTahap(4); await mlKosong();
  if (ML.t) { clearInterval(ML.t); ML.t = null; } var b = el('mlIsi'); if (b) { b.style.width = '100%'; }
  if (!document.hidden) { await tunda(mlKurang() ? 250 : 400); }
  var m = document.querySelector('#vMuat .ml'); if (m && !mlKurang() && !document.hidden) { m.classList.add('ml-pergi'); await tunda(230); }
  ML_PINDAH = !mlKurang();
}
function mlMulai() {
  mlHenti(); ML.p = 0; var i = el('mlIsi'); if (i) { i.style.transition = 'none'; i.style.width = '0'; void i.offsetWidth; i.style.transition = ''; }
  el('mlLambat').hidden = true; el('mlCoba').hidden = true;
  ML_PINDAH = false; MLQ.gen++; MLQ.q = []; MLQ.jalan = false; MLQ.tunggu = []; var m0 = document.querySelector('#vMuat .ml'); if (m0) { m0.classList.remove('ml-pergi'); } var t0 = el('muatTeks'); var b0 = el('mlIsi'); if (b0 && b0.parentNode) { b0.parentNode.classList.remove('siap'); } if (t0) { t0.classList.remove('ml-out', 'ml-in', 'ml-siap'); t0.textContent = tt('Menghubungkan ke server…'); } ML.cap = 30;
  ML.t = setInterval(function () { ML.p += (ML.cap - ML.p) * 0.07; var b = el('mlIsi'); if (b) { b.style.width = ML.p.toFixed(1) + '%'; } }, 120);
  ML.t1 = setTimeout(function () { el('mlLambat').hidden = false; }, 8000);
  ML.t2 = setTimeout(function () { el('mlCoba').hidden = false; }, 20000);
}
function mlHenti() { ['t'].forEach(function (k) { if (ML[k]) { clearInterval(ML[k]); ML[k] = null; } }); ['t1', 't2'].forEach(function (k) { if (ML[k]) { clearTimeout(ML[k]); ML[k] = null; } }); }
function mlSelesai() {
  return new Promise(function (ok) { if (ML.t) { clearInterval(ML.t); ML.t = null; } var b = el('mlIsi'); if (b) { b.style.width = '100%'; } setTimeout(ok, 280); });
}
/* CH-234 */ KAMUS["Dibuka untuk perbaikan"] = "Opened for correction"; KAMUS["sampai"] = "until"; KAMUS["Project Selesai terkunci"] = "Completed Project is locked"; KAMUS["Tutup perbaikan"] = "Close correction"; KAMUS["Buka perbaikan"] = "Open for correction"; KAMUS["ditutup"] = "closed"; KAMUS["Riwayat perbaikan"] = "Correction history"; KAMUS["Buka Project untuk perbaikan?"] = "Open Project for correction?"; KAMUS["Tim, judul dan tujuan, lampiran, Gantt, dan revisi Timeline dapat diubah lagi oleh yang berhak. Status tetap Selesai. Tertutup sendiri setelah 3 hari."] = "Team, title and purpose, attachments, Gantt, and Timeline revisions can be changed again by those allowed. Status stays Completed. Closes automatically after 3 days."; KAMUS["Tutup perbaikan?"] = "Close correction?"; KAMUS["Project terkunci kembali."] = "The Project will be locked again."; KAMUS["Bila semua Reviewer setuju, Project menjadi Selesai (COMPLETED) dan terkunci."] = "When all Reviewers approve, the Project becomes Completed and is locked.";
/* CH-235 */ KAMUS["Project sudah Selesai. Perubahan Anda langsung tersimpan."] = "This Project is completed. Your changes are saved right away."; KAMUS["Anggota tim yang masih Active dapat mengubah Project ini lagi. Status tetap Selesai. Tertutup sendiri setelah 3 hari."] = "Active team members can edit this Project again. It stays Completed and closes by itself after 3 days.";
KAMUS["Perubahan oleh Staff"] = "Change by Staff"; KAMUS["Diubah oleh"] = "Changed by";
Object.assign(KAMUS, {'pilih Saya bila Anda yang memimpin': 'choose Me if you lead it', 'Unggah Laporan Akhir': 'Upload Final Report', 'Unggah laporan': 'Upload report', 'Belum ada Laporan Akhir. Unggah satu berkas PDF untuk menyelesaikan Project.': 'No Final Report yet. Upload one PDF to complete the Project.', 'Satu berkas PDF, maksimal 20 MB. Anda tidak perlu menyetujui laporan sendiri. Bila ada anggota tim Staff lain, Staff tersebut mereview; bila tidak ada, Project langsung Selesai.': 'One PDF, max 20 MB. You do not approve your own report. If another Staff\'s team member is involved, that Staff reviews it; otherwise the Project is completed right away.'});

/* ---------- CH-270: Staff rekan Project dan ambil alih Leader ---------- */
Object.assign(KAMUS, {'Staff rekan': 'Co-Staff', 'menunggu': 'pending', 'Undang Staff rekan': 'Invite co-Staff', 'Undang': 'Invite', 'Keluarkan': 'Remove', 'Terima': 'Accept', 'Keluar dari Staff rekan': 'Leave as co-Staff', 'Ambil alih Leader': 'Take over as Leader', 'Undangan Staff rekan': 'Co-Staff invitations', 'diundang oleh': 'invited by',
  'Bila menerima, hak Anda di Project itu sama dengan Staff pemilik.': 'If you accept, you get the same rights as the owner Staff in that Project.', 'Anda diundang sebagai Staff rekan Project ini.': 'You are invited as co-Staff of this Project.', 'Anda akan memimpin Project ini. Leader lama menjadi Member.': 'You will lead this Project. The previous Leader becomes a Member.',
  'Staff yang diundang bergabung setelah ia setuju, dengan hak yang sama seperti Staff pemilik.': 'The invited Staff joins after accepting, with the same rights as the owner Staff.', 'Tidak ada Staff yang dapat diundang.': 'No Staff available to invite.', 'Pilih Staff': 'Choose Staff', 'Usulan pendamping Student untuk Anda': 'Student companion requests for you', 'Anda diusulkan menjadi Staff pendamping oleh': 'You were proposed as companion Staff by', 'Batalkan usulan': 'Cancel proposal'});
function pjRekanHtml(d) {
  var l = d.rekan || [];
  if (!d.rekan_undang && !(d.rekan_keluarkan && l.length)) { return ''; }
  return '<div style="margin-top:14px"><div class="pn-st"><h3 style="margin:0">' + esc(tt('Staff rekan')) + '</h3><span class="grow"></span>' + (d.rekan_undang ? '<button type="button" class="s" style="margin:0" onclick="pjRekanBuka()">' + esc(tt('Undang')) + '</button>' : '') + '</div>' +
    l.map(function (x) {
      return '<div class="baris" style="cursor:default"><div class="grow"><b>' + esc(x.nama) + '</b>' + (x.status === 'MENUNGGU' ? ' <span class="pn-chip pn-k1">' + esc(tt('Menunggu persetujuan')) + '</span>' : '') + '</div>' +
        (d.rekan_keluarkan ? '<button type="button" class="s" style="margin:0" onclick="pjRekanTanya(\'KELUARKAN\',\'' + esc(x.id) + '\')">' + esc(tt(x.status === 'MENUNGGU' ? 'Batalkan' : 'Keluarkan')) + '</button>' : '') + '</div>';
    }).join('') + '</div>';
}
function pjRekanBanner(d) {
  if (d.rekan_saya === 'MENUNGGU') { return '<div class="pj-bn"><b>' + esc(tt('Anda diundang sebagai Staff rekan Project ini.')) + '</b><br><span class="m">' + esc(tt('Bila menerima, hak Anda di Project itu sama dengan Staff pemilik.')) + '</span><div style="margin-top:8px"><button type="button" onclick="pjRekanTanya(\'SETUJU\')">' + esc(tt('Terima')) + '</button> <button type="button" class="s" onclick="pjRekanTanya(\'TOLAK\')">' + esc(tt('Tolak')) + '</button></div></div>'; }
  if (d.rekan_saya === 'AKTIF') { return '<div class="pj-bn"><button type="button" class="s" style="margin:0" onclick="pjRekanTanya(\'KELUAR\')">' + esc(tt('Keluar dari Staff rekan')) + '</button></div>'; }
  return '';
}
function pjRekanTanya(tindakan, pid) {
  var j = {SETUJU: 'Terima', TOLAK: 'Tolak', KELUAR: 'Keluar dari Staff rekan', KELUARKAN: 'Keluarkan'}[tindakan];
  PJ.ketukan = uuid();
  dlg('<h3>' + esc(tt(j)) + '?</h3><p class="m">' + esc((PJ.det || {}).nama || '') + '</p><div class="galat" id="pjGalat" role="alert"></div><button id="pjKirim" onclick="pjRekanKirim(\'' + tindakan + '\',\'' + esc(pid || '') + '\')">' + esc(tt(j)) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
}
async function pjRekanKirim(tindakan, pid) {
  var ok = await pjTulisTim('proyek_rekan_ubah', {tindakan: tindakan, person_id: pid});
  if (!ok) { return; }
  PJ.undangan = (PJ.undangan || []).filter(function (x) { return x.project_id !== PJ.id; });
  if (tindakan === 'TOLAK' || tindakan === 'KELUAR') { PJ.daftar = null; pjKembali(); }
  if (typeof segarTindakan === 'function') { segarTindakan(true); }
}
async function pjRekanBuka() {
  PJ.ketukan = uuid();
  dlg('<h3>' + esc(tt('Undang Staff rekan')) + '</h3>' + skBaris() + skBaris());
  var r = await ambil('proyek_rekan_daftar', {project_id: PJ.id}, {langsung: true});
  if (r.kode_hasil !== 'OK') { dlg('<h3>' + esc(tt('Undang Staff rekan')) + '</h3><p class="galat">' + esc(pesanHasil(r).teks) + '</p><button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>'); return; }
  var c = r.data.calon || [];
  dlg('<h3>' + esc(tt('Undang Staff rekan')) + '</h3><p class="m">' + esc(tt('Staff yang diundang bergabung setelah ia setuju, dengan hak yang sama seperti Staff pemilik.')) + '</p>' +
    (c.length ? '<label for="pjRekan">' + esc(tt('Pilih Staff')) + '</label><select id="pjRekan">' + c.map(function (x) { return '<option value="' + esc(x.id) + '">' + esc(x.nama) + '</option>'; }).join('') + '</select>' : '<p class="m">' + esc(tt('Tidak ada Staff yang dapat diundang.')) + '</p>') +
    '<div class="galat" id="pjGalat" role="alert"></div>' + (c.length ? '<button id="pjKirim" onclick="pjTulisTim(\'proyek_rekan_ubah\',{tindakan:\'UNDANG\',person_id:el(\'pjRekan\').value})">' + esc(tt('Undang')) + '</button> ' : '') + '<button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
}
function pjAmbilAlih() {
  PJ.ketukan = uuid();
  dlg('<h3>' + esc(tt('Ambil alih Leader')) + '?</h3><p class="m">' + esc(tt('Anda akan memimpin Project ini. Leader lama menjadi Member.')) + '</p><div class="galat" id="pjGalat" role="alert"></div><button id="pjKirim" onclick="pjTulisTim(\'proyek_leader_ganti\',{person_id:PJ.det.saya_id})">' + esc(tt('Ambil alih Leader')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
}
