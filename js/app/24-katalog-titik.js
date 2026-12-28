/* TEMPS-Web | js/app/24-katalog-titik.js | dipecah dari Index.html v860 (baris 12834-13435) | Web 861 | 7 Des 2026 */
/* ---------- T2.1: Katalog Technical Activity (Modul 06) ---------- */
var KAT = {d: null, pemilik: '', staff: null, usul: null, lihatNonaktif: false, cari: '', ket: null, sumber: null, pilihSalin: null};
function katAdm() { return MODE === 'ADMINISTRATOR'; }
function katData(x) { x = x || {}; if (katAdm() && KAT.pemilik) { x.pemilik_id = KAT.pemilik; } return x; }
function katWadah() { return el('katWadah'); }
function katKetBaru() { KAT.ket = uuid(); return KAT.ket; }
function katNama(daftar, id) { for (var i = 0; i < daftar.length; i++) { if (daftar[i].id === id) { return daftar[i]; } } return null; }
function katOpt(daftar, pilih, kosong) {
  return (kosong ? '<option value="">' + esc(kosong) + '</option>' : '') + daftar.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === pilih ? ' selected' : '') + '>' + esc(x.nama) + '</option>'; }).join('');
}
async function tampilKatalogAdmin() {   // Administrator: pilih Staff lalu kelola katalognya (Lainnya)
  KAT.d = null; KAT.pemilik = ''; KAT.usul = null;
  el('isi').innerHTML = kepala('Katalog Technical Activity') + '<div class="kartu"><button class="s k" onclick="kembaliAsal()">‹ Kembali</button><p class="m">Pilih Staff untuk melihat atau mengelola katalog Technical Activity miliknya.</p><div id="katPilih">' + skGaris(3) + '</div></div><div id="katWadah"></div>';
  var r = await ambil('ta_staff_daftar');
  if (!el('katPilih')) { return; }
  if (r.kode_hasil !== 'OK') { el('katPilih').innerHTML = '<p class="galat">' + esc((r.data && r.data.alasan) || r.kode_hasil) + '</p>'; return; }
  KAT.staff = r.data.staff;
  el('katPilih').innerHTML = '<label for="katStaff">Staff</label><select id="katStaff" onchange="katPilihStaff(this.value)"><option value="">Pilih Staff…</option>' +
    KAT.staff.map(function (s) { return '<option value="' + esc(s.id) + '">' + esc(s.nama + ' · ' + s.jumlah_sub + ' Sub aktif') + '</option>'; }).join('') + '</select>';
}
function katPilihStaff(id) { KAT.pemilik = id; KAT.d = null; KAT.usul = null; if (!id) { katWadah().innerHTML = ''; return; } katMuat(true); }
/* ---------- T2.3: Tidak Tersedia dan titik lokasi kerja (Modul 08) ---------- */
var KH = {tt: null, antre: null, titik: null, pemilik: '', staff: null, pilih: {}};
var KH_JENIS = {IZIN: 'Izin', SAKIT: 'Sakit', CUTI: 'Cuti', LAINNYA: 'Lainnya'};
var KH_HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
var KH_STATUS = {MENUNGGU: ['p-wait', 'Menunggu'], SAH: ['p-ok', 'Sah'], DITOLAK: ['p-off', 'Ditolak']};
function khAdm() { return MODE === 'ADMINISTRATOR'; }
function khStaff() { return MODE === 'STAFF' && (SAYA.roles || []).indexOf('STAFF') >= 0; }
function khExec() { return !!SAYA && (SAYA.roles || []).indexOf('EXECUTIVE') >= 0 && MODE !== 'STAFF' && MODE !== 'ADMINISTRATOR' && !khWm(); }   // Web 1272 (CH-186): Department Head / Group Head
function khWm() { var r = SAYA.roles || []; return r.indexOf('WM_EMPLOYEE') >= 0 || r.indexOf('WM_STUDENT') >= 0; }
function khTgl(t) { var p = t.split('-'), d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); return (BAHASA === 'en' ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : KH_HARI)[d.getUTCDay()] + ' ' + p[2] + '/' + p[1]; }
function khPill(s) { var x = KH_STATUS[s] || ['p-off', s]; return '<span class="pill ' + x[0] + '" style="position:static">' + esc(x[1]) + '</span>'; }
function khData(x) { x = x || {}; if (khAdm() && KH.pemilik) { x.pemilik_id = KH.pemilik; } return x; }
function elAtas(id) { var d = el('dlg'), e = d ? d.querySelector('[id="' + id + '"]') : null; return e || el(id); }   // Web 1272: nama elemen yang sama dipakai di panel dan di dialog; yang di dialog (paling atas) didahulukan
function khPesan(id, teks) { var e = elAtas(id); if (e) { e.textContent = teks || ''; } }

