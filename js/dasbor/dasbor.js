/* TEMPS-Web | js/dasbor/dasbor.js | TEMPS Dashboard: masuk, ambil data, filter
   Data diambil sekali (aksi dasbor_data); filter dan semua hitungan berjalan di peramban. */
var VERSI_ANTARMUKA = 1328;
(function () {
'use strict';
var HARI = 864e5, BATAS = 45;
var akar = document.getElementById('akar'), baris = [], info = {}, acuan = 0, sedang = false;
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
  return {id: E(a[0]), spesies: a[1], asal: E(a[2]), parental: E(a[3]), filial: E(a[4]), wadah: E(a[5]), intro: new Date(intro), pindah: !!a[7],
    betina: a[8], jantan: a[9], feeding: String(a[10]).split('').map(function (x) { return x === '1'; }), imago: a[11] || {}, cat: a[12] || '', te: !!a[13],
    status: st, ket: h <= BATAS ? 'Aktif' : 'Nonaktif'};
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
  var ada = FILTER.some(function (f) { return pilih[f[0]]; });
  return FILTER.map(function (f) {
    var k = f[0], s = pilih[k], teks = !s ? 'Semua' : s.size === 1 ? label(k, Array.from(s)[0]) : s.size + ' dipilih';
    return '<div class="fg"><label>' + f[1] + '</label><button class="pilih' + (s ? ' on' : '') + '" data-filter="' + k + '" aria-haspopup="listbox"><span>' + teks + '</span>' + ic('chevron-down', '#4F6B67', 10) + '</button></div>';
  }).join('') + '<button class="rs" id="reset"' + (ada ? '' : ' disabled') + '>' + ic('rotate-left', 'currentColor', 11) + ' Reset</button>' +
    '<div class="fg"><label>Tanggal</label><div>Hari ini ' + ic('calendar', '#0E7C7B', 11) + '</div></div>';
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
  el.style.left = Math.max(8, Math.min(r.left + scrollX, scrollX + innerWidth - 276)) + 'px'; el.style.top = (r.bottom + scrollY + 6) + 'px';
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
  if ((x = t.closest('[data-filter]'))) { bukaPop(x.dataset.filter, x); return; }
  tutupPop();
  if (t.closest('#reset')) { Object.keys(pilih).forEach(function (k) { pilih[k] = null; }); ubahFilter(); return; }
  if (t.closest('#sinkron')) { muat(true); return; }
  if (t.closest('#ham')) { document.body.classList.toggle('kecil'); return; }
  var pp = document.getElementById('pPop');
  if (t.closest('#hProf')) { if (pp) { pp.hidden = !pp.hidden; } return; }
  if (t.closest('[data-keluar]')) { window.WEB.hapusSesi(); location.reload(); return; }
  if (pp && !t.closest('#pPop')) { pp.hidden = true; }
});
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { tutupPop(); var pp = document.getElementById('pPop'); if (pp) { pp.hidden = true; } } });

/* ---------- gambar ---------- */
function ubahFilter() { rapikan(); gambar(); }
function inisial(n) { return String(n || '?').split(/\s+/).slice(0, 2).map(function (x) { return x.charAt(0); }).join('').toUpperCase(); }
function gambar() {
  var l = baris.filter(function (b) { return FILTER.every(function (f) { return lolos(b, f[0]); }); });
  var lNS = pilih.status ? baris.filter(function (b) { return FILTER.every(function (f) { return f[0] === 'status' || lolos(b, f[0]); }); }) : l;
  var tgl = new Date(acuan), s = window.HITUNG.ringkasan(l, tgl), sNS = lNS === l ? s : window.HITUNG.ringkasan(lNS, tgl);
  var pr = info.profil || {}, dv = info.developer || {};
  var r = window.DASBOR_SUSUN({
    s: s, sNS: sNS, acuan: acuan, logo: LOGO, lingkungan: window.TEMPS_CONFIG.MODE_WEB === 'PRODUKSI' ? 'TEMPS' : 'lingkungan uji',
    tanggal: ('0' + tgl.getUTCDate()).slice(-2) + '/' + ('0' + (tgl.getUTCMonth() + 1)).slice(-2) + '/' + tgl.getUTCFullYear(),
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
  if (!baris.length) { kerangka(); }
  try {
    var token = await window.WEB.tokenSesi();
    if (!token) { tengah('Masuk dulu', E(window.WEB.alasanKeluar || 'Dashboard memakai akun TEMPS. Masuk di TEMPS, lalu buka halaman ini lagi.'), MASUK); return; }
    var j = await window.WEB.api('dasbor_data', {segar: segar ? 1 : 0}, token, {ulang: true});
    if (j.kode_hasil !== 'OK') {
      var alasan = (j.data && j.data.alasan) || j.kode_hasil;
      if (alasan === 'aksi tidak dikenal') { alasan = 'Server uji belum diperbarui untuk Dashboard.'; }
      if (j.kode_hasil === 'TOKEN_KADALUWARSA') { window.WEB.hapusSesi(); alasan = 'Sesi berakhir. Silakan masuk lagi.'; }
      if (baris.length) { alert(alasan); return; }
      tengah('Belum bisa dimuat', E(alasan), MASUK); return;
    }
    acuan = hariIniWIB(); info = j.data; baris = j.data.cup.map(bentuk); rapikan(); tutupPop(); gambar();
  } catch (e) {
    if (baris.length) { alert('Gagal sinkron: ' + e.message); } else { tengah('Belum bisa dimuat', E(e.message), MASUK); }
  } finally {
    sedang = false;
    var t = document.getElementById('sinkron'); if (t) { t.classList.remove('putar'); }
  }
}
muat(false);
})();
