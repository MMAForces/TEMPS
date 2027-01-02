/* TEMPS-Web | js/app/23-asesmen-staff.js | dipecah dari Index.html v860 (baris 11393-12833) | Web 861 | 7 Des 2026 */
/* ---------- T3.2b: Asesmen untuk Staff (Modul 10): tab Menilai tim (kerangka form PN), Tinjau Peer, Kepatuhan ---------- */
/* Komponen tab bersama: tbHtml menulis markup, tbPasang (otomatis lewat MutationObserver) memasang indikator, tbSet mengganti tab di tempat */
var TB_PREV = {}, TB_KURANG = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
function tbHtml(id, items, aktif, fn, opt) {   // items: [[kunci, teks, rawHtml?]]; fn: nama fungsi global yang dipanggil dengan kunci tab
  opt = opt || {};
  return '<div class="tb-wrap' + (opt.lepas ? ' lepas' : '') + '" data-tb="' + esc(id) + '"' + (opt.pn ? ' data-pn="' + esc(opt.pn) + '"' : '') + '><div class="tb" role="tablist"' + (opt.label ? ' aria-label="' + esc(opt.label) + '"' : '') + '><div class="tb-ind"><i></i></div>' +
    items.map(function (x) { var on = x[0] === aktif; return '<button type="button" role="tab" data-k="' + esc(x[0]) + '" aria-selected="' + (on ? 'true' : 'false') + '" tabindex="' + (on ? 0 : -1) + '" onclick="' + fn + '(\'' + String(x[0]).replace(/'/g, "\\'") + '\')">' + (x[2] ? x[1] : esc(x[1])) + '</button>'; }).join('') +
    '</div><button type="button" class="cv k" tabindex="-1" aria-hidden="true" onclick="tbGeser(this,-1)">‹</button><button type="button" class="cv n" tabindex="-1" aria-hidden="true" onclick="tbGeser(this,1)">›</button></div>';
}
function tbGeser(b, d) { var w = b.parentNode, bar = w && w.firstChild; if (bar) { bar.scrollBy({left: d * 160, behavior: 'smooth'}); } }
function tbUkur(w) {
  var bar = w.firstChild, ind = bar.firstChild, b = bar.querySelector('[aria-selected="true"]');
  if (!b) { ind.style.width = '0px'; return; }
  ind.style.width = b.offsetWidth + 'px'; ind.style.transform = 'translateX(' + b.offsetLeft + 'px)';
}
function tbTepi(w) { var bar = w.firstChild; w.classList.toggle('l', bar.scrollLeft > 4); w.classList.toggle('r', bar.scrollLeft + bar.clientWidth < bar.scrollWidth - 4); }
function tbGulir(w, b, cepat) { var bar = w.firstChild; if (bar.scrollWidth <= bar.clientWidth + 2) { return; } bar.scrollTo({left: Math.max(0, b.offsetLeft - (bar.clientWidth - b.offsetWidth) / 2), behavior: cepat || (TB_KURANG && TB_KURANG.matches) ? 'auto' : 'smooth'}); }
function tbAnim(w, kanan) {   // isi panel masuk dari arah tab tujuan
  if (TB_KURANG && TB_KURANG.matches) { return; }
  var pid = w.getAttribute('data-pn'), t = pid ? el(pid) : w.nextElementSibling; if (!t) { return; }
  t.classList.remove('tb-in-r', 'tb-in-l'); void t.offsetWidth; t.classList.add(kanan ? 'tb-in-r' : 'tb-in-l');
  t.addEventListener('animationend', function f(e) { if (e.animationName === 'tbMasukR' || e.animationName === 'tbMasukL') { t.classList.remove('tb-in-r', 'tb-in-l'); t.removeEventListener('animationend', f); } });
}
function tbIsi(w) { var bar = w.firstChild, bs = [].slice.call(bar.querySelectorAll('[role="tab"]')), ai = -1; bs.forEach(function (b, i) { if (b.getAttribute('aria-selected') === 'true') { ai = i; } }); return {bs: bs, ai: ai}; }
function tbInit(w) {
  w.setAttribute('data-ok', '1');
  var bar = w.firstChild, ind = bar.firstChild, id = w.getAttribute('data-tb') || '', x = tbIsi(w), p = TB_PREV[id], anim = false;
  if (x.ai >= 0 && p && p.i !== x.ai && p.n === x.bs.length && !SEGAR_JALAN && !(TB_KURANG && TB_KURANG.matches)) {   // segar ulang global/otomatis menggambar ulang baris tab: jangan menganimasikan perpindahan palsu
    anim = true; ind.style.transition = 'none'; ind.style.width = p.w + 'px'; ind.style.transform = 'translateX(' + p.l + 'px)'; void ind.offsetWidth; ind.style.transition = '';
    tbAnim(w, x.ai > p.i);
  }
  if (p && p.sl && (anim || p.i === x.ai)) { bar.scrollLeft = p.sl; }   // baris tab digambar ulang: posisi geser lama dipulihkan seketika, agar tab terpilih hanya bergeser dari posisi tadi ke tengah (bukan dari awal baris)
  if (!anim) { ind.style.transition = 'none'; }   // baris tab baru digambar: indikator langsung di tempat (tanpa meluncur dari kiri)
  tbUkur(w);
  if (!anim) { void ind.offsetWidth; ind.style.transition = ''; }
  if (x.ai >= 0) { var b = x.bs[x.ai]; TB_PREV[id] = {i: x.ai, l: b.offsetLeft, w: b.offsetWidth, n: x.bs.length, sl: bar.scrollLeft}; tbGulir(w, b, !anim); }
  tbSusul(w);
  bar.addEventListener('scroll', function () { tbTepi(w); var q = TB_PREV[id]; if (q) { q.sl = bar.scrollLeft; } }, {passive: true}); tbTepi(w);
  if (window.ResizeObserver) { var ro = new ResizeObserver(function () { tbUkur(w); tbTepi(w); }); x.bs.forEach(function (b) { ro.observe(b); });   // lebar tab berubah (teks diganti): indikator ikut
    var rb = new ResizeObserver(function () { ind.style.transition = 'none'; tbUkur(w); tbTepi(w); void ind.offsetWidth; ind.style.transition = ''; }); rb.observe(bar); }   // Index 596: lebar baris tab berubah (scrollbar kartu muncul/hilang, layar diubah): indikator langsung pas, tidak meluncur
}
function tbSet(w, k) {   // ganti tab di tempat (baris tab tidak digambar ulang)
  if (!w) { return; }
  var x = tbIsi(w), ai = -1, id = w.getAttribute('data-tb') || '';
  x.bs.forEach(function (b, i) { var on = b.getAttribute('data-k') === k; b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; if (on) { ai = i; } });
  if (ai < 0) { return; }
  var p = TB_PREV[id]; if (p && p.i !== ai && !SEGAR_JALAN) { tbAnim(w, ai > p.i); }
  tbUkur(w); var b = x.bs[ai]; TB_PREV[id] = {i: ai, l: b.offsetLeft, w: b.offsetWidth, n: x.bs.length, sl: w.firstChild.scrollLeft}; tbGulir(w, b); tbTepi(w); tbSusul(w);
}
/* CH-244: batang tab menempel (bukan bentuk pil lepas) menyatu dengan header di bawahnya: sudut atas header lurus, tanpa celah, ikut menempel tepat di bawah tab */
function tbSambung() {
  var ws = document.querySelectorAll('#isi .tb-wrap:not(.lepas)'), pakai = [], i, w;
  for (i = 0; i < ws.length; i++) {
    w = ws[i]; if (!w.offsetParent) { continue; }
    var k = null, n = w.nextElementSibling;
    while (n && !k) { if (n.offsetParent) { k = n.matches('.kartu') ? n : [].slice.call(n.querySelectorAll('.kartu')).filter(function (x) { return x.offsetParent; })[0] || null; } n = n.nextElementSibling; }
    if (!k) { continue; }
    pakai.push(k);
    var p = k.parentNode; while (p && p !== w.parentNode && p.id !== 'isi') { p.classList.add('tb-smw'); p = p.parentNode; }
    var atas = k.getBoundingClientRect().top; [].forEach.call(k.parentNode.children, function (x) { if (x !== k && x.matches('.kartu') && x.offsetParent && Math.abs(x.getBoundingClientRect().top - atas) < 3) { pakai.push(x); } });
    var r = document.documentElement.style; if (w.getAttribute('data-tb') === 'perf') { r.setProperty('--tbh', w.offsetHeight + 'px'); }
    if (k.matches('.pj-hd')) { var th = (w.offsetHeight - 1) + 'px'; if (k.parentNode.style.getPropertyValue('--angh') !== th) { k.parentNode.style.setProperty('--angh', th); } }   // judul kartu lain menempel DI BAWAH header Project, bukan di belakangnya
    var kp = k.matches('.pj-hd,.pj-lh') ? k : k.querySelector(':scope>.ar-jd,:scope>.pn-st,:scope>.lk1,:scope>.rk-hd');
    if (kp) { kp.classList.add('tb-kpl'); var h = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hh')) || 68; var v = (h + w.offsetHeight - 1) + 'px'; if (kp.style.getPropertyValue('--tb-atas') !== v) { kp.style.setProperty('--tb-atas', v); } }
  }
  [].forEach.call(document.querySelectorAll('.tb-smb'), function (x) { if (pakai.indexOf(x) < 0) { x.classList.remove('tb-smb'); } });
  pakai.forEach(function (x) { if (!x.classList.contains('tb-smb')) { x.classList.add('tb-smb'); } });
}
(function () {
  var antre = 0, jadwal = function () { if (antre) { return; } antre = requestAnimationFrame(function () { antre = 0; try { tbSambung(); } catch (e) { } }); };
  var mulai = function () { var s = el('isi'); if (s && window.MutationObserver) { new MutationObserver(jadwal).observe(s, {childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'style']}); jadwal(); } };
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', mulai); } else { mulai(); }
  window.addEventListener('resize', jadwal);
})();
function tbPasang() { var ws = document.querySelectorAll('.tb-wrap:not([data-ok])'); for (var i = 0; i < ws.length; i++) { tbInit(ws[i]); } }
/* Index 599: transisi halus dari kerangka (skeleton) ke isi data. Hanya bila yang diganti memang kerangka (.sk-b): isi yang digambar ulang oleh Sync/segar tidak berkedip. */
(function () {
  function kerangka(n) { return n.nodeType === 1 && (n.classList.contains('sk-b') || !!n.querySelector('.sk-b')); }
  function mulai() {
    if (!window.MutationObserver || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) { return; }
    new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) {
        var m = ms[i]; if (!m.addedNodes.length || !m.removedNodes.length) { continue; }
        if (SEGAR_JALAN || Date.now() < TANPA_ANIM) { continue; }   // Index 625: render ulang senyap (Sync) tidak memutar animasi masuk lagi
        if (m.target && (m.target.id === 'isi' || m.target.id === 'konf' || (m.target.classList && m.target.classList.contains('ap-w')))) { continue; }   // Index 701: render ulang SELURUH halaman (mis. Approval) tidak boleh memudar lagi sesudah tergambar; pemudaran lembut hanya untuk wadah yang kerangkanya diganti isi
        if (el('isi') && el('isi').classList.contains('entri-tahan')) { continue; }
        if (m.target && /^(rkWadah|smWadah|pjWadah|pjRenW|tkWadah)$/.test(m.target.id || '')) { continue; }   // Index 625: wadah ini sudah punya animasi masuk sendiri; jangan ditumpuk
        var dariSk = false, j; for (j = 0; j < m.removedNodes.length && !dariSk; j++) { dariSk = kerangka(m.removedNodes[j]); }
        if (!dariSk) { continue; }
        for (j = 0; j < m.addedNodes.length; j++) {
          var n = m.addedNodes[j]; if (n.nodeType !== 1 || kerangka(n) || n.classList.contains('sr-only')) { continue; }
          n.classList.add('sk-in'); n.addEventListener('animationend', function f(e) { if (e.animationName === 'skMasuk') { e.currentTarget.classList.remove('sk-in'); e.currentTarget.removeEventListener('animationend', f); } });
        }
      }
    }).observe(document.body, {childList: true, subtree: true});
  }
  if (document.body) { mulai(); } else { document.addEventListener('DOMContentLoaded', mulai); }
})();
function tbSusul(w) {   // Index 599: jaring pengaman: ukur ulang indikator beberapa kali sesudah dipasang/diganti (font web, tata letak, scrollbar baru stabil), tanpa memutus animasi yang sedang berjalan
  [80, 300, 800, 1800].forEach(function (t) { setTimeout(function () { if (w.isConnected) { tbUkur(w); tbTepi(w); } }, t); });
}
if (document.fonts && document.fonts.ready) { document.fonts.ready.then(function () { tbUkurSemua(); }); }
function tbUkurSemua() { var ws = document.querySelectorAll('.tb-wrap[data-ok]'); for (var i = 0; i < ws.length; i++) { tbUkur(ws[i]); tbTepi(ws[i]); } }
(function () {
  function mulai() { new MutationObserver(tbPasang).observe(document.body, {childList: true, subtree: true}); tbPasang(); }
  if (document.body) { mulai(); } else { document.addEventListener('DOMContentLoaded', mulai); }
  window.addEventListener('resize', tbUkurSemua); window.addEventListener('load', tbUkurSemua);
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(tbUkurSemua); }
  document.addEventListener('keydown', function (e) {
    var t = e.target; if (!t || !t.getAttribute || t.getAttribute('role') !== 'tab' || !t.closest('.tb-wrap')) { return; }
    var bs = [].slice.call(t.parentNode.querySelectorAll('[role="tab"]')), i = bs.indexOf(t), n = i;
    if (e.key === 'ArrowRight') { n = (i + 1) % bs.length; } else if (e.key === 'ArrowLeft') { n = (i - 1 + bs.length) % bs.length; } else if (e.key === 'Home') { n = 0; } else if (e.key === 'End') { n = bs.length - 1; } else { return; }
    e.preventDefault(); bs[n].focus(); bs[n].click();
  });
})();
/* Dropdown bertema TEMPS (pengganti <select> bawaan browser): ddHtml(label, [[nilai, teks]], aktif, namaFungsi) */
function ddHtml(label, daftar, aktif, fn) {
  var cur = daftar.filter(function (x) { return String(x[0]) === String(aktif); })[0] || daftar[0] || ['', ''];
  return '<div class="dd" data-fn="' + esc(fn) + '"><button type="button" class="dd-b" aria-haspopup="listbox" aria-expanded="false" aria-label="' + esc(label) + '" onclick="ddBuka(this)"><span class="dd-t">' + esc(cur[1]) + '</span><i aria-hidden="true"></i></button><ul class="dd-l" role="listbox" aria-label="' + esc(label) + '" hidden>' +
    daftar.map(function (x) { var on = String(x[0]) === String(cur[0]); return '<li role="option" tabindex="-1" data-v="' + esc(x[0]) + '" aria-selected="' + (on ? 'true' : 'false') + '" onclick="ddPilih(this)"><span>' + esc(x[1]) + '</span></li>'; }).join('') + '</ul></div>';
}
function ddTutup(d) { if (!d) { return; } var l = d.querySelector('.dd-l'), b = d.querySelector('.dd-b'); if (l && !l.hidden) { l.hidden = true; d.classList.remove('buka'); b.setAttribute('aria-expanded', 'false'); } }
function ddBuka(b) {
  var d = b.parentNode, l = d.querySelector('.dd-l'), tutup = !l.hidden;
  Array.prototype.forEach.call(document.querySelectorAll('.dd.buka'), ddTutup);
  if (tutup) { return; }
  l.hidden = false; d.classList.add('buka'); b.setAttribute('aria-expanded', 'true');
  var on = l.querySelector('[aria-selected="true"]') || l.firstChild; if (on) { on.focus({preventScroll: true}); try { on.scrollIntoView({block: 'nearest'}); } catch (e) {} }
}
function ddPilih(li) {
  var d = li.closest('.dd'), fn = d.getAttribute('data-fn'), v = li.getAttribute('data-v');
  d.querySelector('.dd-t').textContent = li.textContent;
  Array.prototype.forEach.call(d.querySelectorAll('[role="option"]'), function (x) { x.setAttribute('aria-selected', x === li ? 'true' : 'false'); });
  ddTutup(d); d.querySelector('.dd-b').focus();
  if (typeof window[fn] === 'function') { window[fn](v); }
}
document.addEventListener('click', function (e) { Array.prototype.forEach.call(document.querySelectorAll('.dd.buka'), function (d) { if (!d.contains(e.target)) { ddTutup(d); } }); });
document.addEventListener('keydown', function (e) {
  var d = e.target && e.target.closest ? e.target.closest('.dd') : null; if (!d) { return; }
  var l = d.querySelector('.dd-l'), o = Array.prototype.slice.call(l.querySelectorAll('[role="option"]'));
  if (e.key === 'Escape') { if (!l.hidden) { e.preventDefault(); ddTutup(d); d.querySelector('.dd-b').focus(); } return; }
  if (l.hidden) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); ddBuka(d.querySelector('.dd-b')); } return; }
  var i = o.indexOf(document.activeElement);
  if (e.key === 'ArrowDown') { e.preventDefault(); (o[Math.min(o.length - 1, i + 1)] || o[0]).focus(); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); (o[Math.max(0, i - 1)] || o[0]).focus(); }
  else if ((e.key === 'Enter' || e.key === ' ') && i >= 0) { e.preventDefault(); ddPilih(o[i]); }
  else if (e.key === 'Tab') { ddTutup(d); }
});
var SN = {tab: 'nilai', p: null, k: null, siklus: '', ket: {}};
function snTabBar() {
  return tbHtml('nilai', [['nilai', tt('Menilai tim')], ['peer', tt('Tinjau Peer')], ['patuh', tt('Kepatuhan')]], SN.tab, 'snTab');
}
function snTab(k) { if (SN.tab !== k) { SN.tab = k; SN.siklus = ''; tampilNilai(); } }
/* T3.3b: menu Performance (skor Mingguan dan Bulanan). Data: skor_lihat. Working Member melihat dirinya; Staff melihat timnya. */
var SKP = {d: null, jenis: 'MINGGU', periode: ''};
var SKP_BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
var SKP_P = [['P1', 'Teamwork & Collaboration'], ['P2', 'Communication & Coordination'], ['P3', 'Responsibility & Ownership'], ['P4', 'Initiative'], ['P5', 'Adaptability & Learning'], ['P6', 'Work Awareness & Reliability']];
var SKP_S = [['S1', 'Work Quality & Accuracy'], ['S2', 'Technical Competence'], ['S3', 'SOP & Work Discipline'], ['S4', 'Problem Solving & Decision Making'], ['S5', 'Achievement & Target Delivery'], ['S6', 'Research & Continuous Improvement']];
function skpData() { var o = {jenis: SKP.jenis}; if (SKP.periode) { o.periode = SKP.periode; } return o; }
function skpAngka(x) { if (x === null || x === undefined || x === '') { return '–'; } var s = (Math.round(Number(x) * 10) / 10).toFixed(1); return BAHASA === 'en' ? s : s.replace('.', ','); }
function skpPeriodeTeks(jenis, p) {   // MINGGU: kunci = Sabtu, tampil 'Senin - Sabtu'; BULAN: 'Oktober 2026'
  if (jenis === 'BULAN') { return SKP_BLN[Number(p.substring(5, 7)) - 1] + ' ' + p.substring(0, 4); }
  return pfMinggu(p) + ' ' + p.substring(0, 4);
}
function skpTab(j) { if (SKP.jenis !== j) { SKP.jenis = j; SKP.periode = ''; SKP.d = null; tampilPerforma(); } }
/* T3.4: tab Peringkat di menu Performance (peringkat_lihat). Enam tampilan: Overall / Employee / Student x lintas tim / per tim; Minggu ini dan Bulanan. */
var PK = {d: null, periode: '', tampilan: 'OVERALL', tim: null, group: ''};
/* CH-201 (Web 898): tab Peringkat = satu kartu tabel per bulan (kolom per minggu + Overall). Pemilih Tampilan, Tim, dan bulan di kanan judul. Tim awal = tim sendiri. Data: peringkat_tabel_lihat. */
function pkData() { var o = {tampilan: PK.tampilan}; if (PK.periode) { o.periode = PK.periode; } if (PK.tim !== null) { o.tim = PK.tim; } if (PK.group) { o.group_id = PK.group; } return o; }
function pkTimEf() { return PK.tim !== null ? PK.tim : (PK.d && PK.d.tim ? PK.d.tim : ''); }
function pkPilihTampilan(v) { PK.tampilan = v; skpMuat(); }
function pkPilihBulan(v) { PK.periode = v; skpMuat(); }
function pkPilihTim(v) { PK.tim = v; skpMuat(); }
function pkPilihGroup(v) { PK.group = v; PK.tim = null; skpMuat(); }
function pkGeser(a) {   // a = 1: bulan lebih lama; -1: lebih baru
  var d = PK.d; if (!d || !d.pilihan) { return; }
  var l = d.pilihan.bulan || [], i = l.indexOf(d.periode) + a; if (i < 0 || i >= l.length) { return; }
  PK.periode = l[i]; skpMuat();
}
function pkRangka() {   // kerangka seukuran asli, dipakai hanya saat belum ada data sama sekali
  var b = '', i;
  for (i = 0; i < 10; i++) { b += skB('100%', 30, ';margin:0 0 6px;border-radius:10px'); }
  return skKartu('<div class="sk-hd" style="margin-bottom:12px">' + skB('26%', 24) + '<span class="sk-sp"></span>' + skB('260px', 30, ';border-radius:15px') + '</div>' + b) + '<span class="sr-only" role="status">' + esc(tt('Memuat…')) + '</span>';
}
async function pkMuat() {   // aturan preload (4b): cache seketika; kerangka hanya di isi tabel; judul dan pemilih tetap tampil
  var w = el('skpWadah'); if (!w) { return; }
  var d0 = pkData(), tanda = JSON.stringify(d0);
  var c = CA[caKunci('peringkat_tabel_lihat', d0)];
  [['raport_bulanan_saya', 'r'], ['sertifikat_saya', 'd']].forEach(function (x) { var cc = CA[caKunci(x[0], {})]; if (cc && cc.r && cc.r.kode_hasil === 'OK') { SRS[x[1]] = cc.r.data; } });
  if (c && c.r && c.r.kode_hasil === 'OK') { PK.d = c.r.data; pkGambar(); }
  else if (PK.d) { pkGambarMemuat(); }
  else { w.innerHTML = pkRangka(); }
  var wm = khWm(), hs = await Promise.all([ambil('peringkat_tabel_lihat', d0)].concat(wm ? [ambil('raport_bulanan_saya', {}), ambil('sertifikat_saya', {})] : []));
  if (!el('skpWadah') || SKP.jenis !== 'RANK' || JSON.stringify(pkData()) !== tanda) { return; }
  var r = hs[0];
  if (r.kode_hasil !== 'OK') { if (!PK.d) { el('skpWadah').innerHTML = '<div class="kartu"><p class="m">' + esc(pesanHasil(r).teks) + '</p></div>'; } return; }
  var tua = JSON.stringify([PK.d, SRS.r, SRS.d]);
  PK.d = r.data; if (wm) { if (hs[1].kode_hasil === 'OK') { SRS.r = hs[1].data; } if (hs[2].kode_hasil === 'OK') { SRS.d = hs[2].data; } }
  if (JSON.stringify([PK.d, SRS.r, SRS.d]) !== tua || el('skpWadah').querySelector('.sk, .sk-b')) { pkGambar(); }
}
function pkLencana(n) { n = Number(n); return n <= 3 ? '<span class="pt-md t' + n + '">' + n + '</span>' : '<span class="pt-no">' + n + '</span>'; }
function pkSel(c, ini, sub) {   // satu sel: lencana/angka peringkat, skor, dan keterangan dalam satu baris
  var cls = 'pt-c' + (ini ? ' ini' : '') + (sub ? ' sub-kol' : '');
  if (!c) { return '<td class="' + cls + '">–</td>'; }
  var s = c.skor === null || c.skor === undefined ? '–' : skpAngka(c.skor), ket = '';
  if (!c.nomor) { ket = c.alasan === 'INACTIVE' ? tt('Sudah tidak aktif') : c.alasan === 'TIDAK_MENILAI' ? tt('Tidak menilai') : tt('Belum cukup data'); }
  else if (c.sementara) { ket = tt('Sementara'); }
  var wk = !c.nomor && c.alasan === 'TIDAK_MENILAI' ? ' lb-merah' : c.nomor && c.sementara ? ' lb-kuning' : '';   // Web 1329: Sementara kuning, Tidak menilai merah
  return '<td class="' + cls + '">' + (c.nomor ? pkLencana(c.nomor) : '') + '<span class="pt-s">' + s + '</span>' + (ket ? '<i class="pt-al' + wk + '">' + esc(ket) + '</i>' : '') + '</td>';
}
function pkAksi(x, ym) {   // hanya baris sendiri (Working Member): Raport + Sertifikat 3 besar bulan ini
  var h = '', r = SRS.r && SRS.r.bulan || [], dk = SRS.d && SRS.d.dokumen || [], k = -1, j = -1, i;
  if (!x.sendiri || !khWm()) { return '<td class="tengah">–</td>'; }
  for (i = 0; i < dk.length; i++) { if (dk[i].jenis === 'BULANAN' && dk[i].status === 'TERBIT' && String(dk[i].masa_peran) === ym) { j = i; break; } }
  for (i = 0; i < r.length; i++) { if (r[i].periode === ym) { k = i; break; } }
  if (j >= 0) { h += pfIkon('utama', tt('Sertifikat bulanan'), 'sertSayaUnduh(' + j + ')', PF_IKON_SERT); }
  if (k >= 0) { h += pfIkon('', tt('Raport bulanan') + ' ' + skpPeriodeTeks('BULAN', ym), 'sertRaportUnduh(' + k + ')', PF_IKON_RAPORT); }
  return '<td class="tengah">' + (h || '–') + '</td>';
}
function pkKepala(d, per, mg, tampilan, tim, memuat) {   // judul + pemilih di kanan (ber-| pemisah) + dua baris header, menempel saat digulir
  var wm = khWm(), l = (d.pilihan && d.pilihan.bulan) || [], i = l.indexOf(per), kel = [];
  kel.push('<span class="pt-kel"><span class="pt-lb">' + esc(tt('Tampilan')) + ':</span>' + ddHtml(tt('Tampilan'), [['OVERALL', 'Overall'], ['EMPLOYEE', 'Employee'], ['STUDENT', 'Student']], tampilan, 'pkPilihTampilan') + '</span>');
  if (d.tim_daftar && d.tim_daftar.length) { kel.push('<span class="pt-kel"><span class="pt-lb">' + esc(tt('Tim')) + ':</span>' + ddHtml(tt('Tim'), [['', tt('Lintas tim')]].concat(d.tim_daftar.map(function (t) { return [t.id, t.nama]; })), tim, 'pkPilihTim') + '</span>'); }
  if (d.group && d.group.bebas && d.group.daftar && d.group.daftar.length > 1) { kel.push('<span class="pt-kel"><span class="pt-lb">Group:</span>' + ddHtml('Group Department', d.group.daftar.map(function (g) { return [g.id, g.nama]; }), d.group.pilih, 'pkPilihGroup') + '</span>'); }
  kel.push('<span class="pt-kel"><span class="pt-lb">' + esc(tt('Bulan')) + ':</span>' + ddHtml(tt('Bulan'), l.length ? l.map(function (b) { return [b, skpPeriodeTeks('BULAN', b)]; }) : [[per, skpPeriodeTeks('BULAN', per)]], per, 'pkPilihBulan') + '</span>');   // Web 967: pemilih bulan berupa dropdown
  var sel = kel.join('<span class="pt-sp" aria-hidden="true">|</span>'), kol = mg.length + 2 + (wm ? 1 : 0);
  return '<div class="kartu pf pk-t"' + (memuat ? ' aria-busy="true"' : '') + '><div class="pk-gs"><table class="pf-t"><thead>' +
    '<tr class="pf-jd"><th colspan="' + kol + '"><div class="pf-jb"><h2>' + esc(tt('Peringkat')) + '</h2><span class="grow"></span>' + sel + '</div></th></tr>' +
    '<tr class="pf-g"><th class="kiri" rowspan="2">' + esc(tt('Nama')) + '</th><th colspan="' + (mg.length + 1) + '" class="sub-kol">' + esc(skpPeriodeTeks('BULAN', per)) + '</th>' + (wm ? '<th rowspan="2" class="sub-kol">' + esc(tt('Dokumen')) + '</th>' : '') + '</tr>' +
    '<tr class="pf-k">' + mg.map(function (t, n) { return '<th class="' + (n === 0 ? 'sub-kol' : '') + (t === d.minggu_ini ? ' ini' : '') + '">' + esc(pfMinggu(t)) + (t === d.minggu_ini ? '<br><span class="w">' + esc(tt('minggu ini')) + '</span>' : '') + '</th>'; }).join('') + '<th class="sub-kol">Overall</th></tr></thead><tbody>';
}
function pkGambarMemuat() {   // hanya isi tabel yang kerangka; judul dan pemilih tetap sesuai pilihan terbaru
  var w = el('skpWadah'), d = PK.d; if (!w || !d) { return; }
  var per = PK.periode || d.periode, mg = per === d.periode ? (d.minggu || []) : [], kol = mg.length + 2 + (khWm() ? 1 : 0), sk = '', i;
  for (i = 0; i < 8; i++) { sk += '<tr><td colspan="' + kol + '" style="padding:6px 8px"><i class="sk-b" style="display:block;height:20px;width:100%;margin:0;border-radius:8px"></i></td></tr>'; }
  w.innerHTML = pkKepala(d, per, mg, PK.tampilan, pkTimEf(), true) + sk + '</tbody></table></div></div>';
}
function pkGambar() {
  var w = el('skpWadah'), d = PK.d; if (!w || !d) { return; }
  var wm = khWm(), mg = d.minggu || [], kol = mg.length + 2 + (wm ? 1 : 0), h = pkKepala(d, d.periode, mg, d.tampilan, d.tim || '', false);
  if (!d.baris.length) { h += '<tr><td colspan="' + kol + '" class="pt-cat"><div class="pk-ct">' + esc(tt('Belum ada peserta peringkat untuk tampilan ini.')) + '</div></td></tr>'; }
  d.baris.forEach(function (x) {
    h += '<tr class="pf-mg' + (x.sendiri ? ' pt-sd' : '') + '"><td class="kiri"><div class="pt-cel"><span class="pt-nm"><b>' + esc(x.nama) + '</b>' + (x.sendiri ? ' <span class="m">(' + esc(tt('Anda')) + ')</span>' : '') + (x.inactive ? ' <span class="pill p-off" style="position:static;margin-left:6px">Inactive</span>' : '') + '</span>' + (x.tim_nama ? '<span class="pt-tm">' + esc(tt('Tim')) + ': ' + esc(x.tim_nama) + '</span>' : '') + '</div></td>' +
      mg.map(function (t, n) { return pkSel(x.minggu[t], t === d.minggu_ini, n === 0); }).join('') +
      (d.tersembunyi ? '<td class="pt-c sub-kol"><span class="m">' + esc(tt('Menunggu pengumuman')) + '</span></td>' : pkSel(x.bulan, false, true)) + (wm ? pkAksi(x, d.periode) : '') + '</tr>';
  });
  var gs = w.querySelector('.pk-gs'), geser = gs ? gs.scrollLeft : 0;   // Web 1240: posisi geser tabel dipertahankan saat digambar ulang
  var lintas = d.lintas_tertutup && !d.tersembunyi ? '<p class="m pf-cat pk-lintas">' + esc(tt('Overall lintas tim dibuka setelah semua Staff mengumumkan hasil bulanan. Saat ini yang tampil Overall tim sendiri.')) + '</p>' : '';   // Web 1242: catatan di bawah tabel
  w.innerHTML = h + '</tbody></table></div>' + lintas + '<p class="m pf-cat">' + esc(tt('Setiap kolom minggu adalah peringkat pada minggu itu. Overall adalah peringkat bulan; sebelum pengumuman (reveal) hasil bulan tidak ditampilkan kepada Working Member.')) + '</p></div>';
  if (geser) { w.querySelector('.pk-gs').scrollLeft = geser; }
}
Object.assign(KAMUS, {'Sudah tidak aktif': 'No longer active', 'Tim': 'Team', 'Nama': 'Name', 'Sementara': 'Provisional', 'Menunggu pengumuman': 'Awaiting announcement', 'Overall lintas tim dibuka setelah semua Staff mengumumkan hasil bulanan. Saat ini yang tampil Overall tim sendiri.': 'Cross-team Overall opens after all Staff announce the monthly results. Your own team Overall is shown for now.', 'Setiap kolom minggu adalah peringkat pada minggu itu. Overall adalah peringkat bulan; sebelum pengumuman (reveal) hasil bulan tidak ditampilkan kepada Working Member.': 'Each week column is the ranking for that week. Overall is the month ranking; before the announcement (reveal) the monthly result is not shown to Working Members.'});

