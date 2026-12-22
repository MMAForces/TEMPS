/* TEMPS-Web | js/app/02-cache-menu.js | dipecah dari Index.html v860 (baris 3107-3186) | Web 861 | 7 Des 2026 */
/* ---------- CH-117: cache persisten data menu (IndexedDB 'temps_cache'/'kv'; kunci per akun dan mode) ----------
   Hanya bacaan menu yang aman (daftar CP_BOLEH) disimpan di browser; skor, peringkat, asesmen Peer, Final/Reveal, absensi waktu nyata, audit dan menu Administrator
   hanya di memori. Masa berlaku 12 jam; dibuang saat keluar, akun lain masuk, sesi tidak sah/akun tidak aktif, dan VERSI_ANTARMUKA berubah. */
var CP = {ttl: 43200000, maks: 12000000, tm: 0};
var CP_BOLEH = /^(beranda|tim_saya|pendamping_daftar|struktur_tim|profil_saya|profil_opsi|arsip_saya|kebijakan_privasi|rkh_ringkasan|rkh_pengingat_saya|rkh_kalender|rkh_alur|task_daftar|task_opsi|task_detail|proyek_daftar|proyek_repo_daftar|proyek_detail|proyek_rencana|proyek_menunggu|proyek_laporan_info|proyek_lampiran_daftar|sub_daftar|sub_lihat|jadwal_lihat|jadwal_tim_daftar|tt_saya|tt_antrean|titik_daftar|ta_katalog|ta_staff_daftar|titik_staff_daftar|lok_daftar|rkgen_lihat|tindak_daftar|rkh_lihat|ta_usulan_daftar|kor_lihat|skor_lihat|skor_tabel_lihat|peringkat_tabel_lihat|peringkat_lihat|lencana_lihat|nilai_peer_lihat|nilai_staff_lihat|ci_lihat|kh_tim|kh_riwayat|kehadiran_bulan_saya|kh_log_tim|tindakan_hitung|pending_hitung|sertifikat_daftar|sertifikat_bulanan_daftar|sertifikat_semua_daftar_staff|sertifikat_riwayat_semua|sertifikat_saya|sertifikat_saya_daftar|raport_bulanan_saya|arsip_kerja_saya)$/;   // Index 511: kehadiran (hanya hari ini, lihat cpHariIni) dan angka badge ikut disimpan, tampil dari cache lalu disegarkan senyap. Index 488 (disetujui pemilik 20 Nov): skor, peringkat, lencana, dan isian asesmen sendiri ikut disimpan; Tinjau Peer, Kepatuhan, Final/Reveal, audit, Administrator tetap hanya di memori
/* Index 511: kehadiran (ci_lihat, kh_tim) hanya berlaku untuk TANGGAL HARI INI: tidak disimpan/dipulihkan/dipakai bila tanggalnya lain, atau bila sudah ditandai wajib-baca (setelah Clock in / penulisan) */
function cpHariIni(x) { var a = x.a || ''; if (a !== 'ci_lihat' && a !== 'kh_tim') { return true; } if (x.wajib) { return false; } var d = x.r && x.r.data; return !!(d && d.tanggal === rkIsoHariIni()); }
function cpKunci() { return SAYA && SAYA.email && (SAYA.status === 'ACTIVE' || SAYA.status === 'INACTIVE') ? 'data|' + String(SAYA.email).toLowerCase() + '|' + MODE : ''; }
function cpSimpanTunda() { if (!cpKunci() || CP.tm) { return; } CP.tm = setTimeout(function () { CP.tm = 0; cpSimpan(); }, 2500); }   // Index 484: batasi tiap 2,5 dtk (bukan tunda ulang); sebelumnya pra-muat yang terus berdatangan menunda penyimpanan tanpa henti
(function () {   // simpan juga saat halaman ditutup/dimuat ulang/disembunyikan, supaya muat ulang (Ctrl+F5) langsung dapat cache
  var s = function () { try { cpSimpan(); fotoCacheSimpan(); } catch (e) {} };
  window.addEventListener('pagehide', s); document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') { s(); } });
})();
function cpSimpan() {
  var kunci = cpKunci(); if (!kunci || !TOKEN || IDENT.tunggu) { return; }   // Index 492: Masuk instan: data tidak disimpan sebelum akun terverifikasi server
  var pfx = MODE + '|', arr = [], e = {}, uk = 0;
  Object.keys(CA).forEach(function (k) { var x = CA[k]; if (k.indexOf(pfx) === 0 && x && x.r && x.r.kode_hasil === 'OK' && CP_BOLEH.test(x.a || '') && cpHariIni(x)) { arr.push([k, x]); } });   // Index 485: tidak lagi bergantung pada t/wajib (penulisan apa pun mengosongkan t sehingga entri tidak pernah tersimpan)
  var pr = function (a) { return /^(beranda|profil_saya|profil_opsi|tim_saya|pendamping_daftar|struktur_tim|kebijakan_privasi|rkh_ringkasan|rkh_pengingat_saya|rkh_kalender|rkh_alur|tt_saya|tt_antrean|titik_daftar|arsip_saya|ci_lihat|kh_tim|tindakan_hitung|pending_hitung)$/.test(a) ? 0 : /^(task_|proyek_|sub_|jadwal_|kh_|kor_|ta_usulan|rkh_lihat)/.test(a) ? 1 : 2; };   // Index 487: bila melebihi kapasitas, yang sering dibuka lebih dulu dipertahankan (bukan yang terbaru)
  arr.sort(function (p, q) { return (pr(p[1].a) - pr(q[1].a)) || ((q[1].tc || q[1].t || 0) - (p[1].tc || p[1].t || 0)); });
  arr.forEach(function (p) { var x = p[1], n = x._n; if (!n || x._nr !== x.r) { try { n = JSON.stringify(x.r).length; } catch (e0) { return; } x._n = n; x._nr = x.r; } if (uk + n > CP.maks) { return; } uk += n; e[p[0]] = {r: x.r, t: x.tc || x.t || Date.now(), a: x.a}; });   // ukuran dihitung sekali per data (tidak diulang tiap simpan)
  var rk = null;   // Index 486: rencana kerja harian (keadaan menu RKH sendiri, bukan lewat CA) ikut disimpan supaya menu RKH langsung tampil setelah muat ulang
  try {
    if (typeof RK !== 'undefined' && RK && RK.cache && !rkButuhTim()) {
      var h0 = rkIsoHariIni(), dari = rkGeser(h0, -RIWAYAT_PRA), c = {}, nrk = 0;
      Object.keys(RK.cache).forEach(function (t) { if (RK.cache[t] && t >= dari && nrk < 14) { c[t] = {d: RK.cache[t], t: (RK.tT && RK.tT[t]) || Date.now()}; nrk++; } });
      if (nrk && JSON.stringify(c).length < 1500000) { rk = {c: c, td: RK.tambahDari || {}, kal: RK.kal || null}; }
    }
  } catch (e1) { rk = null; }
  heroDb().then(function (db) { db.transaction('kv', 'readwrite').objectStore('kv').put({v: VERSI_ANTARMUKA, t: Date.now(), e: e, rk: rk}, kunci); }).catch(function () {});
}
function cpHapusSemua() {   // keluar / sesi tidak sah / akun tidak aktif
  clearTimeout(CP.tm); CP.tm = 0; clearTimeout(FOTO_TM); FOTO_TM = 0; FOTO_KECIL = {}; FOTO_MINTA = {}; FOTO_TOK = {}; FOTO_AKS = {}; FOTO_CEKT = 0;
  heroDb().then(function (db) {
    var st = db.transaction('kv', 'readwrite').objectStore('kv'), q = st.openKeyCursor();
    q.onsuccess = function () { var c = q.result; if (!c) { return; } if (String(c.key).indexOf('data|') === 0 || String(c.key).indexOf('foto|') === 0 || c.key === 'ident' || String(c.key).indexOf('inapv|') === 0) { st.delete(c.key); } c.continue(); };
  }).catch(function () {});
}
function cpBersihLain(kunci) {   // data akun lain di peramban ini dibuang
  var email = kunci.split('|')[1];
  heroDb().then(function (db) {
    var st = db.transaction('kv', 'readwrite').objectStore('kv'), q = st.openKeyCursor();
    q.onsuccess = function () { var c = q.result; if (!c) { return; } var s = String(c.key); if ((s.indexOf('data|') === 0 || s.indexOf('foto|') === 0) && s.split('|')[1] !== email) { st.delete(c.key); } c.continue(); };
  }).catch(function () {});
}
async function cpMuat() {   // isi CA dari browser (dianggap basi: layar tampil seketika lalu disinkron senyap di latar)
  var kunci = cpKunci(); if (!kunci) { return; }
  fotoCacheMuat();
  try {
    cpBersihLain(kunci);
    var j = await Promise.race([heroDb().then(function (db) { return new Promise(function (ok) { var r = db.transaction('kv', 'readonly').objectStore('kv').get(kunci); r.onsuccess = function () { ok(r.result || null); }; r.onerror = function () { ok(null); }; }); }), tunda(1500).then(function () { return null; })]);
    if (!j) { return; }
    if (j.v !== VERSI_ANTARMUKA) { heroDb().then(function (db) { db.transaction('kv', 'readwrite').objectStore('kv').delete(kunci); }).catch(function () {}); return; }
    var now = Date.now(), pfx = MODE + '|';
    Object.keys(j.e || {}).forEach(function (k) {
      var x = j.e[k]; if (k.indexOf(pfx) !== 0 || !x || !x.r || x.r.kode_hasil !== 'OK' || !CP_BOLEH.test(x.a || '') || now - x.t > CP.ttl || !cpHariIni(x)) { return; }
      if (!CA[k]) { CA[k] = {r: x.r, t: 0, tc: x.t, a: x.a}; }   // t: 0 = dianggap basi: tampil seketika lalu disinkron senyap sekali
    });
    try { await inaPvMuat(); } catch (e4) {}   // Web 997: gambar pratinjau dokumen (akun Inactive)
    try { tndDariCache(); } catch (e3) {}   // Index 511: angka badge dari cache, disegarkan senyap setelahnya
    try {   // RKH: isi cache menu RKH dari browser; RK.tT dibiarkan kosong = dianggap basi, jadi tampil seketika lalu dibaca ulang dari server di latar
      if (j.rk && j.rk.c && !rkButuhTim()) {
        Object.keys(j.rk.c).forEach(function (t) { var x = j.rk.c[t]; if (x && x.d && now - x.t <= CP.ttl && !RK.cache[t]) { RK.cache[t] = x.d; } });
        Object.keys(j.rk.td || {}).forEach(function (t) { if (!RK.tambahDari[t] && RK.cache[j.rk.td[t]]) { RK.tambahDari[t] = j.rk.td[t]; } });
        if (!RK.kal && j.rk.kal) { RK.kal = j.rk.kal; }
      }
    } catch (e2) {}
  } catch (e) {}
}
function sinkTampil(st) {
  var w = el('hSyncW'), t = el('hSyncT'); if (!w) { return; }
  clearTimeout(SYNC.tm); w.classList.toggle('sync-on', st === 'jalan'); w.classList.toggle('sync-ok', st === 'selesai'); w.classList.toggle('sync-gagal', st === 'gagal');
  t.textContent = st === 'jalan' ? 'Syncing…' : st === 'selesai' ? 'Synced' : st === 'gagal' ? 'Sync gagal' : '';
  var pk = el('pkSyncT'); if (pk) { pk.textContent = t.textContent; pk.parentNode.classList.toggle('sync-on', st === 'jalan'); }
  if (st === 'selesai' || st === 'gagal') { SYNC.tm = setTimeout(function () { w.classList.remove('sync-ok', 'sync-gagal'); t.textContent = ''; }, st === 'selesai' ? 3200 : 4500); }
}
var SYNC_LT = null;   // CH-179: data pra-muat yang ternyata berbeda menggambar ulang layar aktif sekali (ditahan 1,5 dtk), tanpa memutar indikator
function sinkLatarBeda() {
  clearTimeout(SYNC_LT);
  SYNC_LT = setTimeout(function () { if (SEGAR_JALAN) { return; } if (SYNC.n > 0) { SYNC.beda = true; } else { segarTampilan(); } }, 1500);
}
function sinkMulai() { SYNC.n++; if (SYNC.n === 1) { SYNC.beda = false; SYNC.gagal = false; sinkTampil('jalan'); } }
function sinkSelesai(ok) {
  if (!ok) { SYNC.gagal = true; } SYNC.n = Math.max(0, SYNC.n - 1); if (SYNC.n > 0) { return; }
  if (SYNC.gagal) { sinkTampil('gagal'); return; }
  sinkTampil('selesai'); if (SYNC.beda) { SYNC.beda = false; segarTampilan(); }   // tampilan baru diperbarui setelah semua data tersinkron
}
