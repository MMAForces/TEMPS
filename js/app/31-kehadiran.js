/* TEMPS-Web | js/app/31-kehadiran.js | dipecah dari Index.html v860 (baris 16723-16951) | Web 861 | 7 Des 2026 */
/* ===== T2.5a: Clock in (Working Member) dan kehadiran tim (Staff, Administrator, Executive) ===== */
/* Koordinat hanya hidup di memori halaman selama satu alur Clock in; tidak disimpan, tidak masuk log. */
var CI = {d: null, tim: {}, tgl: '', lok: null, ket: '', setuju: false, hasil: null, sibuk: false, tk: null, dasar: 0, t0: 0, n: 0, rwBuka: false};
var CI_STATUS = {HADIR_TEPAT_WAKTU: ['p-ok', 'Hadir tepat waktu'], HADIR_TERLAMBAT: ['p-wait', 'Hadir terlambat'], HADIR_SANGAT_TERLAMBAT: ['p-wait', 'Hadir sangat terlambat'],
  TIDAK_HADIR_TANPA_KETERANGAN: ['p-off', 'Tidak hadir tanpa keterangan'], TIDAK_TERSEDIA: ['p-off', 'Tidak tersedia'], MENUNGGU_PENGESAHAN: ['p-wait', 'Menunggu pengesahan'],
  BELUM_CLOCK_IN: ['p-wait', 'Belum Clock in'], TIDAK_DINILAI: ['p-off', 'Tidak dinilai']};