/* T3.5: tab "Final & Reveal" (final_ringkas, final_buka_ulang, final_finalkan_ulang, final_reveal). Staff pengampu mengelola timnya; Executive hanya melihat. */
var FNL = {d: null, bulan: '', ket: {}};
function fnlBoleh() { return khStaff() || ((SAYA && SAYA.roles || []).indexOf('EXECUTIVE') >= 0 && MODE !== 'STAFF'); }
function fnlData() { var o = {}; if (FNL.bulan) { o.bulan = FNL.bulan; } return o; }
function fnlPilihBulan(v) { FNL.bulan = v; fnlMuat(); }
function fnlBasi() { Object.keys(CA).forEach(function (k) { if (/\|(final_ringkas|panggung_data|skor_lihat|skor_tabel_lihat|peringkat_lihat|peringkat_tabel_lihat)\|/.test(k)) { delete CA[k]; } }); }
function fnlRangka() {   // kerangka seukuran asli: kartu pilih bulan, lalu dua kartu tim berisi baris anggota
  var baris = '', i;
  for (i = 0; i < 4; i++) { baris += '<div class="sk-hd" style="margin:10px 0;align-items:center"><div style="flex:1;min-width:0">' + skB('38%', 16, ';margin:0 0 6px') + skB('22%', 11, ';margin:0') + '</div>' + skB('84px', 24, ';margin:0;border-radius:12px') + skB('44px', 22, ';margin:0') + '</div>'; }
  return skKartu('<div class="sk-hd" style="margin-bottom:10px">' + skB('36%', 20) + '</div><div class="sk-hd" style="gap:8px;margin-bottom:8px">' + skB('200px', 44, ';border-radius:14px') + '</div>' + skB('64%', 12, ';margin:0')) +
    skKartu('<div class="sk-hd" style="margin-bottom:6px">' + skB('34%', 18) + '<span class="sk-sp"></span>' + skB('96px', 24, ';border-radius:12px') + '</div>' + baris + skB('100%', 44, ';border-radius:14px')) +
    skKartu('<div class="sk-hd" style="margin-bottom:6px">' + skB('30%', 18) + '<span class="sk-sp"></span>' + skB('96px', 24, ';border-radius:12px') + '</div>' + baris) + '<span class="sr-only" role="status">' + esc(tt('Memuat…')) + '</span>';
}
async function fnlMuat() {   // aturan preload: dari cache seketika, kerangka hanya bila belum ada cache, sinkron senyap di latar
  var w = el('skpWadah'); if (!w) { return; }
  var d0 = fnlData(), tanda = JSON.stringify(d0);
  var c = CA[caKunci('final_ringkas', d0)];
  if (c && c.r && c.r.kode_hasil === 'OK') { FNL.d = c.r.data; fnlGambar(); }
  else if (FNL.d && (!FNL.bulan || FNL.d.bulan === FNL.bulan)) { fnlGambar(); }
  else { w.innerHTML = fnlRangka(); }
  var r = await ambil('final_ringkas', d0);
  if (!el('skpWadah') || SKP.jenis !== 'FINAL' || JSON.stringify(fnlData()) !== tanda) { return; }
  if (r.kode_hasil !== 'OK') { if (!FNL.d) { el('skpWadah').innerHTML = '<div class="kartu"><p class="m">' + esc(pesanHasil(r).teks) + '</p></div>'; } return; }
  var baru = JSON.stringify(r.data), tua = FNL.d ? JSON.stringify(FNL.d) : '';
  if (!FNL.bulan && r.data.bulan) { caAlias('final_ringkas', d0, {bulan: r.data.bulan}); }
  FNL.d = r.data; if (baru !== tua || !el('skpWadah').children.length || el('skpWadah').querySelector('.sk')) { fnlGambar(); }
}
function fnlStatus(a) {
  if (a.status === 'FINAL') { return '<span class="pn-chip pn-k2">FINAL' + (a.versi > 1 ? ' v' + a.versi : '') + '</span>'; }
  if (a.status === 'SEDANG_DIKOREKSI') { return '<span class="pn-chip pn-k1">' + esc(tt('Sedang dikoreksi')) + '</span>'; }
  return '<span class="pn-chip pn-k1 lb-kuning">' + esc(tt('Sementara')) + '</span>';
}
function fnlBaris(a, bulan) {
  var h = '<div class="fn-r"><div class="fn-m"><div class="pk-nm">' + esc(a.nama) + '</div><div class="m skp-k">' + esc(tt('Skor akhir')) + ' ' + skpAngka(a.skor) + (a.penanda.indexOf('BELUM_CUKUP_DATA') >= 0 ? ' · ' + esc(tt('Belum cukup data')) : '') + '</div>';
  if (a.bisa_buka_ulang || a.bisa_finalkan_ulang) {
    h += '<div class="fn-ac">' + (a.bisa_buka_ulang ? '<button type="button" class="s" onclick="fnlBukaDlg(\'' + esc(a.wm_id) + '\')">' + esc(tt('Buka ulang')) + '</button>' : '') +
      (a.bisa_finalkan_ulang ? '<button type="button" class="s" onclick="fnlUlangDlg(\'' + esc(a.wm_id) + '\')">' + esc(tt('Finalkan ulang')) + '</button>' : '') + '</div>';
  }
  return h + '</div>' + fnlStatus(a) + '</div>';
}
function fnlGambar() {
  var w = el('skpWadah'), d = FNL.d; if (!w || !d) { return; }
  var staff = d.peran === 'STAFF', sel = ddHtml(tt('Bulan'), (d.pilihan || []).map(function (b) { return [b, skpPeriodeTeks('BULAN', b)]; }), d.bulan, 'fnlPilihBulan');
  var per = d.periode || {}, batas = pnTglPendek(per.hari_rapat || d.batas_final), jam = per.jam_tutup || '12:00';   // CH-109: FINAL otomatis pada Hari Rapat
  var rentang = per.awal && per.akhir ? tt('Data harian periode ini') + ': ' + pnTglPendek(per.awal) + ' – ' + pnTglPendek(per.akhir) + '. ' : '';
  var h = '<div class="kartu"><div class="pn-st"><h2>Final &amp; Reveal</h2><span class="grow"></span></div><div class="pk-sel">' + sel + (staff && d.tim.some(function (t) { return t.sudah_reveal; }) ? '<button type="button" id="psjBtn" class="psj-b" ' + (PSJ.sibuk ? 'disabled ' : '') + 'onclick="psjUnduh()">' + esc(tt(PSJ.sibuk ? 'Membuat poster…' : 'Unduh poster juara')) + '</button>' : '') + '</div><div class="galat" id="psjPesan" role="status"></div><p class="m skp-k">' + esc(rentang) +
    esc(d.jatuh_tempo ? tt('Waktu FINAL otomatis sudah tiba. Nilai yang belum FINAL dikunci otomatis; sesudah itu hanya bisa diubah lewat buka ulang.') : tt('Nilai dikunci FINAL otomatis pada Hari Rapat') + ' (' + batas + '), ' + tt('sesudah asesmen pekan itu ditutup pukul') + ' ' + jam + '. ' + tt('Setujui Submission yang masih menunggu sebelum itu.')) + '</p>' +
    (staff ? '<p class="m skp-k">' + esc(tt('Reveal membuka skor akhir dan peringkat tim untuk anggota. Reveal tidak dapat dibatalkan.')) + '</p>' : '') + '</div>';
  if (!d.tim.length) { w.innerHTML = h + '<div class="kartu"><p class="m">' + esc(tt('Belum ada nilai Bulanan untuk bulan ini.')) + '</p></div>'; return; }
  d.tim.forEach(function (t) {
    var n = t.anggota.length, fin = t.anggota.filter(function (a) { return a.status === 'FINAL'; }).length;
    h += '<div class="kartu fn-k"><div class="pn-st"><h2>' + esc(staff ? tt('Tim Anda') : t.staff_nama) + '</h2><span class="grow"></span>' +
      (t.sudah_reveal ? '<span class="pn-chip pn-k2">' + esc(tt('Sudah dibuka')) + '</span>' : '<span class="pn-chip pn-k0">' + esc(tt('Belum dibuka')) + '</span>') + '</div>' +
      '<p class="m skp-k">' + fin + ' ' + esc(tt('dari')) + ' ' + n + ' ' + esc(tt('anggota FINAL')) + (t.sudah_reveal && t.waktu_reveal ? ' · ' + esc(tt('dibuka')) + ' ' + esc(t.waktu_reveal.substring(0, 10)) : '') + '</p>' +
      (!d.jatuh_tempo && t.belum_disetujui > 0 ? '<p class="m skp-k" style="color:#b45309">' + esc(t.belum_disetujui + ' ' + tt('Submission di periode ini belum disetujui. Hanya hari yang disetujui yang dihitung saat FINAL.')) + '</p>' : '') +
      t.anggota.map(fnlBaris).join('');
    if (staff && t.semua_final) { setTimeout(lvSiapStaff, 500); }
    if (staff) {   // T3.8: dua tombol terpisah. Mulai tayang = latihan (tidak mengubah data, boleh diulang). Buka untuk anggota = reveal nyata (sekali, tidak dapat dibatalkan)
      var liveAda = LV.peranAda === 'STAFF', bolehTayang = t.semua_final || liveAda;
      var nyataAda = liveAda && !LV.demoAda, latihAda = liveAda && LV.demoAda;
      h += '<div class="pnt-pn"><div class="fn-aksi"><button type="button" ' + ((nyataAda || t.semua_final) ? '' : 'disabled ') + 'onclick="lvMulaiStaff(' + (nyataAda ? 'null' : 'false') + ')">' + esc(nyataAda ? tt('Lanjutkan tayang live') : tt('Tayang live ke anggota')) + '</button><button type="button" class="s" ' + (nyataAda ? 'disabled ' : '') + 'onclick="lvMulaiStaff(true)">' + esc(latihAda ? tt('Lanjutkan latihan tayang') : tt('Latihan tayang')) + '</button></div>' +
        '<p class="m skp-k">' + esc(tt('Tayang live: pakai data nyata, anggota menonton langsung di layar masing-masing, Staff yang mengatur lanjutnya. Latihan tayang: pakai data contoh, anggota juga bisa ikut menonton (tombol Tonton), tidak mengubah data, boleh diulang.')) + '</p>';
      if (!t.sudah_reveal) {
        h += '<div class="pnt-bl fn-rv"><button type="button" class="s" ' + (t.bisa_reveal ? '' : 'disabled ') + 'onclick="fnlRevealDlg()">' + esc(tt('Buka untuk anggota')) + '</button><p class="m skp-k">' + esc(tt('Membuka skor akhir dan peringkat untuk anggota. Tidak dapat dibatalkan.')) + '</p></div>';
      }
      h += '</div>' + ((t.bisa_reveal || t.sudah_reveal) ? '' : '<p class="m skp-k">' + esc(tt('Tombol aktif bila semua anggota sudah FINAL dan tidak ada yang sedang dikoreksi.')) + '</p>');
    }
    h += '</div>';
  });
  w.innerHTML = h;
}
function fnlNama(wm) { var n = ''; (FNL.d ? FNL.d.tim : []).forEach(function (t) { t.anggota.forEach(function (a) { if (a.wm_id === wm) { n = a.nama; } }); }); return n; }
function fnlDlg(judul, isi, tombol, aksi) {
  dlg('<h3>' + esc(judul) + '</h3>' + isi + '<div class="galat" id="fnlGalat" role="alert"></div><button id="fnlKirim" onclick="' + aksi + '">' + esc(tombol) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
}
function fnlBukaDlg(wm) {
  FNL.ket.buka = uuid();
  fnlDlg(tt('Buka ulang nilai') + ' · ' + fnlNama(wm), '<p class="m">' + esc(tt('Nilai FINAL bulan ini dibuka untuk dikoreksi. Selama dikoreksi, nilai FINAL terakhir tetap tampil dengan penanda "sedang dikoreksi". Setelah koreksi, tekan Finalkan ulang. Tindakan ini tercatat di audit.')) + '</p>' +
    '<label for="fnlAlasan">' + esc(tt('Alasan')) + ' <span>*</span></label><textarea id="fnlAlasan" rows="3" maxlength="300" placeholder="' + esc(tt('Tulis alasan (maks. 300 karakter)')) + '"></textarea><div class="galat" id="fnlGAlasan" role="alert"></div>',
    tt('Buka ulang'), "fnlBukaKirim('" + esc(wm) + "')");
}
function fnlUlangDlg(wm) {
  FNL.ket.ulang = uuid();
  fnlDlg(tt('Finalkan ulang') + ' · ' + fnlNama(wm), '<p class="m">' + esc(tt('Nilai dihitung ulang dari data terbaru lalu dikunci sebagai versi FINAL baru. Versi lama disimpan sebagai riwayat.')) + '</p>', tt('Finalkan ulang'), "fnlUlangKirim('" + esc(wm) + "')");
}
function fnlRevealDlg() {
  FNL.ket.reveal = uuid();
  fnlDlg(tt('Buka untuk anggota'), '<p class="m">' + esc(tt('Skor akhir dan peringkat tim akan terbuka bagi semua anggota timmu. Ini tidak dapat dibatalkan, dan buka ulang sesudahnya tidak menutupnya kembali. Untuk berlatih tanpa mengubah data, pakai Mulai tayang.')) + '</p>' +
    '<label class="fn-yakin"><input type="checkbox" id="fnlYakin" onchange="var b=el(\'fnlKirim\');if(b){b.disabled=!this.checked}"> <span>' + esc(tt('Saya mengerti ini tidak dapat dibatalkan.')) + '</span></label>', tt('Buka untuk anggota'), 'fnlRevealKirim()');
  var bk = el('fnlKirim'); if (bk) { bk.disabled = true; }
}
async function fnlKirim(aksi, data, ketKunci) {
  var b = el('fnlKirim'), g = el('fnlGalat'); if (g) { g.textContent = ''; }
  if (b) { b.disabled = true; b.textContent = tt('Memproses…'); }
  var r = await tulisAman(aksi, Object.assign({}, data, {bulan: FNL.d ? FNL.d.bulan : '', kode_ketukan: FNL.ket[ketKunci]}));
  if (snOk(r) || r.kode_hasil === 'SUDAH') { tutupDlg(); fnlBasi(); fnlMuat(); return; }
  FNL.ket[ketKunci] = uuid(); if (b) { b.disabled = false; b.textContent = tt('Coba lagi'); } if (g) { g.textContent = pesanHasil(r).teks; }
}
function fnlBukaKirim(wm) {
  var ga = el('fnlGAlasan'); if (ga) { ga.textContent = ''; }
  var al = el('fnlAlasan').value.trim();
  if (!al) { ga.textContent = tt('Alasan wajib diisi'); return; }
  fnlKirim('final_buka_ulang', {wm_id: wm, alasan: al}, 'buka');
}
function fnlUlangKirim(wm) { fnlKirim('final_finalkan_ulang', {wm_id: wm}, 'ulang'); }
function fnlRevealKirim() { var y = el('fnlYakin'); if (!y || !y.checked) { return; } fnlKirim('final_reveal', {}, 'reveal'); }

/* T3.8: Tayang live (data nyata) dan Latihan tayang (data contoh) memakai mesin yang sama dan sama-sama sesi server yang bisa ditonton anggota; Latihan tidak mengubah data. Reveal nyata memakai tombol terpisah (final_reveal). */
var PG = {anim: 0};
function pgBar(v, maks, kls) { var p = v === null || v === undefined ? 0 : Math.max(0, Math.min(100, v / maks * 100)); return '<span class="pnt-b ' + (kls || '') + '"><i style="--w:' + p.toFixed(1) + '%"></i></span>'; }
function pgMedali(n) { return n === 1 ? 'pnt-e1' : (n === 2 ? 'pnt-e2' : (n === 3 ? 'pnt-e3' : '')); }
function pgHitung() {   // skor naik dari 0 ke nilai akhir (hormati prefers-reduced-motion)
  var n = document.querySelector('#lvIsi .pnt-ad:not(.lv-kel) [data-skor]'); if (!n || n.getAttribute('data-hit')) { return; }   // hanya adegan yang tampil (bukan salinan yang sedang keluar) dan hanya sekali per angka
  var v = n.getAttribute('data-skor'); if (v === '' || v === null) { return; } v = Number(v);
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }
  n.setAttribute('data-hit', '1'); var t0 = performance.now(), id = ++PG.anim;
  (function lanjut(t) { if (id !== PG.anim || !n.isConnected) { return; } var p = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - p, 3); n.textContent = skpAngka(v * e); if (p < 1) { requestAnimationFrame(lanjut); } else { n.textContent = skpAngka(v); } })(t0);
}
function pgRangka() { return '<div class="pnt-c pnt-pusat" aria-hidden="true">' + skB('120px', 14, ';margin:0 auto 14px;background:rgba(255,255,255,.16)') + skB('220px', 38, ';margin:0 auto 14px;background:rgba(255,255,255,.16)') + skB('160px', 16, ';margin:0 auto;background:rgba(255,255,255,.16)') + '</div><span class="sr-only" role="status">' + esc(tt('Memuat…')) + '</span>'; }
function pgContoh() {   // Data contoh murni di layar: tidak membaca dan tidak menulis apa pun di server, jadi tidak ada yang perlu dibersihkan
  var f = FNL.d || {}, tm = (f.tim || [])[0] || {}, pi = ['Teamwork & Collaboration', 'Communication & Coordination', 'Responsibility & Ownership', 'Initiative', 'Quality of Work', 'Reliability'];
  var peer = function (v, ok) { return pi.map(function (n, i) { return {kode: 'P' + (i + 1), nama: n, rata: ok ? Math.round((v + (i % 3 - 1) * 0.2) * 10) / 10 : null, cukup: !!ok}; }); };
  var a = function (id, nama, jk, skor, nomor, att, sub, ass, pv, ok, ln) { return {id: id, nama: nama, ada_foto: false, jk: jk, skor: skor, nomor: nomor, alasan: nomor ? '' : 'BELUM_CUKUP_DATA', att: att, sub: sub, ass: ass, peer: peer(pv, ok), lencana: ln || []}; };
  return {bulan: f.bulan || (rkIsoHariIni() || '').substring(0, 7), periode: f.periode || {}, staff_nama: tm.staff_nama || '', jumlah: 5, siap: true, alasan: '', sudah_reveal: false, min_penilai: 3, contoh: true, anggota: [
    a('c1', 'Rina Maharani', 'P', 92.4, 1, 96, 91, 90.2, 4.6, true, [{kode: 'B-01', nama: 'Squad MVP', tier: '', makna: 'Peringkat 1 bulan ini'}, {kode: 'B-05', nama: 'The Full Package', tier: '', makna: 'Tidak ada komponen yang lemah'}, {kode: 'B-09', nama: 'Zero Revisi', tier: '', makna: 'Tidak ada revisi dari Staff bulan ini'}, {kode: 'B-16', nama: 'Tepat Waktu', tier: 'Gold', makna: 'Konsisten clock in tepat waktu'}, {kode: 'B-18', nama: 'Lapor Tepat', tier: '', makna: 'Laporan harian dikirim tepat waktu'}]),
    a('c2', 'Dimas Pratama', 'L', 88.7, 2, 92, 86, 88.4, 4.3, true, [{kode: 'B-03', nama: 'Skill Maxxed', tier: '', makna: 'Semua indikator asesmen di atas rata-rata'}, {kode: 'B-16', nama: 'Tepat Waktu', tier: 'Silver', makna: 'Konsisten clock in tepat waktu'}, {kode: 'B-18', nama: 'Lapor Tepat', tier: '', makna: 'Laporan harian dikirim tepat waktu'}]),
    a('c3', 'Sari Wulandari', 'P', 84.1, 3, 88, 82, 83.5, 4.0, false, []),
    a('c4', 'Bayu Saputra', 'L', 79.5, 4, 80, 78, 80.1, 3.7, true, [{kode: 'B-11', nama: 'Idea Machine', tier: '', makna: 'Banyak ide yang dipakai tim'}]),
    a('c5', 'Tika Anggraini', 'P', null, null, null, null, null, 0, false, [])]};
}
/* T3.8b: Tayang live (server A_137). Staff mengendalikan lewat layar penuh; anggota timnya mengikuti di layar masing-masing (polling, jam server).
   Hanya langkah yang sudah dibuka yang sampai ke anggota; selama hitung mundur data pemenang belum dikirim. Isi: skor akhir + tiga komponen (tanpa Peer per indikator).
   Tayang bukan reveal permanen; "Buka untuk anggota" tetap tombol terpisah. Denyut ringan di latar hanya untuk memunculkan tombol "Tonton". */
