/* TEMPS-Web | js/app/07-masuk-sambutan.js | dipecah dari Index.html v860 (baris 6070-6343) | Web 861 | 7 Des 2026 */
/* ---------- Index 492: "Masuk instan" (disetujui pemilik 20 Nov 2026) ----------
   Identitas akun dari pemeriksaan terakhir yang berhasil (nama, peran, mode, status) disimpan di IndexedDB (kunci 'ident') paling lama 2 jam sejak login penuh terakhir.
   Selama masih berlaku, layar sambutan tampil seketika dari identitas itu; token dan pemeriksaan akun (siapa_saya) berjalan di latar dan menjadi penentu:
   akun lain / tidak aktif / peran berubah -> identitas dibuang dan halaman dimuat ulang lewat jalur penuh. Data menu tidak disimpan sebelum akun terverifikasi.
   Setelah 2 jam, layar sambutan menarik data penuh lagi dan menyimpan identitas baru. Dibuang saat keluar, sesi tidak sah, akun tidak aktif, dan versi antarmuka berganti. */
var IDENT = {kunci: 'ident', ttl: 7200000, tok: null, tokSiap: false, aktif: false, tunggu: false};
function identitasBaca() {
  return Promise.race([
    heroDb().then(function (db) { return new Promise(function (ok) { var r = db.transaction('kv', 'readonly').objectStore('kv').get(IDENT.kunci); r.onsuccess = function () { ok(r.result || null); }; r.onerror = function () { ok(null); }; }); }).catch(function () { return null; }),
    tunda(800).then(function () { return null; })
  ]).then(function (j) {
    if (!j || j.v !== VERSI_ANTARMUKA || !j.d || (j.d.status !== 'ACTIVE' && j.d.status !== 'INACTIVE') || !j.d.email || !(j.tl > 0)) { return null; }
    var u = Date.now() - j.tl; if (u > IDENT.ttl || u < -60000) { return null; }
    if (j.d.perlu_profil && j.d.perlu_profil.length) { return null; }
    return j;
  });
}
function identitasSimpan(d, tl) { heroDb().then(function (db) { db.transaction('kv', 'readwrite').objectStore('kv').put({v: VERSI_ANTARMUKA, tl: tl || Date.now(), d: d}, IDENT.kunci); }).catch(function () {}); }
function identitasHapus() { heroDb().then(function (db) { db.transaction('kv', 'readwrite').objectStore('kv').delete(IDENT.kunci); }).catch(function () {}); }
/* Index 493: animasi bar sekilas (~1 detik) pada Masuk instan, supaya terkesan memuat cepat. Berjalan paralel dengan pemuatan cache dan token; layar mundur bila tab tersembunyi / gerak dikurangi. */
function mlInstan() {
  return new Promise(function (ok) {
    mlHenti(); MLQ.gen++; MLQ.q = []; MLQ.jalan = false; MLQ.tunggu = [];
    var m = document.querySelector('#vMuat .ml'), t = el('muatTeks'), b = el('mlIsi');
    if (m) { m.classList.remove('ml-pergi'); }
    if (b && b.parentNode) { b.parentNode.classList.remove('siap'); }
    if (t) { t.classList.remove('ml-out', 'ml-in', 'ml-siap'); t.textContent = tt('Memuat aplikasi…'); }
    ML_PINDAH = false;
    if (mlKurang() || document.hidden) { setTimeout(ok, 150); return; }
    if (b) { b.style.transition = 'none'; b.style.width = '0'; void b.offsetWidth; b.style.transition = 'width .5s cubic-bezier(.22,.8,.3,1)'; b.style.width = '100%'; }
    setTimeout(function () { if (t) { mlSiapEfek(t); } }, 480);
    setTimeout(function () { if (m) { m.classList.add('ml-pergi'); } ML_PINDAH = true; }, 780);
    setTimeout(function () { if (b) { b.style.transition = ''; } ok(); }, 1010);
  });
}
async function masukInstan(j) {
  IDENT.aktif = true; IDENT.tunggu = true; IDENT.tokSiap = false;
  SAYA = j.d; MODE_SISTEM = SAYA.mode_sistem; var ina = SAYA.status === 'INACTIVE'; MODE = ina ? '' : modeAwal();   // Web 997: akun Inactive (data tetap) juga masuk instan
  IDENT.tok = segarkanToken(true); IDENT.tok.catch(function () {});   // token berjalan paralel dengan animasi dan pemuatan cache
  var lewat = sambutanJedaAktif();   // Web 910: dalam 30 menit, pembuka (foto & bar) dilewati
  var an = (lewat || ina) ? Promise.resolve() : mlInstan();
  if (!lewat && !ina) { await heroDariCache(); }
  await cpMuat();
  instanLanjut(j.tl);   // setelah cache dimuat (agar penyimpanan tidak menimpa cache dengan data kosong)
  await an;
  if (el('vMuat') && !el('vMuat').hidden) { if (ina) { masukInactive(); } else { sambutanAtauLangsung(); } }   // bila pemeriksaan di latar sudah menampilkan layar lain (galat/pendaftaran), jangan ditimpa
}
async function instanLanjut(tl) {
  var app = function () { var a = el('vApp'); return !!a && !a.hidden; };
  try {
    await IDENT.tok; IDENT.tokSiap = true;
    if (SAYA.status === 'INACTIVE') { setTimeout(function () { try { praSemua(false); } catch (e) {} }, 100); } else { heroMuat(); praMuatProfil(); sapaLandingSegar(); setTimeout(function () { try { praSemua(false); } catch (e) {} }, 250); }
    var r = await panggil('siapa_saya', {ringan: 1}), d = r && r.data;
    if (r.kode_hasil === 'PERLU_MUAT_ULANG') { identitasHapus(); if (!app()) { tampilStatus({status: 'GALAT', ket: 'Versi aplikasi lama. Muat ulang halaman.'}); } return; }
    if (r.kode_hasil !== 'OK' || !d) { if (!app() && r.kode_hasil !== 'TOKEN_KADALUWARSA') { tampilStatus({status: 'GALAT', ket: r.kode_hasil + ' ' + JSON.stringify(r.data)}); } return; }
    var sama = String(d.email || '').toLowerCase() === String(SAYA.email || '').toLowerCase();
    if (d.status !== SAYA.status || !sama) { identitasHapus(); cpHapusSemua(); location.reload(); return; }   // akun lain atau tidak aktif: jalur penuh
    if (d.perlu_profil && d.perlu_profil.length) { identitasHapus(); if (!app()) { location.reload(); } return; }   // wajib lengkapi profil: jalur penuh bila belum masuk aplikasi
    var beda = JSON.stringify([SAYA.roles, SAYA.mode_boleh, SAYA.mode_awal]) !== JSON.stringify([d.roles, d.mode_boleh, d.mode_awal]), namaBeda = SAYA.nama !== d.nama;
    identitasSimpan(d, tl);   // tl lama dipertahankan: batas 2 jam dihitung dari login penuh terakhir
    Object.keys(d).forEach(function (k) { SAYA[k] = d[k]; }); MODE_SISTEM = SAYA.mode_sistem;
    IDENT.tunggu = false; cpSimpanTunda();
    if (SAYA.status === 'INACTIVE') { if ((beda || namaBeda) && app()) { location.reload(); } return; }
    if (beda) { if (app()) { location.reload(); } else { MODE = modeAwal(); tampilSambutan(); } }
    else if (namaBeda && !app()) { tampilSambutan(); }
  } catch (e) {
    var p = String(e && e.message);
    if (p.indexOf('TOKEN_TIDAK_ADA') === 0) { identitasHapus(); tampilStatus({status: 'TANPA_TOKEN', ket: p}); }
    else if (!app()) { tampilStatus({status: 'GALAT', ket: p}); }
  }
}
async function mulai() {
  try {
    var ID = await identitasBaca();
    if (ID) { try { await masukInstan(ID); return; } catch (eI) { identitasHapus(); IDENT.aktif = false; IDENT.tunggu = false; SAYA = null; MODE = ''; } }
    mlMulai();
    await heroDariCache();   // slide awal dari cache browser (bila ada) tampil dulu, sebelum server terhubung
    await segarkanToken(true);
    mlTahap(2);
    heroMuat();   // slide panel kiri dimuat paralel dengan pemeriksaan akun (tidak ditunggu)
    // pemanasan server A paralel dengan pemeriksaan akun
    panggil('ping', {}, {publik: true}).catch(function () {});
    var rP = panggil('siapa_saya', {ringan: 1}); rP.catch(function () { });   // T4.12: jumlah notifikasi menyusul lewat notif_daftar
    mlTahap(3);
    await Promise.race([HERO_SIAP, new Promise(function (ok) { setTimeout(ok, 8000); })]);   // minimal 2 foto slide awal siap dulu (maks 8 detik), baru hasil pemeriksaan akun ditampilkan
    var r = await rP;
    if (r.kode_hasil === 'OK') { await mlSiap(); } else { await mlSelesai(); }
    if (r.kode_hasil === 'PERLU_MUAT_ULANG') { el('muatKet').textContent = 'Versi aplikasi lama. Muat ulang halaman.'; return; }
    if (r.kode_hasil !== 'OK') { tampilStatus({status: 'GALAT', ket: r.kode_hasil + ' ' + JSON.stringify(r.data)}); return; }
    SAYA = r.data; MODE_SISTEM = SAYA.mode_sistem;
    if (SAYA.status !== 'ACTIVE' && SAYA.status !== 'INACTIVE') { cpHapusSemua(); }
    if (SAYA.status === 'TIDAK_TERDAFTAR') { if (SAYA.tautan_email) { tampilKlaim(); } else { tampilDaftar(); } return; }
    if (SAYA.status === 'PENDING') { tampilMenunggu(); return; }
    if (SAYA.status === 'REJECTED') { tampilDitolak(); return; }
    if (SAYA.status === 'INACTIVE') { MODE = ''; await cpMuat(); identitasSimpan(r.data, Date.now()); masukInactive(); setTimeout(function () { try { praSemua(false); } catch (e) {} }, 300); return; }
    if (SAYA.status !== 'ACTIVE') { tampilStatus(SAYA); return; }
    MODE = modeAwal(); await cpMuat();   // CH-117: data menu terakhir dari browser, supaya menu pertama tampil seketika
    if (SAYA.perlu_profil && SAYA.perlu_profil.length) { identitasHapus(); tampilLengkapiProfil(); return; }
    identitasSimpan(r.data, Date.now());   // Index 492: Masuk instan: identitas tersimpan 2 jam sejak login penuh ini
    sambutanAtauLangsung();
  } catch (e) {
    var p = String(e.message);
    if (p.indexOf('TOKEN_TIDAK_ADA') === 0) tampilStatus({status: 'TANPA_TOKEN', ket: p});
    else tampilStatus({status: 'GALAT', ket: p});
  }
}

