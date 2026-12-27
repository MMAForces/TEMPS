/* TEMPS-Web | js/app/34-approval.js | dipecah dari Index.html v860 (baris 17681-18172) | Web 861 | 7 Des 2026 */
/* ---------- CH-094: Workspace > Approval (Staff): semua jenis approval di satu tempat ---------- */
var AP = {sub: null};
/* Index 661 (CH-166 tahap 1): menu Approval = menu utama berbentuk tab (Semua | Kehadiran | Laporan | Katalog & Lokasi). Isi tiap tab memakai kartu lama; tab hanya mengatur kartu mana yang tampil. */
var AP = {tab: 'SEMUA', h: {}};
function apTabList() { return admApp() ? ['SEMUA', 'REG', 'AKUN', 'OPS', 'RWY'] : ['SEMUA', 'KEH', 'LAP', 'KAT', 'PRJ', 'PRF', 'PER', 'PND', 'RWY']; }
function apNamaTab(k) { return {SEMUA: tt('Semua'), KEH: tt('Kehadiran'), LAP: tt('Laporan'), KAT: tt('Katalog & Lokasi'), PRJ: tt('Project'), PRF: tt('Data anggota'), PER: tt('Perubahan periode'), REG: tt('Registrasi'), AKUN: tt('Akun'), PND: tt('Pendamping'), OPS: tt('Operasi'), RWY: tt('Riwayat')}[k]; }
function apTabBar() {
  if (apTabList().indexOf(AP.tab) < 0) { AP.tab = 'SEMUA'; }
  return tbHtml('apr', apTabList().map(function (k) { return [k, esc(apNamaTab(k)) + (k === 'SEMUA' || k === 'RWY' ? '' : '<span class="bdg" data-aptab="' + k + '" hidden></span>'), true]; }), AP.tab, 'apTab');
}
function apTab(k) { if (AP.tab !== k) { AP.tab = k; tampilApproval(); } }
function apBuka(k) { AP.tab = k; buka('approval'); }   // pintasan dari menu lain (mis. Project) langsung ke tab tertentu
function apAngka() {   // jumlah yang menunggu per tab, dari data yang sudah dimuat
  if (admApp()) { return {REG: PEND.registrasi || 0, AKUN: (PEND.perubahan || 0) + (PEND.aktivasi || 0), OPS: PEND.ditahan || 0}; }
  var a = KH.antre && KH.antre.menunggu ? KH.antre.menunggu.length : 0, ko = (KO.d && KO.kunci === ciTimKunci() && KO.d.menunggu) ? KO.d.menunggu.length : 0;
  var lok = (LOK.d || []).filter(function (x) { return x.status === 'PENDING'; }).length;
  return {KEH: a + ko, LAP: (AP.nSub || 0) + (AP.nLm || 0), KAT: ((KAT.usul || []).length) + lok, PRJ: TND.project || 0, PRF: AP.nPrf || 0, PER: MS.nTim || 0, PND: (AP.pndSaya || []).length};
}
function apSegarAngka() {
  var n = apAngka(), tot = 0;
  Object.keys(n).forEach(function (k) {
    tot += n[k];
    Array.prototype.forEach.call(document.querySelectorAll('[data-aptab="' + k + '"]'), function (b) { var v = n[k] > 99 ? '99+' : String(n[k]); if (b.textContent !== v) { b.textContent = v; } b.hidden = !(n[k] > 0); });   // hanya menulis bila berubah: penulisan memicu pemantau lagi
  });
  var r = el('apRingkas'); if (!r) { return; }
  var nama = admApp() ? {REG: 'Registrasi (pendaftar baru)', AKUN: 'Akun (perubahan data dan aktivasi ulang)', OPS: 'Operasi (jadwal yang ditahan)'} : {KEH: 'Kehadiran (Tidak Hadir dan koreksi)', LAP: 'Laporan (Submission dan Laporan Magang menunggu keputusan)', KAT: 'Katalog & Lokasi (usulan Main/Sub/Category dan lokasi)', PRJ: 'Project (anggota lintas tim, revisi Timeline, Laporan Akhir, perpanjangan deadline)', PRF: 'Data anggota (perubahan nama, nomor induk, pendidikan)', PER: 'Perubahan periode (usulan perpanjang, percepat, koreksi dari Student)', PND: 'Pendamping (usulan menjadi Staff pendamping Student)'};
  var h = '<div class="kartu"><h3 style="margin:0 0 4px">' + esc(tt('Ringkasan')) + ' ' + (tot ? '<span class="pill p-wait" style="position:static">' + tot + '</span>' : '') + '</h3>' +
    (tot ? '<p class="m">' + esc(tt('Yang menunggu keputusan Anda. Ketuk satu kelompok untuk membukanya.')) + '</p>' : '<p class="m">' + esc(tt('Tidak ada yang menunggu keputusan Anda.')) + '</p>') +
    '<div class="ap-kt">' + Object.keys(nama).map(function (k) {   // Index 670: kelompok berupa kartu-kartu kecil di dalam kartu Ringkasan
      var mt = /^(.*?) \((.*)\)$/.exec(nama[k]), jd = mt ? mt[1] : nama[k], ket = mt ? mt[2] : '';
      return '<div class="ap-k' + (n[k] ? ' ada' : '') + '" role="button" tabindex="0" onclick="apTab(\'' + k + '\')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){apTab(\'' + k + '\');event.preventDefault();}"><div class="ap-kn">' + (n[k] ? '<span class="pill p-wait" style="position:static">' + n[k] + '</span>' : '<span class="m">0</span>') + '</div><b>' + esc(jd) + '</b>' + (ket ? '<div class="m">' + esc(ket) + '</div>' : '') + '</div>';
    }).join('') + '</div></div>';
  if (r.getAttribute('data-h') === h) { return; }   // tidak berubah: jangan gambar ulang (penggambaran memicu pemantau lagi = berputar terus)
  r.setAttribute('data-h', h); r.innerHTML = h;
}
/* Index 675 (CH-166 tahap 4): tab Riwayat = keputusan yang diambil pengguna sendiri (Staff dan Administrator). Tampil 90 hari terakhir; "Lihat lebih lama" memuat yang lebih tua. Hanya keputusan sesudah fitur ini dipasang yang tercatat. */
var RWY = {lama: null};
Object.assign(KAMUS, {'Riwayat': 'History', 'Riwayat keputusan': 'Decision history', 'Keputusan yang Anda ambil di menu Approval. Disimpan seterusnya; yang tampil di sini 90 hari terakhir.': 'Decisions you made in the Approval menu. Kept permanently; the last 90 days are shown here.', 'Belum ada keputusan yang tercatat.': 'No decisions recorded yet.', 'Keputusan yang diambil sebelum fitur ini dipasang tidak tercatat di sini.': 'Decisions made before this feature was installed are not recorded here.', 'Lihat lebih lama': 'See older', 'Lebih lama dari 90 hari': 'Older than 90 days', 'Menampilkan 300 keputusan terbaru.': 'Showing the 300 most recent decisions.', 'Disetujui': 'Approved', 'Ditolak': 'Rejected', 'Perlu revisi': 'Needs revision', 'Alasan': 'Reason'});
function rwyBaris(x) {
  var pk = x.keputusan === 'Disetujui' ? 'p-ok' : (x.keputusan === 'Ditolak' ? 'p-bad' : 'p-off'), w = String(x.waktu || ''), tg = w.substring(0, 10), jm = w.substring(11, 16);
  return '<div class="baris" style="cursor:default;align-items:flex-start;gap:10px;padding:10px 0"><div class="grow"><b>' + esc(tt(x.jenis)) + '</b>' + (x.subjek ? ' <span class="m">·</span> ' + esc(x.subjek) : '') +
    '<div class="m">' + esc(tglPendek(tg) + (jm ? ' | ' + jm : '') + (x.kelompok ? ' · ' + tt(x.kelompok) : '')) + '</div>' +
    (x.alasan ? '<div class="m">' + esc(tt('Alasan') + ': ' + x.alasan) + '</div>' : '') + '</div>' +
    (x.keputusan ? '<span class="pill ' + pk + '" style="position:static;flex:none">' + esc(tt(x.keputusan)) + '</span>' : '') + '</div>';
}
function rwyHtml(d) {
  var l = d.baris || [];
  var h = '<div class="kartu"><h3 style="margin:0 0 4px">' + esc(tt('Riwayat keputusan')) + '</h3><p class="m">' + esc(tt('Keputusan yang Anda ambil di menu Approval. Disimpan seterusnya; yang tampil di sini 90 hari terakhir.')) + '</p>' +
    (l.length ? l.map(rwyBaris).join('') : '<p class="m">' + esc(tt('Belum ada keputusan yang tercatat.')) + '</p>' + (d.jumlah_lama ? '' : '<p class="m">' + esc(tt('Keputusan yang diambil sebelum fitur ini dipasang tidak tercatat di sini.')) + '</p>'));
  if (d.terpotong) { h += '<p class="m">' + esc(tt('Menampilkan 300 keputusan terbaru.')) + '</p>'; }
  if (RWY.lama) {
    h += '<h4 class="rb-h" style="margin:14px 0 4px">' + esc(tt('Lebih lama dari 90 hari')) + '</h4>' + RWY.lama.map(rwyBaris).join('');
  } else if (d.jumlah_lama > 0) {
    h += '<div style="margin-top:10px"><button class="s" onclick="rwyLama(this)">' + esc(tt('Lihat lebih lama')) + ' (' + d.jumlah_lama + ')</button><div class="galat" id="rwyG" role="alert"></div></div>';
  }
  return h + '</div>';
}
async function rwyLama(b) {
  if (b) { b.disabled = true; }
  var r = await ambil('riwayat_keputusan_lihat', {lebih_lama: true}, {langsung: true});
  if (r.kode_hasil !== 'OK') { if (b) { b.disabled = false; } var g = el('rwyG'); if (g) { g.textContent = pesanHasil(r).teks; } return; }
  RWY.lama = r.data.baris || []; apMuatRwy();
}
async function apMuatRwy() {
  var w = el('apRwy'); if (!w) { return; }
  var ce = CA[caKunci('riwayat_keputusan_lihat', {})];
  if (!w.innerHTML && !(ce && !ce.wajib)) { w.innerHTML = skKartu(skKartuKepala('46%') + skB('72%', 12, ';margin:0 0 8px') + skBaris2(4, '84px')); }   // kerangka hanya bila belum ada cache
  var r = await ambil('riwayat_keputusan_lihat', {}); if (!el('apRwy')) { return; }
  if (r.kode_hasil !== 'OK') { if (w.querySelector('.sk')) { w.innerHTML = AP.h.rwy || ''; } return; }
  var h = rwyHtml(r.data); AP.h.rwy = h;
  if (w.getAttribute('data-h') !== h) { w.setAttribute('data-h', h); w.innerHTML = h; }   // tidak berubah: jangan gambar ulang
}
function apTampilPanel() {   // tab Semua: ringkasan saja; tab lain: kartu kelompoknya
  var t = AP.tab, peta = {apRingkas: t === 'SEMUA', apPKeh: t === 'KEH', apPLap: t === 'LAP', apPKat: t === 'KAT', apPPrj: t === 'PRJ', apPPrf: t === 'PRF', apPPer: t === 'PER', apPReg: t === 'REG', apPAkun: t === 'AKUN', apPPnd: t === 'PND', apPOps: t === 'OPS', apPRwy: t === 'RWY'};
  Object.keys(peta).forEach(function (id) { var e = el(id); if (e) { e.hidden = !peta[id]; } });
}
function tampilApproval() {
  if (admApp()) { tampilApprovalAdm(); return; }
  if (!khStaff()) { el('isi').innerHTML = kepala(wsJudul('approval')) + wsKosongKartu('Approval', 'Approval dilakukan oleh Staff pengampu tim.'); return; }
  if (!CI.tgl) { CI.tgl = rkIsoHariIni(); }
  el('isi').innerHTML = kepala(wsJudul('approval')) + apTabBar() +
    '<div class="ap-w"><div id="apRingkas"></div>' +
    '<div id="apPKeh" hidden><div id="khTT"></div><div id="khIS"></div><div class="kartu" id="apKor"><div id="koWadah"></div></div></div>' +
    '<div id="apPLap" hidden><div id="apSub">' + (AP.h.sub || '') + '</div><div id="apLm">' + (AP.h.lm || '') + '</div></div>' +
    '<div id="apPKat" hidden><div id="apLok">' + (AP.h.lok || '') + '</div><div id="apKat">' + (AP.h.kat || '') + '</div></div>' +
    '<div id="apPPrj" hidden><div id="apPrj">' + (AP.h.prj || '') + '</div></div>' +
    '<div id="apPPrf" hidden><div id="apPrf">' + (AP.h.prf || '') + '</div></div>' +
    '<div id="apPPer" hidden><div id="apPer">' + (AP.h.per || '') + '</div></div>' +
    '<div id="apPPnd" hidden><div id="apPnd">' + (AP.h.pnd || '') + '</div></div>' +
    '<div id="apPRwy" hidden><div id="apRwy">' + (AP.h.rwy || '') + '</div></div></div>';
  if (KO.d && KO.kunci === ciTimKunci() && el('koWadah')) { el('koWadah').innerHTML = koTimHtml(); }   // dari memori seketika, lalu disinkron senyap
  apTampilPanel(); apSegarAngka();
  khMuatTT(); isMuat(); koMuat(); apMuatSub(); apMuatLm(); apMuatKat(); apMuatLok(); apMuatPrj(); apMuatPrf(); apMuatPer(); apMuatPnd(); apMuatRwy(); apPantau();
}
/* tanda 'Perlu tindakan' pada kartu menu Approval: kartu yang berisi hitungan menunggu (pil) diberi bingkai merah; hilang bila antrean kosong */
var AP_OBS = null;
function apTandai() {
  Array.prototype.forEach.call(document.querySelectorAll('#khTT>.kartu, #apKor, #apSub>.kartu, #apLm>.kartu, #apKat>.kartu, #apLok>.kartu, #apPrj>.kartu, #apPrf>.kartu, #apPer>.kartu, #apReg>.kartu, #apAkun>.kartu, #apPnd>.kartu, #apOps>.kartu'), function (c) {
    var ada = !!c.querySelector('h3 .pill.p-wait, b + .pill.p-wait');
    c.classList.toggle('perlu', ada);
  });
}
function apPantau() {
  var e = el('isi'); if (!e) { return; }
  if (AP_OBS) { AP_OBS.disconnect(); }
  var tunda = null;
  AP_OBS = new MutationObserver(function () { if (tunda) { return; } tunda = setTimeout(function () { tunda = null; if (!el('apRingkas')) { if (AP_OBS) { AP_OBS.disconnect(); AP_OBS = null; } return; } apTandai(); apSegarAngka(); }, 80); });
  AP_OBS.observe(e, {childList: true, subtree: true}); apTandai();
}
async function apMuatSub() {
  var w = el('apSub'); if (!w) { return; }
  var r = await ambil('sub_daftar', smData({tanggal: rkIsoHariIni()}));
  if (!el('apSub')) { return; }
  if (r.kode_hasil !== 'OK') { w.innerHTML = ''; return; }
  var l = (r.data.hari || []).filter(function (x) { return x.perlu_review; }); AP.nSub = l.length;
  w.innerHTML = '<div class="kartu"><h3 style="margin:0 0 4px">Submission ' + (l.length ? '<span class="pill p-wait" style="position:static">' + l.length + '</span>' : '') + '</h3>' +
    (l.length ? '<p class="m">Submission yang menunggu keputusan Anda. Ketuk untuk membuka dan Approve atau Revision.</p>' + l.map(function (x) {
      return '<div class="baris" role="button" tabindex="0" onclick="apBukaSub(\'' + esc(x.tanggal) + '\')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){apBukaSub(\'' + esc(x.tanggal) + '\');event.preventDefault();}" style="gap:8px;flex-wrap:wrap"><div class="grow"><b>' + esc(khTgl(x.tanggal)) + '</b><div class="m">Admin Harian: ' + esc(x.admin_harian_nama || '—') + '</div></div><span class="pill p-wait" style="position:static">Perlu review</span></div>';
    }).join('') : '<p class="m">Tidak ada Submission yang menunggu review.</p>') + '</div>';
  AP.h.sub = w.innerHTML; apSegarAngka();
}
function apBukaSub(t) { SM.tgl = t; SM.d = null; SM.langsung = true; DARI_BARIS = false; buka('submission'); }
async function apMuatKat() {
  var w = el('apKat'); if (!w) { return; }
  var rk = await ambil('ta_katalog', katData({})), ru = await ambil('ta_usulan_daftar', {});
  if (!el('apKat')) { return; }
  if (rk.kode_hasil === 'OK') { KAT.d = rk.data; }
  if (ru.kode_hasil !== 'OK' || !KAT.d) { w.innerHTML = ''; return; }
  KAT.usul = ru.data.usulan || [];
  apKatGambar();
}
function apKatGambar() {
  var w = el('apKat'); if (!w) { return; }
  var n = KAT.usul.length;
  w.innerHTML = '<div class="kartu"><h3 style="margin:0 0 4px">Usulan Technical Activity ' + (n ? '<span class="pill p-wait" style="position:static">' + n + '</span>' : '') + '</h3>' +
    (n ? '<p class="m">Usulan dari anggota tim. Approve atau ubah dahulu; tidak ada Reject.</p>' + KAT.usul.map(function (u, i) {
      return '<div class="baris" style="cursor:default;align-items:flex-start"><div class="grow"><b>' + esc(u.sub) + '</b><div class="m">' + esc('Main: ' + u.main + (u.main_baru ? ' (baru)' : '')) + '</div><div class="m">' + esc('Diusulkan ' + u.pengusul + (u.jumlah_sama ? ' · +' + u.jumlah_sama + ' usulan sama' : '')) + '</div></div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap"><button onclick="katUsulForm(' + i + ',false)">Approve</button><button class="s" onclick="katUsulForm(' + i + ',true)">Ubah &amp; Approve</button></div></div>';
    }).join('') : '<p class="m">Tidak ada usulan yang menunggu.</p>') + '</div>';
  AP.h.kat = w.innerHTML; apSegarAngka();
}
/* Index 661: usulan lokasi yang menunggu keputusan Staff (Terima / Revisi); master lokasi tetap dikelola di Profil */
/* Index 665 (CH-166 tahap 2): tab Project. Anggota lintas tim diputuskan di sini (dialog lama); revisi Timeline, pembaruan Laporan Akhir dan review Laporan Akhir diputuskan di halaman Project terkait (tombol "Buka Project"). */
async function apMuatPrj() {
  var w = el('apPrj'); if (!w) { return; }
  var pm = ambil('proyek_menunggu', {}), rd = await ambil('proyek_daftar', {}), m = await pm;
  if (!el('apPrj')) { return; }
  if (m.kode_hasil === 'OK') { PJ.menunggu = m.data.menunggu || []; PJ.undangan = m.data.undangan || []; }
  if (rd.kode_hasil === 'OK') { PJ.daftar = rd.data.project; }
  apPrjGambar();
}
function apPrjGambar() {
  var w = el('apPrj'); if (!w) { return; }
  var mg = PJ.menunggu || [], J = (TND_X && TND_X.pj_jenis) || {}, nm = {}, lain = [], tot = 0;
  (PJ.daftar || []).forEach(function (p) { nm[p.id] = p.nama; });
  Object.keys(J).forEach(function (id) { var j = J[id], n = (j.revisi || 0) + (j.pembaruan || 0) + (j.laporan || 0) + (j.perpanjangan || 0); if (n > 0) { lain.push({id: id, j: j, n: n}); tot += n; } });
  lain.sort(function (a, b) { return String(nm[a.id] || '').localeCompare(String(nm[b.id] || ''), 'id'); });
  var pil = function (n) { return n ? ' <span class="pill p-wait" style="position:static">' + n + '</span>' : ''; };
  var h1 = '<div class="kartu"><h3 style="margin:0 0 4px">' + esc(tt('Anggota lintas tim')) + pil(mg.length) + '</h3>' +
    (mg.length ? '<p class="m">' + esc(tt('Anggota dari tim lain yang diajukan masuk ke Project Anda.')) + '</p>' + mg.map(function (x, i) {
      return '<div class="baris" style="cursor:default;align-items:flex-start;flex-wrap:wrap"><div class="grow"><b>' + esc(x.nama) + '</b><div class="m">' + esc(x.project) + ' · ' + esc(tt('diajukan')) + ' ' + esc(x.pemohon.nama) + '</div></div><button type="button" onclick="pjPutusBuka(' + i + ')">' + esc(tt('Putuskan')) + '</button></div>';
    }).join('') : '<p class="m">' + esc(tt('Tidak ada anggota lintas tim yang menunggu.')) + '</p>') + '</div>';
  var lb = {revisi: tt('Revisi Timeline'), pembaruan: tt('Pembaruan Laporan Akhir'), laporan: tt('Review Laporan Akhir'), perpanjangan: tt('Perpanjangan deadline')};
  var ud = PJ.undangan || [];   // CH-270
  if (ud.length) {
    h1 += '<div class="kartu"><h3 style="margin:0 0 4px">' + esc(tt('Undangan Staff rekan')) + pil(ud.length) + '</h3><p class="m">' + esc(tt('Bila menerima, hak Anda di Project itu sama dengan Staff pemilik.')) + '</p>' + ud.map(function (x) {
      return '<div class="baris" style="cursor:default;align-items:flex-start;flex-wrap:wrap"><div class="grow"><b>' + esc(x.project) + '</b><div class="m">' + esc(tt('diundang oleh') + ' ' + x.pemilik.nama) + '</div></div><button type="button" class="s" onclick="apBukaProject(\'' + esc(x.project_id) + '\')">' + esc(tt('Buka Project')) + '</button></div>';
    }).join('') + '</div>';
  }
  var h2 = '<div class="kartu"><h3 style="margin:0 0 4px">' + esc(tt('Perlu keputusan di halaman Project')) + pil(tot) + '</h3>' +
    (lain.length ? '<p class="m">' + esc(tt('Buka Project lalu putuskan di dalamnya.')) + '</p>' + lain.map(function (x) {
      return '<div class="baris" style="cursor:default;align-items:flex-start;flex-wrap:wrap"><div class="grow"><b>' + esc(nm[x.id] || tt('Project')) + '</b><div class="skp-ch" style="margin-top:4px">' +
        ['revisi', 'pembaruan', 'laporan', 'perpanjangan'].filter(function (j) { return x.j[j]; }).map(function (j) { return '<span class="pn-chip pn-k1">' + esc(lb[j]) + '</span>'; }).join('') + '</div></div><button type="button" class="s" onclick="apBukaProject(\'' + esc(x.id) + '\')">' + esc(tt('Buka Project')) + '</button></div>';
    }).join('') : '<p class="m">' + esc(tt('Tidak ada Project yang menunggu keputusan Anda.')) + '</p>') + '</div>';
  w.innerHTML = h1 + h2; AP.h.prj = w.innerHTML; apSegarAngka();
}
/* Index 747 (CH-171): tab Data anggota = pengajuan perubahan data (Nama Lengkap, Nomor Induk, Pendidikan/Institusi) dari anggota tim yang diputuskan Staff pengampu */
var PRG = {daftar: [], ketukan: {}};
async function apMuatPrf() {
  var w = el('apPrf'); if (!w) { return; }
  var ce = CA[caKunci('pengajuan_staff_daftar', {})];
  if (!w.innerHTML && !(ce && !ce.wajib)) { w.innerHTML = skKartu(skKartuKepala('46%') + skB('72%', 12, ';margin:0 0 8px') + skBaris2(2, '120px')); }   // kerangka hanya bila belum ada cache
  var r = await ambil('pengajuan_staff_daftar', {}); if (!el('apPrf')) { return; }
  if (r.kode_hasil !== 'OK') { if (w.querySelector('.sk')) { w.innerHTML = AP.h.prf || ''; } return; }
  PRG.daftar = r.data.daftar || []; AP.nPrf = PRG.daftar.length; apPrfGambar();
}
function apPrfGambar() {
  var w = el('apPrf'); if (!w) { return; }
  var l = PRG.daftar;
  var h = '<div class="kartu"><h3 style="margin:0 0 4px">' + esc(tt('Perubahan data anggota')) + (l.length ? ' <span class="pill p-wait" style="position:static">' + l.length + '</span>' : '') + '</h3>' +
    (l.length ? '<p class="m">' + esc(tt('Pengajuan dari anggota tim Anda. Nilai lama tetap berlaku sampai Anda menyetujui.')) + '</p>' + l.map(function (x) {
      PRG.ketukan[x.id] = PRG.ketukan[x.id] || uuid();
      return '<div class="baris" style="cursor:default;align-items:flex-start"><div class="grow"><b>' + esc(x.nama) + '</b><div class="m">' + esc(x.label) + '</div>' +
        '<div class="m">' + esc(tt('Lama')) + '</div><div>' + esc(ringkasNilai(x.lama) || '—') + '</div><div class="m">' + esc(tt('Baru')) + '</div><div>' + esc(ringkasNilai(x.baru)) + '</div>' +
        '<div class="galat" id="prgG_' + esc(x.id) + '" role="alert"></div><div style="margin-top:8px"><button onclick="prgSetuju(\'' + esc(x.id) + '\')">' + esc(tt('Setujui')) + '</button> <button class="s" onclick="prgBukaTolak(\'' + esc(x.id) + '\')">' + esc(tt('Tolak')) + '</button></div></div></div>';
    }).join('') : '<p class="m">' + esc(tt('Tidak ada pengajuan yang menunggu.')) + '</p>') + '</div>';
  AP.h.prf = h;
  if (w.getAttribute('data-h') !== h) { w.setAttribute('data-h', h); w.innerHTML = h; }
  apSegarAngka();
}
function prgLepas(id) { PRG.daftar = PRG.daftar.filter(function (x) { return x.id !== id; }); AP.nPrf = PRG.daftar.length; apPrfGambar(); apMuatPrf(); }
async function prgSetuju(id) {
  var g = el('prgG_' + id); if (g) { g.textContent = ''; }
  var r = await tulisAman('pengajuan_staff_putuskan', {id: id, keputusan: 'SETUJU', kode_ketukan: PRG.ketukan[id]});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { prgLepas(id); return; }
  PRG.ketukan[id] = uuid(); if (g) { g.textContent = pesanHasil(r).teks; }
}
function prgBukaTolak(id) {
  dlg('<h3>' + esc(tt('Tolak pengajuan')) + '</h3><p class="m">' + esc(tt('Alasan akan terlihat oleh pengaju.')) + '</p><label for="prgAlasan">' + esc(tt('Alasan penolakan')) + ' <span>*</span></label><textarea id="prgAlasan" rows="3" maxlength="100" placeholder="' + esc(tt('Tulis alasan penolakan (maks. 100 karakter)')) + '"></textarea>' +
    '<div class="galat" id="prgAlasanGalat" role="alert"></div><button id="prgKirimTolak" onclick="prgTolak(\'' + esc(id) + '\')">' + esc(tt('Kirim penolakan')) + '</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
async function prgTolak(id) {
  var a = el('prgAlasan').value.trim(), g = el('prgAlasanGalat'), b = el('prgKirimTolak'); g.textContent = '';
  if (!a) { g.textContent = tt('Alasan penolakan wajib diisi'); return; }
  b.disabled = true;
  var r = await tulisAman('pengajuan_staff_putuskan', {id: id, keputusan: 'TOLAK', alasan: a, kode_ketukan: PRG.ketukan[id]});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); prgLepas(id); return; }
  PRG.ketukan[id] = uuid(); b.disabled = false; g.textContent = pesanHasil(r).teks;
}
Object.assign(KAMUS, {'Data anggota': 'Member data', 'Perubahan data anggota': 'Member data changes', 'Pengajuan dari anggota tim Anda. Nilai lama tetap berlaku sampai Anda menyetujui.': 'Requests from your team members. The old value stays in effect until you approve.', 'Tidak ada pengajuan yang menunggu.': 'No requests waiting.', 'Lama': 'Old', 'Baru': 'New', 'Setujui': 'Approve', 'Tolak': 'Reject', 'Tolak pengajuan': 'Reject request', 'Alasan akan terlihat oleh pengaju.': 'The reason will be visible to the requester.', 'Alasan penolakan': 'Reason for rejection', 'Tulis alasan penolakan (maks. 100 karakter)': 'Write the reason (max. 100 characters)', 'Kirim penolakan': 'Send rejection', 'Alasan penolakan wajib diisi': 'A reason for rejection is required',
  'Tombol Ubah berlaku langsung. Tombol Ajukan perlu persetujuan Staff pengampu Anda; nilai lama tetap berlaku sampai disetujui.': 'The Edit button applies immediately. The Request button needs your mentor Staff\'s approval; the old value stays until approved.', 'Semua perubahan berlaku langsung.': 'All changes apply immediately.', 'Perubahan berlaku langsung.': 'Changes apply immediately.', 'Perubahan ini perlu persetujuan Staff pengampu Anda. Nilai lama tetap berlaku sampai disetujui.': 'This change needs your mentor Staff\'s approval. The old value stays until approved.',
  'Pengajuan perubahan menunggu persetujuan Staff pengampu Anda (atau Administrator). Perubahan baru dapat dilakukan setelah ada keputusan.': 'A change request is waiting for your mentor Staff (or Administrator). New changes can be made after a decision.'});