/* Layar Rencana Kerja: dua bagian (Tidak Tersedia, Titik lokasi). Data lama langsung tampil, lalu disegarkan diam-diam. */
function khInit() {
  KH.pilih = {};
  if (khWm() || khStaff()) { khMuatTT(); }
  if (khWm()) { khMuatTitik(); }
}
async function khMuatTT() {
  var w = el('khTT'); if (!w) { return; }
  var staff = khStaff();
  var lama = staff ? KH.antre : KH.tt;
  if (lama) { khGambarTT(); } else { w.innerHTML = skKartu(skB('46%', 20) + skB('92%', 12) + skB('64%', 12, ';margin:0')) + skKartu(skB('30%', 18) + skBaris2(2, '0px', skB('18px', 18, ';border-radius:5px')) + '<div class="sk-hd" style="gap:8px;margin-top:8px">' + skB('140px', 34, ';border-radius:17px') + skB('120px', 34, ';border-radius:17px') + '</div>'); }
  var r = await ambil(staff ? 'tt_antrean' : 'tt_saya', {});
  if (!el('khTT')) { return; }
  if (r.kode_hasil !== 'OK') { if (!lama) { el('khTT').innerHTML = '<div class="kartu"><p class="m">' + esc((r.data && r.data.alasan) || r.kode_hasil) + '</p></div>'; } return; }
  var baru = khTtSig(r.data, staff), tua = lama ? khTtSig(lama, staff) : '';   // Index 730: sama dengan yang tampil: tidak digambar ulang
  if (staff) { KH.antre = r.data; } else { KH.tt = r.data; }
  if (baru !== tua) { khGambarTT(); }
}
function khBarisRiwayat(x, tampilNama) {
  return '<div class="baris" style="cursor:default;gap:8px;flex-wrap:wrap"><div class="grow"><b>' + esc(khTgl(x.tanggal)) + '</b> · ' + esc(KH_JENIS[x.jenis] || x.jenis) +
    (tampilNama ? ' · ' + esc(x.wm_nama) : '') + (x.keterangan ? '<div class="m">' + esc(x.keterangan) + '</div>' : '') +
    (x.status === 'DITOLAK' && x.alasan_tolak ? '<div class="m">Alasan penolakan: ' + esc(x.alasan_tolak) + '</div>' : '') + '</div>' + khPill(x.status) + '</div>';
}
function khGambarTT() {
  var w = el('khTT'); if (!w) { return; }
  var h = '';
  if (khStaff()) {
    var a = KH.antre; if (!a) { return; }
    h += '<div class="kartu"><h3 style="margin:0 0 4px">Tidak Hadir · ' + esc(a.menunggu.length ? a.menunggu.length + ' menunggu keputusan' : 'tidak ada yang menunggu') + (a.menunggu.length ? ' <span class="pill p-wait" style="position:static">' + a.menunggu.length + '</span>' : '') + '</h3>' +
      '<p class="m">Pernyataan anggota tim. Hari yang disahkan tidak lagi wajib diplot di RKH; hari yang ditolak tetap wajib hadir. Keputusan tidak dapat diubah lagi.</p></div>';
    if (a.perlu_pengganti && a.perlu_pengganti.length) {
      h += '<div class="pita" role="alert"><b>Perlu pengganti.</b> ' + a.perlu_pengganti.map(function (x) {
        return esc(x.wm_nama + ' (' + (x.peran === 'DANTON' ? 'Danton' : 'Admin Harian') + ' ' + khTgl(x.tanggal) + (x.status === 'MENUNGGU' ? ', masih menunggu' : '') + ')');
      }).join('; ') + '. Jadwal tidak berubah otomatis; ganti lewat menu Jadwal Danton &amp; Admin.</div>';
    }
    var per = {}, urut = [];
    a.menunggu.forEach(function (x) { if (!per[x.wm_id]) { per[x.wm_id] = {nama: x.wm_nama, baris: []}; urut.push(x.wm_id); } per[x.wm_id].baris.push(x); });
    urut.forEach(function (id) {
      var g = per[id];
      h += '<div class="kartu"><b>' + esc(g.nama) + '</b>' + g.baris.map(function (x) {
        return '<label class="baris" style="gap:8px;align-items:flex-start;cursor:pointer"><input type="checkbox" style="width:auto;margin-top:4px" checked data-kh="' + esc(id) + '" value="' + esc(x.id) + '"><span class="grow"><b>' + esc(khTgl(x.tanggal)) + '</b> · ' + esc(KH_JENIS[x.jenis] || x.jenis) +
          (x.keterangan ? '<span class="m" style="display:block">' + esc(x.keterangan) + '</span>' : '') + '</span></label>';
      }).join('') + '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"><button onclick="khPutus(\'' + esc(id) + '\',\'SAH\')">Sahkan terpilih</button><button class="s" onclick="khPutus(\'' + esc(id) + '\',\'TOLAK\')">Tolak terpilih</button></div></div>';
    });
    if (a.terbaru.length) {
      h += '<div class="kartu"><b>Keputusan terbaru</b>' + a.terbaru.slice(0, 15).map(function (x) { return khBarisRiwayat(x, true); }).join('') + '</div>';
    }
  } else {
    var t = KH.tt; if (!t) { return; }
    if (t.daftar.length) { h += '<div class="kartu">' + (el('lgHadir') ? '<div class="ar-jd"><h2>' + esc(tt('Riwayat pengajuan')) + '</h2><span class="pn-chip pn-k0">' + Math.min(t.daftar.length, 30) + '</span></div>' : '<b>Riwayat pengajuan Anda</b>') + t.daftar.slice(0, 30).map(function (x) { return khBarisRiwayat(x, false); }).join('') + '</div>'; }
  }
  w.innerHTML = h;
}
function khKartuIzin() {   // Index 690: di Beranda, baris Minta izin ikut di dalam kartu Absensi (hilang setelah Clock in); di menu Kehadiran dan hari libur tetap kartu sendiri
  var w = el('khIzin'), lama = el('ciIzr'); if (lama && lama.parentNode) { lama.parentNode.removeChild(lama); }
  var hi = CI.d && CI.d.hari_ini, sdh = !!(hi && hi.waktu_hadir);   // Web 1059: sudah Clock in: izin seharian tidak diperlukan lagi, tetapi izin sebagian hari tersedia
  var isi = '<div class="grow"><b>' + esc(tt('Tidak dapat hadir?')) + '</b><div class="m"><span class="iz-p">' + esc(tt('Izin seharian atau sebagian hari, sekarang maupun hari mendatang.')) + '</span><span class="iz-s">' + esc(tt('Izin seharian atau sebagian hari.')) + '</span></div></div><button onclick="khDlgAjukan()">' + esc(tt('Minta izin')) + '</button>';
  var gab = HAL === 'beranda' || !!el('lgHadir');   // Web 1031: di menu Log Activity (WM Active) izin juga digabung ke kartu Absensi
  if (gab && !CI.d) { if (w) { w.innerHTML = ''; } return; }   // kartu Absensi belum tergambar: tunggu, supaya tidak berkedip
  var k = gab ? document.querySelector('#ciWadah .ci-k:not(.ci-lb)') : null;
  if (k) { var r = document.createElement('div'); r.id = 'ciIzr'; r.className = 'ci-izr'; r.innerHTML = isi; var ak = el('ciAksi'); if (ak) { ak.appendChild(r); } else { k.insertBefore(r, el('ciRw')); } if (w) { w.innerHTML = ''; } return; }
  if (!w) { return; }
  w.innerHTML = '<div class="kartu ci-iz">' + isi + '</div>';
}
function khIsoHariIni() { var n = new Date(); return n.getFullYear() + '-' + ('0' + (n.getMonth() + 1)).slice(-2) + '-' + ('0' + n.getDate()).slice(-2); }
function khBesokIso() { var b = new Date(); b.setDate(b.getDate() + 1); return b.getFullYear() + '-' + ('0' + (b.getMonth() + 1)).slice(-2) + '-' + ('0' + b.getDate()).slice(-2); }
function khSudahHadir() { var hi = CI.d && CI.d.hari_ini; return !!(hi && hi.waktu_hadir); }
function khDlgAjukan() {   // Web 1061: satu dialog; Cakupan = Seharian penuh | Sebagian hari
  var iso0 = khIsoHariIni(), iso = khSudahHadir() ? khBesokIso() : iso0;
  dlg('<h3>Minta izin (tidak dapat hadir)</h3>' +
    '<label>Cakupan izin</label><div class="seg" role="radiogroup" id="khCak" style="display:flex;gap:8px;margin-bottom:6px"><button type="button" class="on" role="radio" aria-checked="true" data-c="penuh" onclick="khCakupan(\'penuh\')">Seharian penuh</button><button type="button" class="s" role="radio" aria-checked="false" data-c="sebagian" onclick="khCakupan(\'sebagian\')">Sebagian hari</button></div>' +
    '<div id="khBagPenuh"><p class="m">Isi tanggal atau rentang. Hanya hari kerja yang dihitung; Minggu dan hari libur dilewati. Cukup keterangan singkat, tanpa diagnosis atau bukti.</p>' +
    '<label>Tanggal izin</label><input type="hidden" id="khDari" value="' + iso + '"><input type="hidden" id="khSampai" value="' + iso + '">' +
    '<div class="rentang" id="khRentang" role="button" tabindex="0" onclick="perBuka(false,true)" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){perBuka(false,true);event.preventDefault();}">' + esc(tglIndah(iso)) + '</div><p class="m">Ketuk satu tanggal untuk satu hari, atau ketuk dua tanggal untuk rentang.</p>' +
    '<label for="khJenis">Jenis</label><select id="khJenis"><option value="IZIN">Izin</option><option value="SAKIT">Sakit</option><option value="CUTI">Cuti</option><option value="LAINNYA">Lainnya</option></select></div>' +
    '<div id="khBagSebagian" hidden><p class="m">Untuk satu tanggal (hari ini, hari lalu, atau hari mendatang). Kehadiran dan nilai Attendance tidak berubah; kegiatan pada rentang jam itu dilaporkan di Submission (PIC aktual dipilih Admin Harian). Staff pengampu akan mengesahkan.</p>' +
    '<label>Tanggal</label><input type="hidden" id="isTgl" value="' + iso0 + '"><div class="rentang" id="isTglTampil" role="button" tabindex="0" onclick="perBuka(false,true,true)" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){perBuka(false,true,true);event.preventDefault();}">' + esc(tglIndah(iso0)) + '</div>' +
    '<label>Jam tidak bekerja (mulai – selesai)</label><input type="hidden" id="isJam" value="13:00"><input type="hidden" id="isJamS" value="17:00"><div class="rentang" id="isJamTampil" role="button" tabindex="0" onclick="isJamBuka()" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){isJamBuka();event.preventDefault();}">13:00 – 17:00</div>' +
    '<label for="isJenis">Jenis</label><select id="isJenis"><option value="IZIN">Izin</option><option value="SAKIT">Sakit</option><option value="LAINNYA">Lainnya</option></select></div>' +
    '<label for="khKet">Keterangan singkat (maks. 200 karakter)</label><textarea id="khKet" rows="2" maxlength="200"></textarea><div class="galat" id="khGalat"></div>' +
    '<button id="khKirim" onclick="khAjukan()">Kirim pengajuan</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
function khCakupan(c) {
  var w = el('khCak'); if (!w) { return; }
  Array.prototype.forEach.call(w.querySelectorAll('button'), function (b) { var on = b.getAttribute('data-c') === c; b.className = on ? 'on' : 's'; b.setAttribute('aria-checked', on ? 'true' : 'false'); });
  el('khBagPenuh').hidden = c !== 'penuh'; el('khBagSebagian').hidden = c !== 'sebagian'; khPesan('khGalat', '');
}
/* pemilih jam mulai (gaya pemilih jam RKH: lembar bawah, gagang pada garis waktu, tombol geser) */
var IJ = {a: 780, b: 1020, lo: 360, hi: 1080, seret: ''};   // a = mulai, b = selesai (menit); dua gagang
function isJamBuka() {
  var v = (el('isJam').value || '13:00').split(':'), w = (el('isJamS').value || '17:00').split(':'); IJ.a = +v[0] * 60 + +v[1]; IJ.b = +w[0] * 60 + +w[1];
  var tg = el('isTgl') ? el('isTgl').value : '', jk = (typeof rkJkTeks === 'function' && tg) ? rkJkTeks(tg) : '', lo = 360, hi = 1080;
  if (jk) { var nm = jk.match(/\d{2}:\d{2}/g) || []; if (nm.length >= 2) { lo = Math.min(lo, +nm[0].slice(0, 2) * 60); hi = Math.max(hi, +nm[nm.length - 1].slice(0, 2) * 60 + +nm[nm.length - 1].slice(3)); } }
  lo = Math.min(lo, IJ.a); hi = Math.max(hi, IJ.b);
  IJ.lo = Math.floor(lo / 60) * 60; IJ.hi = Math.ceil(hi / 60) * 60; if (IJ.a < IJ.lo) { IJ.a = IJ.lo; } if (IJ.b > IJ.hi) { IJ.b = IJ.hi; } if (IJ.b <= IJ.a) { IJ.b = Math.min(IJ.hi, IJ.a + 15); if (IJ.b <= IJ.a) { IJ.a = IJ.b - 15; } }
  var ax = ''; for (var t = IJ.lo; t <= IJ.hi; t += 60) { ax += '<span style="left:' + ((t - IJ.lo) / (IJ.hi - IJ.lo) * 100) + '%">' + ('0' + t / 60).slice(-2) + '</span>'; }
  var sh = document.createElement('div'); sh.id = 'isjSheet'; sh.className = 'rjs isj'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true');
  sh.innerHTML = '<div class="rj-c"><div class="ps-h"><div class="ps-top"><button type="button" aria-label="Tutup" onclick="isJamTutup()">✕</button><button type="button" onclick="isJamSimpan()">Simpan</button></div><div class="ps-lbl">Waktu tidak bekerja</div><div class="ps-r"><span id="isjR">--:-- – --:--</span></div></div>' +
    '<div class="rj-p"><div class="m">Geser dua gagang atau ketuk garis waktu: gagang kiri = mulai, gagang kanan = selesai. Bagian biru dianggap tidak bekerja.</div>' +
    '<div class="rj-st" id="isjSt"><div class="gt rj-gt"></div><div class="rj-bl" id="isjBl"></div><div class="rj-h" id="isjH"><i></i></div><div class="rj-h" id="isjH2"><i></i></div></div><div class="gt-ax" aria-hidden="true">' + ax + '</div>' +
    '<div class="rj-f"><div><div class="rj-fl">Mulai</div><div class="rj-fb"><button type="button" aria-label="Mulai lebih awal" onclick="isJamGeser(\'a\',-1)">‹</button><b id="isjFa">--:--</b><button type="button" aria-label="Mulai lebih lambat" onclick="isJamGeser(\'a\',1)">›</button></div></div>' +
    '<div><div class="rj-fl">Selesai</div><div class="rj-fb"><button type="button" aria-label="Selesai lebih awal" onclick="isJamGeser(\'b\',-1)">‹</button><b id="isjFb">--:--</b><button type="button" aria-label="Selesai lebih lambat" onclick="isJamGeser(\'b\',1)">›</button></div></div></div></div></div>';
  var dk = el('dlg') && el('dlg').firstElementChild; if (dk) { dk.style.position = 'relative'; dk.appendChild(sh); } else { document.body.appendChild(sh); }   // di dalam dialog, selebar dialog
  document.addEventListener('keydown', isJamEsc);
  sh.addEventListener('mousedown', function (e) { if (e.target === sh) { isJamTutup(); } });
  var st = el('isjSt');
  st.addEventListener('pointerdown', function (e) { e.preventDefault(); st.setPointerCapture(e.pointerId); var m = isJamMenit(e), da = Math.abs(m - IJ.a), db = Math.abs(m - IJ.b); IJ.seret = da < db ? 'a' : (da > db ? 'b' : (m < IJ.a ? 'a' : 'b')); isJamTitik(e); });
  st.addEventListener('pointermove', function (e) { if (IJ.seret) { isJamTitik(e); } });
  st.addEventListener('pointerup', function () { IJ.seret = ''; }); st.addEventListener('pointercancel', function () { IJ.seret = ''; });
  isJamSel();
}
function isJamEsc(e) { if (e.key === 'Escape') { e.preventDefault(); isJamTutup(); } }   // Esc pertama hanya menutup pemilih jam; dialog dijaga di 21-utilitas
function isJamTutup() { document.removeEventListener('keydown', isJamEsc); var s = el('isjSheet'); if (s) { if (typeof tutupAnim === 'function') { tutupAnim(s); } else { s.remove(); } } }
function isJamMenit(e) { var r = el('isjSt').getBoundingClientRect(); return IJ.lo + (e.clientX - r.left) / r.width * (IJ.hi - IJ.lo); }
function isJamAtur(h, m) { m = Math.round(m / 15) * 15; if (h === 'a') { IJ.a = Math.max(IJ.lo, Math.min(IJ.b - 15, m)); } else { IJ.b = Math.min(IJ.hi, Math.max(IJ.a + 15, m)); } isJamSel(); }
function isJamTitik(e) { isJamAtur(IJ.seret, isJamMenit(e)); }
function isJamGeser(h, n) { isJamAtur(h, (h === 'a' ? IJ.a : IJ.b) + n * 15); }
function isJamTeks(m) { return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + (m % 60)).slice(-2); }
function isJamSel() {
  var xa = (IJ.a - IJ.lo) / (IJ.hi - IJ.lo) * 100, xb = (IJ.b - IJ.lo) / (IJ.hi - IJ.lo) * 100; el('isjH').style.left = xa + '%'; el('isjH2').style.left = xb + '%';
  var b = el('isjBl'); b.style.left = xa + '%'; b.style.right = 'auto'; b.style.width = (xb - xa) + '%';
  el('isjR').textContent = isJamTeks(IJ.a) + ' – ' + isJamTeks(IJ.b); el('isjFa').textContent = isJamTeks(IJ.a); el('isjFb').textContent = isJamTeks(IJ.b);
}
function isJamSimpan() { el('isJam').value = isJamTeks(IJ.a); el('isJamS').value = isJamTeks(IJ.b); el('isJamTampil').textContent = isJamTeks(IJ.a) + ' – ' + isJamTeks(IJ.b); isJamTutup(); }
async function khAjukan() {
  var sebagian = el('khBagSebagian') && !el('khBagSebagian').hidden;
  if (sebagian) { return khIzinSebagianKirim(); }
  var b = el('khKirim'); if (b) { b.disabled = true; }
  var d = {dari: el('khDari').value, sampai: el('khSampai').value || el('khDari').value, jenis: el('khJenis').value, keterangan: el('khKet').value};
  var r = await tulisAman('tt_ajukan', d);
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') {
    tutupDlg(); khAjukanLokal(d, r.data || {}); khMuatTT();   // Index 730: baris pengajuan langsung tampil dari hasil simpan; dibaca senyap sesudahnya

    var x = r.data || {}, lewat = (x.dilewati || []).length;
    toastKh('Pengajuan terkirim untuk ' + (x.dibuat || 0) + ' hari kerja' + (lewat ? ' (' + lewat + ' hari dilewati karena bukan hari kerja)' : '') + '.');
    return;
  }
  var p = pesanHasil(r); khPesan('khGalat', p.teks); if (b) { b.disabled = false; }
}
async function khIzinSebagianKirim() {
  var b = el('khKirim'); if (b) { b.disabled = true; }
  var d = {tanggal: el('isTgl').value, jam_mulai: el('isJam').value, jam_selesai: el('isJamS').value, jenis: el('isJenis').value, keterangan: el('khKet').value};
  var r = await tulisAman('is_ajukan', d);
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); toastKh('Pengajuan izin sebagian hari terkirim. Menunggu pengesahan Staff.'); Object.keys(CA).forEach(function (k) { if (CA[k] && CA[k].a === 'kehadiran_bulan_saya') { CA[k].t = 0; } }); if (typeof ciBulanMuat === 'function' && el('ciBulan')) { ciBulanMuat(); } return; }
  var p = pesanHasil(r); khPesan('khGalat', p.teks); if (b) { b.disabled = false; }
}
var IS = {a: null};
async function isMuat() {   // Staff: daftar izin sebagian hari tim (Approval > Kehadiran)
  var w = el('khIS'); if (!w || !khStaff()) { return; }
  if (IS.a) { isGambar(); }
  var r = await ambil('is_antrean', {});
  if (!el('khIS') || r.kode_hasil !== 'OK') { return; }
  var tua = IS.a ? JSON.stringify([IS.a.menunggu, (IS.a.terbaru || []).slice(0, 15)]) : '', baru = JSON.stringify([r.data.menunggu, (r.data.terbaru || []).slice(0, 15)]);
  IS.a = r.data; if (baru !== tua) { isGambar(); }
}
function isBaris(x, nama) {
  var jn = {IZIN: 'Izin', SAKIT: 'Sakit', LAINNYA: 'Lainnya'}[x.jenis] || x.jenis;
  return '<div class="baris" style="cursor:default;gap:8px;flex-wrap:wrap"><div class="grow"><b>' + esc(khTgl(x.tanggal)) + '</b> · jam ' + esc(x.jam_mulai + (x.jam_selesai ? ' – ' + x.jam_selesai : ' – akhir hari')) + ' · ' + esc(jn) + (nama ? ' · ' + esc(x.wm_nama) : '') +
    (x.keterangan ? '<div class="m">' + esc(x.keterangan) + '</div>' : '') + (x.status === 'DITOLAK' && x.alasan_tolak ? '<div class="m">Alasan penolakan: ' + esc(x.alasan_tolak) + '</div>' : '') + '</div>' + khPill(x.status) + '</div>';
}
function isGambar() {
  var w = el('khIS'), a = IS.a; if (!w || !a) { return; }
  if (!a.menunggu.length && !(a.terbaru || []).length) { w.innerHTML = ''; return; }
  var h = '<div class="kartu"><h3 style="margin:0 0 4px">Izin sebagian hari · ' + esc(a.menunggu.length ? a.menunggu.length + ' menunggu keputusan' : 'tidak ada yang menunggu') + (a.menunggu.length ? ' <span class="pill p-wait" style="position:static">' + a.menunggu.length + '</span>' : '') + '</h3>' +
    '<p class="m">Anggota yang sudah Clock in tetapi harus meninggalkan pekerjaan di tengah hari. Hanya pencatatan: status Hadir dan nilai Attendance tidak berubah. Keputusan tidak dapat diubah lagi.</p></div>';
  var per = {}, urut = [];
  a.menunggu.forEach(function (x) { if (!per[x.wm_id]) { per[x.wm_id] = {nama: x.wm_nama, baris: []}; urut.push(x.wm_id); } per[x.wm_id].baris.push(x); });
  urut.forEach(function (id) {
    var g = per[id];
    h += '<div class="kartu"><b>' + esc(g.nama) + '</b>' + g.baris.map(function (x) {
      return '<label class="baris" style="gap:8px;align-items:flex-start;cursor:pointer"><input type="checkbox" style="width:auto;margin-top:4px" checked data-is="' + esc(id) + '" value="' + esc(x.id) + '"><span class="grow"><b>' + esc(khTgl(x.tanggal)) + '</b> · mulai ' + esc(x.jam_mulai) + ' · ' + esc({IZIN: 'Izin', SAKIT: 'Sakit', LAINNYA: 'Lainnya'}[x.jenis] || x.jenis) + (x.keterangan ? '<span class="m" style="display:block">' + esc(x.keterangan) + '</span>' : '') + '</span></label>';
    }).join('') + '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"><button onclick="isPutus(\'' + esc(id) + '\',\'SAH\')">Sahkan terpilih</button><button class="s" onclick="isPutus(\'' + esc(id) + '\',\'TOLAK\')">Tolak terpilih</button></div></div>';
  });
  if ((a.terbaru || []).length) { h += '<div class="kartu"><b>Keputusan terbaru</b>' + a.terbaru.slice(0, 15).map(function (x) { return isBaris(x, true); }).join('') + '</div>'; }
  w.innerHTML = h;
}
function isPutus(wm, kep) {
  var ids = Array.prototype.map.call(document.querySelectorAll('input[data-is="' + wm + '"]:checked'), function (c) { return c.value; });
  if (!ids.length) { toastKh('Pilih minimal satu pengajuan.'); return; }
  if (kep === 'TOLAK') {
    dlg('<h3>Tolak ' + ids.length + ' pengajuan</h3><p class="m">Keputusan tidak dapat diubah lagi.</p><label for="isAlasan">Alasan penolakan <span>*</span></label><textarea id="isAlasan" rows="2" maxlength="200"></textarea><div class="galat" id="isGalat"></div>' +
      '<button id="isKirim" onclick="isKirimPutus(\'' + esc(wm) + '\',\'TOLAK\')">Tolak</button> <button class="s" onclick="tutupDlg()">Batal</button>');
    return;
  }
  isKirimPutus(wm, 'SAH');
}
async function isKirimPutus(wm, kep) {
  var ids = Array.prototype.map.call(document.querySelectorAll('input[data-is="' + wm + '"]:checked'), function (c) { return c.value; }), b = el('isKirim'); if (b) { b.disabled = true; }
  var d = {ids: ids, keputusan: kep}; if (kep === 'TOLAK') { d.alasan = el('isAlasan').value; }
  var r = await tulisAman('is_putus', d);
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); toastKh(kep === 'SAH' ? 'Disahkan.' : 'Ditolak.'); isMuat(); return; }
  var p = pesanHasil(r);
  if (el('isGalat')) { khPesan('isGalat', p.teks); if (b) { b.disabled = false; } } else { toastKh(p.teks); if (r.kode_hasil === 'BERUBAH') { isMuat(); } }
}
function khAjukanLokal(d, x) {
  try {
    var t = KH.tt; if (!t || !t.daftar || !x.dibuat) { return; }
    var lw = {}; (x.dilewati || []).forEach(function (i) { lw[typeof i === 'string' ? i : (i && i.tanggal)] = 1; });
    var a = new Date(d.dari + 'T00:00:00Z'), z = new Date(d.sampai + 'T00:00:00Z'), baru = [];
    for (var c = a; c <= z && baru.length < 400; c = new Date(c.getTime() + 86400000)) { var iso = c.toISOString().slice(0, 10); if (!lw[iso]) { baru.push({tanggal: iso, jenis: d.jenis, keterangan: d.keterangan, status: 'MENUNGGU'}); } }
    if (baru.length !== x.dibuat) { return; }   // tidak cocok dengan hitungan server: tunggu data server saja
    t.daftar = baru.reverse().concat(t.daftar); khGambarTT();
  } catch (e) { }
}
function toastKh(teks) { var e = el('khKabar'); if (e) { e.textContent = teks; e.hidden = false; setTimeout(function () { if (e) { e.hidden = true; } }, 6000); } }
function khTerpilih(wm) { return Array.prototype.map.call(document.querySelectorAll('input[data-kh="' + wm + '"]:checked'), function (c) { return c.value; }); }
function khPutus(wm, kep) {
  var ids = khTerpilih(wm);
  if (!ids.length) { toastKh('Pilih minimal satu tanggal.'); return; }
  if (kep === 'TOLAK') {
    dlg('<h3>Tolak ' + ids.length + ' hari</h3><p class="m">Hari yang ditolak tetap wajib hadir kecuali ada Clock in. Keputusan tidak dapat diubah lagi.</p><label for="khAlasan">Alasan penolakan <span>*</span></label><textarea id="khAlasan" rows="2" maxlength="200"></textarea><div class="galat" id="khGalat"></div>' +
      '<button id="khKirim" onclick="khKirimPutus(\'' + esc(wm) + '\',\'TOLAK\')">Tolak</button> <button class="s" onclick="tutupDlg()">Batal</button>');
    return;
  }
  khKirimPutus(wm, 'SAH');
}
function khPutusLokal(ids, st, alasan) {   // Index 730: hasil simpan langsung diterapkan; server tetap penentu (dibaca senyap sesudahnya)
  var a = KH.antre; if (!a || !a.menunggu) { return; }
  var ada = {}, keluar = []; ids.forEach(function (i) { ada[i] = 1; });
  a.menunggu = a.menunggu.filter(function (x) { if (ada[x.id]) { keluar.push(Object.assign({}, x, {status: st, alasan_tolak: st === 'DITOLAK' ? (alasan || '') : x.alasan_tolak})); return false; } return true; });
  a.terbaru = keluar.concat(a.terbaru || []);
  try { khGambarTT(); } catch (e) { }
}
function khTtSig(d, staff) {   // tanda isi yang terlihat (urutan tidak dihitung)
  try {
    var u = function (a) { return (a || []).map(function (x) { return [x.id || '', x.tanggal, x.jenis, x.status, x.wm_id || '', x.keterangan || ''].join('|'); }).sort().join(';'); };
    return staff ? JSON.stringify([u(d.menunggu), u((d.terbaru || []).slice(0, 15)), JSON.stringify(d.perlu_pengganti || [])]) : u((d.daftar || []).slice(0, 30));
  } catch (e) { return Math.random() + ''; }
}
async function khKirimPutus(wm, kep) {
  var ids = khTerpilih(wm), b = el('khKirim'); if (b) { b.disabled = true; }
  var d = {ids: ids, keputusan: kep}; if (kep === 'TOLAK') { d.alasan = el('khAlasan').value; }
  var r = await tulisAman('tt_putus', d);
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); khPutusLokal(ids, (r.data && r.data.keputusan) || (kep === 'SAH' ? 'SAH' : 'DITOLAK'), d.alasan); khMuatTT(); toastKh(kep === 'SAH' ? 'Disahkan.' : 'Ditolak.'); return; }
  var p = pesanHasil(r);
  if (el('khGalat')) { khPesan('khGalat', p.teks); if (b) { b.disabled = false; } }
  else { toastKh(p.teks); if (r.kode_hasil === 'BERUBAH') { khMuatTT(); } }
}