function ciNilai(n) { return n === null || n === undefined ? '—' : String(Math.round(n * 10) / 10).replace('.', ','); }
function ciSel(n) { var x = Math.round(n * 10) / 10; return (x > 0 ? '+' : x < 0 ? '−' : '±') + String(Math.abs(x)).replace('.', ','); }
function ciPill(s, mnt, ringkas) {
  var x = CI_STATUS[s] || ['p-off', s], tx = tt(x[1]) + (mnt && /^HADIR_(SANGAT_)?TERLAMBAT$/.test(s) ? ' (' + durTeks(mnt) + ')' : '');
  if (ringkas) { tx = tx.replace(/^(Hadir|Present)\s+/, ''); tx = tx.charAt(0).toUpperCase() + tx.slice(1); }
  if (!ringkas && mnt && /^HADIR_(SANGAT_)?TERLAMBAT$/.test(s)) {   // HP: teks pendek supaya pil tetap sebaris dengan label (tanpa baris kosong)
    var mr = Math.round(mnt), jm = Math.floor(mr / 60), mm = mr % 60, en = BAHASA === 'en', pd = (/SANGAT/.test(s) ? (en ? 'Very late' : 'Sangat terlambat') : (en ? 'Late' : 'Terlambat')) + ' · ' + (jm ? jm + (en ? 'h ' : 'j ') : '') + mm + (en ? 'm' : 'm');
    return '<span class="pill ' + x[0] + ' pl-dua" style="position:static"><span class="pl-p">' + esc(tx) + '</span><span class="pl-r">' + esc(pd) + '</span></span>';
  }
  return '<span class="pill ' + x[0] + '" style="position:static">' + esc(tx) + '</span>';
}
function ciInit() {
  if (!el('ciWadah')) { return; }
  if (khWm()) { ciMuat(); return; }
  if (khStaff() || rkButuhTim()) { var hi = rkIsoHariIni(); if (!CI.tgl || (CI.hari && CI.hari !== hi && CI.tgl === CI.hari)) { CI.tgl = hi; } CI.hari = hi; ciTimMuat(); }   // Index 511: tanggal berganti saat aplikasi terbuka: tanggal 'hari ini' ikut maju (pilihan tanggal lain dibiarkan)
}
/* --- Working Member --- */
/* Index 511: kartu kehadiran sendiri tampil seketika dari cache (hanya data HARI INI), lalu disegarkan senyap dari server (server tetap penentu: Clock in ganda ditolak server) */
function ciTampakSama(a, b) {   // Index 730: hanya bagian yang terlihat di kartu (riwayat 7 hari terlipat, tidak dihitung kecuali ada/tidaknya)
  try { var f = function (d) { var s = d.hari_ini || {}; return JSON.stringify([d.tanggal, d.hari_kerja, d.bisa_clock_in, d.bisa_ulang, d.jendela, s.status, s.waktu_hadir, s.nilai, s.menit_terlambat, s.lokasi_tidak_valid, !!(d.riwayat && d.riwayat.length)]); }; return f(a) === f(b); } catch (e) { return false; }
}
function ciSama(a, b) { try { var x = Object.assign({}, a), y = Object.assign({}, b); delete x._t; delete y._t; delete x.sekarang; delete y.sekarang; return JSON.stringify(x) === JSON.stringify(y); } catch (e) { return false; } }
function ciDariCache() {
  var e = CA[caKunci('ci_lihat', {})], h = rkIsoHariIni();
  if (e && !e.wajib && e.r && e.r.kode_hasil === 'OK' && e.r.data && e.r.data.tanggal === h) { var d = caSalin(e.r).data; d._t = e.tc || e.t || Date.now(); return d; }
  return null;
}
function ciSkelAbsensi() {   // Web 1077: kerangka = struktur asli kartu Absensi (menu Log Aktivitas WM): judul asli, nilai berupa kerangka
  var cel = function (ik, lb) { return '<div><span class="ci-ic"></span><span>' + esc(tt(lb)) + '</span>' + skB('48px', 18, ';margin:0') + '</div>'; };
  return '<div class="kartu sk ci-k ci-lg" aria-hidden="true"><div class="ar-jd"><div class="ci-jt"><div class="ci-jr"><h2>' + esc(BAHASA === 'en' ? 'Attendance' : 'Absensi') + '</h2>' + skB('64px', 22, ';border-radius:11px;margin:0') + '</div>' + skB('210px', 10, ';margin:3px 0 0') + '</div><span class="grow"></span><div class="ci-jp">' + skB('150px', 24, ';border-radius:12px;margin:0') + '</div></div>' +
    '<div class="ci-row"><div class="ci-jam">' + skB('150px', 40, ';border-radius:12px;margin:0') + '</div><div class="ci-grid">' + cel('masuk', 'Clock in') + cel('nilai', 'Nilai') + '</div>' + skB('90px', 14, ';margin:0') + '</div>' +
    '<div class="ci-aksi"><div class="ci-kb"><div class="grow"><b>' + esc(tt('Tidak dapat hadir?')) + '</b>' + skB('70%', 12, ';margin:6px 0 0') + '</div>' + skB('110px', 38, ';border-radius:19px;margin:0') + '</div></div></div>';
}
function ciSkelKalender() {   // kartu Kalender Kerja asli: judul + (kisi kalender dalam kartu bersarang)
  var h = '', g = '', i, n = ['SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB', 'MIN'];
  for (i = 0; i < 7; i++) { h += '<div class="ar-hd' + (i === 6 ? ' ar-mrh' : '') + '">' + n[i] + '</div>'; }
  for (i = 0; i < 35; i++) { g += skB('100%', 84, ';border-radius:14px;margin:0'); }
  return '<div class="kartu sk" aria-hidden="true"><div class="ar-jd"><h2>' + esc(tt('Kalender Kerja')) + '</h2><span class="grow"></span>' + skB('130px', 38, ';border-radius:19px;margin:0') + '</div><div class="kartu ar-bk"><div class="ar-kal ar-wk">' + h + '</div><div class="ar-kal" style="margin-top:6px">' + g + '</div></div></div>';
}
async function ciMuat() {
  var w = el('ciWadah'); if (!w) { return; }
  if (CI.d && CI.d.tanggal !== rkIsoHariIni()) { CI.d = null; }   // pergantian hari: data kemarin tidak pernah ditampilkan
  if (!CI.d) { CI.d = ciDariCache(); }
  if (CI.d) { ciGambar(); } else { CI.skel = true; w.innerHTML = el('lgHadir') ? ciSkelAbsensi() + ciSkelKalender() : skKartu('<div class="sk-hd" style="margin-bottom:10px">' + skB('46%', 14) + '<span class="sk-sp"></span>' + skB('88px', 26, ';border-radius:13px') + '</div>' + skB('54%', 40, ';border-radius:14px') + skB('100%', 46, ';border-radius:16px;margin-top:8px') + skB('34%', 12, ';margin:2px 0 0')); }
  if (!CI.d) { CI.kali = (CI.kali || 0) + 1; var kali = CI.kali; setTimeout(function () { if (CI.skel && CI.kali === kali && el('ciWadah') && kali < 3) { ciMuat(); } }, 3000); }   // Index 825: kerangka masih tampil > 3 dtk -> muat ulang (maks. 2 kali)
  var r = await ambil('ci_lihat', {}, {langsung: true, senyap: true});
  if (r.kode_hasil !== 'OK') { if (!CI.d && el('ciWadah')) { el('ciWadah').innerHTML = '<div class="kartu"><p class="m">' + esc(pesanHasil(r).teks) + '</p></div>'; } return; }
  var d = r.data, lk0 = CI.lokal; CI.lokal = false; var beda = !CI.d || !(lk0 ? ciTampakSama : ciSama)(CI.d, d); d._t = Date.now();
  CI.d = d;
  if (!el('ciWadah')) { return; }   // halaman sudah pindah: data tetap tersimpan dan dipakai saat kembali
  if (beda || CI.skel) { ciGambar(); } else { CI.dasar = ciDetik(d.sekarang); CI.t0 = Date.now(); }
  ciPraMuatPeta();   // isi sama: tidak digambar ulang, hanya jam disamakan dengan server
}
var CI_IK_JAM = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
var CI_IK_PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
function ciDetik(w) { var p = String(w || '').split(':'); return (+p[0] || 0) * 3600 + (+p[1] || 0) * 60 + (+p[2] || 0); }
function ciDigit(t) { return t.replace(/\d/g, function (c) { return '<b class="d">' + c + '</b>'; }).replace(/:/g, '<i class="kl">:</i>'); }   // Index 738: titik dua punya jarak sendiri
function ciJamHtml(sd) { var t = ciJamTeks(sd); return ciDigit(t.substring(0, 5)) + '<small>' + ciDigit(t.substring(5)) + '</small><i class="wib">WIB</i>'; }
function ciJamTeks(sd) { sd = ((sd % 86400) + 86400) % 86400; var j = Math.floor(sd / 3600), m = Math.floor(sd % 3600 / 60), d = sd % 60; return ('0' + j).slice(-2) + ':' + ('0' + m).slice(-2) + ':' + ('0' + d).slice(-2); }
function ciTik() {
  clearInterval(CI.tk); CI.n = 0;
  CI.tk = setInterval(function () {
    var e = el('ciJam');
    if (!e || !CI.d) { clearInterval(CI.tk); return; }
    e.innerHTML = ciJamHtml(CI.dasar + Math.round((Date.now() - CI.t0) / 1000));
    CI.n++; if (CI.n % 60 === 0 && !el('dlg') && !CI.sibuk) { ciMuat(); }   // segarkan keadaan tiap menit (jendela buka/tutup)
  }, 1000);
}
function ciRiwayat7() { return ((CI.d && CI.d.riwayat) || []).slice(0, 7); }
function ciRwHtml() {
  var h = '<div class="ci-rwi"><div class="ci-dl">', r = ciRiwayat7();
  if (!r.length) { h += '<p class="m">' + esc(tt('Belum ada riwayat.')) + '</p>'; }
  r.forEach(function (x, i) {
    h += '<div class="baris ci-dr" style="cursor:default;gap:8px;flex-wrap:wrap;animation-delay:' + (i * 45) + 'ms"><div style="min-width:70px;white-space:nowrap"><b>' + esc(khTgl(x.tanggal)) + '</b></div><div class="grow">' + ciPill(x.status, x.menit_terlambat) +
      (x.lokasi_tidak_valid ? ' <span class="pill p-wait" style="position:static">' + esc(tt('Lokasi Tidak Valid')) + '</span>' : '') + '</div><div style="min-width:40px;text-align:right"><b>' + esc(ciNilai(x.nilai)) + '</b></div>' + koBarisRiwayat(x) + '</div>';
  });
  return h + '</div><button type="button" class="s" style="width:100%;margin-top:10px" onclick="koDlgAjukan(\'\')">' + esc(tt('Koreksi tanggal lain')) + '</button></div>';
}
function ciRwTabel() {   // v279: riwayat 7 hari sebagai tabel padat (satu baris per hari)
  var rs = ciRiwayat7(), h = '<table class="ci-tb"><thead><tr><th>' + esc(tt('Tanggal')) + '</th><th>' + esc(tt('Status')) + '</th><th class="ci-tn">' + esc(tt('Nilai')) + '</th><th>' + esc(tt('Koreksi')) + '</th></tr></thead><tbody>';
  if (!rs.length) { h += '<tr><td colspan="4" class="m">' + esc(tt('Belum ada riwayat.')) + '</td></tr>'; }
  rs.forEach(function (x) {
    var kor = '';
    if (x.koreksi) { kor += koPill(x.koreksi.status) + (x.koreksi.status === 'DITOLAK' && x.koreksi.alasan_tolak ? ' <span class="m">' + esc(x.koreksi.alasan_tolak) + '</span>' : ''); }
    if ((!x.koreksi || x.koreksi.status !== 'MENUNGGU') && x.status !== 'TIDAK_DINILAI') { kor += ' <button type="button" class="s ko-mini" onclick="koDlgAjukan(\'' + esc(x.tanggal) + '\')">' + esc(tt('Ajukan')) + '</button>'; }
    h += '<tr><td class="ci-tt">' + esc(khTgl(x.tanggal)) + '</td><td>' + ciPill(x.status, x.menit_terlambat) + (x.lokasi_tidak_valid ? ' <span class="pill p-wait" style="position:static">' + esc(tt('Lokasi Tidak Valid')) + '</span>' : '') + '</td><td class="ci-tn"><b>' + esc(ciNilai(x.nilai)) + '</b></td><td>' + kor + '</td></tr>';
  });
  return h + '</tbody></table><button type="button" class="s" style="width:100%;margin-top:10px" onclick="koDlgAjukan(\'\')">' + esc(tt('Koreksi tanggal lain')) + '</button>';
}
function ciRwPulih() {
  var w = el('ciRw'); if (!w) { return; }
  if (CI.rwBuka) { w.innerHTML = ciRwHtml(); w.style.height = 'auto'; var b = document.querySelector('.ci-rl'); if (b) { b.classList.add('buka'); b.setAttribute('aria-expanded', 'true'); } }
}
function ciBukaRiwayat() {   // v273: riwayat 7 hari tampil sebagai popup beranimasi (kartu tidak memanjang)
  CI.rwBuka = false;
  dlg('<h3 style="margin-top:0">' + esc(BAHASA === 'en' ? 'Attendance history, last 7 days' : 'Riwayat absensi 7 hari terakhir') + '</h3><span class="dlg-bisa-x" hidden></span><div class="ci-pop" style="max-height:62vh;overflow:auto;margin:0 -4px;padding:0 4px">' + ciRwTabel() + '</div>');
}
/* CH-095: kartu Absensi pada Minggu/hari libur = ucapan selamat beristirahat (tanpa Clock in) */
/* v272: ucapan Minggu/libur menurut peran, waktu, jenis kelamin; tampil hanya bila pekerjaan submission hari kerja terakhir sudah selesai (d.sapa.siap dari server) */
var SAPA_D = null, SAPA_LIB = [], SAPA_UL = [];
var SAPA_ID = {
  sBuka: ['Terima kasih atas kerja keras Anda pekan ini. Selamat beristirahat.',
    'Semoga hari Anda ringan dan menyenangkan.',
    'Pekan ini sudah Anda jalani dengan baik. Nikmati hari yang pelan.'],
  sIsi: ['Sempatkan waktu untuk hobi yang Anda sukai.',
    'Luangkan waktu bersama keluarga atau sahabat.',
    'Jalan santai atau olahraga ringan akan menyegarkan.',
    'Terima kasih atas dedikasi Anda untuk tim.'],
  sSiang: ['Tinjau sebentar prioritas minggu depan, lalu kembali bersantai.',
    'Catat follow up yang tertunda agar besok tinggal dijalankan.'],
  sIng: ['Pengingat: cek jadwal asesmen minggu depan.',
    'Pengingat: periksa tim yang belum submit.'],
  wBuka: ['Weekend vibes! Jatahnya santai, bro.',
    'Kerja kerasmu minggu ini mantap. Waktunya charge baterai.',
    'Gak ada Clock in hari ini. Rebahan aja dulu.'],
  wL: ['Cocok buat mancing atau mabar bareng temen. Gas!', 'Mancing santai atau mabar? Gas, jangan lupa makan.'],
  wP: ['Waktunya maraton drakor sambil ngemil. Gas!', 'Pas banget buat nonton drakor sambil rebahan.'],
  wN: ['Kuliner hunting sekalian healing, gas!', 'Quality time sama keluarga atau temen, gas.',
    'Olahraga ringan dikit biar badan seger.', 'Tidur cukup dan self-care dulu ya.'],
  wSiang: ['Cek rencana minggu depan sebentar biar Senin nggak panik.', 'Ada task nyangkut? Catat dulu, beresin besok.'],
  wMhs: ['Jangan lupa tugas kampus atau laporan magang, cicil dikit.'],
  wClock: 'Besok Clock in jam 05:30 ya, alarm udah di-set?',
  panjang: 'Libur panjang nih, manfaatkan sebaik-baiknya!'
};
var SAPA_EN = {
  sBuka: ['Thank you for your hard work this week. Today is a day to rest peacefully.',
    'May your day be light and pleasant. Good rest is part of working well.',
    'You handled this week well. Let today move slowly.'],
  sIsi: ['Make time for a hobby you love; it is the best way to recharge.',
    'Spend quality time with family or close friends.',
    'A leisurely walk or light exercise will refresh body and mind.',
    'Your leadership keeps the team running well. Thank you for your dedication.'],
  sSiang: ['As the new week approaches, briefly review next week\'s priorities and then go back to relaxing.',
    'If any follow-up is pending, note it now so tomorrow is easy to start.'],
  sIng: ['Reminder: next week\'s assessments are coming. Check the schedule so nothing is missed.',
    'Reminder: check which teams have not submitted so you can follow up.'],
  wBuka: ['Weekend vibes! Today is for chilling, bro. A guilt-free nap is totally valid.',
    'Great work this week. Time to charge your battery.',
    'No Clock in today. Time to lie back, guilt-free.'],
  wL: ['Perfect for fishing or gaming with friends. Let\'s go!', 'Chill fishing or a gaming session till you lose track of time? Go for it, just remember to eat.'],
  wP: ['Time for a K-drama marathon with snacks. Go for it, but don\'t stay up too late!', 'A perfect day to binge your favorite K-drama.'],
  wN: ['Find some good food and heal a little. Food hunting, go!', 'Quality time with family or friends; put the phone down for a bit.',
    'A little light exercise, a jog or a bike ride, to feel fresh.', 'Sleep enough and do some self-care; your body needs a recharge too.'],
  wSiang: ['It\'s getting late, take a quick look at next week\'s plan so Monday is no panic.', 'Any task still hanging? Note it now and sort it out slowly tomorrow.'],
  wMhs: ['Don\'t forget your campus assignments or internship report; do a little now so it doesn\'t pile up.'],
  wClock: 'Clock in at 05:30 tomorrow, is the alarm set?',
  panjang: 'A long break, make the most of it!'
};
function sapaLiburBuat(tgl, nama) {
  var P = BAHASA === 'en' ? SAPA_EN : SAPA_ID, p = tgl.split('-'), ms = Date.UTC(+p[0], +p[1] - 1, +p[2]), n = Math.floor(ms / 86400000), dow = new Date(ms).getUTCDay();
  var lib = {}; (SAPA_LIB || []).forEach(function (x) { lib[x.tanggal] = 1; });
  function iso(k) { var q = new Date(ms + k * 86400000); return q.getUTCFullYear() + '-' + ('0' + (q.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + q.getUTCDate()).slice(-2); }
  function kerja(k) { var q = new Date(ms + k * 86400000).getUTCDay(); return q !== 0 && !lib[iso(k)]; }
  var jam = new Date().getHours(), malam = jam >= 17, siang = jam >= 11, besokKerja = kerja(1);
  var panjang = (dow !== 0) && (new Date(ms - 86400000).getUTCDay() === 0 || new Date(ms + 86400000).getUTCDay() === 0 || !kerja(-1) || !kerja(1));
  function pil(a, o) { return a[(n + (o || 0)) % a.length]; }
  var R = (SAYA && SAYA.roles) || [], wm = khWm(), mhs = R.indexOf('WM_STUDENT') >= 0, jk = (SAPA_D && SAPA_D.jk) || '', s = [];
  var khusus = '';
  if (wm) {
    s.push(pil(P.wBuka));
    s.push(panjang && !nama && n % 3 === 0 ? P.panjang : (jk === 'Laki-laki' ? pil(P.wL, 1) : (jk === 'Perempuan' ? pil(P.wP, 1) : pil(P.wN, 1))));
    khusus = (malam && besokKerja) ? P.wClock : (mhs ? P.wMhs[0] : (siang ? pil(P.wSiang, 3) : ''));
  } else {
    s.push(pil(P.sBuka));
    s.push(panjang && !nama && n % 3 === 0 ? P.panjang : pil(P.sIsi, 1));
    khusus = (khStaff() && (siang || n % 2 === 0)) ? pil(P.sIng, 3) : (siang ? pil(P.sSiang, 2) : '');
  }
  if (khusus) { s.push(khusus); }
  var en = BAHASA === 'en';
  var judul = nama ? (en ? 'Happy holiday · ' : 'Selamat berlibur · ') + (en && typeof klNama === 'function' ? klNama(nama, tgl) : nama) : (dow === 0 ? (en ? 'Happy Sunday' : 'Selamat hari Minggu') : (en ? 'Happy holiday' : 'Selamat berlibur'));
  return {judul: liburKalender(tgl).sapaan || judul, teks: s.join(' ')};   // Web 1318: sapaan dari Kalender Kerja menjadi judul kartu libur
}

/* Web 1316: ucapan hari libur mengikuti Kalender Kerja (kutipan, sumber, ucapan); yang kosong memakai teks bawaan */
function liburKalender(tgl, daftar) {
  var x = (daftar || SAPA_LIB || []).filter(function (z) { return z.tanggal === tgl; })[0] || {};
  if (BAHASA !== 'en' || !x.nama || typeof klInggris !== 'function') { return x; }
  var e = klInggris(x.nama, tgl);   // mode English: teks Indonesia dari Kalender Kerja diganti teks English bawaan
  return {tanggal: x.tanggal, nama: klNama(x.nama, tgl), sapaan: e.s, ucapan: e.u};
}
function liburIsi(tgl, teks, daftar) {
  var x = liburKalender(tgl, daftar), k = x.kutipan && x.sumber ? '<p class="ci-lp" style="margin-bottom:8px"><i>“' + esc(x.kutipan.replace(/^["“]+|["”]+$/g, '')) + '”</i> — ' + esc(x.sumber) + '</p>' : '';
  return k + '<p class="ci-lp">' + esc(x.ucapan || teks) + '</p>';
}
var CI_LIBUR_ID = {
  min: ['Selamat hari Minggu! Waktunya mengisi tenaga: istirahat cukup, kumpul bersama keluarga, atau sekadar menikmati kopi tanpa terburu-buru.',
    'Hari Minggu adalah jeda yang baik. Biarkan ponsel tenang, kerja keras minggu ini sudah cukup. Sampai bertemu besok pagi!',
    'Minggu yang tenang untuk Anda. Jalan santai, masak sesuatu yang enak, atau tidur siang; semua itu bagian dari bekerja dengan baik.',
    'Selamat berakhir pekan! Tidak ada Clock in hari ini. Isi ulang semangat, besok kita mulai lagi dengan segar.'],
  lib: ['Selamat berlibur! Hari ini tidak ada Clock in. Nikmati waktu bersama orang-orang tersayang.',
    'Hari libur adalah haknya semua orang. Istirahatlah dengan tenang; pekerjaan menunggu dengan sabar.',
    'Selamat menikmati hari libur! Semoga harimu ringan, perut kenyang, dan hati senang.']};
var CI_LIBUR_EN = {
  min: ['Happy Sunday! Time to recharge: rest well, spend time with family, or enjoy a slow coffee.',
    'Sunday is a good pause. Let the phone rest; this week\'s hard work is enough. See you tomorrow morning!',
    'A calm Sunday to you. A leisurely walk, a good meal, or an afternoon nap are all part of working well.',
    'Enjoy your weekend! No Clock in today. Recharge, and we start fresh tomorrow.'],
  lib: ['Happy holiday! No Clock in today. Enjoy time with the people you love.',
    'A day off is everyone\'s right. Rest easy; work will wait patiently.',
    'Enjoy your day off! May it be light, tasty, and cheerful.']};
function ciLibur(d) {
  var w = el('ciWadah'); if (!w) { return; }
  clearInterval(CI.tk);
  var p = String(d.tanggal).split('-'), hari = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])), n = Math.floor(hari.getTime() / 86400000);
  var nama = d.libur_nama || '', u = sapaLiburBuat(d.tanggal, nama), judul = u.judul, teks = u.teks;
  if (SAPA_D && SAPA_D.siap === false) { judul = BAHASA === 'en' ? 'Day off' : 'Hari libur'; teks = BAHASA === 'en' ? 'Please finish the submission work from the last working day first.' : 'Selesaikan dulu pekerjaan submission hari kerja terakhir ya.'; }
  var lbl = (BAHASA === 'en' ? 'Day off' : 'Hari libur') + ' · ' + khTgl(d.tanggal);
  w.innerHTML = '<div class="kartu ci-k ci-lb"><div class="ci-at"><span class="ci-lbl">' + CI_IK_JAM + esc(lbl) + '</span>' +
    (d.riwayat && d.riwayat.length ? '<button type="button" class="ci-rl" onclick="ciBukaRiwayat()" aria-expanded="false">' + esc(tt('7 hari terakhir')) + ' <i class="ci-pa">›</i></button>' : '') + '</div>' +
    '<div class="ci-lt">' + esc(judul) + '</div>' + (SAPA_D && SAPA_D.siap === false ? '<p class="ci-lp">' + esc(teks) + '</p>' : liburIsi(d.tanggal, teks)) + '<div class="ci-rw" id="ciRw"></div></div>';
  ciRwPulih(); khKartuIzin();   // v271: kartu "Tidak dapat hadir?" tetap ada di hari libur (izin untuk tanggal lain), tidak hilang sesudah pemuatan
}
function ciGambar() {
  CI.skel = false;
  var d = CI.d, w = el('ciWadah'); if (!w || !d) { return; }
  if (d.hari_kerja === false) { ciLibur(d); return; }
  var s = d.hari_ini || {}, tgl = khTgl(d.tanggal), sudah = !!s.waktu_hadir;
  CI.dasar = ciDetik(d.sekarang) + (d._t ? Math.round((Date.now() - d._t) / 1000) : 0); CI.t0 = Date.now();
  var rlHtml = d.riwayat && d.riwayat.length ? '<button type="button" class="ci-rl" onclick="ciBukaRiwayat()" aria-expanded="false">' + esc(tt('7 hari terakhir')) + ' <i class="ci-pa">›</i></button>' : '';
  var okTukar = !d.bisa_clock_in && sudah && !s.lokasi_tidak_valid, okHtml = okTukar ? '<span class="ci-ok ci-okr">✓ ' + esc(tt('Clock in')) + ' ' + esc(String(s.waktu_hadir).substring(11, 16)) + ' · ' + esc(tt('lokasi valid')) + '</span>' : '';
  var pk = (CI_STATUS[s.status] || ['p-off'])[0], kAc = pk === 'p-ok' ? ' ci-ok1' : (pk === 'p-wait' ? ' ci-wt' : (pk === 'p-bad' ? ' ci-bd' : (s.status === 'BELUM_CLOCK_IN' ? ' ci-in' : ''))), nl = (s.nilai === null || s.nilai === undefined) ? null : Math.max(0, Math.min(100, Number(s.nilai)));
  var IK_MASUK = '<span class="ci-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l5-5-5-5"/><path d="M15 12H4"/></svg></span>', IK_NILAI = '<span class="ci-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8z"/></svg></span>';
  var lg = !!el('lgHadir'), alasanH = lg && !d.bisa_clock_in && !sudah && d.alasan_tidak ? d.alasan_tidak : '';   // Web 1039: alasan tutup tampil di header, di bawah pil status   // Web 1031: menu Log Activity (WM Active): judul kartu gaya Arsip, Clock in/Nilai di baris jam, tanpa tombol pratinjau
  var gridH = '<div class="ci-grid"><div>' + IK_MASUK + '<span>' + esc(tt('Clock in')) + '</span><b>' + (sudah ? esc(String(s.waktu_hadir).substring(11, 16)) : '--:--') + '</b>' + (sudah ? '<div class="ci-lk' + (s.lokasi_tidak_valid ? ' bad' : '') + '">' + (s.lokasi_tidak_valid ? '⚠ ' + esc(tt('Lokasi tidak valid')) : '✓ ' + esc(tt('Lokasi valid'))) + '</div>' : '') + '</div>' +
    '<div>' + IK_NILAI + '<span>' + esc(tt('Nilai')) + '</span><b>' + (nl === null ? '—' : esc(ciNilai(s.nilai))) + '</b>' + (nl === null ? '' : '<div class="ci-bar" aria-hidden="true"><i style="width:' + nl + '%"></i></div>') + '</div></div>';
  var h = '<div class="kartu ci-k' + kAc + (d.bisa_clock_in && s.status === 'BELUM_CLOCK_IN' ? ' perlu' : '') + (lg ? ' ci-lg' : '') + '">' +
    (lg ? '<div class="ar-jd"><div class="ci-jt"><div class="ci-jr"><h2>' + esc(BAHASA === 'en' ? 'Attendance' : 'Absensi') + '</h2><span class="pn-chip pn-k0">' + esc(tgl) + '</span></div>' + (!sudah && d.jendela ? '<span class="ci-jw">' + esc(tt('tepat waktu')) + ' : ' + esc(tt('sebelum')) + ' ' + esc(d.jendela.tepat) + ' | ' + esc(tt('tutup')) + ' : ' + esc(d.jendela.akhir) + '</span>' : '') + '</div><span class="grow"></span><div class="ci-jp">' + ciPill(s.status, s.menit_terlambat) + (alasanH ? '<span class="ci-jw">' + esc(alasanH) + '</span>' : '') + '</div></div>'
      : '<div class="ci-at"><span class="ci-lbl">' + CI_IK_JAM + esc(BAHASA === 'en' ? 'Attendance' : 'Absensi') + ' · ' + esc(tgl) + '</span>' + ciPill(s.status, s.menit_terlambat) + '</div>') +
    '<div class="ci-row"><div class="ci-jam" id="ciJam" role="timer" aria-label="Waktu server">' + ciJamHtml(CI.dasar) + '</div>' + (lg ? gridH : '') + rlHtml + '</div>' +
    (!sudah && d.jendela && !lg ? '<div class="ci-sub"><span>' + esc(tt('tepat waktu')) + ' : ' + esc(tt('sebelum')) + ' ' + esc(d.jendela.tepat) + ' | ' + esc(tt('tutup')) + ' : ' + esc(d.jendela.akhir) + '</span></div>' : '') +   // Index 740: batas jam hanya tampil sebelum Clock in
    (lg ? '' : gridH);
  var kbox = '';
  if (d.pratinjau_ada && !lg) { h += '<button type="button" class="s ci-btn" onclick="ciMulai(true)">' + esc(tt('Coba peta (pratinjau uji)')) + '</button>'; }
  if (d.bisa_clock_in) {
    if (d.bisa_ulang) { h += '<p class="m ci-ket">' + esc(tt('Lokasi tidak valid. Anda boleh Clock in ulang dari lokasi kerja; nilai dihitung ulang.')) + '</p>'; }
    h += '<button class="ci-btn" id="ciTombol" onclick="ciMulai()">' + CI_IK_PIN + esc(tt(d.bisa_ulang ? 'Clock in ulang' : 'Clock in sekarang')) + '</button>';
  }
  else if (d.alasan_tidak && !sudah) {
    if (!alasanH) { h += '<p class="m ci-ket">' + esc(d.alasan_tidak) + '</p>'; }
    if (s.status === 'TIDAK_HADIR_TANPA_KETERANGAN') {
      var kbtn = '<button type="button" class="' + (lg ? '' : 's ') + 'ko-mini" onclick="koDlgAjukan(\'' + esc(d.tanggal) + '\')">' + esc(tt('Ajukan koreksi')) + '</button>';
      if (lg) { kbox = '<div class="ci-kb"><div class="grow"><b>' + esc(tt('Ingin koreksi absen?')) + '</b><div class="m">' + esc(tt('Hadir tetapi tidak tercatat? Ajukan koreksi.')) + '</div></div>' + kbtn + '</div>'; } else { h += kbtn; }
    }
  }
  else if (s.ket && (s.status === 'TIDAK_TERSEDIA' || s.status === 'TIDAK_DINILAI')) { h += '<p class="m ci-ket">' + esc(s.ket) + '</p>'; }
  if (lg) { h += '<div class="ci-aksi" id="ciAksi">' + kbox + '</div>'; }   // Web 1040: kotak Koreksi dan Minta izin berdampingan, sejajar
  var diLog = !!el('lgHadir');   // Web 1049: kalender riwayat hanya di menu Log Aktivitas, tidak di Beranda
  w.innerHTML = h + '<div class="ci-rw" id="ciRw"></div></div>' + (diLog ? '<div id="ciBulan"></div>' : ''); ciRwPulih(); ciTik(); khKartuIzin(); if (diLog) { ciBulanMuat(); }
}
function ciLokasi() {
  return new Promise(function (res) {
    if (!navigator.geolocation) { res({lokasi_ada: false}); return; }
    navigator.geolocation.getCurrentPosition(function (p) { res({lokasi_ada: true, lintang: p.coords.latitude, bujur: p.coords.longitude, akurasi: Math.round(p.coords.accuracy)}); },
      function () { res({lokasi_ada: false}); }, {enableHighAccuracy: true, timeout: 20000, maximumAge: 0});
  });
}

