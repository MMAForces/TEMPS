/* TEMPS-Web | js/app/21-utilitas.js | dipecah dari Index.html v860 (baris 10925-11109) | Web 861 | 7 Des 2026 */
/* ---------- Panel uji (hanya MODE UJI) ---------- */
function tampilUji() {
  el('isi').innerHTML = '<div class="kartu"><h3>Uji T0.3</h3>' +
    '<button onclick="ujiPing()">1. Ping x10</button><button onclick="ujiSerentak(20)">2. Uji 20 tulis serentak</button><button onclick="ujiSerentak(40)">2b. Uji 40 tulis serentak</button>' +
    '<button class="s" onclick="ujiUlang()">3. Kirim ulang kode_ketukan sama (tidak boleh dobel)</button>' +
    '<button class="s" onclick="ujiTokenPalsu()">4. Token palsu</button><pre id="log">siap</pre></div>';
}
function lg(t) { var o = el('log'); o.textContent += '\n[' + new Date().toLocaleTimeString() + '] ' + t; }
function pct(a, p) { a = a.slice().sort(function (x, y) { return x - y; }); return a[Math.min(a.length - 1, Math.floor(p * a.length))]; }

async function ujiPing() {
  try { var ms = [], sv = []; for (var i = 0; i < 10; i++) { var r = await panggil('ping', {}, {publik: true}); ms.push(r.ms_klien); sv.push(r.ms_server); }
    lg('Ping: pertama=' + ms[0] + ' median=' + pct(ms, .5) + ' p90=' + pct(ms, .9) + ' ms (server median ' + pct(sv, .5) + ')'); } catch (e) { lg('GALAT ' + e.message); }
}

// Kirim dengan percobaan ulang (4x; 0,5/1/2/4 dtk + acak 0-0,5 dtk) memakai kode_ketukan yang SAMA
async function kirimTulis(kode, kunci) {
  var jeda = [500, 1000, 2000, 4000], mulaiMs = performance.now(), percobaan = 0, r;
  for (var i = 0; i <= 4; i++) {
    percobaan++;
    try { r = await panggil('uji_tulis', {kode_ketukan: kode, kunci: kunci}); } catch (e) { r = {kode_hasil: 'GALAT_JARINGAN', data: {alasan: e.message}}; }
    if (r.kode_hasil !== 'SIBUK' && r.kode_hasil !== 'GALAT_JARINGAN') break;
    if (i < 4) await tunda(jeda[i] + Math.random() * 500);
  }
  return {hasil: r.kode_hasil, percobaan: percobaan, total_ms: Math.round(performance.now() - mulaiMs), ms_kunci: r.data && r.data.ms_kunci};
}
async function ujiSerentak(n) {
  try { await segarkanToken(false); var dasar = 'beban-' + Date.now(); var tugas = [];
    for (var i = 0; i < n; i++) tugas.push(kirimTulis(dasar + '-' + i, dasar + '-' + i));
    var t0 = performance.now(); var hs = await Promise.all(tugas); var totalDtk = Math.round((performance.now() - t0) / 100) / 10; var hitung = {}, tot = [], ulang = 0, kunci = [];
    hs.forEach(function (h) { hitung[h.hasil] = (hitung[h.hasil] || 0) + 1; tot.push(h.total_ms); if (h.percobaan > 1) ulang++; if (h.ms_kunci !== undefined) kunci.push(h.ms_kunci); });
    lg('Serentak ' + n + ': ' + JSON.stringify(hitung) + ' | percobaan_ulang=' + ulang + ' | total_ms median=' + pct(tot, .5) + ' p90=' + pct(tot, .9) + ' maks=' + Math.max.apply(null, tot) +
      ' | ms_kunci median=' + (kunci.length ? pct(kunci, .5) : '-') + ' maks=' + (kunci.length ? Math.max.apply(null, kunci) : '-') + ' | seluruhnya selesai dalam ' + totalDtk + ' dtk');
    var hc = await panggil('uji_beban_hitung', {awalan: dasar});
    var okN = hitung.OK || 0, sudah = hitung.SUDAH_TERCATAT || 0;
    lg('Hitung di server: ' + JSON.stringify(hc.data) + ' | harapan: jumlah = unik = ' + n + ' (tidak ada yang hilang atau ganda) -> ' + ((hc.data && hc.data.jumlah === n && hc.data.unik === n) ? 'LULUS' : 'GAGAL')); } catch (e) { lg('GALAT ' + e.message); }
}
async function ujiUlang() {
  try { var k = 'ulang-' + Date.now(); var a = await kirimTulis(k, k); var b = await kirimTulis(k, k);
    lg('Kirim ulang: pertama=' + a.hasil + ' kedua=' + b.hasil + ' (harapan OK lalu SUDAH_TERCATAT)'); } catch (e) { lg('GALAT ' + e.message); }
}
async function ujiTokenPalsu() {
  try { var r = await fetch(URL_A, {method: 'POST', redirect: 'follow', body: JSON.stringify({aksi: 'siapa_saya', token: 'palsu.palsu.palsu', versi_antarmuka: VERSI_ANTARMUKA})});
    var j = await r.json(); lg('Token palsu -> ' + j.kode_hasil + ' (harapan TIDAK_BERHAK)'); } catch (e) { lg('GALAT ' + e.message); }
}

