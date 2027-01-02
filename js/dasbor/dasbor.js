/* TEMPS-Web | js/dasbor/dasbor.js | TEMPS Dashboard: masuk, ambil data, filter
   Data diambil sekali (aksi dasbor_data); filter dan semua hitungan berjalan di peramban. */
var VERSI_ANTARMUKA = 1330;
(function () {
'use strict';
var HARI = 864e5, BATAS = 45;
var akar = document.getElementById('akar'), baris = [], mentah = [], info = {}, acuan = 0, tanggal = null, dari = null, sedang = false;   // tanggal null = hari ini; dari terisi = rentang dari..tanggal
var FILTER = [['spesies', 'Spesies'], ['asal', 'Asal'], ['parental', 'Parental'], ['filial', 'Filial'], ['status', 'Status']];
var pilih = {spesies: null, asal: null, parental: null, filial: null, status: null};   // null = semua
var NAMA = {spesies: {EK: 'EK (E. kamerunicus)', ES: 'ES (E. subvittatus)', EP: 'EP (E. plagiatus)'}, status: {'1': 'Feeding', '2': 'Pengamatan', '3': 'Selesai'}};
var E = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (x) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[x]; }); };
var ic = window.DASBOR_IKON, LOGO = '/img/dasbor/ikon-192.png';

function hariIniWIB() { var t = new Date(Date.now() + 7 * 3600e3); return Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()); }

/* Baris dari server: [id, spesies, asal, parental, filial, wadah, introduksi, pindah, betina, jantan, feeding, imago, catatan, trial].
   Status dan Aktif/Nonaktif dihitung dari tanggal hari ini, bukan dari nilai tersimpan di Excel. */
function bentuk(a) {
  var intro = Date.parse(a[6] + 'T00:00:00Z'), h = Math.floor((acuan - intro) / HARI) + 1;
  var st = h < 8 ? '1 Feeding' : h <= BATAS ? '2 Pengamatan' : '3 Selesai';
  var hIni = Math.floor((hariIniWIB() - intro) / HARI) + 1, imago = {};
  Object.keys(a[11] || {}).forEach(function (n) { if (+n <= h) { imago[n] = a[11][n]; } });   // imago sesudah tanggal acuan belum terjadi
  var feeding = String(a[10]).split('').map(function (x, i) {
    if (i + 1 > h) { return false; }
    if (i + 1 > hIni && i + 1 < h) { return true; }   // lihat ke depan: hari yang belum tiba tidak dianggap terlewat
    return x === '1';
  });
  return {id: E(a[0]), spesies: a[1], asal: E(a[2]), parental: E(a[3]), filial: E(a[4]), wadah: E(a[5]), intro: new Date(intro), pindah: !!a[7] && h >= 8,
    betina: a[8], jantan: a[9], feeding: feeding, imago: imago, cat: a[12] || '', te: !!a[13],
    status: st, ket: h <= BATAS ? 'Aktif' : 'Nonaktif'};
}
function hitungBaris() {
  acuan = tanggal === null ? hariIniWIB() : tanggal;
  baris = mentah.filter(function (a) { return Date.parse(a[6] + 'T00:00:00Z') <= acuan; }).map(bentuk);
}

function nilai(b, k) { return k === 'status' ? b.status.charAt(0) : String(b[k]); }
function lolos(b, k) { return !pilih[k] || pilih[k].has(nilai(b, k)); }
/* Pilihan bertingkat: isi tiap dropdown mengikuti filter di kirinya. */
function opsi(k) {
  var i = FILTER.findIndex(function (f) { return f[0] === k; }), atas = FILTER.slice(0, i), ada = new Set();
  baris.forEach(function (b) { if (atas.every(function (f) { return lolos(b, f[0]); })) { ada.add(nilai(b, k)); } });
  ada.delete('');
  return Array.from(ada).sort(function (a, b) { return a.localeCompare(b, 'id', {numeric: true}); });
}
function rapikan() {   // pilihan yang tidak ada lagi di tingkat bawah dibuang; bila habis kembali ke semua
  FILTER.forEach(function (f) {
    var k = f[0]; if (!pilih[k]) { return; }
    var o = opsi(k), s = new Set(o.filter(function (v) { return pilih[k].has(v); }));
    pilih[k] = s.size && s.size < o.length ? s : null;
  });
}
var label = function (k, v) { return (NAMA[k] && NAMA[k][v]) || (k === 'filial' ? 'F' + v : v); };

