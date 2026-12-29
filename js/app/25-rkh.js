/* TEMPS-Web | js/app/25-rkh.js | dipecah dari Index.html v860 (baris 13436-13816) | Web 861 | 7 Des 2026 */
/* ===== T2.4a: Susun RKH (rencana activity harian) ===== */
var RK = {tT: {}, tgl: '', cache: {}, d: null, form: null, tim: '', daftar: null, kal: null, libur: {}, terbang: {}, tambahDari: {}, balik: null, kalP: null, katP: null, mode: 'daftar', kartu: null, y: 0, pindah: false, masuk: ''};   // Index 582: mode 'daftar' = kartu RKH per tanggal; 'rincian' = RKH satu tanggal
function rkIsoHariIni() { var h = new Date(); return h.getFullYear() + '-' + ('0' + (h.getMonth() + 1)).slice(-2) + '-' + ('0' + h.getDate()).slice(-2); }
function rkGeser(t, n) { var p = t.split('-'), d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + n)); return d.getUTCFullYear() + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + d.getUTCDate()).slice(-2); }
function rkButuhTim() { return jadButuhTim(); }
function rkBolehLihat() { var r = SAYA.roles || []; return khWm() || r.indexOf('STAFF') >= 0 || rkButuhTim(); }
function rkData(x) { x = x || {}; if (rkButuhTim() && RK.tim) { x.tim_id = RK.tim; } return x; }
function rkInit() {
  if (!RK.tgl) { RK.tgl = rkIsoHariIni(); }
  if (rkButuhTim()) { rkMuatDaftar(); return; }
  RK.tim = ''; rkMuatKal(); rkKatalogSegar(); rkMuatMode();
}
function rkMuatMode() { if (RK.mode === 'rincian') { rkMuat(); } else { rkDaftarMuat(); } }
async function rkMuatDaftar() {
  var p = el('rkPilihTim'); if (!p) { return; }
  var r = await ambil('jadwal_tim_daftar');
  if (!el('rkPilihTim')) { return; }
  if (r.kode_hasil !== 'OK') { p.innerHTML = '<p class="galat">' + esc((r.data && r.data.alasan) || r.kode_hasil) + '</p>'; return; }
  RK.daftar = r.data.tim;
  if (RK.tim && !RK.daftar.some(function (x) { return x.id === RK.tim; })) { RK.tim = ''; }
  p.innerHTML = '<div class="kartu"><label for="rkTim">Tim (Staff), hanya lihat</label><select id="rkTim" onchange="rkPilihTim(this.value)"><option value="">Pilih tim…</option>' +
    RK.daftar.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === RK.tim ? ' selected' : '') + '>' + esc(x.nama) + '</option>'; }).join('') + '</select></div>';
  if (RK.tim) { rkMuatMode(); rkMuatKal(); } else if (el('rkWadah')) { el('rkWadah').innerHTML = ''; }
}
function rkPilihTim(id) { RK.tim = id; RK.jkHari = {}; RK.cache = {}; RK.d = null; RK.kal = null; RK.riw = null; RK.kartu = null; RK.bulan = ''; RK.kartuBulan = {}; RK.bulanAda = null; RK.riwTgl = null; RK.riwMuat = false; RK.mode = 'daftar'; RK.tgl = rkIsoHariIni(); RK.tambahDari = {}; RK.terbang = {}; if (typeof smTim === 'function') { smTim(); } if (typeof ciTimMuat === 'function' && !khWm()) { ciTimMuat(); } if (typeof krTim === 'function') { krTim(); } if (!id) { if (el('rkWadah')) { el('rkWadah').innerHTML = ''; } return; } rkMuatMode(); }
function rkPilihTgl(t) { if (!t) { return; } RK.tgl = t; RK.d = RK.cache[t] || null; rkMuat(); }
function rkWibMs(w) { w = String(w || ''); return Date.UTC(+w.substr(0, 4), +w.substr(5, 2) - 1, +w.substr(8, 2), +w.substr(11, 2), +w.substr(14, 2), +(w.substr(17, 2) || 0)); }
function rkSkew(d) { if (d && d.waktu_server) { RK.skew = rkWibMs(d.waktu_server) - Date.now(); delete d.waktu_server; } }   // selisih jam sistem server terhadap perangkat; tidak disimpan di data agar cache tidak dianggap berubah
function rkSkrgMs() { return Date.now() + (RK.skew === undefined ? 25200000 : RK.skew); }   // "sekarang" dalam jam WIB (dibaca sebagai UTC)
function rkCdTeks(ms) {   // Index 605: sisa waktu 'n tahun n bulan n Hari n jam n menit n detik' (kalender sungguhan; satuan terbesar yang bernilai sampai detik)
  var skrg = Date.now(), a = new Date(skrg), b = new Date(skrg + Math.max(0, Math.floor(ms / 1000)) * 1000);
  var y = b.getFullYear() - a.getFullYear(), mo = b.getMonth() - a.getMonth(), d = b.getDate() - a.getDate(), j = b.getHours() - a.getHours(), m = b.getMinutes() - a.getMinutes(), dt = b.getSeconds() - a.getSeconds();
  if (dt < 0) { dt += 60; m--; } if (m < 0) { m += 60; j--; } if (j < 0) { j += 24; d--; }
  if (d < 0) { d += new Date(b.getFullYear(), b.getMonth(), 0).getDate(); mo--; } if (mo < 0) { mo += 12; y--; }
  var en = BAHASA === 'en', u = en ? ['year', 'month', 'day', 'hour', 'min', 'sec'] : ['tahun', 'bulan', 'Hari', 'jam', 'menit', 'detik'], v = [y, mo, d, j, m, dt], k = 0;
  while (k < 5 && !v[k]) { k++; }
  return v.slice(k).map(function (x, i) { var n = u[k + i]; return x + ' ' + (en && x !== 1 && k + i < 4 ? n + 's' : n); }).join(' ');
}
function rkNilaiTeks(x) { return String(x).replace('.', ','); }
function rkNilaiInfo(d) {   // Index 643: nilai pembuatan RKH. Final: dari waktu kirim (kosong = 0); Submit sah: dari waktu Submit; belum Submit: bila Submit sekarang (hidup tiap detik). RKH yang dipegang Staff tidak dinilai (M07-BR-39)
  if (!d || !d.hari_kerja || !d.tenggat_rkh || !d.cutoff_waktu) { return null; }
  if (d.pemegang && d.pemegang.peran === 'STAFF') { return {tak: true}; }
  var f = d.final_info, n;
  if (d.final) { if (!(f && f.waktu_kirim)) { return {nilai: 0, telat: 0}; } n = rkNilaiSubmit(d, rkWibMs(f.waktu_kirim)); }
  else if (d.submit && d.submit.waktu) { n = rkNilaiSubmit(d, rkWibMs(d.submit.waktu)); }
  else { n = rkNilaiSubmit(d, Math.min(rkSkrgMs(), rkWibMs(d.cutoff_waktu))); n.hidup = true; }
  return {nilai: n.nilai, telat: n.telat, hidup: !!n.hidup};
}
function rkNilaiIsi(i) {   // isi baris nilai pembuatan RKH (HTML)
  if (i.tak) { return esc(tt('Tidak dinilai (dipegang Staff)')); }
  var s = esc(rkNilaiTeks(i.nilai));
  if (i.telat > 0) { s += ' <span class="m">(' + esc(tt('terlambat')) + ' ' + esc(durTeks(i.telat)) + ')</span>'; }
  if (i.hidup) { s += ' <span class="m">· ' + esc(tt('bila Submit sekarang')) + '</span>'; }
  return s;
}
function rkNilaiSubmit(d, ms) {   // CH-128: meniru server (smNilaiRkh_): proporsi real sampai detik, tanpa pembulatan ke menit; Terlambat 100 -> akhir dalam batas menit; lalu akhir -> minimum tepat saat Cutoff
  var par = d.nilai_par || {batas: 60, akhir: 80, min: 50}, tg = rkWibMs(d.tenggat_rkh), co = rkWibMs(d.cutoff_waktu), telat = (ms - tg) / 60000, bulat = function (x) { return Math.round(x * 100) / 100; };
  if (telat <= 0) { return {nilai: 100, telat: 0}; }
  if (telat <= par.batas) { return {nilai: bulat(100 - (100 - par.akhir) * telat / par.batas), telat: telat}; }
  var S = Math.max(1, (co - tg) / 60000 - par.batas), x = Math.min(telat - par.batas, S);
  return {nilai: bulat(par.akhir - (par.akhir - par.min) * x / S), telat: telat};
}
function skrLap(tgMs, ms, par) {   // CH-128: laporan/Submission: 100 turun ke minimum dalam "maks" menit (smNilaiMenit_), menit pecahan
  var telat = (ms - tgMs) / 60000; if (telat <= 0) { return {nilai: 100, telat: 0}; }
  var t = Math.min(telat, par.maks); return {nilai: Math.round((100 - (100 - par.min) * t / par.maks) * 100) / 100, telat: telat};
}
function durTeks(m) {   // lama keterlambatan: "x jam y menit" (Inggris: "x hr y min"); dipakai di semua tampilan keterlambatan
  m = Math.max(0, Math.round(Number(m) || 0)); var en = typeof BAHASA !== 'undefined' && BAHASA === 'en', j = Math.floor(m / 60), n = m % 60;
  if (!j) { return n + (en ? ' min' : ' menit'); }
  return j + (en ? ' hr' : ' jam') + (n ? ' ' + n + (en ? ' min' : ' menit') : '');
}
function rkJamDari(ms) { return new Date(ms).toISOString().substring(11, 16); }
function rkJkBelajar(d) {   // Index 602: jam kerja bersifat tetap; ingat per hari dalam minggu dari setiap data yang pernah dimuat, dipakai sementara saat form berganti tanggal (server tetap yang menentukan)
  try { if (d && d.tanggal && d.hari_kerja && d.jam_kerja && d.jam_kerja.length) { (RK.jkHari = RK.jkHari || {})[new Date(d.tanggal + 'T00:00:00Z').getUTCDay()] = d.jam_kerja.map(function (j) { return [j[0], j[1]]; }); } } catch (e) {}
}
function rkJkTeks(t) {   // jam kerja yang sudah dikenal untuk tanggal t (kosong bila belum dikenal atau hari libur)
  if (!t || (RK.libur && RK.libur[t])) { return ''; }
  var a = RK.jkHari && RK.jkHari[new Date(t + 'T00:00:00Z').getUTCDay()]; return a && a.length ? a.map(function (j) { return j[0] + '–' + j[1]; }).join(', ') : '';
}
function rkSimpanCache(d) {
  rkSkew(d); rkJkBelajar(d); if (d.tambah) { rkSkew(d.tambah); }
  var tm = d.tambah; if (tm) { RK.cache[tm.tanggal] = tm; RK.tambahDari[d.tanggal] = tm.tanggal; delete d.tambah; }
  RK.cache[d.tanggal] = d; RK.tT[d.tanggal] = Date.now(); if (tm) { RK.tT[tm.tanggal] = Date.now(); }
}
function rkDahulukan(p, kirimUlang) {   // Index 490: permintaan pengguna yang menunggu terlalu lama (> 8 dtk) tidak ikut macet: pra-muat latar berhenti, dan permintaan kedua dikirim langsung; hasil OK yang pertama dipakai
  FG++; var lepas = false, h = null, selesai = false;
  var turun = function () { if (!lepas) { lepas = true; FG = Math.max(0, FG - 1); } };
  return new Promise(function (ok, gagal) {
    var beres = function (r) { if (!selesai) { selesai = true; clearTimeout(tm); turun(); ok(r); } };
    var tm = setTimeout(function () {
      if (selesai) { return; }
      h = kirimUlang().then(function (r) { if (r && r.kode_hasil === 'OK') { beres(r); } return r; }, function () { return null; });
    }, 8000);
    p.then(function (r) {
      if (r && r.kode_hasil !== 'OK' && h) { h.then(function (r2) { beres(r2 && r2.kode_hasil === 'OK' ? r2 : r); }); } else { beres(r); }   // gagal tetapi permintaan kedua masih berjalan: tunggu hasilnya
    }, function (e) { if (!selesai) { selesai = true; clearTimeout(tm); turun(); gagal(e); } });
  });
}
function rkAmbil(t, tambah, senyap, langsung) {   // satu permintaan per tanggal pada satu waktu (dipakai bersama pramuat, menu, dan form)
  var kunci = t + (tambah ? '+' : ''), tim = RK.tim, d0 = rkData(tambah ? {tanggal: t, sertakan_tambah: true} : {tanggal: t});
  var kirimUlang = function () { return ambil('rkh_lihat', d0, {utama: true, langsung: true}).then(function (r) { if (tim === RK.tim && r && r.kode_hasil === 'OK' && r.data) { rkSimpanCache(r.data); } return r; }); };
  if (RK.terbang[kunci]) { return senyap ? RK.terbang[kunci] : rkDahulukan(RK.terbang[kunci], kirimUlang); }   // bergabung ke permintaan latar yang sudah berjalan, tetapi pengguna didahulukan
  if (!langsung && RK.cache[t] && Date.now() - (RK.tT[t] || 0) < CA_TTL && (!tambah || (RK.tambahDari[t] && RK.cache[RK.tambahDari[t]]))) { return Promise.resolve({kode_hasil: 'OK', data: RK.cache[t]}); }   // CH-102: data masih segar di cache menu: tidak membaca ulang
  var p = ambil('rkh_lihat', d0, senyap ? {senyap: true} : undefined).then(function (r) {
    delete RK.terbang[kunci];
    if (tim === RK.tim && r && r.kode_hasil === 'OK' && r.data) { rkSimpanCache(r.data); }
    return r;
  }, function (e) { delete RK.terbang[kunci]; throw e; });
  RK.terbang[kunci] = p; return senyap ? p : rkDahulukan(p, kirimUlang);
}
function rkGambarAman() {   // kartu menampilkan tanggal yang sedang dilihat meski formulir terbuka untuk tanggal lain (RK.balik)
  if (!RK.balik) { rkGambar(); return; }
  var t0 = RK.tgl, d0 = RK.d; RK.tgl = RK.balik.tgl; RK.d = RK.cache[RK.tgl] || RK.balik.d;
  try { if (RK.d) { rkGambar(); } } finally { RK.tgl = t0; RK.d = d0; }
}
async function rkMuat() {
  var w = el('rkWadah'); if (!w) { return; }
  if (RK.mode !== 'rincian') { rkDaftarMuat(); return; }
  w.className = '';
  if (RK.balik) {   // formulir terbuka untuk tanggal lain: kartu tetap menampilkan tanggal yang dilihat, dan ikut diperbarui
    var bt = RK.balik.tgl; rkGambarAman();
    rkAmbil(bt, true).then(function () { if (RK.balik && RK.balik.tgl === bt && el('rkWadah')) { rkGambarAman(); } });
  }
  var tgl = RK.tgl, lama = RK.cache[tgl], tua = lama ? JSON.stringify(lama) : '';
  if (lama) { RK.d = lama; if (!RK.balik) { rkGambar(); } } else if (!RK.balik) { w.innerHTML = rkRincianRangka(); rkMasuk(); }
  var r = await rkAmbil(tgl, true);
  if (!el('rkWadah') || tgl !== RK.tgl) { return; }
  if (r.kode_hasil !== 'OK') {
    if (!lama && !RK.balik) {
      var jar = r.kode_hasil === 'GALAT_JARINGAN', n = RK.ulangN || 0;
      el('rkWadah').innerHTML = rkKepalaTgl() + '<div class="kartu"><p class="m">' + esc(jar ? 'Server belum merespons.' + (n < 2 ? ' Mencoba lagi otomatis…' : '') : pesanHasil(r).teks) + '</p>' + (jar ? '<button type="button" class="k" onclick="RK.ulangN=0;rkMuat()">Coba lagi</button>' : '') + '</div>';
      if (jar && n < 2) { RK.ulangN = n + 1; setTimeout(function () { if (el('rkWadah') && tgl === RK.tgl && !RK.cache[tgl]) { rkMuat(); } }, 2500); }   // Index 490: gagal jaringan: coba lagi otomatis (maks. 2 kali) tanpa menunggu pengguna
    }
    return;
  }
  RK.ulangN = 0;
  var d = RK.cache[tgl]; RK.d = d;
  if (JSON.stringify(d) !== tua && !RK.balik) { rkGambar(); }
}
/* ===== CH-091: data RKH dimuat lebih dulu; kartu tanggal digabung dengan info Pemegang RKH ===== */
function rkTglTeks(t) { var h0 = rkIsoHariIni(); return t === h0 ? 'Hari ini' : (t === rkGeser(h0, 1) ? 'Besok' : khTgl(t)); }
function rkDaftarTgl() {
  var h0 = rkIsoHariIni(), b = rkGeser(h0, 1), l = [h0, b];
  (RK.kal || []).forEach(function (t) { if (t > b && l.indexOf(t) < 0) { l.push(t); } });
  l = l.slice(0, 8);
  if (RK.tgl && l.indexOf(RK.tgl) < 0) { l.push(RK.tgl); }
  return l.sort();
}
function rkTglSub(t) { return khTgl(t) + (t < rkIsoHariIni() ? ' · riwayat' : ''); }
var DDK = 'rk';
function smTglTeks(t) { var h0 = rkIsoHariIni(); return t === h0 ? 'Hari ini' : (t === rkGeser(h0, -1) ? 'Kemarin' : khTgl(t)); }
function smDaftarTgl() { var h0 = rkIsoHariIni(), l = [h0]; (SM.daftar || []).forEach(function (x) { if (l.indexOf(x.tanggal) < 0) { l.push(x.tanggal); } }); if (SM.tgl && l.indexOf(SM.tgl) < 0) { l.push(SM.tgl); } return l.sort().reverse(); }
function smRoda() { rkKalBuka(SM.tgl, function (iso) { if (iso !== SM.tgl) { smPilihTgl(iso); } }, (SM.daftar || []).map(function (x) { return x.tanggal; })); }
function rkHdIsi(ctx, kanan, sub) {   // isi header "Hari ini ▾": ctx 'rk' (RKH) atau 'sm' (Submission)
  if (ctx === 'sm' || ctx === 'rk') { var gt = ctx === 'sm' ? SM.tgl : RK.tgl, h0s = rkIsoHariIni(), rl = gt === h0s ? tt('Hari ini') : (gt === rkGeser(h0s, -1) ? tt('Kemarin') : (ctx === 'rk' && gt === rkGeser(h0s, 1) ? tt('Besok') : '')); return '<div class="pj-hr">' + pjIb('kembali', 'Daftar', ctx === 'sm' ? 'smKembali()' : 'rkKembali()') + '<div class="pj-hn"><h2>' + esc(smTglPanjang(gt)) + '</h2>' + (function () { var ch = (ctx === 'rk' && RK.mode === 'rincian' && RK.d && RK.d.hari_kerja) ? rkChipDetail(RK.d) : ''; return (rl || ch || sub) ? '<p class="pj-t rk-ptc">' + (rl ? '<span>' + esc(rl) + '</span>' : '') + ch + (sub || '') + '</p>' : ''; })() + '</div>' + (kanan || '') + '</div>'; }
  var sm = ctx === 'sm', tgl = sm ? SM.tgl : RK.tgl, daf = sm ? smDaftarTgl() : rkDaftarTgl(), tx = sm ? smTglTeks : rkTglTeks, sb = sm ? function (t) { return rkTglSub(t); } : rkTglSub;
  DDK = ctx;
  return '<div class="rk-hi"><div class="rk-dd"><button type="button" class="rk-dt" id="rkDtBtn" aria-haspopup="dialog" onclick="rkDtKlik(\'' + ctx + '\')" aria-label="' + (sm ? 'Pilih tanggal Submission' : 'Pilih tanggal RKH') + '">' + esc(tx(tgl)) + '<span aria-hidden="true">▾</span></button></div>' + (kanan || '') + '</div>';
}
function rkDtKlik(ctx) { if (ctx === 'sm') { smRoda(); } else { rkRoda(); } }   // CH-100: klik tanggal langsung membuka kalender
function rkTambahDetailTampil() {   // Index 618: halaman detail: tombol Tambah hanya untuk draft yang dapat diisi (tanggal mengikuti draft); RKH Submit tanpa hak: tombol menjelaskan penguncian; Final/libur: tidak ada
  var d = RK.d; if (!d || !d.hari_kerja || !d.hak) { return false; }
  if (d.hak.kegiatan_staff) { return true; }   // CH-275: kegiatan Staff sendiri dapat ditambah sampai akhir hari, juga sesudah Final
  if (d.final) { return false; }
  return d.submit ? !d.hak.buat : !!d.hak.buat;
}
function rkHeader(bisaTambah) {   // header lengket di dalam kartu: "Hari ini ▾" (kiri); tombol "+ Tambah rencana kerja" dan "Submit RKH" (kanan)
  var tb = rkTombolSalin(RK.d) + (bisaTambah && rkTambahDetailTampil() ? '<button type="button" class="rk-tb rk-tm" onclick="rkTambahMulai()"><span class="tb-p">+ Tambah rencana kerja</span><span class="tb-s">+ Tambah RKH</span></button>' : '') + (rkBanyakBisa(RK.d) ? '<button type="button" id="rkBanyakBtn" class="rk-tb s rk-et" aria-label="Edit RKH" onclick="rkBanyakBuka()"><svg viewBox="0 0 24 24" aria-hidden="true">' + IB_IKON.ubahBanyak + '</svg><span class="rk-et-t">Edit RKH</span></button>' : '') + rkTombolSubmit(RK.d);
  return '<div class="rk-hd">' + rkHdIsi('rk', tb ? '<div class="rk-ha">' + tb + '</div>' : '') + '</div>';
}
function rkDdTutup() { var l = el('rkDdL'), b = el('rkDtBtn'); if (l) { l.hidden = true; } if (b) { b.setAttribute('aria-expanded', 'false'); } document.removeEventListener('click', rkDdLuar); document.removeEventListener('keydown', rkDdEsc); }
function rkDdLuar(e) { if (!e.target.closest || !e.target.closest('.rk-dd')) { rkDdTutup(); } }
function rkDdEsc(e) { if (e.key === 'Escape') { rkDdTutup(); var b = el('rkDtBtn'); if (b) { b.focus(); } } }
function rkDdToggle(e) {
  var l = el('rkDdL'), b = el('rkDtBtn'); if (!l) { return; }
  if (!l.hidden) { rkDdTutup(); return; }
  l.hidden = false; b.setAttribute('aria-expanded', 'true');
  setTimeout(function () { document.addEventListener('click', rkDdLuar); document.addEventListener('keydown', rkDdEsc); }, 0);
}
function rkDdPilih(t) { rkDdTutup(); if (DDK === 'sm') { if (!t) { smRoda(); } else if (t !== SM.tgl) { smPilihTgl(t); } return; } if (!t) { rkRoda(); } else if (t !== RK.tgl) { rkPilihTgl(t); } }
function rkChipDetail(d) {   // Index 585: chip status di bawah tanggal, sama dengan kartu di daftar RKH
  var st = d.final ? '<span class="pn-chip pn-k3">' + esc(tt('Final')) + '</span>' : (d.submit ? '<span class="pn-chip pn-k3">' + esc(tt('Disubmit')) + '</span>' : '<span class="pn-chip pn-k1">' + esc(tt('Draft')) + '</span>');
  return st + (d.total_tim === 0 ? '' : d.lengkap ? '<span class="pn-chip pn-k2">' + esc(tt('Lengkap')) + '</span>' : '<span class="pn-chip tk-tl">' + esc(tt('Belum lengkap')) + '</span>');
}
var IK_ADM = '<svg viewBox="0 0 24 24"><path d="M9 4h6v3H9zM6 5.5h12V21H6z"/></svg>', IK_DTN = '<svg viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/></svg>';
function rkInfoKartu(d) {   // Index 586: kartu info tiga kolom seperti Submission: Orang (Danton dulu) | Batas waktu | Status dan Submit
  var pm = rkPetaOrang(d);
  var pt = function (o, peran, svg) { return o && o.id ? '<div class="sm-pt"><span class="sm-pa">' + rkAv(pm, o.id, o.nama) + '<i class="sm-pb" aria-hidden="true">' + svg + '</i></span><span class="sm-pn"><b>' + esc(o.nama || '—') + '</b><span class="m">' + esc(tt(peran)) + (o.draft ? ' (draft)' : '') + '</span></span></div>' : '<div class="sm-pt sm-kosong"><span class="sm-pa sm-pa0" aria-hidden="true"><i class="sm-pb">' + svg + '</i></span><span class="sm-pn"><b class="m">' + esc(tt('Belum ditugaskan')) + '</b><span class="m">' + esc(tt(peran)) + '</span></span></div>'; };   // Index 602: peran kosong diberi keterangan agar kolom tidak tampak kosong
  var br = function (l, v) { return '<div class="sm-br"><span>' + esc(tt(l)) + '</span><b>' + v + '</b></div>'; };
  var kol = function (j, b) { return '<div class="sm-c"><div class="sm-cj"><span>' + esc(tt(j)) + '</span></div>' + b + '</div>'; };
  var orang = '<div class="sm-org">' + pt(d.danton && d.danton.id ? d.danton : (d.danton_draft || d.danton), 'Danton', IK_DTN) + pt(d.admin_harian && d.admin_harian.id ? d.admin_harian : (d.admin_draft || d.admin_harian), 'Admin Harian', IK_ADM) + '</div>';
  var wk = (d.tenggat_rkh ? br('Deadline Submit RKH', esc(rkWkt(d.tenggat_rkh))) : '') + br('Cutoff RKH', d.cutoff_waktu ? esc(rkWkt(d.cutoff_waktu)) : esc(d.cutoff) + ' WIB') + br('Jam kerja', esc((d.jam_kerja || []).map(function (z) { return z[0] + '–' + z[1]; }).join(', ') || '—'));
  var f = d.final_info, sb = d.submit ? br('Submit', esc(d.submit.oleh || '—') + ' · ' + esc(rkWkt(d.submit.waktu))) : br('Submit', esc(tt('Belum disubmit'))), sn = '';
  if (d.edit_staff) { sb += br('Diedit Staff', esc(d.edit_staff.jumlah) + ' ' + esc(tt('kali')) + ' · ' + esc(rkWkt(d.edit_staff.terakhir))); }
  if (f) {
    sb += br('RKH Final', esc(rkWkt(f.waktu_final))) + ((d.submit && f.waktu_kirim === d.submit.waktu) ? '' : br('Waktu kirim', f.waktu_kirim ? esc(rkWkt(f.waktu_kirim)) : esc(tt('Tidak disubmit'))));   // Index 644: sama dengan waktu Submit = tidak diulang
    if (f.penanda && f.penanda.length) { sn += '<div style="margin-top:6px">' + f.penanda.map(function (x) { return '<span class="pill p-wait" style="position:static;margin-right:4px">' + esc(RK_PENANDA[x] || x) + '</span>'; }).join('') + '</div>'; }
    if (f.belum_terplot) { sn += '<div class="m" style="margin-top:6px">' + esc(tt('Belum terplot saat Final')) + ': ' + esc(f.belum_terplot) + '</div>'; }
  }
  var nli = rkNilaiInfo(d);   // Index 643: keterangan nilai pembuatan RKH
  if (nli) { sb += br('Nilai pembuatan RKH', nli.hidup ? '<span id="rkNlV">' + rkNilaiIsi(nli) + '</span>' : rkNilaiIsi(nli)); }
  sb += '<div class="m rk-nt">' + esc(d.final ? tt('RKH ini final dan tidak dapat diubah siapa pun.') : tt('Dapat disusun sampai Cutoff') + rkCutTeks(d)) + '</div>';   // Index 617: catatan Cutoff menempati sel kosong di kanan baris terakhir (rata kanan)
  return '<div class="kartu sm-rg rk-rg">' + kol('Orang', orang) + kol('Batas waktu (WIB)', wk) + kol('Status dan Submit', '<div class="rk-rows">' + sb + '</div>' + sn) + '</div>';
}
function rkInfoAtas(d) {   // sama dengan bagian atas Submission: Admin Harian dan Danton berfoto, status di kanan
  var pm = rkPetaOrang(d), av = function (o) {
    if (!o || !o.id) { return '<b>—</b>'; }
    var a = pm[o.id] || {}; return '<span class="sm-ao">' + fotoAvt(awalNama(o.nama), {id: o.id, ada_foto: a.ada_foto, jk: a.jk}) + '<b>' + esc(o.nama || '—') + '</b>' + (o.draft ? ' <span class="m">(draft)</span>' : '') + '</span>';
  };
  return '<div class="rk-if"><div class="m grow sm-ad" style="margin-top:4px">Admin Harian: ' + av(d.admin_harian && d.admin_harian.id ? d.admin_harian : (d.admin_draft || d.admin_harian)) + ' <span aria-hidden="true">·</span> Danton: ' + av(d.danton && d.danton.id ? d.danton : (d.danton_draft || d.danton)) + '</div>' +
    (d.hari_kerja ? (d.final ? '<span class="pill p-off" style="position:static">Final</span>' : (d.lengkap ? '<span class="pill p-ok" style="position:static">Lengkap</span>' : '<span class="pill p-wait" style="position:static">Belum lengkap</span>')) : '') + '</div>';
}
function rkRoda() { rkKalBuka(RK.tgl, function (iso) { if (iso !== RK.tgl) { rkPilihTgl(iso); } }, (RK.kal || []).concat(RK.riwTgl || (RK.riw || []).map(function (x) { return x.t; }))); }   // CH-100: kalender (bukan roda); titik = tanggal yang punya RKH
function rkRiwayatGambar() {   // Index 582: Riwayat RKH kini menjadi kelompok kartu di daftar RKH, bukan kartu di bawah rincian
  var w = el('rkRiwayat'); if (!w) { return; }
  w.innerHTML = ''; return;
  var l = RK.riw || [];
  if (!l.length) { w.innerHTML = '<div class="kartu"><h3 class="rw-j lk1">Riwayat RKH</h3><p class="m">Belum ada riwayat RKH untuk 45 hari terakhir.</p></div>'; return; }
  RK.rwBuka = RK.rwBuka || {};
  w.innerHTML = '<div class="kartu"><h3 class="rw-j lk1">Riwayat RKH</h3><div class="rw-l">' + l.map(function (x) {
    var st = x.final ? (x.lengkap ? '<span class="pill p-off" style="position:static">Final</span>' : '<span class="pill p-wait" style="position:static">Final · belum lengkap</span>') : '<span class="pill p-wait" style="position:static">Draft</span>';
    var d = RK.cache[x.t], terbuka = !!RK.rwBuka[x.t];
    var isi = !terbuka ? '' : (d ? rkAktivitasHtml(d, 'Activity direncanakan') : skB('46%', 16) + skGaris(3));
    return '<details class="rw-d" data-t="' + x.t + '"' + (terbuka ? ' open' : '') + ' ontoggle="rkRiwayatToggle(this)"><summary><span class="rw-t">' + esc(khTgl(x.t)) + '</span><span class="m grow">' + esc(x.n) + ' kegiatan</span>' + st + '<span class="rw-cv" aria-hidden="true">›</span></summary><div class="rw-i">' + isi + '</div></details>';
  }).join('') + '</div></div>';
  try { fotoMuat(); } catch (e) {}
}
/* ===== Index 582 (CH-146): halaman RKH = kartu per tanggal (kaca, 2 kolom, berkelompok) -> klik = rincian RKH tanggal itu ===== */
function rkKartuUpsert(d) {   // hasil simpan/hapus langsung memperbarui kartu tanpa menunggu kalender dimuat ulang
  var l = (RK.kartu || []).filter(function (x) { return x.t !== d.tanggal; });
  if (rkSemuaRencana(d).length) {
    var pm = rkPetaOrang(d), fi = function (id) { var o = pm[id] || {}; return {ada: !!o.ada_foto, jk: o.jk || ''}; }, ah0 = d.admin_harian || {}, dn0 = d.danton || {}, ah = ah0.id ? ah0 : (d.admin_draft || {}), dn = dn0.id ? dn0 : (d.danton_draft || {}), fa = fi(ah.id), fd = fi(dn.id);
    l.push({t: d.tanggal, n: d.rencana.length, ns: (d.staff_rencana || []).length, staff_saja: d.total_tim === 0 && !d.rencana.length, final: !!d.final, lengkap: !!d.lengkap, submit: d.submit ? d.submit.waktu : '', kerja: !!d.hari_kerja, draft: !!((!ah0.id && ah.id) || (!dn0.id && dn.id)), admin_id: ah.id || '', admin_nama: ah.nama || '', admin_foto: fa.ada, admin_jk: fa.jk, danton_id: dn.id || '', danton_nama: dn.nama || '', danton_foto: fd.ada, danton_jk: fd.jk});
  }
  RK.kartu = l.sort(function (a, b) { return a.t < b.t ? -1 : 1; });
}
function rkOrangKartu(id, nama, foto, jk, label, draft) { return nama ? '<span class="sm-ao dk-tip" data-tip="' + esc(tt(label)) + '"><span class="sm-lb">' + esc(tt(label) + (draft ? ' (draft)' : '')) + ' :</span>' + fotoAvt(awalNama(nama), {id: id || '', ada_foto: !!foto, jk: jk || ''}) + '<b>' + esc(nama) + '</b></span>' : ''; }   // Index 624: label peran sebelum foto
/* ===== Index 766: pil kartu daftar dipadatkan (disetujui pemilik 2 Des): satu pil status utama; penanda waktu jadi teks; Lengkap/Terlambat jadi ikon di HP; pil yang sama dengan judul grup disembunyikan; pil tidak turun baris ===== */
var KT_GRUP = '';   // grup yang sedang digambar ('T' = Perlu tindakan Anda; status Task = judul grup): pil yang sama dengan judul grup disembunyikan
Object.assign(KAMUS, {"Tindakan": "Action", "Review Staff": "Staff review", "Keputusan Anda": "Your decision", "Tidak submit": "Not submitted", "Selesai telat": "Done late"});
function ktIkon(jenis, label) {   // ikon bulat kecil untuk HP; ketuk menampilkan keterangan (tidak membuka kartu)
  var t = tt(label);
  return '<span class="pn-ik kt-hp ' + jenis + '" role="img" aria-label="' + esc(t) + '" title="' + esc(t) + '" data-tip="' + esc(t) + '" onclick="ktTip(this,event)">' + (jenis === 'ok' ? '✓' : '!') + '</span>';
}
function ktTip(e, ev) { if (ev) { ev.stopPropagation(); ev.preventDefault(); } e.classList.add('tampil'); setTimeout(function () { e.classList.remove('tampil'); }, 2600); }
function ktLengkap(l) { return l ? ktIkon('ok', 'Lengkap') + '<span class="pn-chip pn-k2 kt-dt">' + esc(tt('Lengkap')) + '</span>' : ktIkon('no', 'Belum lengkap') + '<span class="pn-chip tk-tl kt-dt">' + esc(tt('Belum lengkap')) + '</span>'; }
function ktTelat() { return ktIkon('no', 'Terlambat') + '<span class="pn-chip pn-k1 tk-tl kt-dt">' + esc(tt('Terlambat')) + '</span>'; }
function ktAwal(rel, gil) { return (gil ? '<b class="kt-gil">' + esc(gil) + '</b> · ' : '') + (rel ? '<b class="kt-rel">' + esc(rel) + '</b> · ' : ''); }
function rkKartuHtml(x) {
  var h0 = rkIsoHariIni(), perlu = !!(TND_X && TND_X.rkh_tgl === x.t && !x.submit && (TND.rkh || 0) > 0);
  var rel = x.t === h0 ? tt('Hari ini') : (x.t === rkGeser(h0, 1) ? tt('Besok') : (x.t === rkGeser(h0, -1) ? tt('Kemarin') : ''));
  var st = x.final ? '<span class="pn-chip pn-k3">' + esc(tt('Final')) + '</span>' : (x.submit ? '<span class="pn-chip pn-k3">' + esc(tt('Disubmit')) + '</span>' : '<span class="pn-chip pn-k1">' + esc(tt('Draft')) + '</span>');
  var lk = x.staff_saja ? '' : ktLengkap(x.lengkap);
  var info = [(x.n + (x.ns || 0)) + ' ' + tt('rencana activity')];
  if (x.submit) { info.push(tt('Disubmit') + ' ' + rkWkt(x.submit)); } else if (!x.final && !x.staff_saja && RK.cutoff) { info.push('Cutoff ' + RK.cutoff + ' WIB'); }
  var orang = rkOrangKartu(x.danton_id, x.danton_nama, x.danton_foto, x.danton_jk, 'Danton', x.draft);   // Index 622: daftar RKH hanya menampilkan Danton (tanggung jawab Danton); Admin Harian hanya di daftar Submission
  return '<button type="button" class="kartu pj-k sm-k2' + (perlu ? ' pj-perlu' : '') + '" onclick="rkBuka(\'' + esc(x.t) + '\')"><div class="pn-st"><h2>' + esc(smTglPanjang(x.t)) + '</h2><span class="grow"></span>' +
    (perlu ? '<span class="pn-chip pj-tn">' + esc(tt('Tindakan')) + '</span>' : '') + st + lk + '</div>' +
    '<div class="tk-bw" style="margin-top:10px"><div class="tk-td">' + ktAwal(rel) + info.map(function (z) { return esc(z); }).join(' · ') + '</div>' + (orang ? '<span class="rk-ko">' + orang + '</span>' : '') + '</div></button>';
}
function rkBulanDaftar() {   // bulan yang dapat dipilih: bulan berjalan + bulan yang punya RKH (terbaru dulu)
  var ini = RK.bulanIni || rkIsoHariIni().slice(0, 7), m = {}; m[ini] = 1; (RK.bulanAda || []).forEach(function (x) { m[x] = 1; }); if (RK.bulan) { m[RK.bulan] = 1; }
  return Object.keys(m).sort().reverse().map(function (x) { return [x, skpPeriodeTeks('BULAN', x) + (x === ini ? ' · ' + tt('bulan ini') : '')]; });
}
function rkRiwayatHtml(arr) {
  var kep = '<div class="dk-gh">' + esc(tt('Riwayat')) + ' <span class="dk-gn">' + (RK.riwMuat ? '…' : arr.length) + '</span></div>';
  var isi = RK.riwMuat ? '<div class="pj-g">' + skKartu(skB('34%', 18) + skB('58%', 12) + skB('100%', 12, ';margin:14px 0 0')) + skKartu(skB('34%', 18) + skB('58%', 12) + skB('100%', 12, ';margin:14px 0 0')) + '</div>'
    : (arr.length ? '<div class="pj-g">' + arr.map(rkKartuHtml).join('') + '</div>' : '<div class="kartu"><p class="m">' + esc(tt('Belum ada RKH pada bulan yang dipilih.')) + '</p></div>');
  return '<div class="dk-sec">' + kep + isi + '</div>';
}
function rkBulanPilih(v) {   // pilih bulan Riwayat: data bulan yang sudah pernah dimuat tampil seketika, lalu disegarkan senyap
  var ini = RK.bulanIni || rkIsoHariIni().slice(0, 7); RK.bulan = v === ini ? '' : v;
  var k = RK.kartuBulan && RK.kartuBulan[v], h0 = rkIsoHariIni();
  if (k) { RK.kartu = k; RK.riwMuat = false; }
  else { RK.kartu = (RK.kartu || []).filter(function (x) { return x.t >= h0; }); RK.riwMuat = true; }
  if (el('rkWadah') && RK.mode === 'daftar') { rkDaftarGambar(); }
  RK.kalP = null; rkMuatKal();
}
function rkGrupHtml(judul, arr) { return '<div class="dk-sec"><div class="dk-gh">' + esc(judul) + ' <span class="dk-gn">' + arr.length + '</span></div><div class="pj-g">' + arr.map(rkKartuHtml).join('') + '</div></div>'; }
function rkHariIniUsai() {   // Web 1159: jam kerja hari ini sudah lewat? Bila jam kerja belum diketahui, dianggap belum
  var h = rkIsoHariIni(), a = RK.jkHari && RK.jkHari[new Date(h + 'T00:00:00Z').getUTCDay()], akhir = a && a.length ? a[a.length - 1][1] : '';
  if (!akhir) { var c = RB.cache && RB.cache.HARI_INI; akhir = (c && c.tanggal === h && c.akhir_kerja) || ''; }
  return !!akhir && !(RK.libur && RK.libur[h]) && rbMenitSkrg() >= rkMenit(akhir);
}
setInterval(function () { if (RK.mode === 'daftar' && RK.kartu && el('rkWadah') && !el('dlg') && rkHariIniUsai() !== RK.usaiGambar) { rkDaftarGambar(); } }, 30000);
function rkDaftarRangka() { return smDaftarRangka(); }
function rkDaftarMuat() {
  var w = el('rkWadah'); if (!w) { return; }
  w.className = 'pj-w';
  if (RK.kartu) { rkDaftarGambar(); } else { w.innerHTML = rkDaftarRangka(); rkMasuk(); }
  rkMuatKal();
}
function rkDaftarGalat(pesan) { var w = el('rkWadah'); if (w) { w.className = 'pj-w'; w.innerHTML = '<div class="kartu"><p class="m">' + esc(tt(pesan || 'Server belum merespons.')) + '</p><button type="button" class="k" onclick="rkDaftarMuat()">' + esc(tt('Coba lagi')) + '</button></div>'; } }
function rkDaftarGambar() {
  var w = el('rkWadah'); if (!w || RK.mode !== 'daftar') { return; }
  if (!RK.kartu) { return; }
  var dariSk = !!w.querySelector('.sk'); w.className = 'pj-w';
  var h0 = rkIsoHariIni(), l = RK.kartu, perluT = (TND_X && TND_X.rkh_tgl && (TND.rkh || 0) > 0) ? TND_X.rkh_tgl : '';
  var tind = l.filter(function (x) { return x.t === perluT && !x.submit; });
  var usai = RK.usaiGambar = rkHariIniUsai(), lalu = function (x) { return x.t < h0 || (usai && x.t === h0); };   // Web 1159: setelah jam kerja selesai, RKH hari ini turun ke Riwayat
  var depan = l.filter(function (x) { return !lalu(x) && tind.indexOf(x) < 0; }).sort(function (a, b) { return a.t < b.t ? -1 : 1; });
  var blnIni = !RK.bulan || RK.bulan === h0.slice(0, 7);
  var riw = l.filter(function (x) { return lalu(x) && tind.indexOf(x) < 0 && (x.t !== h0 || blnIni); }).sort(function (a, b) { return a.t < b.t ? 1 : -1; });
  var tambah = (khWm() || khStaff()) ? '<button type="button" class="rk-tb rk-tm" onclick="rkTambahMulai()"><span class="tb-p">+ ' + esc(tt('Tambah rencana kerja')) + '</span><span class="tb-s">+ ' + esc(tt('Tambah RKH')) + '</span></button>' : '';
  var bd = (riw.length || RK.riwMuat || (RK.bulanAda && RK.bulanAda.length) || RK.bulan) ? ddHtml(tt('Bulan'), rkBulanDaftar(), RK.bulan || RK.bulanIni || rkIsoHariIni().slice(0, 7), 'rkBulanPilih') : '';   // Index 650: pemilih bulan sejajar di kartu header
  var kep = '<div class="kartu pj-lh pj-1b"><div class="pn-st"><h2>' + esc(tt('Daftar RKH')) + '</h2><span class="grow"></span>' + bd + tambah + '</div></div>', isi = '';
  if (tind.length) { isi += rkGrupHtml(tt('Perlu tindakan Anda'), tind); }
  if (depan.length) { isi += rkGrupHtml(tt(usai ? 'Akan datang' : 'Hari ini dan akan datang'), depan); }   // Index 647: hari ini ikut kelompok ini, judul menyatakannya
  if (riw.length || RK.riwMuat || (RK.bulanAda && RK.bulanAda.length) || RK.bulan) { isi += rkRiwayatHtml(riw); }   // Index 648: Riwayat per bulan (pemilih bulan seperti Performance Bulanan)
  if (!isi) { isi = '<div class="kartu"><p class="m">' + esc(tt('Belum ada draft RKH. Tekan "Tambah rencana kerja" untuk menyusun rencana.')) + '</p></div>'; }
  w.innerHTML = kep + isi;
  rkMasuk(dariSk); try { fotoMuat(); } catch (e) {} dkLhUkur();
}
function rkPindah(arah, set) {   // sama dengan Submission: halaman lama bergeser keluar, halaman baru masuk dari sisi berlawanan; gulir daftar diingat
  var w = el('rkWadah'); if (RK.pindah) { return; }
  if (arah === 'maju') { RK.y = window.scrollY || window.pageYOffset || 0; }
  var tampil = function () { if (RK.mode === 'rincian') { rkMuat(); } else { rkDaftarMuat(); } };
  var pulih = function () { if (arah === 'mundur') { var y = RK.y; RK.y = 0; ypPulihMulai(y); } };
  var lanjut = function () { RK.pindah = false; RK.masuk = arah; window.scrollTo(0, 0); set(); tampil(); pulih(); };
  if (!w || !w.animate || pjKurang()) { RK.masuk = ''; set(); tampil(); pulih(); return; }
  RK.pindah = true;
  var k = w.animate([{opacity: 1, transform: 'none'}, {opacity: 0, transform: 'translateX(' + (arah === 'maju' ? -36 : 36) + 'px) scale(.99)'}], {duration: 190, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards'});
  k.finished.then(function () { k.cancel(); lanjut(); }, function () { try { k.cancel(); } catch (x) { /* abaikan */ } lanjut(); });
}
function rkMasuk(halus) {
  var a = RK.masuk; RK.masuk = ''; var w = el('rkWadah');
  if ((!a && !halus) || !w || !w.animate || pjKurang()) { return; }
  var dx = a === 'maju' ? 44 : (a === 'mundur' ? -44 : 0), E = 'cubic-bezier(.22,1,.36,1)', n = [];
  Array.prototype.forEach.call(w.querySelectorAll(':scope > .kartu, :scope .pj-g > .kartu, :scope > .rk-w > .kartu, :scope .rk-gr > .kartu, :scope .rk-kn > .kartu'), function (c) { n.push(c); });
  n.forEach(function (c, i) { c.animate([{opacity: 0, transform: 'translate(' + dx + 'px,' + (dx ? 0 : 10) + 'px) scale(.985)'}, {opacity: 1, transform: 'none'}], {duration: 520, delay: Math.min(i, 7) * 55, easing: E, fill: 'backwards'}); });
}
function rkBuka(t) { rkPindah('maju', function () { RK.tgl = t; RK.mode = 'rincian'; RK.d = RK.cache[t] || null; }); }
function rkKembali() {
  if (el('rkPanel')) { rkPanelTutup(true); }
  rkPindah('mundur', function () { RK.mode = 'daftar'; RK.tgl = rkIsoHariIni(); RK.d = RK.cache[RK.tgl] || null; });
}
function rkRiwayatToggle(dt) {
  var t = dt.getAttribute('data-t'); RK.rwBuka = RK.rwBuka || {}; if (!!RK.rwBuka[t] === dt.open) { return; }
  RK.rwBuka[t] = dt.open; if (!dt.open) { return; }
  var d = RK.cache[t], i = dt.querySelector('.rw-i');
  if (d) { i.innerHTML = rkAktivitasHtml(d, 'Activity direncanakan'); try { fotoMuat(); } catch (e) {} return; }
  i.innerHTML = skB('46%', 16) + skGaris(3);
  rkAmbil(t, false, true).then(function () { var e = document.querySelector('#rkRiwayat details[data-t="' + t + '"] .rw-i'); if (e && RK.cache[t]) { e.innerHTML = rkAktivitasHtml(RK.cache[t], 'Activity direncanakan'); try { fotoMuat(); } catch (x) {} } });
}
function rkBukaRiwayat(t) { rkPilihTgl(t); try { window.scrollTo({top: 0, behavior: 'smooth'}); } catch (e) { window.scrollTo(0, 0); } setTimeout(rkRiwayatGambar, 0); }
function rkKepalaTgl() { return '<div class="rk-w"><div class="kartu rk-k1 rk-top">' + rkHeader(false) + '</div></div>'; }   // kerangka saat data belum ada
function rkMuatKal() {
  if (RK.kalP) { return RK.kalP; }
  var bln = RK.bulan || '', dk = {tanggal: rkIsoHariIni()}; if (bln) { dk.bulan = bln; }   // Index 648 (CH-159): filter bulan Riwayat
  RK.kalP = ambil('rkh_kalender', rkData(dk), {senyap: true}).then(function (r) {
    RK.kalP = null;
    if (r.kode_hasil !== 'OK' || !r.data) { if (RK.mode === 'daftar' && !RK.kartu && el('rkWadah')) { rkDaftarGalat(); } return; }
    var baru = JSON.stringify(r.data.tanggal), tua = JSON.stringify(RK.kal || []);
    RK.kal = r.data.tanggal; RK.libur = {}; (r.data.libur || []).forEach(function (t) { RK.libur[t] = true; });
    RK.riw = r.data.riwayat || []; RK.cutoff = r.data.cutoff || '';
    if (r.data.bulan_ada) { RK.bulanAda = r.data.bulan_ada; RK.bulanIni = r.data.bulan_ini || RK.bulanIni; } if (r.data.riw_tgl) { RK.riwTgl = r.data.riw_tgl; }
    if (Array.isArray(r.data.kartu)) {
      var bp = r.data.bulan || '', aktifB = RK.bulan || RK.bulanIni || bp; if (bp && !RK.kartuBulan) { RK.kartuBulan = {}; } if (bp) { RK.kartuBulan[bp] = r.data.kartu; }
      if (!bp || bp === aktifB) { var kBaru = JSON.stringify(r.data.kartu), kTua = JSON.stringify(RK.kartu), muat = RK.riwMuat; RK.riwMuat = false; RK.kartu = r.data.kartu; if ((kBaru !== kTua || muat) && RK.mode === 'daftar' && el('rkWadah')) { rkDaftarGambar(); } }
      else if ((RK.bulan || '') !== bln) { rkMuatKal(); }   // pengguna sudah pindah bulan saat menunggu: ambil bulan yang kini dipilih
    }
    else if (RK.mode === 'daftar' && !RK.kartu && el('rkWadah')) { rkDaftarGalat('Versi server belum mendukung daftar RKH. Buat versi baru web app Proyek A, lalu muat ulang halaman.'); }   // server lama tidak mengirim data kartu
    if (baru !== tua && el('rkWadah') && !RK.balik && RK.d && RK.mode === 'rincian') { rkGambar(); }
  }, function () { RK.kalP = null; if (RK.mode === 'daftar' && !RK.kartu && el('rkWadah')) { rkDaftarGalat(); } });
  return RK.kalP;
}
function rkKatalogSegar() {   // katalog tim dimuat/diperbarui di latar; tidak mengganggu form yang sedang terbuka
  if (RK.katP) { return RK.katP; }
  RK.katP = ambil('ta_katalog', {}, {senyap: true}).then(function (r) {
    RK.katP = null;
    if (r.kode_hasil === 'OK' && !el('rkPanel')) { KAT.d = r.data; }
  }, function () { RK.katP = null; });
  return RK.katP;
}
async function rkPraMuat(paksa, tahap) {   // saat TEMPS dibuka, isi menu RKH disiapkan lebih dulu; Index 490: tahap 1 (rencana hari ini + kalender) paling awal dan ringan; tahap 2 (katalog, besok, riwayat) menyusul
  if (!SAYA || !TOKEN || !rkBolehLihat() || rkButuhTim()) { return; }
  if (!RK.tgl) { RK.tgl = rkIsoHariIni(); }
  var tg = RK.tgl;
  if (tahap !== 2) {
    if (paksa) { RK.tT = {}; }
    await Promise.all([rkAmbil(tg, true, true, paksa), rkMuatKal()]);
    if (!RK.d && RK.cache[RK.tgl]) { RK.d = RK.cache[RK.tgl]; }
    if (tahap === 1) { return; }
  }
  await (((KAT.d && KAT.d.sub && !paksa) ? Promise.resolve() : rkKatalogSegar()));
  var h0 = rkIsoHariIni(), b = rkGeser(h0, 1);
  var batas = rkGeser(h0, -RIWAYAT_PRA);   // CH-102: riwayat dipra-muat hanya RIWAYAT_PRA hari ke belakang
  var daftar = [h0, b].concat((RK.kal || []).slice(0, 4)).concat((RK.riw || []).map(function (x) { return x.t; }).filter(function (t) { return t >= batas; }));
  await praAntre(daftar.filter(function (t) { return paksa || !RK.cache[t]; }).map(function (t) { return function () { return rkAmbil(t, false, true, paksa).catch(function () {}).then(function () { return (t === h0 || t === b) ? ambil('rkh_riwayat', rkData({tanggal: t}), {senyap: true, langsung: true}).catch(function () {}) : null; }); }; }), 2);   // Index 486: maks. 2 serentak
}
var RIWAYAT_PRA = 7;

/* ===== Web 1093: tombol melayang (layar <= 600 px) untuk "+ Tambah RKH" (daftar RKH), "Edit RKH" (rincian RKH), dan "+ Buat Project" (daftar Project). Tombol asli disembunyikan lewat CSS; tombol melayang meneruskan klik ke tombol asli, jadi seluruh logika tetap satu. ===== */
var RK_FAB = {t: 0, mo: null};
function rkFabSinkron() {
  RK_FAB.t = 0;
  var mobil = !!(window.matchMedia && window.matchMedia('(max-width:600px)').matches), isi = el('isi'), daftar = [];
  if (mobil && isi) {
    var t = isi.querySelector('.pn-st .rk-tm'), e = el('rkBanyakBtn');
    if (t) { daftar.push({k: 't', b: t, teks: '+ ' + tt('Tambah RKH'), ik: ''}); }
    if (e) { var sv = e.querySelector('svg'); daftar.push({k: 'e', b: e, teks: 'Edit RKH', ik: sv ? sv.outerHTML : ''}); }
    var pj = isi.querySelector('.pj-lh .pj-tm');   // WEB 1154: "+ Buat Project" (Staff) ikut melayang
    if (pj) { daftar.push({k: 'p', b: pj, teks: '+ ' + tt('Buat Project'), ik: ''}); }
    var sm = isi.querySelector('#smKirimB');   // Web 1175: Submit (Submission) melayang di HP
    if (sm) { daftar.push({k: 's', b: sm, teks: 'Submit', ik: '<svg viewBox="0 0 24 24" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:1.9;stroke-linejoin:round;stroke-linecap:round"><path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/></svg>'}); }
  }
  var w = el('rkFab');
  if (!daftar.length) { if (w) { w.remove(); } return; }
  if (!w) { w = document.createElement('div'); w.id = 'rkFab'; document.body.appendChild(w); }
  var sig = daftar.map(function (x) { return x.k + x.teks + (x.b.disabled ? '0' : '1') + (x.b.classList.contains('mati') ? 'm' : ''); }).join('|');
  if (w.getAttribute('data-sig') === sig) { return; }
  w.setAttribute('data-sig', sig); w.innerHTML = '';
  daftar.forEach(function (x) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'fb-' + x.k + (x.b.classList.contains('mati') ? ' mati' : ''); b.disabled = !!x.b.disabled;
    b.innerHTML = x.ik + '<span>' + esc(x.teks) + '</span>';
    b.onclick = function () { x.b.click(); };
    w.appendChild(b);
  });
  if (typeof fabPosisi === 'function') { fabPosisi(); }
}
function rkFabJadwal() { if (RK_FAB.t) { return; } RK_FAB.t = requestAnimationFrame(rkFabSinkron); }
(function () {
  function pasang() {
    var isi = document.getElementById('isi'); if (!isi || RK_FAB.mo) { return; }
    RK_FAB.mo = new MutationObserver(rkFabJadwal); RK_FAB.mo.observe(isi, {childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'class']});
    window.addEventListener('resize', rkFabJadwal); rkFabJadwal();
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', pasang); } else { pasang(); }
})();
Object.assign(KAMUS, {'Akan datang': 'Upcoming'});