var LV = {s: null, off: 0, peran: '', cur: null, seq: -1, step: 0, total: 0, at: 0, tm: 0, tk: 0, demo: false, req: false, segera: false, ada: false, peranAda: '', akhir: 0, selesai: false, putus: 0};
function lvNow() { return Date.now() + LV.off; }
var LV_OFF = {rtt: Infinity, t: 0};
/* Anggota yang membuka lewat tombol kanan bawah wajib memasukkan kode dari layar Staff (permintaan pemilik 26 Des): pratinjau Staff dengan data asli tidak bisa dibuka anggota.
   Kode berlaku untuk satu sesi (mulai) dan hanya disimpan di memori; server memeriksanya lagi pada tiap permintaan isi tayangan (A_137 v2.6). */
var LV_KD = {kode: '', mulai: 0};
function lvKodeSah(mulai) { return !!(LV_KD.kode && LV_KD.mulai && LV_KD.mulai === mulai); }
function lvKodeLain(d) { return !(window.TAMU && TAMU.ada()) && !!d && (!!d.butuh_kode || (!!d.mulai && d.mulai !== LV_KD.mulai)); }   // sesi berganti atau kode ditolak server
function lvKodeHapus() { LV_KD = {kode: '', mulai: 0}; LV.pre = null; }
async function lvPanggil(aksi, data) {
  var r; if (aksi === 'tayang_ikut' && LV_KD.kode) { data = Object.assign({kode: LV_KD.kode}, data || {}); }
  try { r = window.TAMU && TAMU.ada() ? await TAMU.panggil(aksi, data || {}) : await panggil(aksi, data || {}, {senyap: true, batasMs: 9000, tanpaUlang: true}); } catch (e) { return {kode_hasil: 'GALAT_JARINGAN', data: {alasan: e.message}}; }
  var t1 = Date.now();
  if (r && r.kode_hasil === 'OK') {
    // Selisih jam: server mencap waktu saat jawaban dikirim (srv_now); perjalanan pulang dianggap setengah dari waktu jaringan. Sampel dengan jaringan tercepat paling dipercaya (jendela 60 detik).
    var net = r.srv_now && r.ms_klien ? Math.max(0, r.ms_klien - (r.ms_server || 0)) : -1, off = net >= 0 ? r.srv_now - (t1 - net / 2) : (r.data && r.data.now ? r.data.now - Math.round(t1 - (r.ms_klien || 0) / 2) : null);
    if (off !== null && (!LV_OFF.t || (net >= 0 ? net : 99999) < LV_OFF.rtt || t1 - LV_OFF.t > 60000)) { LV.off = off; LV_OFF.rtt = net >= 0 ? net : 99999; LV_OFF.t = t1; }
  }
  return r;
}
function lvPillTulis(teks, tahan) {
  var p = el('lvPill');
  if (!p) { p = document.createElement('button'); p.id = 'lvPill'; p.type = 'button'; p.className = 'lv-pill'; p.onclick = function () { lvBuka(); }; document.body.appendChild(p); }
  lvPillPosisi(); setTimeout(lvPillPosisi, 900);
  p.innerHTML = '<i></i><span>' + esc(teks) + '</span>'; p.classList.toggle('tahan', !!tahan);
}
function lvPill(r) {   // tombol kanan bawah: anggota melihatnya hanya saat Staff sedang di layar tayangan (tidak saat diminimalkan); Staff selalu bisa melanjutkan
  if (!r || r.kode_hasil !== 'OK') { return; }   // gangguan jaringan sesaat tidak boleh menghilangkan tombol Tonton; keadaan diperbarui pada denyut berikutnya
  var p = el('lvPill'), d = r && r.kode_hasil === 'OK' ? r.data : null, stf = !!(d && d.peran === 'STAFF'), on = !!(d && d.aktif) && (stf || !d.mini) && !el('lvL');
  if (d && d.aktif && d.bulan) { LV.bulanPill = d.bulan; } LV.ada = !!(d && d.aktif); LV.peranAda = d && d.aktif ? d.peran : ''; LV.demoAda = !!(d && d.aktif && d.demo); if (d && d.aktif) { lvFoto(d.foto_ids); }   // prapemuatan: foto anggota tim siap sebelum adegan tampil
  if (!on) { if (p) { p.remove(); } return; }
  lvPillTulis(stf ? tt('Lanjutkan tayangan') : (d.demo ? tt('Latihan berlangsung · Tonton') : tt('Reveal berlangsung · Tonton')));
  LV.mulaiAda = d.mulai || 0; if (!stf && !(d.mini) && lvKodeSah(d.mulai)) { lvPraMuat(d); }   // isi tayangan tidak diunduh sebelum kodenya benar
}
function lvPillPosisi() {   // tombol melayang tepat di atas bilah menu bawah (mobile); di desktop tetap di dasar layar
  var p = el('lvPill'), m = el('menu'); if (!p) { return; }
  var r = m && m.getBoundingClientRect(), bawah = r && r.width > 0 && r.height > 0 && r.width > 150 && r.height < 120 && r.top > innerHeight / 2;
  p.style.bottom = bawah ? Math.max(8, Math.round(innerHeight - r.top + 8)) + 'px' : '';
}
window.addEventListener('resize', lvPillPosisi);
async function lvFoto(daftar) {   // foto kecil anggota tim dimuat lebih dulu (hanya yang belum ada); murah: satu-dua panggilan kecil
  if (window.TAMU && TAMU.ada()) { return; }   // penonton berkode: foto dikirim server sekali lewat tayang_tamu
  var ids = [], i; (daftar || []).forEach(function (x) { var id = x && x.id; if (id && !FOTO_KECIL[id] && !FOTO_MINTA[id] && ids.indexOf(id) < 0) { ids.push(id); } }); ids = ids.slice(0, 40);
  ids.forEach(function (id) { FOTO_MINTA[id] = 1; });
  for (i = 0; i < ids.length; i += 12) { var r = await ambil('foto_kecil', {ids: ids.slice(i, i + 12)}); if (r.kode_hasil === 'OK' && r.data) { fotoTerima(r.data); } }
}
async function lvSiapStaff() {   // Staff: siapkan langkah tayang di server lebih dulu (tombol Mulai jadi seketika). Dibatasi sekali per 8 menit; server hanya bekerja bila semua anggota sudah FINAL.
  if (!TOKEN || !khStaff() || el('lvL')) { return; }
  var kini = Date.now(); if (LV.siapT && kini - LV.siapT < 480000) { return; } LV.siapT = kini;
  try {
    var r = await lvPanggil('tayang_kendali', Object.assign({}, fnlData(), {op: 'siap', demo: false}));
    var c = CA[caKunci('panggung_data', {})] || CA[caKunci('panggung_data', fnlData())];
    if (c && c.r && c.r.data) { lvFoto((c.r.data.anggota || []).filter(function (a) { return a.ada_foto; })); }
    if (!r || r.kode_hasil !== 'OK' || !r.data.siap) { LV.siapT = kini - 420000; }   // belum siap: coba lagi sekitar 1 menit kemudian
  } catch (e) { LV.siapT = 0; }
}
async function lvDenyut() {
  if (!TOKEN || !SAYA || document.hidden || document.body.classList.contains('lp') || el('lvL') || MODE === 'ADMINISTRATOR' || LV.dn) { return; }
  LV.dn = true; try { lvPill(await lvPanggil('tayang_ikut', {ringan: 1})); } finally { LV.dn = false; }   // bendera sendiri: tidak menghalangi tombol Mulai tayangan
}
var LV_DT = 0;
function lvJadwal() { clearTimeout(LV_DT); LV_DT = setTimeout(async function () { try { await lvDenyut(); } catch (e) {} lvJadwal(); }, LV.ada ? 2500 : 6000); }   // ada sesi live: periksa lebih sering agar tombol Tonton cepat muncul/hilang
lvJadwal();
window.addEventListener('focus', function () { setTimeout(lvDenyut, 200); }); window.addEventListener('pageshow', function () { setTimeout(lvDenyut, 200); });
document.addEventListener('visibilitychange', function () { if (!document.hidden) { setTimeout(lvDenyut, 400); } });

function lvFsAda() { var d = document.documentElement; return !!(d.requestFullscreen || d.webkitRequestFullscreen); }
function lvLayarPenuh() {
  var L = el('lvL'), d = document; if (!L) { return; }
  try { if (d.fullscreenElement || d.webkitFullscreenElement) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); } else { (L.requestFullscreen || L.webkitRequestFullscreen).call(L); } } catch (e) {}
}
function lvBuatLapis(peran) {
  var L = el('lvL'); if (L) { return L; }
  LV.s = null; LV.kode = ''; LV.sent = 0; LV.want = 0; LV.mini = false; LV.mnSrv = false; LV.miniWant = false; LV.miniSent = false; LV.selesai = false; LV.mulaiId = 0; LV.peran = peran; LV.cur = null; LV.seq = -1; LV.at = 0; LV.step = 0; LV.total = 0; LV.selesai = false; LV.putus = 0; LV.akhir = 0; LV.pend = false; LV.pendSeq = -1;
  L = document.createElement('div'); L.id = 'lvL'; L.className = 'pnt lv tv'; L.setAttribute('role', 'dialog'); L.setAttribute('aria-modal', 'true'); L.setAttribute('aria-label', tt('Tayang hasil bulanan'));
  var ikon = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  L.innerHTML = '<div class="pnt-bar"><span class="pnt-tag" id="lvTag">' + esc(tt('Live')) + '</span><span class="lv-tb">' + (peran === 'STAFF' ? '<button type="button" class="lv-ak" id="lvAk" onclick="lvAkhiri()">' + esc(tt('Tutup tayangan')) + '</button>' : '') +
    awSnHtml('pnt-x') + (lvFsAda() ? '<button type="button" class="pnt-x" id="lvFs" aria-label="' + esc(tt('Layar penuh')) + '" onclick="lvLayarPenuh()">' + ikon + '</button>' : '') +
    '<button type="button" class="pnt-x" aria-label="' + esc(tt('Minimalkan')) + '" onclick="lvMini()"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/></svg></button></span></div><div class="pnt-isi" id="lvIsi">' + pgRangka() + '</div><div class="pnt-nav lv-nav" id="lvNav"></div>';
  L.insertAdjacentHTML('afterbegin', vStage()); if (awKurang()) { L.classList.add('aw-diam'); } if (awRingan()) { L.classList.add('aw-ringan'); }
  document.body.appendChild(L); document.body.classList.add('pnt-o'); document.addEventListener('keydown', lvKey);
  try { LV.fx = vFx(L); } catch (e) { LV.fx = null; }
  var p = el('lvPill'); if (p) { p.remove(); }
  if (AWS.on) { awPadMulai(); }
  return L;
}
function lvTutup(tanpaDenyut) {
  clearTimeout(LV.tm); clearTimeout(LV.tg); lvTikHenti(); lvBhBatal(); LV.tm = 0; LV.tg = 0; LV.peran = ''; PG.anim++;
  if (LV.fx) { LV.fx.mati = true; LV.fx = null; } awPadHenti(); AWS.on = !AWS.bisu; AWS.adegan = ''; AWS.n = 0;
  try { var d = document; if (d.fullscreenElement || d.webkitFullscreenElement) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); } } catch (e) {}
  var L = el('lvL'); if (L) { L.classList.add('keluar'); setTimeout(function () { var m = el('lvL'); if (m && LV.peran === '') { m.remove(); } }, 220); }
  document.body.classList.remove('pnt-o'); document.removeEventListener('keydown', lvKey);
  if (window.TAMU && TAMU.aktif) { TAMU.selesai(); }
  if (LV.mini) { LV.mini = false; var pm = el('lvPill'); if (pm) { pm.remove(); } }
  if (!tanpaDenyut) { setTimeout(lvDenyut, 700); }
}
function lvBersih() { lvTutup(true); var p = el('lvPill'); if (p) { p.remove(); } LV.ada = false; LV.peranAda = ''; LV.demoAda = false; lvKodeHapus(); if (window.TAMU) { TAMU.batal(); } }
function lvKey(e) {
  if (e.key === 'Escape') { lvMini(); return; }
  if (LV.peran !== 'STAFF') { return; }
  if (e.target && e.target.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) { return; }
  if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') { e.preventDefault(); lvLanjut(); } else if (e.key === 'ArrowLeft') { lvKendali('mundur'); }
}
function lvBuka() { if (el('lvL') && LV.mini) { lvPulih(); } else if (LV.peranAda === 'STAFF') { lvMulaiStaff(null); } else if (lvKodeSah(LV.mulaiAda)) { lvIkut(); } else { TAMU.anggota(); } }
/* Minimalkan (Staff dan anggota): layar mengecil ke pojok kanan bawah dengan animasi lalu muncul tombol untuk membukanya lagi.
   Staff mengabarkan keadaan ini ke server (op mini): selama diminimalkan, anggota tidak melihat tombol Tonton dan layar anggota ikut diminimalkan. */
function lvAsalMini() {   // pusat tombol kanan bawah: layar menyusut ke sana dan membesar dari sana
  var p = el('lvPill'), r = p && p.getBoundingClientRect();
  if (r && r.width > 0) { return {x: r.left + r.width / 2, y: r.top + r.height / 2}; }
  return {x: innerWidth - 110, y: innerHeight - 50};
}
function lvSembunyi(anim) {
  var L = el('lvL'); if (!L || LV.mini) { return; } LV.mini = true;
  try { var d = document; if (d.fullscreenElement || d.webkitFullscreenElement) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); } } catch (e) {}
  document.removeEventListener('keydown', lvKey); document.body.classList.remove('pnt-o'); if (LV.fx) { LV.fx.jeda = true; } awPadHenti();
  var selesai = function () { var m = el('lvL'); if (m && LV.mini) { m.classList.remove('mn-out'); m.classList.add('mini'); m.style.transformOrigin = ''; } var p = el('lvPill'); if (p) { p.classList.remove('tahan'); } };
  if (anim && !awKurang()) {
    lvPillMini(true); var o = lvAsalMini();   // tombol dibuat tersembunyi dulu agar posisinya bisa diukur; muncul saat layar selesai menyusut
    L.style.transformOrigin = o.x + 'px ' + o.y + 'px'; L.classList.remove('mn-in'); L.classList.add('mn-out'); setTimeout(selesai, 440);
  } else { selesai(); lvPillMini(); }
}
function lvPillMini(tahan) {
  if (!LV.mini || !el('lvL')) { return; }
  var stf = LV.peran === 'STAFF';
  if (!stf && LV.mnSrv) { var p = el('lvPill'); if (p) { p.remove(); } return; }   // Staff sedang minimize: anggota tidak diberi tombol
  lvPillTulis(stf ? tt('Lanjutkan tayangan') : tt('Reveal berlangsung · Tonton'), tahan);
}
function lvMini() { if (!el('lvL') || LV.mini || (window.TAMU && TAMU.aktif)) { return; } lvSembunyi(true); if (LV.peran === 'STAFF') { LV.miniWant = true; lvKirimMini(); } }
function lvPulih() {
  var L = el('lvL'); if (!L || !LV.mini) { return; } LV.mini = false;
  var o = lvAsalMini(), p = el('lvPill'); if (p) { p.remove(); }
  L.classList.remove('mini', 'mn-out');
  if (!awKurang()) { L.style.transformOrigin = o.x + 'px ' + o.y + 'px'; L.classList.add('mn-in'); setTimeout(function () { var m = el('lvL'); if (m) { m.classList.remove('mn-in'); m.style.transformOrigin = ''; } }, 520); }
  document.body.classList.add('pnt-o'); document.addEventListener('keydown', lvKey); if (LV.fx) { LV.fx.jeda = !!el('lvBump'); } if (AWS.on) { awPadMulai(); }
  if (LV.peran === 'STAFF') { LV.miniWant = false; lvKirimMini(); } else { lvLoop(); }
}
async function lvKirimMini() {   // keadaan akhir yang diinginkan dikirim di latar; diulang bila jaringan gagal
  if (LV.miniKirim) { return; } LV.miniKirim = true;
  try {
    var gagal = 0;
    while (LV.miniSent !== LV.miniWant && LV.peran === 'STAFF' && LV.s && el('lvL')) {
      var w = LV.miniWant, r = await lvPanggil('tayang_kendali', Object.assign(lvData('mini', LV.demo), {mini: w ? 1 : 0}));
      if (r && r.kode_hasil === 'OK') { LV.miniSent = w; gagal = 0; } else { gagal++; if (gagal > 6) { break; } await tunda(1200); }
    }
  } finally { LV.miniKirim = false; }
}

/* ---------- Staff ---------- */
function lvData(op, demo) { return Object.assign({}, fnlData(), {op: op, demo: demo === null ? null : !!demo}); }   // demo null = lanjutkan sesi apa pun yang berjalan
function lvPesan(teks, tutup) {
  var isi = el('lvIsi'), nav = el('lvNav'); if (!isi) { return; }
  isi.innerHTML = '<div class="pnt-ad"><div class="pnt-c pnt-pusat"><h2>' + esc(tt('Tayang')) + '</h2><p class="pnt-sub">' + esc(teks) + '</p><button type="button" class="pnt-sel" onclick="lvTutup()">' + esc(tt('Tutup')) + '</button></div></div>'; if (nav) { nav.style.display = 'none'; }
}
async function lvMulaiStaff(demo) {   // demo: false = tayang live data nyata (menggantikan sesi contoh sisa), null = lanjutkan sesi yang berjalan
  if (el('lvL') || LV.req) { return; }
  lvBuatLapis('STAFF'); LV.mulaiCepat = false; LV.req = true; LV.bulanPill = LV.bulanPill || (fnlData() || {}).bulan; lvBumper(true, tt('Ngumpulin skor…'), 10);
  try {
    var op = LV.tutupT && Date.now() - LV.tutupT < 60000 ? 'mulai' : 'masuk'; LV.tutupT = 0;
    var r = await lvPanggil('tayang_kendali', lvData(op, demo));   // satu panggilan: lanjutkan sesi berjalan atau mulai baru (baru saja ditutup: langsung mulai baru)
    if (!el('lvL')) { return; }
    if (r.kode_hasil !== 'OK') { lvBumper(false); lvPesan(pesanHasil(r).teks); return; }
    if (!r.data.aktif) { lvBumper(false); lvPesan(r.data.alasan || tt('Belum bisa ditayangkan.')); return; }
    if (r.data.step > 1) { lvBumper(false); lvTerapStaff(r.data, true); return; }   // melanjutkan sesi yang sudah berjalan: langsung ke adegan
    lvBumper(true, tt('Muter foto squad…'), 55);
    await Promise.race([lvFoto(r.data.foto_ids || []), new Promise(function (ok) { setTimeout(ok, 6000); })]);
    if (!el('lvL')) { return; }
    LV.mulaiCepat = LV.mulaiCepat || false; lvTerapStaff(r.data, true);   // adegan 1 = bumper (berulang sampai Staff menekan Mulai tayangan)
    if (LV.mulaiCepat) { LV.mulaiCepat = false; lvKe(2, true); }
  } finally { LV.req = false; }
}
function lvTerapStaff(d, awal) {
  LV.s = d; LV.demo = !!d.demo; LV.total = d.total; LV.mulaiId = d.mulai || 0; LV.kode = d.kode || ''; lvFoto(d.foto_ids);
  var tgs = el('lvTag'); if (tgs && !LV.tagGagal) { tgs.textContent = d.demo ? tt('Data contoh · bukan data nyata') : tt('Live'); }
  lvKodeTampil();
  if (awal) { LV.mulai = lvNow(); }
  LV.step = d.step; LV.cur = d.langkah[d.step - 1]; LV.at = d.at || 0; LV.seq = d.seq; LV.sent = LV.want = d.step; lvRender();
}
// Pindah adegan seketika di layar Staff (tanpa menunggu server). Nomor adegan dikirim di latar dan bersifat mutlak, jadi klik beruntun digabung dan aman diulang.
// Hanya adegan hitung mundur yang diberi jeda 3 detik agar semua layar anggota sempat serempak; jam server dipakai sebagai acuan.
var LV_SYNC = 4000;   // tenggang antara Staff menekan 'Mulai acak nama' dan awal acak (sama dengan TY_SYNC_MS_ di server): layar anggota sempat menerima adegan, lalu semua memulai acak pada detik yang sama
var LV_PRE = 1200;   // jeda antara adegan acak tampil dan acak dimulai (sama dengan TY_PRE_MS_ di server)
function lvLead() { return Math.max(1600, Math.min(4000, Math.round((LV.ack || 600) * 1.4 + 900))); }   // tenggang pergantian adegan: lama kirim ke server + jemput layar anggota (dihitung dari kecepatan kirim terakhir)
function lvTerapKe(n, at) {   // menerapkan pergantian adegan di layar Staff pada waktu yang dijadwalkan (sama dengan layar anggota)
  LV.swT = 0; var nv = el('lvNav'); if (nv) { nv.classList.remove('lv-tg'); } var l = LV.s && LV.s.langkah[n - 1]; if (!l) { return; }
  LV.at = at; LV.step = n; LV.cur = l; lvRender();
}
function lvKe(n, segera) {
  if (LV.peran !== 'STAFF' || !LV.s) { return; }
  n = Math.max(1, Math.min(LV.total, n)); if (n === (LV.want || LV.step) && !LV.swT) { return; }
  var l = LV.s.langkah[n - 1]; if (!l) { return; }
  var lead = segera ? 0 : lvLead(), sw = lvNow() + lead, at = n > LV.step && l.hitung ? sw + LV_PRE + (l.cd || 3) * 1000 : 0;
  clearTimeout(LV.swT); LV.want = n; LV.wSw = segera ? 0 : sw; LV.wAt = at;
  if (lead > 40) { LV.swT = setTimeout(function () { lvTerapKe(n, at); }, lead); var nv = el('lvNav'); if (nv) { nv.classList.add('lv-tg'); } } else { lvTerapKe(n, at); }
  lvKirim();
}
function lvLanjut() {
  if (LV.peran !== 'STAFF' || !LV.s || LV.total < 1 || LV.step < 1) { return; }
  if (LV.swT) { return; }   // pergantian adegan sedang dijadwalkan
  if (LV.at && lvNow() < LV.at) { return; }   // hitung mundur masih berjalan
  if (LV.step >= LV.total) { lvAkhiri(); return; }
  lvKe(LV.step + 1);
}
function lvKendali(op) { var b = LV.want || LV.step; lvKe(op === 'lanjut' ? b + 1 : b - 1); }
async function lvKirim() {
  if (LV.kirim) { return; } LV.kirim = true;
  try {
    var gagal = 0;
    while (LV.sent !== LV.want && LV.peran === 'STAFF' && el('lvL')) {
      var n = LV.want, at0 = LV.wAt || 0, sw0 = LV.wSw || 0, tk0 = Date.now(), r = await lvPanggil('tayang_kendali', Object.assign(lvData('ke', LV.demo), {step: n, at: at0, sw: sw0})); if (r.kode_hasil === 'OK') { var ak = Date.now() - tk0; LV.ack = LV.ack ? Math.round(LV.ack * .5 + ak * .5) : ak; }   // waktu reveal ditentukan layar Staff dan dikirim apa adanya
      if (r.kode_hasil === 'OK' && r.data.aktif) {
        LV.sent = n; gagal = 0; var tg = el('lvTag'); if (tg && LV.tagGagal) { LV.tagGagal = false; tg.textContent = LV.demo ? tt('Data contoh · bukan data nyata') : tt('Live'); }
        if (LV.want === n && (LV.step === n || LV.swT)) { LV.seq = r.data.seq; }   // waktu reveal di layar Staff tidak diganti balasan server (balasan lebih lambat sebesar lama jaringan: bisa membuat acak mundur)
      } else if (r.kode_hasil === 'OK') {
        var t0 = el('lvTag'); if (t0) { t0.textContent = tt('Sesi tayang berakhir. Tutup lalu mulai ulang.'); } break;
      } else {
        gagal++; var t1 = el('lvTag'); if (t1) { LV.tagGagal = true; t1.textContent = tt('Koneksi lagi putus, nyoba lagi…'); }
        if (gagal > 8) { break; } await new Promise(function (ok) { setTimeout(ok, 1200); });
      }
    }
  } finally { LV.kirim = false; }
}
async function lvAkhiri() {   // satu ketukan: layar langsung menutup (optimistis); perintah 'tutup' dikirim di latar dan diulang bila jaringan gagal
  var demo = LV.demo, data = Object.assign(lvData('tutup', demo), {mulai: LV.mulaiId || 0}); LV.tutupT = Date.now();
  lvTutup(true);
  for (var i = 0; i < 3; i++) {
    var r = await lvPanggil('tayang_kendali', data);
    if (r && r.kode_hasil === 'OK') { break; }
    await tunda(1200);
  }
  setTimeout(lvDenyut, 300);
}