/* ---------- T0.4: utilitas ---------- */
function uuid() { try { return crypto.randomUUID(); } catch (e) { return 'k' + Date.now() + '-' + Math.random().toString(16).slice(2); } }
function tutupAnim(x, sesudah) {   // T1.66: elemen modal keluar dengan animasi, lalu dilepas
  if (!x || !x.parentNode) { if (sesudah) { sesudah(); } return; }
  var kurang = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (kurang || x._kl) { if (!x._kl) { x.remove(); } if (sesudah) { sesudah(); } return; }
  x._kl = 1; if (x.id === 'dlg') { x.id = 'dlgTutup'; } x.classList.add('keluar');
  setTimeout(function () { if (x.parentNode) { x.remove(); } if (sesudah) { sesudah(); } }, 210);
}
var DLG_TUMPUK = [];   // v281: tumpukan isi popup untuk popup bertingkat (Batal = kembali satu langkah)
function tutupDlg(segera) { DLG_TUMPUK = []; var d = el('dlg'); if (!d) { return; } if (segera) { d.remove(); } else { tutupAnim(d); } }
function dlgGeser_(k, html, arah) { k.innerHTML = html; k.classList.remove('dlg-maju', 'dlg-mundur'); void k.offsetWidth; k.classList.add(arah); dlgX_(k.parentNode); }
function dlgLanjut(html) { var d = el('dlg'); if (!d || !d.firstElementChild || d.classList.contains('keluar')) { dlg(html); return; } DLG_TUMPUK.push(dlgSalin_(d.firstElementChild)); dlgGeser_(d.firstElementChild, html, 'dlg-maju'); }
function dlgSalin_(k) {   // Index 642: simpan isi dialog tanpa keadaan sibuk/terkunci supaya tombol Batal/aksi tidak kembali dalam keadaan mati saat Kembali
  var c = k.cloneNode(true), bs = c.querySelectorAll('button'), o = k.querySelectorAll('button');
  for (var i = 0; i < bs.length; i++) { if (o[i] && (o[i]._dk || o[i].classList.contains('sibuk'))) { bs[i].disabled = false; bs[i].removeAttribute('disabled'); bs[i].classList.remove('sibuk', 'sb-teks'); bs[i].removeAttribute('aria-busy'); } }
  return c.innerHTML;
}
function dlgKembali() { var d = el('dlg'); if (!d) { return; } if (!DLG_TUMPUK.length) { tutupDlg(); return; } dlgGeser_(d.firstElementChild, DLG_TUMPUK.pop(), 'dlg-mundur'); }
function dlgX_(d) {   // v280: tombol X di pojok kanan atas; tombol "Tutup" tunggal dibuang (Esc juga menutup)
  var k = d && d.firstElementChild; if (!k) { return; }
  var ada = false, bs = k.querySelectorAll('button');
  for (var i = 0; i < bs.length; i++) {
    var oc = (bs[i].getAttribute('onclick') || '').replace(/\s|;/g, '');
    if (oc !== 'tutupDlg()' && oc !== 'dlgKembali()') { continue; }
    ada = true;
    if (oc === 'tutupDlg()' && /^(tutup|close)$/i.test((bs[i].textContent || '').trim())) { var pr = bs[i].parentNode; bs[i].remove(); if (pr && pr !== k && !pr.children.length && !(pr.textContent || '').trim()) { pr.remove(); } }
  }
  if ((ada || k.querySelector('.dlg-bisa-x')) && !k.querySelector('.dlg-x')) { var x = document.createElement('button'); x.type = 'button'; x.className = 'dlg-x'; x.setAttribute('aria-label', BAHASA === 'en' ? 'Close' : 'Tutup'); x.setAttribute('onclick', 'tutupDlg()'); x.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'; var hd = null; try { hd = k.querySelector(':scope > .pj-kkh, :scope > .lc-pp > .pn-st:first-child, :scope > .pj-in > h3:first-child, :scope > .cr > h3:first-child, :scope > h3:first-of-type'); } catch (z) {} if (hd && /flex|grid/.test(getComputedStyle(hd).display)) { x.classList.add('dlg-x-in'); hd.appendChild(x); } else if (hd) { x.classList.add('dlg-x-h'); hd.appendChild(x); } else { var w = document.createElement('div'); w.className = 'dlg-xw'; w.appendChild(x); k.insertBefore(w, k.firstChild); } }   // Web 963: X selalu di dalam header (absolut, 12px dari pojok) atau, tanpa header, di pembungkus sticky setinggi 0; tidak ada lagi float yang bergeser
}
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (el('sertPop') || el('isjSheet') || (el('perSheet') && el('perSheet').classList.contains('perDlg'))) { return; } var d = el('dlg'); if (d && !d.classList.contains('keluar') && d.querySelector('.dlg-x')) { e.preventDefault(); if (!d.querySelector('.dlg-x:disabled')) { tutupDlg(); } } } });
function dlg(html) { var ada = el('dlg'); if (ada && ada.firstElementChild) { ada.firstElementChild.innerHTML = html; dlgX_(ada); return; }   // render ulang isi dialog yang sama tanpa mengulang animasi
  DLG_TUMPUK = []; var d = document.createElement('div'); d.id = 'dlg'; d.className = 'dlg'; d.innerHTML = '<div>' + html + '</div>'; document.body.appendChild(d); dlgX_(d); }
