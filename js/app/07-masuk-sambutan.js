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
  var sapa = String(liburKalender(t).sapaan || '').replace(/[\s.!,]+$/, '');   // Web 1318: sapaan dari Kalender Kerja; tanda baca akhir dibuang karena disusul ", nama"
  return {judul: sapa ? sapa : nama && !minggu ? (en ? 'Happy holiday' : 'Selamat berlibur') : (en ? 'Happy Sunday' : 'Selamat hari Minggu'), teks: liburKalender(t).ucapan || sapaLiburBuat(t, nama).teks, nama: nama};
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

/* CH-290: Cerita Pengalaman Alumni di halaman awal (server: cerita_publik, tanpa login).
   Desktop: kartu di bawah tombol bahasa/tema, rata kanan kartu masuk, berganti seirama slide foto. HP: tautan di baris privasi, isinya di dalam kartu. */
var CR = {d: [], i: 0, buka: false, tahan: false};
var CR_JEDA = 5000;   // sama dengan jeda slide foto (heroTambah)
Object.assign(KAMUS, {'Cerita Pengalaman Alumni': 'Alumni Stories', 'Cerita Pengalaman': 'Experience Stories', 'Selengkapnya': 'Read more', 'Tutup': 'Close', 'Anonim': 'Anonymous', 'Kembali': 'Back', 'cerita': 'stories'});
function crCss() {
  var s = document.createElement('style');
  s.textContent = '#crKartu{display:none}' +
    '@media(min-width:900px){body.split #crKartu.ada{display:block}body.split:has(#vDaftar:not([hidden])) #crKartu{display:none}}' +
    '#crKartu{position:fixed;top:92px;right:46px;width:340px;max-width:calc(100vw - 80px);box-sizing:border-box;z-index:30;border-radius:24px;padding:16px 22px;overflow:auto;background:rgba(255,255,255,.76);border:1px solid rgba(255,255,255,.55);-webkit-backdrop-filter:blur(22px);backdrop-filter:blur(22px);color:var(--t);transition:width .35s cubic-bezier(.4,0,.2,1)}' +
    ':root[data-tema="gelap"] #crKartu{background:rgba(8,38,44,.72);border-color:rgba(255,255,255,.22)}' +
    '#crKartu.buka{width:560px}.cr-j{font-size:11.5px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;opacity:.65}' +
    '.cr-bb{position:relative;background:#fff;color:#12302f;border-radius:16px;padding:10px 14px;margin:9px 0 14px;text-align:left;box-shadow:0 2px 8px rgba(0,0,0,.08)}.cr-bb:after{content:"";position:absolute;left:14px;bottom:-9px;border-top:10px solid #fff;border-right:14px solid transparent}' +
    ':root[data-tema="gelap"] .cr-bb{background:#163f46;color:#eef7f6}:root[data-tema="gelap"] .cr-bb:after{border-top-color:#163f46}' +
    '.cr-s{display:flex;align-items:center;gap:10px}.cr-f{width:44px;height:44px;flex:none;border-radius:50%;object-fit:cover}' +
    '#crKartu .cr-t{margin:0;font-size:14px;line-height:1.5;white-space:pre-line;overflow-wrap:anywhere}' +
    '#crKartu:not(.buka) .cr-t{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}' +
    '#crKartu .cr-l{border:0;background:none;padding:0;margin:0;min-height:0;width:auto;box-shadow:none;font:inherit;font-size:13px;font-weight:700;color:#0E7C7B;cursor:pointer}' +
    ':root[data-tema="gelap"] #crKartu .cr-l{color:#6fd6d2}' +
    '.cr-b{display:flex;justify-content:space-between;align-items:flex-end;gap:10px;margin-top:8px}' +
    '#crKartu .cr-d{display:flex;align-items:center;gap:6px;font-size:12px}#crKartu .cr-d button{width:9px;height:9px;min-width:0;min-height:0;padding:0;margin:0;border-radius:50%;border:1px solid currentColor;background:transparent;box-shadow:none;cursor:pointer;opacity:.6}#crKartu .cr-d button.on{background:currentColor}' +
    '#crHp{position:fixed;z-index:30;box-sizing:border-box;height:36px;border-radius:999px;overflow:hidden;color:var(--t);background:rgba(255,255,255,.76);-webkit-backdrop-filter:blur(22px);backdrop-filter:blur(22px)}' +
    ':root[data-tema="gelap"] #crHp{background:rgba(8,38,44,.72)}@media(min-width:900px){#crHp{display:none!important}}body:not(.split) #crHp{display:none!important}' +
    '#crHp.buka{height:auto;display:flex;flex-direction:column;border-radius:26px;padding:12px 14px}#crHp.tindih{background:rgba(236,244,242,.97)}:root[data-tema="gelap"] #crHp.tindih{background:rgba(8,38,44,.97)}' +
    '#crHp button{border:0;background:none;margin:0;box-shadow:none;width:auto;min-width:0;min-height:0;color:inherit;font:inherit;cursor:pointer}' +
    '#crHp .cr-strip{display:flex;align-items:center;gap:8px;width:100%;height:36px;padding:0 14px 0 8px;font-size:13px;line-height:20px;text-align:left}#crHp .cr-strip .cr-f{width:22px;height:22px}' +
    '.cr-q{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cr-strip>b{font-size:17px;color:#0E7C7B}:root[data-tema="gelap"] .cr-strip>b,:root[data-tema="gelap"] #crHp .cr-nav button{color:#6fd6d2}' +
    '.cr-kep{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:9px}#crHp.buka>*{flex:none}#crHp.buka>.cr-naik{flex:0 1 auto}#crHp .cr-x{padding:2px 4px;font-size:18px;line-height:1}' +
    '#crHp .cr-bb{margin:13px 0 0;min-height:0;overflow:auto;font-size:13.5px;line-height:1.5}#crHp .cr-bb p{margin:0;white-space:pre-line;overflow-wrap:anywhere}' +
    '#crHp .cr-naik{overflow:visible;display:flex;flex-direction:column}#crHp .cr-naik p{overflow:auto;min-height:0}#crHp .cr-naik:after{bottom:auto;top:-9px;border-top:0;border-bottom:10px solid #fff}:root[data-tema="gelap"] #crHp .cr-naik:after{border-bottom-color:#163f46}' +
    '#crHp .cr-nav{display:flex;justify-content:flex-end;align-items:center;gap:6px;margin-top:6px;font-size:12px}#crHp .cr-nav button{padding:0 10px;font-size:22px;line-height:1.2;color:#0E7C7B}';
  document.head.appendChild(s);
}
function crTeks(c) { return [c.isian_1, c.isian_2].filter(Boolean).join('\n'); }
function crFoto(c) {   // foto hanya dikirim server bila penulis mengizinkan; selain itu siluet (l, p = berhijab, n)
  if (/^data:image\//.test(c.foto || '')) { return '<img class="cr-f" alt="" src="' + esc(c.foto) + '">'; }
  var G = '#4f7f7d', T = '#33605e', B = '#cfe3e1', badan = '<path d="M8 39c1-7 7-9 11-9q3 3 6 0c4 0 10 2 11 9a22 22 0 0 1-28 0z" fill="' + G + '"/>';
  var isi = c.siluet === 'p' ? '<path d="M22 6C14.6 6 10.8 11.6 10.8 19c0 7.2-.9 11.3-4.3 15.2C5 37 4 40 4 44h36c0-4-1-7-2.500-9.800-3.400-3.9-4.3-8-4.3-15.2C33.200 11.600 29.400 6 22 6z" fill="' + T + '"/><path d="M22 11.200c-4.200 0-6.700 3.300-6.700 8.100 0 4.900 3 8.700 6.700 8.700s6.700-3.800 6.700-8.700c0-4.8-2.500-8.100-6.700-8.100z" fill="#9fc4c1"/><path d="M13 27c3 5.500 7 7.500 12 7.200 3-.2 5.600-1.6 7-3.200-2 5-6.500 8-11 8-4 0-7.200-2-9.500-6z" fill="' + G + '"/>'
    : c.siluet === 'n' ? '<path d="M22 6c-8 0-12 6-12 14 0 7-1 10-3 13 4 2 9 2 12 0h6c3 2 8 2 12 0-2-3-3-6-3-13 0-8-4-14-12-14z" fill="' + T + '"/><path d="M19 23h6v9h-6z" fill="' + G + '"/>' + badan + '<ellipse cx="22" cy="19" rx="7" ry="8" fill="' + G + '"/><path d="M14.5 18c4 0 10-3 12-6 1 3 2 5 3.5 6 0-6-3-9-8-9s-7.500 3-7.500 9z" fill="' + T + '"/>'
    : '<circle cx="22" cy="18" r="8" fill="' + G + '"/>' + (c.siluet === 'l' ? '<path d="M14 16c0-9 16-10 16 0-3-1-6-2-9-4-2 2-5 3-7 4z" fill="' + T + '"/>' : '') + '<path d="M7 39c2-9 8-11 15-11s13 2 15 11a22 22 0 0 1-30 0z" fill="' + G + '"/>';
  return '<svg class="cr-f" viewBox="0 0 44 44" aria-hidden="true" style="clip-path:circle(50%)"><circle cx="22" cy="22" r="22" fill="' + B + '"/>' + isi + '</svg>';
}
function crSiapa(c) { return '<div class="cr-s">' + crFoto(c) + '<div><b>' + esc(c.nama || tt('Anonim')) + '</b><div class="m">' + esc([c.institusi, c.tahun].filter(Boolean).join(' · ')) + '</div></div></div>'; }
function crWadah() {   // kartu yang sedang tampil: memuat, atau masuk/sapaan
  var m = el('vMuat'); if (m && !m.hidden) { return m; }
  return el('vStatus').hidden ? null : el('statusIsi');
}
function crLetak() {   // rata kanan dengan kartu masuk/sapaan, dan tidak menimpanya
  var k = el('crKartu'), c = crWadah(); if (!k || !k.classList.contains('ada')) { return; }
  var r = c && c.getBoundingClientRect(); if (!r || !r.width) { k.style.maxHeight = ''; return; }
  k.style.right = Math.max(12, document.documentElement.clientWidth - r.right) + 'px';
  var ruang = r.top - 92 - 14;
  k.style.visibility = ruang < 130 ? 'hidden' : ''; k.style.maxHeight = ruang + 'px';
}
function crGambar() {
  var k = el('crKartu'), c = CR.d[CR.i]; if (!k || !c) { return; }
  var n = CR.d.length, titik = '';
  if (n > 1 && n <= 8) { titik = CR.d.map(function (x, i) { return '<button type="button" aria-label="' + (i + 1) + ' / ' + n + '"' + (i === CR.i ? ' class="on"' : '') + ' onclick="crPilih(' + i + ')"></button>'; }).join(''); }
  else if (n > 8) { titik = '<span>' + (CR.i + 1) + ' / ' + n + '</span>'; }
  k.classList.toggle('buka', CR.buka);
  k.innerHTML = '<div class="cr-j">' + esc(tt('Cerita Pengalaman Alumni')) + '</div><div class="cr-bb"><p class="cr-t">' + esc(crTeks(c)) + '</p><button type="button" class="cr-l" onclick="crBesar()" hidden>' + esc(tt(CR.buka ? 'Tutup' : 'Selengkapnya')) + '</button></div><div class="cr-b"><div>' + crSiapa(c) + '</div><div class="cr-d">' + titik + '</div></div>';
  crLetak();
  var t = k.querySelector('.cr-t'); k.querySelector('.cr-l').hidden = !CR.buka && t.scrollHeight <= t.clientHeight + 1;
}
function crPilih(i) { var g = i > CR.i ? 1 : -1; CR.i = i; CR.buka = false; crGanti(el('crKartu'), '.cr-bb,.cr-s', crGambar, g * 28, 0); }
/* Ganti cerita dengan luwes: isi lama memudar keluar, isi baru masuk, tinggi kartu mengikuti. */
function crGanti(kotak, pilih, gambar, dx, dy) {
  if (!kotak) { return; }
  if (!kotak.animate || !kotak.offsetHeight || window.matchMedia('(prefers-reduced-motion:reduce)').matches) { gambar(); return; }
  if (kotak._ganti) { return; }   // sedang keluar: gambar berikutnya sudah memakai cerita terbaru
  kotak._ganti = true;
  Array.prototype.forEach.call(kotak.querySelectorAll(pilih), function (x) { x.animate([{opacity: 1, transform: 'none'}, {opacity: 0, transform: 'translate(' + (-dx) + 'px,' + (-dy) + 'px)'}], {duration: 180, easing: 'ease-in', fill: 'forwards'}); });
  setTimeout(function () {
    kotak._ganti = false;
    var t1 = kotak.getBoundingClientRect().height; gambar(); var t2 = kotak.getBoundingClientRect().height;
    if (Math.abs(t1 - t2) > 1) { kotak.animate([{height: t1 + 'px'}, {height: t2 + 'px'}], CR_GERAK); }
    Array.prototype.forEach.call(kotak.querySelectorAll(pilih), function (x) { x.animate([{opacity: 0, transform: 'translate(' + dx + 'px,' + dy + 'px)'}, {opacity: 1, transform: 'none'}], CR_GERAK); });
  }, 180);
}
function crBesar() { CR.buka = !CR.buka; crGambar(); }
/* HP (CH-290, Web 1314): satu baris di atas kartu masuk/sapaan; diketuk melebar jadi kartu cerita. Fotonya berpindah dengan animasi. */
var CR_HP = {buka: false, x: 0};
var CR_GERAK = {duration: 380, easing: 'cubic-bezier(.4,0,.2,1)'};
function crHpIsi() {
  var h = el('crHp'), c = CR.d[CR.i]; if (!h || !c) { return; }
  var n = CR.d.length;
  h.classList.toggle('buka', CR_HP.buka);
  if (!CR_HP.buka) {
    h.innerHTML = '<button type="button" class="cr-strip" aria-expanded="false">' + crFoto(c) + '<span class="cr-q">“' + esc(crTeks(c).replace(/\s+/g, ' ')) + '”</span><b aria-hidden="true">›</b></button>';
    return;
  }
  h.innerHTML = '<div class="cr-kep"><span class="cr-j">' + esc(tt('Cerita Pengalaman Alumni')) + '</span><button type="button" class="cr-x" aria-label="' + esc(tt('Tutup')) + '">✕</button></div>' + crSiapa(c) + '<div class="cr-bb cr-naik"><p>' + esc(crTeks(c)) + '</p></div>' +
    (n > 1 ? '<div class="cr-nav"><button type="button" data-g="-1" aria-label="&lsaquo;">‹</button><span>' + (CR.i + 1) + ' / ' + n + '</span><button type="button" data-g="1" aria-label="&rsaquo;">›</button></div>' : '');
}
function crHpLetak() {
  var h = el('crHp'), c = crWadah(); if (!h) { return; }
  var r = c ? c.getBoundingClientRect() : {width: 0}, d = el('vDaftar'), t = document.querySelector('#hero .hero-t');
  var ada = window.innerWidth < 900 && document.body.classList.contains('split') && (!d || d.hidden) && r.width > 0;
  var atas = (t && t.getBoundingClientRect().height ? t.getBoundingClientRect().bottom : 70) + 8, ruang = r.top - 8 - atas, bawah = window.innerHeight - r.bottom;
  if (ada && !CR_HP.buka && ruang < 36 && bawah < 50) { ada = false; }
  h.style.display = ada ? '' : 'none';
  if (!ada) { if (CR_HP.buka) { CR_HP.buka = false; crHpIsi(); } return; }
  h.style.left = r.left + 'px'; h.style.width = r.width + 'px';
  if (!CR_HP.buka) { h.style.top = (ruang >= 36 ? r.top - 44 : r.bottom + 8) + 'px'; h.style.bottom = 'auto'; h.style.maxHeight = ''; return; }
  if (ruang >= 260) { h.style.top = 'auto'; h.style.bottom = (window.innerHeight - r.top + 8) + 'px'; h.style.maxHeight = ruang + 'px'; h.classList.remove('tindih'); }
  else { h.style.bottom = 'auto'; h.style.top = atas + 'px'; h.style.maxHeight = (window.innerHeight - atas - 12) + 'px'; h.classList.add('tindih'); }   // ruang sempit: tetap di bawah keterangan slide, menimpa kartu sebentar
}
function crHpAlih(buka) {
  var h = el('crHp'); if (!h || CR_HP.buka === buka) { return; }
  var dari = h.getBoundingClientRect(), foto = h.querySelector('.cr-f'), f1 = foto && foto.getBoundingClientRect();
  CR_HP.buka = buka; if (!buka) { h.classList.remove('tindih'); }
  crHpIsi(); crHpLetak();
  var ke = h.getBoundingClientRect(), baru = h.querySelector('.cr-f'), f2 = baru && baru.getBoundingClientRect();   // diukur sebelum animasi dimulai
  if (!h.animate || window.matchMedia('(prefers-reduced-motion:reduce)').matches) { return; }
  var awal = h.style.bottom && h.style.bottom !== 'auto' ? ke.bottom - dari.height : ke.top;   // jangkar bawah: puncaknya sudah ikut bergerak oleh tinggi
  h.animate([{height: dari.height + 'px', transform: 'translateY(' + (dari.top - awal) + 'px)', borderRadius: buka ? '18px' : '26px'}, {height: ke.height + 'px', transform: 'none', borderRadius: buka ? '26px' : '18px'}], CR_GERAK);
  if (f1 && baru) {   // selisih posisi kartu yang sedang bergerak dikurangkan agar foto berjalan lurus dari tempat lama
    var dx = f1.left - f2.left, dy = (f1.top - dari.top) - (f2.top - ke.top);
    baru.animate([{transformOrigin: '0 0', transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + (f1.width / f2.width) + ')'}, {transformOrigin: '0 0', transform: 'none'}], CR_GERAK);
  }
  Array.prototype.forEach.call(h.querySelectorAll('.cr-q,.cr-strip>b,.cr-s>div,.cr-kep,.cr-bb,.cr-nav'), function (x) { x.animate([{opacity: 0}, {opacity: 1}], {duration: 300, delay: 90, fill: 'backwards'}); });
}
function crHpGeser(g) { CR.i = (CR.i + g + CR.d.length) % CR.d.length; crGanti(el('crHp'), '.cr-s,.cr-bb', function () { crHpIsi(); crHpLetak(); }, g * 32, 0); crGambar(); }
function crHpPasang() {
  var h = document.createElement('aside'); h.id = 'crHp'; h.setAttribute('aria-label', tt('Cerita Pengalaman Alumni'));
  h.addEventListener('click', function (e) {
    if (e.target.closest('.cr-strip')) { crHpAlih(true); }
    else if (e.target.closest('.cr-x')) { crHpAlih(false); }
    else if (e.target.closest('[data-g]')) { crHpGeser(Number(e.target.closest('[data-g]').getAttribute('data-g'))); }
  });
  h.addEventListener('touchstart', function (e) { CR_HP.x = e.touches[0].clientX; }, {passive: true});
  h.addEventListener('touchend', function (e) { var dx = e.changedTouches[0].clientX - CR_HP.x; if (CR_HP.buka && CR.d.length > 1 && Math.abs(dx) > 50) { crHpGeser(dx < 0 ? 1 : -1); } }, {passive: true});
  document.addEventListener('pointerdown', function (e) { if (CR_HP.buka && !h.contains(e.target)) { crHpAlih(false); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && CR_HP.buka) { crHpAlih(false); } });
  document.body.appendChild(h);
  crHpIsi(); crHpLetak();
  window.addEventListener('resize', crHpLetak); window.addEventListener('scroll', crHpLetak, {passive: true});
  setInterval(crHpLetak, 250);
}
/* Web 1316: cerita tersimpan di peramban, jadi sudah tampil sejak layar memuat; daftar terbaru dari server menggantikannya. */
var CR_SIMPAN = 'temps_cerita';
function crPasang(daftar) {
  if (el('crKartu')) { CR.d = daftar; if (CR.i >= daftar.length) { CR.i = 0; } if (!CR.buka) { crGambar(); } if (!CR_HP.buka) { crHpIsi(); } return; }
  CR.d = daftar; CR.i = 0;
  crCss();
  var k = document.createElement('aside'); k.id = 'crKartu'; k.className = 'ada'; k.setAttribute('aria-label', tt('Cerita Pengalaman Alumni'));
  k.addEventListener('mouseenter', function () { CR.tahan = true; }); k.addEventListener('mouseleave', function () { CR.tahan = false; });
  document.body.appendChild(k);
  crGambar(); crHpPasang();
  var atur = function () { crLetak(); crHpLetak(); };
  new MutationObserver(atur).observe(el('statusIsi'), {childList: true, subtree: true});
  [el('vMuat'), el('vStatus')].forEach(function (x) { new MutationObserver(atur).observe(x, {attributes: true, attributeFilter: ['hidden']}); });
  new MutationObserver(atur).observe(document.body, {attributes: true, attributeFilter: ['class']});
  if (window.ResizeObserver) { var ro = new ResizeObserver(atur); ro.observe(el('statusIsi')); ro.observe(el('vMuat')); }
  window.addEventListener('resize', crGambar);
  CR.putar = setInterval(function () {
    var k = el('crKartu'); if (!k) { return; }
    crLetak();
    if (CR.buka || CR.tahan || CR_HP.buka || CR.d.length < 2 || k.contains(document.activeElement)) { return; }
    CR.i = (CR.i + 1) % CR.d.length;
    crGanti(k, '.cr-bb,.cr-s', crGambar, 0, 14);
    crGanti(el('crHp'), '.cr-q,.cr-strip .cr-f', crHpIsi, 0, 14);
  }, CR_JEDA);
}
async function crMuat() {
  if (!URL_A) { return; }
  var r; try { r = await panggil('cerita_publik', {}, {publik: true, senyap: true}); } catch (e) { return; }
  if (!r || r.kode_hasil !== 'OK' || !r.data || !r.data.cerita) { return; }
  var d = r.data.cerita;
  try { if (d.length) { localStorage.setItem(CR_SIMPAN, JSON.stringify(d)); } else { localStorage.removeItem(CR_SIMPAN); } } catch (e) { /* penuh atau diblokir */ }
  if (d.length) { crPasang(d); return; }
  ['crKartu', 'crHp'].forEach(function (id) { var x = el(id); if (x) { x.remove(); } }); clearInterval(CR.putar);
}
function crAwal() {
  try { var d = JSON.parse(localStorage.getItem(CR_SIMPAN) || '[]'); if (URL_A && d.length) { crPasang(d); } } catch (e) { /* abaikan */ }
  crMuat();
}
if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', crAwal); } else { crAwal(); }
