/* TEMPS-Web | js/app/26-pramuat-beranda.js | dipecah dari Index.html v860 (baris 13817-14459) | Web 861 | 7 Des 2026 */
/* ===== CH-102: pra-muat semua menu sejak layar sapaan; menu berikutnya terbuka dari cache tanpa kerangka/loading =====
   - Dimulai saat layar sapaan tampil (tombol "Buka TEMPS" tidak menunggu); data disimpan di cache sementara (CA + cache tiap menu).
   - Menu dibuka dari cache terakhir; hanya cache yang berkaitan dengan penulisan yang dibaca ulang (caBasi); data lain diperbarui di latar bila sudah > CA_TTL.
   - Segar ulang global (manual / terjadwal 5 menit) dan ganti mode membaca ulang semuanya. Riwayat RKH/Submission dipra-muat maks. RIWAYAT_PRA (7) hari. */
var PRA = {gen: 0, jalan: false, selesai: false, p: null, mode: ''};
function praAntre(tugas, maks) {   // menjalankan tugas (fungsi yang mengembalikan Promise) dengan paling banyak `maks` serentak, berurutan menurut prioritas
  var i = 0;
  function jalan() { if (i >= tugas.length) { return Promise.resolve(); } var f = tugas[i++]; return latarTunggu().then(f).catch(function () {}).then(jalan); }
  var w = []; for (var k = 0; k < Math.min(maks, tugas.length); k++) { w.push(jalan()); }
  return Promise.all(w);
}
function praBersih() {   // dipakai saat keluar / ganti mode: cache tiap menu dikosongkan
  try {
    RK.jkHari = {}; RK.cache = {}; RK.tT = {}; RK.d = null; RK.kal = null; RK.riw = null; RK.kartu = null; RK.bulan = ''; RK.kartuBulan = {}; RK.bulanAda = null; RK.riwTgl = null; RK.riwMuat = false; RK.mode = 'daftar'; RK.tambahDari = {}; RK.terbang = {}; RK.rwBuka = {};
    SM.cache = {}; SM.d = null; SM.daftar = null; SM.bulan = ''; JAD.cache = {}; JAD.d = null; JAD.edit = {}; JBLN.data = {}; JBLN.bln = ''; JBLN.minggu = []; JBLN.sibuk = false; mbReset();
    KH.tt = null; KH.antre = null; KH.titik = null; CI.d = null; CI.tim = {}; KR.d = null; KR.kunci = ''; RB.cache = {}; RB.lihat = {}; RB.lihatT = {}; RB.peng = null; BS.gagal = {}; BS.gen++;
  } catch (e) {}
}
function praSemua(paksa) {
  if (!SAYA || !TOKEN || (SAYA.status !== 'ACTIVE' && SAYA.status !== 'INACTIVE')) { return Promise.resolve(); }   // CH-105: Working Member tidak punya mode (MODE kosong) tetapi tetap dipra-muat
  if (!paksa && PRA.p && PRA.mode === MODE) { return PRA.p; }
  var gen = ++PRA.gen; PRA.jalan = true; PRA.selesai = false; PRA.mode = MODE;
  PRA.p = praIsi(gen, !!paksa).catch(function () {}).then(function () { if (gen === PRA.gen) { PRA.jalan = false; PRA.selesai = true; } });
  return PRA.p;
}
async function praIsi(gen, paksa) {
  var ok = function () { return gen === PRA.gen && !!SAYA && !!TOKEN; };
  var o = paksa ? {senyap: true, langsung: true} : {senyap: true}, tg = rkIsoHariIni(), adm = MODE === 'ADMINISTRATOR', T = [], batas = rkGeser(tg, -RIWAYAT_PRA);
  var P = 1, urut = 0;   // P = tingkat prioritas (1 dasar, 2 beranda, 3 harian, 4 mingguan, 5 bulanan/jarang); dalam satu tingkat urutan kode dipertahankan
  function tp(fn) { fn._p = P; fn._n = urut++; T.push(fn); }
  function ca(aksi, data) { tp(function () { return ok() ? ambil(aksi, data || {}, o) : null; }); }
  function isi(aksi, data, f) { tp(async function () { if (!ok()) { return; } var r = await ambil(aksi, data, o); if (ok() && r && r.kode_hasil === 'OK' && r.data) { f(r.data); } }); }
  if (SAYA && SAYA.status === 'INACTIVE') {   // Mode Arsip (data tetap): hanya menu Arsip Kerja dan Sertifikat & Raport; gambar pratinjau dokumen dibuat di latar
    P = 1; ca('arsip_kerja_saya'); P = 2; ca('sertifikat_saya_daftar'); ca('raport_bulanan_saya'); ca('sertifikat_saya'); ca('sertifikat_project_lihat'); tp(function () { return ok() ? inaPvPra() : null; });
    T.sort(function (x, y) { return (x._p - y._p) || (x._n - y._n); }); await praAntre(T, 3); return;
  }
  P = 1; if (!adm && rkBolehLihat()) { tp(function () { return ok() ? rkPraMuat(paksa, 1) : null; }); }   // Index 490: rencana RKH hari ini = tugas pertama dari semua (menu paling sering dibuka)
  ca('kebijakan_privasi'); ca('tim_saya'); if (!adm) { ca('pendamping_daftar'); } ca('struktur_tim'); ca('profil_opsi'); ca('foto_status'); ca('arsip_saya');   // 1 DASAR: dipakai hampir semua layar
  P = 2; ca('beranda'); if (lmPeran()) { ca('lapmag_saya'); }   // Web 940: kartu Laporan Magang di Beranda Student
  P = 3; if (khStaff()) { ca('proyek_menunggu'); } if (pjRepoBoleh()) { ca('proyek_repo_daftar'); } if (khWm()) { ca('kehadiran_bulan_saya'); }   // Web 1013: kalender kehadiran Working Member (harian)
  tp(async function () {   // daftar Project lalu detail tiap Project (dibuka dari daftar langsung tampil)
    if (!ok()) { return; } var r = await ambil('proyek_daftar', {}, o); if (!ok() || r.kode_hasil !== 'OK') { return; }
    await praAntre((r.data.project || []).slice(0, 8).map(function (x) { return function () { return ok() ? ambil('proyek_detail', {project_id: x.id}, o) : null; }; }), 3);
    await praAntre((r.data.project || []).slice(0, 8).map(function (x) { return function () { return ok() ? ambil('proyek_rencana', {project_id: x.id}, o) : null; }; }), 3);
    await praAntre((r.data.project || []).slice(0, 8).map(function (x) { return function () { return ok() ? Promise.all([ambil('proyek_laporan_info', {project_id: x.id}, o), ambil('proyek_lampiran_daftar', {project_id: x.id}, o)]) : null; }; }), 3);
  });   // T4.8a: menu Project (harian)
  P = 3; tp(async function () {   // T4.17: menu Task: daftar lalu detail Task terbuka (dibuka dari daftar langsung tampil)
    if (!ok()) { return; } var r = await ambil('task_daftar', {}, o); if (!ok() || r.kode_hasil !== 'OK') { return; }
    var ro = await ambil('task_opsi', {}, o); if (ok() && ro && ro.kode_hasil === 'OK') { TK.opsi = ro.data; TK.opsiMode = MODE; }
    var ts = (r.data.task || []).slice().sort(tkBanding), bk = function (st) { return ts.filter(function (x) { return st.indexOf(x.status) >= 0; }); };   // Index 509: urutan sama dengan daftar; Task Selesai/Dibatalkan ikut dipra-muat (dibuka dari grup Selesai tidak lagi memakai kerangka)
    var tsp = bk(['NOT_STARTED', 'ON_PROGRESS']).slice(0, 24).concat(bk(['DONE']).slice(0, 10), bk(['CANCELLED']).slice(0, 4));
    await praAntre(tsp.map(function (x) { return function () { return ok() ? ambil('task_detail', {task_id: x.id}, o) : null; }; }), 3);
  });
  P = 2;   // 2 BERANDA: layar pertama sesudah masuk
  if (!adm && rkBolehLihat()) {
    P = 4; ca('peringkat_tabel_lihat', {tampilan: 'OVERALL'}); if (khStaff()) { ca('nilai_staff_lihat'); ca('nilai_peer_tinjau', {}); ca('nilai_kepatuhan', {}); ca('ta_staff_daftar'); ca('titik_staff_daftar'); }   // 4 MINGGUAN: asesmen dan skor mingguan
    ca('tautan_report_lihat', {}); if (khWm()) { ca('skor_tabel_lihat', {}); } else { ca('skor_lihat', {jenis: 'MINGGU'}); ca('peringkat_lihat', {jenis: 'MINGGU', tampilan: 'OVERALL'}); }   // Working Member: dipra-muat di tingkat 2 (kartu Beranda, Index 676)
    P = 5; if (fnlBoleh()) { ca('final_ringkas', {}); } if (khStaff()) { ca('panggung_data', {}); }   // 5 BULANAN: skor, peringkat, final, lencana
    tp(function () { return ok() ? lvDenyut() : null; }); if (khStaff()) { tp(function () { return ok() ? lvSiapStaff() : null; }); }   // T3.8b: status tayang live (tombol Tonton) + Staff: siapkan langkah tayang lebih dulu
    if (khStaff()) { ca('sertifikat_daftar'); ca('sertifikat_bulanan_daftar'); ca('sertifikat_semua_daftar_staff'); ca('sertifikat_riwayat_semua'); ca('aset_dok_lihat'); } else if (khWm()) { ca('sertifikat_project_lihat'); ca('sertifikat_saya'); ca('sertifikat_saya_daftar'); ca('raport_bulanan_saya'); } ca('skor_lihat', {jenis: 'BULAN'}); ca('peringkat_lihat', {jenis: 'BULAN', tampilan: 'OVERALL'}); if (!khWm()) { ca('lencana_lihat', {}); }   // T3.3b: menu Performance; T3.7c: tab Lencana
    if (khWm()) { P = 2; isi('rkh_ringkasan', {hari: 'HARI_INI'}, function (d) { RB.cache.HARI_INI = d; if (d.hari_kerja && d.tim && d.tim[0]) { RB.tim = d.tim[0].tim_id; rbMuatLihat(RB.tim, true, 'HARI_INI'); } }); isi('rkh_pengingat_saya', {}, function (d) { rkSkew(d); RB.peng = d; }); ca('task_daftar'); ca('proyek_daftar'); ca('tindakan_hitung'); }   // kartu Rencana Kerja Harian di Beranda; Index 691: bahan pengingat Task dan Project
    else {
      P = 2; var pHari = null;
      tp(function () {   // Beranda Staff/Executive: ringkasan hari ini + tiap tim
        pHari = (async function () {
          if (!ok()) { return null; }
          var r = await ambil('rkh_ringkasan', {hari: 'HARI_INI'}, o); if (!ok() || r.kode_hasil !== 'OK') { return null; }
          RB.cache.HARI_INI = r.data; var tims = r.data.tim || []; if (tims.length && !tims.some(function (t) { return t.tim_id === RB.tim; })) { RB.tim = tims[0].tim_id; }   // Web 1239: hari libur (daftar tim kosong) tidak menghapus tim terpilih
          await praAntre(tims.slice(0, 8).map(function (t) { return function () { return ok() ? rbMuatLihat(t.tim_id, true, 'HARI_INI') : null; }; }), 3);
          return tims;
        })();
        return pHari;
      });
      P = 3;
      tp(async function () {   // rencana besok (harian): menunggu daftar tim dari tugas hari ini
        var tims = pHari ? await pHari : null; if (!ok() || !tims) { return; }
        var rb = await ambil('rkh_ringkasan', {hari: 'BESOK'}, o); if (!ok() || rb.kode_hasil !== 'OK') { return; }
        RB.cache.BESOK = rb.data;
        await praAntre(tims.slice(0, 8).map(function (t) { return function () { return ok() ? rbMuatLihat(t.tim_id, true, 'BESOK') : null; }; }), 3);
      });
    }
    if (khWm()) {   // Index 676: kartu Beranda Working Member (T5.1b-1) di tingkat 2, sesudah rencana kerja
      P = 2; ca('skor_lihat', {jenis: 'MINGGU'}); ca('peringkat_lihat', {jenis: 'MINGGU', tampilan: 'OVERALL'}); ca('lencana_lihat', {}); ca('task_daftar'); ca('proyek_daftar'); ca('nilai_peer_lihat'); ca('profil_saya');
      if (!rkButuhTim()) { ca('sub_lihat', smData({tanggal: tg})); }
    } else if (khStaff()) { ca('nilai_staff_lihat');   // Index 683: kartu Beranda Staff (T5.1b-2) di tingkat 2; nilai_kepatuhan (tingkat 4) dan final_ringkas (tingkat 5) sudah terdaftar di atas
      P = 2; ca('tt_antrean'); ca('kor_lihat', ciTimData({})); if (!rkButuhTim()) { ca('sub_daftar', smData({tanggal: tg})); } ca('ta_usulan_daftar'); ca('lok_daftar'); ca('tindakan_hitung'); ca('task_daftar'); ca('proyek_daftar');
      P = 3; ca('pengajuan_staff_daftar'); ca('lapmag_daftar'); ca('is_antrean');   // Index 747 (CH-171): tab Data anggota di menu Approval
    }
    if (khExec()) { P = 2; ca('ringkasan_tim_lihat'); ca('task_daftar'); ca('proyek_daftar'); ca('peringkat_lihat', {jenis: 'MINGGU', tampilan: 'OVERALL'}); ca('lencana_lihat', {}); }   // Web 1272 (CH-186): kartu Beranda Executive
    P = 3;
    tp(function () { return ok() ? rkPraMuat(paksa, 2) : null; });   // Index 486: RKH hari ini = menu paling sering dibuka pertama: tingkat 2 (bersama Beranda)
  }
  if (adm) {
    P = 3; ['status_sistem', 'peta_pemakaian_lihat', 'operasi_ditahan', 'pengajuan_daftar', 'reg_daftar', 'siklus_daftar', 'pendamping_daftar', 'riwayat_keputusan_lihat'].forEach(function (a) { ca(a); });   // Administrator: yang sering dibuka dulu
    P = 4; ['parameter_daftar', 'org_status', 'teks_daftar', 'slide_hero_daftar', 'logo_lihat'].forEach(function (a) { ca(a); });
    ca('kalender_daftar', {tahun: String(new Date().getFullYear())});
  }
  P = 3;
  if (!adm && rkBolehLihat() && !rkButuhTim()) {   // Submission: daftar hari + hari ini + riwayat <= RIWAYAT_PRA hari
    tp(async function () {
      if (!ok()) { return; }
      var r = await ambil('sub_daftar', smData({tanggal: tg}), o); if (!ok() || r.kode_hasil !== 'OK') { return; }
      SM.daftar = r.data.hari;
      var tgls = [tg].concat(SM.daftar.map(function (x) { return x.tanggal; }).filter(function (t) { return t >= batas && t !== tg; }));
      await praAntre(tgls.map(function (t) { return function () { return ok() ? ambil('sub_lihat', smData({tanggal: t}), o).then(function (h) { if (ok() && h.kode_hasil === 'OK') { SM.cache[t] = h.data; } }) : null; }; }), 3);
    });
  }
  if (!adm && khWm()) {
    P = 2; isi('tt_saya', {}, function (d) { KH.tt = d; });
    isi('ci_lihat', {}, function (d) { d._t = Date.now(); CI.d = d; });
  }
  P = 3; if (!adm && (khWm() || khStaff()) && !jadButuhTim()) { jadMingguBulan(hariIniISO().substring(0, 7)).forEach(function (m) { ca('jadwal_lihat', {minggu: m}); }); }   // Index 857: pra-muat semua minggu bulan berjalan lewat cache global (kunci sama dengan menu); sebelumnya hanya minggu ini lewat JAD.cache   // Index 509: Staff juga (sebelumnya hanya Working Member, sehingga Jadwal Danton & Admin Staff selalu berkerangka)
  P = 2; if (khStaff()) { isi('tt_antrean', {}, function (d) { KH.antre = d; }); }
  P = 3; if (khStaff()) { ca('lok_daftar'); ca('riwayat_keputusan_lihat'); ca('masa_tim_lihat'); }   // Index 675: tab Riwayat Approval (Staff)   // Index 661: usulan lokasi kini di menu Approval (tingkat Harian)
  P = 4; if (khStaff()) { ca('rkgen_lihat'); if (!rkButuhTim()) { bsMinggu().forEach(function (t) { ca('sub_lihat', smData({tanggal: t})); }); if (BS_GRAFIK) { bsKhBulan().forEach(function (m) { ca('kh_riwayat', ciTimData({bulan: m})); }); } } }   // Index 687: bahan kartu Planning Accuracy dan grafik Kehadiran Minggu Ini (Beranda Staff)   // CH-105: kartu Lokasi dan RKH generator di Profil Staff
  P = 2; if (!adm && (khWm() || khStaff())) { isi('titik_daftar', {}, function (d) { KH.titik = d; }); }
  P = 3; if (lgTimMode()) { ca('kh_log_tim', ciTimData({bulan: tg.substring(0, 7)})); }
  P = 3; if (!adm && rkBolehLihat() && !rkButuhTim()) { if (!KR.bulan) { KR.bulan = tg.substring(0, 7); } isi('kh_riwayat', {bulan: KR.bulan}, function (d) { KR.d = d; KR.kunci = KR.bulan + '|'; }); }
  P = 3;
  if (!adm && !khWm()) {   // Staff / Executive: sub menu Approval, Jadwal Tim, Kehadiran Tim
    ca('jadwal_tim_daftar'); ca('ta_usulan_daftar'); ca('ta_katalog', {});
    tp(function () { return ok() && (!rkButuhTim() || RK.tim) ? ambil('kh_tim', ciTimData({tanggal: CI.tgl || tg}), o) : null; });
    tp(function () { return ok() && (!rkButuhTim() || RK.tim) ? ambil('kor_lihat', ciTimData({}), o) : null; });
  }
  P = 4;
  if (adm) {   // seluruh sub menu Lainnya, Approval, Jadwal Tim, Sistem
    ['tindak_daftar', 'akun_staff_daftar', 'akun_staff_opsi', 'titik_staff_daftar', 'email_orang_daftar', 'email_tautan_daftar', 'aktivasi_status', 'registrasi_status', 'arsip_peran_daftar', 'jenjang_kosong_daftar',
      'tipe_opsi', 'pindah_opsi', 'mutasi_opsi', 'gabung_opsi', 'pisah_opsi', 'ganti_jabatan_opsi', 'penjadwal_status', 'jadwal_tim_daftar', 'ta_staff_daftar'].forEach(function (a) { ca(a); });
    P = 5; ca('audit_lihat', {kode: '', batas: 100, sebelum_nomor: ''});
  }
  T.sort(function (x, y) { return (x._p - y._p) || (x._n - y._n); });   // 1 dasar, 2 beranda, 3 harian, 4 mingguan, 5 bulanan/jarang
  await praAntre(T, 4);
}
function rkTerapkan(d) {   // data terbaru dari server (hasil simpan/hapus) dipakai langsung tanpa memuat ulang
  if (!d || !d.tanggal) { return; }
  rkSkew(d); rkJkBelajar(d);
  RK.cache[d.tanggal] = d; RK.tT[d.tanggal] = Date.now();
  var kal = (RK.kal || []).filter(function (t) { return t !== d.tanggal; });
  if (rkSemuaRencana(d).length && d.tanggal >= rkIsoHariIni()) { kal.push(d.tanggal); }
  RK.kal = kal.sort(); rkKartuUpsert(d);
  if (RK.balik && d.tanggal === RK.balik.tgl) { RK.balik.d = d; if (el('rkWadah')) { rkGambarAman(); } }
  if (d.tanggal === RK.tgl) { RK.d = d; if (el('rkWadah') && !RK.balik) { rkGambar(); } if (RK.form && el('rkPanel')) { rkSegarOrang(); } }
  if (d.tanggal === rkIsoHariIni() && d.tanggal === RK.tgl && RK.oto !== d.tanggal && !RK.form && rkSelesaiSemua(d)) { RK.oto = d.tanggal; rkAwalBesok(); }
  if (RK.mode === 'daftar' && d.tanggal !== RK.tgl && el('rkWadah')) { rkDaftarGambar(); }   // Index 602: simpan/hapus untuk tanggal selain hari ini: daftar kartu langsung ikut diperbarui (sebelumnya baru muncul setelah pindah menu)
}
function rkSelesaiSemua(d) {   // CH-105: semua kegiatan hari berjalan sudah lewat jam selesainya
  if (!d.hari_kerja || !d.rencana || !d.rencana.length) { return false; }
  var n = rbMenitSkrg();
  return d.rencana.every(function (r) { var sl = r.sesi && r.sesi.length ? r.sesi : [[r.jam_mulai, r.jam_selesai]], a = rkMenit(sl[sl.length - 1][1]); return !isNaN(a) && n >= a; });
}
async function rkAwalBesok() {   // menu RKH membuka hari kerja berikutnya bila hari ini sudah selesai
  var r = await ambil('rkh_ringkasan', {hari: 'BESOK'}, {senyap: true});
  if (RK.mode !== 'rincian' || r.kode_hasil !== 'OK' || !r.data || !r.data.tanggal || RK.tgl !== rkIsoHariIni()) { return; }
  if (el('rkWadah')) { rkPilihTgl(r.data.tanggal); } else { RK.tgl = r.data.tanggal; RK.d = RK.cache[RK.tgl] || null; }
}
var RK_PENANDA = {TIDAK_LENGKAP: 'Tidak lengkap', TIDAK_DISUBMIT: 'Tidak disubmit', DIJALANKAN_STAFF: 'Dijalankan Staff', USULAN_BELUM_REVIEW: 'Usulan belum direview saat Final'};
function rkCutTeks(d) {   // Index 603: ' (Sab, 28/11 08:00)' = hari RKH + jam cutoff
  try { var t = String(d.tanggal || ''), c = String(d.cutoff || ''); if (t.length < 10 || !c) { return '.'; } var hr = BAHASA === 'en' ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : KH_HARI; return ' (' + hr[new Date(t + 'T00:00:00Z').getUTCDay()] + ', ' + t.substring(8, 10) + '/' + t.substring(5, 7) + ' | ' + c.substring(0, 5) + ').'; } catch (e) { return '.'; }
}
function rkWkt(w) { w = String(w || ''); return w.length >= 16 ? w.substring(8, 10) + '/' + w.substring(5, 7) + ' | ' + w.substring(11, 16) + ' WIB' : '—'; }
function rkFinalBlok(f) {
  return '<div class="pita" style="margin-top:6px"><b>RKH Final</b> · ' + esc(rkWkt(f.waktu_final)) + '<br>Waktu kirim: ' + (f.waktu_kirim ? esc(rkWkt(f.waktu_kirim)) : 'tidak ada (tidak disubmit)') +
    (f.penanda.length ? '<br>' + f.penanda.map(function (x) { return '<span class="pill p-wait" style="position:static;margin-right:4px">' + esc(RK_PENANDA[x] || x) + '</span>'; }).join('') : '') +
    (f.belum_terplot ? '<br>Belum terplot saat Final: ' + esc(f.belum_terplot) : '') + '</div>';
}