/* ---------- Titik lokasi kerja ---------- */
async function khMuatTitik() {
  var w = el('khTitik'); if (!w) { return; }
  var ada = KH.titik && (khAdm() ? KH.titik.pemilik.id === KH.pemilik : true);
  if (ada) { khGambarTitik(); } else { w.innerHTML = skKartu('<div class="sk-hd" style="margin-bottom:6px"><div class="sk-g" style="flex:1;min-width:0">' + skB('42%', 20) + skB('78%', 12, ';margin:0') + '</div>' + skB('110px', 34, ';border-radius:17px') + '</div>' + skBaris2(3, '150px')); }
  var r = await ambil('titik_daftar', khData({}));
  if (!el('khTitik')) { return; }
  if (r.kode_hasil !== 'OK') { if (!ada) { el('khTitik').innerHTML = '<div class="kartu"><p class="m">' + esc((r.data && r.data.alasan) || r.kode_hasil) + '</p></div>'; } return; }
  var baru = JSON.stringify(r.data), tua = ada ? JSON.stringify(KH.titik) : '';
  KH.titik = r.data;
  if (baru !== tua || !ada) { khGambarTitik(); }
}
function khTautPeta(t) { return 'https://www.google.com/maps?q=' + encodeURIComponent(t.lintang + ',' + t.bujur); }
function khGambarTitik() {
  var w = el('khTitik'), d = KH.titik; if (!w || !d) { return; }
  var lgT = !!el('lgHadir');   // Web 1031
  var h = '<div class="kartu">' + (lgT ? '<div class="ar-jd"><h2>' + esc(tt('Titik lokasi kerja')) + '</h2><span class="pn-chip pn-k0">' + d.jumlah_aktif + '</span></div>' : '') + '<div class="baris" style="cursor:default;border:0;padding:0;gap:8px;flex-wrap:wrap"><div class="grow">' + (lgT ? '' : '<h3 style="margin:0">Titik lokasi kerja</h3>') + '<div class="m">' +
    esc(d.pemilik.nama) + ' · ' + d.jumlah_aktif + ' titik aktif. Clock in sah bila berada dalam radius salah satu titik aktif.</div></div>' +
    (d.kelola ? '<button onclick="khDlgTitik(\'\')">Tambah titik</button>' : '') + '</div>' +
    (d.staff_aktif ? '' : '<p class="m">Staff ini tidak aktif; daftar hanya dapat dibaca.</p>') +
    (d.titik.length ? '' : '<p class="m">Belum ada titik lokasi.</p>');
  d.titik.forEach(function (t) {
    h += '<div class="baris" style="cursor:default;gap:8px;flex-wrap:wrap"><div class="grow"><b>' + esc(t.nama) + '</b>' + (t.status === 'ACTIVE' ? '' : ' <span class="pill p-off" style="position:static">Nonaktif</span>') +
      '<div class="m">' + esc(khBentukTeks(t)) + ' · <a href="' + esc(khTautPeta(t)) + '" target="_blank" rel="noopener noreferrer">Buka di Google Maps</a></div></div>' +
      (d.kelola ? (t.status === 'ACTIVE' ? '<button class="s" onclick="khDlgTitik(\'' + esc(t.id) + '\')">Ubah</button> ' : '') +
        '<button class="s" onclick="khStatusTitik(\'' + esc(t.id) + '\',\'' + (t.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE') + '\')">' + (t.status === 'ACTIVE' ? 'Nonaktifkan' : 'Aktifkan') + '</button>' : '') + '</div>';
  });
  if (khAdm() && d.kelola) { h += '<div style="margin-top:10px"><button class="s" onclick="khDlgSalin()">Salin dari Staff lain</button></div>'; }
  w.innerHTML = h + '</div>';
}
var KH_BENTUK_NAMA = {LINGKARAN: 'Lingkaran', KOTAK: 'Persegi', POLIGON: 'Poligon'};   // Index 810 (CH-173): bentuk area lokasi kerja
function khBentukDari(t) { var b = String((t && t.bentuk) || '').toUpperCase(); return b === 'KOTAK' || b === 'POLIGON' ? b : 'LINGKARAN'; }
function khPolyParse(s) { return String(s || '').split(';').filter(function (x) { return x.trim() !== ''; }).map(function (x) { var p = x.split(','); return [Number(p[0]), Number(p[1])]; }); }
function khPolyTulis(v) { return v.map(function (q) { return q[0].toFixed(6) + ',' + q[1].toFixed(6); }).join(';'); }
function khPusatPoligon(v) {   // Index 838: titik tengah LUAS area (bukan rata-rata sudut); bila luas nol, pakai rata-rata sudut
  var n = v.length, s2 = 0, cx = 0, cy = 0;
  for (var i = 0; i < n; i++) { var p = v[i], q = v[(i + 1) % n], cr = p[1] * q[0] - q[1] * p[0]; s2 += cr; cx += (p[1] + q[1]) * cr; cy += (p[0] + q[0]) * cr; }
  if (Math.abs(s2) < 1e-14) { var a = 0, o = 0; v.forEach(function (x) { a += x[0]; o += x[1]; }); return [a / n, o / n]; }
  return [cy / (3 * s2), cx / (3 * s2)];
}
function khLuasPoligon(v) { if (v.length < 3) { return 0; } var kx = 111320 * Math.cos(v[0][0] * Math.PI / 180), ky = 110574, s = 0; for (var i = 0; i < v.length; i++) { var a = v[i], b = v[(i + 1) % v.length]; s += (a[1] * kx) * (b[0] * ky) - (b[1] * kx) * (a[0] * ky); } return Math.abs(s) / 2; }
function khLuasTeks(m2) { return m2 >= 10000 ? (m2 / 10000).toFixed(1) + ' ha' : Math.round(m2) + ' m²'; }
function khPolyCek(v) {   // null bila valid; pesan bila tidak (server tetap memeriksa ulang)
  if (v.length < 3) { return 'Poligon perlu minimal 3 sudut.'; }
  if (v.length > 50) { return 'Poligon maksimal 50 sudut.'; }
  var n = v.length;
  var sg = function (a, b, c) { return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); };
  var potong = function (p1, p2, p3, p4) { var d1 = sg(p3, p4, p1), d2 = sg(p3, p4, p2), d3 = sg(p1, p2, p3), d4 = sg(p1, p2, p4); return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0)); };
  for (var i = 0; i < n; i++) { for (var j = i + 1; j < n; j++) { if (j === i + 1 || (i === 0 && j === n - 1)) { continue; } if (potong(v[i], v[(i + 1) % n], v[j], v[(j + 1) % n])) { return 'Garis poligon berpotongan. Atur ulang urutan sudut.'; } } }
  return null;
}
function khBentukTeks(t) {
  var b = khBentukDari(t), r = Number(t.radius_m) || 0;
  if (b === 'KOTAK') { return 'Persegi, sisi ' + (r * 2) + ' m'; }
  if (b === 'POLIGON') { var v = khPolyParse(t.poligon); return 'Poligon ' + v.length + ' sudut, luas sekitar ' + khLuasTeks(khLuasPoligon(v)); }
  return 'Lingkaran, radius ' + r + ' m';
}
function khDlgTitik(id) {
  var t = id ? KH.titik.titik.filter(function (x) { return x.id === id; })[0] : null;
  var b0 = t ? khBentukDari(t) : 'LINGKARAN';
  var rd = ['LINGKARAN', 'KOTAK', 'POLIGON'].map(function (x) { return '<label class="tk-rd"><input type="radio" name="khBentuk" value="' + x + '"' + (x === b0 ? ' checked' : '') + ' onchange="khBentukPilih(this.value)"> <span>' + KH_BENTUK_NAMA[x] + '</span></label>'; }).join('');
  var tampil = function (x) { return x ? '' : ' style="display:none"'; };
  var radiusAwal = t && b0 === 'LINGKARAN' ? t.radius_m : KH.titik.radius_awal;
  var sisiAwal = t && b0 === 'KOTAK' ? (Number(t.radius_m) || 0) * 2 : KH.titik.radius_awal * 2;
  dlg('<h3>' + (t ? 'Ubah titik lokasi' : 'Tambah titik lokasi') + '</h3>' +
    '<label for="khNama">Nama titik</label><input id="khNama" maxlength="100" value="' + esc(t ? t.nama : '') + '" placeholder="Mis. Kantor Pusat">' +
    '<div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px 12px"><label style="margin:0">Bentuk area</label><div class="tk-rg" style="display:flex;flex-wrap:wrap;gap:12px">' + rd + '</div></div>' +
    '<div id="khBlkKoor"' + tampil(true) + '><label for="khKoor">Koordinat</label><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><input id="khKoor" inputmode="decimal" style="flex:1 1 180px;min-width:0" value="' + esc(t ? t.lintang + ', ' + t.bujur : '') + '" placeholder="-6.200000, 106.816666" oninput="khKoorPeta()"><button class="s" type="button" onclick="khPakaiLokasi()">Pakai lokasi saya sekarang</button></div>' +
    '<div class="m">Di Google Maps, tekan lama pada titiknya lalu salin angka koordinatnya dan tempel di sini. Lintang dan bujur dipisah koma.</div>' +
    '</div>' +
    '<div id="khBlkLing"' + tampil(b0 === 'LINGKARAN') + '><label for="khRadius">Radius (meter)</label><input id="khRadius" type="number" min="1" max="5000" step="1" oninput="khPetaRadius()" value="' + esc(radiusAwal) + '"></div>' +
    '<div id="khBlkKotak"' + tampil(b0 === 'KOTAK') + '><label for="khSisi">Sisi persegi (meter)</label><input id="khSisi" type="number" min="2" max="10000" step="1" oninput="khPetaGambar()" value="' + esc(sisiAwal) + '"></div>' +
    '<div id="khBlkPoli"' + tampil(b0 === 'POLIGON') + '><div class="m" id="khPolyInfo"></div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:6px 0"><button class="s" type="button" onclick="khPolyHapus()">Hapus semua sudut</button><button class="s" type="button" onclick="khAcuanReset()">Reset titik acuan ke tengah</button></div>' +   // Index 833
    '<div class="m">Klik peta untuk menambah sudut, seret penanda untuk menggeser. Minimal 3, maksimal 50 sudut.</div></div>' +
    '<div class="kh-peta-w"><div id="khPeta" class="kh-peta"></div><button class="kh-saya" type="button" title="Lokasi saya" aria-label="Lokasi saya" onclick="khPetaSaya()"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg></button></div>' +
    '<div id="khKonf" class="kartu" style="display:none;margin:8px 0"></div>' +
    '<div class="galat" id="khGalat"></div><button id="khKirim" onclick="khSimpanTitik(\'' + esc(id) + '\')">Simpan</button> <button class="s" onclick="tutupDlg()">Batal</button>');
  khPetaMuat(t).catch(function () {});
}
function khBentukPilih(b) {   // ganti bentuk di dialog: atur bagian isian dan gambar ulang peta
  var P = KH_PK; if (!P) { return; }
  P.bentuk = b;
  el('khBlkKoor').style.display = '';
  el('khBlkLing').style.display = b === 'LINGKARAN' ? '' : 'none';
  el('khBlkKotak').style.display = b === 'KOTAK' ? '' : 'none';
  el('khBlkPoli').style.display = b === 'POLIGON' ? '' : 'none';
  if (el('khKonf')) { el('khKonf').style.display = 'none'; }
  /* Index 827: titik acuan poligon (pin) dikelola di khPetaGambar */
  else if (P.pusat) { khPetaTaruh(P.pusat.lat, P.pusat.lng, true); }
  else if (P.verts.length) { var c = khPusatPoligon(P.verts); khPetaTaruh(c[0], c[1], true); }
  else { var ce = P.m.getCenter(); khPetaTaruh(ce.lat, ce.lng, true); }
  khPetaGambar(); khPolyInfo();
}
function khPolyInfo() {
  var P = KH_PK, w = el('khPolyInfo'); if (!w || !P) { return; }
  var n = P.verts.length, err = n >= 3 ? khPolyCek(P.verts) : null;
  w.textContent = n + ' sudut' + (n < 3 ? ' (minimal 3)' : ' · luas sekitar ' + khLuasTeks(khLuasPoligon(P.verts))) + (err ? ' · ' + err : '');
}
function khPolyHapus() { if (KH_PK) { KH_PK.verts = []; khPetaGambar(); khPolyInfo(); } }
var KH_PK = null;
var KH_KUNCI = null;   // Index 807: kunci dan izin peta untuk Staff (dari peta_kunci_lihat; baca saja)
function khPetaCss() {
  if (el('khPetaCss')) { return; }
  var c = document.createElement('style'); c.id = 'khPetaCss';
  c.textContent = '.kh-peta-w{position:relative;margin:6px 0}.kh-peta{height:260px;border-radius:14px;overflow:hidden;background:var(--bg2)}@media(min-width:900px){.kh-peta{height:340px}}.kh-peta .leaflet-container{height:100%;width:100%}.kh-saya{position:absolute;top:10px;right:10px;z-index:500;width:40px;height:40px;border-radius:50%;border:0;background:var(--solid);color:var(--b);box-shadow:0 2px 8px rgba(0,0,0,.2);cursor:pointer;display:grid;place-items:center;padding:0}';
  c.textContent += '.kh-sudut-w{background:none;border:0}.kh-sudut{display:flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:50%;background:var(--b);color:var(--onb);font-size:11px;font-weight:700;box-shadow:0 1px 3px var(--shadow2)}';
  document.head.appendChild(c);
}
var PETA_JENIS = 'satelit';   // Index 823: pilihan pengguna (satelit / jalan) berlaku untuk dialog dan Clock-in
var PETA_JALAN_SVG = '<svg width="46" height="46" viewBox="0 0 46 46"><rect width="46" height="46" fill="#ece8dd"/><path d="M0 14H46M0 32H46M14 0V46M34 0V46" stroke="#fff" stroke-width="3"/><path d="M0 24Q20 8 46 28" stroke="#f3cf6b" stroke-width="2" fill="none"/></svg>';
var PETA_SAT_SVG = '<svg width="46" height="46" viewBox="0 0 46 46"><rect width="46" height="46" fill="#3f6b3a"/><rect x="3" y="4" width="16" height="12" fill="#5d8a4e"/><rect x="25" y="7" width="18" height="14" fill="#6b5a3a"/><rect x="6" y="28" width="20" height="14" fill="#4d7d43"/><rect x="30" y="27" width="14" height="16" fill="#2f5a2a"/></svg>';
function petaCss() {   // Index 823: atribusi satu baris, dan posisi tombol silang dialog
  if (document.getElementById('petaCssX')) { return; }
  var st = document.createElement('style'); st.id = 'petaCssX';
  st.textContent = '.leaflet-control-attribution{white-space:nowrap;font-size:10px}.leaflet-control-attribution .leaflet-attribution-flag{display:none!important}.dlg>div>.dlg-x{position:absolute!important;float:none!important;top:14px!important;right:14px!important;margin:0!important}';
  document.head.appendChild(st);
}
function petaTampilkan(j) {   // Index 823: terapkan jenis peta ke semua lapisan satelit (dialog dan Clock-in)
  PETA_JENIS = j;
  [KH_PK, CI_PT].forEach(function (P) { (P && P.sats || []).forEach(function (x) { if (x) { x.setOpacity(j === 'satelit' ? 1 : 0); } }); });
  petaTombolGambar();
}
function petaTombolGambar() {   // ikon dan label tombol mengikuti pilihan saat ini
  var sat = PETA_JENIS === 'satelit';
  document.querySelectorAll('.pt-tombol').forEach(function (d) {
    var ik = d.querySelector('.pt-ik'), lb = d.querySelector('.pt-lb');
    if (ik) { ik.innerHTML = sat ? PETA_JALAN_SVG : PETA_SAT_SVG; }
    if (lb) { lb.textContent = sat ? 'Peta' : 'Satelit'; }
  });
}
function petaKontrol(L, m) {   // Index 823: tombol jenis peta gaya Google Maps, di atas logo Google
  var K = L.Control.extend({
    options: {position: 'bottomleft'},
    onAdd: function () {
      var d = L.DomUtil.create('div', 'pt-tombol');
      d.style.marginBottom = '34px';
      d.innerHTML = '<button type="button" title="Ganti jenis peta" style="all:unset;cursor:pointer;display:flex;flex-direction:column;align-items:center;background:#fff;border-radius:10px;padding:3px;box-shadow:0 1px 5px rgba(0,0,0,.35)"><span class="pt-ik" style="width:46px;height:46px;border-radius:8px;overflow:hidden;display:block"></span><span class="pt-lb" style="font:600 11px system-ui,sans-serif;color:#222;padding:2px 0 1px;text-align:center"></span></button>';
      L.DomEvent.disableClickPropagation(d);
      d.querySelector('button').addEventListener('click', function (e) { e.preventDefault(); petaTampilkan(PETA_JENIS === 'satelit' ? 'jalan' : 'satelit'); });
      return d;
    }
  });
  new K().addTo(m);
  petaCss();
  petaTombolGambar();
}
async function khGoogleGanti(L, m, alas) {   // Index 821: Google roadmap dulu, lalu Google satelit memudar masuk; Esri hanya bila Google tidak bisa dipakai
  var g = false;
  try { await khKunciAmbil(); g = await khGoogleIzin(); } catch (e) { g = false; }
  if (!KH_PK || KH_PK.m !== m) { return; }
  if (g && L.gridLayer && L.gridLayer.googleMutant) {
    var k = L.gridLayer.googleMutant({type: 'roadmap', maxZoom: 20});
    ciGoogleMuncul(k, alas, m);
    k.addTo(m); k.setZIndex(1);
    if (KH_PK) { KH_PK.sats = [ciGmSatelit(L, m)]; petaTampilkan(PETA_JENIS); }
  } else {
    if (KH_PK) { KH_PK.sats = [ciSatelitMuncul(L, m)]; petaTampilkan(PETA_JENIS); }
  }
}
async function khPetaMuat(t) {   // Index 806: peta pemilih titik di dialog. Satu instance peta dipakai ulang (tidak dibuat tiap dialog dibuka)
  var host = el('khPeta'); if (!host) { return; }
  khPetaCss();
  var L = await ciLeaflet();
  if (!el('khPeta')) { return; }
  if (!L) { host.innerHTML = '<div class="m">Peta tidak dapat dimuat. Isi koordinat secara manual.</div>'; return; }
  if (!KH_PK) {   // Index 817: peta dibuat langsung dengan peta jalan; Google dimuat di latar lalu memudar masuk
    var node = document.createElement('div');
    var m = L.map(node, {zoomControl: true, attributionControl: true, zoomSnap: 0.25});   // Index 842: samakan dengan Clock in agar pas-kan tidak turun satu tingkat
    var alasK = ciAlasJalan(L, m);
    KH_PK = {L: L, m: m, node: node, pin: null, lingkaran: null, saya: null, akurasi: null};
    m.setView([-2.5, 118], 5);
    petaKontrol(L, m);
    khGoogleGanti(L, m, alasK);   // Index 817: Google menyusul di latar
    m.on('dragstart', function () { if (KH_PK) { KH_PK.bebas = true; } });   // Index 839
    ['wheel', 'dblclick', 'touchstart'].forEach(function (ev) { node.addEventListener(ev, function () { if (KH_PK) { KH_PK.bebas = true; } }, {passive: true}); });
    m.on('click', function (e) { var P = KH_PK; if (P && P.bentuk === 'POLIGON') { if (P.verts.length >= 50) { khPesan('khGalat', 'Poligon maksimal 50 sudut.'); return; } var dekat = P.verts.some(function (q) { var a = P.m.latLngToContainerPoint(q), b = P.m.latLngToContainerPoint(e.latlng); return Math.abs(a.x - b.x) < 14 && Math.abs(a.y - b.y) < 14; }); if (dekat) { return; } P.verts.push([e.latlng.lat, e.latlng.lng]); khPetaGambar(); khPolyInfo(); return; } khPetaTaruh(e.latlng.lat, e.latlng.lng, true); });
  }
  host.innerHTML = ''; host.appendChild(KH_PK.node);
  [60, 320, 700, 1100, 1800, 3000, 4500].forEach(function (ms) {   // Index 841: ikut menunggu peta Google selesai dimuat   // Index 839: pas-kan ulang setelah dialog selesai membesar; berhenti bila pengguna sudah menggeser/zoom
    setTimeout(function () { var P = KH_PK; if (!P || P.bebas) { return; } try { P.m.invalidateSize(); } catch (e) {} khPasKan(); }, ms);
  });
  khPetaReset_(KH_PK);
  khRefGambar(t ? t.id : null);   // Index 829: area dan titik kerja lain sebagai acuan
  KH_PK.dlgSiap = true;
  KH_PK.bentuk = t ? khBentukDari(t) : 'LINGKARAN';
  if (KH_PK.bentuk === 'POLIGON') {
    KH_PK.verts = khPolyParse(t.poligon);
    if (t.lintang != null && t.bujur != null && t.lintang !== '' && isFinite(Number(t.lintang)) && isFinite(Number(t.bujur))) { KH_PK.pusat = {lat: Number(t.lintang), lng: Number(t.bujur)}; var cen = KH_PK.verts.length >= 3 ? khPusatPoligon(KH_PK.verts) : null; KH_PK.acuanManual = !cen || Math.abs(cen[0] - KH_PK.pusat.lat) > 0.00001 || Math.abs(cen[1] - KH_PK.pusat.lng) > 0.00001; }   // Index 828/833: titik tersimpan = manual bila berbeda dari centroid
    // Index 832: pemasangan batas dilakukan khPasKan setelah ukuran peta final
    khPetaGambar(); khPolyInfo();
    return;
  }
  var pos = t ? {lintang: t.lintang, bujur: t.bujur} : khParseKoor(el('khKoor') ? el('khKoor').value : '');
  if (pos) { khPetaTaruh(pos.lintang, pos.bujur, false, KH_PK.refB ? 0 : 16); }   // Index 830
  khPetaGambar(); khPolyInfo();
}
async function khKunciAmbil() {   // Index 807: Staff tidak memuat ci_lihat, jadi kunci dan izin dibaca lewat peta_kunci_lihat (baca saja; tidak menambah kuota)
  if ((CI.d && CI.d.peta_kunci) || KH_KUNCI) { return; }
  try {
    var r = await ambil('peta_kunci_lihat', {}, {langsung: true, batasMs: 6000});
    if (r && r.kode_hasil === 'OK' && r.data) { KH_KUNCI = {kunci: String(r.data.peta_kunci || ''), boleh: r.data.peta_boleh === true}; }
  } catch (e) {}
}
async function khGoogleIzin() {   // Index 807: skrip Google dimuat hanya bila peta_izin mengizinkan (kuota dicatat dulu, tanpa pemuatan diam-diam)
  var kunci = ciKunciPeta();
  var boleh = CI.d ? CI.d.peta_boleh === true : !!(KH_KUNCI && KH_KUNCI.boleh);
  if (!kunci || !boleh || CI_GM.gagal) { return false; }
  var r = null;
  try { r = await ambil('peta_izin', {}, {langsung: true, batasMs: 11000, tanpaUlang: true}); } catch (e) { r = null; }
  if (!(r && r.kode_hasil === 'OK' && r.data && r.data.izin === true)) { return false; }
  return ciGoogle();
}
function khPetaReset_(P) {   // kosongkan gambar dan keadaan untuk dialog yang baru dibuka (satu peta dipakai ulang)
  if (P.pin) { P.m.removeLayer(P.pin); }
  P.pin = null; P.pusat = null; P.acuanManual = false; P.bebas = false;   // Index 833; 839
  [P.lingkaran, P.kotak, P.poli].forEach(function (x) { if (x) { P.m.removeLayer(x); } });
  P.lingkaran = null; P.kotak = null; P.poli = null;
  (P.vmark || []).forEach(function (x) { P.m.removeLayer(x); });
  P.vmark = []; P.verts = []; P.bentuk = 'LINGKARAN';
  if (P.refl) { try { P.refl.clearLayers(); } catch (e) {} }   // Index 829
}
(function () { var g = document.createElement('style'); g.textContent = '.kh-ref-nm{background:#fff;color:#111;border:2px solid #f59e0b;border-radius:6px;font-weight:700;font-size:12px;padding:2px 6px;box-shadow:0 1px 4px rgba(0,0,0,.35)}.kh-ref-nm::before{border-top-color:#f59e0b}'; document.head.appendChild(g); })();
function khPasKan() {   // Index 832: pas-kan peta ke semua titik tersimpan + bentuk yang sedang diedit (dipanggil setelah ukuran peta final)
  var P = KH_PK; if (!P || !P.m || !P.L || !P.dlgSiap) { return; }
  var b = P.refB ? P.L.latLngBounds(P.refB.getSouthWest(), P.refB.getNorthEast()) : null;
  (P.verts || []).forEach(function (q) { b = b ? b.extend(q) : P.L.latLngBounds([q, q]); });
  if (P.pusat) { var c = [P.pusat.lat, P.pusat.lng]; b = b ? b.extend(c) : P.L.latLngBounds([c, c]); }
  if (b && b.isValid()) { P.m.fitBounds(b, {padding: [28, 28], maxZoom: 17, animate: false}); }
}
function khAcuanReset() {   // Index 833: kembalikan titik acuan ke centroid bentuk saat ini
  var P = KH_PK; if (!P) { return; }
  P.acuanManual = false; P.pusat = null; khPetaGambar(); khPolyInfo();
}
function khRefLabelAtur() {   // Index 836: nama di atas titik; pindah ke kanan hanya bila menabrak titik atau nama lain
  var P = KH_PK; if (!P || !P.refTt) { return; }
  function kot(el) { return el ? el.getBoundingClientRect() : null; }
  function tabrak(a, b) { return a && b && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top; }
  function setArah(r, dir) {
    if (r.arah === dir) { return; }
    r.tt.unbindTooltip();
    r.tt.bindTooltip(r.nama, {permanent: true, direction: dir, className: 'kh-ref-nm', offset: dir === 'top' ? [0, -8] : [10, 0]});
    r.arah = dir;
  }
  P.refTt.forEach(function (r) { if (r.nama) { setArah(r, 'top'); } });
  P.refTt.forEach(function (r) {
    if (!r.nama) { return; }
    var tt = r.tt.getTooltip(), lab = tt ? kot(tt.getElement()) : null;
    if (!lab || !lab.width) { return; }
    var kena = P.refTt.some(function (o) {
      if (o.tt === r.tt) { return false; }
      if (tabrak(lab, kot(o.tt.getElement()))) { return true; }
      var ot = o.nama ? o.tt.getTooltip() : null;
      return !!(ot && tabrak(lab, kot(ot.getElement())));
    });
    if (kena) { setArah(r, 'right'); }
  });
}
function khRefGambar(idKecuali) {   // Index 829: area titik kerja yang sudah tersimpan (abu-abu, tidak bisa diklik) sebagai acuan
  var P = KH_PK; if (!P || !P.L) { return; }
  if (!P.refl) { P.refl = P.L.layerGroup().addTo(P.m); P.m.on('moveend zoomend', khRefLabelAtur); }   // Index 836
  P.refl.clearLayers(); P.refTt = [];
  var daftar = (KH.titik && KH.titik.titik) || [], batas = null;
  daftar.forEach(function (x) {
    if (x.lintang == null || x.bujur == null || x.lintang === '' || x.bujur === '') { return; }
    var rd = (Number(x.radius_m) || 30) / 111320;
    var sudut = [[Number(x.lintang) - rd, Number(x.bujur) - rd], [Number(x.lintang) + rd, Number(x.bujur) + rd]];
    batas = batas ? batas.extend(sudut[0]).extend(sudut[1]) : P.L.latLngBounds(sudut);
    if (x.bentuk && String(x.bentuk).toUpperCase() === 'POLIGON') { khPolyParse(x.poligon).forEach(function (q) { batas.extend(q); }); }
    if (idKecuali && x.id === idKecuali) { return; }
    var lyr = ciBentukGambar(P.L, x);
    lyr.setStyle({color: '#f59e0b', fillColor: '#f59e0b', fillOpacity: 0.22, weight: 3, dashArray: null, className: ''});   // Index 831: lebih kontras di atas satelit
    lyr.options.interactive = false;
    lyr.addTo(P.refl);
    var tt = P.L.circleMarker([x.lintang, x.bujur], {radius: 7, color: '#ffffff', fillColor: '#f59e0b', fillOpacity: 1, weight: 2, interactive: false});
    if (x.nama) { tt.bindTooltip(esc(x.nama), {permanent: true, direction: 'top', className: 'kh-ref-nm', offset: [0, -8]}); }
    tt.addTo(P.refl);
    P.refTt.push({tt: tt, nama: x.nama ? esc(x.nama) : '', arah: 'top'});
  });
  P.refB = batas;   // Index 830: batas semua titik tersimpan (dipas-kan oleh khPasKan)
  setTimeout(khRefLabelAtur, 350); setTimeout(khRefLabelAtur, 900);   // Index 836
}
function khPetaGambar() {   // gambar ulang bentuk sesuai keadaan dialog (lingkaran, kotak, atau poligon + penanda sudut)
  var P = KH_PK; if (!P) { return; }
  var b = P.bentuk || 'LINGKARAN';
  [P.lingkaran, P.kotak, P.poli].forEach(function (x) { if (x) { P.m.removeLayer(x); } });
  P.lingkaran = null; P.kotak = null; P.poli = null;
  (P.vmark || []).forEach(function (x) { P.m.removeLayer(x); }); P.vmark = [];
  var st = {color: '#0e7c7b', weight: 2, fillOpacity: 0.12};
  if (b === 'LINGKARAN' && P.pusat) { P.lingkaran = P.L.circle([P.pusat.lat, P.pusat.lng], Object.assign({radius: Number(el('khRadius') ? el('khRadius').value : 0) || 70}, st)).addTo(P.m); }
  if (b === 'KOTAK' && P.pusat) {
    var h = (Number(el('khSisi') ? el('khSisi').value : 0) || 0) / 2, c = P.pusat;
    if (h > 0) { var dl = h / 110574, dg = h / (111320 * Math.cos(c.lat * Math.PI / 180)); P.kotak = P.L.rectangle([[c.lat - dl, c.lng - dg], [c.lat + dl, c.lng + dg]], st).addTo(P.m); }
  }
  if (b === 'POLIGON') {
    if (P.verts.length >= 2) { P.poli = P.L.polygon(P.verts, st).addTo(P.m); }
    P.verts.forEach(function (q, i) {
      var mk = P.L.marker(q, {draggable: true, icon: P.L.divIcon({className: 'kh-sudut-w', html: '<span class="kh-sudut">' + (i + 1) + '</span>', iconSize: [22, 22], iconAnchor: [11, 11]})}).addTo(P.m);
      mk.on('drag', function () { var g = mk.getLatLng(); P.verts[i] = [g.lat, g.lng]; if (P.poli) { P.poli.setLatLngs(P.verts); } });
      mk.on('dragend', function () { khPetaGambar(); khPolyInfo(); });
      mk.on('click', function (ev) { P.L.DomEvent.stopPropagation(ev); if (P.verts[i]) { P.verts.splice(i, 1); khPetaGambar(); khPolyInfo(); } });   // Index 813: klik sudut = hapus sudut itu
      P.vmark.push(mk);
    });
  }
  if (b === 'POLIGON') {   // Index 827: titik acuan (pin) poligon harus di dalam area; jarak Clock in dihitung dari titik ini
    if (P.verts.length >= 3 && (!P.pusat || !P.acuanManual)) { var pc0 = khPusatPoligon(P.verts); P.pusat = {lat: pc0[0], lng: pc0[1]}; }   // Index 833: mengikuti bentuk sampai ditentukan manual
    if (P.pusat) {
      var ll0 = [P.pusat.lat, P.pusat.lng];
      if (!P.pin) { P.pin = P.L.marker(ll0, {draggable: true}).addTo(P.m); P.pin.on('dragend', function () { if (P.bentuk === 'POLIGON') { P.acuanManual = true; } var q = P.pin.getLatLng(); khPetaTaruh(q.lat, q.lng, true); }); }
      else { P.pin.setLatLng(ll0); }
      if (P.verts.length >= 3 && !khDalamPoli(ll0, P.verts)) { khPesan('khGalat', 'Titik acuan berada di luar area poligon. Geser pin ke dalam area.'); }
      else if (el('khGalat') && /luar area poligon/.test(el('khGalat').textContent)) { khPesan('khGalat', ''); }
      if (el('khKoor') && document.activeElement !== el('khKoor')) { el('khKoor').value = ll0[0].toFixed(6) + ', ' + ll0[1].toFixed(6); }
    } else if (P.pin) { P.m.removeLayer(P.pin); P.pin = null; }
  }
}
function khDalamPoli(ll, v) {   // Index 827: titik ll di dalam poligon v ([[lat,lng],...])
  var x = ll[1], y = ll[0], d = false;
  for (var i = 0, j = v.length - 1; i < v.length; j = i++) { var yi = v[i][0], xi = v[i][1], yj = v[j][0], xj = v[j][1]; if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) { d = !d; } }
  return d;
}
function khPetaTaruh(lat, lng, isiKoor, zoom) {   // pindahkan pusat; untuk lingkaran dan kotak, penanda dan bentuk ikut pindah
  var P = KH_PK; if (!P) { return; }
  P.pusat = {lat: Number(lat), lng: Number(lng)};
  if (P.bentuk === 'POLIGON') { if (isiKoor && el('khKoor')) { el('khKoor').value = lat.toFixed ? Number(lat).toFixed(6) + ', ' + Number(lng).toFixed(6) : lat + ', ' + lng; } khPetaGambar(); if (zoom) { P.m.setView([P.pusat.lat, P.pusat.lng], zoom); } return; }
  var ll = [P.pusat.lat, P.pusat.lng];
  if (!P.pin) { P.pin = P.L.marker(ll, {draggable: true}).addTo(P.m); P.pin.on('dragend', function () { if (P.bentuk === 'POLIGON') { P.acuanManual = true; } var q = P.pin.getLatLng(); khPetaTaruh(q.lat, q.lng, true); }); }
  else { P.pin.setLatLng(ll); }
  khPetaGambar();
  if (zoom) { P.m.setView(ll, zoom); }
  if (isiKoor && el('khKoor')) { el('khKoor').value = ll[0].toFixed(6) + ', ' + ll[1].toFixed(6); }
}
function khKoorPeta() {   // kolom koordinat diketik / ditempel: pindahkan penanda
  var k = khParseKoor(el('khKoor') ? el('khKoor').value : ''); if (k && KH_PK) { if (KH_PK.bentuk === 'POLIGON') { KH_PK.acuanManual = true; } khPetaTaruh(k.lintang, k.bujur, false); }
}
function khPetaRadius() { khPetaGambar(); }
function khPetaSaya() {   // ikon lokasi saya: geser tampilan peta ke posisi pengguna (penanda titik lokasi tidak ikut pindah)
  if (!navigator.geolocation) { khPesan('khGalat', 'Peramban ini tidak dapat membaca lokasi.'); return; }
  if (!KH_PK) { return; }
  navigator.geolocation.getCurrentPosition(function (p) {
    var P = KH_PK, ll = [p.coords.latitude, p.coords.longitude], acc = p.coords.accuracy || 0;
    if (!P.saya) { P.saya = P.L.circleMarker(ll, {radius: 7, color: '#fff', weight: 2, fillColor: '#1a73e8', fillOpacity: 1}).addTo(P.m); P.akurasi = P.L.circle(ll, {radius: acc, weight: 1, color: '#1a73e8', fillOpacity: 0.08}).addTo(P.m); }
    else { P.saya.setLatLng(ll); P.akurasi.setLatLng(ll); P.akurasi.setRadius(acc); }
    P.m.setView(ll, 17);
    khPesan('khGalat', 'Lokasi kamu (akurasi sekitar ' + Math.round(acc) + ' m). Klik peta atau seret penanda untuk memilih titik.');
  }, function () { khPesan('khGalat', 'Lokasi tidak dapat dibaca (izin ditolak atau tidak tersedia).'); }, {enableHighAccuracy: true, timeout: 15000});
}
function khPakaiLokasi() {
  if (KH_PK && KH_PK.bentuk === 'POLIGON') { KH_PK.acuanManual = true; }   // Index 833
  if (!navigator.geolocation) { khPesan('khGalat', 'Peramban ini tidak dapat membaca lokasi. Tempel koordinat dari Google Maps.'); return; }
  khPesan('khGalat', 'Membaca lokasi…');
  navigator.geolocation.getCurrentPosition(function (p) {
    el('khKoor').value = p.coords.latitude.toFixed(6) + ', ' + p.coords.longitude.toFixed(6); khPesan('khGalat', ''); khKoorPeta();
  }, function () { khPesan('khGalat', 'Lokasi tidak dapat dibaca (izin ditolak atau tidak tersedia). Tempel koordinat dari Google Maps.'); }, {enableHighAccuracy: true, timeout: 15000});
}
function khParseKoor(s) {
  var m = String(s || '').replace(/[()]/g, ' ').trim().match(/^(-?\d+(?:[.,]\d+)?)\s*[,;\s]\s*(-?\d+(?:[.,]\d+)?)$/);
  if (!m) { return null; }
  return {lintang: m[1].replace(',', '.'), bujur: m[2].replace(',', '.')};
}
async function khSimpanTitik(id) {
  var P = KH_PK, bentuk = (P && P.bentuk) || 'LINGKARAN', b = el('khKirim');
  var t = id ? KH.titik.titik.filter(function (x) { return x.id === id; })[0] : null;
  var o = {nama: el('khNama').value, bentuk: bentuk};
  if (bentuk === 'POLIGON') {
    var galat = khPolyCek(P.verts); if (galat) { khPesan('khGalat', galat); return; }
    var pu = khPusatPoligon(P.verts), ac = P.pusat ? [P.pusat.lat, P.pusat.lng] : pu; if (!khDalamPoli(ac, P.verts)) { khPesan('khGalat', 'Titik acuan harus berada di dalam area poligon. Geser pin ke dalam area.'); return; } o.lintang = ac[0].toFixed(6); o.bujur = ac[1].toFixed(6); o.poligon = khPolyTulis(P.verts); o.radius_m = String(Math.max(1, Math.min(5000, Math.round(Math.sqrt(khLuasPoligon(P.verts) / Math.PI)))));
  } else {
    var k = khParseKoor(el('khKoor').value);
    if (!k) { khPesan('khGalat', 'Koordinat tidak dikenali. Contoh: -6.200000, 106.816666'); return; }
    o.lintang = k.lintang; o.bujur = k.bujur;
    if (bentuk === 'KOTAK') { var sisi = Number(el('khSisi').value); if (!(sisi >= 2)) { khPesan('khGalat', 'Sisi persegi minimal 2 meter.'); return; } o.radius_m = String(Math.round(sisi / 2)); }
    else { o.radius_m = el('khRadius').value; }
  }
  if (t) { o.id = t.id; o.versi = t.versi; }
  var d = khData(o);
  if (t && khBentukDari(t) !== bentuk) {
    var ya = await khKonfirmasi('Ubah bentuk area dari ' + KH_BENTUK_NAMA[khBentukDari(t)] + ' ke ' + KH_BENTUK_NAMA[bentuk] + '? Riwayat Clock in tidak dihitung ulang; area baru dipakai untuk Clock in berikutnya.');
    if (!ya) { return; }
    d.konfirmasi_bentuk = true;
  }
  if (b) { b.disabled = true; }
  var r = await tulisAman('titik_simpan', d);
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); khMuatTitik(); return; }
  khPesan('khGalat', r.kode_hasil === 'BUTUH_KONFIRMASI' ? 'Perubahan bentuk perlu dikonfirmasi. Tekan Simpan lagi.' : pesanHasil(r).teks);
  if (b) { b.disabled = false; }
  if (r.kode_hasil === 'BERUBAH') { khMuatTitik(); }
}
function khKonfirmasi(teks) {   // konfirmasi sebaris di dalam dialog (tidak membuka dialog kedua)
  return new Promise(function (ok) {
    var box = el('khKonf'); if (!box) { ok(false); return; }
    box.innerHTML = '<p class="m" style="margin:0 0 8px"></p><button type="button" id="khKonfYa">Ya, ubah bentuk</button> <button class="s" type="button" id="khKonfTidak">Batal</button>';
    box.querySelector('p').textContent = teks;
    box.style.display = 'block';
    el('khKonfYa').onclick = function () { box.style.display = 'none'; ok(true); };
    el('khKonfTidak').onclick = function () { box.style.display = 'none'; ok(false); };
  });
}
async function khStatusTitik(id, st) {
  var r = await tulisAman('titik_status', khData({id: id, status: st}));
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { khMuatTitik(); return; }
  toastKh(pesanHasil(r).teks); if (r.kode_hasil === 'BERUBAH') { khMuatTitik(); }
}

