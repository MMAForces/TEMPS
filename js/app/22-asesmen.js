/* TEMPS-Web | js/app/22-asesmen.js | dipecah dari Index.html v860 (baris 11110-11392) | Web 861 | 7 Des 2026 */
/* ---------- T3.1b: Asesmen, Peer Assessment (Modul 10 Bagian A): kartu status mingguan + daftar rekan + satu form ---------- */
var PN = {d: null, pilih: '', edit: {}, sim: {}, tmr: {}, jb: {}};
var PN_JANGKAR = {   // behavioral anchor: P1-P6 Peer (bahasa santai), S1-S6 Staff (bahasa formal). Perilaku yang tampak pada tiap nilai 1-5. Hanya panduan, tidak memengaruhi skor.
  P1: ['Jalan sendiri terus, susah diajak kerja bareng, sering bikin tim keteteran.', 'Mau gabung kalau diminta aja, kontribusinya tipis, kadang lepas tangan.', 'Bisa kerja bareng, tapi belum konsisten: kadang bantu, kadang nggak.', 'Enak diajak kerja bareng, bagiannya kelar, mau bantu kalau ada yang butuh.', 'MVP tim: aktif nyambungin orang, nawarin bantuan duluan, bikin suasana kerja enak.'],
  P2: ['Susah dihubungi, info penting sering nggak nyampe, bikin salah paham.', 'Baru ngabarin kalau ditanya, penjelasannya sering muter-muter.', 'Komunikasi lumayan, tapi masih ada kabar yang telat atau kurang jelas.', 'Jelas dan tepat waktu: update soal kerjaan, bilang kalau ada kendala.', 'Komunikasinya on point dan proaktif, semua jadi ngeh tanpa perlu ditanya, koordinasi mulus.'],
  P3: ['Sering nggak kelar, ngeles atau nyalahin keadaan, orang lain yang harus beresin.', 'Baru kelar kalau diingatkan, kalau ada masalah nunggu orang lain.', 'Umumnya kelar, tapi kadang molor atau perlu dikejar.', 'Tugasnya kelar sesuai harapan tanpa dikejar, berani ngaku kalau ada yang meleset.', 'Berasa "ini tanggung jawabku" banget: tuntas sampai akhir, cek ulang hasil, turun tangan beresin masalah.'],
  P4: ['Nunggu disuruh terus, ada kerjaan lain kelihatan pun cuek.', 'Baru gerak setelah diminta berkali-kali.', 'Kadang inisiatif, tapi masih lebih sering nunggu arahan.', 'Biasanya gerak duluan untuk hal yang jelas jadi bagiannya.', 'Gercep banget: lihat celah langsung ambil, kasih ide dan ikut ngerjain, bukan cuma ngomong.'],
  P5: ['Susah nerima perubahan atau masukan, ngulang kesalahan yang sama.', 'Mau berubah tapi lama, perlu didorong buat belajar hal baru.', 'Bisa menyesuaikan diri, tapi masih kagok sama hal baru.', 'Cepat adaptasi, mau nerima masukan dan memperbaiki diri.', 'Haus belajar: cepat nangkep hal baru, minta feedback sendiri, hasil belajarnya kelihatan di kerjaan.'],
  P6: ['Sering nggak sadar situasi kerja, janji sering nggak ditepati, susah diandalkan.', 'Kadang lupa jadwal atau tugas, dititipi sesuatu masih bikin was-was.', 'Cukup bisa diandalkan, tapi sesekali kelewatan hal penting.', 'Paham situasi kerja, bisa dipercaya buat dititipi tugas, jarang bikin kaget.', 'Bisa banget dipercaya: selalu sadar situasi, antisipasi masalah sebelum muncul, bikin tim tenang.'],
  S1: ['Hasil kerja sering salah atau tidak memenuhi standar; memerlukan perbaikan menyeluruh oleh pihak lain.', 'Hasil kerja kerap memuat kesalahan dan baru memenuhi standar setelah dikoreksi berulang kali.', 'Hasil kerja pada umumnya memenuhi standar, namun masih ditemukan kesalahan yang berulang.', 'Hasil kerja akurat dan sesuai standar; kesalahan jarang terjadi dan segera diperbaiki.', 'Hasil kerja konsisten tepat, teliti, dan melampaui standar; menjadi rujukan kualitas bagi rekan.'],
  S2: ['Belum menguasai kemampuan teknis dasar yang dibutuhkan; selalu memerlukan pendampingan langsung.', 'Penguasaan teknis terbatas; sering memerlukan arahan untuk tugas yang seharusnya dapat dikerjakan sendiri.', 'Menguasai kemampuan teknis dasar dan mampu mengerjakan tugas rutin secara mandiri.', 'Menguasai kemampuan teknis dengan baik dan mampu mengerjakan tugas yang bervariasi tanpa banyak arahan.', 'Menguasai kemampuan teknis secara mendalam, mampu menangani tugas kompleks, dan membimbing rekan.'],
  S3: ['Sering mengabaikan SOP dan aturan kerja; ketidakdisiplinan berdampak pada pekerjaan tim.', 'Mematuhi SOP hanya bila diingatkan; kedisiplinan kerja belum konsisten.', 'Umumnya mematuhi SOP dan aturan kerja, dengan pelanggaran kecil yang sesekali terjadi.', 'Mematuhi SOP dan aturan kerja secara konsisten tanpa perlu diingatkan.', 'Menjadi teladan kedisiplinan: mematuhi SOP secara konsisten serta mengingatkan dan membantu rekan menaatinya.'],
  S4: ['Tidak mampu mengatasi masalah sederhana dan menunda keputusan hingga ditentukan pihak lain.', 'Mengatasi masalah hanya dengan arahan terperinci; keputusan sering kurang tepat atau terlambat.', 'Mampu mengatasi masalah yang lazim dan mengambil keputusan pada lingkup tugasnya, dengan sesekali meminta arahan.', 'Menganalisis masalah dengan baik dan mengambil keputusan yang tepat pada waktunya.', 'Menganalisis masalah secara menyeluruh, mengambil keputusan tepat dalam situasi sulit, dan mencegah masalah serupa terulang.'],
  S5: ['Target jarang tercapai dan hasil sering diserahkan jauh melewati deadline.', 'Target tercapai sebagian dan penyerahan hasil sering terlambat.', 'Target umumnya tercapai, dengan keterlambatan yang sesekali terjadi.', 'Target tercapai dan hasil diserahkan tepat waktu secara konsisten.', 'Target secara konsisten terlampaui dengan penyerahan hasil tepat waktu atau lebih awal.'],
  S6: ['Tidak menunjukkan upaya mencari tahu maupun memperbaiki cara kerja; mengulang kesalahan yang sama.', 'Upaya mencari tahu dan memperbaiki cara kerja hanya dilakukan bila diminta.', 'Sesekali mencari tahu hal baru dan memperbaiki cara kerja, namun belum menjadi kebiasaan.', 'Rutin mencari tahu hal baru dan mengusulkan perbaikan yang bermanfaat bagi pekerjaan.', 'Secara proaktif meneliti dan menerapkan perbaikan berkelanjutan yang berdampak nyata pada kinerja tim.']
};
var PN_BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
function pnTgl(iso) {   // 'YYYY-MM-DDTHH:MM:SS' -> 'Sabtu 31/10 15:00'
  if (!iso) { return ''; }
  var d = new Date(iso.substring(0, 10) + 'T00:00:00Z');
  return tt(['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'][d.getUTCDay()]) + ' ' + iso.substring(8, 10) + '/' + iso.substring(5, 7) + ' | ' + iso.substring(11, 16);
}
function pnTutupTeks(iso) {   // Index 528 (pemilik 21 Nov): 'hari ini jam 12:00' / 'besok jam 12:00'; selain itu 'Sabtu 21/11 jam 12:00'
  if (!iso) { return ''; }
  var h = pnNow().substring(0, 10), b = new Date(h + 'T00:00:00Z'); b.setUTCDate(b.getUTCDate() + 1);
  var d = iso.substring(0, 10), jam = iso.substring(11, 16), hari;
  if (d === h) { hari = tt('hari ini'); }
  else if (d === b.toISOString().substring(0, 10)) { hari = tt('besok'); }
  else { hari = pnTgl(iso).replace(/ \d\d:\d\d$/, ''); }
  return hari + ' ' + tt('jam') + ' ' + jam;
}
function pnTglPendek(tgl) { return Number(tgl.substring(8, 10)) + ' ' + BLN_P[BAHASA === 'en' ? 'en' : 'id'][Number(tgl.substring(5, 7)) - 1]; }
function pnNow() { return new Date(Date.now() + 7 * 3600000).toISOString().substring(0, 19); }   // jam perangkat dalam WIB: data dari cache tidak boleh dipakai untuk hitung mundur
function pnSenin() {
  var t = new Date(pnNow().substring(0, 10) + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() - ((t.getUTCDay() + 6) % 7));
  return t.toISOString().substring(0, 10);
}
function pnEfektif(d) {   // siklus dari minggu lain (cache lama) dianggap tidak ada: tiap minggu berdiri sendiri
  var sn = pnSenin();
  if (d.siklus && (d.siklus.sabtu < sn || d.siklus.sabtu > pnTambah(sn, 6))) { return Object.assign({}, d, {siklus: null, saya: null, rekan: [], boleh_ubah: false}); }
  if (d.siklus && d.boleh_ubah && d.siklus.tutup && pnNow() >= String(d.siklus.tutup).substring(0, 19)) { return Object.assign({}, d, {boleh_ubah: false}); }   // Index 531: jam tutup lewat = ditutup walau data cache lama / sistem belum memproses
  return d;
}
function pnMinggu(senin) {   // minggu Senin-Minggu: '26 Okt - 1 Nov'
  var d = new Date(senin + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 6);
  return pnTglPendek(senin) + ' – ' + pnTglPendek(d.toISOString().substring(0, 10));
}
function pnSisa(dari, ke) {   // 'sisa 9 jam' / 'sisa 35 menit' / 'dalam 1 hari'
  var ms = new Date(ke.substring(0, 19) + 'Z') - new Date(dari.substring(0, 19) + 'Z'); if (ms <= 0) { return ''; }
  var m = Math.round(ms / 60000), j = Math.round(ms / 3600000), h = Math.round(ms / 86400000);
  return m < 60 ? m + ' ' + tt('menit') : (j < 36 ? j + ' ' + tt('jam') : h + ' ' + tt('hari'));
}
function pnS() { return khStaff(); }   // Asesmen Mode Staff memakai kerangka form yang sama dengan Peer (data: nilai_staff_lihat)
function tampilNilai() {   // menu Asesmen: Working Member menilai rekan (Peer); Staff menilai anggota (Staff Assessment), meninjau Peer, dan melihat kepatuhan; Administrator/Executive melihat kepatuhan
  var wm = khWm(), st = khStaff();
  if (wm) {
    el('isi').innerHTML = kepala(mnLabel('nilai')) + '<div id="pnWadah" class="pn-w"></div><div id="pnKabar" class="pita" role="status" hidden></div>'; pnMuat(); return;
  }
  if (!st) { SN.tab = 'patuh'; }
  el('isi').innerHTML = kepala(mnLabel('nilai')) + (st ? snTabBar() : '') + (SN.tab === 'nilai' ? '<div id="pnWadah" class="pn-w"></div>' : '<div id="snWadah" class="sn-w"></div>') + '<div id="pnKabar" class="pita" role="status" hidden></div>';
  if (SN.tab === 'nilai') { pnMuat(); } else if (SN.tab === 'peer') { snPeerMuat(); } else { snPatuhMuat(); }
}
function pnRangka() {   // kerangka seukuran tampilan asli: kartu status + kartu Rekan satu tim (judul, chip, tombol, tiga rekan) + kartu form (header Menilai, legenda skala, item bernilai 1-5)
  var item = ''; for (var i = 0; i < 6; i++) { item += '<div class="sk-fo"><div class="sk-r" style="align-items:flex-start;gap:10px"><div class="sk-g">' + skB(i % 2 ? '52%' : '62%', 16) + skB('78%', 12) + '</div><div class="sk-d">' + skB('34px', 34, ';border-radius:17px') + skB('34px', 34, ';border-radius:17px') + skB('34px', 34, ';border-radius:17px') + skB('34px', 34, ';border-radius:17px') + skB('34px', 34, ';border-radius:17px') + '</div></div>' + skB('84px', 12, ';margin-top:6px') + '</div>'; }
  var rekan = ''; for (var j = 0; j < 3; j++) { rekan += skB('100%', 50, ';border-radius:18px;margin-bottom:8px'); }
  return skKartu('<div class="sk-hd" style="margin-bottom:8px">' + skB('36%', 20) + '<span class="sk-sp"></span>' + skB('86px', 26, ';border-radius:13px') + '</div>' + skB('56%', 12) + skB('100%', 8) + skB('26%', 12, ';margin:0')) +
    '<div class="pn-md"><div class="kartu sk" aria-hidden="true"><div class="sk-hd" style="margin-bottom:12px">' + skB('28%', 18, ';flex:1 1 auto;min-width:60px') + '<span class="sk-sp"></span>' + skB('70px', 24, ';border-radius:12px') + skB('34px', 34, ';border-radius:17px') + skB('34px', 34, ';border-radius:17px') + skB('76px', 34, ';border-radius:17px') + '</div>' + rekan + '</div>' +
    '<div class="kartu sk" aria-hidden="true"><div class="sk-hd" style="margin-bottom:8px">' + skB('44%', 22) + '<span class="sk-sp"></span>' + skB('104px', 24, ';border-radius:12px') + '</div>' + skB('72%', 12) + '<div style="display:flex;gap:6px;flex-wrap:wrap;margin:0 0 6px">' + skB('92px', 24, ';border-radius:12px;margin:0') + skB('72px', 24, ';border-radius:12px;margin:0') + skB('100px', 24, ';border-radius:12px;margin:0') + '</div>' + item + '</div></div><span class="sr-only" role="status">' + esc(tt('Memuat…')) + '</span>';
}
async function pnMuat() {   // aturan preload: dari cache seketika, kerangka hanya bila belum ada cache, sinkron senyap di latar (CA_MENU)
  var w = el('pnWadah'); if (!w) { return; }
  var aks = pnS() ? 'nilai_staff_lihat' : 'nilai_peer_lihat', c = CA[caKunci(aks, {})];
  if (c && c.r && c.r.kode_hasil === 'OK') { PN.d = c.r.data; pnGambar(); }
  else if (PN.d) { pnGambar(); }
  else { w.className = 'pn-w'; w.innerHTML = pnRangka(); }
  var r = await ambil(aks, {});
  if (!el('pnWadah')) { return; }
  if (r.kode_hasil !== 'OK') { if (!PN.d) { el('pnWadah').innerHTML = '<div class="kartu"><p class="m">' + esc(pesanHasil(r).teks) + '</p></div>'; } return; }
  var baru = JSON.stringify(r.data), tua = PN.d ? JSON.stringify(PN.d) : '';
  PN.d = r.data; if (baru !== tua) { pnGambar(); }
}
function pnKabar(teks) { var e = el('pnKabar'); if (e) { e.textContent = teks; e.hidden = false; setTimeout(function () { if (e) { e.hidden = true; } }, 4000); } }
function pnJumlahIsi(n) { var c = 0; (PN.d.indikator || []).forEach(function (i) { if (n && n[i.kode]) { c++; } }); return c; }
function pnChipForm(kls, id) {   // keterangan seluruh form asesmen minggu ini (bukan per rekan): Belum dinilai / Draft / Lengkap
  var d = pnEfektif(PN.d), l = d.rekan || []; if (pnS()) { var pjl = l.filter(function (r) { return r.peran === 'PJ'; }); if (pjl.length) { l = pjl; } } if (!l.length) { return ''; }
  var lengkap = l.every(function (r) { return r.status === 'LENGKAP'; }), mulai = l.some(function (r) { return r.status === 'LENGKAP' || r.status === 'DRAFT'; });
  var k = lengkap ? 2 : (mulai ? 1 : 0);
  return '<span class="pn-chip pn-k' + (k === 2 ? 3 : k) + ' ' + kls + '" id="' + id + '">' + esc([tt('Belum menilai'), tt('Draft'), tt('Lengkap')][k]) + '</span>';
}
function pnStatusPasang(pop) {
  var w = el('pnWadah'), st = w && w.firstElementChild; if (!st || !PN.d) { return; }
  var lama = el('pnC0'), t = lama ? lama.textContent : '';
  st.outerHTML = pnKartuStatus(); if (typeof tkCdMulai === 'function') { tkCdMulai(); }
  var m = el('pnCM'); if (m) { m.outerHTML = pnChipForm('pn-cM', 'pnCM'); }
  var b = el('pnC0'), bm = el('pnCM'); if (pop && lama && b && b.textContent !== t) { b.classList.add('pn-pop'); if (bm) { bm.classList.add('pn-pop'); } }
}
function pnAnon(kls) { return pnS() ? '' : '<span class="m pn-an ' + kls + '" title="' + esc(tt('Identitas Anda sebagai penilai tidak ditampilkan kepada rekan yang Anda nilai.')) + '">ⓘ ' + esc(tt('Penilai anonim')) + '</span>'; }
function pnTutupSegar() { if (!PN.d || !PN.d.siklus || !PN.d.boleh_ubah) { return; } PN.d.boleh_ubah = false; var w = el('pnWadah'); if (w) { pnGambarIsi(w, pnEfektif(PN.d)); } }   // Index 531: hitung mundur habis di layar Asesmen: langsung jadi Ditutup (baca saja), tanpa hitung maju
function pnKartuStatus() {   // satu kartu; isinya mengikuti keadaan minggu berjalan (Senin-Minggu). Tidak ada sisa dari minggu lalu.
  var d = pnEfektif(PN.d), sk = d.siklus, s = d.saya, now = pnNow(), mg = pnMinggu(pnSenin()), h = '', chip = '', baris = '', pr = 0;
  var judul = '<div class="pn-st"><h2>' + esc(tt('Minggu ini')) + ' · ' + esc(mg) + '</h2><span class="grow"></span>';
  if (!sk) {
    var bk = d.berikutnya, sama = bk && bk.buka.substring(0, 10) >= pnSenin() && bk.buka.substring(0, 10) <= pnTambah(pnSenin(), 6);
    chip = '<span class="pn-chip pn-k0">' + esc(sama ? tt('Belum dibuka') : tt('Tidak ada asesmen')) + '</span>';
    baris = sama ? esc(tt(pnS() ? 'Asesmen anggota dibuka' : 'Asesmen rekan dibuka')) + ' <b>' + esc(pnTgl(bk.buka)) + '</b> · ' + esc(tt('dalam')) + ' ' + esc(pnSisa(now, bk.buka))
      : esc(tt(pnS() ? 'Tidak ada asesmen anggota pada minggu ini.' : 'Tidak ada asesmen rekan pada minggu ini.')) + (bk ? ' ' + esc(tt('Asesmen berikutnya dibuka')) + ' ' + esc(pnTgl(bk.buka)) + '.' : '');
    return '<div class="kartu">' + judul + chip + '</div><div class="m" style="margin-top:6px">' + baris + '</div></div>';
  }
  var buka = d.boleh_ubah;
  if (!s) {
    chip = '<span class="pn-chip pn-k0">' + esc(buka ? tt('Terbuka') : tt('Ditutup')) + '</span>';
    return '<div class="kartu">' + judul + chip + '</div><div class="m" style="margin-top:6px">' + esc(tt(pnS() ? 'Tidak ada anggota yang wajib Anda nilai minggu ini. Menilai Student yang Anda dampingi bersifat sukarela.' : 'Tidak ada kewajiban menilai rekan minggu ini.')) + '</div></div>';
  }
  pr = s.jumlah_wajib ? Math.round(100 * s.jumlah_lengkap / s.jumlah_wajib) : 0;
  chip = pnChipForm('pn-cD', 'pnC0') + '<span class="pn-chip ' + (buka ? 'pn-k2' : 'pn-k0') + '">' + esc(buka ? tt('Terbuka') : tt('Ditutup')) + '</span>';
  baris = buka ? ''   // Index 527: 'Tutup ...' pindah ke header (ujung kanan, di samping chip status)
    : (s.jumlah_lengkap >= s.jumlah_wajib ? '' : esc(tt('Asesmen ditutup.')) + ' ' + s.jumlah_lengkap + ' / ' + s.jumlah_wajib + ' ' + esc(tt(pnS() ? 'anggota dinilai' : 'rekan dinilai')) + '.');
  var lengkap = s.jumlah_wajib > 0 && s.jumlah_lengkap >= s.jumlah_wajib;   // Index 531: biru = sudah final (lengkap); hijau = masih berjalan
  var tutupH = '<span class="m pn-tt">' + esc(BAHASA === 'en' ? 'Closes' : 'Ditutup') + ' <b>' + esc(pnTutupTeks(sk.tutup)) + '</b></span>';
  var kananB = lengkap ? '<span class="pn-chip pn-k3 pn-sud">✓ ' + esc(tt('Penilaian Anda lengkap')) + '</span>'
    : (buka && pnSisa(now, sk.tutup) ? '<span class="pn-cdw"><span class="pn-cdl">' + esc(tt('Sisa waktu')) + '</span>' + tkCdHtml(String(sk.tutup).substring(0, 16), true) + '</span>' : '');
  return '<div class="kartu">' + judul + chip + '</div>' + (baris ? '<div class="m" style="margin-top:6px">' + baris + '</div>' : '') +
    '<div class="pn-brw"><div class="pn-bar' + (lengkap ? ' pn-fin' : (!buka ? ' pn-off' : '')) + '" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pr + '"><i style="width:' + pr + '%"></i></div>' + tutupH + '</div>' +   // Index 531: 'Ditutup ...' di ujung kanan baris bar; keterangan + hitung mundur di baris bawah
    '<div class="m pn-brs"><span>' + s.jumlah_lengkap + ' / ' + s.jumlah_wajib + ' ' + esc(tt(pnS() ? 'anggota sudah Anda nilai' : 'rekan sudah Anda nilai')) + '</span>' + kananB + '</div>' + pnAnon('pn-an-m') + '</div>';
}
function pnTambah(tgl, n) { var d = new Date(tgl + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().substring(0, 10); }
function pnGambar() {
  var w = el('pnWadah'), d = PN.d; if (!w || !d) { return; }
  try { pnGambarIsi(w, pnEfektif(d)); } catch (x) { w.innerHTML = '<div class="kartu"><p class="m">' + esc(tt('Tampilan Asesmen gagal dimuat.')) + ' (' + esc(String(x && x.message)) + ')</p></div>'; }
}
function pnGambarIsi(w, d) {
  var h = pnKartuStatus(), ada = !!(d.rekan && d.rekan.length);
  if (ada) {
    if (!PN.pilih || !d.rekan.some(function (x) { return x.dinilai_id === PN.pilih; })) {
      var p = d.rekan.filter(function (x) { return x.status !== 'LENGKAP'; })[0] || d.rekan[0]; PN.pilih = p.dinilai_id;
    }
    h += '<div class="pn-md"><div class="kartu pn-lk"><div class="pn-lh"><b class="grow">' + esc(tt(pnS() ? 'Staff Assessment' : 'Peer Assessment')) + '</b>' + pnAnon('pn-an-d') + pnChipForm('pn-cM', 'pnCM') + '<span class="pn-sv pn-svM" id="pnSvM" role="status" aria-live="polite"></span></div><div class="pn-tbm">' + pnTabs() + '</div><div class="pn-ls" id="pnLs">' + d.rekan.map(pnBaris).join('') + '</div></div><div id="pnForm">' + pnForm() + '</div></div>';
  }
  w.className = 'pn-w' + (ada ? ' pn-t' : ''); w.innerHTML = h; if (typeof tkCdMulai === 'function') { tkCdMulai(); } if (ada) { setTimeout(pnUkur, 0); }
  var kS = w.querySelector('.kartu'); if (kS) { kS.classList.toggle('perlu', !!(d.saya && d.boleh_ubah && Number(d.saya.jumlah_lengkap) < Number(d.saya.jumlah_wajib))); }   // penanda 'perlu tindakan': masih ada rekan yang belum dinilai lengkap
}
function pnTabs() { var d = PN.d; return tbHtml('pnp', d.rekan.map(function (x) { return [x.dinilai_id, esc(x.nama) + '<i class="pn-pt k' + pnKode(x) + '"></i>', true]; }), PN.pilih, 'pnPilih', {lepas: true, label: tt(pnS() ? 'Staff Assessment' : 'Peer Assessment')}); }
function pnTbRef() {   // HP: tab nama rekan mengikuti pilihan dan status
  var w = document.querySelector('.pn-tbm .tb-wrap'); if (!w || !PN.d) { return; }
  var bs = w.querySelectorAll('[role="tab"]'), i, j, x;
  for (i = 0; i < bs.length; i++) { for (j = 0; j < PN.d.rekan.length; j++) { x = PN.d.rekan[j]; if (x.dinilai_id === bs[i].getAttribute('data-k')) { var t = bs[i].querySelector('i'); if (t) { t.className = 'pn-pt k' + pnKode(x); } } } }
  tbSet(w, PN.pilih);
}
function pnUkur() {   // tinggi kartu Rekan satu tim (sticky di HP) dipakai sebagai batas atas header form yang ikut sticky
  var k = document.querySelector('.pn-lk'); if (!k) { return; }
  document.documentElement.style.setProperty('--pn-lk', Math.round(k.getBoundingClientRect().height) + 'px'); pnTempel();
  if (window.ResizeObserver && !PN.ro) { PN.ro = new ResizeObserver(function () { pnUkur(); }); PN.ro.observe(k); PN.roEl = k; }
  else if (PN.ro && PN.roEl !== k) { PN.ro.disconnect(); PN.ro.observe(k); PN.roEl = k; }
}
function pnTempel() {   // HP: saat header form menempel di bawah kartu Rekan satu tim, keduanya tetap berlengkung; isi yang tergulir di bawah header dipotong (clip) sehingga tidak tampak di celah/sudut
  var md = document.querySelector('.pn-md'); if (!md) { return; }
  var fh = md.querySelector('.pn-fh'), fs = md.querySelector('.pn-fs');
  if (!fh || !fs || window.innerWidth >= 900) { md.classList.remove('pn-gab'); if (fs) { fs.style.removeProperty('--pn-cut'); } return; }
  var top = parseFloat(getComputedStyle(fh).top) || 0, r = fh.getBoundingClientRect(), tempel = r.top <= top + 1;
  md.classList.toggle('pn-gab', tempel); fs.style.setProperty('--pn-cut', (tempel ? Math.max(0, r.bottom - fs.getBoundingClientRect().top) : 0) + 'px');
}
if (!window.PN_TEMPEL) { window.PN_TEMPEL = true; window.addEventListener('scroll', pnTempel, {passive: true}); window.addEventListener('resize', pnTempel); }
function pnKode(x) { return x.status === 'LENGKAP' ? 2 : (x.status === 'DRAFT' ? 1 : 0); }
function pnBaris(x) {
  var k = pnKode(x), id = esc(x.dinilai_id), lbl = [tt('Belum dinilai'), tt('Draft'), tt('Lengkap')][k];
  return '<button type="button" class="pn-r' + (PN.pilih === x.dinilai_id ? ' on' : '') + (k < 2 && PN.d && PN.d.boleh_ubah ? ' perlu' : '') + '" id="pnR_' + id + '" onclick="pnPilih(\'' + id + '\')"><span class="grow"><b>' + esc(x.nama) + '</b>' + (pnS() && x.peran === 'PENDAMPING' ? '<span class="m">' + esc(tt('Pendamping')) + '</span>' : (pnS() && x.menunggu_pj ? '<span class="m">' + esc(tt('Menunggu asesmen Anda')) + '</span>' : '')) + '</span><span class="pn-chip pn-k' + (k === 2 ? 3 : k) + '">' + esc(lbl) + '</span></button>';
}
function pnPanduan(kode) {
  PN.jb[kode] = !PN.jb[kode];
  var r = el('pnI_' + kode), d = r && r.querySelector('.pn-d'); if (!d) { return; }
  d.classList.toggle('buka', !!PN.jb[kode]); var b = d.querySelector('.pn-dt'); if (b) { b.setAttribute('aria-expanded', PN.jb[kode] ? 'true' : 'false'); }
}
function pnIndikator(i, e, ro, id) {
  var v = e.nilai[i.kode] || 0, j = PN_JANGKAR[i.kode], h = '<div class="pn-ir"><div class="t"><b>' + esc(i.nama) + '</b><div class="m">' + esc(i.ket) + '</div></div><div class="pn-sk" role="radiogroup" aria-label="' + esc(i.nama) + '">';
  for (var n = 1; n <= 5; n++) { h += '<button type="button" role="radio" aria-checked="' + (v === n ? 'true' : 'false') + '" class="pl' + n + (v === n ? ' on' : '') + (n === 4 ? ' p' : '') + '"' + (ro ? ' disabled' : '') + ' onclick="pnNilai(\'' + id + '\',\'' + i.kode + '\',' + n + ')">' + n + '</button>'; }
  h += '</div></div>';
  if (j) {
    if (v) { h += '<div class="pn-j pl' + v + '"><b>' + v + ' ' + esc(tt(PN_SKALA[v - 1].replace(' (memenuhi harapan)', ''))) + '</b> ' + esc(j[v - 1]) + '</div>'; }
    h += '<div class="pn-d' + (PN.jb[i.kode] ? ' buka' : '') + '"><button type="button" class="pn-dt" aria-expanded="' + (PN.jb[i.kode] ? 'true' : 'false') + '" onclick="pnPanduan(\'' + i.kode + '\')">' + esc(tt('Panduan nilai')) + '</button><div class="pn-dw"><div class="pn-di"><ol>' + j.map(function (t, k) { return '<li><b>' + (k + 1) + '</b> ' + esc(t) + '</li>'; }).join('') + '</ol></div></div></div>';
  }
  return h;
}
var PN_SKALA = ['Sangat kurang', 'Kurang', 'Hampir cukup', 'Cukup (memenuhi harapan)', 'Melampaui harapan'];
function pnSkala(b) { PN.skl = !PN.skl; var s = el('pnSkl'); if (s) { s.hidden = !PN.skl; } b.setAttribute('aria-expanded', !!PN.skl); }
function pnForm() {
  var d = PN.d, x = d.rekan.filter(function (r) { return r.dinilai_id === PN.pilih; })[0]; if (!x) { return ''; }
  var e = PN.edit[x.dinilai_id]; if (!e) { e = PN.edit[x.dinilai_id] = {nilai: Object.assign({}, x.nilai), komentar: x.komentar || ''}; }
  var ro = !d.boleh_ubah || x.terkunci, id = esc(x.dinilai_id), idx = d.rekan.indexOf(x);
  var h = '<div class="kartu pn-fk" style="flex:1;min-height:0;box-sizing:border-box;margin:0;display:flex;flex-direction:column"><div class="pn-fh"><div class="pn-st"><h2>' + esc(tt('Menilai')) + ': ' + esc(x.nama) + '</h2><span class="grow"></span><span class="pn-sv" id="pnSv" role="status" aria-live="polite"></span><span class="pn-nav pn-navD">' + pnNav() + '</span></div>';
  if (x.sar) { h += '<div class="m" style="margin-top:6px">' + esc(tt('Bersama di') + ' ' + x.sar.n + ' activity ' + tt('minggu ini')) + (x.sar.daftar.length ? ': ' + esc(x.sar.daftar.join(', ')) : '') + '</div>'; }
  h += '</div>';
  h += '<div class="pn-fs" id="pnFs"><div class="pn-rgk"><span class="m">' + esc(tt('1 = sangat kurang · 4 = cukup · 5 = melampaui')) + '</span><button type="button" class="pn-dt" aria-expanded="' + !!PN.skl + '" onclick="pnSkala(this)">' + esc(tt('Arti nilai')) + '</button></div>' +
    '<div class="pn-skl" id="pnSkl"' + (PN.skl ? '' : ' hidden') + ' aria-label="' + esc(tt('Skala nilai')) + '">' + PN_SKALA.map(function (q, k) { return '<span class="pn-lg pl' + (k + 1) + '"><b>' + (k + 1) + '</b> ' + esc(tt(q)) + '</span>'; }).join('') + '</div>' + (pnS() ? pnCatatanStaff(x) : '');
  d.indikator.forEach(function (i) { h += '<div class="pn-i" id="pnI_' + i.kode + '">' + pnIndikator(i, e, ro, id) + '</div>'; });
  h += '<div style="padding:10px 0;border-top:1px solid var(--line)"><label class="m" for="pnKom_' + id + '">' + esc(tt('Komentar / catatan (opsional)')) + '</label><textarea class="pn-kom" id="pnKom_' + id + '" maxlength="500"' + (ro ? ' disabled' : '') + ' oninput="pnKom(\'' + id + '\',this.value)" aria-label="' + esc(tt('Komentar / catatan (opsional, maks. 500 karakter)')) + '">' + esc(e.komentar) + '</textarea><div class="m" id="pnN_' + id + '">' + e.komentar.length + ' / 500</div></div>';
  h += '<div class="m" id="pnCt_' + id + '" style="margin-top:8px"></div><div class="galat" id="pnG_' + id + '" role="alert"></div><div class="pn-kaki" id="pnKaki_' + id + '"></div></div>';
  h += '</div>';
  setTimeout(function () { pnHitung(x.dinilai_id); pnSvPulih(); }, 0);
  return h;
}
function pnCatatanStaff(x) {   // keterangan peran pada form Staff Assessment: penanggung jawab / pendamping (CH-084, M10-BR-72)
  var h = '', bs = (PN.d && PN.d.bobot_student) || [50, 50];
  if (x.peran === 'PENDAMPING') {
    return '<div class="pn-j pn-pd" style="margin:8px 0"><div><b>' + esc(tt('Anda menilai sebagai pendamping.')) + '</b></div><div>' + esc(tt('Penanggung jawab')) + ': <b>' + esc(x.pj_nama || '') + '</b></div><p>' + esc(tt('Hanya Anda yang melihat masukan Anda; penanggung jawab melihat rincian per pendamping. Menilai bersifat sukarela.')) + '</p></div>';
  }
  if (x.pendamping && x.pendamping.length) {
    h += '<div class="pn-j pn-pd" style="margin:8px 0">' + esc(tt('Masukan pendamping')) + ': ' + x.pendamping.map(function (q) { return '<b>' + esc(q.nama) + '</b> (' + (q.skor === null ? esc(tt('draft')) : esc(String(q.skor))) + ')'; }).join(', ') + '. ' +
      esc(tt('Komponen Student dihitung')) + ' ' + bs[0] + '% ' + esc(tt('nilai Anda')) + ' + ' + bs[1] + '% ' + esc(tt('rata-rata pendamping')) + '.' + (x.menunggu_pj ? ' <b>' + esc(tt('Hasil menunggu asesmen Anda.')) + '</b>' : '') + '</div>';
  }
  return h;
}
function pnNav() {   // panah Sebelumnya/Berikutnya (desktop); tidak ada tombol Simpan: draft tersimpan otomatis
  var d = PN.d; if (!d) { return ''; }
  var x = d.rekan.filter(function (r) { return r.dinilai_id === PN.pilih; })[0], idx = d.rekan.indexOf(x);
  return '<button type="button" class="s pn-ib" aria-label="' + esc(tt('Sebelumnya')) + '" title="' + esc(tt('Sebelumnya')) + '"' + (idx > 0 ? '' : ' disabled') + ' onclick="pnLompat(-1)">‹</button>' +
    '<button type="button" class="s pn-ib" aria-label="' + esc(tt('Berikutnya')) + '" title="' + esc(tt('Berikutnya')) + '"' + (idx < d.rekan.length - 1 ? '' : ' disabled') + ' onclick="pnLompat(1)">›</button>';
}
function pnBerikut(id) {   // rekan berikutnya (berputar) yang belum lengkap
  var l = PN.d.rekan, i = l.map(function (x) { return x.dinilai_id; }).indexOf(id);
  return l.slice(i + 1).concat(l.slice(0, i)).filter(function (x) { return x.status !== 'LENGKAP' && !x.terkunci; })[0] || null;
}
function pnNavPasang() { var h = pnNav(); Array.prototype.forEach.call(document.querySelectorAll('.pn-nav'), function (n) { n.innerHTML = h; }); }
function pnHitung(id) {
  var e = PN.edit[id], c = el('pnCt_' + id); if (!e || !c || !PN.d) { return; }
  var isi = pnJumlahIsi(e.nilai), tot = PN.d.indikator.length;
  c.textContent = isi + ' / ' + tot + ' ' + tt('indikator terisi') + (isi < tot ? ' · ' + tt('Isi semua indikator agar asesmen lengkap.') : '');
  var k = el('pnKaki_' + id); if (k) { k.innerHTML = pnKaki(id, isi >= tot); pnPas(k); requestAnimationFrame(function () { pnPas(k); }); }
  pnNavPasang();
}
function pnKaki(id, lengkap) {   // dua tombol di bawah form: kiri orang sebelumnya, kanan orang berikutnya (di orang terakhir: kembali ke yang belum lengkap)
  var l = PN.d.rekan, i = l.map(function (x) { return x.dinilai_id; }).indexOf(id);
  function tombol(x, kanan) {
    var ik = '<svg class="bi" viewBox="0 0 24 24" aria-hidden="true">' + BI_SVG[kanan ? 'kanan' : 'kiri'] + '</svg>';
    var isiT = '<span class="pn-kt"><b>' + esc(x ? pnPendek(x.nama) : '–') + '</b></span>';
    return '<button type="button" aria-label="' + esc(tt(kanan ? 'Lanjut' : 'Sebelumnya') + (x ? ': ' + x.nama : '')) + '" class="pn-kk' + (kanan && lengkap ? ' utama' : ' s') + (kanan ? ' ka' : '') + '"' + (x ? ' onclick="pnPilih(\'' + esc(x.dinilai_id) + '\');pnKeAtas()"' : ' disabled') + '>' + (kanan ? isiT + ik : ik + isiT) + '</button>';
  }
  return tombol(l[i - 1], false) + tombol(l[i + 1] || pnBerikut(id), true);
}
function pnPendek(n) {   // nama di tombol: nama panggilan dari server; bila masih panjang, satu kata saja (Muhammad/Moh. dilewati)
  var k = String(n || '').trim().split(/\s+/);
  if (k.join(' ').length <= 12) { return k.join(' '); }
  while (k.length > 1 && /^(muhammad|muhamad|mohammad|mohamad|moch\.?|moh\.?|muh\.?|m\.?)$/i.test(k[0])) { k.shift(); }
  return k[0];
}
function pnPas(k) {   // tulisan tombol selalu 1 baris: bila masih tidak muat, huruf diperkecil (13px sampai 10px)
  Array.prototype.forEach.call(k.querySelectorAll('.pn-kt'), function (t) { var f = 13; t.style.fontSize = f + 'px'; while (f > 10 && t.scrollWidth > t.clientWidth) { f -= 0.5; t.style.fontSize = f + 'px'; } });
}
/* Web 1207: HP: tombol Sebelumnya/Lanjut melayang di atas menu bawah. Menyalin tombol di form (.pn-kaki, disembunyikan lewat CSS); klik diteruskan ke tombol aslinya. */
var PN_FAB = {t: 0, mo: null};
function pnFabSinkron() {
  PN_FAB.t = 0;
  var isi = el('isi'), asal = isi ? isi.querySelector('.pn-kaki') : null, w = el('pnFab'), hp = !!(window.matchMedia && window.matchMedia('(max-width:899px)').matches);
  if (!hp || !asal || !asal.firstElementChild) { if (w) { w.remove(); } return; }
  if (!w) { w = document.createElement('div'); w.id = 'pnFab'; document.body.appendChild(w); }
  var sig = Array.prototype.map.call(asal.children, function (b) { return b.textContent + b.className + b.disabled; }).join('|');
  if (w.getAttribute('data-sig') === sig) { return; }
  w.setAttribute('data-sig', sig); w.innerHTML = '';
  Array.prototype.forEach.call(asal.children, function (a, i) {
    var b = a.cloneNode(true); b.removeAttribute('onclick'); b.classList.remove('s', 'lg', 'lg-ref'); b.removeAttribute('style'); if (!b.classList.contains('utama')) { b.classList.add('fb-e'); }
    b.onclick = function () { var k = el('isi').querySelector('.pn-kaki'); if (k && k.children[i]) { k.children[i].click(); } };
    w.appendChild(b);
  });
  pnPas(w); if (typeof fabPosisi === 'function') { fabPosisi(); }
}
function pnFabJadwal() { if (!PN_FAB.t) { PN_FAB.t = requestAnimationFrame(pnFabSinkron); } }
(function () {
  function pasang() {
    var isi = document.getElementById('isi'); if (!isi || PN_FAB.mo) { return; }
    PN_FAB.mo = new MutationObserver(pnFabJadwal); PN_FAB.mo.observe(isi, {childList: true, subtree: true});
    window.addEventListener('resize', pnFabJadwal); pnFabJadwal();
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', pasang); } else { pasang(); }
})();
function pnPilih(id) {
  var l = PN.d.rekan.map(function (x) { return x.dinilai_id; }), dir = l.indexOf(id) - l.indexOf(PN.pilih);
  PN.pilih = id; pnGambarDaftarForm(dir); pnStatusPasang(false);
}
function pnLompat(a) { var l = PN.d.rekan, i = l.map(function (x) { return x.dinilai_id; }).indexOf(PN.pilih) + a; if (i >= 0 && i < l.length) { pnPilih(l[i].dinilai_id); } }
function pnGambarDaftarForm(dir) {
  var a = el('pnLs'), f = el('pnForm'); if (a) { a.innerHTML = PN.d.rekan.map(pnBaris).join(''); }
  if (f) { f.className = ''; f.innerHTML = pnForm(); if (dir !== undefined) { void f.offsetWidth; f.className = dir > 0 ? 'pn-am' : (dir < 0 ? 'pn-ap' : 'pn-af'); } }
  pnTbRef();
  var b = el('pnR_' + PN.pilih); if (b && b.scrollIntoView && a && a.scrollWidth > a.clientWidth) { try { b.scrollIntoView({block: 'nearest', inline: 'nearest', behavior: 'smooth'}); } catch (x) {} }
}
function pnGantiBaris(id) {
  var x = PN.d.rekan.filter(function (r) { return r.dinilai_id === id; })[0], n = el('pnR_' + id); if (!x || !n) { return; }
  var t = document.createElement('div'); t.innerHTML = pnBaris(x); n.replaceWith(t.firstElementChild); pnTbRef();
}
function pnNilai(id, kode, n) {
  var e = PN.edit[id]; if (!e) { return; }
  if (e.nilai[kode] === n) { delete e.nilai[kode]; } else { e.nilai[kode] = n; } e.kotor = true;   // klik nilai yang sama lagi = batal pilih
  var i = PN.d.indikator.filter(function (q) { return q.kode === kode; })[0], r = el('pnI_' + kode);
  if (i && r) { r.innerHTML = pnIndikator(i, e, false, id); }
  pnHitung(id); pnOtomatis(id);
}
function pnKom(id, v) { var e = PN.edit[id]; if (e) { e.komentar = v; e.kotor = true; var c = el('pnN_' + id); if (c) { c.textContent = v.length + ' / 500'; } pnOtomatis(id); } }
function pnSv(id, st, teks) {   // keterangan simpan: di header form (desktop) dan di header kartu daftar (HP, menggantikan chip sebentar)
  if (id !== PN.pilih) { if (st === 'gagal') { pnKabar(teks); } return; }
  clearTimeout(PN.svT);
  ['pnSv', 'pnSvM'].forEach(function (k) {
    var n = el(k); if (!n) { return; }
    n.className = 'pn-sv' + (k === 'pnSvM' ? ' pn-svM' : '') + (st ? ' pn-sv-' + st : '');
    n.innerHTML = !st ? '' : '<i class="pn-ic" aria-hidden="true"></i>' + (st === 'gagal' ? '<button type="button" class="pn-ulang" onclick="pnSimpan(\'' + esc(id) + '\',true)">' + esc(teks) + '</button>' : '<span>' + esc(teks) + '</span>');
  });
  var c = el('pnCM'); if (c) { c.classList.toggle('pn-sembunyi', !!st); }
  if (st === 'ok') { PN.svT = setTimeout(function () { pnSv(id, ''); }, 4000); }
}
function pnSvPulih() { var e = PN.edit[PN.pilih]; if (e && e.gagal) { pnSv(PN.pilih, 'gagal', tt('Gagal. Coba lagi')); } else { pnSv(PN.pilih, ''); } }
function pnKeAtas() { var f = el('pnForm'); if (f && f.scrollIntoView) { f.scrollIntoView({block: 'start', behavior: 'smooth'}); } }
function pnSimpanSekarang() { Object.keys(PN.edit).forEach(function (id) { if (PN.edit[id].kotor) { pnSimpan(id); } }); }   // keluar/pindah aplikasi: tidak menunggu jeda 1,5 detik
if (!window.PN_SIMPAN) { window.PN_SIMPAN = true; document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden' && PN.d) { pnSimpanSekarang(); } }); }
function pnOtomatis(id) {   // draft tersimpan sendiri 1,5 detik setelah perubahan terakhir
  clearTimeout(PN.tmr[id]); pnSv(id, 'menyimpan', tt('Menyimpan…'));
  PN.tmr[id] = setTimeout(function () { pnSimpan(id); }, 1500);
}
async function pnSimpan(id) {
  clearTimeout(PN.tmr[id]);
  var e = PN.edit[id], g = el('pnG_' + id); if (!e || !e.kotor || !PN.d || !PN.d.siklus) { return; }
  if (PN.sim[id]) { PN.tmr[id] = setTimeout(function () { pnSimpan(id); }, 800); return; }
  PN.sim[id] = true; e.gagal = false; pnSv(id, 'menyimpan', tt('Menyimpan…')); if (g) { g.textContent = ''; }
  var kirim = {nilai: Object.assign({}, e.nilai), komentar: e.komentar};
  var r = await tulisAman(pnS() ? 'nilai_staff_simpan' : 'nilai_peer_simpan', {siklus_id: PN.d.siklus.id, dinilai_id: id, nilai: kirim.nilai, komentar: kirim.komentar});
  PN.sim[id] = false;
  var ok = r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT';
  if (!ok) { e.gagal = true; pnSv(id, 'gagal', tt('Gagal. Coba lagi')); if (el('pnG_' + id)) { el('pnG_' + id).textContent = pesanHasil(r).teks; } return; }
  var x = r.data || {};
  if (!x.status) { PN.d = null; PN.edit = {}; pnMuat(); return; }
  var row = PN.d.rekan.filter(function (q) { return q.dinilai_id === id; })[0];
  if (row) { row.status = x.status; row.nilai = Object.assign({}, kirim.nilai); row.komentar = kirim.komentar; }
  if (JSON.stringify(e.nilai) === JSON.stringify(kirim.nilai) && e.komentar === kirim.komentar) { e.kotor = false; }
  if (PN.d.saya && x.jumlah_lengkap !== null && x.jumlah_lengkap !== undefined) { PN.d.saya.jumlah_lengkap = x.jumlah_lengkap; PN.d.saya.status = x.selesai ? 'SELESAI' : 'BELUM'; }
  pnStatusPasang(true);
  pnGantiBaris(id);
  if (!e.kotor) { pnSv(id, 'ok', tt('Tersimpan')); }
  if (id === PN.pilih) { pnHitung(id); }
}