function apBukaProject(id) { PJ.id = id; PJ.det = null; PJ.ren = null; buka('project'); }
/* Index 666 (CH-166 tahap 3): Approval untuk Administrator. Tab: Semua | Registrasi | Akun | Pendamping | Operasi. Keputusan memakai fungsi halaman lama (Persetujuan registrasi, Pengajuan, Siklus akun, Pendamping Student); setelah keputusan, halaman lama kembali ke menu Approval (lihat apLangsung). */
var AP_LANGSUNG = false;
function apBalik() { if (AP_LANGSUNG) { AP_LANGSUNG = false; return false; } if (HAL === 'approval' && admApp()) { tampilApproval(); return true; } return false; }
function tampilApprovalAdm() {
  el('isi').innerHTML = kepala(wsJudul('approval')) + apTabBar() +
    '<div class="ap-w"><div id="apRingkas"></div>' +
    '<div id="apPReg" hidden><div id="apReg">' + (AP.h.reg || '') + '</div></div>' +
    '<div id="apPAkun" hidden><div id="apAkun">' + (AP.h.akun || '') + '</div></div>' +
    '<div id="apPOps" hidden><div id="apOps">' + (AP.h.ops || '') + '</div></div>' +
    '<div id="apPRwy" hidden><div id="apRwy">' + (AP.h.rwy || '') + '</div></div></div>';
  apTampilPanel(); apSegarAngka();
  apAdmReg(); apAdmAkun(); apAdmOps(); apMuatRwy(); apPantau();
}
function apAdmPil(n) { return n ? ' <span class="pill p-wait" style="position:static">' + n + '</span>' : ''; }
function admLokal(jenis, id, setuju) {   // Index 735: keputusan Administrator langsung tampil dari data kiriman (item hilang dari daftar tanpa kerangka); server tetap penentu, pembacaan senyap mencocokkan
  try {
    var tdk = function (x) { return x.id !== id; };
    if (jenis === 'reg') { PSET.daftar = (PSET.daftar || []).filter(tdk); apAdmRegGambar(); }
    else if (jenis === 'pgj') { PGJ.daftar = (PGJ.daftar || []).filter(tdk); apAdmAkunGambar(); }
    else if (jenis === 'akt' && SK.d) {
      if (setuju) { SK.d.nonaktif = (SK.d.nonaktif || []).filter(function (x) { return x.person_id !== id; }); }
      else { (SK.d.nonaktif || []).forEach(function (x) { if (x.person_id === id) { x.pengajuan = null; } }); }
      apAdmAkunGambar();
    }
  } catch (e) { }
}
async function apAdmReg() {
  var r = await ambil('reg_daftar'); if (!el('apReg')) { return; }
  if (r.kode_hasil !== 'OK') { return; }
  PSET.daftar = r.data.daftar || [];
  apAdmRegGambar();
}
function apAdmRegGambar() {
  var h = '<div class="kartu"><h3 style="margin:0 0 4px">' + esc(tt('Pendaftar baru')) + apAdmPil(PSET.daftar.length) + '</h3>' +
    (PSET.daftar.length ? '<p class="m">' + esc(tt('Ketuk pendaftar untuk memeriksa dan memutuskan (Approve atau Reject).')) + '</p>' + PSET.daftar.map(function (x) {
      return '<div class="baris perlu" role="button" tabindex="0" onclick="bukaReg(\'' + esc(x.id) + '\')"><div class="grow"><b>' + esc(x.nama) + '</b><div class="m">' + esc(jenisLabel(x.jenis, x.institusi_tipe)) + '</div><div class="m">' + esc(x.hari_menunggu > 0 ? 'Menunggu ' + x.hari_menunggu + ' hari' : 'Masuk hari ini') + '</div></div>' +
        (x.ulang ? '<span class="pill p-wait">Daftar ulang</span>' : '') + '<span aria-hidden="true">›</span></div>';
    }).join('') : '<p class="m">' + esc(tt('Tidak ada pendaftar yang menunggu.')) + '</p>') + '</div>';
  var w = el('apReg'); if (w) { w.innerHTML = h; } AP.h.reg = h; PEND.registrasi = PSET.daftar.length; apSegarAngka();
}
async function apAdmAkun() {
  var r1 = ambil('pengajuan_daftar'), r2 = await ambil('siklus_daftar'), r = await r1; if (!el('apAkun')) { return; }
  if (r.kode_hasil === 'OK') { PGJ.daftar = r.data.daftar || []; }
  if (r2.kode_hasil === 'OK') { SK.d = r2.data; }
  apAdmAkunGambar();
}
function apAdmAkunGambar() {
  var h = '';
  if (PGJ.daftar) {
    h += '<div class="kartu"><h3 style="margin:0 0 4px">' + esc(tt('Pengajuan perubahan data')) + apAdmPil(PGJ.daftar.length) + '</h3>' + (PGJ.daftar.length ? PGJ.daftar.map(function (x) {
      PGJ.ketukan[x.id] = PGJ.ketukan[x.id] || uuid();
      return '<div class="baris perlu" style="cursor:default;align-items:flex-start;padding:12px 16px"><div class="grow"><b>' + esc(x.nama) + '</b><div class="m">' + esc(x.label) + '</div><div class="m">Lama</div><div>' + esc(ringkasNilai(x.lama) || '—') + '</div><div class="m">Baru</div><div>' + esc(ringkasNilai(x.baru)) + '</div>' +
        '<div class="galat" id="pgG_' + esc(x.id) + '" role="alert"></div><div style="margin-top:8px"><button onclick="pgSetuju(\'' + esc(x.id) + '\')">Setujui</button> <button class="s" onclick="pgBukaTolak(\'' + esc(x.id) + '\')">Tolak</button></div></div></div>';
    }).join('') : '<p class="m">' + esc(tt('Tidak ada pengajuan yang menunggu.')) + '</p>') + '</div>';
    PEND.perubahan = PGJ.daftar.length;
  }
  if (SK.d) {
    var aj = [];
    (SK.d.nonaktif || []).forEach(function (x, i) { if (x.pengajuan) { aj.push([x, i]); } });
    h += '<div class="kartu"><h3 style="margin:0 0 4px">' + esc(tt('Aktivasi ulang akun')) + apAdmPil(aj.length) + '</h3>' + (aj.length ? aj.map(function (z) {
      var x = z[0], i = z[1];
      return '<div class="baris perlu" style="cursor:default;align-items:flex-start;padding:12px 16px"><div class="grow"><b>' + esc(x.nama) + '</b><div class="m">' + esc(x.email) + '</div>' + (x.sejak ? '<div class="m">Sejak ' + tglPendek(x.sejak) + '</div>' : '') +
        '<div class="m">' + esc(x.pengajuan.alasan || '') + '</div>' + (x.pengajuan.periode_mulai ? '<div class="m">' + esc('Periode: ' + x.pengajuan.periode_mulai + ' s.d. ' + x.pengajuan.periode_selesai) + '</div>' : '') +
        '<div style="margin-top:8px"><button onclick="skBukaAktif(' + i + ')">Aktifkan ulang</button> <button class="s" onclick="skBukaTolak(' + i + ')">Tolak pengajuan</button></div></div></div>';
    }).join('') : '<p class="m">' + esc(tt('Tidak ada pengajuan aktivasi ulang yang menunggu.')) + '</p>') + '</div>';
    PEND.aktivasi = aj.length;
  }
  if (!h) { return; }
  var w = el('apAkun'); if (w) { w.innerHTML = h; } AP.h.akun = h; apSegarAngka();
}
/* CH-270: usulan menjadi Staff pendamping Student diputuskan oleh Staff yang diusulkan */
async function apMuatPnd() {
  var r = await ambil('pendamping_daftar', {}); if (!el('apPnd')) { return; }
  if (r.kode_hasil !== 'OK') { return; }
  AP.pndSaya = r.data.usulan_saya || [];
  apPndGambar();
}
function apPndGambar() {
  var u = AP.pndSaya || [];
  var h = '<div class="kartu"><h3 style="margin:0 0 4px">' + esc(tt('Usulan pendamping Student untuk Anda')) + apAdmPil(u.length) + '</h3>' + (u.length ? u.map(function (x) {
    return '<div class="baris perlu" style="cursor:default;align-items:flex-start;padding:12px 16px"><div class="grow"><b>' + esc(x.wm_nama) + '</b><div class="m">' + esc(tt('Anda diusulkan menjadi Staff pendamping oleh') + ' ' + (x.pengusul_nama || x.pj_nama) + (x.alasan ? ' · ' + tt('Alasan') + ': ' + x.alasan : '')) + '</div>' +
      '<div class="galat" id="pndAG_' + esc(x.id) + '" role="alert"></div><div style="margin-top:8px"><button onclick="pndPutus(\'' + esc(x.id) + '\',\'SETUJU\')">' + esc(tt('Setujui')) + '</button> <button class="s" onclick="pndTolakBuka(\'' + esc(x.id) + '\')">' + esc(tt('Tolak')) + '…</button></div></div></div>';
  }).join('') : '<p class="m">' + esc(tt('Tidak ada usulan yang menunggu.')) + '</p>') + '</div>';
  var w = el('apPnd'); if (w) { w.innerHTML = h; } AP.h.pnd = h; apSegarAngka();
}
async function apAdmOps() {
  var r = await ambil('operasi_ditahan', {}, {cache: true}); if (!el('apOps')) { return; }
  var dt = r.kode_hasil === 'OK' ? r.data : {jumlah: 0, daftar: []};
  var h = '<div class="kartu"><h3 style="margin:0 0 4px">' + esc(tt('Operasi terjadwal ditahan')) + apAdmPil(dt.jumlah) + '</h3>' + (dt.jumlah > 0 ? '<p class="m">' + esc(tt('Jadwal ini tidak jadi dijalankan karena pemeriksaan ulang pada hari berlakunya gagal. Ketuk untuk melihat dan memperbaiki penyebabnya.')) + '</p>' + dt.daftar.map(function (x) {
    return '<div class="baris perlu" role="button" tabindex="0" onclick="apBukaDitahan(\'' + esc(x.layar) + '\')"><div class="grow"><b>' + esc(x.label) + '</b><div class="m">' + esc((x.ringkasan ? x.ringkasan + ' · ' : '') + 'berlaku ' + tglPendek(x.tanggal)) + '</div></div><span aria-hidden="true">›</span></div>';
  }).join('') + (dt.terpotong ? '<p class="m">' + esc(tt('Hanya sebagian yang ditampilkan.')) + '</p>' : '') : '<p class="m">' + esc(tt('Tidak ada operasi yang ditahan.')) + '</p>') + '</div>';
  el('apOps').innerHTML = h; AP.h.ops = h; PEND.ditahan = dt.jumlah || 0; apSegarAngka();
}
function apBukaDitahan(layar) { AP_LANGSUNG = true; bukaDitahan(layar); }
async function apMuatLok() {
  var w = el('apLok'); if (!w) { return; }
  var r = await ambil('lok_daftar', {});
  if (!el('apLok')) { return; }
  if (r.kode_hasil !== 'OK') { return; }
  LOK.d = r.data.lokasi || []; apLokGambar();
}
function apLokGambar() {
  var w = el('apLok'); if (!w || !LOK.d) { return; }
  var p = [];
  LOK.d.forEach(function (x, i) { if (x.status === 'PENDING') { p.push([x, i]); } });
  w.innerHTML = '<div class="kartu"><h3 style="margin:0 0 4px">Usulan lokasi ' + (p.length ? '<span class="pill p-wait" style="position:static">' + p.length + '</span>' : '') + '</h3>' +
    (p.length ? '<p class="m">Lokasi baru yang diketik anggota pada kolom Lokasi di RKH. <b>Terima</b> apa adanya, atau <b>Revisi</b> (ketik nama baru atau pilih lokasi resmi).</p>' + p.map(function (z) {
      var x = z[0], i = z[1];
      return '<div class="baris" style="cursor:default;align-items:flex-start;flex-wrap:wrap"><div class="grow"><b>' + esc(x.nama) + '</b>' + (x.pengusul ? '<div class="m">Diusulkan ' + esc(x.pengusul) + '</div>' : '') + '</div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap"><button onclick="lokAksi(' + i + ',\'SETUJU\')">Terima</button><button class="s" onclick="lokUbahDlg(' + i + ',true)">Revisi</button></div></div>';
    }).join('') : '<p class="m">Tidak ada usulan lokasi yang menunggu.</p>') + '<div class="galat" id="lokG" role="alert"></div></div>';
  AP.h.lok = w.innerHTML; apSegarAngka();
}