function filterHtml() {
  var ada = tanggal !== null || FILTER.some(function (f) { return pilih[f[0]]; });
  return FILTER.map(function (f) {
    var k = f[0], s = pilih[k], teks = !s ? 'Semua' : s.size === 1 ? label(k, Array.from(s)[0]) : s.size + ' dipilih';
    return '<div class="fg"><label>' + f[1] + '</label><button class="pilih' + (s ? ' on' : '') + '" data-filter="' + k + '" aria-haspopup="listbox"><span>' + teks + '</span>' + ic('chevron-down', '#4F6B67', 10) + '</button></div>';
  }).join('') + '<button class="rs" id="reset"' + (ada ? '' : ' disabled') + '>' + ic('rotate-left', 'currentColor', 11) + ' Reset</button>' +
    '<div class="fg"><label>Tanggal</label><button class="pilih tgl' + (tanggal !== null ? ' on' : '') + '" data-tanggal aria-haspopup="dialog"><span>' + (dari !== null ? teksTgl(dari) + ' – ' + teksTgl(acuan) : tanggal === null ? 'Hari ini' : teksTgl(tanggal)) + '</span>' + ic('calendar', '#0E7C7B', 11) + '</button></div>';
}

function dua(n) { return ('0' + n).slice(-2); }
function teksTgl(t) { var d = new Date(t); return dua(d.getUTCDate()) + '/' + dua(d.getUTCMonth() + 1) + '/' + d.getUTCFullYear(); }
/* ---------- kalender satu tanggal ---------- */
var kal = null, BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
function tutupKal() { if (kal) { kal.el.remove(); kal = null; } }
function bukaKal(tombol) {
  if (kal) { tutupKal(); return; }
  tutupPop();
  var el = document.createElement('div'), d = new Date(acuan), r = tombol.getBoundingClientRect();
  el.id = 'kal'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Pilih tanggal');
  document.body.appendChild(el);
  el.style.left = Math.max(8, Math.min(r.left, innerWidth - 272)) + 'px'; el.style.top = (r.bottom + 6) + 'px';
  kal = {el: el, y: d.getUTCFullYear(), m: d.getUTCMonth(), awal: null};   // awal = klik pertama, menunggu klik kedua
  isiKal();
}
function isiKal() {
  var awal = (new Date(Date.UTC(kal.y, kal.m, 1)).getUTCDay() + 6) % 7, n = new Date(Date.UTC(kal.y, kal.m + 1, 0)).getUTCDate(), ini = hariIniWIB(), h = '';
  ['Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb', 'Mg'].forEach(function (x) { h += '<span>' + x + '</span>'; });
  for (var i = 0; i < awal; i++) { h += '<span></span>'; }
  for (var t = 1; t <= n; t++) { var v = Date.UTC(kal.y, kal.m, t); h += '<button data-hari="' + v + '" class="' + (v === acuan || v === dari ? 'on' : dari !== null && v > dari && v < acuan ? 'antara' : v === ini ? 'kini' : '') + '">' + t + '</button>'; }
  kal.el.innerHTML = '<div class="kb2"><button data-geser="-1" aria-label="Bulan sebelumnya">‹</button><span>' + BULAN[kal.m] + ' ' + kal.y + '</span><button data-geser="1" aria-label="Bulan berikutnya">›</button></div><div class="gr7">' + h + '</div><div class="ptj">' + (kal.awal === null ? 'Klik satu tanggal, atau dua tanggal untuk rentang.' : 'Klik tanggal lain untuk membuat rentang.') + '</div><button class="ki" data-hari="">Hari ini</button>';
}
function pakaiTanggal(akhir, mulai) {
  dari = mulai === undefined ? null : mulai;
  tanggal = akhir === null || (akhir === hariIniWIB() && dari === null) ? null : akhir;
  hitungBaris(); ubahFilter();
}
/* Klik pertama memilih satu tanggal; klik tanggal lain sesudahnya membentuk rentang. */
function pilihHari(v) {
  if (v === null) { tutupKal(); pakaiTanggal(null); return; }
  if (kal.awal !== null && kal.awal !== v) { var a = kal.awal; tutupKal(); pakaiTanggal(Math.max(a, v), Math.min(a, v)); return; }
  if (kal.awal === v) { tutupKal(); return; }
  kal.awal = v; pakaiTanggal(v); isiKal();
}