/* ===== CH-089: Ringkasan "Rencana Kerja Besok" / "Hari ini" di Beranda (baca saja; disusun sistem dari input rencana pengguna) ===== */
var RB = {tab: 'HARI_INI', cache: {}, buka: false, rkh: {}, sig: '', ti: null, peng: null};
function rbKunci(tim, hari) { return (hari || RB.tab) + '|' + tim; }
function rbTglTab() { return RB.tab === 'HARI_INI' ? rkIsoHariIni() : (RB.tab === 'BESOK' ? pnTambah(rkIsoHariIni(), 1) : RB.tab); }   // Web 1093: nilai teks 'BESOK' (sisa lama) dipetakan ke tanggal besok, bukan dikirim ke khTgl (hasilnya 'undefined')
function rbHariKunci() { var t = rbTglTab(), h = rkIsoHariIni(); return t === h ? 'ini' : (t === pnTambah(h, 1) ? 'besok' : 'lain'); }
function rbTabKlik(k) { var h = rkIsoHariIni(); if (k === 'ini') { rbHariPilih(h); } else if (k === 'besok') { rbHariPilih(pnTambah(h, 1)); } else { rbKal(); } }
function rbLainHtml(t) { return '<span class="tb-tx">' + esc(t) + '</span><svg class="tb-dd" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'; }   // Index 738: panah ke bawah berupa gambar, bukan huruf ▾ (huruf itu membuat ukuran teks tab "Tanggal lain" berbeda dari tab lain)
function rbHariSet() {
  var w = document.querySelector('#rbKartu .tb-wrap'); if (!w) { return; }
  var k = rbHariKunci(), l = w.querySelector('[data-k="lain"]');
  if (l) { l.innerHTML = rbLainHtml(k === 'lain' ? smTglTeks(rbTglTab()) : (BAHASA === 'en' ? 'Other date' : 'Tanggal lain')); }
  tbSet(w, k);
}
function rbKal() { rkKalBuka(rbTglTab(), function (iso) { if (iso !== rbTglTab()) { rbHariPilih(iso); } }, []); }
function rbPakaiBesok(iso) {   // Web 1239: data BESOK yang sudah dimuat dipakai untuk tanggal yang sama, supaya tidak kembali ke kerangka
  var b = RB.cache.BESOK; if (!b || b.tanggal !== iso) { return; }
  if (!RB.cache[iso]) { RB.cache[iso] = b; }
  RB.lihat = RB.lihat || {}; RB.lihatT = RB.lihatT || {};
  Object.keys(RB.lihat).forEach(function (k) { if (k.indexOf('BESOK|') !== 0) { return; } var kk = iso + k.slice(5); if (!RB.lihat[kk]) { RB.lihat[kk] = RB.lihat[k]; RB.lihatT[kk] = RB.lihatT[k] || 0; } });
}
function rbHariPilih(iso) { RB.tab = iso === rkIsoHariIni() ? 'HARI_INI' : iso; rbPakaiBesok(iso); rbGambar(); rbMuat(); }
function rbMinta(tab) { return tab === 'HARI_INI' || tab === 'BESOK' ? {hari: tab} : {tanggal: tab}; }
function rbKartu() {
  return '<div class="kartu" id="rbKartu"><div class="baris lk1" style="cursor:default;border:0"><div class="tile t-blue">' + ikon('rkh') + '</div><div class="grow"><h3 style="margin:0">' + esc(khWm() ? (BAHASA === 'en' ? 'My Work' : 'Pekerjaan Saya') : (BAHASA === 'en' ? 'Team Work' : 'Pekerjaan Tim')) + '</h3></div>' +
    '</div>' + tbHtml('rb', [['ini', BAHASA === 'en' ? 'Today' : 'Hari ini'], ['besok', BAHASA === 'en' ? 'Tomorrow' : 'Besok'], ['lain', rbLainHtml(BAHASA === 'en' ? 'Other date' : 'Tanggal lain'), true]], rbHariKunci(), 'rbTabKlik', {lepas: true, pn: 'rbIsi', label: BAHASA === 'en' ? 'Choose day' : 'Pilih hari'}) + '<div id="rbTab" role="group" aria-label="Pilih hari" style="display:flex;gap:6px;margin:10px 0 4px"></div><div id="rbIsi" aria-live="polite"></div></div>';
}
function rbSatuHari() { return khWm(); }
function rbPilihTim(id) { RB.tim = id; rbGambar(); rbMuatLihat(id); }
function rbSlotTim(d) {   // potongan waktu seluruh kegiatan tim, urut waktu
  var out = [];
  (d.rencana || []).forEach(function (r) { var sl = r.sesi && r.sesi.length ? r.sesi : [[r.jam_mulai, r.jam_selesai]]; sl.forEach(function (z) { out.push({m: rkMenit(z[0]), s: rkMenit(z[1]), r: r}); }); });
  return out.sort(function (a, b) { return a.m - b.m || a.s - b.s; });
}
function rbTimelineTim(d) {   // CH-105: timeline kegiatan tim (seperti "Keterlibatan Anda" pada WM)
  var sl = rbSlotTim(d); if (!sl.length) { return ''; }
  var pm = rkPetaOrang(d), namaD = {}, hariIni = d.tanggal === rkIsoHariIni();
  (d.anggota || []).forEach(function (a) { namaD[a.id] = a.nama; });
  return '<h4 class="rb-h">Timeline</h4>' + rbTlHtml(sl, function (x) {
    var r = x.r; return (r.anggota || []).filter(function (a) { return a.id !== r.pic.id && (a.rentang || []).some(function (z) { return rkMenit(z[0]) < x.s && x.m < rkMenit(z[1]); }); }).map(function (a) { return a.id; });
  }, function (r) { return 'PIC ' + (r.pic.nama || '—'); }, hariIni, hariIni ? rbMenitSkrg() : -1, pm, namaD, d.jam_kerja, {al: RB.alur && RB.alur[rbAlurK(d.tanggal, RB.tim)], akhir: rbAkhirTim(sl), lewat: d.tanggal < rkIsoHariIni()});
}
/* CH-106: ujung timeline: kegiatan selesai (akhir kegiatan terakhir tim), lalu menunggu Activity Report / Daily Report / Submission; bila semuanya selesai, tampil "Semua laporan selesai" pada jam Submission */
function rbAkhirTim(sl) { var a = NaN; sl.forEach(function (x) { if (!isNaN(x.s) && (isNaN(a) || x.s > a)) { a = x.s; } }); return a; }
function rbAlurDaftar(al) {
  var out = [], ar = al.activity || [], dA = ar.filter(function (x) { return x.kirim; });
  if (ar.length) { var w = ''; dA.forEach(function (x) { if (x.kirim > w) { w = x.kirim; } }); out.push({t: 'Activity Report (' + dA.length + '/' + ar.length + ')', done: dA.length === ar.length, w: dA.length === ar.length ? w : ''}); }
  if (al.daily && al.daily.ada) { out.push({t: 'Daily Report', done: !!al.daily.kirim, w: al.daily.kirim || ''}); }
  if (al.submission && al.submission.ada) { out.push({t: 'Submission', done: !!al.submission.waktu, w: al.submission.waktu || ''}); }
  return out;
}
function rbTlEkstra(ex, hariIni, n) {
  if (!ex || !ex.al || !ex.al.ada || isNaN(ex.akhir) || !(ex.lewat || (hariIni && n >= ex.akhir))) { return []; }
  var ls = rbAlurDaftar(ex.al), out = [{fin: true, m: ex.akhir, s: ex.akhir, o: 0}];
  if (!ls.length) { return out; }
  if (ls.every(function (x) { return x.done; })) {
    var m = ex.akhir; ls.forEach(function (x) { var q = x.w ? rkMenit(x.w) : NaN; if (!isNaN(q) && q > m) { m = q; } });
    out.push({ok: true, m: m, s: m, o: 1, ls: ls});
  } else { out.push({wait: true, m: ex.akhir, s: ex.akhir, o: 1, ls: ls}); }
  return out;
}
function rbAlurK(tgl, tim) { return tgl + '|' + tim; }
function rbTimSkrg() { var c = RB.cache[RB.tab], t = rbSatuHari() ? (c && c.tim && c.tim[0]) : null; return rbSatuHari() ? (t ? t.tim_id : '') : RB.tim; }
function rbAlurSig() {
  var tim = rbTimSkrg(), al = tim && RB.alur && RB.alur[rbAlurK(rbTglTab(), tim)];
  return al ? JSON.stringify([(al.activity || []).map(function (x) { return x.kirim ? 1 : 0; }), al.daily && al.daily.kirim ? 1 : 0, al.submission && al.submission.waktu ? 1 : 0]) : '';
}
function rbAkhirTimSkrg() {
  if (RB.tab !== 'HARI_INI') { return NaN; }
  var c = RB.cache.HARI_INI, d = rbSatuHari() ? (c && c.tim && c.tim[0]) : (RB.lihat && RB.lihat[rbKunci(RB.tim, 'HARI_INI')]);
  return d && d.rencana ? rbAkhirTim(rbSlotTim(d)) : NaN;
}
async function rbMuatAlur(tgl, tim) {
  if (!tgl || !tim) { return; }
  RB.alur = RB.alur || {}; RB.alurT = RB.alurT || {}; var k = rbAlurK(tgl, tim);
  if (Date.now() - (RB.alurT[k] || 0) < 40000) { return; }
  RB.alurT[k] = Date.now();
  var r = await ambil('rkh_alur', {tanggal: tgl, tim_id: tim}, {senyap: true});
  if (r.kode_hasil !== 'OK' || !r.data) { return; }
  var lama = JSON.stringify(RB.alur[k] || null); RB.alur[k] = r.data;
  if (JSON.stringify(r.data) !== lama && el('rbIsi')) { if (!rbAutoBesok()) { rbGambar(); } }
}
function rbAutoBesokLibur(h) {   // Web 1235: hari libur: pindah ke hari kerja berikutnya begitu RKH-nya sudah disubmit (atau Final)
  var b = RB.cache.BESOK; if (!b || !b.tanggal || b.tanggal <= h) { return false; }
  var sudah = function (t) { return t.status === 'DISUBMIT' || t.status === 'FINAL'; }, semua = b.tim || [];
  // Web 1237: di hari libur daftar tim "hari ini" kosong sehingga RB.tim kosong; Staff: pakai tim yang sedang tampil, bila belum ada: tim pertama yang sudah disubmit
  var ts = khWm() ? semua : semua.filter(function (t) { return t.tim_id === RB.tim; });
  if (!ts.length) { ts = semua.filter(sudah).slice(0, 1); }
  if (!ts.length || !ts.every(sudah)) { return false; }
  if (!khWm()) { RB.tim = ts[0].tim_id; }
  RB.autoBesok = h; rbHariPilih(b.tanggal); return true;
}
function rbAutoBesok() {   // WEB 1128 (Staff), Web 1160 (juga WM): begitu semua laporan hari ini selesai (Activity Report, Daily Report, Submission), kartu Pekerjaan Tim/Pekerjaan Saya pindah sendiri ke hari kerja berikutnya; sekali per hari, jadi pilihan tab manual tidak dipaksa balik
  if (RB.tab !== 'HARI_INI') { return false; }
  var h = rkIsoHariIni(); if (RB.autoBesok === h) { return false; }
  var c = RB.cache.HARI_INI; if (c && c.tanggal === h && c.hari_kerja === false) { return rbAutoBesokLibur(h); }
  var tim = rbTimSkrg(), a = rbAkhirTimSkrg(); if (!tim || isNaN(a) || rbMenitSkrg() < a) { return false; }
  var al = RB.alur && RB.alur[rbAlurK(h, tim)]; if (!al || !al.ada) { return false; }
  var ls = rbAlurDaftar(al); if (!ls.length || !ls.every(function (x) { return x.done; })) { return false; }
  RB.autoBesok = h;
  var b = RB.cache.BESOK; rbHariPilih(b && b.tanggal && b.tanggal > h ? b.tanggal : pnTambah(h, 1));
  return true;
}
function rbAlurDetak() {   // sesudah kegiatan tim selesai, status laporan disegarkan berkala sampai semuanya selesai
  var a = rbAkhirTimSkrg(), tim = rbTimSkrg(); if (isNaN(a) || !tim || rbMenitSkrg() < a) { return; }
  var al = RB.alur && RB.alur[rbAlurK(rkIsoHariIni(), tim)];
  if (al && al.ada && rbAlurDaftar(al).every(function (x) { return x.done; })) { return; }
  rbMuatAlur(rkIsoHariIni(), tim);
}
document.addEventListener('visibilitychange', function () { if (!document.hidden) { try { rbDetak(); } catch (e) {} } });
// Penampil timeline bersama (WM dan Staff): sub pada Main yang sama dan waktunya bertumpuk digabung dalam satu kartu; jam di kiri titik: sub lalu = jam mulai, sedang berjalan = jam saat ini, akan datang = jam mulai
function rbTlGrup(sl) {   // Index 592: kegiatan yang jamnya bertumpang tindih dibungkus satu blok waktu (satu rentang); sesi lain dari kegiatan yang sama masuk blok waktunya sendiri
  var gs = [];
  sl.slice().sort(function (a, b) { return a.m - b.m || a.s - b.s; }).forEach(function (x) {
    var g = gs.length ? gs[gs.length - 1] : null;
    if (g && x.m < g.s) { g.l.push(x); if (x.s > g.s) { g.s = x.s; } } else { gs.push({blok: true, m: x.m, s: x.s, l: [x]}); }
  });
  return gs;
}
function rbTlUrut(l, hariIni, n, lewat) {   // WEB 1133: di dalam satu blok: yang sudah selesai naik ke atas (selesai paling awal dulu); sisanya urut jam mulai, lalu judul
  var sls = function (x) { return !!lewat || (hariIni && n >= x.s); };
  return l.slice().sort(function (a, b) { var sa = sls(a), sb = sls(b); if (sa !== sb) { return sa ? -1 : 1; } return (sa ? (a.s - b.s || a.m - b.m) : a.m - b.m) || String(a.r.sub || '').localeCompare(String(b.r.sub || '')); });
}
function rbTlIstirahat(jk, sl) {
  var iv = (jk || []).map(function (z) { return [rkMenit(z[0]), rkMenit(z[1])]; }), out = [];
  for (var i = 0; i + 1 < iv.length; i++) {
    var a = iv[i][1], b = iv[i + 1][0];
    if (b > a) { out.push({br: true, m: a, s: b}); }
  }
  return out;
}
function rbTlTitik() {   // Index 595: titik "sekarang" bergerak di sepanjang kartu-kartu yang sedang berjalan (dari atas kartu pertama sampai bawah kartu terakhir), sebanding dengan jam gabungan kartu-kartu itu; gagal ukur = tetap posisi cadangan (persen blok)
  try {
    // Index 653: saat istirahat / tanpa kegiatan, titik "sekarang" berada sebanding jam di antara titik akhir blok sebelumnya dan titik awal blok berikutnya (minimal 16 px dari tiap titik agar tidak bertumpuk)
    document.querySelectorAll('.rb-ti.brk.bon[data-n]').forEach(function (it) {
      var m = +it.getAttribute('data-m'), sv = +it.getAttribute('data-s'), n2 = +it.getAttribute('data-n'), pv = it.previousElementSibling, nx = it.nextElementSibling;
      if (!(sv > m) || !pv || !nx || !pv.classList.contains('rb-bl')) { return; }
      var A = pv.offsetTop + pv.offsetHeight, B = nx.offsetTop + (nx.classList.contains('rb-bl') ? 0 : 22);   // Index 671: titik akhir blok di garis bawahnya, titik awal blok di garis atasnya
      if (!(B - A > 32)) { return; }
      var C = A + (B - A) * Math.min(1, Math.max(0, (n2 - m) / (sv - m)));
      C = Math.max(A + 16, Math.min(B - 16, C));
      it.style.setProperty('--pt', (C - it.offsetTop - 6) + 'px');
    });
  } catch (x) { }
}
(function () {   // jalankan setelah timeline digambar atau ukuran layar berubah
  var tunggu = false, jalan = function () { if (tunggu) { return; } tunggu = true; requestAnimationFrame(function () { tunggu = false; rbTlTitik(); }); };
  var mulai = function () { try { new MutationObserver(function (ml) { for (var i = 0; i < ml.length; i++) { if (ml[i].addedNodes.length) { jalan(); return; } } }).observe(document.body, {childList: true, subtree: true}); } catch (x) { } window.addEventListener('resize', jalan); if (document.fonts && document.fonts.ready) { document.fonts.ready.then(jalan); } };
  if (document.body) { mulai(); } else { document.addEventListener('DOMContentLoaded', mulai); }
})();
function rbTlBlok(sl, ist, hariIni, n) {   // blok waktu dipisah per bagian hari; kegiatan yang melewati istirahat berpindah mengikuti jam: blok sebelum istirahat, lalu di dalam kartu Istirahat, lalu blok sesudahnya
  var bag = [], i;
  for (i = 0; i <= ist.length; i++) { bag.push([]); }
  ist.forEach(function (b) { b.l = []; });
  sl.forEach(function (x) {
    var k = 0, y = x, di = null;
    ist.forEach(function (b) { if (x.m >= b.m) { k++; } });
    for (var j = k; hariIni && j < ist.length; j++) {
      var b = ist[j]; if (!(x.m < b.m && x.s > b.s) || n < b.m) { break; }
      if (n < b.s) { di = b; break; }
      k = j + 1; y = {m: b.s, s: x.s, r: x.r, asli: x};
    }
    if (di) { di.l.push(x); } else { bag[k].push(y); }
  });
  var out = [];
  bag.forEach(function (l, k) {
    var batas = ist[k] ? ist[k].m : Infinity;
    rbTlGrup(l).forEach(function (g) { if (g.s > batas && g.m < batas) { g.s = batas; } out.push(g); });
  });
  return out;
}
function rbTlHtml(sl, orangFn, picFn, hariIni, n, pm, namaD, jk, ex) {
  var ist = rbTlIstirahat(jk, sl), bk = rbTlBlok(sl, ist, hariIni, n), cel = [];   // cel: celah jam kerja tanpa kegiatan (bukan istirahat); hanya dibuat bila jam sekarang jatuh di celah, agar titik "sekarang" punya tempat (Index 593)
  if (hariIni) { for (var q = 0; q + 1 < bk.length; q++) { var ca = bk[q].s, cb = bk[q + 1].m; if (cb > ca && n >= ca && n < cb && !ist.some(function (x) { return n >= x.m && n < x.s; })) { cel.push({br: true, gap: true, m: ca, s: cb}); } } }
  var butir = bk.concat(ist).concat(cel).concat(rbTlEkstra(ex, hariIni, n)).sort(function (a, b) { return a.m - b.m || a.s - b.s || (a.o || 0) - (b.o || 0); });
  var pk = '', en = BAHASA === 'en';   // pk: jam di ujung butir sebelumnya; butir yang jamnya sama tidak mengulang titik dan jam (Index 591/592)
  function kartu(x, on) {
        var pc = x.r.pic || {}, ot = orangFn(x).filter(function (id) { return id !== pc.id; }), an = on && n >= x.m && n < x.s, al = hariIni && !an && n >= x.s;
        var nmO = function (id) { return namaD[id] || (pm[id] && pm[id].nama) || ''; }, pn = pc.nama || nmO(pc.id) || '—';   // Index 595: PIC dan anggota sama-sama berfoto kecil, tooltip memuat nama lengkap
        return '<div class="rb-bc' + (an ? ' on' : (al ? ' lalu' : '')) + '" data-m="' + x.m + '" data-s="' + x.s + '"><div class="rb-th"><b>' + esc(x.r.sub) + '</b><span class="rb-tm">' + esc(rkJamTeks(x.m) + ' - ' + rkJamTeks(x.s) + ' WIB') + '</span></div>' +
          '<div class="rb-td">' + esc(x.r.main || x.r.category || '') + '</div>' +
          '<div class="rb-tp"><span class="rb-pic dk-tip" data-tip="' + esc(pn + ' · PIC') + '">' + (pc.id ? rkAv(pm, pc.id, pn) : '') + '<span>' + esc(picFn(x.r)) + '</span></span>' +
          (ot.length ? '<span class="rb-ang dk-tip" data-tip="' + esc(tt('Anggota') + ' (' + ot.length + '): ' + ot.map(nmO).filter(function (z) { return z; }).join(', ')) + '">' + rkAvTumpuk(pm, ot, namaD, 3) + '</span>' : '') + '</div></div>';
  }
  return '<div class="rb-tl">' + butir.map(function (g) {
    var kl = pk; pk = '';
    if (g.fin || g.wait || g.ok) {   // CH-106: kegiatan selesai, menunggu laporan, semua laporan selesai
      var jm = esc(rkJamTeks(g.m) + ' WIB'), lb = rkJamTeks(g.wait && hariIni ? n : g.m), sm = lb === kl; pk = lb;
      var tj = sm ? '' : '<span class="rb-tt">' + esc(lb) + '</span>';
      if (g.fin) { return '<div class="rb-ti brk fin' + (sm ? ' rb-sm' : '') + '">' + tj + '<div class="rb-tc"><div class="rb-th"><span class="rb-bn">' + esc(en ? 'Activities finished' : 'Kegiatan selesai') + '</span><span class="rb-tm">' + jm + '</span></div></div></div>'; }
      return '<div class="rb-ti brk ' + (g.ok ? 'ok' : 'bon') + (sm ? ' rb-sm' : '') + '">' + tj + '<div class="rb-tc"><div class="rb-th"><span class="rb-bn">' + esc(g.ok ? (en ? 'All reports done' : 'Semua laporan selesai') : (en ? 'Waiting for reports' : 'Menunggu laporan')) + '</span>' + (g.ok ? '<span class="rb-tm">' + jm + '</span>' : '') + '</div>' +
        g.ls.map(function (x) { return '<div class="rb-td">' + (x.done ? '✓ ' : '○ ') + esc(x.t) + (x.done && x.w ? ' · ' + esc(x.w) : '') + '</div>'; }).join('') + '</div></div>';
    }
    if (g.br) {   // istirahat: tanpa titik dan jam sendiri (sudah ada di ujung blok), kecuali bila sekarang sedang istirahat
      var bon = hariIni && n >= g.m && n < g.s, bl = hariIni && !bon && n >= g.s;
      var isi = g.l && g.l.length ? rbTlUrut(g.l, false, n).map(function (x) { return kartu(x, true); }).join('') : '';
      var dlm = '<div class="rb-th"><span class="rb-bn">' + esc(g.gap ? (en ? 'No activity' : 'Tidak ada kegiatan') : (en ? 'Break' : 'Istirahat')) + '</span><span class="rb-tm">' + esc(rkJamTeks(g.m) + ' - ' + rkJamTeks(g.s) + ' WIB') + '</span></div>';
      if (!g.gap) { dlm = '<div class="rb-isi-ist"><div class="rb-bc ist' + (bon ? ' on' : (bl ? ' lalu' : '')) + '"><span class="ist-ik"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8 3v3M12 3v3"/></svg></span><div class="ist-tx"><div class="rb-th"><b>' + (en ? 'Break' : 'Istirahat') + '</b><span class="rb-tm">' + esc(rkJamTeks(g.m) + ' - ' + rkJamTeks(g.s) + ' WIB') + '</span></div></div></div>' + isi + '</div>'; }
      return '<div class="rb-ti brk rb-ist' + (g.gap ? '' : ' ist-w') + (bon ? ' bon' : (bl ? ' lalu' : '')) + '"' + (bon ? ' data-m="' + g.m + '" data-s="' + g.s + '" data-n="' + n + '"' : '') + '>' + (bon ? '<span class="rb-tt">' + esc(rkJamTeks(n)) + '</span>' : '') + '<div class="rb-tc">' + dlm + '</div></div>';
    }
    // blok waktu: titik awal dan akhir tetap; titik "sekarang" bergerak di dalam blok sesuai jam
    var on = hariIni && n >= g.m && n < g.s, lalu = hariIni && !on && n >= g.s, ja = rkJamTeks(g.m), sm2 = ja === kl; pk = rkJamTeks(g.s);
    var p = on ? Math.round((n - g.m) / (g.s - g.m) * 100) : 0;
    return '<div class="rb-ti rb-bl' + (on ? ' bon' : (lalu ? ' blalu' : '')) + (sm2 ? ' rb-sm' : '') + '">' + (sm2 ? '' : '<span class="rb-tt">' + esc(ja) + '</span>') +
      '<span class="rb-tt rb-te">' + esc(pk) + '</span><i class="rb-de"></i>' + (on ? '<span class="rb-nw" data-m="' + g.m + '" data-s="' + g.s + '" data-n="' + n + '" style="--p:' + p + '%"><b>' + esc(rkJamTeks(n)) + '</b></span>' : '') +
      '<div class="rb-bk">' + rbTlUrut(g.l, hariIni, n, ex && ex.lewat).map(function (x) { return kartu(x.asli || x, on); }).join('') + '</div></div>';
  }).join('') + '</div>';
}
function rbLihatHtml(d, opsi) {   // Staff/Executive: isi seperti kartu RKH (Activity direncanakan + Plot jam kerja), hanya lihat; Tidak Hadir ada di kartu Kehadiran (Staff)
  if (!d.hari_kerja) { return '<p class="m">' + esc(khTgl(d.tanggal)) + ' hari libur, jadi RKH tidak dibuat.</p>'; }
  opsi = opsi || {};
  var sm = d.submission, slT = rbSlotTim(d), mulaiT = slT.length ? slT[0].m : NaN, bj = d.tanggal === rkIsoHariIni() && !rbKerjaSelesai() && (isNaN(mulaiT) || rbMenitSkrg() >= mulaiT);
  var kn = opsi.kanan !== undefined ? opsi.kanan : (sm && d.rencana.length && !sm.submit ? (bj ? '<span class="pill p-ok" style="position:static">' + (BAHASA === 'en' ? 'In progress' : 'Sedang berlangsung') + '</span>' : (d.tanggal === rkIsoHariIni() && !rbKerjaSelesai() && !isNaN(mulaiT) ? '<span class="pill p-wait" style="position:static">' + (BAHASA === 'en' ? 'Starts at ' : 'Mulai pukul ') + esc(rkJamTeks(mulaiT)) + '</span>' : '<span class="pill p-wait" style="position:static">Menunggu submission</span>')) : '');
  var dv = Object.assign({}, d, {rencana: d.rencana.map(function (r) { return Object.assign({}, r, {bisa_ubah: false}); }), rb_suf: opsi.suf || '', rb_penuh: opsi.penuh || '', rb_judul: opsi.suf || opsi.besok ? '' : 'RKH Tim', rb_lipat: opsi.besok ? 'besok' : 'hari', rb_kanan: kn, rb_st: sm && sm.submit ? sm.status : null}), sv = RK.d, h = '';
  RK.d = dv;
  try { h = opsi.hanyaTl ? rbTimelineTim(dv) : (ajkKartuHtml(dv) + (opsi.suf || opsi.besok ? '' : rbTimelineTim(dv)) + rkSekAktivitas(dv) + rkSekBelumTerplot(dv)); } finally { RK.d = sv; }
  if (opsi.hanyaTl) { return h; }
  return h + '<div style="margin-top:8px"><button class="s" onclick="rbBuka(\'' + esc(d.tanggal) + '\',\'' + esc(RB.tim || '') + '\')">Lihat selengkapnya ›</button></div>';
}
function rbGambarSt() {
  var w = el('rbIsi'), r = RB.cache[RB.tab]; if (!w) { return; }
  var tims = (r && r.tim) || [];
  if (tims.length && !tims.some(function (t) { return t.tim_id === RB.tim; })) { RB.tim = tims[0].tim_id; }
  rbHariSet();
  var tb = el('rbTab'); tb.style.display = tims.length > 1 ? 'flex' : 'none'; tb.style.flexWrap = 'wrap';
  tb.innerHTML = tims.length > 1 ? tims.map(function (t) { return '<button type="button" class="' + (RB.tim === t.tim_id ? '' : 's') + '" aria-pressed="' + (RB.tim === t.tim_id) + '" style="padding:6px 16px" onclick="rbPilihTim(\'' + esc(t.tim_id) + '\')">' + esc(t.tim) + '</button>'; }).join('') : '';
  var dl = RB.lihat && RB.lihat[rbKunci(RB.tim)];
  if (!r) { w.innerHTML = rbSkTimeline(); }
  else if (!r.tanggal || !r.hari_kerja) { w.innerHTML = rbIsiHtml(r); }
  else if (!tims.length) { w.innerHTML = rbIsiHtml(r); }
  else { w.innerHTML = dl ? rbLihatHtml(dl, RB.tab === 'HARI_INI' && rbKerjaSelesai() ? {hanyaTl: true} : undefined) + rbBesokSt() : rbSkTimeline(); }   // CH-106: sesudah jam kerja, RKH hari ini diganti RKH besok
  rbIsiTH();
  RB.sig = rbSigSekarang(); try { fotoMuat(); } catch (e) {} bsPingSegar(); rbTandai(); rbSkMulai();
}
function rbKerjaSelesai() {   // jam kerja hari ini sudah berakhir (atau hari ini bukan hari kerja)
  var c = RB.cache.HARI_INI; if (!c || c.hari_ini_kerja === undefined) { return false; }
  return !c.hari_ini_kerja || rbMenitSkrg() >= rkMenit(c.akhir_kerja);
}
function rbBesokSt() {   // CH-105: rencana + plot jam kerja hari kerja berikutnya (termasuk Draf) di bawah hari ini, setelah jam kerja hari ini selesai
  if (RB.tab !== 'HARI_INI' || !rbKerjaSelesai()) { return ''; }
  var b = RB.cache.BESOK, db = RB.lihat && RB.lihat[rbKunci(RB.tim, 'BESOK')];
  if (!b || !b.tanggal) { return ''; }
  return '<div style="margin-top:16px">' + (db ? rbLihatHtml(db, rbOpsiBesok(db)) : rbSkTimeline()) + '</div>';
}
function rbOpsiBesok(d) {   // judul "RKH Besok (29 Okt) ➔ n kegiatan" + status Sudah disubmit / Masih draf
  var en = BAHASA === 'en', besok = d.tanggal === rkGeser(rkIsoHariIni(), 1), nn = d.rencana ? d.rencana.length : 0;
  var judul = (besok ? (en ? "Tomorrow's Plan" : 'RKH Besok') : (en ? 'Next Plan' : 'RKH Berikutnya')) + ' (' + tglPendek(d.tanggal).replace(/ \d{4}$/, '') + ') \u2794 ' + nn + ' ' + (en ? (nn === 1 ? 'activity' : 'activities') : 'kegiatan');
  return {besok: true, penuh: judul, kanan: d.rencana && d.rencana.length ? (d.submit ? '<span class="pill p-ok" style="position:static">' + (en ? 'Submitted' : 'Sudah disubmit') + '</span>' : '<span class="pill p-wait" style="position:static">' + (en ? 'Draft' : 'Masih draf') + '</span>') : ''};
}
async function rbMuatBesokSt() {
  if (RB.tab !== 'HARI_INI') { return; }
  var r = await ambil('rkh_ringkasan', {hari: 'BESOK'}, {senyap: true});
  if (r.kode_hasil !== 'OK' || !r.data) { return; }
  var ubah = JSON.stringify(RB.cache.BESOK) !== JSON.stringify(r.data); RB.cache.BESOK = r.data;
  if (rbAutoBesok()) { return; }
  if (ubah && el('rbIsi') && RB.tab === 'HARI_INI') { rbGambarSt(); }
  if (RB.tim) { await rbMuatLihat(RB.tim, false, 'BESOK'); }
}
async function rbMuatLihat(tim, paksa, hari) {
  if (!tim) { return; }
  hari = hari || RB.tab;
  var r = RB.cache[hari]; if (!r || !r.tanggal || !r.hari_kerja) { return; }
  RB.lihat = RB.lihat || {}; RB.lihatT = RB.lihatT || {}; var kk = rbKunci(tim, hari);
  if (!paksa && RB.lihat[kk] && Date.now() - (RB.lihatT[kk] || 0) < CA_TTL) { return; }
  var dm = {tanggal: r.tanggal, tim_id: tim}, ce = CA[caKunci('rkh_lihat', dm)], dariCache = !paksa && !!(ce && ce.r && ce.r.kode_hasil === 'OK' && !ce.wajib);   // Index 487: dari cache (browser) dulu, lalu dibaca ulang di latar
  var h = await ambil('rkh_lihat', dm, dariCache ? {senyap: true, cache: true} : {senyap: true});
  if (h.kode_hasil !== 'OK' || !h.data) { return; }
  if (dariCache) { ambil('rkh_lihat', dm, {senyap: true, langsung: true}).then(function (h2) { if (h2 && h2.kode_hasil === 'OK' && h2.data) { rkSkew(h2.data); if (JSON.stringify(h2.data) !== JSON.stringify(RB.lihat[kk])) { RB.lihat[kk] = h2.data; RB.lihatT[kk] = Date.now(); if (el('rbIsi') && tim === RB.tim && hari === RB.tab) { rbGambar(); } } } }).catch(function () {}); }
  rkSkew(h.data); var lama = RB.lihat[kk] ? JSON.stringify(RB.lihat[kk]) : '';
  RB.lihat[kk] = h.data; RB.lihatT[kk] = Date.now();
  if (hari !== 'BESOK') { rbMuatAlur(r.tanggal, tim); }
  if (el('rbIsi') && tim === RB.tim && (hari === RB.tab || (hari === 'BESOK' && RB.tab === 'HARI_INI')) && JSON.stringify(h.data) !== lama) { rbGambar(); } else if (el('rbTH') && tim === RB.tim && hari === RB.tab) { rbGambarSt(); }
}
async function rbMuatSt() {
  var tab = RB.tab, lama = RB.cache[tab], r = await ambil('rkh_ringkasan', rbMinta(tab));
  if (!el('rbIsi') || tab !== RB.tab) { return; }
  if (r.kode_hasil !== 'OK') { if (!lama) { el('rbIsi').innerHTML = '<p class="m">' + esc(pesanHasil(r).teks) + '</p>'; } return; }
  RB.cache[tab] = r.data;
  var tims = r.data.tim || []; if (tims.length && !tims.some(function (t) { return t.tim_id === RB.tim; })) { RB.tim = tims[0].tim_id; }
  rbGambar();
  await rbMuatLihat(RB.tim);
  rbMuatBesokSt();
}   // CH-102: WM aktif hanya melihat hari ini (rencana ke depan & riwayat lewat "Lihat selengkapnya ›")
function rbInit() { if (!el('rbKartu')) { return; } rbGambar(); rbMuat(); if (!RB.ti) { RB.ti = setInterval(rbDetak, 20000); } }
function rbStatus(t) {
  var m = {BELUM_ADA: ['p-off', 'Belum ada rencana'], DRAFT: ['p-wait', 'Draf'], DISUBMIT: ['p-ok', 'Disubmit'], FINAL: ['p-off', 'Final']}[t.status] || ['p-off', t.status];
  return '<span class="pill ' + m[0] + '" style="position:static">' + esc(m[1]) + '</span>' + (t.status !== 'BELUM_ADA' ? ' <span class="pill ' + (t.lengkap ? 'p-ok' : 'p-wait') + '" style="position:static">' + (t.lengkap ? 'Lengkap' : 'Belum lengkap') + '</span>' : '');
}
function rbAktivitas(a) {
  return '<div class="baris" style="cursor:default;align-items:flex-start;gap:8px;flex-wrap:wrap"><div class="grow"><b>' + esc(rkTeksJamR(a)) + '</b> · ' + esc(a.sub) +
    '<div class="m">' + esc((a.category ? a.category + ' › ' : '') + a.main) + '</div><div class="m">PIC: ' + esc(a.pic || '—') + (a.anggota.length ? ' · Anggota: ' + esc(a.anggota.join(', ')) : '') + '</div></div>' +
    (a.saya_terlibat ? '<span class="pill p-ok" style="position:static">Anda terlibat</span>' : '') + '</div>';
}
/* CH-101: kartu Rencana Kerja untuk WM aktif: tertutup = keterlibatan saya pada RKH saat ini; terbuka = timeline keterlibatan + Activity terencana */
function rbMenitSkrg() { var n = new Date(rkSkrgMs()); return n.getUTCHours() * 60 + n.getUTCMinutes(); }
function rbSlot(t) {   // potongan keterlibatan saya, urut waktu: [{m, s, r}]
  var out = [];
  (t.rencana || []).forEach(function (r) { (r.saya_iv || []).forEach(function (z) { out.push({m: rkMenit(z[0]), s: rkMenit(z[1]), r: r}); }); });
  return out.sort(function (a, b) { return a.m - b.m || a.s - b.s; });
}
function rbOrangSlot(t, x) {   // orang lain yang terlibat pada kegiatan itu dan bertepatan waktunya dengan potongan saya
  var r = x.r, ids = [];
  if (r.pic.id && r.pic.id !== t.saya_id) { ids.push(r.pic.id); }
  r.anggota.forEach(function (a) {
    if (a.id === t.saya_id || ids.indexOf(a.id) >= 0) { return; }
    if ((a.rentang || []).some(function (z) { return rkMenit(z[0]) < x.s && x.m < rkMenit(z[1]); })) { ids.push(a.id); }
  });
  return ids;
}
function rbWmSig(t, d) { var sl = rbSlot(t), n = d.tanggal === d.hari_ini ? rbMenitSkrg() : -1, g = sl.map(function (x) { return n >= x.s ? 'L' : (n >= x.m ? 'B' : 'N'); }).join(''); return g + (g.indexOf('B') >= 0 ? ':' + n : ''); }
function rbPlotWm(t, d) {   // Web 1238: Plot jam kerja sebagai bagian sendiri (sub header seperti Staff) di bawah Rincian rencana tim; data rkh_lihat
  var dl = RB.lihat && RB.lihat[rbKunci(t.tim_id)];
  if (!dl || dl.tanggal !== d.tanggal) { return '<div aria-busy="true">' + skB('36%', 14, ';margin-top:14px') + skB('100%', 190, ';border-radius:14px') + '</div>'; }
  var sv = RK.d; RK.d = dl;
  try { return rkSekBelumTerplot(dl); } finally { RK.d = sv; }
}
function rbWm(t, d) {
  var sl = rbSlot(t), pm = rkPetaOrang(t), hariIni = d.tanggal === d.hari_ini, n = hariIni ? rbMenitSkrg() : -1, namaD = {};
  (t.anggota || []).forEach(function (a) { namaD[a.id] = a.nama; });
  var ber = -1, nxt = -1, i;
  for (i = 0; i < sl.length; i++) { if (n >= sl[i].m && n < sl[i].s) { ber = i; break; } }
  if (ber < 0) { for (i = 0; i < sl.length; i++) { if (sl[i].m > n) { nxt = i; break; } } }
  var fokus = ber >= 0 ? sl[ber] : (nxt >= 0 ? sl[nxt] : null), ket, kls = 'p-off', kegU = [];
  sl.forEach(function (x) { if (kegU.indexOf(x.r) < 0) { kegU.push(x.r); } });
  var nKeg = kegU.length;
  if (!sl.length) { ket = 'Anda belum terlibat dalam rencana ' + (hariIni ? 'hari ini' : 'besok'); }
  else if (ber >= 0) { ket = 'Sedang berlangsung'; kls = 'p-ok'; }
  else if (nxt >= 0) { ket = hariIni ? 'Berikutnya pukul ' + rkJamTeks(sl[nxt].m) : 'Mulai pukul ' + rkJamTeks(sl[nxt].m); kls = 'p-wait'; }
  else { ket = 'Keterlibatan Anda hari ini sudah selesai'; }
  var sum = '<div class="rb-s"><div class="rb-st"><span class="pill ' + kls + '" style="position:static">' + esc(ket) + '</span>' + (sl.length ? '<span class="m">' + esc(BAHASA === 'en' ? 'You are involved in ' + nKeg + ' ' + (nKeg === 1 ? 'activity' : 'activities') : 'Anda terlibat di dalam ' + nKeg + ' kegiatan') + '</span>' : '') + '</div>';
  sum += '</div>';
  var tl = '';
  if (sl.length) {
    tl = '<h4 class="rb-h">Keterlibatan Anda</h4>' + rbTlHtml(sl, function (x) { return rbOrangSlot(t, x); }, function (r) { return r.pic.id === t.saya_id ? 'Anda PIC' : 'PIC ' + (r.pic.nama || '—'); }, hariIni, n, pm, namaD, d.jam_kerja, {al: RB.alur && RB.alur[rbAlurK(d.tanggal, t.tim_id)], akhir: rbAkhirTim(rbSlotTim(t)), lewat: d.tanggal < d.hari_ini});
  }
  var keadaan = '';
  var bukaBtn = '<div style="margin-top:6px"><button class="s" onclick="rbBuka(\'' + esc(d.tanggal) + '\',\'\')">Lihat selengkapnya ›</button></div>';
  return '<div class="rb-k rb-k3"><div class="rb-sw">' + sum + '</div>' + (tl ? '<div class="rb-tw">' + tl + '</div>' : '') +
    '<details class="rb-k rb-ik"' + (RB.buka ? ' open' : '') + ' ontoggle="RB.buka=this.open"><summary><span class="rb-s"><b>' + esc(BAHASA === 'en' ? 'Team plan details' : 'Rincian rencana tim') + '</b></span><span class="rb-cv" aria-hidden="true">›</span></summary><div class="rb-b">' + keadaan + rkAktivitasHtml({rencana: t.rencana, final: t.final, anggota: t.anggota}, 'RKH Tim') + bukaBtn + '</div></details></div>' + rbPlotWm(t, d);
}