/* WEB 1163: dialog tidak bisa digeser bila isinya muat. Geseran hanya diteruskan ke bagian yang memang bisa bergulir ke arah itu; selain itu ditahan agar dialog/halaman tidak ikut bergeser. */
var DLG_SENTUH = null;
document.addEventListener('touchstart', function (e) { var t = e.touches[0]; DLG_SENTUH = t ? {x: t.clientX, y: t.clientY} : null; }, {passive: true, capture: true});
document.addEventListener('touchmove', function (e) {
  if (!e.cancelable || e.touches.length !== 1 || !DLG_SENTUH || !e.target.closest) { return; }
  var akar = e.target.closest('.dlg,#perSheet,#tlSheet,#jmSheet,#mnSemua,#notifPop,#profPop,#sertPop,#smJamPop,.rjs,#rkPanel'); if (!akar || e.target.closest('input[type=range],canvas')) { return; }
  var dx = e.touches[0].clientX - DLG_SENTUH.x, dy = e.touches[0].clientY - DLG_SENTUH.y, tegak = Math.abs(dy) >= Math.abs(dx);
  for (var n = e.target.nodeType === 1 ? e.target : e.target.parentElement; n; n = n.parentElement) {
    var sisa = tegak ? n.scrollHeight - n.clientHeight : n.scrollWidth - n.clientWidth;
    if (sisa > 1) {
      var cs = getComputedStyle(n), o = tegak ? cs.overflowY : cs.overflowX;
      if (o === 'auto' || o === 'scroll' || (n.tagName === 'TEXTAREA' && o !== 'hidden')) {
        var pos = tegak ? n.scrollTop : n.scrollLeft, d = tegak ? dy : dx;
        if (d > 0 ? pos > 0 : pos < sisa - 1) { return; }
      }
    }
    if (n === akar) { break; }
  }
  e.preventDefault();
}, {passive: false, capture: true});