/* ---------- dropdown yang bisa diketik ---------- */
var pop = null;
function tutupPop() { if (pop) { pop.el.remove(); pop = null; } }
function bukaPop(k, tombol) {
  if (pop && pop.k === k) { tutupPop(); return; }
  tutupPop();
  var el = document.createElement('div'); el.id = 'pil';
  el.innerHTML = '<input type="search" placeholder="Ketik untuk mencari…" aria-label="Cari"><div class="aksi"><button data-semua>Semua</button><button data-selesai>Selesai</button></div><div class="daftar" role="listbox"></div>';
  document.body.appendChild(el);
  var r = tombol.getBoundingClientRect();
  el.style.left = Math.max(8, Math.min(r.left, innerWidth - 276)) + 'px'; el.style.top = (r.bottom + 6) + 'px';
  pop = {el: el, k: k};
  var cari = el.querySelector('input');
  cari.oninput = isiPop;
  cari.onkeydown = function (e) { if (e.key === 'Enter') { var o = el.querySelector('.o'); if (o) { hanya(o.dataset.v); } } };
  isiPop(); cari.focus();
}
function isiPop() {
  var k = pop.k, q = pop.el.querySelector('input').value.trim().toLowerCase(), o = opsi(k).filter(function (v) { return label(k, v).toLowerCase().indexOf(q) >= 0; });
  pop.el.querySelector('.daftar').innerHTML = o.length ? o.map(function (v) {
    return '<div class="o" role="option" data-v="' + E(v) + '"><input type="checkbox"' + (!pilih[k] || pilih[k].has(v) ? ' checked' : '') + '><span>' + label(k, v) + '</span></div>';
  }).join('') : '<div class="kosong">Tidak ada pilihan.</div>';
}
function hanya(v) { pilih[pop.k] = new Set([v]); tutupPop(); ubahFilter(); }
function centang(v, on) {
  var k = pop.k, semua = opsi(k), s = new Set(pilih[k] || semua);
  if (on) { s.add(v); } else { s.delete(v); }
  pilih[k] = s.size && s.size < semua.length ? s : null;
  ubahFilter(); isiPop();
}
document.addEventListener('click', function (e) {
  var t = e.target, x;
  if (pop && t.closest('#pil')) {
    if (t.closest('[data-semua]')) { pilih[pop.k] = null; ubahFilter(); isiPop(); }
    else if (t.closest('[data-selesai]')) { tutupPop(); }
    else if ((x = t.closest('.o'))) { if (t.tagName === 'INPUT') { centang(x.dataset.v, t.checked); } else { hanya(x.dataset.v); } }
    return;
  }
  if (kal && t.closest('#kal')) {
    if ((x = t.closest('[data-geser]'))) { var dt = new Date(Date.UTC(kal.y, kal.m + +x.dataset.geser, 1)); kal.y = dt.getUTCFullYear(); kal.m = dt.getUTCMonth(); isiKal(); }
    else if ((x = t.closest('[data-hari]'))) { pilihHari(x.dataset.hari ? +x.dataset.hari : null); }
    return;
  }
  if ((x = t.closest('[data-tanggal]'))) { bukaKal(x); return; }
  tutupKal();
  if ((x = t.closest('[data-filter]'))) { bukaPop(x.dataset.filter, x); return; }
  tutupPop();
  if (t.closest('#reset')) { Object.keys(pilih).forEach(function (k) { pilih[k] = null; }); pakaiTanggal(null); return; }
  if (t.closest('#sinkron')) { muat(true); return; }
  if (t.closest('#ham')) { document.body.classList.toggle('kecil'); return; }
  var pp = document.getElementById('pPop');
  if (t.closest('#hProf')) { if (pp) { pp.hidden = !pp.hidden; } return; }
  if (t.closest('[data-keluar]')) { window.WEB.hapusSesi(); location.reload(); return; }
  if (pp && !t.closest('#pPop')) { pp.hidden = true; }
});
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { tutupKal(); tutupPop(); var pp = document.getElementById('pPop'); if (pp) { pp.hidden = true; } } });