async function katMuat(awal) {
  var w = katWadah(), ada = KAT.d && KAT.d.pemilik && (katAdm() ? KAT.d.pemilik.id === KAT.pemilik : true);
  if (ada) { katGambar(); } else if (w) { w.innerHTML = skKartu(skB('44%', 20) + skB('62%', 12) + skB('100%', 44, ';border-radius:14px;margin:8px 0') + '<div class="sk-hd" style="gap:8px;margin-bottom:12px">' + skB('120px', 32, ';border-radius:16px') + skB('120px', 32, ';border-radius:16px') + skB('110px', 32, ';border-radius:16px') + '</div>' + skB('36%', 18) + skB('100%', 52, ';border-radius:14px;margin:6px 0') + skB('100%', 52, ';border-radius:14px;margin:6px 0') + skB('30%', 18, ';margin-top:12px') + skB('100%', 52, ';border-radius:14px;margin:6px 0')); }
  var r = await ambil('ta_katalog', katData({}));
  if (!katWadah()) { return; }
  if (r.kode_hasil !== 'OK') { katWadah().innerHTML = '<div class="kartu"><p class="m">' + esc((r.data && r.data.alasan) || r.kode_hasil) + '</p></div>'; return; }
  var baru = JSON.stringify(r.data), lama = KAT.d ? JSON.stringify(KAT.d) : '';
  KAT.d = r.data;
  if (baru !== lama || !ada) { katGambar(); }
  // Index 789 (pemilik 3 Des 2026): Profil tidak lagi memuat usulan; usulan hanya diambil di menu Approval (apMuatKat)
}
function katSub(m) { return KAT.d.sub.filter(function (s) { return s.main_id === m.id; }); }
function katCocok(t) { return !KAT.cari || String(t).toLowerCase().indexOf(KAT.cari.toLowerCase()) >= 0; }
function katGambar() {
  var d = KAT.d, w = katWadah(); if (!w || !d) { return; }
  var h = '', k = d.kelola;
  // Index 788 (pemilik 3 Des 2026): usulan Technical Activity tidak lagi tampil di Profil; hanya di menu Approval (tab Katalog & Lokasi)
  var sub = k ? 'Anda dapat mengelola katalog ini.' : 'Hanya dibaca. Katalog dikelola oleh Staff pemiliknya.';
  if (katAdm()) { sub = 'Katalog milik ' + d.pemilik.nama + '. ' + sub; }
  h += '<div class="kartu kat-k"><h3 class="lk1">Katalog Technical Activity</h3><p class="m" style="margin:0 0 8px">' + esc(sub) + '</p>' +
    (!d.staff_aktif ? '<div class="pita">Staff ini tidak aktif; katalog hanya dapat dilihat.</div>' : '');
  if (d.kosong) {
    h += '<div class="ban"><p style="font-weight:700">Katalog masih kosong</p><p class="cap">Tanpa katalog, Rencana Kerja Harian belum dapat disusun.' + (k ? ' Tambahkan Main, Category, lalu Sub Activity.' : '') + '</p></div>';
  }
  h += '<div class="kat-tb"><div class="kat-cr"><label for="katCari" class="kat-lb">Cari nama activity, main, sub, atau category</label><input id="katCari" placeholder="Cari nama" value="' + esc(KAT.cari) + '" oninput="KAT.cari=this.value;katDaftar()"></div>' +
    '<label class="kat-nn"><input type="checkbox" style="width:auto" ' + (KAT.lihatNonaktif ? 'checked ' : '') + 'onchange="KAT.lihatNonaktif=this.checked;katDaftar()"> Tampilkan yang nonaktif</label></div>';
  if (k) {
    h += '<div class="kat-ad"><button type="button" class="s" onclick="katForm(\'MAIN\')">+ Main Activity</button><button type="button" class="s" onclick="katForm(\'SUB\')">+ Sub Activity</button><button type="button" class="s" onclick="katForm(\'CATEGORY\')">+ Category</button>' +
      (katAdm() ? '<button type="button" class="s" onclick="katSalinBuka()">Salin dari Staff lain</button>' : '') + '</div>';
  }
  h += '<div id="katDaftar"></div></div>' + (khStaff() ? '' : '<div id="katRiw"></div>');   // Index 791: Staff melihat riwayat di bawah halaman Konfigurasi (katRiwBawah)
  w.innerHTML = h; katDaftar();
}
function katDaftar() {
  var d = KAT.d, k = d.kelola, h = '', box = el('katDaftar'); if (!box) { return; }
  var tampil = function (x) { return KAT.lihatNonaktif || x.status === 'ACTIVE'; };
  var mains = d.main.filter(tampil).filter(function (m) { return katCocok(m.nama) || katSub(m).some(function (s) { return tampil(s) && katCocok(s.nama); }); });
  var cats = d.category.filter(tampil).filter(function (c) { return katCocok(c.nama); });
  var ikE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
  var eb = function (id, nama) { return k ? '<button class="s kt-b" title="Kelola" aria-label="Kelola ' + esc(nama) + '" onclick="katAksi(\'' + esc(id) + '\')">' + ikE + '</button>' : ''; };
  var non = function (x) { return x.status !== 'ACTIVE' ? ' <span class="m">· nonaktif</span>' : ''; };
  var ub = function (id, i, n) { return k ? '<span class="kt-ur"><button type="button" class="s kt-u" title="Naikkan urutan" aria-label="Naikkan urutan" ' + (i <= 0 ? 'disabled ' : '') + 'onclick="katUrut(\'' + esc(id) + '\',\'NAIK\')">▲</button><button type="button" class="s kt-u" title="Turunkan urutan" aria-label="Turunkan urutan" ' + (i >= n - 1 ? 'disabled ' : '') + 'onclick="katUrut(\'' + esc(id) + '\',\'TURUN\')">▼</button></span>' : ''; };
  h += '<div class="rk-sek"><h4>Main &amp; Sub Activity</h4>';
  if (!mains.length) { h += '<p class="m">Belum ada isi yang cocok.</p>'; }
  mains.forEach(function (m, mi) {
    var subs = katSub(m).filter(tampil).filter(function (s) { return katCocok(m.nama) || katCocok(s.nama); });
    h += '<div class="kg-m"><div class="kg-mh"><span class="kg-no">' + (mi + 1) + '</span><b class="kg-mn">' + esc(m.nama) + non(m) + '</b><span class="kg-ac">' + ub(m.id, mi, mains.length) + eb(m.id, m.nama) + '</span></div>';
    if (!subs.length) { h += '<div class="kg-s kg-k"><span class="m">Belum ada Sub Activity</span></div>'; }
    subs.forEach(function (s, i) {
      var c = katNama(d.category, s.category_id);
      h += '<div class="kg-s"><span class="kg-no s">' + (i + 1) + '</span><span class="kg-nm">' + esc(s.nama) + non(s) + '</span><span class="kg-cat">' + esc(c ? c.nama : '—') + '</span><span class="kg-ac">' + ub(s.id, i, subs.length) + eb(s.id, s.nama) + '</span></div>';
    });
    h += '</div>';
  });
  h += '</div>';
  if (cats.length) {
    h += '<div class="rk-sek"><h4>Category</h4><div class="kg-m">' + cats.map(function (c) {
      var n = d.sub.filter(function (s) { return s.category_id === c.id && s.status === 'ACTIVE'; }).length;
      return '<div class="kg-s kg-cr"><span class="kg-nm">' + esc(c.nama) + non(c) + '</span><span class="m">' + n + ' Sub aktif</span><span class="kg-ac">' + eb(c.id, c.nama) + '</span></div>';
    }).join('') + '</div></div>';
  }
  box.innerHTML = h;
  var rw = el('katRiw') || el('katRiwBawah');   // Index 791: riwayat katalog memakai garis waktu seperti Riwayat Project dan Task
  if (rw) {
    var evR = (k && d.riwayat.length) ? d.riwayat.map(function (r) {
      var wk = String(r.waktu || '');
      return {t: String(r.tanggal || '').slice(0, 10), w: wk.length >= 16 ? wk.slice(11, 16) : '', k: 'kat', judul: String(r.jenis || ''), isi: (r.lama ? r.lama + ' → ' : '') + String(r.baru || ''), oleh: '', alasan: r.alasan || ''};
    }) : [];
    rw.innerHTML = evR.length ? '<div class="kartu pj-wide"><div class="pn-st"><h2>' + esc(tt('Riwayat Katalog')) + '</h2></div>' + pjRiwayatHtml(evR) + '</div>' : '';
  }
}
function katUrutLokal(id, arah) {   // geser Main/Sub di salinan lokal (sama dengan aturan server: item nonaktif dilewati)
  var d = KAT.d, it = katNama(d.main, id), lst = d.main, main = true;
  if (!it) { it = katNama(d.sub, id); lst = d.sub; main = false; }
  if (!it) { return false; }
  var idx = []; lst.forEach(function (x, i) { if (main || x.main_id === it.main_id) { idx.push(i); } });
  var pos = idx.indexOf(lst.indexOf(it)), langkah = arah === 'NAIK' ? -1 : 1, j = pos + langkah;
  if (it.status === 'ACTIVE') { while (j >= 0 && j < idx.length && lst[idx[j]].status !== 'ACTIVE') { j += langkah; } }
  if (j < 0 || j >= idx.length) { return false; }
  var sib = idx.map(function (i) { return lst[i]; }); sib.splice(pos, 1); sib.splice(j, 0, it);
  idx.forEach(function (i, n) { lst[i] = sib[n]; });
  return true;
}
async function katUrut(id, arah) {   // CH-104: geser urutan Main / Sub (menentukan urutan tampil di RKH); tampilan langsung bergeser, tombol lain terkunci selama proses
  if (KAT.urutSibuk || !KAT.d) { return; }
  var d = KAT.d, cad = {m: d.main.slice(), s: d.sub.slice()};
  if (!katUrutLokal(id, arah)) { return; }
  KAT.urutSibuk = true; var w = katWadah(); if (w) { w.classList.add('kat-sibuk'); } katDaftar();
  var r = await tulisAman('ta_urut', katData({kode_ketukan: uuid(), id: id, arah: arah})), p = pesanHasil(r), ok = p.ok;
  if (!ok) {
    d.main = cad.m; d.sub = cad.s; katDaftar();
    dlg('<h3>Urutan tidak berubah</h3><p>' + esc(r.kode_hasil === 'DITOLAK' || r.kode_hasil === 'TIDAK_BERHAK' ? ((r.data && r.data.alasan) || p.teks) : p.teks) + '</p><button onclick="tutupDlg()">Tutup</button>');
  } else { try { RK.tT = {}; RK.cache = {}; } catch (e) {} await katMuat(false); }
  KAT.urutSibuk = false; w = katWadah(); if (w) { w.classList.remove('kat-sibuk'); }
}
function katG(t) { var g = el('katG'); if (g) { g.textContent = t || ''; } }
function katKirim(aksi, data, sukses) {
  var b = el('katKirim'); if (b) { b.disabled = true; } katG('');
  return tulisAman(aksi, katData(Object.assign({kode_ketukan: KAT.ket || katKetBaru()}, data))).then(function (r) {
    var p = pesanHasil(r);
    if (!p.ok) { if (b) { b.disabled = false; } katG(r.kode_hasil === 'DITOLAK' || r.kode_hasil === 'TIDAK_BERHAK' ? ((r.data && r.data.alasan) || p.teks) : p.teks); return r; }
    tutupDlg(); KAT.ket = null;
    if (aksi === 'ta_usulan_putus' && KAT.usul && data && data.id) { KAT.usul = KAT.usul.filter(function (u) { return u.id !== data.id; }); if (el('apKat')) { apKatGambar(); } katGambar(); } else { KAT.usul = null; }   // Index 734: usulan yang diputuskan langsung hilang dari daftar; sisanya dicocokkan senyap
    if (el('apKat')) { apMuatKat(); }
    if (sukses) { sukses(r); }
    return katMuat(false).then(function () { return r; });
  });
}
function katForm(jenis) {   // tambah Category / Main / Sub
  var d = KAT.d, ac = function (x) { return x.status === 'ACTIVE'; }; katKetBaru();
  var j = {CATEGORY: 'Category', MAIN: 'Main', SUB: 'Sub'}[jenis];
  dlg('<h3>Tambah ' + j + '</h3><label for="katNama">Nama ' + j + ' <span>*</span></label><input id="katNama" maxlength="100">' +
    (jenis === 'SUB' ? '<label for="katMain">Main</label><select id="katMain" onchange="katToggle()">' + katOpt(d.main.filter(ac), '', 'Pilih Main…') + '<option value="__baru">+ Main baru…</option></select><input id="katMainBaru" maxlength="100" placeholder="Nama Main baru" hidden>' +
      '<label for="katCat">Category</label><select id="katCat" onchange="katToggle()">' + katOpt(d.category.filter(ac), '', 'Pilih Category…') + '<option value="__baru">+ Category baru…</option></select><input id="katCatBaru" maxlength="100" placeholder="Nama Category baru" hidden>' : '') +
    '<div class="galat" id="katG" role="alert"></div><button id="katKirim" onclick="katKirimTambah(\'' + jenis + '\')">Simpan</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
function katToggle() {
  ['Main', 'Cat'].forEach(function (x) { var s = el('kat' + x), i = el('kat' + x + 'Baru'); if (s && i) { i.hidden = s.value !== '__baru'; } });
}
function katPilihan(selId, baruId, idKey, namaKey, o) {
  var v = el(selId).value;
  if (v === '__baru') { o[namaKey] = el(baruId).value.trim(); } else if (v) { o[idKey] = v; }
}
function katKirimTambah(jenis) {
  var o = {jenis: jenis, nama: el('katNama').value.trim()};
  if (jenis === 'SUB') { katPilihan('katMain', 'katMainBaru', 'main_id', 'main_nama', o); katPilihan('katCat', 'katCatBaru', 'category_id', 'category_nama', o); }
  katKirim('ta_tambah', o);
}
function katAksi(id) {
  var d = KAT.d, it = katNama(d.category, id) || katNama(d.main, id) || katNama(d.sub, id); if (!it) { return; }
  var jenis = katNama(d.category, id) ? 'Category' : (katNama(d.main, id) ? 'Main' : 'Sub'), aktif = it.status === 'ACTIVE', sub = jenis === 'Sub';
  katKetBaru();
  dlg('<h3>' + esc(jenis + ': ' + it.nama) + '</h3>' +
    '<button class="s" onclick="katNamaForm(\'' + esc(id) + '\')">Ubah nama</button> ' +
    (sub && aktif ? '<button class="s" onclick="katCatForm(\'' + esc(id) + '\')">Ubah Category</button> <button class="s" onclick="katPindahForm(\'' + esc(id) + '\')">Pindah ke Main lain</button> ' : '') +
    '<button class="s" onclick="katStatus(\'' + esc(id) + '\',\'' + (aktif ? 'INACTIVE' : 'ACTIVE') + '\')">' + (aktif ? 'Nonaktifkan' : 'Aktifkan lagi') + '</button>' +
    '<p class="m">Item tidak dapat dihapus, hanya dinonaktifkan, agar riwayat kerja tetap utuh.</p><div class="galat" id="katG" role="alert"></div><button class="s" onclick="tutupDlg()">Tutup</button>');
}
function katNamaForm(id) {
  var d = KAT.d, it = katNama(d.category, id) || katNama(d.main, id) || katNama(d.sub, id);
  dlgLanjut('<h3>Ubah nama</h3><label for="katNama">Nama baru <span>*</span></label><input id="katNama" maxlength="100" value="' + esc(it.nama) + '"><label for="katAl">Alasan (opsional)</label><input id="katAl" maxlength="200">' +
    '<div class="galat" id="katG" role="alert"></div><button id="katKirim" onclick="katKirim(\'ta_ubah_nama\',{id:\'' + esc(id) + '\',versi:' + Number(it.versi) + ',nama:el(\'katNama\').value.trim(),alasan:el(\'katAl\').value.trim()})">Simpan</button> <button class="s" onclick="dlgKembali()">Batal</button>');
}
function katCatForm(id) {
  var d = KAT.d, it = katNama(d.sub, id), ac = function (x) { return x.status === 'ACTIVE'; };
  dlgLanjut('<h3>Ubah Category</h3><p class="m">' + esc('Sub: ' + it.nama) + '</p><label for="katCat">Category baru</label><select id="katCat" onchange="katToggle()">' + katOpt(d.category.filter(ac), it.category_id) + '<option value="__baru">+ Category baru…</option></select><input id="katCatBaru" maxlength="100" placeholder="Nama Category baru" hidden>' +
    '<label for="katAl">Alasan <span>*</span></label><input id="katAl" maxlength="200"><div class="galat" id="katG" role="alert"></div><button id="katKirim" onclick="katKirimCat(\'' + esc(id) + '\')">Simpan</button> <button class="s" onclick="dlgKembali()">Batal</button>');
}
function katKirimCat(id) { var o = {id: id, alasan: el('katAl').value.trim()}; katPilihan('katCat', 'katCatBaru', 'category_id', 'category_nama', o); katKirim('ta_ubah_category', o); }
function katPindahForm(id) {
  var d = KAT.d, it = katNama(d.sub, id), ac = function (x) { return x.status === 'ACTIVE'; };
  dlgLanjut('<h3>Pindah Sub ke Main lain</h3><p class="m">' + esc('Sub: ' + it.nama) + '. Berlaku mulai hari ini; riwayat lama tetap memakai Main lama.</p>' +
    '<label for="katMain">Main tujuan</label><select id="katMain">' + katOpt(d.main.filter(ac).filter(function (m) { return m.id !== it.main_id; }), '', 'Pilih Main…') + '</select>' +
    '<label for="katCat">Category pasangan baru</label><select id="katCat" onchange="katToggle()">' + katOpt(d.category.filter(ac), it.category_id) + '<option value="__baru">+ Category baru…</option></select><input id="katCatBaru" maxlength="100" placeholder="Nama Category baru" hidden>' +
    '<label for="katAl">Alasan <span>*</span></label><input id="katAl" maxlength="200"><div class="galat" id="katG" role="alert"></div><button id="katKirim" onclick="katKirimPindah(\'' + esc(id) + '\')">Pindahkan</button> <button class="s" onclick="dlgKembali()">Batal</button>');
}
function katKirimPindah(id) { var o = {id: id, main_tujuan_id: el('katMain').value, alasan: el('katAl').value.trim()}; katPilihan('katCat', 'katCatBaru', 'category_id', 'category_nama', o); katKirim('ta_pindah_sub', o); }
function katStatus(id, st) { dlgLanjut('<h3>' + (st === 'INACTIVE' ? 'Nonaktifkan' : 'Aktifkan lagi') + '?</h3><div class="galat" id="katG" role="alert"></div><button id="katKirim" onclick="katKirim(\'ta_status\',{id:\'' + esc(id) + '\',status:\'' + st + '\'})">Ya, lanjut</button> <button class="s" onclick="dlgKembali()">Batal</button>'); }
function katContoh() {
  katKetBaru();
  dlg('<h3>Muat contoh katalog</h3><p class="m">Menambahkan contoh Category, Main, dan Sub (mis. Insectarium: Rearing, Breeding). Yang sudah ada tidak digandakan; Anda bebas mengubah atau menonaktifkannya.</p><div class="galat" id="katG" role="alert"></div><button id="katKirim" onclick="katKirim(\'ta_muat_contoh\',{})">Muat</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
/* Web 1184 (M24-BR-16..19): tinjauan Laporan Magang oleh Staff pengampu, di tab Laporan. Data: lapmag_daftar; tulis: lapmag_putuskan, lapmag_perpanjangan_putuskan; berkas: lapmag_unduh + student_id. */
var LMS = {daftar: [], ketukan: ''};
async function apMuatLm() {
  var w = el('apLm'); if (!w) { return; }
  var ce = CA[caKunci('lapmag_daftar', {})];
  if (!w.innerHTML && !(ce && !ce.wajib)) { w.innerHTML = skKartu(skKartuKepala('46%') + skB('72%', 12, ';margin:0 0 8px') + skBaris2(2, '120px')); }   // kerangka hanya bila belum ada cache
  var r = await ambil('lapmag_daftar', {}); if (!el('apLm')) { return; }
  if (r.kode_hasil !== 'OK') { if (w.querySelector('.sk')) { w.innerHTML = AP.h.lm || ''; } return; }
  LMS.daftar = r.data.daftar || []; apLmGambar();
}
function apLmPerlu(x) { if (x.final_lain && x.final_lain.project_completed) { return 0; } return (x.status === 'DIAJUKAN' ? 1 : 0) + (x.perpanjangan || []).length; }
function apLmGambar() {
  var w = el('apLm'); if (!w) { return; }
  var l = LMS.daftar, perlu = l.filter(apLmPerlu), n = perlu.reduce(function (s, x) { return s + apLmPerlu(x); }, 0);
  var lain = l.filter(function (x) { var f = x.final_lain || {}; return !apLmPerlu(x) && (x.status === 'DISETUJUI' || (!f.project_completed && (x.status !== 'BELUM_DIAJUKAN' || !f.dibebaskan))); });
  AP.nLm = n;
  var h = '';
  if (l.length) {
    h = '<div class="kartu"><h3 style="margin:0 0 4px">' + esc(tt('Laporan Magang')) + (n ? ' <span class="pill p-wait" style="position:static">' + n + '</span>' : '') + '</h3>' +
      (perlu.length ? perlu.map(apLmItem).join('') : '<p class="m">' + esc(tt('Tidak ada Laporan Magang yang menunggu keputusan Anda.')) + '</p>') +
      (lain.length ? '<h4 class="rb-h" style="margin:14px 0 4px">' + esc(tt('Status anggota lain')) + '</h4>' + lain.map(function (x) {
        var p = lmPil(x);
        return '<div class="baris" style="cursor:default;gap:10px"><div class="grow"><b>' + esc(x.nama) + '</b><div class="m">' + esc(x.batas ? tt('Batas') + ' ' + tglPendek(x.batas) : lmPeriode(x)) + '</div>' + (x.status === 'DISETUJUI' && x.batal ? '<button type="button" class="s lm-mini" style="margin-top:6px" onclick="apLmBatalBuka(' + pjQ(x.student_id) + ')">' + esc(tt('Batalkan persetujuan')) + '</button>' : '') + '</div><span class="pill ' + p[0] + '" style="position:static;flex:none">' + esc(tt(x.status === 'BELUM_DIAJUKAN' && !x.hari_lewat ? 'Belum diajukan' : p[1])) + '</span></div>';
      }).join('') : '') + '</div>';
  }
  AP.h.lm = h;
  if (w.getAttribute('data-h') !== h || (!h && w.innerHTML)) { w.setAttribute('data-h', h); w.innerHTML = h; }   // tidak berubah: jangan gambar ulang
  apSegarAngka();
}
function apLmItem(x) {
  var sid = pjQ(x.student_id), h = '<div class="ap-lm"><div class="lm-kh"><div style="min-width:0"><b>' + esc(x.nama) + '</b><div class="m">' + esc((x.institusi ? x.institusi + ' · ' : '') + lmPeriode(x)) + '</div></div>' +
    '<span class="pill p-wait" style="position:static;flex:none">' + esc(tt(x.status === 'DIAJUKAN' ? 'Menunggu tinjauan' : 'Minta perpanjangan')) + '</span></div>';
  if (x.status === 'DIAJUKAN') {
    if (x.tingkat_saat_diajukan && x.tingkat_saat_diajukan !== 'NORMAL') { h += '<div class="m lm-tl">' + esc(tt(x.tingkat_saat_diajukan === 'TERLAMBAT_BERAT' ? 'Diajukan terlambat berat' : 'Diajukan terlambat')) + '</div>'; }
    (x.berkas || []).forEach(function (b) {
      var q = '{bid:' + pjQ(b.bid) + ',lampiran_id:' + pjQ(b.bid) + ',student_id:' + sid + '}';
      h += '<div class="lm-fi"><span class="pj-ex">' + esc((pjEkstensi(b.nama) || 'file').toUpperCase()) + '</span><div class="lm-fn"><div class="lm-fnm" title="' + esc(b.nama) + '">' + esc(b.nama) + '</div><div class="cap">' + esc(pjUk(b.ukuran)) + '</div></div>' +
        '<button type="button" class="s lm-mini" onclick="pjLihatBerkas(\'lapmag_unduh\',' + q + ',this)">' + esc(tt('Lihat')) + '</button><button type="button" class="s lm-mini" onclick="pjUnduhBerkas(\'lapmag_unduh\',' + q + ',this)">' + esc(tt('Unduh')) + '</button></div>';
    });
    var bj = ((x.final_lain && x.final_lain.dipimpin) || []).filter(function (p) { return p.status !== 'COMPLETED'; });
    if (bj.length) { h += '<div class="pita" role="note">' + esc(tt('Perhatian: Student ini memimpin Project yang belum selesai. Pastikan berkasnya Laporan Magang, bukan laporan Project.')) + '<div class="cap">' + esc(bj.map(function (p) { return p.nama; }).join(', ')) + '</div></div>'; }
    h += '<div class="ap-lmb"><button type="button" onclick="apLmBuka(' + sid + ',\'SETUJU\')">' + esc(tt('Setujui')) + '</button><button type="button" class="s" onclick="apLmBuka(' + sid + ',\'KEMBALIKAN\')">' + esc(tt('Kembalikan')) + '</button></div>';
  }
  (x.perpanjangan || []).forEach(function (p) {
    h += '<div class="ap-lmp"><div><b>+' + p.hari + ' ' + esc(tt('hari')) + '</b> <span class="m">' + esc(tt(p.jenis === 'REVISI' ? 'untuk revisi' : 'untuk pengajuan')) + (x.batas ? ' · ' + esc(tt('batas sekarang') + ' ' + tglPendek(x.batas)) : '') + '</span></div><div class="m">' + esc(tt('Alasan') + ': ' + p.alasan) + '</div>' +
      '<div class="ap-lmb"><button type="button" onclick="apLmBuka(' + sid + ',\'SETUJU\',' + pjQ(p.id) + ')">' + esc(tt('Setujui perpanjangan')) + '</button><button type="button" class="s" onclick="apLmBuka(' + sid + ',\'TOLAK\',' + pjQ(p.id) + ')">' + esc(tt('Tolak')) + '</button></div></div>';
  });
  return h + '</div>';
}
/* Web 1194 (CH-255): Staff membatalkan persetujuan Laporan Magang; sertifikat yang bergantung padanya ikut ditarik. */
function apLmBatalBuka(sid) {
  var x = LMS.daftar.filter(function (y) { return y.student_id === sid; })[0]; if (!x || !x.batal) { return; }
  LMS.ketukan = uuid();
  var tarik = x.batal.ikut_tarik, no = (x.batal.nomor || []).join(', ');
  dlg('<h3>' + esc(tt('Batalkan persetujuan?')) + '</h3><p class="m">' + esc(x.nama + '. ' + tt('Laporan dikembalikan ke Student untuk diperbaiki.')) + '</p>' +
    (tarik ? '<div class="pita" role="alert"><b>' + esc(tt('Sertifikat ikut ditarik') + ': ' + no) + '</b><div class="cap">' + esc(tt('Kode QR-nya langsung tidak berlaku.')) + '</div></div>' : (no ? '<p class="m">' + esc(tt('Sertifikat tetap berlaku karena syaratnya terpenuhi lewat jalur lain.') + ' (' + no + ')') + '</p>' : '')) +
    '<label for="lmsAl">' + esc(tt('Alasan')) + ' <span>*</span></label><textarea id="lmsAl" rows="3" maxlength="300"></textarea><div class="galat" id="lmsG" role="alert"></div>' +
    '<button id="lmsKirim" class="dg" onclick="apLmBatalKirim(' + pjQ(sid) + ',' + (tarik ? 'true' : 'false') + ')">' + esc(tt(tarik ? 'Batalkan dan tarik sertifikat' : 'Batalkan persetujuan')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Tutup')) + '</button>');
}
async function apLmBatalKirim(sid, tarik) {
  var b = el('lmsKirim'), g = el('lmsG'), al = (el('lmsAl').value || '').trim(); g.textContent = '';
  if (al.length < 5) { g.textContent = tt('Alasan wajib diisi (minimal 5 huruf).'); el('lmsAl').focus(); return; }
  b.disabled = true; b.classList.add('sibuk');
  var r = await tulisAman('lapmag_batal_setuju', {student_id: sid, alasan: al, tarik: tarik, kode_ketukan: LMS.ketukan});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); await apMuatLm(); segarTindakan(true); apMuatRwy(); return; }
  LMS.ketukan = uuid(); b.disabled = false; b.classList.remove('sibuk'); g.textContent = pesanHasil(r).teks;
}
function apLmBuka(sid, kep, pid) {
  var x = LMS.daftar.filter(function (y) { return y.student_id === sid; })[0]; if (!x) { return; }
  LMS.ketukan = uuid();
  var judul = pid ? (kep === 'SETUJU' ? 'Setujui perpanjangan?' : 'Tolak perpanjangan?') : (kep === 'SETUJU' ? 'Setujui Laporan Magang?' : 'Kembalikan Laporan Magang');
  var ket = pid ? '' : (kep === 'SETUJU' ? 'Syarat laporan akhir untuk sertifikat menjadi terpenuhi.' : 'Student memperbaiki lalu mengajukan ulang.');
  var wajib = kep === 'KEMBALIKAN';
  dlg('<h3>' + esc(tt(judul)) + '</h3><p class="m">' + esc(x.nama) + (ket ? '. ' + esc(tt(ket)) : '') + '</p><label for="lmsCat">' + esc(tt(wajib ? 'Catatan perbaikan' : 'Catatan (opsional)')) + (wajib ? ' <span>*</span>' : '') + '</label><textarea id="lmsCat" rows="3" maxlength="1000"></textarea>' +
    '<div class="galat" id="lmsG" role="alert"></div><button id="lmsKirim"' + (kep === 'TOLAK' ? ' class="dg"' : '') + ' onclick="apLmKirim(' + pjQ(sid) + ',' + pjQ(kep) + ',' + pjQ(pid || '') + ')">' + esc(tt(kep === 'SETUJU' ? 'Setujui' : (kep === 'TOLAK' ? 'Tolak' : 'Kembalikan'))) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
}
async function apLmKirim(sid, kep, pid) {
  var b = el('lmsKirim'), g = el('lmsG'), c = (el('lmsCat').value || '').trim(); g.textContent = '';
  if (kep === 'KEMBALIKAN' && c.length < 5) { g.textContent = tt('Catatan perbaikan wajib diisi (minimal 5 huruf).'); el('lmsCat').focus(); return; }
  b.disabled = true; b.classList.add('sibuk');
  var data = {student_id: sid, keputusan: kep, catatan: c, kode_ketukan: LMS.ketukan};
  if (pid) { data.perpanjangan_id = pid; }
  var r = await tulisAman(pid ? 'lapmag_perpanjangan_putuskan' : 'lapmag_putuskan', data);
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); await apMuatLm(); segarTindakan(true); apMuatRwy(); return; }
  LMS.ketukan = uuid(); b.disabled = false; b.classList.remove('sibuk'); g.textContent = pesanHasil(r).teks;
}
Object.assign(KAMUS, {'Perhatian: Student ini memimpin Project yang belum selesai. Pastikan berkasnya Laporan Magang, bukan laporan Project.': 'Note: this student leads an unfinished Project. Make sure the file is an internship report, not a Project report.', 'Batalkan persetujuan': 'Revoke approval', 'Batalkan persetujuan?': 'Revoke approval?', 'Laporan dikembalikan ke Student untuk diperbaiki.': 'The report goes back to the student for revision.', 'Sertifikat ikut ditarik': 'The certificate will also be withdrawn', 'Kode QR-nya langsung tidak berlaku.': 'Its QR code stops being valid immediately.', 'Sertifikat tetap berlaku karena syaratnya terpenuhi lewat jalur lain.': 'The certificate stays valid because the requirement is met another way.', 'Batalkan dan tarik sertifikat': 'Revoke and withdraw certificate', 'Alasan wajib diisi (minimal 5 huruf).': 'A reason is required (at least 5 letters).', 'Tidak ada Laporan Magang yang menunggu keputusan Anda.': 'No internship reports are waiting for your decision.', 'Status anggota lain': 'Other members', 'Belum diajukan': 'Not submitted', 'Batas': 'Due', 'Minta perpanjangan': 'Extension request', 'Diajukan terlambat': 'Submitted late', 'Diajukan terlambat berat': 'Submitted very late', 'Kembalikan': 'Return', 'untuk revisi': 'for revision', 'untuk pengajuan': 'for submission', 'batas sekarang': 'current due date', 'Setujui perpanjangan': 'Approve extension', 'Setujui perpanjangan?': 'Approve extension?', 'Tolak perpanjangan?': 'Reject extension?', 'Setujui Laporan Magang?': 'Approve internship report?', 'Kembalikan Laporan Magang': 'Return internship report', 'Syarat laporan akhir untuk sertifikat menjadi terpenuhi.': 'The final report requirement for the certificate will be met.', 'Student memperbaiki lalu mengajukan ulang.': 'The student revises and submits again.', 'Catatan perbaikan': 'Revision note', 'Catatan (opsional)': 'Note (optional)', 'Catatan perbaikan wajib diisi (minimal 5 huruf).': 'A revision note is required (at least 5 letters).', 'Laporan (Submission dan Laporan Magang menunggu keputusan)': 'Reports (Submissions and internship reports awaiting decision)'});