function mulaiUlang() { lihat('vMuat'); mulai(); }
function tampilStatus(s) {
  if (s && s.status === 'TANPA_TOKEN' && window.WEB && WEB.tampilMasuk) { WEB.tampilMasuk(); return; }   // WEB: belum/tidak lagi masuk -> halaman masuk
  var teks = {
    TIDAK_TERDAFTAR: ['Akun belum terdaftar', 'Email ' + esc(s.email || '') + ' belum terdaftar di TEMPS. Hubungi Administrator.'],
    PENDING: ['Menunggu persetujuan', 'Pendaftaran Anda sedang menunggu persetujuan.'],   // (kartu PENDING dirender tampilMenunggu)
    INACTIVE: ['Akun tidak aktif', 'Akun Anda tidak aktif. Hubungi Administrator.'],
    REJECTED: ['Pendaftaran ditolak', 'Pendaftaran Anda ditolak. Hubungi Administrator bila perlu.'],
    PEMELIHARAAN: ['Sistem sedang dalam pemeliharaan', 'TEMPS sedang dipelihara sebentar. Mohon coba lagi beberapa saat lagi.'],
    TANPA_TOKEN: ['Identitas Google tidak terbaca', 'Pastikan hanya satu akun Google yang aktif di browser ini (lihat panduan di bawah), lalu muat ulang. ' + esc(s.ket || '')],
    GALAT: ['Tidak dapat memeriksa akun', 'Coba muat ulang. Rincian: ' + esc(s.ket || '')]
  }[s.status] || ['Status tidak dikenal', esc(s.status)];
  el('statusIsi').innerHTML = '<h3>' + teks[0] + '</h3><p>' + teks[1] + '</p>' + (s.status === 'GALAT' ? '<button onclick="mulaiUlang()">Coba lagi</button>' : '');
  lihat('vStatus');
}