/* ---------- gambar ---------- */
function ubahFilter() { rapikan(); gambar(); }
function inisial(n) { return String(n || '?').split(/\s+/).slice(0, 2).map(function (x) { return x.charAt(0); }).join('').toUpperCase(); }
function gambar() {
  var l = baris.filter(function (b) { return FILTER.every(function (f) { return lolos(b, f[0]); }); });
  var lNS = pilih.status ? baris.filter(function (b) { return FILTER.every(function (f) { return f[0] === 'status' || lolos(b, f[0]); }); }) : l;
  var tgl = new Date(acuan), s = window.HITUNG.ringkasan(l, tgl), sNS = lNS === l ? s : window.HITUNG.ringkasan(lNS, tgl);
  var pr = info.profil || {}, dv = info.developer || {};
  // Dalam rentang, Summary dan Insight hanya menghitung cup yang diintroduksi sejak tanggal awal.
  var sP = dari === null ? sNS : window.HITUNG.ringkasan(lNS.filter(function (b) { return +b.intro >= dari; }), tgl);
  var r = window.DASBOR_SUSUN({
    s: s, sNS: sNS, sP: sP, dari: dari, acuan: acuan, logo: LOGO, lingkungan: window.TEMPS_CONFIG.MODE_WEB === 'PRODUKSI' ? 'TEMPS' : 'lingkungan uji',
    tanggal: teksTgl(acuan), tgl: tanggal, depan: acuan > hariIniWIB(),
    profil: '<span><b>' + E(pr.panggilan || pr.nama) + '</b><small>' + E(pr.jabatan) + '</small></span><span class="av">' + E(inisial(pr.nama)) + '</span>',
    kaki: 'Developed by:<b>' + E(dv.nama) + '</b>' + [dv.jabatan, dv.departemen, dv.group, dv.perusahaan].filter(Boolean).map(E).join('<br>')
  });
  var y = scrollY;
  akar.innerHTML = r.html + '<div id="pPop" hidden role="dialog" aria-label="Profil"><div class="pid"><span class="av">' + E(inisial(pr.nama)) + '</span><div><b>' + E(pr.nama) + '</b><span>' + E(pr.jabatan) + '</span></div></div><a href="/">Buka TEMPS</a><button class="keluar" data-keluar>Keluar</button></div>';
  document.getElementById('filter').innerHTML = filterHtml();
  window.DASBOR_PASANG(r, acuan);
  scrollTo(scrollX, y);
}

/* ---------- muat ---------- */
function tengah(judul, isi, tombol) {
  akar.innerHTML = '<div class="tengah"><img src="' + LOGO + '" alt=""><h1>' + judul + '</h1><p>' + isi + '</p>' + tombol + '</div>';
}
function kerangka() { akar.innerHTML = '<div class="kr" aria-label="Memuat">' + '<i class="l"></i><i></i><i></i><i></i><i></i><i class="t"></i><i class="t"></i><i class="t"></i><i class="t"></i><i class="p"></i><i class="p"></i></div>'; }
var MASUK = '<a href="/">Masuk di TEMPS</a><button onclick="location.reload()">Coba lagi</button>';
async function muat(segar) {
  if (sedang) { return; }
  sedang = true;
  var tombol = document.getElementById('sinkron'); if (tombol) { tombol.classList.add('putar'); }
  if (!mentah.length) { kerangka(); }
  try {
    var token = await window.WEB.tokenSesi();
    if (!token) { tengah('Masuk dulu', E(window.WEB.alasanKeluar || 'Dashboard memakai akun TEMPS. Masuk di TEMPS, lalu buka halaman ini lagi.'), MASUK); return; }
    var j = await window.WEB.api('dasbor_data', {segar: segar ? 1 : 0}, token, {ulang: true});
    if (j.kode_hasil !== 'OK') {
      var alasan = (j.data && j.data.alasan) || j.kode_hasil;
      if (alasan === 'aksi tidak dikenal') { alasan = 'Server uji belum diperbarui untuk Dashboard.'; }
      if (j.kode_hasil === 'TOKEN_KADALUWARSA') { window.WEB.hapusSesi(); alasan = 'Sesi berakhir. Silakan masuk lagi.'; }
      if (mentah.length) { alert(alasan); return; }
      tengah('Belum bisa dimuat', E(alasan), MASUK); return;
    }
    info = j.data; mentah = j.data.cup; hitungBaris(); rapikan(); tutupPop(); tutupKal(); gambar();
  } catch (e) {
    if (mentah.length) { alert('Gagal sinkron: ' + e.message); } else { tengah('Belum bisa dimuat', E(e.message), MASUK); }
  } finally {
    sedang = false;
    var t = document.getElementById('sinkron'); if (t) { t.classList.remove('putar'); }
  }
}
muat(false);
})();