/* --- Web 1013: kalender kehadiran bulanan (sama dengan Arsip Kerja akun Inactive) --- */
var CIB = {p: {}};
function ciBulanDt(b) { var ak = AR.d && AR.d.rentang && AR.d.rentang.akhir ? String(AR.d.rentang.akhir).substring(0, 7) : ''; return (!b || b === ak) ? {} : {bulan: b}; }   // Web 1056: bulan terbaru = permintaan tanpa parameter (itu yang di-preload); bulan lain dimuat saat dipilih
function ciBulanAmbil(b) {   // Web 1048: satu permintaan berjalan dipakai bersama (dimulai sejak menu dibuka, tidak menunggu kartu Absensi)
  var dt = ciBulanDt(b), kk = JSON.stringify(dt);
  if (!CIB.p[kk]) { CIB.p[kk] = ambil('kehadiran_bulan_saya', dt).then(function (r) { CIB.p[kk] = null; return r; }, function () { CIB.p[kk] = null; return {kode_hasil: 'GALAT_JARINGAN', data: {alasan: 'Gagal memuat.'}}; }); }
  return CIB.p[kk];
}
function ciBulanRangkaIsi() { var g = '', i; for (i = 0; i < 35; i++) { g += skB('100%', 66, ';border-radius:12px'); } return '<div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px">' + g + '</div>'; }
function ciBulanRangka() { return ciSkelKalender(); }   // Web 1077: sama dengan kartu Kalender Kerja asli
function ciBulanMuat() {   // aturan preload (4b): dari cache seketika (disimpan juga di peramban), disinkron senyap; kerangka hanya bila belum ada data
  var bm = AR.bln, c = CA[caKunci('kehadiran_bulan_saya', ciBulanDt(bm))], ada = !!(c && c.r && c.r.kode_hasil === 'OK');
  if (ada) { ciBulanGambar(c.r.data); }
  else { var w = el('ciBulan'); if (w && !w.children.length) { w.innerHTML = ciBulanRangka(); } }
  ciBulanAmbil(bm).then(function (r) {
    if (ada) { return; }
    var w2 = el('ciBulan'); if (!w2 || (AR.bln && bm !== AR.bln)) { return; }
    if (r && r.kode_hasil === 'OK') { ciBulanGambar(r.data); } else if (w2.querySelector('.sk-b')) { w2.innerHTML = '<div class="kartu"><p class="m">' + esc(pesanHasil(r).teks) + '</p></div>'; }
  });
}
function ciBulanGambar(d) {
  var w = el('ciBulan'); if (!w || !d) { return; }
  if (AR.bln && d.bulan && AR.bln !== d.bulan) { return; }   // Web 1056: jawaban bulan lama yang datang terlambat tidak menimpa bulan yang sedang dipilih
  var rg = d.rentang || {}, awal = String(rg.awal || '').substring(0, 7), akhir = String(rg.akhir || '').substring(0, 7), bl = [];
  if (!awal) { awal = akhir; }
  var psl = d.periode && d.periode.selesai ? String(d.periode.selesai).substring(0, 7) : '', ht = rkIsoHariIni().substring(0, 7), bk = (function (s) { var y = +s.substring(0, 4), m = +s.substring(5, 7) + 1; if (m > 12) { y++; m = 1; } return y + '-' + ('0' + m).slice(-2); })(ht);   // Web 1069: bulan depan ikut tersedia (RKH hari ke depan), tidak melewati periode selesai
  if (d.bulan_akhir) { bk = d.bulan_akhir; } else if (psl && psl < bk) { bk = psl; } if (bk > akhir) { akhir = bk; }   // Web 1082: pilihan sampai bulan terjauh yang sudah punya RKH/libur, paling jauh bulan periode selesai (bulan_akhir dari server)
  for (var b = awal; b && b <= akhir && bl.length < 24; b = (function (s) { var y = +s.substring(0, 4), m = +s.substring(5, 7) + 1; if (m > 12) { y++; m = 1; } return y + '-' + ('0' + m).slice(-2); })(b)) { bl.push(b); }
  AR.d = {kehadiran_semua: d.kehadiran_semua || [], skor_sub: d.skor_sub_semua || [], kegiatan_semua: d.kegiatan_semua || [], task_semua: [], harian_semua: d.harian_semua || [], izin: d.izin_sebagian_semua || [], libur: d.libur || [], periode: d.periode || null, rentang: rg, ringkas: bl.map(function (x) { return {bulan: x}; })};
  AR.det = null;
  w.innerHTML = arHadirHtml(AR.d);
  if (AR.hs) { arHari(AR.hs, true); }   // Web 1049: kartu rincian yang sedang terbuka tetap terbuka saat disegarkan
  if (typeof lgLogIsi === 'function' && el('lgLog')) { lgLogIsi(); }
}