// Langkah pembuka untuk akun terdaftar (T1.27): pengguna boleh melihat slide dulu, lalu menekan "Buka TEMPS"
var SAPA_J = {id: {pagi: 'Selamat pagi', siang: 'Selamat siang', sore: 'Selamat sore', malam: 'Selamat malam'}, en: {pagi: 'Good morning', siang: 'Good afternoon', sore: 'Good afternoon', malam: 'Good evening'}};
var SAPA = {
  id: {
    pagi: ['Semoga harimu lancar. Mari mulai dari rencana yang jelas bersama tim.', 'Tim yang kompak dimulai dari kebiasaan kecil yang konsisten. Selamat memulai hari.', 'Hari baru, kesempatan baru untuk bertumbuh bersama tim.'],
    siang: ['Semoga pekerjaan hari ini berjalan lancar. Jaga ritme dan jangan lupa beristirahat.', 'Separuh hari sudah berjalan. Tim ini kuat karena kerja sama kalian.', 'Langkah yang rapi hari ini membuat laporan esok lebih tenang.'],
    sore: ['Tinggal sedikit lagi. Rapikan catatan hari ini agar esok lebih ringan.', 'Terima kasih atas kerja kerasmu hari ini bersama tim.', 'Setiap catatan hari ini adalah bukti perkembangan tim kita.'],
    malam: ['Terima kasih sudah memberi yang terbaik hari ini. Jangan lupa beristirahat.', 'Malam yang tenang untuk meninjau perjalanan tim hari ini.', 'Besok kita mulai lagi, selangkah demi selangkah bersama.']
  },
  en: {
    pagi: ['Wishing you a smooth day. Let us start with a clear plan, together with the team.', 'A close team starts with small, consistent habits. Have a great start to your day.', 'A new day, a new chance to grow together as a team.'],
    siang: ['Hope your work is going well today. Keep your rhythm and remember to rest.', 'Half the day is behind us. This team is strong because you work together.', 'Tidy steps today make tomorrow\'s reports calmer.'],
    sore: ['Almost there. Tidy up today\'s notes so tomorrow is lighter.', 'Thank you for your hard work with the team today.', 'Every note you write today is proof of our team\'s growth.'],
    malam: ['Thank you for giving your best today. Remember to rest.', 'A calm evening to look back on the team\'s journey today.', 'Tomorrow we begin again, one step at a time, together.']
  }
};
var SAPA_I = -1;
function sapaWaktu() { var j = new Date().getHours(); return (j >= 4 && j < 11) ? 'pagi' : (j < 15 && j >= 11) ? 'siang' : (j >= 15 && j < 18) ? 'sore' : 'malam'; }
// Langkah pembuka untuk akun terdaftar (T1.27/T1.28): sapaan sesuai waktu, pengguna boleh melihat slide dulu, lalu menekan "Buka TEMPS"
// Sapaan layar sambutan menyesuaikan hari Minggu/libur nasional (v323). Minggu langsung dikenali dari tanggal; nama hari libur diambil dari data Beranda (di-cache, dipakai lagi saat Beranda dibuka).
function sapaLandingLibur() {
  var t = rkIsoHariIni(), nama = '', p = t.split('-'), minggu = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])).getUTCDay() === 0;
  (SAPA_LIB || []).forEach(function (x) { if (x.tanggal === t) { nama = x.nama; } });
  if (!minggu && !nama) { return null; }
  var en = BAHASA === 'en';
  return {judul: nama && !minggu ? (en ? 'Happy holiday' : 'Selamat berlibur') : (en ? 'Happy Sunday' : 'Selamat hari Minggu'), teks: sapaLiburBuat(t, nama).teks, nama: nama};
}
var SAPA_SEGAR = false;
async function sapaLandingSegar() {   // nama hari libur belum diketahui di layar sambutan: ambil diam-diam, lalu perbarui sapaan bila memang hari libur
  if (SAPA_SEGAR || (SAPA_LIB && SAPA_LIB.length) || !SAYA || !TOKEN || SAYA.status !== 'ACTIVE') { return; }
  SAPA_SEGAR = true;
  try {
    var r = await ambil('beranda', {}, {cache: true, senyap: true});
    if (!r || r.kode_hasil !== 'OK' || !r.data) { return; }
    SAPA_D = r.data.sapa || SAPA_D; SAPA_LIB = (r.data.acara && r.data.acara.daftar) || []; SAPA_UL = (r.data.acara && r.data.acara.ultah) || [];
    if (!el('spJudul') || el('vStatus').hidden) { return; }
    var u = sapaLandingLibur(); if (!u || !u.nama) { return; }
    var b = BAHASA === 'en' ? 'en' : 'id', tg = el('spTgl'), ju = el('spJudul'), tk = el('spTeks');
    if (tg && tg.textContent.indexOf(u.nama) < 0) { tg.textContent += ' · ' + u.nama; }
    ju.textContent = u.judul + ', ' + (SAYA.nama || ''); if (tk) { tk.textContent = u.teks; }
  } catch (e) { /* abaikan: sapaan biasa tetap tampil */ } finally { SAPA_SEGAR = false; }
}
// Web 907: layar sapaan (slide, sapaan, Buka TEMPS) dilewati bila tampil terakhir kurang dari SAMBUTAN_JEDA_MENIT yang lalu (mis. di-refresh).
var SAMBUTAN_JEDA_MENIT = 30;
var SAMBUTAN_KUNCI = 'temps_sambutan_terakhir';
function sambutanJedaAktif() {
  var t = 0; try { t = Number(localStorage.getItem(SAMBUTAN_KUNCI)) || 0; } catch (e) {}
  return !!t && Date.now() - t < SAMBUTAN_JEDA_MENIT * 60000;
}
function sambutanAtauLangsung() {
  if (sambutanJedaAktif()) { masuk(); return; }
  try { localStorage.setItem(SAMBUTAN_KUNCI, String(Date.now())); } catch (e) {}
  tampilSambutan();
}
function tampilSambutan() {
  var b = BAHASA === 'en' ? 'en' : 'id', w = sapaWaktu();
  if (SAPA_I < 0) { SAPA_I = Math.floor(Math.random() * 3); }
  var modeTxt = '';
  // pesan "Anda akan masuk di Mode ..." dihapus (permintaan pemilik 31 Okt 2026)
  var tgl = new Date().toLocaleDateString(b === 'en' ? 'en-GB' : 'id-ID', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'});
  PRIVASI_BUKA = false; PRIVASI_SIBUK = false; SAPA_PANE = null; el('statusIsi').style.height = '';
  var u = sapaLandingLibur(), judul = u ? u.judul + ', ' + (SAYA.nama || '') : SAPA_J[b][w] + ', ' + (SAYA.nama || ''), teks = u ? u.teks : SAPA[b][w][SAPA_I];
  if (u && u.nama) { tgl += ' · ' + u.nama; }
  el('statusIsi').innerHTML = '<div class="sp-pane"><p class="sp-tgl" id="spTgl">' + esc(tgl) + '</p><h3 class="sp-judul" id="spJudul">' + esc(judul) + '</h3><p id="spTeks">' + esc(teks) + '</p>' + modeTxt +
    '<p class="m">' + esc(SAYA.email || '') + '</p><button id="btnBuka" onclick="masuk()">Buka TEMPS</button> <button class="s" onclick="keluar()">Keluar</button>' +
    '<p class="sp-foot"><a href="#" onclick="privasiSambutan();return false">' + (b === 'en' ? 'Privacy Policy' : 'Kebijakan Privasi') + '</a> · ' + (b === 'en' ? 'Version ' : 'Versi ') + VERSI_ANTARMUKA + '</p></div>';
  lihat('vStatus'); el('statusBantu').hidden = true;
  var bt = el('btnBuka'); if (bt) { try { bt.focus(); } catch (e) { /* abaikan */ } }
  praMuatProfil(); sapaLandingSegar();
  setTimeout(function () { praSemua(false); }, 250);   // CH-102: semua menu dipra-muat sejak layar sapaan
}
var SAPA_TINGGI = 0, SAPA_PANE = null, PRIVASI_C = null, PRIVASI_BUKA = false, PRIVASI_SIBUK = false;
// T1.53: isi kartu berganti dengan gerak "dorong" (push) ala PowerPoint; kartu diam, hanya isinya yang bergeser
function sapaDorong(paneBaru, arah, selesai) {   // arah 'maju': isi baru masuk dari kanan; 'mundur': dari kiri
  var k = el('statusIsi'), lama = k.querySelector('.sp-pane');
  var tg = k.offsetHeight; k.style.height = tg + 'px'; k.style.transition = 'height .4s cubic-bezier(.4,0,.2,1)'; void k.offsetHeight;
  k.style.height = (arah === 'maju' ? Math.max(tg, 300) : (SAPA_TINGGI || tg)) + 'px';
  paneBaru.classList.add(arah === 'maju' ? 'kanan' : 'kiri'); k.appendChild(paneBaru);
  void paneBaru.offsetWidth;
  paneBaru.classList.remove('kanan', 'kiri'); if (lama) { lama.classList.add(arah === 'maju' ? 'kiri' : 'kanan'); }
  setTimeout(function () { if (lama && lama.parentNode) { lama.parentNode.removeChild(lama); } if (selesai) { selesai(); } }, 420);
}
async function privasiSambutan() {
  if (PRIVASI_BUKA || PRIVASI_SIBUK) { return; }
  var k = el('statusIsi'); if (!k || !k.querySelector('.sp-pane')) { return; }
  PRIVASI_SIBUK = true;
  var b = BAHASA === 'en' ? 'en' : 'id';
  if (!PRIVASI_C) {
    var r = await ambil('kebijakan_privasi');
    if (r.kode_hasil !== 'OK') { PRIVASI_SIBUK = false; return; }
    PRIVASI_C = r.data.teks || {versi: '-', berlaku_dari: '-', isi: '(belum ada)'};
  }
  var t = PRIVASI_C, pn = document.createElement('div'); pn.className = 'sp-pane';
  pn.innerHTML = '<div class="pv"><div class="pv-h"><button type="button" class="s pv-back" onclick="privasiKembali()">&lsaquo; ' + (b === 'en' ? 'Back' : 'Kembali') + '</button><div><h3>' + (b === 'en' ? 'Privacy Policy' : 'Kebijakan Privasi') + '</h3><div class="m">' + (b === 'en' ? 'Version ' : 'Versi ') + esc(t.versi) + ' · ' + esc(t.berlaku_dari) + '</div></div></div><div class="pv-isi" tabindex="0">' + esc(t.isi) + '</div></div>';
  SAPA_PANE = k.querySelector('.sp-pane');
  PRIVASI_BUKA = true; SAPA_TINGGI = k.offsetHeight;
  sapaDorong(pn, 'maju', function () { PRIVASI_SIBUK = false; var bk = k.querySelector('.pv-back'); if (bk) { try { bk.focus(); } catch (e) { /* abaikan */ } } });
}
function privasiKembali() {
  if (!PRIVASI_BUKA || PRIVASI_SIBUK || !SAPA_PANE) { return; }
  var k = el('statusIsi'); PRIVASI_SIBUK = true;
  sapaDorong(SAPA_PANE, 'mundur', function () { k.style.height = ''; k.style.transition = ''; PRIVASI_BUKA = false; PRIVASI_SIBUK = false; var bt = el('btnBuka'); if (bt) { try { bt.focus(); } catch (e) { /* abaikan */ } } });
}
var PRA_SIAP = false;
var PRA_P = null;
async function praMuatProfil() {   // T1.55: kartu profil & notifikasi disiapkan sejak layar sapaan, tanpa menggambar di header
  if (PRA_SIAP || !SAYA || !TOKEN || SAYA.status !== 'ACTIVE') { return; }
  PRA_SIAP = true;
  try {
    var adaCache = !!CA[caKunci('profil_saya', {})];
    PRA_P = ambil('profil_saya', {}, {senyap: true, cache: true}); var r = await PRA_P;   // CH-117: dari cache browser bila ada (langsung siap)
    if (adaCache) { ambil('profil_saya', {}, {senyap: true, langsung: true}).then(function (rb) { if (rb && rb.kode_hasil === 'OK' && JSON.stringify(rb.data) !== JSON.stringify(PROF_C)) { PROF_C = rb.data; if (!el('vApp').hidden) { profGambarKartu(); } } }).catch(function () {}); }   // data segar menyusul diam-diam
    if (r.kode_hasil === 'OK') { PROF_C = r.data; if (r.data && r.data.foto) { var im = new Image(); im.src = r.data.foto; } if (!el('vApp').hidden) { profGambarKartu(); } }
  } catch (e) { PRA_SIAP = false; }
  notifPraMuat();
}
var MASUK_JALAN = false;
async function masuk() {   // T1.67: nama & jabatan di kartu profil dimuat dulu (maks. 6 dtk) sebelum sistem dibuka; foto boleh menyusul
  if (MASUK_JALAN) { return; }
  if (IDENT.aktif && !IDENT.tokSiap) {   // Index 492: Masuk instan: token biasanya sudah siap; bila belum, tunggu sebentar
    var b0 = el('btnBuka'), x0 = b0 ? b0.textContent : '';
    if (b0) { b0.disabled = true; b0.textContent = 'Menyiapkan…'; }
    try { await IDENT.tok; IDENT.tokSiap = true; } catch (e0) {}
    if (b0) { b0.disabled = false; b0.textContent = x0; }
    if (!TOKEN) { return; }
  }
  if (!PROF_C && SAYA && SAYA.status === 'ACTIVE') {
    var bt = el('btnBuka'), t0 = bt ? bt.textContent : '';
    if (bt) { bt.disabled = true; bt.textContent = 'Menyiapkan…'; }
    try { if (!PRA_P) { praMuatProfil(); } await Promise.race([PRA_P || Promise.resolve(), tunda(6000)]); } catch (e) {}
    if (bt) { bt.disabled = false; bt.textContent = t0; }
  }
  masukAnim();
}
function masukAnim() {   // T1.56: transisi masuk sistem: latar memudar-membesar, kartu naik-memudar, lalu isi aplikasi muncul bertahap
  if (MASUK_JALAN) { return; }
  var kurang = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches, b = document.body;
  function selesai() { masukSungguh(); b.classList.remove('lp-keluar'); if (!kurang) { b.classList.add('app-masuk'); setTimeout(function () { b.classList.remove('app-masuk'); }, 2000); } MASUK_JALAN = false; }
  if (b.classList.contains('lp') && !kurang) { MASUK_JALAN = true; b.classList.add('lp-keluar'); setTimeout(selesai, 760); return; }
  selesai();
}
function masukSungguh() {
  el('hNama').textContent = ''; el('hJudul').hidden = true;
  var sel = el('hMode'); sel.innerHTML = '';
  SAYA.mode_boleh.forEach(function (m) { var o = document.createElement('option'); o.value = m; o.textContent = m === 'ADMINISTRATOR' ? 'Mode Administrator' : 'Mode Staff'; sel.appendChild(o); });
  sel.value = MODE; sel.hidden = true;   // pilihan mode kini lewat kartu profil di header (T1.31)
  lihat('vApp'); buka('beranda'); if (window.WEB && WEB.bukaRuteAwal) { WEB.bukaRuteAwal(); } ultahPantau(); setTimeout(function () { try { praSemua(false); } catch (e) {} }, 400);
  el('hBel').hidden = false; el('hV').hidden = false; el('hSyncW').hidden = false; setLonceng(SAYA.notif_belum_dibaca || 0); if (!PRA_SIAP) { NOTIF_C = null; PROF_C = null; } profGambarKartu(); if (!PROF_C || !NOTIF_C) { setTimeout(function () { if (SAYA && TOKEN) { notifPraMuat().then(function () { if (!PROF_C) { profMuat(); } }); } }, 1500); }   // setelah layar utama mulai dimuat; berurutan, tidak berebut dengan beranda
}

function ubahMode(m) {
  try { if (el('rkPanel')) { rkPanelTutup(true); } msBuangSemua(); } catch (e) {}   // Index 521: ganti mode membuang state menu
  MODE = m; simpanLokal(kunciMode(), m); praBersih();
  try { SKP.jenis = 'MINGGU'; SKP.periode = ''; SKP.d = null; PS.wm = ''; PS.d = null; FNL.d = null; FNL.bulan = ''; SN.tab = 'nilai'; SN.p = null; SN.k = null; PN.d = null; PN.pilih = ''; LCN.d = null; LCN.wm = ''; AP.tab = 'SEMUA'; AP.h = {}; } catch (e) {}   // Web 1272: tab Performance/Asesmen/Approval dari mode lama (mis. Sertifikat) tidak ada di mode baru
  try { TK.tab = 'TASK'; TK.tabAuto = true; TK.daftar = null; TK.id = ''; TK.det = null; TK.cari = ''; TK.saring = 'SEMUA'; PJ.id = ''; PJ.det = null; PJ.ren = null; PJ.daftar = null; PJ.repo = null; PJ.milik = 'SEMUA'; } catch (e) {}   // Index 517: konteks mode baru, tab awal Task dipilih ulang
  var lanjutMode = function () { buka('beranda'); setTimeout(function () { try { praSemua(true); } catch (e) {} }, 400); };
  cpMuat().then(lanjutMode, lanjutMode);
  if (SAYA) { SAYA.mode_terakhir = m; }
  ambil('mode_simpan', {mode: m}, {senyap: true});   // diingat di server: berlaku di semua perangkat (CH-082 v1.1)
}
// Mode terakhir yang dipilih diingat per akun di peramban ini (CH-082); bila tidak ada atau tidak lagi berhak, memakai mode awal dari server
function kunciMode() { return 'temps_mode_' + String((SAYA && SAYA.email) || '').toLowerCase(); }
function modeAwal() {
  var t = SAYA.mode_terakhir || bacaLokal(kunciMode());   // server (semua perangkat) lebih dulu, lalu cadangan lokal
  return (t && SAYA.mode_boleh.indexOf(t) >= 0) ? t : SAYA.mode_awal;
}