/* ---------- Anggota ---------- */
async function lvIkut() {
  if (el('lvL')) { return; }
  lvBuatLapis('ANGGOTA'); LV.pak = null; LV.kn = {}; LV.dek = {};
  LV.paket = !!(window.crypto && crypto.subtle && window.TextEncoder && window.TextDecoder);
  if (!LV.paket) { lvLoop(); return; }
  var ok = await lvMuatPenuh(); if (ok) { lvLoop(); }
}
// Bumper: saat masuk, seluruh adegan (isi juara/podium/papan masih terkunci), kunci yang sudah boleh dibuka, dan foto anggota dimuat lebih dulu. Sesudahnya hanya nomor adegan dan jam yang disinkronkan.
var BP = {tm: [], bebas: false, fx: null, tutup: false};
setTimeout(function () { try { if (el('lvPill') || el('lvL')) { lv3dMuat(); } } catch (e) {} }, 4000);
function bpFlash() { var w = el('bpWhite'); if (!w || BP.kurang) { return; } w.classList.remove('go'); void w.offsetWidth; w.classList.add('go'); }
function bpMain() {
  var box = el('bpHost'), dur = [4600, 3600, 3600, 3600, 3600], bln = LV.bulanPill ? skpPeriodeTeks('BULAN', LV.bulanPill) : '';
  var jalan = function (q) {
    if (!box || !el('lvBump') || BP.selesai) { return; }
    vBumperPasang(box, q, bln); awEfek('dentum', q === 4 ? .9 : .6); if ((q === 0 || q === 4) && BP.fx) { BP.fx.burst(40); }
    BP.tm.push(setTimeout(function () { jalan((q + 1) % dur.length); }, dur[q]));
  };
  var mulai = function () { if (BP.jalan || BP.selesai) { return; } BP.jalan = true; BP.tm.push(setTimeout(function () { BP.bebas = true; }, 4800)); box.innerHTML = ''; jalan(0); };
  BP.mulai = mulai;
  if (BP.persen >= 100) { mulai(); return; }
  box.innerHTML = '<div class="v-muat">' + vOb('t', 30, 0, 100) + '<p id="bpMtx">' + esc(tt('Ngumpulin skor…')) + '</p><div class="v-mt"><i id="bpMbr"></i></div></div>'; lv3dJalan(box);
  BP.tm.push(setTimeout(mulai, 9000));   // koneksi lambat: tetap tampilkan pembuka sambil menunggu
}
var AW_PAL = [[255, 214, 110], [255, 214, 110], [255, 236, 170], [70, 215, 200], [70, 215, 200], [225, 255, 250]];
function awKurang() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches); }
function awRingan() { try { if (window.matchMedia && matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 900) { return true; }   // HP: efek berat bikin sebagian tombol/teks tidak tergambar
  return (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 2; } catch (e) { return false; } }
function bpFx(canvas, opt) {   // partikel: bokeh, percikan, serpihan wajik, konfeti (dipakai bumper dan lapis tayangan)
  opt = opt || {};
  var ctx = canvas.getContext('2d'), w = 0, h = 0, parts = [], last = performance.now(), ringan = !!opt.ringan, pal = opt.pal || AW_PAL, ro = null,
    st = {boost: 0, mati: false, jeda: false, diam: opt.diam != null ? opt.diam : !!BP.kurang};
  function ukur() { var r = Math.min(devicePixelRatio || 1, ringan ? 1 : 1.5); w = canvas.clientWidth; h = canvas.clientHeight; canvas.width = w * r; canvas.height = h * r; ctx.setTransform(r, 0, 0, r, 0, 0); }
  function warna() { return pal[(Math.random() * pal.length) | 0]; }
  function mk(kind, x, y) { var r = Math.random(); return {kind: kind, x: x == null ? Math.random() * w : x, y: y == null ? Math.random() * h : y, z: .3 + Math.random() * .7, vx: (Math.random() - .5) * 12, vy: kind === 'flake' ? 14 + Math.random() * 30 : -6 - Math.random() * 14, s: kind === 'bokeh' ? 6 + r * 22 : (kind === 'flake' ? 3 + r * 6 : 1 + r * 1.8), a: Math.random() * 6.28, va: (Math.random() - .5) * 4, ph: Math.random() * 6.28, life: 0, max: x != null ? 2.5 + Math.random() : Infinity, col: warna()}; }
  ukur(); var kecil = w < 600 || ringan, i;
  if (window.ResizeObserver) { try { ro = new ResizeObserver(ukur); ro.observe(canvas); } catch (e) { ro = null; } }
  for (i = 0; i < (kecil ? 10 : 20); i++) { parts.push(mk('bokeh')); } for (i = 0; i < (kecil ? 30 : 56); i++) { parts.push(mk('spark')); } for (i = 0; i < (kecil ? 10 : 22); i++) { parts.push(mk('flake')); }
  st.burst = function (n, mode) {
    if (st.diam || parts.length > 520) { return; } if (ringan) { n = Math.round(n * .6); }
    for (var q = 0; q < n; q++) {
      var emas = mode === 'emas', rr = Math.random(), kind = emas ? (rr < .45 ? 'conf' : (rr < .75 ? 'flake' : 'spark')) : (rr < .55 ? 'flake' : 'spark');
      var p = mk(kind, w / 2 + (Math.random() - .5) * w * (emas ? .5 : .3), h * (emas ? .3 : .45)), an = Math.random() * 6.283, sp = 200 + Math.random() * 520;
      p.vx = Math.cos(an) * sp; p.vy = Math.sin(an) * sp - (emas ? 260 : 160); p.grav = emas ? 460 : 380;
      if (kind === 'conf') { p.s = 4 + Math.random() * 4; p.max = 3.2 + Math.random() * 1.6; p.va = (Math.random() - .5) * 14; }
      parts.push(p);
    }
  };
  function frame(now) {
    if (st.mati || !canvas.isConnected) { if (ro) { ro.disconnect(); } return; }
    if (st.jeda || document.hidden) { last = now; requestAnimationFrame(frame); return; }
    var dt = Math.min(.05, (now - last) / 1000); last = now; st.boost *= .96; ctx.clearRect(0, 0, w, h); ctx.globalCompositeOperation = 'lighter';
    parts = parts.filter(function (p) { return p.life < p.max; });
    for (var q = 0; q < parts.length; q++) {
      var p = parts[q]; if (!st.diam) { p.life += dt; p.ph += dt * 2; if (p.grav) { p.vy += p.grav * dt; p.vx *= .985; } p.x += (p.vx + Math.sin(p.ph) * 6) * dt * (1 + st.boost); p.y += p.vy * dt * p.z * (1 + st.boost); p.a += p.va * dt; }
      if (p.max === Infinity) { if (p.y < -40) { p.y = h + 30; } if (p.y > h + 40) { p.y = -30; } if (p.x < -40) { p.x = w + 30; } if (p.x > w + 40) { p.x = -30; } }
      var fd = p.max === Infinity ? 1 : Math.max(0, 1 - p.life / p.max), r = p.col[0], g = p.col[1], b = p.col[2], gr;
      if (p.kind === 'bokeh') { var al = (.08 + .06 * Math.sin(p.ph)) * fd; gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.s); gr.addColorStop(0, 'rgba(' + r + ',' + g + ',' + b + ',' + al * 1.1 + ')'); gr.addColorStop(.6, 'rgba(' + r + ',' + g + ',' + b + ',' + al + ')'); gr.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ',0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 6.283); ctx.fill(); }
      else if (p.kind === 'flake') { var a2 = (.22 + .5 * Math.abs(Math.sin(p.a * 2))) * fd * .85; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.scale(1, .55 + .45 * Math.cos(p.a * 1.3)); ctx.fillStyle = 'rgba(' + Math.min(255, r + 30) + ',' + Math.min(255, g + 30) + ',' + Math.min(255, b + 40) + ',' + a2 + ')'; ctx.beginPath(); ctx.moveTo(0, -p.s); ctx.lineTo(p.s * .75, 0); ctx.lineTo(0, p.s); ctx.lineTo(-p.s * .75, 0); ctx.closePath(); ctx.fill(); ctx.restore(); }
      else if (p.kind === 'conf') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.scale(1, Math.cos(p.a * 1.7)); ctx.fillStyle = 'rgba(' + r + ',' + g + ',' + b + ',' + (.9 * fd) + ')'; ctx.fillRect(-p.s, -p.s * .5, p.s * 2, p.s); ctx.restore(); }
      else { var a3 = (.35 + .45 * Math.sin(p.ph * 3)) * fd, sr = p.s * 2.6; gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, sr); gr.addColorStop(0, 'rgba(' + r + ',' + g + ',' + b + ',' + a3 + ')'); gr.addColorStop(.35, 'rgba(' + r + ',' + g + ',' + b + ',' + a3 * .35 + ')'); gr.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ',0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(p.x, p.y, sr, 0, 6.283); ctx.fill(); }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame); return st;
}
/* T3.8e: Award Night. Lapis cahaya di belakang semua adegan (3 sorot, kerucut, rangka lampu, kanvas), adegan -> data-sc/data-n/data-cd, reveal (kilat, konfeti, tirai), piala/medali, suara sintetis (mati secara bawaan). */
KAMUS["Minimalkan"] = "Minimize"; KAMUS["Lanjutkan tayangan"] = "Resume broadcast"; KAMUS["Reveal berlangsung · Tonton"] = "Reveal in progress · Watch"; KAMUS["Nyalakan suara"] = "Turn sound on"; KAMUS["Matikan suara"] = "Turn sound off";
var AWS = {on: true, bisu: false, diam: false, c: null, pad: null, adegan: '', n: 0};   // suara menyala bawaan; baru terdengar sesudah ada sentuhan (aturan peramban)
function awRig() { var r = '', i; for (i = 0; i < 12; i++) { r += '<i></i>'; } return '<div class="aw-rig">' + r + '</div>'; }
function awStageHtml() {
  return '<div class="aw-st" aria-hidden="true"><div class="aw-bg"></div><div class="aw-bm aw-b1"></div><div class="aw-bm aw-b2"></div><div class="aw-bm aw-b3"></div><div class="aw-cone"></div><canvas class="aw-fx"></canvas>' + awRig() + '<div class="aw-vig"></div></div>' +
    '<div class="aw-wipe" id="awWipe" aria-hidden="true"></div><div class="aw-tirai" id="awTirai" aria-hidden="true"><i class="l"></i><i class="r"></i></div><div class="aw-flash" id="awFlash" aria-hidden="true"></div>';
}
function awSnHtml(kls) {
  var p = '<path d="M11 5 6 9H3v6h3l5 4z"/>';
  return '<button type="button" class="' + kls + ' aw-sn' + (AWS.on ? ' on' : '') + '" aria-pressed="' + (AWS.on ? 'true' : 'false') + '" aria-label="' + esc(tt(AWS.on ? 'Matikan suara' : 'Nyalakan suara')) + '" onclick="awSuara()"><svg class="s-off" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '<path d="m16 9 5 6M21 9l-5 6"/></svg><svg class="s-on" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '<path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg></button>';
}
function awIkon(jenis, kls) {
  var d = jenis === 'piala'
    ? '<path d="M20 10h24v14a12 12 0 0 1-24 0z"/><path d="M20 14h-8c0 9 4 14 9 15M44 14h8c0 9-4 14-9 15"/><path d="M32 36v10M26 46h12v8H26zM22 54h20"/><path d="M32 16l2 4 4.4.6-3.2 3.1.8 4.4L32 26l-4 2.1.8-4.4-3.2-3.1 4.4-.6z" fill="currentColor" fill-opacity=".35"/>'
    : '<path d="M20 6l8 18M44 6l-8 18"/><circle cx="32" cy="40" r="16"/><circle cx="32" cy="40" r="10" stroke-opacity=".5"/><path d="M32 33l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z" fill="currentColor" fill-opacity=".4"/>';
  return '<svg class="aw-ik' + (kls || '') + '" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
}
function awCtx() {
  if (!AWS.c) { try { AWS.c = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AWS.c = null; } }
  if (AWS.c && AWS.c.state === 'suspended') { try { AWS.c.resume(); } catch (e) {} }
  return AWS.c;
}
function awPutar(buf, o) {   // o: vol, ulang (panjang putaran, dtk), tunda, dari (mulai dari detik ke-), muncul (dtk)
  var c = AWS.c, s = c.createBufferSource(), g = c.createGain(), t = c.currentTime + (o.tunda || 0), v = o.vol || 1;
  s.buffer = buf; if (o.ulang) { s.loop = true; s.loopStart = MSK.AWAL; s.loopEnd = MSK.AWAL + o.ulang; }
  g.gain.value = .0001; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + (o.muncul || .01)); s.connect(g); g.connect(c.destination);
  s.start(t, o.ulang ? MSK.AWAL : (o.dari || 0)); return {s: s, g: g, t: t};
}
function awRedam(x, tau) {   // meredupkan lalu menghentikan satu lapis suara
  if (!x || !AWS.c) { return; }
  try { var t = AWS.c.currentTime; if (x.t > t) { x.s.stop(); return; } x.g.gain.cancelScheduledValues(t); x.g.gain.setTargetAtTime(.0001, t, tau); x.s.stop(t + tau * 6); } catch (e) {}
}
function awMain(nama, o, gen) {   // memutar /audio/nama; dibatalkan bila adegan sudah berganti (gen) sebelum berkas siap
  var p = AWS.pad, kapan = Date.now(); if (!p) { return; }
  MSK.muat(nama).then(function (buf) {
    if (AWS.pad !== p || (gen !== undefined && gen !== p.gen) || !AWS.on || LV.mini || !AWS.c) { return; }
    var telat = (Date.now() - kapan) / 1000;
    if (o.pas) {   // hitung mundur: puncaknya harus jatuh tepat di detik pemenang muncul (LV.at)
      var sisa = (LV.at - lvNow()) / 1000 - o.pas; if (sisa < -o.pas + .2) { return; }
      o.tunda = Math.max(0, sisa); o.dari = Math.max(0, -sisa);
    } else if (!o.ulang && telat > 1.5) { return; }   // unduhan terlambat: efek tidak diputar lepas dari adegannya
    var x = awPutar(buf, o); if (gen !== undefined) { p.lapis.push(x); }
  }).catch(function () {});
}
function awEfek(nama, vol) { if (AWS.pad && AWS.on && !LV.mini) { awMain(nama, {vol: vol || 1}); } }
// Susunan musik per adegan. Berkas panjang berulang (ulang) menyusul bunyi pembukanya (tunda).
function awMusik(sc, n, lanjutan) {
  var p = AWS.pad; if (!p) { return; }
  var gen = ++p.gen, i; for (i = 0; i < p.lapis.length; i++) { awRedam(p.lapis[i], sc === 'reveal' ? .06 : .22); } p.lapis = [];
  var satu = function (nama, vol, o) { o = o || {}; o.vol = vol; awMain(nama, o, gen); };
  var putar = function (nama, vol, tunda, muncul) { awMain(nama, {vol: vol, ulang: MSK.PANJANG[nama], tunda: tunda || 0, muncul: muncul || 1.2}, gen); };
  if (sc === 'judul') { if (!lanjutan) { satu('judul', .95); } putar('latar', .6, lanjutan ? 0 : 5.6, 2); }
  else if (sc === 'intro') { if (!lanjutan) { satu('intro', .9); } putar('tegang', .75, lanjutan ? 0 : 3.6, 1.2); }
  else if (sc === 'cd') { var l = LV.cur, D = l && l.cd > 4 ? 6 : 4; if (LV.at && lvNow() < LV.at) { satu('hitung' + D, 1, {pas: D}); } else { putar('tegang', .7); } }
  else if (sc === 'reveal') { if (!lanjutan) { satu('juara' + (n === 1 || n === 2 ? n : 3), 1); } putar('rekap', .32, lanjutan ? 0 : (n === 1 ? 9.5 : 4.8), 2.5); }
  else if (sc === 'recap') { putar('rekap', .85, 0, .8); }
  else if (sc === 'badges') { putar('lencana', .8, .3, 1); }
  else if (sc === 'papan') { if (!lanjutan) { satu('papan', .95); } putar('rekap', .4, lanjutan ? 0 : 9, 2.5); }
  else { putar('tunggu', .7, 0, 1.5); }
}
function awPadMulai() {
  if (AWS.pad || !awCtx()) { return; }
  var p = AWS.pad = {gen: 0, lapis: []};
  MSK.SEMUA.forEach(function (x) { MSK.muat(x).catch(function () {}); });
  AWS.c.onstatechange = function () { if (AWS.pad === p && AWS.c.state === 'running' && !p.jalan) { p.jalan = true; awMusik(AWS.adegan, AWS.n, true); } };   // peramban baru mengizinkan suara: selaraskan ulang dengan adegan
  p.jalan = AWS.c.state === 'running'; awMusik(AWS.adegan, AWS.n, true);
}
function awPadHenti() {
  var p = AWS.pad; if (!p) { return; } AWS.pad = null; p.lapis.forEach(function (x) { awRedam(x, .25); });
}
function awSnUpdate() {
  var bs = document.querySelectorAll('.aw-sn'), i; for (i = 0; i < bs.length; i++) { bs[i].classList.toggle('on', AWS.on); bs[i].setAttribute('aria-pressed', AWS.on ? 'true' : 'false'); bs[i].setAttribute('aria-label', tt(AWS.on ? 'Matikan suara' : 'Nyalakan suara')); }
}
function awSuara() {
  if (AWS.on && AWS.diam) { AWS.diam = false; awCtx(); awPadMulai(); return; }   // ikon sudah menyala tetapi peramban masih menahan suara: ketukan ini membukanya
  AWS.on = !AWS.on; AWS.bisu = !AWS.on; if (AWS.on) { awCtx(); awPadMulai(); } else { awPadHenti(); } awSnUpdate(); }
['click', 'touchend', 'keydown'].forEach(function (j) {   // sentuhan pertama yang membuka tayangan sekaligus membuka suara
  document.addEventListener(j, function (e) {
    if (!AWS.on) { return; }
    var t = e.target && e.target.closest ? e.target : null;
    if (!el('lvL') && !el('tamu') && !(t && t.closest('[onclick^="lv"], #lvPill'))) { return; }
    AWS.diam = !AWS.c || AWS.c.state !== 'running'; awCtx();
  }, true);
});
document.addEventListener('visibilitychange', function () { var c = AWS.c; if (!c) { return; } try { if (document.hidden) { c.suspend(); } else if (AWS.on) { c.resume(); } } catch (e) {} });
function awAdegan(l) {
  if (!l) { return {sc: '', n: 0}; } var t = l.tipe;
  if (t === 'juara') { var hit = l.tersembunyi || (l.hitung && LV.at && lvNow() < LV.at); return {sc: hit ? 'cd' : 'reveal', n: l.nomor}; }
  if (t === 'intro') { return {sc: 'intro', n: l.nomor}; }
  return {sc: t, n: 0};
}
function awReveal(n, hidup) {
  var L = el('lvL'); if (!L) { return; } var diam = awKurang(), fl = el('awFlash'), pop = function () {
    if (!el('lvL')) { return; }
    if (fl && !diam) { fl.classList.remove('go'); void fl.offsetWidth; fl.classList.add('go'); }
    if (LV.fx && !diam) { LV.fx.burst(n === 1 ? 230 : (n === 2 ? 120 : 90)); if (n === 1) { setTimeout(function () { if (LV.fx && !LV.fx.mati) { LV.fx.burst(130); } }, 900); setTimeout(function () { if (LV.fx && !LV.fx.mati) { LV.fx.burst(110); } }, 1900); } }
    awMusik('reveal', n);
  };
  if (n === 1 && hidup && !diam) { awEfek('dentum', .9); } pop();
}
function awPasang(l) {   // menandai adegan di lapis tayangan supaya lampu, sorot, dan kerucut berganti sesuai adegan
  var L = el('lvL'); if (!L) { return; } var a = awAdegan(l), k = LV.step + ':' + a.sc, lama = L.getAttribute('data-awk') || '';
  L.setAttribute('data-sc', a.sc); L.setAttribute('data-n', a.n || 0); if (a.sc !== 'cd') { L.removeAttribute('data-cd'); }
  if (k === lama) { return; } L.setAttribute('data-awk', k);
  if (LV.fx) { LV.fx.boost = a.sc === 'reveal' ? 2.5 : 1; }
  var dari = lama.split(':')[1] || ''; AWS.adegan = a.sc; AWS.n = a.n;
  if (a.sc === 'reveal') { awReveal(a.n, lama === LV.step + ':cd'); }
  else { if (dari && a.sc !== 'cd' && a.sc !== 'bumper') { awEfek('geser', .7); } if (dari || a.sc !== 'bumper') { awMusik(a.sc, a.n); } }
}
function lvBumper(on, pesan, persen) {
  var L = el('lvL'); if (!L) { return; } var b = el('lvBump');
  if (on && !b) {
    BP = {tm: [], bebas: false, fx: null, tutup: false, kurang: !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches), pesan: '', persen: 0};
    b = document.createElement('div'); b.id = 'lvBump'; b.className = 'lv-bump' + (awRingan() ? ' aw-ringan' : '') + (BP.kurang ? ' aw-diam' : ''); b.setAttribute('role', 'status'); if (LV.fx) { LV.fx.jeda = true; }
    b.innerHTML = vStage() + '<div class="v-bh" id="bpHost"></div><div class="bp-white" id="bpWhite"></div><p class="v-ng" id="lvBumpTx" aria-live="polite"></p>' + '<div class="bp-tb">' + (LV.peran === 'STAFF' ? '<button type="button" class="lv-ak" onclick="lvAkhiri()">' + esc(tt('Tutup tayangan')) + '</button>' : '<button type="button" class="lv-ak" onclick="lvTutup()">' + esc(tt('Tutup')) + '</button>') + awSnHtml('bp-x bp-sn') + (lvFsAda() ? '<button type="button" class="bp-x" aria-label="' + esc(tt('Layar penuh')) + '" onclick="lvLayarPenuh()"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>' : '') + '<button type="button" class="bp-x" aria-label="' + esc(tt('Minimalkan')) + '" onclick="lvMini()"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/></svg></button></div>' + (LV.peran === 'STAFF' ? '<button type="button" class="lv-bx" id="bpLewati" onclick="lvBumperMulai()">' + esc(tt('Mulai tayangan')) + ' &rsaquo;</button>' : '');
    L.appendChild(b); try { BP.fx = vFx(b); } catch (e) { BP.fx = null; } BP.persen = persen || 0; bpMain();
  }
  if (!b) { return; }
  if (on) { lvKodeTampil(); }
  if (!on) { if (LV.fx) { LV.fx.jeda = false; } BP.bebas = true; BP.selesai = true; if (BP.fx) { BP.fx.mati = true; } bpFlash(); b.classList.add('off'); BP.tm.forEach(clearTimeout); setTimeout(function () { var x = el('lvBump'); if (x) { x.remove(); } }, 1100); return; }
  if (pesan !== undefined && pesan !== '') { BP.pesan = pesan; } if (persen !== undefined) { BP.persen = persen; }
  var tx = el('lvBumpTx'), mt = el('bpMtx'), br = el('bpMbr'); if (mt) { if (BP.pesan) { mt.textContent = BP.pesan; } if (br) { br.style.width = Math.max(8, BP.persen) + '%'; } if (BP.persen >= 100 && BP.mulai) { BP.mulai(); } }
  if (tx) { tx.textContent = BP.jalan ? BP.pesan : ''; }
}
function lvKodeTampil() {   // layar Staff: kode untuk penonton tanpa akun (/reveal), besar di layar pembuka dan kecil di bilah atas
  var ada = LV.peran === 'STAFF' && LV.kode, teks = ada ? LV.kode.slice(0, 3) + ' ' + LV.kode.slice(3) : '';
  var b = el('lvBump'), k = el('bpKode');
  if (b && ada) { if (!k) { k = document.createElement('div'); k.id = 'bpKode'; k.className = 'bp-kode'; b.appendChild(k); } k.innerHTML = esc(tt('Kode tonton')) + ' · ' + esc(location.host) + '/reveal<b>' + esc(teks) + '</b>'; }
  var t = el('lvTag'), s = el('lvKodeAtas');
  if (t && ada) { if (!s) { s = document.createElement('span'); s.id = 'lvKodeAtas'; s.className = 'pnt-kode'; t.insertAdjacentElement('afterend', s); } s.textContent = teks; }
}
function lvBumperMulai() {   // Staff: bumper adalah adegan pertama; tombol ini memajukan semua layar ke adegan berikutnya
  if (LV.peran === 'STAFF' && LV.s && LV.step === 1) { lvKe(2); } else { LV.mulaiCepat = true; }
}
function lvBase64Bytes(b64) { var raw = atob(b64), u = new Uint8Array(raw.length), i; for (i = 0; i < raw.length; i++) { u[i] = raw.charCodeAt(i); } return u; }
async function lvDekrip(n) {   // membuka satu adegan terkunci dengan kuncinya (aliran HMAC-SHA256 di-XOR)
  var l = LV.pak && LV.pak[n - 1], k = LV.kn[n]; if (!l || !l.enc || !k || LV.dek[n]) { return; }
  var enc = new TextEncoder(), data = lvBase64Bytes(l.enc), len = data.length, nb = Math.ceil(len / 32), ps = [], j, m;
  var kunci = await crypto.subtle.importKey('raw', enc.encode(k), {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']);
  for (j = 0; j < nb; j++) { ps.push(crypto.subtle.sign('HMAC', kunci, enc.encode(String(j)))); }
  var ks = await Promise.all(ps), out = new Uint8Array(len);
  for (j = 0; j < nb; j++) { var u = new Uint8Array(ks[j]); for (m = 0; m < 32 && j * 32 + m < len; m++) { out[j * 32 + m] = data[j * 32 + m] ^ u[m]; } }
  LV.dek[n] = JSON.parse(new TextDecoder().decode(out));
}
function lvAmbil(n) {   // adegan n siap tampil; bila masih terkunci, kerangka tanpa nama
  var l = LV.pak && LV.pak[n - 1]; if (!l) { return null; }
  if (!l.enc) { return l; }
  return LV.dek[n] || {tipe: l.tipe, hitung: !!l.hitung, cd: l.cd, pre: l.pre, nomor: l.nomor, tersembunyi: true};
}
/* Prapemuatan layar anggota: begitu tombol Tonton muncul, paket tayangan (terenkripsi; kunci hanya adegan yang sudah dibuka Staff) dan foto dimuat senyap di latar. Saat anggota menekan Tonton, layar langsung terbuka;
   server tinggal menyinkronkan adegan dan jam acak nama. Paket diperbarui bila sesi berganti. */
async function lvPraMuat(d) {
  if (!window.crypto || !crypto.subtle || !d || !d.aktif || el('lvL') || LV.preMinta) { return; }
  if (LV.pre && LV.pre.mulai === d.mulai && Date.now() - LV.pre.t < 600000) { return; }
  LV.preMinta = true;
  try {
    var r = await lvPanggil('tayang_ikut', {penuh: 1});
    if (r && r.kode_hasil === 'OK' && r.data && r.data.aktif && r.data.paket) { LV.pre = {mulai: r.data.mulai, t: Date.now(), d: r.data}; lvFoto(r.data.foto_ids || []); }
  } catch (e) { } finally { LV.preMinta = false; }
}
function lvBatasi(janji, ms) { return Promise.race([janji, new Promise(function (ok) { setTimeout(function () { ok(null); }, ms); })]); }
function lvAman(f) { try { f(); } catch (e) { if (window.console) { console.warn('tayang', e); } } }   // hiasan yang gagal tidak boleh menghentikan tayangan
async function lvMuatPenuh() {
  try { return await lvMuatPenuhInti(); }
  catch (e) {   // apa pun yang gagal saat memuat: pindah ke jalur ringan, jangan diam di layar pemuat
    if (window.console) { console.warn('tayang muat', e); }
    if (el('lvL') && LV.peran === 'ANGGOTA') { lvAman(function () { lvBumper(false); }); LV.pre = null; LV.pak = null; LV.kn = {}; LV.dek = {}; LV.paket = false; LV.seq = -1; lvLoop(); }
    return false;
  }
}
async function lvMuatPenuhInti() {
  var t0 = Date.now(); lvBumper(true, tt('Ngumpulin skor…'), 8);
  var pra = LV.pre && Date.now() - LV.pre.t < 600000 ? LV.pre : null, r = pra ? {kode_hasil: 'OK', data: pra.d} : await lvPanggil('tayang_ikut', {penuh: 1});
  if (!el('lvL') || LV.peran !== 'ANGGOTA') { return false; }
  var d = r && r.kode_hasil === 'OK' ? r.data : null;
  if (d && d.butuh_kode) { lvBumper(false); lvKodeHapus(); lvTutup(); return false; }
  if (!d || d.tunggu) { lvBumper(false); LV.paket = false; lvLoop(); return false; }   // jalur lama bila paket belum tersedia
  if (d.aktif && lvKodeLain(d)) { lvBumper(false); lvKodeHapus(); lvTutup(); return false; }
  if (!d.aktif) { lvBumper(false); LV.ada = false; lvPesan(tt('Tayangan sudah selesai.')); return false; }
  if (!d.paket) { lvBumper(false); LV.paket = false; lvLoop(); return false; }
  LV.pak = d.paket; LV.kn = d.kunci || {}; LV.total = d.total; LV.demo = !!d.demo;
  lvBumper(true, tt('Buka amplop…'), 35);
  var ids = Object.keys(LV.kn), i; for (i = 0; i < ids.length; i++) { await lvDekrip(+ids[i]); }
  lvBumper(true, tt('Muter foto squad…'), 55);
  await lvBatasi(lvFoto(d.foto_ids || []).catch(function () {}), 1500);   // foto yang terlambat menyusul sendiri, tidak ditunggu
  if (pra) {   // paket sudah dimuat lebih dulu: ambil posisi tayangan terbaru (jawaban kecil, beserta kunci adegan sekarang) sebelum menggambar
    var r2 = await lvBatasi(lvPanggil('tayang_ikut', {seq: -1, paket: 1}), 4000);
    if (!el('lvL') || LV.peran !== 'ANGGOTA') { return false; }
    if (!r2 || r2.kode_hasil !== 'OK' || !r2.data || !r2.data.aktif) { LV.pre = null; lvBumper(false); LV.paket = false; lvLoop(); return false; }
    if (r2.data.mulai !== pra.d.mulai) { LV.pre = null; LV.kn = {}; LV.dek = {}; return await lvMuatPenuh(); }   // sesi berganti sejak prapemuatan: muat ulang penuh
    d = r2.data; var ks2 = Object.keys(d.kunci || {}), q; for (q = 0; q < ks2.length; q++) { LV.kn[ks2[q]] = d.kunci[ks2[q]]; await lvDekrip(+ks2[q]); }
    LV.total = d.total || LV.total; LV.demo = !!d.demo;
  }
  LV.step = d.step; LV.at = d.at || 0; LV.seq = d.seq; LV.cur = lvAmbil(d.step);
  // Bumper adalah adegan pertama yang dikendalikan Staff: anggota tinggal mengikuti; tanpa tombol lewati.
  if (!el('lvL') || LV.peran !== 'ANGGOTA') { return false; }
  lvRender(); lvLoop();
  return false;
}
async function lvLoop() {
  try { await lvLoopInti(); }
  catch (e) {
    if (window.console) { console.warn('tayang sinkron', e); }
    LV.req = false; LV.seq = -1; clearTimeout(LV.tm); if (LV.peran === 'ANGGOTA' && el('lvL')) { LV.tm = setTimeout(lvLoop, 1200); }
  }
}
async function lvLoopInti() {
  if (LV.peran !== 'ANGGOTA' || !el('lvL')) { return; }
  if (LV.req) { LV.segera = true; return; }
  clearTimeout(LV.tm); LV.tm = 0; LV.req = true; var mulaiP = Date.now();
  // Layar masih kosong, atau nama belum terbuka padahal waktunya sudah lewat: minta jawaban lengkap (beserta kunci), jangan menunggu jawaban "sama".
  if (!LV.cur || (LV.cur.tersembunyi && LV.at && lvNow() > LV.at + 2500)) { LV.seq = -1; }
  var r; try { r = await lvPanggil('tayang_ikut', {seq: LV.seq, tsb: LV.cur && LV.cur.tersembunyi ? 1 : 0, paket: LV.pak ? 1 : 0}); } finally { LV.req = false; }
  if (LV.peran !== 'ANGGOTA' || !el('lvL')) { return; }
  var tunggu = Math.max(120, 700 - (Date.now() - mulaiP));   // pembacaan ringan sekitar 0,7 detik sekali (dikurangi lama panggilan) agar pergantian adegan Staff cepat terlihat
  if (r.kode_hasil === 'OK' && r.data.aktif && lvKodeLain(r.data)) { lvKodeHapus(); lvTutup(); return; }   // Staff memulai sesi baru: kodenya baru juga
  if (r.kode_hasil === 'OK' && r.data.aktif) {
    LV.putus = 0; LV.ada = true; LV.mnSrv = !!r.data.mini && !(window.TAMU && TAMU.aktif); if (LV.mnSrv && !LV.mini) { lvSembunyi(true); } else if (LV.mini) { lvPillMini(); }
    var t = el('lvTag'); if (t) { t.textContent = r.data.demo ? tt('Data contoh · bukan data nyata') : tt('Live'); }
    if (!r.data.tunggu) { if (LV.pak && !r.data.langkah) { await lvTerimaP(r.data); } else { lvTerima(r.data); } }
    if (LV.cur && LV.cur.tersembunyi) { var sp = LV_OFF.rtt < 9e4 ? LV_OFF.rtt / 2 : 300; tunggu = Math.max(120, Math.min(tunggu, LV.at - lvNow() - sp + 40)); }   // permintaan tiba di server tepat saat waktu reveal: kunci langsung dilepas
  } else if (r.kode_hasil === 'OK') {
    LV.ada = false; LV.selesai = true; lvTutup(); return;   // Staff menutup tayangan: layar anggota langsung ikut tertutup

  } else {
    LV.putus++; var tg = el('lvTag'); if (tg) { tg.textContent = tt('Koneksi lagi putus, nyoba lagi…'); } tunggu = Math.min(6000, 1500 * LV.putus);
  }
  if (window.TAMU && TAMU.aktif && !(LV.cur && LV.cur.tersembunyi)) { tunggu = Math.max(tunggu, 1500); }   // penonton bisa banyak: jeda lebih longgar menjaga batas server
  if (LV.segera) { LV.segera = false; tunggu = 0; }
  LV.tm = setTimeout(lvLoop, tunggu);
}
async function lvTerimaP(d) {
  LV.total = d.total || LV.total; LV.demo = !!d.demo;
  if (d.sama) { return; }
  var ks = d.kunci || {}, st = Object.keys(ks), i;
  for (i = 0; i < st.length; i++) { if (!LV.dek[st[i]]) { LV.kn[st[i]] = ks[st[i]]; try { await lvDekrip(+st[i]); } catch (e) {} } }
  if (!el('lvL') || LV.peran !== 'ANGGOTA') { return; }
  var baru = d.seq !== LV.seq, buka = !!(LV.cur && LV.cur.tersembunyi && LV.dek[d.step]);
  if (!baru && !buka) { return; }
  LV.seq = d.seq; var st = d.step, at = d.at || 0;
  lvSwJadwal(d.sw, baru, function () { LV.step = st; LV.cur = lvAmbil(st); LV.at = at; lvRender(); });
}
var LV_SWT = 0;
function lvSwJadwal(sw, baru, fn) {   // pergantian adegan diterapkan pada waktu server yang dijadwalkan Staff (layar Staff berganti pada waktu yang sama)
  if (baru) { clearTimeout(LV_SWT); LV_SWT = 0; } var w = baru && sw ? sw - lvNow() : 0;
  if (w > 30) { LV_SWT = setTimeout(function () { LV_SWT = 0; if (el('lvL')) { fn(); } }, w); } else { fn(); }
}
function lvTerima(d) {
  LV.total = d.total; LV.demo = !!d.demo;
  if (d.sama) { return; }   // tidak ada perubahan
  var buka = !!(LV.cur && LV.cur.tersembunyi && !d.langkah.tersembunyi && d.seq === LV.seq);
  if (buka) { LV.cur = d.langkah; LV.at = d.at || 0; lvRender(); return; }   // hitung mundur selesai: data pemenang baru tiba
  if (d.seq === LV.seq) { return; }
  LV.seq = d.seq; var st = d.step, cur = d.langkah, at = d.at || 0;
  lvSwJadwal(d.sw, true, function () { LV.step = st; LV.cur = cur; LV.at = at; lvRender(); });
}

/* ---------- Gambar ---------- */
function lvJuara(x) {   // halaman pemenang
  var ko = [[tt('Attendance'), x.att], [tt('Submission'), x.sub], [tt('Assessment'), x.ass]], n = x.nomor, c = n === 1 || n === 2 ? n : 3;
  var lc = (x.lencana || []).map(function (b) { return '<span>' + vL3(b, 6.4) + '<b>' + esc(b.nama) + (b.tier ? '<small>' + esc(b.tier) + '</small>' : '') + '</b></span>'; }).join('');
  return '<div class="v-ad v-pm"><div class="v-ft v-m' + c + '"><div class="v-ry"></div><b>' + vAvt(x) + '</b><em>' + n + '</em></div><div class="v-tx"><h1 class="v-G v-ms" style="--z:7.4;--t:.25s" data-fit>' + esc(x.nama) + '</h1>' +
    '<div class="v-sk v-ms" style="--t:.4s"><span class="v-G v-lg v-m' + c + '" style="--z:16" data-skor="' + (x.skor === null || x.skor === undefined ? '' : x.skor) + '">' + skpAngka(x.skor) + '</span><span class="v-k">' + esc(tt('Skor akhir')) + '</span></div>' +
    '<div class="v-cp v-ms v-m' + c + '" style="--t:.8s">' + lc + '</div></div><div class="v-pl v-ms" style="--t:.9s">' + ko.map(function (k) { return '<div><span>' + esc(k[0]) + '</span><b>' + skpAngka(k[1]) + '</b><i style="--v:' + (Number(k[1]) || 0) + '"></i></div>'; }).join('') + '</div></div>';
}
function lvAcakHtml(n) {   // gulungan nama sebelum pemenang jatuh
  var c = n === 1 || n === 2 ? n : 3;
  return '<div class="v-ad v-ac" id="lvAcak"><p class="v-G v-lg v-m' + c + ' v-no" style="--z:7">#' + n + '</p><p class="v-k" style="font-size:calc(var(--u)*3)">' + esc(n === 1 ? tt('And the crown goes to…') : tt('And the award goes to…')) + '</p><div class="v-rel v-m' + c + '"></div><div class="v-rl"><div id="rl"><span>&nbsp;</span><span>• • •</span><span>&nbsp;</span></div></div><div class="v-rel v-m' + c + '"></div></div>';
}
function lvPodium(top3) {
  var per = {}; top3.forEach(function (x) { per[x.nomor] = per[x.nomor] || x; });
  return '<div class="v-pod">' + [[2, 18.6, 9.5, 1.1], [1, 22, 11, 1.7], [3, 15.6, 9.5, .6]].map(function (q) {
    var n = q[0], x = per[n]; if (!x) { return '<div></div>'; }
    return '<div class="v-m' + n + '" style="--t:' + q[3] + 's"><div class="v-or"><div class="v-av v-m' + n + '" style="--a:' + q[2] + '"><b>' + vAvt(x) + '</b></div><p>' + esc(x.nama) + '</p><p class="v-n v-lg">' + skpAngka(x.skor) + '</p></div><div class="v-bl" style="--h:' + q[1] + '"><img src="' + T3.url('p' + n) + '" alt=""></div></div>';
  }).join('') + '</div>';
}
function lvIsi(l) {
  if (l.tipe === 'bumper') { return ''; }
  if (l.tipe === 'judul') {
    var per = l.periode || {}, jd = String(skpPeriodeTeks('BULAN', l.bulan)), th = /^(.*) (\d{4})$/.exec(jd);
    return '<div class="v-ad v-jd"><svg class="v-ck" viewBox="0 0 200 200" fill="none" stroke="#ffcf5c" aria-hidden="true"><circle cx="100" cy="100" r="98" stroke-width=".35"/><circle cx="100" cy="100" r="88" stroke-width="2.4" stroke-dasharray=".5 4.107"/><path d="M100 22a78 78 0 0 1 78 78M100 178a78 78 0 0 1-78-78" stroke-width=".9"/></svg>' +
      '<p class="v-k v-ms" style="--t:.3s">' + esc(tt('Monthly Recap')) + '</p>' + vHr(th ? th[1] : jd, 15.5) + (th ? '<p class="v-G v-th v-ms" style="--z:7;--t:.6s">' + th[2] + '</p>' : '') + '<div class="v-grs v-m1"></div>' +
      '<div class="v-inf v-ms" style="--t:.9s"><span>' + esc(tt('Squad')) + ' ' + esc(l.staff_nama || '') + '</span><span>' + l.jumlah + ' ' + esc(tt('anggota')) + '</span>' + (per.awal && per.akhir ? '<span>' + esc(pnTglPendek(per.awal) + ' – ' + pnTglPendek(per.akhir)) + '</span>' : '') + '</div>' +
      '<p class="v-k v-ms" style="--t:1.2s;opacity:.7;margin-top:calc(var(--u)*2)">' + esc(LV.peran === 'STAFF' ? tt('Tekan Lanjut buat mulai') : tt('Nunggu Staff mulai…')) + '</p></div>';
  }
  if (l.tipe === 'intro') {
    var c = l.nomor === 1 || l.nomor === 2 ? l.nomor : 3, sub = c === 1 ? tt('Siapa yang jadi puncak?') : (c === 2 ? tt('Siapa yang menyusul?') : tt('Siapa yang bakal masuk podium?')),
      desc = c === 1 ? tt('Juara #1 · skor akhir tertinggi di tim bulan ini.') + ' ' + tt('The main character of the month.') : (c === 2 ? tt('Runner-up. Tinggal satu langkah lagi ke puncak.') : tt('Tiga besar skor akhir bulan ini. Konsisten itu keren.'));
    return '<div class="v-ad v-in"><div class="v-tx"><p class="v-k v-ms" style="--t:.5s">' + esc(c === 1 ? tt('The Grand Finale') : tt('Coming up next')) + '</p>' + vHr(tt('Juara'), 15, 'm' + c) + '<p class="v-s1 v-ms" style="--t:.8s">' + esc(sub) + '</p><p class="v-s2 v-ms" style="--t:.95s">' + esc(desc) + '</p></div>' +
      '<div class="v-ak v-m' + c + '"><div class="v-rg"></div><div class="v-rg"></div><canvas class="v-n3" width="500" height="688" data-g="n' + c + '" data-d="200" aria-label="#' + l.nomor + '"></canvas></div></div>';
  }
  if (l.tipe === 'juara') {
    var hitung = l.tersembunyi || (l.hitung && LV.at && lvNow() < LV.at);   // data pemenang sudah dimuat; layar menahannya sampai waktu reveal (disinkronkan server): selama itu nama anggota diacak
    return hitung || !l.anggota ? lvAcakHtml(l.nomor) : lvJuara(l.anggota);
  }
  if (l.tipe === 'recap') {
    return '<div class="v-ad v-pd"><h2>' + vHr('The Golden Three', 6.4, 'm1', 'div') + '<p class="v-k v-ms" style="--t:.8s;font-weight:500">' + esc(tt('Standing ovation buat mereka')) + '</p></h2>' + lvPodium(l.top3 || []) + '</div>';
  }
  if (l.tipe === 'badges') {
    var kepala = '<div><p class="v-k v-ms" style="--t:.2s">' + esc(tt('Diakui bulan ini')) + '</p>' + vHr('Badge Holders', 8.5) + '</div>';
    if (l.tersembunyi || !l.pemegang) { return '<div class="v-ad v-bh">' + kepala + '<p class="v-k">…</p></div>'; }
    var jm = l.pemegang.length, kt = l.pemegang.map(function (x, q) {
      var d = Math.min(q, 8);
      return '<section class="v-org" style="--t:' + (.5 + d * .25) + 's"><header><div class="v-av v-m' + (q % 3 + 1) + '" style="--a:7.5"><b>' + vAvt(x) + '</b></div><span class="v-nama">' + esc(x.nama) + '</span></header><div class="v-lc">' + x.lencana.map(function (b, i) {
        return '<div style="--t:' + (.95 + d * .25 + i * .2) + 's"' + (b.makna ? ' title="' + esc(b.makna) + '"' : '') + '>' + vL3(b, x.lencana.length > 3 ? 11 : 14.5) + esc(b.nama) + (b.tier ? '<small class="v-t' + esc(b.tier) + '">' + esc(b.tier) + '</small>' : '') + '</div>';
      }).join('') + '</div></section>';
    }).join('');
    return '<div class="v-ad v-bh lv-bhs">' + kepala + '<div class="v-bg2' + (jm === 1 ? ' v-satu' : (jm > 2 ? ' v-banyak' : '')) + '">' + kt + '</div></div>';
  }
  var br = l.baris || [], nb = br.length;
  return '<div class="v-ad v-pp lv-bhs"><div>' + vHr('Leaderboard', 6.6) + '</div><ol>' + br.map(function (x, i) {
    var md = x.nomor && x.nomor <= 3 ? 'v-m' + x.nomor : (x.nomor ? '' : 'v-tk');
    return '<li class="' + md + '" style="--t:' + (.35 + Math.min(nb - 1 - i, 14) * .12).toFixed(2) + 's;--v:' + Math.max(0, Math.min(100, Number(x.skor) || 0)) + '"><span class="v-ft2"><span class="v-bulat">' + vAvt(x) + '</span><em>' + (x.nomor ? x.nomor : '–') + '</em></span><span class="v-nm">' + esc(x.nama) + '<small>' + (x.nomor ? esc(tt('Attendance')) + ' ' + skpAngka(x.att) + ' · ' + esc(tt('Submission')) + ' ' + skpAngka(x.sub) + ' · ' + esc(tt('Assessment')) + ' ' + skpAngka(x.ass) : esc(tt(x.alasan === 'INACTIVE' ? 'Sudah tidak aktif' : 'Belum masuk peringkat'))) + '</small></span><b>' + skpAngka(x.skor) + '</b></li>';
  }).join('') + '</ol></div>';
}
function lvLabelLanjut() {
  var nx = LV.s && LV.s.langkah[LV.step]; if (!nx) { return tt('Tutup tayangan'); }
  if (nx.tipe === 'judul') { return tt('Mulai tayangan'); }
  if (nx.tipe === 'juara') { return tt('Mulai acak nama'); }
  if (nx.tipe === 'intro') { return tt('Juara') + ' #' + nx.nomor; }
  if (nx.tipe === 'recap') { return tt('Lihat The Golden Three'); }
  if (nx.tipe === 'badges') { return tt('Lihat Badge Holders'); }
  return tt('Leaderboard');
}
/* Transisi antar slide: slide lama keluar sambil slide baru masuk (bukan sekadar teks hilang lalu muncul), disertai sapuan cahaya. Arah mengikuti maju/mundur;
   hitung mundur -> reveal (langkah sama) memakai ledakan fokus; adegan yang sama tanpa perubahan isi tidak digambar ulang (tidak berkedip). */
function lvGanti(isi, html, l) {
  var L = el('lvL'), a = awAdegan(l), kunci = LV.step + ':' + a.sc, lamaK = L ? (L.getAttribute('data-awk') || '') : '';
  var lama = isi.querySelector('.pnt-ad:not(.lv-kel)'), sisa = isi.querySelectorAll('.lv-kel'), i; for (i = 0; i < sisa.length; i++) { sisa[i].remove(); }
  var baru = document.createElement('div'); baru.className = 'pnt-ad'; baru.innerHTML = html; baru._h = html;
  if (!lama || !lamaK) { isi.innerHTML = ''; isi.appendChild(baru); return; }
  if (kunci === lamaK) {   // adegan sama: hanya ganti bila isinya berubah, tanpa transisi (acak nama yang sedang berjalan tidak digambar ulang)
    if (a.sc === 'cd' || lama._h === html) { return; }
    isi.insertBefore(baru, lama); lama.remove(); return;
  }
  if (awKurang() || LV.mini || !L) { isi.innerHTML = ''; isi.appendChild(baru); return; }
  var lamaStep = +lamaK.split(':')[0], arah = LV.step >= lamaStep ? 1 : -1, sm = LV.step === lamaStep, sc = a.sc, dari = lamaK.split(':')[1] || '', jeda = 0, kel = '';
  if (sm) { vSapu(L, 'kilat', 0); }   // pemenang jatuh: kilat
  else if (dari === 'bumper') { jeda = 480; vSapu(L, 'bilah', 6); }
  else if (arah < 0) { kel = 'v-x-mundur'; jeda = 260; }
  else if (sc === 'cd') { kel = 'v-x-tembus'; jeda = 420; }
  else if (sc === 'recap') { kel = 'v-x-maju'; jeda = 640; vSapu(L, 'tirai', 2); }
  else { kel = 'v-x-maju'; jeda = 480; vSapu(L, 'bilah', 6); }
  isi.scrollTop = 0;
  if (kel) { lama.classList.add('lv-kel', 'v-keluar', kel); setTimeout(function () { lama.remove(); }, 740); } else { lama.remove(); }
  if (jeda) { baru.classList.add('v-tunda'); setTimeout(function () { baru.classList.remove('v-tunda'); }, jeda); }
  isi.appendChild(baru);
  if (arah > 0 && !sm && sc === 'intro') { setTimeout(function () { if (baru.isConnected) { if (baru.firstElementChild) { baru.firstElementChild.classList.add('v-guncang'); } setTimeout(function () { if (LV.fx && baru.isConnected) { LV.fx.burst(46); } }, 620); } }, jeda); }
  if (arah > 0 && !sm && sc === 'recap') { setTimeout(function () { if (LV.fx && baru.isConnected) { LV.fx.burst(150); } }, 2740); }
}
/* Badge Holders: ketuk/arahkan nama badge untuk melihat maknanya; adegan menggulir sendiri pelan-pelan bila lebih tinggi dari layar (berhenti bila Staff/anggota menggulir sendiri). */
function lvBhTap(b) {
  var on = b.classList.contains('on'); document.querySelectorAll('#lvIsi .bh-c.on').forEach(function (x) { x.classList.remove('on'); });
  if (on) { return; }
  var isi = el('lvIsi'), rb = b.getBoundingClientRect(), ri = isi ? isi.getBoundingClientRect() : null;
  b.classList.toggle('kn', !!ri && (rb.left + rb.width / 2) > (ri.left + ri.width / 2)); b.classList.add('on');
  clearTimeout(b._tm); b._tm = setTimeout(function () { b.classList.remove('on'); }, 4500);
}
function lvBhBatal() { clearTimeout(LV.bhTm); if (LV.bhRaf) { cancelAnimationFrame(LV.bhRaf); } LV.bhRaf = 0; LV.bhTm = 0; }
function lvPas(isi) {   // Badge Holders & Leaderboard selalu satu layar di layar mendatar: coba beberapa jumlah kolom, pilih yang hurufnya paling besar tanpa terpotong
  var k = isi && isi.querySelector('.pnt-ad:not(.lv-kel) .lv-bhs'); if (!k) { return; }
  var g = k.querySelector('.v-bg2') || k.querySelector('ol'); if (!g) { return; }
  var daftar = g.tagName === 'OL', n = g.children.length;
  k.classList.remove('v-pas', 'v-gulir'); k.style.removeProperty('--u'); g.style.gridTemplateColumns = g.style.gridTemplateRows = g.style.gridAutoFlow = '';
  if (!n || isi.clientWidth <= isi.clientHeight) { if (daftar) { k.classList.add('v-gulir'); } return; }   // HP tegak: tetap digulir
  var t = document.createElement('i'); t.style.cssText = 'position:absolute;width:calc(var(--u) * 100);height:0'; k.appendChild(t); var u0 = t.offsetWidth / 100; t.remove(); if (!u0) { return; }
  k.classList.add('v-pas');
  var muat = function () {
    var c = getComputedStyle(k), sela = parseFloat(c.rowGap) || 0, h = 0, i, a = k.children;
    for (i = 0; i < a.length; i++) { h += a[i].offsetHeight + (i ? sela : 0); }
    if (h > k.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom) + 1) { return false; }
    if (daftar) { for (i = 0; i < n; i++) { var li = g.children[i], nm = li.querySelector('.v-nm'), sk = li.querySelector('b'); if ((nm && nm.offsetHeight > li.clientHeight) || li.scrollWidth > li.clientWidth + 2 || (nm && sk && nm.offsetLeft + nm.offsetWidth > sk.offsetLeft + 2)) { return false; } } }
    return true;
  };
  var pasang = function (kol) {
    g.style.gridTemplateColumns = 'repeat(' + kol + ',minmax(0,1fr))';
    if (daftar) { g.style.gridAutoFlow = 'column'; g.style.gridTemplateRows = 'repeat(' + Math.ceil(n / kol) + ',auto)'; }
  };
  var cari = function (kol, min) {   // ukuran terbesar (maks 1) yang muat dengan jumlah kolom ini
    pasang(kol); var bawah = min, atas = 1, i;
    for (i = 0; i < 8; i++) { var s = i ? (bawah + atas) / 2 : 1; k.style.setProperty('--u', (u0 * s) + 'px'); if (muat()) { bawah = s; if (s === 1) { break; } } else { atas = s; } }
    k.style.setProperty('--u', (u0 * bawah) + 'px'); return {s: bawah, kol: kol, muat: muat()};
  };
  var terbaik = null, kol, h;
  if (daftar) {   // Leaderboard: 1 kolom untuk tim kecil, 2 kolom bila banyak; bila masih tidak muat pada ukuran terbaca, digulir dengan judul menempel
    h = cari(n <= 6 ? 1 : 2, .8);
    if (!h.muat) { pasang(h.kol); k.style.setProperty('--u', (u0 * .8) + 'px'); k.classList.remove('v-pas'); k.classList.add('v-gulir'); }
    return;
  }
  for (kol = 1; kol <= Math.min(n, 6); kol++) { h = cari(kol, .2); if (!terbaik || h.s > terbaik.s + .02) { terbaik = h; } }
  pasang(terbaik.kol); k.style.setProperty('--u', (u0 * terbaik.s) + 'px');
}
window.addEventListener('resize', function () { clearTimeout(LV.pasT); LV.pasT = setTimeout(function () { if (el('lvIsi')) { lvPas(el('lvIsi')); } }, 200); });
function lvBhGulir() {
  var isi = el('lvIsi'), k = isi && isi.querySelector('.pnt-ad:not(.lv-kel) .lv-bhs'); if (!k || k._g || awKurang()) { return; } k._g = 1;
  lvBhBatal();
  var n = k.querySelectorAll('.v-org,li').length;
  LV.bhTm = setTimeout(function () {
    var maks = isi.scrollHeight - isi.clientHeight; if (maks < 8) { return; }
    var t0 = 0, y0 = isi.scrollTop, henti = function () { lvBhBatal(); isi.removeEventListener('wheel', henti); isi.removeEventListener('touchstart', henti); };
    isi.addEventListener('wheel', henti, {passive: true}); isi.addEventListener('touchstart', henti, {passive: true});
    (function langkah(t) {
      if (!LV.bhRaf && t0) { return; } if (!t0) { t0 = t; }
      var y = Math.min(maks, y0 + (t - t0) / 1000 * Math.max(26, maks / 14)); isi.scrollTop = y;
      if (y < maks && el('lvIsi') === isi && isi.querySelector('.lv-bhs') === k) { LV.bhRaf = requestAnimationFrame(langkah); } else { lvBhBatal(); isi.removeEventListener('wheel', henti); isi.removeEventListener('touchstart', henti); }
    })(performance.now()); 
  }, 1300 + n * 300);
}
// Layar anggota yang menerima adegan acak terlambat (sinyal lambat) tidak dipaksa menyamai Staff atau masuk di tengah acak: acak dijalankan dari awal dengan durasi penuh, lalu pemenang muncul.
function lvAtSesuai() {
  var l = LV.cur; if (LV.peran !== 'ANGGOTA' || !l || l.tipe !== 'juara' || !l.hitung || !LV.at) { return; }
  var D = (l.cd || 4) * 1000, o = LV.ov;
  if (o && o.step === LV.step && o.seq === LV.seq) { if (LV.at === o.srv) { LV.at = o.loc; } return; }
  var rem = LV.at - lvNow(), loc = (rem < D - 300 && rem > -6000) ? lvNow() + D : LV.at;
  LV.ov = {step: LV.step, seq: LV.seq, srv: LV.at, loc: loc}; LV.at = loc;
}
function lvRender() {
  var L = el('lvL'), l = LV.cur; if (!L || !l) { return; }
  lvAtSesuai();
  if (l.tipe === 'bumper') { lvBumper(true, LV.peran === 'STAFF' ? tt('Semua siap. Tekan Mulai tayangan') : tt('Nunggu aba-aba dari Staff…'), 100); }
  else if (el('lvBump') && !(BP && BP.selesai)) { lvBumper(false); }
  var isi = el('lvIsi'); lvGanti(isi, lvIsi(l), l); lvAman(function () { awPasang(l); }); lvAman(function () { vPas(isi); }); lvAman(function () { lv3dJalan(isi); });
  if ((l.tipe === 'badges' && l.pemegang) || l.tipe === 'papan') { lvAman(function () { lvPas(isi); lvBhGulir(); }); } else { lvAman(lvBhBatal); }
  var n = LV.total, dots = ''; for (var j = 1; j <= n; j++) { dots += '<i class="' + (j === LV.step ? 'on' : (j < LV.step ? 'ok' : '')) + '"></i>'; }
  var nav = el('lvNav'); nav.style.display = '';
  if (LV.peran === 'STAFF') {
    var jalan = !!(LV.at && lvNow() < LV.at && l.tipe === 'juara');
    nav.innerHTML = '<button type="button" class="lv-b" onclick="lvKendali(\'mundur\')" ' + (LV.step <= 1 ? 'disabled' : '') + '>&lsaquo; ' + esc(tt('Mundur')) + '</button><span class="pnt-dot">' + dots + '</span><button type="button" class="lv-b lv-p" onclick="lvLanjut()" ' + (jalan ? 'disabled' : '') + '>' + esc(lvLabelLanjut()) + ' &rsaquo;</button>';
  } else { nav.innerHTML = '<span class="pnt-dot">' + dots + '</span>'; }
  if (LV.peran === 'STAFF' && LV.at && lvNow() < LV.at && l.tipe === 'juara') { clearTimeout(LV.navT); LV.navT = setTimeout(lvNavAktif, LV.at - lvNow() + 80); }   // tombol Lanjut menyala lagi tepat saat acak selesai
  lvAman(function () { fotoMuat().catch(function () {}); }); lvAman(pgHitung); lvTik();
}
function lvNavAktif() {   // tombol Lanjut/Mundur di layar Staff menyala kembali begitu hitung mundur habis
  if (LV.peran !== 'STAFF' || (LV.at && lvNow() < LV.at)) { return; }
  var nv = el('lvNav'); if (!nv) { return; }
  var b = nv.querySelector('.lv-p'); if (b) { b.disabled = false; }
}
function lvTikHenti() { clearTimeout(LV.kenaT); if (LV.tk) { cancelAnimationFrame(LV.tk); LV.tk = 0; } LV.tkId = (LV.tkId || 0) + 1; }
// Acak nama: jeda tiap nama membesar bertahap (cepat di awal, melambat di akhir) dan jumlah/jedanya dihitung supaya nama terakhir (pemenang) jatuh tepat pada LV.at.
function acRng(a) { return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function acJadwal(D) {
  var d0 = 45, dl = 560, best = null, N, r, sum, i;
  for (N = 6; N <= 60; N++) { r = Math.pow(dl / d0, 1 / (N - 1)); sum = d0 * (Math.pow(r, N) - 1) / (r - 1); if (!best || Math.abs(sum - D) < best.err) { best = {N: N, r: r, err: Math.abs(sum - D)}; } }
  var d = [], tot = 0, t = [], a = 0; for (i = 0; i < best.N; i++) { d[i] = d0 * Math.pow(best.r, i); tot += d[i]; }
  for (i = 0; i < best.N; i++) { d[i] *= D / tot; t[i] = a; a += d[i]; }
  return {N: best.N, d: d, t: t};
}
function acKandidat(l) {   // daftar peserta (publik) dikurangi pemenang adegan ini dan juara yang sudah diumumkan sebelumnya
  var arr = (LV.peran === 'STAFF' ? (LV.s && LV.s.langkah) : LV.pak) || [], pes = null, sudah = {}, i, st;
  for (i = 0; i < arr.length; i++) {
    st = LV.peran === 'STAFF' ? arr[i] : lvAmbil(i + 1); if (!st) { continue; }
    if (st.tipe === 'judul' && st.peserta) { pes = st.peserta; }
    if (st.tipe === 'juara' && st.nomor > l.nomor && st.anggota) { sudah[st.anggota.id] = 1; }
  }
  var win = l.tersembunyi ? null : l.anggota;
  return (pes || []).filter(function (m) { return !sudah[m.id] && !(win && win.id === m.id); });
}
function acUrut(cand, N, seed) {
  var a = cand.slice(), r = acRng(seed), out = [], i, j, t;
  for (i = a.length - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; }
  for (i = 0; i < N; i++) { out.push(a[i % a.length]); }
  return out;
}
function awKlik(k, N) {   // ketukan rendah tiap nama berganti, makin tegas mendekati akhir (nada tetap)
  var p = AWS.pad; if (!p || !AWS.on || LV.mini) { return; }
  MSK.muat('detik').then(function (buf) { if (AWS.pad !== p) { return; } awPutar(buf, {vol: .2 + .25 * (k / Math.max(1, N))}); }).catch(function () {});
}
function acTampil(urut, k, N, dur) {
  var b = el('rl'); if (!b) { return; }
  var nm = function (q) { var m = urut[(q + N) % N]; return m ? m.nama : ''; };
  b.className = ''; b.innerHTML = [k + 1 >= N ? 0 : k + 1, k, k ? k - 1 : 1].map(function (q) { return '<span>' + esc(nm(q)) + '</span>'; }).join('');
  b.style.setProperty('--dt', Math.min(dur * .9, 420) + 'ms'); void b.offsetWidth; b.className = 'v-g';
  awKlik(k, N);
}
function acKena(l) {   // waktu reveal: ganti gulungan dengan halaman pemenang
  if (!el('lvAcak')) { return; } lvTikHenti(); lvNavAktif();
  if (l.tersembunyi || !l.anggota) {   // data belum terbuka di layar ini: menunggu (lvRender menggambar halaman begitu data tiba)
    if (LV.peran === 'ANGGOTA' && !LV.req) { lvLoop(); } return;
  }
  lvRender();
}
/* Web 1272: kotak acak nama memakai id sendiri (lvAcak). Dulu sama dengan kartu Acara Mendatang di Beranda (acKartu), sehingga di layar anggota yang membuka tayangan dari Beranda
   halaman pemenang digambar ulang tanpa henti sampai galat 'Maximum call stack' (terasa macet saat pemenang muncul). */
function lvTik() {
  lvTikHenti(); var l = LV.cur, id = LV.tkId; if (!l || l.tipe !== 'juara' || !el('lvAcak')) { return; }
  var D = (l.cd || 4) * 1000, cand = acKandidat(l), jad = (!awKurang() && cand.length) ? acJadwal(D) : null, urut = jad ? acUrut(cand, jad.N, LV.step * 7919 + (l.nomor || 0) * 31 + (LV.total || 0)) : [], last = -1, fase = '';
  if (jad && l.anggota && !l.tersembunyi) { urut[jad.N - 1] = l.anggota; }   // gulungan berhenti di nama pemenang
  // Pengaman: pemenang tetap ditampilkan tepat waktu walau animasi gulungan berhenti (layar tidak aktif, HP lambat, atau galat saat menggambar).
  LV.kenaT = setTimeout(function () { if (id === LV.tkId) { acKena(l); } }, Math.max(0, LV.at - lvNow()) + 350);
  (function frame() {
    if (id !== LV.tkId || !el('lvAcak')) { return; }
    var rem = LV.at - lvNow();
    if (rem <= 0) { acKena(l); return; }
    if (jad && rem <= D) {
      var e = D - rem, k = last < 0 ? 0 : last; while (k + 1 < jad.N && jad.t[k + 1] <= e) { k++; }
      if (k !== last) { last = k; try { acTampil(urut, k, jad.N, jad.d[k]); } catch (x) {} }
      var f = e < D / 3 ? '3' : (e < D * 2 / 3 ? '2' : '1'), L = el('lvL'); if (f !== fase && L) { fase = f; L.setAttribute('data-cd', f); }   // cahaya menyempit seiring acak mendekati akhir
    }
    LV.tk = requestAnimationFrame(frame);
  })();
}

/* T3.7c: tab "Lencana" di menu Performance (lencana_lihat). Recognition terbuka untuk satu Group; Improvement (Fokus pengembangan) dan Comeback hanya untuk pemilik, Staff pengampu, dan Executive (server yang menyaring).
   Aturan preload: dari cache seketika, kerangka hanya bila belum ada cache, sinkron senyap di latar. */
KAMUS["Lencana"] = "Badges"; KAMUS["Lencana tim"] = "Team badges"; KAMUS["Saya"] = "Me"; KAMUS["Lihat"] = "View"; KAMUS["Daftar"] = "List"; KAMUS["Bulanan (resmi)"] = "Monthly (official)"; KAMUS["Mingguan"] = "Weekly";
KAMUS["Belum ada lencana."] = "No badges yet."; KAMUS["Dicabut"] = "Revoked"; KAMUS["Fokus pengembangan"] = "Growth focus"; KAMUS["Aktif"] = "Active"; KAMUS["Selesai"] = "Resolved"; KAMUS["Belum ada fokus pengembangan."] = "No growth focus yet.";
KAMUS["Tips"] = "Tips"; KAMUS["Riwayat"] = "History"; KAMUS["Sedang berjalan"] = "In progress"; KAMUS["Belum ada anggota."] = "No members yet."; KAMUS["lencana"] = "badges"; KAMUS["Fokus"] = "Focus"; KAMUS["Terakhir"] = "Latest"; KAMUS["Dari"] = "From";
KAMUS["Bukan hukuman: ini sinyal untuk bertumbuh. Hanya pemilik, Staff pengampu, dan Executive yang melihat bagian ini."] = "Not a penalty: this is a signal to grow. Only the owner, the supervising Staff, and Executives see this section.";
KAMUS["Hanya pemilik, Staff pengampu, dan Executive yang melihat bagian ini."] = "Only the owner, the supervising Staff, and Executives see this section.";
KAMUS["Lencana mingguan tampil Sementara tiap Sabtu 13:00, lalu final setelah semua Submission minggu itu disetujui. Lencana bulanan muncul setelah pengumuman (reveal) hasil bulanan."] = "Weekly badges show as Provisional every Saturday 13:00 and become final once all that week\'s Submissions are approved. Monthly badges appear after the monthly results are revealed.";
KAMUS["Pilih anggota untuk melihat lencananya."] = "Pick a member to see their badges.";
KAMUS["Sejak"] = "Since"; KAMUS["Nilai pemicu"] = "Trigger score"; KAMUS["Nilai pulih"] = "Recovery score"; KAMUS["Selesai pada"] = "Resolved on";
var LCN = {d: null, wm: ''};
Object.assign(KAMUS, {'Lencana minggu ini': 'This week\'s badges', 'Masih bisa berubah sampai semua Submission minggu ini disetujui, paling lambat Senin 12:00.': 'May still change until all of this week\'s Submissions are approved, Monday 12:00 at the latest.'});
function lcnData() { var o = {}; if (LCN.wm) { o.wm_id = LCN.wm; } return o; }
function lcnPilih(id) { LCN.wm = id || ''; lcnMuat(); }
function bukaLencana() { SKP.jenis = 'LENCANA'; SKP.d = null; LCN.wm = ''; LCN.d = null; buka('performa'); }
function lcnRangka() {   // kerangka seukuran asli: kartu kepala, kartu kotak lencana, kartu daftar (Staff/Executive tanpa pilihan: kepala + kartu anggota)
  var ubin = '', i;
  if (!khWm() && !LCN.wm) {
    for (i = 0; i < 6; i++) { ubin += '<div class="lc-k sk-hd"><div class="lc-kt">' + skB('42px', 42, ';border-radius:50%;flex:none') + '<div style="flex:1;min-width:0">' + skB('60%', 15, ';margin:0 0 6px') + skB('36%', 11, ';margin:0') + '</div></div><div class="lc-bs">' + skB('30px', 30, ';border-radius:10px;margin:0') + skB('30px', 30, ';border-radius:10px;margin:0') + skB('30px', 30, ';border-radius:10px;margin:0') + '</div></div>'; }
    return skKartu(skB('26%', 20, ';margin:0 0 8px') + skB('44%', 12, ';margin:0')) + '<div class="lc-gk" aria-hidden="true">' + ubin + '</div><span class="sr-only" role="status">' + esc(tt('Memuat…')) + '</span>';
  }
  for (i = 0; i < 6; i++) { ubin += '<div class="lc-u">' + skB('40px', 40, ';border-radius:14px;margin:0 0 8px') + skB('64%', 15, ';margin:0 0 6px') + skB('92%', 11, ';margin:0') + '</div>'; }
  return skKartu('<div class="sk-hd" style="margin-bottom:8px">' + skB('42%', 20) + '<span class="sk-sp"></span>' + skB('130px', 44, ';border-radius:14px') + '</div>' + skB('60%', 12, ';margin:0')) +
    skKartu(skB('34%', 18, ';margin:0 0 10px') + '<div class="lc-g">' + ubin + '</div>') +
    skKartu(skB('30%', 18, ';margin:0 0 10px') + skB('100%', 44, ';border-radius:14px;margin:0 0 8px') + skB('100%', 44, ';border-radius:14px;margin:0')) + '<span class="sr-only" role="status">' + esc(tt('Memuat…')) + '</span>';
}
async function lcnMuat() {
  var w = el('skpWadah'); if (!w) { return; }
  var d0 = lcnData(), tanda = JSON.stringify(d0);
  var c = CA[caKunci('lencana_lihat', d0)];
  if (c && c.r && c.r.kode_hasil === 'OK') { LCN.d = c.r.data; lcnGambar(); }
  else if (LCN.d && (LCN.d.orang ? (LCN.d.orang.id === LCN.wm || (!LCN.wm && LCN.d.orang.diri)) : !LCN.wm)) { lcnGambar(); }
  else { w.innerHTML = lcnRangka(); }
  var r = await ambil('lencana_lihat', d0);
  if (!el('skpWadah') || SKP.jenis !== 'LENCANA' || JSON.stringify(lcnData()) !== tanda) { return; }
  if (r.kode_hasil !== 'OK') { if (!LCN.d) { el('skpWadah').innerHTML = '<div class="kartu"><p class="m">' + esc(pesanHasil(r).teks) + '</p></div>'; } return; }
  var baru = JSON.stringify(r.data), tua = LCN.d ? JSON.stringify(LCN.d) : '';
  LCN.d = r.data; if (baru !== tua || !el('skpWadah').children.length || el('skpWadah').querySelector('.sk')) { lcnGambar(); }
}
function lcnTier(t) { var i = ['Bronze', 'Silver', 'Gold'].indexOf(t); return i >= 0 ? '<span class="pn-chip lc-t' + i + '">' + esc(t) + '</span>' : ''; }
function lcnPeriode(tipe, p) { return tipe === 'BULANAN' ? skpPeriodeTeks('BULAN', p) : 'Sabtu ' + pnTglPendek(p) + ' ' + String(p).substring(0, 4); }
function lcnTgl(w) { return w ? pnTglPendek(String(w).substring(0, 10)) + ' ' + String(w).substring(0, 4) : ''; }
function lcnUbin(x) {   // Index 695: ubin lencana horizontal (logo di kiri, teks di kanan), selebar kolom
  var mati = x.jumlah === 0, ch = '';
  if (x.jumlah > 1) { ch += '<span class="pn-chip pn-k2">×' + x.jumlah + '</span>'; }
  ch += lcnTier(x.tier);
  if (x.dicabut) { ch += '<span class="pn-chip pn-k0">' + esc(tt('Dicabut')) + (x.dicabut > 1 ? ' ×' + x.dicabut : '') + '</span>'; }
  return '<div class="lc-ub' + (mati ? ' lc-x' : '') + '"><div class="lc-lg">' + lcnLogo(x.kode, x.tier, 44, mati) + '</div><div class="lc-ubt"><b>' + esc(x.nama) + '</b><div class="m">' + esc(x.makna) + '</div>' +
    (x.terakhir ? '<div class="m">' + esc(tt('Terakhir')) + ': ' + esc(lcnPeriode(x.tipe, x.terakhir)) + '</div>' : '') + (ch ? '<div class="lc-ch">' + ch + '</div>' : '') + '</div></div>';
}
function lcnKoleksiHtml(daftar, tipe, judul) {
  var isi = daftar.filter(function (x) { return x.tipe === tipe; });
  if (!isi.length) { return ''; }
  return '<span class="lc-hl">' + esc(judul) + '</span><div class="lc-gb">' + isi.map(lcnUbin).join('') + '</div>';
}
function lcnFokusHtml(d) {   // Index 695: semua fokus tampil di sini (batas aktif di server, 5); urutan dari server: yang paling perlu improvement dulu
  var o = d.orang, im = d.improvement || [], na = im.filter(function (x) { return x.status === 'AKTIF'; }).length, urut = 0,
    h = '<div class="kartu"><div class="pn-st"><h2>' + esc(tt('Fokus pengembangan')) + '</h2><span class="grow"></span>' + (na ? '<span class="pn-chip pn-k1">' + na + ' ' + esc(tt('aktif')) + '</span>' : '') + '</div><p class="m lc-cap">' +
    esc(o.diri ? tt('Bukan hukuman: ini sinyal untuk bertumbuh. Hanya pemilik, Staff pengampu, dan Executive yang melihat bagian ini.') : tt('Hanya pemilik, Staff pengampu, dan Executive yang melihat bagian ini.')) + '</p>';
  if (!im.length) { return h + '<p class="m" style="margin:10px 0 0">' + esc(tt('Belum ada fokus pengembangan.')) + '</p></div>'; }
  im.forEach(function (x) {
    var aktif = x.status === 'AKTIF', pri = aktif && na > 1 && urut === 0; if (aktif) { urut++; }
    h += '<div class="lc-f"><div class="lc-fh"><b>' + esc(x.nama) + '</b><span class="grow"></span>' + (pri ? '<span class="lc-pr">' + esc(tt('Prioritas')) + '</span>' : '') + '<span class="pn-chip ' + (aktif ? 'pn-k1' : 'pn-k2') + '">' + esc(tt(aktif ? 'Aktif' : 'Selesai')) + '</span></div>' +
      '<div class="m lc-fm">' + esc(tt('Sejak')) + ' ' + esc(lcnTgl(x.waktu_aktif)) + ' · ' + esc(tt('Nilai pemicu')) + ' ' + skpAngka(x.nilai_pemicu) +
      (aktif ? '' : ' · ' + esc(tt('Selesai pada')) + ' ' + esc(lcnTgl(x.waktu_resolved)) + (x.nilai_pulih !== '' ? ' · ' + esc(tt('Nilai pulih')) + ' ' + skpAngka(x.nilai_pulih) : '')) + '</div>';
    if (aktif && x.tips && x.tips.length) { h += '<div class="lc-tp"><span class="lc-hl">' + esc(tt('Tips')) + '</span><ul class="lc-ti">' + x.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>'; }
    h += '</div>';
  });
  return h + '</div>';
}
function lcnRiwayatHtml(d) {
  var r = (d.riwayat || []).slice(0, 25);
  if (!r.length) { return ''; }
  return '<div class="kartu"><div class="pn-st"><h2>' + esc(tt('Riwayat')) + '</h2></div>' + r.map(function (x) {
    var cabut = x.status === 'REVOKED';
    return '<div class="lc-rw' + (x.kode === 'B-23' ? ' lc-cb' : '') + '"><span class="lc-bn">' + lcnLogo(x.kode, x.tier, 30, cabut) + '</span><div class="grow"><b>' + (cabut ? '<s>' + esc(x.nama) + '</s>' : esc(x.nama)) + '</b><div class="m">' + esc(lcnPeriode(x.tipe, x.periode)) + (x.dari ? ' · ' + esc(tt('Dari')) + ' ' + esc(x.dari) : '') + '</div></div>' +
      lcnTier(x.tier) + (cabut ? '<span class="pn-chip pn-k0">' + esc(tt('Dicabut')) + '</span>' : '') + '</div>';
  }).join('') + '</div>';
}
var LCN_POP = '', LCN_PRA = {};
function lcnIkonHtml(x) {
  var tip = x.nama + (x.jumlah > 1 ? ' ×' + x.jumlah : '') + (x.tier ? ' · ' + x.tier : '');
  var i = ['Bronze', 'Silver', 'Gold'].indexOf(x.tier);
  return '<span class="lc-bi lc-lgo" data-tip="' + esc(tip) + '" aria-label="' + esc(tip) + '">' + lcnLogo(x.kode, x.tier, 28, false) + '</span>';
}
function lcnKartuAnggota(x) {
  var ik = x.ikon || [], maks = 8, bawah = '';
  if (!ik.length) { bawah = '<span class="lc-nol">' + esc(tt('Belum ada lencana.')) + '</span>'; }
  else {
    bawah = ik.slice(0, maks).map(lcnIkonHtml).join('');
    if (ik.length > maks) { var sisa = ik.slice(maks).map(function (y) { return y.nama + (y.jumlah > 1 ? ' ×' + y.jumlah : ''); }).join(', '); bawah += '<span class="lc-bi lc-sk" data-tip="' + esc(sisa) + '" aria-label="' + esc(sisa) + '">+' + (ik.length - maks) + '</span>'; }
  }
  var id = esc(x.id);
  return '<div class="lc-k" role="button" tabindex="0" onclick="lcnBuka(\'' + id + '\')" onpointerenter="lcnPra(\'' + id + '\')" onfocus="lcnPra(\'' + id + '\')" onkeydown="if((event.key===\'Enter\'||event.key===\' \')&&event.target===this){event.preventDefault();lcnBuka(\'' + id + '\')}">' +
    '<div class="lc-kt">' + fotoAvt(String(x.nama || '?').trim().charAt(0).toUpperCase(), x) + '<span class="lc-kn"><b>' + esc(x.nama) + '</b><span class="m">' + x.lencana + ' ' + esc(tt('lencana')) + '</span></span>' +
    (x.fokus ? '<span class="pn-chip pn-k1">' + esc(tt('Fokus')) + ' ×' + x.fokus + '</span>' : '') + '</div><div class="lc-bs">' + bawah + '</div></div>';
}
function lcnPra(id) {   // preload: data detail diambil saat kartu disentuh/di-hover, supaya popup terbuka seketika
  if (LCN_PRA[id] || CA[caKunci('lencana_lihat', {wm_id: id})]) { return; }
  LCN_PRA[id] = 1; ambil('lencana_lihat', {wm_id: id});
}
var LCN_PRA_TM = 0;
function lcnPraSemua(daftar) {   // preload latar: detail anggota diambil berurutan (maks 8, jeda 1,2 dtk) supaya klik kartu langsung terbuka
  clearTimeout(LCN_PRA_TM); var i = 0, ids = daftar.slice(0, 8).map(function (x) { return x.id; });
  (function lanjut() { if (SKP.jenis !== 'LENCANA' || i >= ids.length) { return; } lcnPra(ids[i++]); LCN_PRA_TM = setTimeout(lanjut, 1200); })();
}
function lcnPopRangka(nama) {
  var u = '', i; for (i = 0; i < 4; i++) { u += '<div class="lc-ub">' + skB('40px', 45, ';border-radius:12px;flex:none;margin:0') + '<div class="lc-ubt" style="flex:1">' + skB('64%', 15, ';margin:0') + skB('92%', 11, ';margin:0') + '</div></div>'; }
  return '<div class="lc-pp"><div class="pn-st"><div class="lc-hn"><h2>' + esc(nama || '') + '</h2><span class="m">&nbsp;</span></div><span class="grow"></span><button type="button" class="s" onclick="tutupDlg()">' + esc(tt('Tutup')) + '</button></div>' +
    '<div class="lc-bd"><div class="kartu sk" aria-hidden="true">' + skB('34%', 18, ';margin:0 0 10px') + '<div class="lc-gb">' + u + '</div></div><span class="sr-only" role="status">' + esc(tt('Memuat…')) + '</span></div></div>';
}
function lcnPopHtml(d) {
  var o = d.orang; if (!o) { return ''; }
  var h = '<div class="lc-pp"><div class="pn-st">' + fotoAvt(String(o.nama || '?').trim().charAt(0).toUpperCase(), o) + '<div class="lc-hn"><h2>' + esc(o.nama) + '</h2><span class="m">' + esc(o.tipe === 'STUDENT' ? 'Student' : 'Employee') + '</span></div><span class="grow"></span><button type="button" class="s" onclick="tutupDlg()">' + esc(tt('Tutup')) + '</button></div>';
  h += '<div class="lc-bd">' + lcnIsiHtml(d) + '</div></div>';
  return h;
}
async function lcnBuka(id) {
  LCN_POP = id; var d0 = {wm_id: id}, c = CA[caKunci('lencana_lihat', d0)], nm = '';
  ((LCN.d && LCN.d.daftar) || []).forEach(function (x) { if (x.id === id) { nm = x.nama; } });
  var tua = (c && c.r && c.r.kode_hasil === 'OK') ? JSON.stringify(c.r.data) : '';
  dlg(tua ? lcnPopHtml(c.r.data) : lcnPopRangka(nm)); try { fotoMuat(); } catch (e) {}
  var r = await ambil('lencana_lihat', d0);
  var dd = el('dlg'); if (LCN_POP !== id || !dd || !dd.querySelector('.lc-pp')) { return; }
  if (r.kode_hasil !== 'OK') { dlg('<div class="lc-pp"><div class="pn-st"><h2>' + esc(nm) + '</h2><span class="grow"></span><button type="button" class="s" onclick="tutupDlg()">' + esc(tt('Tutup')) + '</button></div><div class="lc-bd"><p class="m">' + esc(pesanHasil(r).teks) + '</p></div></div>'); return; }
  if (JSON.stringify(r.data) !== tua) { dlg(lcnPopHtml(r.data)); try { fotoMuat(); } catch (e) {} }
}
function lcnIsiHtml(d) {
  var k = d.koleksi || [], o = d.orang, h = '';
  var bln = lcnKoleksiHtml(k, 'BULANAN', tt('Bulanan (resmi)')), mgg = lcnKoleksiHtml(k, 'MINGGUAN', tt('Mingguan'));
  h += '<div class="kartu"><div class="pn-st"><h2>' + esc(tt('Lencana')) + '</h2></div>' + ((bln || mgg) ? bln + mgg : '<p class="m" style="margin:10px 0 0">' + esc(tt('Belum ada lencana.')) + '</p>') +
    '<p class="m lc-cap" style="margin:12px 0 0">' + esc(tt('Lencana mingguan tampil Sementara tiap Sabtu 13:00, lalu final setelah semua Submission minggu itu disetujui. Lencana bulanan muncul setelah pengumuman (reveal) hasil bulanan.')) + '</p></div>';
  if (o.lengkap) { h += lcnFokusHtml(d); }
  h += lcnRiwayatHtml(d);
  return h;
}
/* Web 1198: lencana minggu ini yang masih Sementara (tampil Sabtu 13:00 untuk rapat; final menyusul). */
function lcnSementaraHtml(d, hanya) {
  var sm = d.sementara; if (!sm) { return ''; }
  var l = (sm.daftar || []).filter(function (x) { return !hanya || x.id === hanya; }); if (!l.length) { return ''; }
  var g = {}, urut = [];
  l.forEach(function (x) { if (!g[x.id]) { g[x.id] = {nama: x.nama, b: []}; urut.push(x.id); } g[x.id].b.push(x); });
  return '<div class="kartu"><div class="pn-st"><h2>' + esc(tt('Lencana minggu ini')) + '</h2><span class="grow"></span><span class="pn-chip pn-k1 lb-kuning">' + esc(tt('Sementara')) + '</span></div>' +
    '<p class="m lc-cap">' + esc(tt('Masih bisa berubah sampai semua Submission minggu ini disetujui, paling lambat Senin 12:00.')) + '</p>' +
    urut.map(function (id) { return g[id].b.map(function (x) { return '<div class="lc-rw"><span class="lc-bn">' + lcnLogo(x.kode, x.tier, 30, false) + '</span><div class="grow"><b>' + esc(x.badge) + '</b><div class="m">' + esc(g[id].nama) + '</div></div>' + lcnTier(x.tier) + '</div>'; }).join(''); }).join('') + '</div>';
}
function lcnGambar() {
  var w = el('skpWadah'), d = LCN.d; if (!w || !d) { return; }
  var o = d.orang;
  if (!o) {   // Staff, Executive: pilih anggota dulu
    var l = (d.daftar || []).map(lcnKartuAnggota).join('');
    w.innerHTML = '<div class="kartu"><div class="pn-st"><h2>' + esc(tt('Lencana tim')) + '</h2></div><p class="m" style="margin:6px 0 0">' + esc(tt('Pilih anggota untuk melihat lencananya.')) + '</p></div>' + lcnSementaraHtml(d, '') +
      (l ? '<div class="lc-gk">' + l + '</div>' : '<div class="kartu"><p class="m">' + esc(tt('Belum ada anggota.')) + '</p></div>');
    try { fotoMuat(); } catch (e) {}
    lcnPraSemua(d.daftar || []);
    return;
  }
  var kepala2 = '<div class="pn-st"><h2>' + esc(o.diri ? tt('Lencana') : o.nama) + '</h2><span class="grow"></span>';
  if (d.peran === 'WM') {
    if ((d.daftar || []).length) { kepala2 += ddHtml(tt('Lihat'), [['', tt('Saya')]].concat(d.daftar.map(function (x) { return [x.id, x.nama]; })), o.diri ? '' : o.id, 'lcnPilih'); }
  } else { kepala2 += '<button type="button" class="s" onclick="lcnPilih(\'\')">' + esc('← ' + tt('Daftar')) + '</button>'; }
  kepala2 += '</div>' + (o.diri ? '' : '<p class="m" style="margin:6px 0 0">' + esc(o.tipe === 'STUDENT' ? 'Student' : 'Employee') + '</p>');
  var h = '<div class="kartu">' + kepala2 + '</div>' + lcnSementaraHtml(d, o.diri && d.peran === 'WM' ? '' : o.id) + lcnIsiHtml(d);

  w.innerHTML = h;
}

function skpPilih(p) { SKP.periode = p; SKP.d = null; tampilPerforma(); }
function skpTabBar() {
  var tabs = khWm() ? [['PERF', tt('Performance')], ['RANK', tt('Peringkat')]] : (khStaff() ? [['MINGGU', tt('Performance')], ['RANK', tt('Peringkat')]] : [['MINGGU', tt('Mingguan')], ['BULAN', tt('Bulanan')], ['RANK', tt('Peringkat')]]);   // Web 1240: Staff satu tab Performance
  tabs.push(['LENCANA', tt('Lencana')]);
  if (fnlBoleh()) { tabs.push(['FINAL', tt('Final & Reveal')]); }
  if (khStaff() || khWm()) { tabs.push(['SERTIFIKAT', tt(khStaff() ? 'Sertifikat' : 'Sertifikat & Raport')]); }   // Staff: terbitkan; WM: lihat dan unduh dokumen sendiri (sertifikat_saya)   // CH-196 (Modul 24): hanya Staff; hak penerbitan dijaga server
  return tbHtml('perf', tabs, khStaff() && SKP.jenis === 'BULAN' ? 'MINGGU' : SKP.jenis, 'skpTab');
}
function tampilPerforma() {
  if (khWm() && (SKP.jenis === 'MINGGU' || SKP.jenis === 'BULAN')) { SKP.jenis = 'PERF'; }   // CH-199: Working Member: Mingguan dan Bulanan digabung jadi tab Performance
  el('isi').innerHTML = kepala(mnLabel('performa')) + skpTabBar() + '<div id="skpWadah" class="skp-w"></div>';
  skpMuat();
}
function skpRangka() {   // kerangka seukuran asli: kartu pilih periode + kartu skor, lalu tiga kartu komponen (WM) atau daftar anggota (Staff)
  var atas = skKartu('<div class="sk-hd" style="margin-bottom:8px">' + skB('34%', 20) + '<span class="sk-sp"></span>' + skB('150px', 30, ';border-radius:15px') + '</div>' + skB('96px', 44, ';margin:6px 0') + skB('58%', 12, ';margin:0'));
  var kom = '', i;
  if (!khStaff()) {
    for (i = 0; i < 3; i++) { kom += skKartu('<div class="sk-hd" style="margin-bottom:8px">' + skB('42%', 18) + '<span class="sk-sp"></span>' + skB('44px', 24, ';border-radius:12px') + '</div>' + skB('60px', 30, ';margin:6px 0') + skB('100%', 8) + skB('100%', 8) + skB('76%', 12, ';margin:0')); }
    return atas + '<div class="skp-g">' + kom + '</div>';
  }
  for (i = 0; i < 4; i++) { kom += skKartu('<div class="sk-hd">' + skB('40%', 18) + '<span class="sk-sp"></span>' + skB('86px', 24, ';border-radius:12px') + skB('52px', 30) + '</div>'); }
  return atas + kom;
}
async function skpMuat() {
  if (SKP.jenis === 'PERF') { return pfMuat(); }
  if (SKP.jenis === 'RANK') { return pkMuat(); }
  if (SKP.jenis === 'LENCANA') { return lcnMuat(); }
  if (SKP.jenis === 'FINAL') { return fnlMuat(); }
  if (SKP.jenis === 'SERTIFIKAT') { return sertMuat(); }
  if (khStaff() && PS.wm) { return psMuat(); }
  // aturan preload: dari cache seketika, kerangka hanya bila belum ada cache, sinkron senyap di latar (CA_MENU)
  var w = el('skpWadah'); if (!w) { return; }
  var d0 = skpData(), tanda = JSON.stringify(d0);
  if (SKP.periode) { caAliasJika('skor_lihat', d0, {jenis: SKP.jenis}, function (d) { return d.periode === SKP.periode; }); }
  var c = CA[caKunci('skor_lihat', d0)];
  if (c && c.r && c.r.kode_hasil === 'OK') { SKP.d = c.r.data; skpGambar(); }
  else if (SKP.d && SKP.d.jenis === SKP.jenis && (!SKP.periode || SKP.d.periode === SKP.periode)) { skpGambar(); }
  else { w.innerHTML = skpRangka(); }
  var r = await ambil('skor_lihat', d0);
  if (!el('skpWadah') || JSON.stringify(skpData()) !== tanda) { return; }
  if (r.kode_hasil !== 'OK') { if (!SKP.d) { el('skpWadah').innerHTML = '<div class="kartu"><p class="m">' + esc(pesanHasil(r).teks) + '</p></div>'; } return; }
  var baru = JSON.stringify(r.data), tua = SKP.d ? JSON.stringify(SKP.d) : '';
  if (!SKP.periode && r.data.periode) { caAlias('skor_lihat', d0, {jenis: SKP.jenis, periode: r.data.periode}); }
  SKP.d = r.data; if (baru !== tua || !el('skpWadah').children.length || el('skpWadah').querySelector('.sk')) { skpGambar(); }
}
function skpChips(r) {
  var h = '';
  if (r.status === 'SEDANG_DIKOREKSI') { h += '<span class="pn-chip pn-k1" title="' + esc(tt('Staff pengampu sedang mengoreksi. Yang tampil adalah nilai FINAL terakhir.')) + '">' + esc(tt('Sedang dikoreksi')) + '</span>'; }
  else if (r.status === 'FINAL' && r.jenis === 'BULAN') { h += '<span class="pn-chip pn-k2">FINAL</span>'; }
  if (r.tersembunyi) { h += '<span class="pn-chip pn-k0">' + esc(tt('Dibuka setelah pengumuman')) + '</span>'; }
  if (r.penanda.indexOf('SEMENTARA') >= 0) { h += '<span class="pn-chip pn-k1 lb-kuning" title="' + esc(tt('Angka masih bisa berubah sampai periode selesai dan semua laporan disetujui.')) + '">' + esc(tt('Sementara')) + '</span>'; }
  if (r.penanda.indexOf('BELUM_CUKUP_DATA') >= 0) { h += '<span class="pn-chip pn-k0">' + esc(tt('Belum cukup data')) + '</span>'; }
  return h;
}
function skpBaris(label, nilai, bobot, ket, kecil) {
  var lb = esc(label) + (bobot !== null && bobot !== undefined ? ' <span class="m">' + bobot + '%</span>' : '');
  return '<div class="skp-r' + (kecil ? ' skp-s' : '') + '"><span>' + lb + '</span><span class="grow"></span><b>' + (nilai === null || nilai === undefined ? '<span class="m">–</span>' : skpAngka(nilai)) + '</b></div>' +
    '<div class="pn-bar skp-b"><i style="width:' + (nilai === null || nilai === undefined ? 0 : Math.max(0, Math.min(100, Number(nilai)))) + '%"></i></div>' + (ket ? '<div class="m skp-k">' + esc(ket) + '</div>' : '');
}
function skpIndikator(daftar, ind, bobotKet) {
  if (!ind) { return ''; }
  return '<div class="skp-in">' + daftar.map(function (x) { return skpBaris(x[1], ind[x[0]], null, '', true); }).join('') + '</div>';
}
function skpRincian(r, d) {   // tiga bagian: Attendance, Submission, Assessment -> [{judul, bobot, skor, isi}]
  var k = r.komponen || {}, a = k.attendance || {}, s = k.submission || {}, n = s.n || {}, as = k.assessment || {}, pe = as.peer || {}, sf = as.staff || {}, bo = d.bobot || {}, bs = bo.submission || [], ba = bo.assessment || [], bk = bo.akhir || [];
  var att = '<div class="pn-bar skp-b"><i style="width:' + (a.skor === null || a.skor === undefined ? 0 : Math.max(0, Math.min(100, Number(a.skor)))) + '%"></i></div><div class="m skp-k">' + esc((a.hari_bernilai || 0) + ' ' + tt('hari kerja bernilai')) + '</div>';
  var sub = skpBaris('RKH', s.rkh, bs[0], n.rkh ? n.rkh + ' ' + tt('hari') : tt('Tidak ada data')) + skpBaris('Activity Report', s.ar, bs[1], n.ar ? n.ar + ' ' + tt('butir') : tt('Tidak ada data')) +
    skpBaris('Daily Report', s.dr, bs[2], n.dr ? n.dr + ' ' + tt('hari') : tt('Tidak ada data')) + skpBaris(tt('Pencatatan Admin'), s.admin, bs[3], n.admin ? n.admin + ' ' + tt('hari') : tt('Tidak ada data'));
  var peerKet = pe.n ? pe.n + ' ' + tt('penilai') : tt('Belum ada asesmen');
  var ass = skpBaris('Peer', pe.skor, ba[0], peerKet);
  if (pe.ind) { ass += skpIndikator(SKP_P, pe.ind); }
  else if (pe.n && pe.cukup_penilai === false) { ass += '<div class="m skp-k">' + esc(tt('Rincian per indikator tampil bila penilai minimal') + ' ' + (d.min_penilai || 3) + '.') + '</div>'; }
  var stfKet = sf.skor === null || sf.skor === undefined ? tt('Belum ada asesmen') : '';
  if (sf.pj !== undefined && sf.pj !== null) { stfKet = 'PJ ' + skpAngka(sf.pj) + (sf.pendamping !== null && sf.pendamping !== undefined ? ' · ' + tt('rata-rata pendamping') + ' ' + skpAngka(sf.pendamping) + ' (' + sf.jumlah_pendamping + ')' : ''); }
  ass += skpBaris('Staff', sf.skor, ba[1], stfKet);
  if (sf.ind) { ass += skpIndikator(SKP_S, sf.ind); }
  return [{judul: 'Attendance', bobot: bk[0], skor: a.skor, isi: att}, {judul: 'Submission', bobot: bk[1], skor: s.skor, isi: sub}, {judul: 'Assessment', bobot: bk[2], skor: as.skor, isi: ass}];
}
function skpCatatan(r) {
  if (r.penanda.indexOf('BELUM_CUKUP_DATA') >= 0) { return '<p class="m skp-k">' + esc(tt('Skor akhir belum tampil. Syaratnya: ada data dari minimal dua komponen, dan sudah lewat separuh dari hari kerja pada periode ini.')) + '</p>'; }
  if (r.tersembunyi) { return '<p class="m skp-k">' + esc(tt('Skor akhir bulanan dibuka setelah pengumuman. Rincian komponen tetap bisa dilihat.')) + '</p>'; }
  return '';
}
function skpKartuKomp(c) {
  return '<div class="kartu skp-c"><div class="pn-st"><h2>' + esc(c.judul) + '</h2><span class="grow"></span><span class="pn-chip pn-k0">' + esc(c.bobot) + '%</span></div><div class="skp-sk">' + skpAngka(c.skor) + '</div>' + c.isi + '</div>';
}
function skpPemilih(d) {
  var p = d.pilihan || {}, daftar = d.jenis === 'BULAN' ? (p.bulan || []) : (p.minggu || []);
  return ddHtml(tt('Periode'), daftar.map(function (x, i) { return [x, skpPeriodeTeks(d.jenis, x) + (i === 0 ? ' · ' + tt(d.jenis === 'BULAN' ? 'bulan ini' : 'minggu ini') : '')]; }), d.periode, 'skpPilih');
}
function skpGambar() {
  var w = el('skpWadah'), d = SKP.d; if (!w || !d) { return; }
  var h = '', daftar = d.daftar || [];
  var kepalaKartu = '<div class="kartu"><div class="pn-st"><h2>' + esc(d.peran === 'WM' ? tt('Skor akhir') : tt('Skor tim')) + '</h2><span class="grow"></span>' + skpPemilih(d) + '</div>';
  var bar = ''; if (khStaff()) { daftar.forEach(function (x) { PS.nama[x.wm_id] = x.nama; }); bar = psBar(); }
  if (!daftar.length) { w.innerHTML = bar + kepalaKartu + '<p class="m" style="margin:10px 0 0">' + esc(tt('Belum ada hasil untuk periode ini.')) + '</p></div>'; return; }
  if (d.peran === 'WM') {
    var r = daftar[0];
    h = kepalaKartu + '<div class="skp-bx"><span class="skp-big">' + (r.skor_akhir === null ? '–' : skpAngka(r.skor_akhir)) + '</span><span class="skp-ch">' + skpChips(r) + '</span></div>' + skpCatatan(r) +
      '<p class="m skp-k">' + esc(tt('Komponen tanpa data tidak dihitung sebagai 0; bobotnya dibagi ulang ke komponen lain.')) + '</p></div>' +
      '<div class="skp-g">' + skpRincian(r, d).map(skpKartuKomp).join('') + '</div>';
  } else {
    var ada = daftar.filter(function (x) { return x.skor_akhir !== null; }), rata = ada.length ? ada.reduce(function (s, x) { return s + x.skor_akhir; }, 0) / ada.length : null;
    h = kepalaKartu + '<div class="skp-bx"><span class="skp-big">' + skpAngka(rata) + '</span><span class="skp-ch"><span class="pn-chip pn-k0">' + esc(tt('rata-rata')) + ' · ' + ada.length + '/' + daftar.length + ' ' + esc(tt('anggota')) + '</span></span></div></div>' +
      daftar.map(function (r) {
        return '<details class="kartu skp-d"><summary><span class="skp-nm">' + esc(r.nama) + '</span><span class="grow"></span><span class="skp-ch">' + skpChips(r) + '</span><b class="skp-sc">' + (r.skor_akhir === null ? '–' : skpAngka(r.skor_akhir)) + '</b></summary><div class="rb-bw"><div class="rb-wi">' +
          skpCatatan(r) + '<div class="skp-g">' + skpRincian(r, d).map(skpKartuKomp).join('') + '</div></div></div></details>';
      }).join('');
  }
  w.innerHTML = bar + h;
}
/* Web 1240: Performance Staff. "Semua anggota" = ringkasan tim (rata-rata + daftar, mingguan/bulanan); pilih satu anggota = tabel yang sama dengan Working Member (skor_tabel_lihat {wm_id}, server A_117 1.10). */
var PS = {wm: '', d: null, nama: {}};
function psBar() {
  var ids = Object.keys(PS.nama).sort(function (a, b) { return PS.nama[a].toLowerCase() < PS.nama[b].toLowerCase() ? -1 : 1; });
  var kel = function (lb, isi) { return '<span class="pt-kel"><span class="pt-lb">' + esc(tt(lb)) + ':</span>' + isi + '</span>'; };
  return '<div class="kartu ps-bar">' + kel('Anggota', ddHtml(tt('Anggota'), [['', tt('Semua anggota')]].concat(ids.map(function (i) { return [i, PS.nama[i]]; })), PS.wm, 'psPilih')) +
    (PS.wm ? '' : kel('Jenis', ddHtml(tt('Jenis'), [['MINGGU', tt('Mingguan')], ['BULAN', tt('Bulanan')]], SKP.jenis, 'psJenis'))) + '</div>';
}
function psPilih(id) { PS.wm = id; PS.d = null; tampilPerforma(); }
function psJenis(j) { skpTab(j); }
async function psMuat() {
  var w = el('skpWadah'); if (!w) { return; }
  var id = PS.wm, p = {wm_id: id}, c = CA[caKunci('skor_tabel_lihat', p)];
  if (c && c.r && c.r.kode_hasil === 'OK') { PS.d = c.r.data; psGambar(); }
  else { w.innerHTML = psBar() + pfRangka(); }
  var r = await ambil('skor_tabel_lihat', p);
  if (!el('skpWadah') || PS.wm !== id || (SKP.jenis !== 'MINGGU' && SKP.jenis !== 'BULAN')) { return; }
  if (r.kode_hasil !== 'OK') { if (!PS.d) { el('skpWadah').innerHTML = psBar() + '<div class="kartu"><p class="m">' + esc(pesanHasil(r).teks) + '</p></div>'; } return; }
  var tua = JSON.stringify(PS.d); PS.d = r.data;
  if (JSON.stringify(PS.d) !== tua || !el('skpWadah').querySelector('.pf-t')) { psGambar(); }
}
function psGambar() { var w = el('skpWadah'); if (w && PS.d) { w.innerHTML = psBar() + pfHtml(PS.d); } }
/* CH-199: tabel Performance Working Member (satu tabel: baris minggu dibungkus per bulan + baris bulan). Data: skor_tabel_lihat (satu panggilan, 6 bulan). Ikon Raport dan Sertifikat dari raport_bulanan_saya dan sertifikat_saya (sudah dipra-muat). */
var PF = {d: null, ujung: 0};   // ujung = indeks bulan paling baru pada jendela 4 bulan (0 = bulan ini); d.bulan terurut baru ke lama
var PF_JENDELA = 4;
var PF_IKON_RAPORT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 13h6M10 17h6"/></svg>';
var PF_IKON_SERT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="9" r="6"/><path d="M8.5 14.2 7 21l5-2.5 5 2.5-1.5-6.8"/></svg>';
function pfRangka() {   // kerangka seukuran asli: kartu berisi judul, dua baris header, lalu baris tabel (4 bulan x (4 minggu + 1 bulan))
  var b = '', i;
  for (i = 0; i < 20; i++) { b += skB('100%', i % 5 === 4 ? 36 : 40, ';margin:0 0 ' + (i % 5 === 4 ? 14 : 4) + 'px;border-radius:10px'); }
  return skKartu('<div class="sk-hd" style="margin-bottom:12px">' + skB('30%', 24) + '<span class="sk-sp"></span>' + skB('170px', 34, ';border-radius:17px') + '</div>' + skB('100%', 64, ';border-radius:12px;margin:0 0 8px') + b) + '<span class="sr-only" role="status">' + esc(tt('Memuat…')) + '</span>';
}
/* Web 1329: sama dengan skmRentang_ server (A_117 1.13): batas minggu mengikuti Hari Rapat (Sabtu terakhir bulan), mulai rapat 26 Des 2026; minggu sebelumnya tetap Senin-Sabtu. Hari Rapat khusus (P-99) belum dibaca di sini. */
function pfRentang(p) {
  var awal = pnTambah(p, -5), akhir = p, senin = awal, th = Number(p.substring(0, 4)), bl = Number(p.substring(5, 7));
  [bl - 1, bl].forEach(function (b) {
    var r = new Date(Date.UTC(th, b, 0)).toISOString().substring(0, 10);
    while (new Date(r + 'T00:00:00Z').getUTCDay() !== 6) { r = pnTambah(r, -1); }
    if (r < '2026-12-26') { return; }
    if (r > senin && r <= p) { akhir = pnTambah(r, -1); }
    else if (r >= pnTambah(p, -12) && r < senin) { awal = r; }
  });
  return [awal, akhir];
}
function pfMinggu(p) { var r = pfRentang(p); return pnTglPendek(r[0]) + ' – ' + pnTglPendek(r[1]); }
function pfSel(v, kls) { return '<td' + (kls ? ' class="' + kls + '"' : '') + '>' + (v === null || v === undefined || v === '' ? '–' : skpAngka(v)) + '</td>'; }
function pfIkon(kls, judul, onclick, ikon) { return '<button type="button" class="pf-ik ' + kls + '" title="' + esc(judul) + '" aria-label="' + esc(judul) + '" onclick="' + onclick + '">' + ikon + '</button>'; }
function pfAksi(ym) {   // Raport: bulan yang sudah dibuka (raport_bulanan_saya). Sertifikat: bila bulan itu masuk 3 besar dan dokumennya terbit (sertifikat_saya)
  var h = '', r = SRS.r && SRS.r.bulan || [], dk = SRS.d && SRS.d.dokumen || [], k = -1, j = -1, i;
  for (i = 0; i < dk.length; i++) { if (dk[i].jenis === 'BULANAN' && dk[i].status === 'TERBIT' && String(dk[i].masa_peran) === ym) { j = i; break; } }
  for (i = 0; i < r.length; i++) { if (r[i].periode === ym) { k = i; break; } }
  if (j >= 0) { h += pfIkon('utama', tt('Sertifikat bulanan') + (k >= 0 && r[k].peringkat ? ' #' + r[k].peringkat : ''), 'sertSayaUnduh(' + j + ')', PF_IKON_SERT); }
  if (k >= 0) { h += pfIkon('', tt('Raport bulanan') + ' ' + skpPeriodeTeks('BULAN', ym), 'sertRaportUnduh(' + k + ')', PF_IKON_RAPORT); }
  return '<td class="tengah sub-kol">' + (h || '–') + '</td>';
}
function pfNilaiBaris(b, kls, skor) {   // sel nilai berurutan: Attendance, RKH, Activity, Daily, Admin, Peer, Staff, Skor
  var x = b || {};
  return pfSel(x.att, 'sub-kol') + pfSel(x.rkh, 'sub-kol') + pfSel(x.ar) + pfSel(x.dr) + pfSel(x.adm) + pfSel(x.peer, 'sub-kol') + pfSel(x.staf) + '<td class="sub-kol skor">' + skor + '</td>';
}
function pfSkorBulan(b) {
  if (!b) { return '–'; }
  if (b.tersembunyi) { return '<span class="pn-chip pn-k0">' + esc(tt('Dibuka setelah pengumuman')) + '</span>'; }
  if (b.skor === null || b.skor === undefined) { return (b.penanda || []).indexOf('SEMENTARA') >= 0 ? '<span class="lb-kuning">' + esc(tt('Sementara')) + '</span>' : '–'; }
  return skpAngka(b.skor) + ((b.penanda || []).indexOf('SEMENTARA') >= 0 ? ' <span class="pf-sm lb-kuning">' + esc(tt('sementara')) + '</span>' : '');
}
function pfGambar() {
  var w = el('skpWadah'); if (!w || !PF.d) { return; }
  w.innerHTML = pfHtml(PF.d);
}
function pfHtml(d) {   // dipakai tab Performance (akun aktif) dan Arsip Kerja (akun Inactive): satu tabel, tampilan sama
  var jendela = d.bulan.slice().reverse(), bo = d.bobot || {}, ba = bo.akhir || [], bs = bo.submission || [], bas = bo.assessment || [];
  var dok = d.peran !== 'STAFF', nk = dok ? 10 : 9;
  var h = '<div class="kartu pf pf-solid"><table class="pf-t pf-c"><thead><tr class="pf-jd"><th colspan="' + nk + '"><div class="pf-jb"><h2>' + esc(tt('Performance')) + '</h2><span class="grow"></span></div></th></tr>' +
    '<tr class="pf-g"><th class="kiri" rowspan="2">' + esc(tt('Periode')) + '</th><th rowspan="2" class="sub-kol">Attendance<br><span class="w">' + (ba[0] === undefined ? '' : ba[0] + '%') + '</span></th><th colspan="4" class="sub-kol">Submission <span class="w">' + (ba[1] === undefined ? '' : ba[1] + '%') + '</span></th><th colspan="2" class="sub-kol">Assessment <span class="w">' + (ba[2] === undefined ? '' : ba[2] + '%') + '</span></th><th rowspan="2" class="sub-kol">' + esc(tt('Skor')) + '</th>' + (dok ? '<th rowspan="2" class="tengah sub-kol">' + esc(tt('Dokumen')) + '</th>' : '') + '</tr>' +
    '<tr class="pf-k"><th class="sub-kol">RKH <span class="w">' + (bs[0] === undefined ? '' : bs[0] + '%') + '</span></th><th>Activity Report <span class="w">' + (bs[1] === undefined ? '' : bs[1] + '%') + '</span></th><th>Daily Report <span class="w">' + (bs[2] === undefined ? '' : bs[2] + '%') + '</span></th><th>' + esc(tt('Pencatatan Admin')) + ' <span class="w">' + (bs[3] === undefined ? '' : bs[3] + '%') + '</span></th><th class="sub-kol">Peer <span class="w">' + (bas[0] === undefined ? '' : bas[0] + '%') + '</span></th><th>Staff <span class="w">' + (bas[1] === undefined ? '' : bas[1] + '%') + '</span></th></tr></thead><tbody>';
  jendela.forEach(function (bl, i) {
    if (i) { h += '<tr class="pf-jeda"><td colspan="' + nk + '"></td></tr>'; }
    bl.minggu.forEach(function (m) {
      var ini = m.periode === d.minggu_ini;
      h += '<tr class="pf-mg' + (ini ? ' ini' : '') + '"><td class="kiri">' + esc(pfMinggu(m.periode)) + (ini ? ' <span class="pf-st">' + esc(tt('minggu ini')) + '</span>' : '') + '</td>' + pfNilaiBaris(m.baris, '', m.baris && m.baris.skor !== null && m.baris.skor !== undefined ? skpAngka(m.baris.skor) : '–') + (dok ? '<td class="tengah sub-kol">–</td>' : '') + '</tr>';
    });
    h += '<tr class="pf-bl"><td class="kiri">' + esc(skpPeriodeTeks('BULAN', bl.periode)) + (bl.periode === d.bulan_ini ? ' · ' + esc(tt('bulan ini')) : '') + '</td>' + pfNilaiBaris(bl.baris, '', pfSkorBulan(bl.baris)) + (dok ? pfAksi(bl.periode) : '') + '</tr>';
  });
  return h + '</tbody></table><p class="m pf-cat">' + esc(tt('Setiap baris adalah satu minggu, dibungkus per bulan. Tanda – berarti belum ada data. Komponen tanpa data tidak dihitung sebagai 0.')) + '</p></div>';
}
async function pfMuat() {   // aturan preload (4b): cache seketika, kerangka hanya bila belum ada cache, sinkron senyap di latar; ikon Raport/Sertifikat dari data yang sudah dipra-muat
  var w = el('skpWadah'); if (!w) { return; }
  var c = CA[caKunci('skor_tabel_lihat', {})];
  [['raport_bulanan_saya', 'r'], ['sertifikat_saya', 'd']].forEach(function (x) { var cc = CA[caKunci(x[0], {})]; if (cc && cc.r && cc.r.kode_hasil === 'OK') { SRS[x[1]] = cc.r.data; } });
  if (c && c.r && c.r.kode_hasil === 'OK') { PF.d = c.r.data; pfGambar(); }
  else if (PF.d) { pfGambar(); }
  else { w.innerHTML = pfRangka(); }
  var hs = await Promise.all([ambil('skor_tabel_lihat', {}), ambil('raport_bulanan_saya', {}), ambil('sertifikat_saya', {})]);
  if (!el('skpWadah') || SKP.jenis !== 'PERF') { return; }
  var r = hs[0];
  if (r.kode_hasil !== 'OK') { if (!PF.d) { el('skpWadah').innerHTML = '<div class="kartu"><p class="m">' + esc(pesanHasil(r).teks) + '</p></div>'; } return; }
  var tua = JSON.stringify([PF.d, SRS.r, SRS.d]);
  PF.d = r.data; if (hs[1].kode_hasil === 'OK') { SRS.r = hs[1].data; } if (hs[2].kode_hasil === 'OK') { SRS.d = hs[2].data; }
  if (JSON.stringify([PF.d, SRS.r, SRS.d]) !== tua || !el('skpWadah').children.length || el('skpWadah').querySelector('.sk')) { pfGambar(); }
}
Object.assign(KAMUS, {'Bulan sebelumnya': 'Previous month', 'Bulan berikutnya': 'Next month', 'Dokumen': 'Documents', 'Skor': 'Score', 'minggu ini': 'this week', 'bulan ini': 'this month', 'sementara': 'provisional', 'Sertifikat bulanan': 'Monthly certificate', 'Raport bulanan': 'Monthly report', 'Setiap baris adalah satu minggu, dibungkus per bulan. Tanda – berarti belum ada data. Komponen tanpa data tidak dihitung sebagai 0.': 'Each row is one week, grouped by month. A dash means no data yet. Components without data are not counted as 0.'});
function snRangkaLaporan(n) {   // kerangka seukuran asli: kartu judul + pemilih minggu, lalu kartu-kartu anggota/Staff (nama, chip, baris)
  var h = skKartu('<div class="sk-hd" style="margin-bottom:8px">' + skB('44%', 20) + '<span class="sk-sp"></span>' + skB('120px', 30, ';border-radius:15px') + '</div>' + skB('86%', 12) + skB('62%', 12, ';margin:0'));
  for (var i = 0; i < n; i++) { h += skKartu('<div class="sk-hd" style="margin-bottom:8px">' + skB('38%', 18) + '<span class="sk-sp"></span>' + skB('78px', 24, ';border-radius:12px') + '</div>' + skB('100%', 54, ';border-radius:14px;margin-bottom:8px') + skB('100%', 54, ';border-radius:14px;margin:0')); }
  return h + '<span class="sr-only" role="status">' + esc(tt('Memuat…')) + '</span>';
}
function snPilihSiklus(pil, aktif) {
  if (!pil || pil.length < 2) { return ''; }
  return ddHtml(tt('Minggu asesmen'), pil.map(function (x) { return [x.id, tt('Sabtu') + ' ' + pnTglPendek(x.sabtu)]; }), aktif, 'snSiklus');
}
function snSiklus(id) { SN.siklus = id; if (SN.tab === 'peer') { SN.p = null; snPeerMuat(); } else { SN.k = null; snPatuhMuat(); } }
function snOk(r) { return r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT'; }

/* Tinjau Peer */
async function snPeerMuat() {
  var w = el('snWadah'); if (!w) { return; }
  var data = SN.siklus ? {siklus_id: SN.siklus} : {};
  if (SN.siklus) { caAliasJika('nilai_peer_tinjau', data, {}, function (d) { return d.siklus && d.siklus.id === SN.siklus; }); }
  var c = CA[caKunci('nilai_peer_tinjau', data)];
  if (c && c.r && c.r.kode_hasil === 'OK') { SN.p = c.r.data; snPeerGambar(); }
  else if (SN.p) { snPeerGambar(); }
  else { w.innerHTML = snRangkaLaporan(2); }
  var r = await ambil('nilai_peer_tinjau', data);
  if (!el('snWadah') || SN.tab !== 'peer') { return; }
  if (r.kode_hasil !== 'OK') { if (!SN.p) { el('snWadah').innerHTML = '<div class="kartu"><p class="m">' + esc(pesanHasil(r).teks) + '</p></div>'; } return; }
  var baru = JSON.stringify(r.data), tua = SN.p ? JSON.stringify(SN.p) : '';
  if (!SN.siklus && r.data.siklus) { caAlias('nilai_peer_tinjau', {}, {siklus_id: r.data.siklus.id}); }
  SN.p = r.data; if (baru !== tua) { snPeerGambar(); }
}
var SN_ORANG = {};   // WEB 1225: jenis kelamin dan ada/tidaknya foto diambil dari data tim yang sudah termuat (warna inisial)
function snOrangPindai(x, dalam) {
  if (!x || typeof x !== 'object' || dalam > 12) { return; }
  if (Array.isArray(x)) { x.forEach(function (v) { snOrangPindai(v, dalam + 1); }); return; }
  var id = x.id || x.person_id || x.wm_id;
  if (id && typeof x.jk === 'string' && x.jk) { var o = SN_ORANG[id] || (SN_ORANG[id] = {}); o.jk = x.jk; if (typeof x.ada_foto === 'boolean') { o.ada_foto = x.ada_foto; } }
  Object.keys(x).forEach(function (k) { snOrangPindai(x[k], dalam + 1); });
}
function snOrangKumpul() { Object.keys(CA).forEach(function (k) { var c = CA[k]; if (c && c.r && c.r.data) { snOrangPindai(c.r.data, 0); } }); }
function snOrangKurang() { return ((SN.p && SN.p.anggota) || []).some(function (a) { return !SN_ORANG[a.dinilai_id] || a.peer.some(function (x) { return !SN_ORANG[x.penilai_id]; }); }); }
async function snOrangLengkapi() {
  var r = await ambil('tim_saya', {}, {senyap: true});
  if (r.kode_hasil === 'OK') { snOrangPindai(r.data, 0); if (el('snWadah') && SN.tab === 'peer') { snPeerGambar(true); } }
}
function snFoto(id, nama) { var o = SN_ORANG[id] || {}; return fotoAvt(awalNama(nama), {id: id, ada_foto: o.ada_foto !== false, jk: o.jk}); }
function snAngka(n) { return esc(String(n).replace('.', ',')); }
function snPeerGambar(tanpaLengkapi) {   // WEB 1223: satu kartu per orang yang dinilai (terlipat); penilai menjorok di dalamnya
  var w = el('snWadah'), d = SN.p; if (!w || !d) { return; }
  snOrangKumpul();
  var h = '<div class="kartu"><div class="pn-st"><h2>' + esc(tt('Tinjau Peer')) + '</h2><span class="grow"></span>' + snPilihSiklus(d.pilihan, d.siklus && d.siklus.id) + '</div>' +
    '<p class="m" style="margin:6px 0 0">' + esc(tt('Ketuk nama untuk melihat penilainya.')) + '</p></div>';
  if (!d.siklus) { h += '<div class="kartu"><p class="m">' + esc(tt('Belum ada siklus asesmen.')) + '</p></div>'; }
  else if (!d.anggota.length) { h += '<div class="kartu"><p class="m">' + esc(tt('Tidak ada anggota pada daftar asesmen Anda untuk siklus ini.')) + '</p></div>'; }
  d.anggota.forEach(function (a) {
    var id = esc(a.dinilai_id), buka = SN.buka === a.dinilai_id;
    // Web 1244: berapa rekan yang sudah dinilai orang ini (dari daftar tim yang sama)
    var wajib = d.anggota.length - 1, isi = d.anggota.filter(function (b) { return b !== a && b.peer.some(function (x) { return x.penilai_id === a.dinilai_id; }); }).length;
    var bar = wajib > 0 ? '<span class="sn-mn' + (isi >= wajib ? '' : ' kurang') + '"><small>' + esc(tt('Menilai')) + ' ' + isi + '/' + wajib + '</small><span class="pn-bar"><i style="width:' + Math.round(isi * 100 / wajib) + '%"></i></span></span>' : '';
    h += '<div class="kartu sn-o' + (buka ? ' buka' : '') + '"><button type="button" class="sn-kp" aria-expanded="' + buka + '" onclick="snPeerLipat(this,\'' + id + '\')">' + snFoto(a.dinilai_id, a.nama) +
      '<span class="sn-nm"><b>' + esc(a.nama) + '</b><span class="sn-kt"><small>' + esc(a.jumlah_valid ? tt('Dinilai oleh') + ' ' + a.jumlah_valid + ' ' + tt('rekan') : tt('Belum ada asesmen Peer yang lengkap.')) + '</small>' + bar + '</span></span>' +
      (a.rata !== null ? '<span class="sn-rt"><b>' + snAngka(a.rata) + '</b><small>' + esc(tt('rata-rata')) + '</small></span>' : '') + '<i class="sn-pn" aria-hidden="true"></i></button>' +
      '<div class="sn-dl"' + (buka ? '' : ' hidden') + '><p>' + esc(tt('Penilai')) + '</p><div class="sn-grp">' + (a.peer.length ? a.peer.map(snPeerBaris).join('') : '<div class="m">' + esc(tt('Belum ada asesmen Peer yang lengkap.')) + '</div>') + '</div></div></div>';
  });
  w.innerHTML = h;
  if (!tanpaLengkapi && snOrangKurang()) { snOrangLengkapi(); }
  try { fotoMuat(); } catch (e) { }
}
function snGerak(d, buka) {   // WEB 1224: daftar penilai membuka/menutup dengan animasi tinggi
  if (d._gerak) { d._gerak.cancel(); d._gerak = null; }
  if (!d.animate || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) { d.hidden = !buka; return; }
  d.hidden = false;
  var penuh = {height: d.offsetHeight + 'px', paddingTop: '8px', paddingBottom: '10px', opacity: 1}, nol = {height: '0px', paddingTop: '0px', paddingBottom: '0px', opacity: 0};
  d.style.overflow = 'hidden';
  var a = d._gerak = d.animate(buka ? [nol, penuh] : [penuh, nol], {duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)'});
  a.onfinish = function () { d._gerak = null; d.style.overflow = ''; if (!buka) { d.hidden = true; } };
}
function snPeerLipat(tombol, id) {
  var k = tombol.parentNode, buka = !k.classList.contains('buka');
  Array.prototype.forEach.call(document.querySelectorAll('#snWadah .sn-o.buka'), function (x) { x.classList.remove('buka'); snGerak(x.querySelector('.sn-dl'), false); x.querySelector('.sn-kp').setAttribute('aria-expanded', 'false'); });
  SN.buka = buka ? id : '';
  if (buka) { k.classList.add('buka'); snGerak(k.querySelector('.sn-dl'), true); tombol.setAttribute('aria-expanded', 'true'); }
}
var SN_IK_SEMBUNYI = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18M10.6 5.1A10.9 10.9 0 0 1 12 5c6 0 9.5 7 9.5 7a17 17 0 0 1-2.6 3.4M6.6 6.6C3.9 8.4 2.5 12 2.5 12s3.5 7 9.5 7c1.6 0 3-.5 4.2-1.2M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
var SN_IK_BATAL = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/></svg>';
function snPeerBaris(x) {
  var bt = x.status === 'DIBATALKAN', i = esc(x.id);
  var tb = function (jenis, ikon, label, kelas) { return '<button type="button" class="sn-tb' + kelas + '" title="' + esc(tt(label)) + '" aria-label="' + esc(tt(label) + ': ' + x.penilai_nama) + '" onclick="snAksiBuka(\'' + jenis + '\',\'' + i + '\')">' + ikon + '</button>'; };
  return '<div class="sn-br' + (bt ? ' sn-bt' : '') + '">' + snFoto(x.penilai_id, x.penilai_nama) + '<div class="sn-bk">' + esc(x.penilai_nama) +
    (bt ? ' <span class="pn-chip pn-k0">' + esc(tt('Dibatalkan')) + '</span>' : '') + (x.skor !== null ? ' <span class="sn-sk">' + snAngka(x.skor) + '</span>' : '') + '</div>' +
    (!bt && x.komentar && !x.disembunyikan ? tb('SEMBUNYI', SN_IK_SEMBUNYI, 'Sembunyikan komentar', '') : '') + (!bt ? tb('BATAL', SN_IK_BATAL, 'Batalkan asesmen', ' m') : '') +
    (x.komentar ? '<div class="m sn-km">' + esc(tt('Catatan')) + ' : ' + esc(x.komentar) + (x.disembunyikan ? ' · <b>' + esc(tt('Disembunyikan dari yang dinilai')) + '</b>' : '') + '</div>' : '') +
    (x.alasan ? '<div class="m sn-km">' + esc(tt('Alasan')) + ' : ' + esc(x.alasan) + '</div>' : '') + '</div>';
}
function snAksiBuka(jenis, id) {
  SN.ket[jenis] = uuid(); var b = jenis === 'BATAL';
  dlg('<h3>' + esc(tt(b ? 'Batalkan asesmen Peer' : 'Sembunyikan komentar')) + '</h3><p class="m">' + esc(tt(b ? 'Asesmen ini keluar dari rata-rata dan tidak dapat diaktifkan kembali. Penilai tidak diberi tahu; tindakan ini tercatat di audit.' : 'Komentar tidak akan terlihat oleh yang dinilai. Tindakan ini tercatat di audit.')) + '</p>' +
    '<label for="snAlasan">' + esc(tt('Alasan')) + ' <span>*</span></label><textarea id="snAlasan" rows="3" maxlength="300" placeholder="' + esc(tt('Tulis alasan (maks. 300 karakter)')) + '"></textarea><div class="galat" id="snGAlasan" role="alert"></div><div class="galat" id="snGalat" role="alert"></div>' +
    '<button id="snKirim" onclick="snAksiKirim(\'' + jenis + '\',\'' + esc(id) + '\')">' + esc(tt(b ? 'Batalkan asesmen' : 'Sembunyikan')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Tutup')) + '</button>');
}
function snLokal(jenis, id, al) {   // Index 735: asesmen yang dibatalkan/disembunyikan langsung berubah di layar; angka rata-rata dihitung server dan dikoreksi pembacaan senyap
  try {
    ((SN.p && SN.p.anggota) || []).forEach(function (a) {
      (a.peer || []).forEach(function (x) {
        if (x.id !== id) { return; }
        if (jenis === 'BATAL') { x.status = 'DIBATALKAN'; x.alasan = al; if (a.jumlah_valid > 0) { a.jumlah_valid -= 1; } } else { x.disembunyikan = true; x.alasan = al; }
      });
    });
    snPeerGambar();
  } catch (e) { }
}
async function snAksiKirim(jenis, id) {
  ['snGAlasan', 'snGalat'].forEach(function (x) { el(x).textContent = ''; });
  var al = el('snAlasan').value.trim(), b = el('snKirim');
  if (!al) { el('snGAlasan').textContent = tt('Alasan wajib diisi'); return; }
  b.disabled = true;
  var r = await tulisAman(jenis === 'BATAL' ? 'nilai_peer_batal' : 'nilai_peer_sembunyi', {id: id, alasan: al, kode_ketukan: SN.ket[jenis]});
  if (snOk(r)) { tutupDlg(); snLokal(jenis, id, al); snPeerMuat(); return; }
  SN.ket[jenis] = uuid(); b.disabled = false; el('snGalat').textContent = pesanHasil(r).teks;
}

/* Kepatuhan Staff Assessment */
async function snPatuhMuat() {
  var w = el('snWadah'); if (!w) { return; }
  var data = SN.siklus ? {siklus_id: SN.siklus} : {};
  if (SN.siklus) { caAliasJika('nilai_kepatuhan', data, {}, function (d) { return d.siklus && d.siklus.id === SN.siklus; }); }
  var c = CA[caKunci('nilai_kepatuhan', data)];
  if (c && c.r && c.r.kode_hasil === 'OK') { SN.k = c.r.data; snPatuhGambar(); }
  else if (SN.k) { snPatuhGambar(); }
  else { w.innerHTML = snRangkaLaporan(2); }
  var r = await ambil('nilai_kepatuhan', data);
  if (!el('snWadah') || SN.tab !== 'patuh') { return; }
  if (r.kode_hasil !== 'OK') { if (!SN.k) { el('snWadah').innerHTML = '<div class="kartu"><p class="m">' + esc(pesanHasil(r).teks) + '</p></div>'; } return; }
  var baru = JSON.stringify(r.data), tua = SN.k ? JSON.stringify(SN.k) : '';
  if (!SN.siklus && r.data.siklus) { caAlias('nilai_kepatuhan', {}, {siklus_id: r.data.siklus.id}); }
  SN.k = r.data; if (baru !== tua) { snPatuhGambar(); }
}
var SN_ST = {SELESAI: ['pn-k2', 'Selesai'], BELUM: ['pn-k1', 'Belum selesai'], TIDAK_MENILAI: ['pn-k0', 'Belum dinilai Staff'], DIKECUALIKAN: ['pn-k0', 'Dikecualikan']};
function snPatuhGambar() {
  var w = el('snWadah'), d = SN.k; if (!w || !d) { return; }
  var h = '<div class="kartu"><div class="pn-st"><h2>' + esc(tt('Kepatuhan Staff Assessment')) + '</h2><span class="grow"></span>' + snPilihSiklus(d.pilihan, d.siklus && d.siklus.id) + '</div>' +
    '<p class="m" style="margin:6px 0 0">' + esc(tt('Setiap Staff wajib menilai seluruh anggota timnya pada setiap siklus. Anggota yang tidak dinilai: nilai Staff minggu itu N/A dan anggota tidak dirugikan.')) + '</p></div>';
  if (!d.siklus) { h += '<div class="kartu"><p class="m">' + esc(tt('Belum ada siklus asesmen.')) + '</p></div>'; }
  else if (!d.staff.length) { h += '<div class="kartu"><p class="m">' + esc(tt('Tidak ada Staff dengan kewajiban menilai pada siklus ini.')) + '</p></div>'; }
  d.staff.forEach(function (s) {
    var st = SN_ST[s.status] || ['pn-k0', s.status];
    h += '<div class="kartu"><div class="pn-st"><b>' + esc(s.nama) + '</b><span class="grow"></span><span class="pn-chip ' + st[0] + '">' + esc(tt(st[1])) + '</span></div><div class="m" style="margin-top:6px">' + s.lengkap + ' / ' + s.wajib + ' ' + esc(tt('anggota dinilai')) + '</div>';
    if (s.belum.length) { h += '<div class="sn-pr"><b>' + esc(tt('Belum dinilai')) + '</b><div class="m">' + esc(s.belum.map(function (x) { return x.nama; }).join(', ')) + '</div></div>'; }
    if (s.dikecualikan.length) { h += '<div class="sn-pr"><b>' + esc(tt('Dikecualikan')) + '</b><div class="m">' + esc(s.dikecualikan.map(function (x) { return x.nama; }).join(', ')) + ' · ' + esc(tt('tidak aktif atau Tidak Tersedia sepanjang minggu')) + '</div></div>'; }
    h += '</div>';
  });
  w.innerHTML = h;
}
Object.assign(KAMUS, {'Ketuk nama untuk melihat penilainya.': 'Tap a name to see the raters.', 'Dinilai oleh': 'Rated by', 'rekan': 'peers', 'Penilai': 'Raters', 'Menilai': 'Has rated'});