/* Administrator: pilih Staff lalu kelola titiknya (Lainnya) */
async function tampilTitikAdmin() {
  KH.titik = null; KH.pemilik = '';
  el('isi').innerHTML = kepala('Titik lokasi kerja') + '<div class="kartu"><button class="s k" onclick="kembaliAsal()">‹ Kembali</button><p class="m">Pilih Staff untuk melihat atau mengelola titik lokasi kerja timnya. Titik tidak dihapus, hanya dinonaktifkan.</p><div id="khPilih">' + skGaris(2) + '</div></div><div id="khKabar" class="pita" hidden></div><div id="khTitik"></div>';
  var r = await ambil('titik_staff_daftar');
  if (!el('khPilih')) { return; }
  if (r.kode_hasil !== 'OK') { el('khPilih').innerHTML = '<p class="galat">' + esc((r.data && r.data.alasan) || r.kode_hasil) + '</p>'; return; }
  KH.staff = r.data.staff;
  el('khPilih').innerHTML = '<label for="khStaff">Staff</label><select id="khStaff" onchange="khPilihStaff(this.value)"><option value="">Pilih Staff…</option>' +
    KH.staff.map(function (s) { return '<option value="' + esc(s.id) + '">' + esc(s.nama + ' · ' + s.jumlah_titik + ' titik aktif') + '</option>'; }).join('') + '</select>';
}
function khPilihStaff(id) { KH.pemilik = id; KH.titik = null; if (!id) { el('khTitik').innerHTML = ''; return; } khMuatTitik(); }
async function khDlgSalin() {
  var lain = (KH.staff || []).filter(function (s) { return s.id !== KH.pemilik && s.jumlah_titik > 0; });
  if (!lain.length) { toastKh('Belum ada Staff lain yang punya titik aktif.'); return; }
  dlg('<h3>Salin titik dari Staff lain</h3><p class="m">Titik aktif milik Staff sumber ditambahkan ke ' + esc(KH.titik.pemilik.nama) + '. Nama yang sudah ada dilewati.</p>' +
    '<label for="khSumber">Staff sumber</label><select id="khSumber" onchange="khPratinjauSalin()"><option value="">Pilih…</option>' + lain.map(function (s) { return '<option value="' + esc(s.id) + '">' + esc(s.nama + ' · ' + s.jumlah_titik + ' titik') + '</option>'; }).join('') + '</select>' +
    '<div id="khPrat" class="m" style="margin:8px 0"></div><div class="galat" id="khGalat"></div><button id="khKirim" onclick="khSalin()" disabled>Salin</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
async function khPratinjauSalin() {
  var s = el('khSumber').value, b = el('khKirim'); if (b) { b.disabled = true; }
  if (!s) { el('khPrat').innerHTML = ''; return; }
  var r = await ambil('titik_salin_pratinjau', khData({sumber_id: s}));
  if (!el('khPrat')) { return; }
  if (r.kode_hasil !== 'OK') { el('khPrat').innerHTML = esc(pesanHasil(r).teks); return; }
  el('khPrat').innerHTML = r.data.baris.map(function (x) { return esc(x.nama + ' · ' + x.radius_m + ' m · ') + (x.status === 'BARU' ? 'akan ditambahkan' : 'sudah ada, dilewati'); }).join('<br>');
  if (b) { b.disabled = r.data.ringkas.baru === 0; }
}
async function khSalin() {
  var b = el('khKirim'); if (b) { b.disabled = true; }
  var r = await tulisAman('titik_salin', khData({sumber_id: el('khSumber').value}));
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); khMuatTitik(); toastKh((r.data && r.data.ditambah) + ' titik disalin.'); return; }
  khPesan('khGalat', pesanHasil(r).teks); if (b) { b.disabled = false; }
}