function bukaKonfirmasiKeluar() {}

// Tulis dengan coba-ulang bila server sibuk; kode_ketukan SAMA dipakai pada semua percobaan.
async function tulisAman(aksi, data, opsi) {
  data = Object.assign({}, data, {kode_ketukan: data.kode_ketukan || uuid()});
  var jeda = [500, 1000, 2000, 4000], r;
  for (var i = 0; i <= 4; i++) {
    try { r = await panggil(aksi, data, opsi); } catch (e) { r = {kode_hasil: 'GALAT_JARINGAN', data: {alasan: e.message}}; }
    if (r.kode_hasil !== 'SIBUK' && r.kode_hasil !== 'GALAT_JARINGAN') break;
    if (i < 4) await tunda(jeda[i] + Math.random() * 500);
  }
  return r;
}
function pesanHasil(r) {
  var a = r.data && r.data.alasan ? r.data.alasan : '';
  if (r.kode_hasil === 'OK') return {ok: true, teks: 'Tersimpan.'};
  if (r.kode_hasil === 'SUDAH_TERCATAT') return {ok: true, teks: 'Sudah tersimpan sebelumnya, tidak perlu diulang.'};
  if (r.kode_hasil === 'BERUBAH') return {ok: false, teks: 'Data ini baru saja diubah (mungkin oleh orang lain). Muat ulang halaman, lalu coba lagi.'};
  if (r.kode_hasil === 'SIBUK') return {ok: false, teks: 'Server sedang sibuk. Tunggu sebentar, lalu coba lagi.'};
  if (r.kode_hasil === 'TIDAK_BERHAK') return {ok: false, teks: 'Tidak diizinkan: ' + a};
  if (r.kode_hasil === 'GALAT_JARINGAN') return {ok: false, teks: 'Sambungan internet bermasalah atau server lambat. Periksa sambungan Anda, lalu coba lagi.'};
  return {ok: false, teks: a || ('Belum berhasil. Coba lagi; bila tetap gagal, hubungi Administrator (kode: ' + r.kode_hasil + ').')};
}
async function ambil(aksi, data, opsi) {
  if (opsi && opsi.langsung) { /* paksa baca ke server */ }
  else if ((opsi && opsi.cache) || CA_MENU.test(aksi)) { var k = caKunci(aksi, data), e = CA[k]; if (e && (!e.wajib || (CA_JARANG.test(aksi) && MODE !== 'ADMINISTRATOR'))) { if (Date.now() - e.t > CA_TTL) { caSinkron(k, aksi, data, opsi); } return caSalin(e.r); } }
  try { return await panggil(aksi, data || {}, opsi); } catch (e) { return {kode_hasil: 'GALAT_JARINGAN', data: {alasan: /abort/i.test(String(e && e.message)) ? 'Server terlalu lama merespons.' : e.message}}; }
}
function galatBox(r) { var k = r.kode_hasil, a = (r.data && r.data.alasan) || '', m = k === 'GALAT_JARINGAN' ? 'Sambungan internet bermasalah atau server lambat. Periksa sambungan Anda, lalu muat ulang.' : (k === 'SIBUK' ? 'Server sedang sibuk. Tunggu sebentar, lalu muat ulang.' : (a || 'Halaman belum bisa dimuat.') + (a ? '' : ' (kode: ' + k + ')')); return '<div class="kartu galat">' + esc(m) + ' <button class="k" onclick="location.reload()">Muat ulang</button></div>'; }
function skB(w, h, x) { return '<i class="sk-b" style="width:' + w + ';height:' + (h || 14) + 'px' + (x || '') + '"></i>'; }
function skKartu(isi, kls) { return '<div class="kartu sk ' + (kls || '') + '" aria-hidden="true">' + isi + '</div>'; }
function skBaris() { return '<div class="sk-r">' + skB('46px', 46, ';border-radius:16px;flex:none') + '<div class="sk-g">' + skB('52%', 18) + skB('74%', 12) + '</div></div>'; }
function skGaris(n) { var h = ''; for (var i = 0; i < n; i++) { h += skB(i % 3 === 2 ? '58%' : '92%', 12); } return h; }
function skItem(n, p) {   // baris daftar: kotak ikon + dua baris teks + pil kanan
  var h = ''; for (var i = 0; i < n; i++) { h += '<div class="sk-it' + (p && !i ? ' p' : '') + '">' + skB('42px', 42, ';border-radius:14px') + '<div class="sk-g">' + skB(i % 2 ? '58%' : '70%', 16) + skB(i % 2 ? '40%' : '52%', 12) + '</div>' + skB('64px', 24, ';border-radius:12px') + '</div>'; }
  return h;
}
function skHd(kanan) { return '<div class="sk-hd">' + skB('130px', 34, ';border-radius:17px') + '<span class="sk-sp"></span>' + (kanan === false ? '' : skB('124px', 34, ';border-radius:17px') + skB('92px', 34, ';border-radius:17px')) + '</div>'; }
function skSek(n) { return '<div class="sk-h4">' + skB('44%', 16) + '</div>' + skItem(n, true); }   // judul bagian + daftar activity
function skTab(n) { var h = ''; for (var i = 0; i < n; i++) { h += skB('84px', 32, ';border-radius:16px'); } return '<div class="sk-tab">' + h + '</div>'; }
function skAngka(n) { var h = ''; for (var i = 0; i < n; i++) { h += '<div class="sk-r">' + skB('44px', 44, ';border-radius:15px;flex:none') + '<div class="sk-g">' + skB('42%', 26) + skB('80%', 12) + '</div></div>'; } return h; }
function skKepalaAsli(ik, warna, judul) { return '<div class="bd-h lk1"><div class="tile ' + warna + '">' + ikon(ik) + '</div><h3>' + esc(tt(judul)) + '</h3></div>'; }   // Web 1075: judul kartu memakai teks asli (bukan kerangka); hanya isi kartu yang berupa kerangka
function skKepalaKerja() { var wm = false; try { wm = !!khWm(); } catch (e) { } return skKepalaAsli('rkh', 't-blue', wm ? 'Pekerjaan Saya' : 'Pekerjaan Tim'); }
function skKartuKepala(lebar) { return '<div class="sk-hd" style="margin-bottom:6px">' + skB('28px', 28, ';border-radius:9px') + skB(lebar || '46%', 20) + '<span class="sk-sp"></span>' + skB('96px', 30, ';border-radius:15px') + '</div>'; }
function skBaris2(n, pil, awal) {   // Index 597: baris daftar tanpa kotak ikon: dua baris teks di kiri (awal = elemen kecil di kiri, mis. kotak centang), pil di kanan
  var h = ''; for (var i = 0; i < n; i++) { h += '<div class="sk-it">' + (awal || '') + '<div class="sk-g">' + skB(i % 2 ? '44%' : '58%', 16) + skB(i % 2 ? '30%' : '40%', 12) + '</div>' + skB(pil || '84px', 24, ';border-radius:12px') + '</div>'; } return h;
}
function skAcara(n) {   // baris acara: kotak tanggal, dua baris teks, keterangan kanan
  var h = ''; for (var i = 0; i < n; i++) { h += '<div class="sk-it">' + skB('44px', 44, ';border-radius:14px') + '<div class="sk-g">' + skB(i % 2 ? '50%' : '62%', 16) + '</div>' + skB('64px', 12) + '</div>'; } return h;
}
function smSkForm() {   // Index 598: kerangka Submission seperti aslinya: kepala lengket, kartu 3 kolom (Orang | Deadline | Waktu dan Planning), lalu dua kolom (Activity Report | Aktivitas tambahan + Daily Report)
  var kolom = function (n) { var h = '<div class="sm-c">' + skB('28%', 16, ';margin-bottom:8px'); for (var i = 0; i < n; i++) { h += '<div class="sk-hd" style="margin:6px 0">' + skB('48%', 12) + '<span class="sk-sp"></span>' + skB('34%', 14) + '</div>'; } return h + '</div>'; };
  var org = '<div class="sm-c">' + skB('20%', 16, ';margin-bottom:8px') + '<div class="sk-hd" style="gap:8px">' + skB('36px', 36, ';border-radius:50%;flex:none') + skB('90px', 14) + skB('36px', 36, ';border-radius:50%;flex:none') + skB('90px', 14) + '</div></div>';
  return '<div class="sm-w sk" aria-hidden="true"><div class="kartu rk-k1 sm-k sm-top">' + smKepala() + '</div>' +
    '<div class="kartu sm-rg">' + org + kolom(3) + kolom(3) + '</div>' +
    '<div class="sm-gr"><div class="kartu sm-kiri">' + skB('44%', 20, ';margin-bottom:6px') + skSek(3) + skSek(2) + '</div><div class="sm-kanan">' + skKartu(skB('46%', 20) + skItem(2, true)) + skKartu(skB('34%', 20) + skB('100%', 44, ';border-radius:14px;margin:8px 0') + skB('60%', 12)) + '</div></div></div>';
}
function jadSkHari(n) {   // Index 598: baris hari Jadwal Tim: blok hari/tanggal di kiri, kotak pilihan Danton + baris Admin Harian di kanan
  var h = ''; for (var i = 0; i < n; i++) { h += '<div class="sk-it" style="align-items:flex-start' + (i === 0 ? ';border-top:0' : '') + '"><div style="width:84px;flex:none">' + skB('60px', 16) + skB('44px', 12) + '</div><div class="sk-g">' + skB('34%', 12) + skB('100%', 38, ';border-radius:12px') + skB('52%', 12) + '</div></div>'; } return h;
}
function skBerandaWm() {   // Index 672: kerangka Working Member = tata letak aslinya: kolom 1 Absensi + Izin + Tugas | kolom 2 Pekerjaan Saya | kolom 3 Acara Mendatang (satu kartu, dua kelompok)
  var sapa = sapaCepat();
  var absensi = skKartu('<div class="sk-hd" style="margin-bottom:4px">' + skB('46%', 12) + '<span class="sk-sp"></span>' + skB('90px', 20, ';border-radius:10px') + '</div>' + skB('52%', 34, ';margin:6px 0 4px') + skB('64%', 12) + '<div class="sk-hd" style="gap:8px;margin:10px 0">' + skB('48%', 56, ';border-radius:14px') + skB('48%', 56, ';border-radius:14px') + '</div>' + skB('100%', 48, ';border-radius:24px;margin:0'));
  var izin = skKartu('<div class="sk-hd">' + '<div style="flex:1;min-width:0">' + skB('46%', 18) + skB('64%', 12, ';margin:0') + '</div>' + skB('110px', 38, ';border-radius:19px') + '</div>');
  var kerja = skKartu(skKepalaKerja() + skTab(3) + skB('60%', 14, ';margin-top:12px') + skB('44%', 12) + skB('26%', 12) + rbSkTimeline() + skB('100%', 44, ';border-radius:14px;margin-top:10px'));
  var acara = skKartu(skKepalaAsli('nilai', 't-yellow', 'Acara Mendatang') + skB('30%', 12, ';margin:8px 0') + skAcara(2) + skB('30%', 12, ';margin:14px 0 8px') + skAcara(3));
  return sapa + '<div class="bd-w bd-wm" aria-hidden="true"><div class="kartu sk bd-ang sk-lebar sk-ang" style="margin:12px 0">' + skAngka(4) + '</div>' +   // Web 1195: bungkus sama dengan aslinya (.bd-g/.bd-c), agar ukuran header dan lebar kolom tidak berubah
    '<div class="bd-g"><div class="bd-c c1">' + absensi + izin + bsRangka('ping') + '</div><div class="bd-c c2">' + kerja + bsRangka('tp') + '</div><div class="bd-c c3">' + bsRangka('skpo') + bsRangka('badge') + acara + '</div></div></div>';
}
function skBerandaSapa() { return '<div class="sapa-m"><div class="sapa-w">' + skB('56px', 56, ';border-radius:20px;flex:none;margin:0') + '<div style="flex:1;min-width:0">' + skB('40%', 12) + skB('56%', 18) + skB('44%', 12, ';margin:0') + '</div></div></div>'; }
function skBerandaBan() { return '<div class="ban sk" aria-hidden="true">' + skB('34%', 18, ';background:rgba(255,255,255,.35)') + skB('52%', 12, ';background:rgba(255,255,255,.25);margin-top:8px') + '</div>'; }
function skAcaraKartu() { return skKartu(skKepalaAsli('nilai', 't-yellow', 'Acara Mendatang') + skB('30%', 12, ';margin:8px 0') + skAcara(2) + skB('30%', 12, ';margin:14px 0 8px') + skAcara(3)); }
function skKerjaTim() { return skKartu(skKepalaKerja() + skTab(3) + skB('60%', 14, ';margin-top:12px') + skB('44%', 12) + rbSkTimeline() + skB('100%', 44, ';border-radius:14px;margin-top:10px')); }   // Pekerjaan Tim: ringkasan, timeline, baris "Rincian rencana tim"
function skBerandaAdm() {   // Index 674: Administrator = satu kolom: banner, kartu baris (Status Sistem, Setup, Persetujuan, Pengajuan, Siklus), Pekerjaan Tim, dua kartu kecil
  var bar = function (l) { return skKartu('<div class="sk-hd">' + skB('44px', 44, ';border-radius:15px;flex:none') + '<div class="sk-g">' + skB(l, 18) + skB('60%', 12) + '</div>' + skB('14px', 14) + '</div>'); };
  var mc = function () { return skKartu(skB('44px', 44, ';border-radius:15px') + skB('60%', 16, ';margin-top:10px') + skB('90%', 12)); };
  return sapaCepat() + skBerandaBan() + bar('40%') + bar('52%') + bar('46%') + bar('50%') + skKerjaTim() + '<div class="grid2" aria-hidden="true">' + mc() + mc() + '</div>';
}
function skBeranda() {   // sama dengan beranda asli per peran: WM, Administrator, Staff, Executive
  try { if (SAYA && khWm()) { return skBerandaWm(); } if (khAdm()) { return skBerandaAdm(); } } catch (e) { }
  var staff = false, exe = false; try { staff = !!(SAYA && khStaff()); exe = !!(SAYA && khExec()); } catch (e2) { }
  var angka = '<div class="kartu sk bd-ang sk-lebar sk-ang" style="margin:12px 0">' + skAngka(4) + '</div>';
  var kecil = skKartu(skKartuKepala('40%') + skB('80%', 12, ';margin:0'));
  var c1, c2, c3;
  if (staff) {   // Web 1195: Perlu Keputusan, Task dan Project Tim, Improvement | Pekerjaan Tim, Planning | Performer, Acara
    var u = function (n, x) { return '<div class="sko' + n + '">' + x + '</div>'; };   // urutan HP sama dengan aslinya (.sko di app.css)
    c1 = u(8, bsRangka('aprv')) + u(2, bsRangka('ttim')) + u(3, bsRangka('impr') + (BS_GRAFIK ? bsRangka('khgr') : '')); c2 = u(1, skKerjaTim()) + u(3, bsRangka('plan')); c3 = u(3, bsRangka('perf')) + u(3, skAcaraKartu());
  } else if (exe) {   // Web 1272 (CH-186)
    c1 = bsRangka('rtim') + bsRangka('ttim'); c2 = skKerjaTim(); c3 = bsRangka('perf') + bsRangka('impr') + skAcaraKartu();
  } else {
    c1 = skKerjaTim(); c2 = skKartu(skKartuKepala('46%') + skB('84%', 12, ';margin:0') + skB('62%', 12)); c3 = kecil + skAcaraKartu();
  }
  return sapaCepat() + '<div class="bd-w' + (staff || exe ? ' bd-wm bd-st' : '') + '" aria-hidden="true">' + angka + (staff ? '' : skBerandaBan()) +
    '<div class="bd-g"><div class="bd-c c1">' + c1 + '</div><div class="bd-c c2">' + c2 + '</div><div class="bd-c c3">' + c3 + '</div></div></div>';
}
function skRangka(jenis) {   // T1.62: kerangka kartu meniru bentuk halaman asli
  var h = '';
  if (jenis === 'beranda') { h = skBeranda(); } else if (jenis === 'beranda-lama') { h = '<div class="ban sk" aria-hidden="true">' + skB('34%', 18, ';background:rgba(255,255,255,.35)') + skB('52%', 12, ';background:rgba(255,255,255,.25);margin-top:8px') + '</div>' + skKartu(skBaris()) + skKartu(skBaris()) + skKartu(skBaris()) + skKartu(skB('46px', 46, ';border-radius:16px') + skB('60%', 18) + skB('80%', 12), 'sk-ubin'); }
  else if (jenis === 'sistem') {   // Index 598: sama dengan Status Sistem asli: Status, Penjadwal, Backup (+tabel), Salinan pemulih, Uji pemulihan, Kapasitas, Email
    var sj = function (w) { return skB(w, 20, ';margin-bottom:10px'); };
    h = skKartu(sj('34%') + skB('62%', 12) + skGaris(3) + skB('110px', 34, ';border-radius:17px;margin-top:8px')) + skKartu(sj('22%') + skB('88%', 14) + skB('70%', 14)) +
      skKartu(sj('18%') + skB('92%', 14) + skB('130px', 34, ';border-radius:17px;margin:8px 0') + skB('80%', 12) + skB('100%', 120, ';border-radius:14px;margin-top:8px')) +
      skKartu(sj('36%') + skB('90%', 14) + skB('60%', 14)) + skKartu(sj('24%') + skB('84%', 14) + skB('70%', 12)) + skKartu(sj('26%') + skB('100%', 84, ';border-radius:14px') + skB('40%', 12, ';margin-top:8px')) + skKartu(sj('16%') + skB('86%', 14));
  }
  else if (jenis === 'profil') {   // Index 598: kartu identitas lalu dua kolom (Data pribadi di kiri; Privasi dan lainnya di kanan), seperti Profil asli
    var pb = function (n) { return skBaris2(n, '64px'); };
    h = '<div class="pf-grid"><div class="pf-kiri">' + skKartu('<div class="sk-r">' + skB('72px', 72, ';border-radius:24px;flex:none') + '<div class="sk-g">' + skB('44%', 20) + skB('60%', 12) + skB('30%', 22, ';border-radius:11px') + '</div></div>') + skKartu(skB('30%', 20, ';margin-bottom:6px') + skB('92%', 12, ';margin-bottom:10px') + skB('18%', 16) + pb(6) + skB('16%', 16, ';margin-top:8px') + pb(2) + skB('24%', 16, ';margin-top:8px') + pb(3)) + '</div>' +
      '<div class="pf-kanan">' + skKartu(skB('24%', 20, ';margin-bottom:10px') + skB('90%', 16) + skB('84%', 16)) + skKartu(skB('34%', 20, ';margin-bottom:10px') + skB('100%', 64, ';border-radius:14px')) + '</div></div>';
  }
  else { h = skB('220px', 30, ';margin:4px 0 12px') + skKartu('<div class="sk-hd" style="margin-bottom:8px">' + skB('96px', 34, ';border-radius:17px') + skB('130px', 34, ';border-radius:17px') + '</div>' + skB('34%', 12, ';margin:0 0 4px') + skBaris2(4, '96px')); }   // Index 598: menu daftar Administrator (judul, tombol, hitungan, baris nama + pil/tombol kanan)
  return h + '<span class="sr-only" role="status">' + esc(tt('Memuat…')) + '</span>';
}
function muat(t) {
  if (SEGAR_JALAN) { return; }
  var akar = el('isi').dataset.akar === '1', j = akar && ['beranda', 'sistem', 'profil'].indexOf(HAL) >= 0 ? HAL : '';
  el('isi').innerHTML = (j ? '<div style="height:6px"></div>' : '') + skRangka(j);
}