var RB_AT = 0;
function rbTahanGulir(sm) {   // Web 1236: tanpa ini peramban "menambat" kartu di bawah, sehingga layar terlempar ke akhir isi yang baru dibuka
  var h = document.documentElement, b = document.body; h.style.overflowAnchor = 'none'; b.style.overflowAnchor = 'none';
  clearTimeout(RB_AT); RB_AT = setTimeout(function () { h.style.overflowAnchor = ''; b.style.overflowAnchor = ''; }, 800);
  var y0 = sm.getBoundingClientRect().top, akhir = Date.now() + 700, henti = false, stop = function () { henti = true; };   // posisi judul dikunci selama animasi; sentuhan/roda pengguna menghentikannya
  ['touchstart', 'wheel'].forEach(function (n) { window.addEventListener(n, stop, {once: true, passive: true}); });
  (function jaga() {
    var e = sm.isConnected ? sm : document.querySelector('#rbKartu details.rb-ik>summary'); if (henti || !e) { return; }
    var geser = e.getBoundingClientRect().top - y0; if (Math.abs(geser) >= 1) { window.scrollBy(0, geser); }
    if (Date.now() < akhir) { requestAnimationFrame(jaga); }
  })();
}
document.addEventListener('click', function (e) {   // CH-102: detail kartu Rencana Kerja Harian (WM) membuka/menutup dengan tinggi beranimasi (grid 0fr -> 1fr: tinggi mengikuti isi, tidak ada ukuran tetap)
  var sm = e.target && e.target.closest && e.target.closest('details.rb-k>summary, details.rw-d>summary, details.skp-d>summary, details.rb-rk>summary'); if (!sm) { return; }
  var d = sm.parentNode, c = d.querySelector(':scope>.rb-bw>*, :scope>.rb-b, :scope>.rw-i, :scope>.rk-isi'); if (!c) { return; }
  rbTahanGulir(sm);
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }
  e.preventDefault();
  var w = c.parentNode; if (!w.classList.contains('rb-bw')) { w = document.createElement('div'); w.className = 'rb-bw'; c.parentNode.insertBefore(w, c); w.appendChild(c); }
  if (d._an) { d._an.cancel(); d._an = null; }
  function selesai(buka) { var a = d._an; w.style.overflow = ''; d._an = null; if (!buka) { d.open = false; } if (a) { a.cancel(); } }
  if (!d.open) {
    d.open = true; w.style.overflow = 'hidden';
    d._an = w.animate([{gridTemplateRows: '0fr', opacity: 0}, {gridTemplateRows: '1fr', opacity: 1}], {duration: 380, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards'});
    d._an.onfinish = function () { selesai(true); }; d._an.oncancel = function () { w.style.overflow = ''; };
  } else {
    w.style.overflow = 'hidden';
    d._an = w.animate([{gridTemplateRows: '1fr', opacity: 1}, {gridTemplateRows: '0fr', opacity: 0}], {duration: 280, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards'});
    d._an.onfinish = function () { selesai(false); }; d._an.oncancel = function () { w.style.overflow = ''; };
  }
});
function rbTim(t, d, semua) {
  if (!semua && khWm()) { return (t.rencana && t.rencana.length ? rbWm(t, d) : '<p class="m">' + esc(BAHASA === 'en' ? 'You are not involved in any plan today.' : 'Belum ada rencana untuk tanggal ini.') + '</p>') + rbPeng(t, d); }
  var isi = t.aktivitas.length ? t.aktivitas.map(rbAktivitas).join('') : '<p class="m">Belum ada rencana untuk tanggal ini.</p>';
  var buka = '<div style="margin-top:6px"><button class="s" onclick="rbBuka(\'' + esc(d.tanggal) + '\',\'' + (semua ? esc(t.tim_id) : '') + '\')">Lihat selengkapnya ›</button></div>';
  if (!semua) { return '<div class="m" style="margin:6px 0">' + esc(t.tim) + ' · ' + t.jumlah_rencana + ' rencana · ' + t.orang_terplot + ' dari ' + t.orang_diharapkan + ' orang terplot</div><div style="margin-bottom:6px">' + rbStatus(t) + '</div>' + isi + buka; }
  return '<details style="border-top:1px solid rgba(120,120,140,.18);padding:8px 0"><summary style="cursor:pointer;list-style:none"><b>' + esc(t.tim) + '</b> ' + (t.saya_terlibat ? '<span class="pill p-ok" style="position:static">Anda terlibat</span> ' : '') +
    rbStatus(t) + '<div class="m">' + t.jumlah_rencana + ' rencana · ' + t.orang_terplot + ' dari ' + t.orang_diharapkan + ' orang terplot</div></summary>' + isi + buka + '</details>';
}
function libTeks(tgl, pendek) {   // v266: kalimat ramah untuk hari non-kerja
  var hari = String(tgl) === rkIsoHariIni(), en = BAHASA === 'en';
  if (pendek) { return hari ? (en ? 'Day off today. No clock-in needed.' : 'Libur hari ini. Tidak ada Clock in.') : khTgl(tgl) + (en ? ' is a day off.' : ' libur.'); }
  return hari ? (en ? 'Day off today, so no work is scheduled. Enjoy your rest!' : 'Hari ini libur, jadi belum ada pekerjaan terjadwal. Selamat beristirahat!')
    : khTgl(tgl) + (en ? ' is a day off; no work is scheduled.' : ' hari libur; tidak ada pekerjaan terjadwal.');
}
function rbIsiHtml(d) {
  if (!d.tanggal) { return '<p class="m">Belum ada hari kerja dalam 14 hari ke depan.</p>'; }
  if (!d.hari_kerja) { return '<p class="m">' + esc(libTeks(d.tanggal)) + '</p>'; }
  if (!d.tim.length) { return '<p class="m">' + (d.semua_tim ? 'Belum ada tim aktif.' : 'Anda belum tergabung dalam sebuah tim pada tanggal itu.') + '</p>'; }
  return d.tim.map(function (t) { return rbTim(t, d, d.semua_tim); }).join('');
}
function rbGambar() {
  if (!rbSatuHari()) { return rbGambarSt(); }
  var w = el('rbIsi'); if (!w) { return; }
  var d = RB.cache[RB.tab];
  el('rbTab').style.display = 'none'; el('rbTab').innerHTML = '';
  rbHariSet();
  w.innerHTML = d ? rbIsiHtml(d) : rbSkTimeline();
  RB.sig = rbSigSekarang(); try { fotoMuat(); } catch (e) {} bsPingSegar(); rbTandai(); rbSkMulai();
}
function rbIstSig() {   // Web 1145: gambar ulang tepat saat jam istirahat mulai / selesai (kartu kegiatan berpindah)
  var d = rbSatuHari() ? RB.cache[RB.tab] : (RB.lihat && RB.lihat[rbKunci(RB.tim, 'HARI_INI')]), n = rbMenitSkrg();
  return 'i' + rbTlIstirahat(d && d.jam_kerja, []).map(function (b) { return n >= b.s ? 2 : (n >= b.m ? 1 : 0); }).join('');
}
function rbSigSekarang() {
  var ak = rbAkhirTimSkrg(), k = '#' + (rbKerjaSelesai() ? 1 : 0) + (!isNaN(ak) && rbMenitSkrg() >= ak ? 'e' : '') + rbIstSig() + rbAlurSig();
  if (!rbSatuHari()) { var dl = RB.tab === 'HARI_INI' && RB.lihat && RB.lihat[rbKunci(RB.tim, 'HARI_INI')], nn = rbMenitSkrg(); var gg = dl ? rbSlotTim(dl).map(function (x) { return nn >= x.s ? 'L' : (nn >= x.m ? 'B' : 'N'); }).join('') : ''; return k + gg + (gg.indexOf('B') >= 0 ? ':' + nn : ''); } var d = RB.cache[RB.tab]; if (!d || !d.tim) { return k; } return d.tim.map(function (t) { return t.rencana && t.rencana.length ? rbWmSig(t, d) : ''; }).join('|') + k; }
function rbDetak() { if (!el('rbKartu')) { if (RB.ti) { clearInterval(RB.ti); RB.ti = null; } return; } if (RB.sig !== rbSigSekarang()) { rbGambar(); } rbAlurDetak(); rbAutoBesok(); }
async function rbMuat() {
  if (!rbSatuHari()) { return rbMuatSt(); }
  var tab = RB.tab, lama = RB.cache[tab];
  var r = await ambil('rkh_ringkasan', rbMinta(tab));
  if (!el('rbIsi') || tab !== RB.tab) { return; }
  if (r.kode_hasil !== 'OK') { if (!lama) { el('rbIsi').innerHTML = '<p class="m">' + esc(pesanHasil(r).teks) + '</p>'; } return; }
  var baru = JSON.stringify(r.data); RB.cache[tab] = r.data;
  if (baru !== (lama ? JSON.stringify(lama) : '')) { rbGambar(); }
  if (r.data.tanggal && r.data.hari_kerja && r.data.tim && r.data.tim[0]) { rbMuatAlur(r.data.tanggal, r.data.tim[0].tim_id); }
  if (r.data.tanggal && r.data.hari_kerja && r.data.tim && r.data.tim[0]) { RB.tim = r.data.tim[0].tim_id; rbMuatLihat(RB.tim); }
  if (tab === 'HARI_INI' && r.data.hari_kerja === false) { rbMuatBesokLibur(); }
  rbMuatPeng();
}
async function rbMuatBesokLibur() {
  var r = await ambil('rkh_ringkasan', {hari: 'BESOK'}, {senyap: true});
  if (r.kode_hasil !== 'OK' || !r.data || !el('rbIsi')) { return; }
  RB.cache.BESOK = r.data; rbAutoBesok();
}
/* CH-105: pengingat pelaporan WM (hanya "Hari ini"); setelah semuanya beres, rencana dan gantt RKH esok tampil */
function rbTandai() {   // CH-122: pengingat laporan harian / Submission yang belum selesai bergaris merah setelah jam kerja (sumber sama dengan badge Beranda dan Submission)
  Array.prototype.forEach.call(document.querySelectorAll('.rb-pr[data-pk]'), function (e) {
    var k = e.getAttribute('data-pk'), n = (k === 'sm' ? (TND && TND.submission) : (TND && TND.beranda)) || 0;
    e.classList.toggle('perlu', !e.classList.contains('ok') && n > 0);
  });
}
function rbSelesaiHariIni(t, d) { var sl = rbSlot(t), n = rbMenitSkrg(); return !sl.length || sl.every(function (x) { return n >= x.s; }); }
function rbPengDaftar() {   // CH-128: tiap baris punya batas waktu (jam deadline + sisa waktu), keterangan kekurangan, dan skor live
  var p = RB.peng, en = BAHASA === 'en', out = [], lap = p && p.nilai_lap;
  if (!p) { return out; }
  if (!p.kosong) {
    (p.activity || []).forEach(function (a) { out.push({k: 'sm', pk: 'b', done: !!a.kirim, j: 'lap', mnt: true, tg: a.tenggat, par: lap, t: (en ? 'Send activity report: ' : 'Kirim activity report: ') + a.label}); });
    if (p.daily && p.daily.perlu) { out.push({k: 'sm', pk: 'b', done: !!p.daily.kirim, j: 'lap', mnt: true, tg: p.daily.tenggat, par: lap, t: en ? 'Send the daily report (you are Danton today)' : 'Kirim daily report (Anda Danton hari ini)'}); }
    if (p.submission && p.submission.perlu) { out.push({k: 'sm', pk: 'sm', done: !!p.submission.submit, j: 'lap', tg: p.submission.tenggat, par: lap, t: en ? 'Fill in and submit the Submission (you are Daily Admin today)' : 'Isi dan submit Submission (Anda Admin Harian hari ini)'}); }
    if (p.rkh_besok && p.rkh_besok.perlu) { var rb = p.rkh_besok; out.push({k: 'rkh', pk: '', done: !!rb.submit, j: 'rkh', tg: rb.tenggat, co: rb.cutoff, par: rb.nilai_par, tag: en ? 'For tomorrow' : 'Untuk besok', t: en ? 'Complete and submit tomorrow\'s RKH (you are Danton tomorrow)' : 'Lengkapi dan submit RKH besok (Anda Danton besok)', kurang: rb.lengkap ? (en ? 'Plan is complete, only Submit is left' : 'Rencana sudah lengkap, tinggal Submit') : (en ? 'Plan is not complete yet' : 'Rencana belum lengkap')}); }
  }
  (p.asesmen || []).forEach(function (a) { out.push({k: 'nilai', pk: '', done: false, j: 'asm', tg: a.deadline, t: a.judul, lengkap: a.lengkap, wajib: a.wajib, orang: a.jenis === 'STAFF' ? (en ? 'members' : 'anggota') : (en ? 'peers' : 'rekan')}); });
  return out;
}
function rbPengBuka(k) {
  var p = RB.peng || {};
  if (k === 'nilai') { buka('nilai'); return; }
  if (k === 'rkh') { RK.tgl = p.besok || RK.tgl; RK.d = RK.cache[RK.tgl] || null; buka('rkh'); } else { SM.tgl = p.tanggal || rkIsoHariIni(); SM.d = null; SM.langsung = true; DARI_BARIS = false; buka('submission'); }
}
function rbJam(iso) { iso = String(iso || ''); return iso.substring(0, 10) === rkIsoHariIni() ? iso.substring(11, 16) : iso.substring(8, 10) + '/' + iso.substring(5, 7) + ' | ' + iso.substring(11, 16); }
function rbSkIsi(e) {   // CH-128: isi live (tiap detik) satu baris Pengingat: hitung mundur ke deadline, lalu skor yang turun
  var x = (RB.pengL || [])[+e.getAttribute('data-i')]; if (!x || !x.tg) { return; }
  var en = BAHASA === 'en', skrg = rkSkrgMs(), tg = rkWibMs(x.tg), bt = (en ? 'Due ' : 'Deadline ') + '<b>' + esc(rbJam(x.tg)) + '</b>', h = '', par = x.par, n, row = e.closest ? e.closest('.rb-pr') : null,
    ef = x.mnt ? Math.floor(skrg / 60000) * 60000 : skrg, lewat = x.mnt ? ef > tg : skrg >= tg;   // CH-128: Activity/Daily Report (jam WhatsApp) dihitung per menit penuh, RKH dan Admin Harian per detik
  if (x.j === 'asm') {
    h = lewat ? bt + (en ? ' passed' : ' sudah lewat') : bt + '<br>' + (en ? 'Left ' : 'Sisa ') + '<b>' + rkCdTeks(tg - skrg) + '</b>';
  } else if (!par) {
    h = bt;
  } else if (x.j === 'rkh') {
    var co = rkWibMs(x.co);
    if (!lewat) { h = bt + '<br>' + (en ? 'Left ' : 'Sisa ') + '<b>' + rkCdTeks(tg - skrg) + '</b><br>' + (en ? 'Score 100 if submitted before the deadline' : 'Skor 100 bila disubmit sebelum deadline'); }
    else if (skrg < co) { n = rkNilaiSubmit({nilai_par: par, tenggat_rkh: x.tg, cutoff_waktu: x.co}, skrg); h = bt + (en ? ' passed' : ' lewat') + '<br>Cutoff ' + esc(rbJam(x.co)) + ' ' + (en ? 'left ' : 'sisa ') + '<b>' + rkCdTeks(co - skrg) + '</b><br>' + (en ? 'Score now ' : 'Skor sekarang ') + '<b class="rb-sk">' + rkNilaiTeks(n.nilai.toFixed(2)) + '</b> ↓ ' + (en ? 'keeps dropping to ' : 'terus turun sampai ') + par.min; }
    else { h = (en ? 'Cutoff has passed · waiting for automatic finalization' : 'Cutoff sudah lewat · menunggu finalisasi otomatis'); }
  } else {
    if (!lewat) { h = bt + '<br>' + (en ? 'Left ' : 'Sisa ') + '<b>' + rkCdTeks((x.mnt ? tg + 60000 : tg) - skrg) + '</b><br>' + (en ? 'Score 100 if sent before the deadline' : 'Skor 100 bila dikirim sebelum deadline'); }
    else { n = skrLap(tg, ef, par); h = bt + (en ? ' passed ' : ' lewat ') + esc(durTeks(n.telat)) + '<br>' + (en ? 'Score now ' : 'Skor sekarang ') + '<b class="rb-sk">' + rkNilaiTeks(n.nilai.toFixed(2)) + '</b>' + (n.telat < par.maks ? ' ↓ ' + (en ? 'drops to ' : 'turun ke ') + par.min + (en ? ' in ' : ' dalam ') + rkCdTeks((par.maks - n.telat) * 60000 - (skrg - ef)) + (x.mnt ? ' · ' + (en ? 'next drop in ' : 'turun lagi dalam ') + rkCdTeks(60000 - skrg % 60000) : '') : ' (minimum)'); }
  }
  if (e.getAttribute('data-h') !== h) { e.innerHTML = h; e.setAttribute('data-h', h); }
  if (row) { row.classList.toggle('lwt', lewat && x.j !== 'asm'); }
}
function rbSkTik() {
  var l = document.querySelectorAll('.rb-w[data-i]');
  if (!l.length) { if (RB.sk) { clearInterval(RB.sk); RB.sk = null; } return; }
  Array.prototype.forEach.call(l, rbSkIsi);
}
function rbSkTimeline() {   // Index 596: kerangka seukuran timeline asli (judul, rel jam, dua blok berisi kartu)
  var kt = '<div class="rb-bc"><div class="rb-th">' + skB('44%', 18) + skB('26%', 13) + '</div>' + skB('30%', 12, ';margin-top:6px') + '<div class="rb-tp">' + skB('26px', 26, ';border-radius:50%;flex:none') + skB('26%', 13) + '</div></div>';
  var bl = function () { return '<div class="rb-ti rb-bl"><span class="rb-tt">' + skB('34px', 11) + '</span><span class="rb-tt rb-te">' + skB('34px', 11) + '</span><i class="rb-de"></i><div class="rb-bk">' + kt + '</div></div>'; };
  return '<h4 class="rb-h">' + skB('84px', 16) + '</h4><div class="rb-tl" aria-hidden="true">' + bl() + bl() + '</div>';
}
function rbSkMulai() { rbSkTik(); if (!RB.sk && document.querySelector('.rb-w[data-i]')) { RB.sk = setInterval(rbSkTik, 1000); } }
function rbPengBaris(x, i) {
  var en = BAHASA === 'en', pk = x.pk ? ' data-pk="' + x.pk + '"' : '', isi, sub = '';
  if (!x.done && x.tg) { sub += '<span class="rb-w" data-i="' + i + '"></span>'; }
  if (!x.done && x.kurang) { sub += '<span class="rb-kr">' + esc(x.kurang) + '</span>'; }
  if (x.j === 'asm' && x.wajib > 0) { sub += '<span class="rb-bar" aria-hidden="true"><i style="width:' + Math.min(100, Math.round(100 * x.lengkap / x.wajib)) + '%"></i></span><span class="rb-kr">' + x.lengkap + (en ? ' of ' : ' dari ') + x.wajib + ' ' + esc(x.orang) + (en ? ' assessed' : ' sudah dinilai') + '</span>'; }
  isi = '<span class="rb-pc" aria-hidden="true">' + (x.done ? '✓' : '') + '</span><span class="rb-pt"><span class="rb-pj">' + esc(x.t) + (x.tag ? ' <em class="rb-tg">' + esc(x.tag) + '</em>' : '') + '</span>' + sub + '</span>';
  return '<button type="button" class="rb-pr' + (x.done ? ' ok' : '') + '"' + pk + ' onclick="rbPengBuka(\'' + x.k + '\')">' + isi + '<i aria-hidden="true">›</i></button>';
}
function rbPeng(t, d) {
  if (RB.tab !== 'HARI_INI' || d.tanggal !== d.hari_ini) { return ''; }
  var p = RB.peng, en = BAHASA === 'en'; if (!p) { return ''; }
  var h = '';   // Index 681: daftar Pengingat pindah ke kartu Status dan Pengingat (bsPengGrup); di sini tinggal rencana dan gantt RKH besok
  if (p.besok && rbSelesaiHariIni(t, d) && rbKerjaSelesai()) {
    var dl = RB.lihat && RB.lihat[rbKunci(t.tim_id, 'BESOK')];
    h += '<div style="margin-top:12px">' + (dl ? rbLihatHtml(dl, rbOpsiBesok(dl)) : rbSkTimeline()) + '</div>';
  }
  return h ? '<div class="rb-pw">' + h + '</div>' : '';
}
async function rbMuatPeng() {
  if (!rbSatuHari() || RB.tab !== 'HARI_INI') { return; }
  var r = await ambil('rkh_pengingat_saya', {}, {senyap: true});
  if (r.kode_hasil !== 'OK' || !r.data) { return; }
  rkSkew(r.data); var ubah = JSON.stringify(RB.peng) !== JSON.stringify(r.data); RB.peng = r.data;
  var d = RB.cache.HARI_INI, t = d && d.tim && d.tim[0];
  if (t && r.data.besok) {
    var kk = rbKunci(t.tim_id, 'BESOK'), h = await ambil('rkh_lihat', {tanggal: r.data.besok, tim_id: t.tim_id}, {senyap: true});
    if (h.kode_hasil === 'OK' && h.data) { rkSkew(h.data); RB.lihat = RB.lihat || {}; if (JSON.stringify(RB.lihat[kk]) !== JSON.stringify(h.data)) { ubah = true; } RB.lihat[kk] = h.data; }
  }
  if (ubah) { bsPingSegar(); }
  if (ubah && el('rbIsi') && RB.tab === 'HARI_INI') { rbGambar(); }
}
function rbBuka(tgl, tim) {
  RK.tgl = tgl; RK.d = RK.cache[tgl] || null;
  if (tim) { RK.tim = tim; RK.cache = {}; RK.d = null; }
  buka('rkh');
}

/* CH-089: tombol "+ Tambah rencana" selalu ada untuk Staff (Mode Staff) dan WM aktif; bila tanggal yang dilihat sudah tertutup, pengguna diarahkan memilih tanggal lain */
function rkBisaTambah() { return !!RK.d && (khWm() || khStaff()); }
function rkAlasanTutup(d) {
  if (!d.hari_kerja) { return khTgl(d.tanggal) + ' hari libur; RKH tidak dapat dibuat.'; }
  if (d.final) { return khTgl(d.tanggal) + ' sudah lewat Cutoff ' + d.cutoff + ' WIB dan menjadi Final.'; }
  if (d.submit && !d.hak.buat) { return 'RKH ' + khTgl(d.tanggal) + ' sudah disubmit Danton; hanya Danton dan Staff yang dapat mengubahnya.'; }
  return 'Anda belum dapat menambah rencana pada ' + khTgl(d.tanggal) + '.';
}
function rkMinTglForm() { var h = rkIsoHariIni(), dh = RK.cache[h]; return (dh && dh.hak && !rkBisaIsi(dh)) ? rkGeser(h, 1) : h; }   // hari ini sudah tertutup: pilihan mulai besok
function rkTglTambah() {   // tanggal tujuan form: tanggal yang dilihat bila bisa diisi, selain itu hari terbuka berikutnya (sudah dihitung server)
  var ini = RK.d && RK.d.tanggal === RK.tgl && rkBisaIsi(RK.d);
  if (ini && (RK.d.hak.buat || !RK.d.anggota.length)) { return RK.tgl; }   // CH-275: punya anggota dan rencana tim sudah ditutup: buka hari berikutnya
  var t = RK.tambahDari[RK.tgl], d = t && RK.cache[t];
  return (d && rkBisaIsi(d) && t >= rkIsoHariIni()) ? t : (ini ? RK.tgl : '');
}
function rkAktifkan(t) {   // form bekerja pada tanggal t; halaman di belakang tetap pada tanggal yang dilihat
  if (t !== RK.tgl) { RK.balik = {tgl: RK.tgl, d: RK.d}; RK.tgl = t; RK.d = RK.cache[t]; }
}
function rkPopKunci(d) {   // v270: RKH tanggal yang dilihat sudah disubmit: tampilkan pemberitahuan (bukan form)
  dlg('<div style="text-align:center;padding:6px 4px 2px"><div class="tile t-mint" style="width:56px;height:56px;margin:0 auto 12px;display:grid;place-items:center"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IK.lock + '</svg></div>' +
    '<h3 style="margin:0 0 6px">' + esc('RKH ' + khTgl(d.tanggal) + ' terkunci') + '</h3>' +
    '<p class="m" style="margin:0 0 6px">' + esc('RKH ini sudah disubmit' + (d.submit && d.submit.oleh ? ' oleh ' + d.submit.oleh : '') + ', jadi tidak bisa ditambah.') + '</p>' +
    '<p class="m" style="margin:0 0 16px">Bila perlu mengubahnya, hubungi Danton. Danton yang berwenang membukanya kembali.</p>' +
    '<button type="button" onclick="tutupDlg()">Mengerti</button></div>');
}
function rkTambahDariBanyak() {   // Index 620: panel Ubah RKH terbuka lalu Tambah diklik: panel Ubah RKH ditutup dulu, baru form Tambah muncul
  if (!RK.banyak || RK.banyakMembuka) { return; }
  RK.banyakMembuka = true; RK.form = null; RK.d = RK.banyak.asli; RK.banyak = null;
  rkPanelTutup(false, true);
  setTimeout(function () { RK.banyakMembuka = false; if (!RK.banyak) { rkTambahMulai(); } }, 230);
}
function rkTambahDariBanyakYa() { tutupDlg(); rkTambahDariBanyak(); }
async function rkTambahMulai() {   // CH-091: data sudah disiapkan -> form langsung terbuka tanpa memuat dan tanpa mengganti halaman di belakang
  if (RK.banyak || RK.banyakMembuka) {   // Index 620
    if (RK.banyakMembuka) { return; }
    if (rkBanyakJumlah()) { dlg('<h3>' + esc(tt('Buang perubahan?')) + '</h3><p class="m">' + esc(tt('Perubahan yang belum disimpan akan hilang.')) + '</p><button onclick="rkTambahDariBanyakYa()">' + esc(tt('Buang')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Kembali')) + '</button>'); rkDlgPanel_(); return; }
    rkTambahDariBanyak(); return;
  }
  if (RK.mode === 'rincian' && khWm() && !khStaff() && RK.d && RK.d.tanggal === RK.tgl && RK.d.hari_kerja && RK.d.submit && RK.d.hak && !RK.d.hak.buat) { rkPopKunci(RK.d); return; }
  var t = rkTglTambah();
  if (t && KAT.d && KAT.d.sub) { rkAktifkan(t); await rkForm(''); return; }
  rkPanelBuka(rkSkelPanel(), '');   // hanya bila data memang belum ada: kerangka di dalam panel
  if (!t) { await rkAmbil(RK.tgl, true); if (!el('rkPanel')) { return; } if (RK.cache[RK.tgl]) { RK.d = RK.cache[RK.tgl]; } t = rkTglTambah(); }
  if (!t) { rkPanelTutup(true); toastKh('Belum ada tanggal yang dapat diisi dalam 14 hari ke depan.'); return; }
  rkAktifkan(t); await rkForm('');
}
