/* TEMPS-Web | js/app/38-slide-audit-notif.js | dipecah dari Index.html v860 (baris 19061-19512) | Web 861 | 7 Des 2026 */
/* ---------- Slide panel kiri (CH-073, T1.26) ---------- */
var SLD = {data: null, img: {}, foto: '', sel: ''};
function kecilkanSlide(f, sukses, gagal) {
  if (!f) return;
  if (!/^image\/(jpeg|png)$/.test(f.type)) { gagal('Foto harus JPEG atau PNG'); return; }
  var rd = new FileReader();
  rd.onload = function () {
    var im = new Image();
    im.onload = function () {
      var s = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas');   // T1.48: panel foto layar penuh di desktop
      c.width = Math.max(1, Math.round(im.width * s)); c.height = Math.max(1, Math.round(im.height * s));
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      var q = 0.85, u = c.toDataURL('image/jpeg', q);
      while (u.length > 400000 && q > 0.4) { q -= 0.05; u = c.toDataURL('image/jpeg', q); }
      if (u.length > 440000) { gagal('Foto terlalu besar; pilih foto lain'); return; }
      sukses(u);
    };
    im.onerror = function () { gagal('Berkas bukan gambar yang sah'); };
    im.src = rd.result;
  };
  rd.readAsDataURL(f);
}
async function tampilSlide() {
  el('konf').innerHTML = skRangka('');
  var r = await ambil('slide_hero_daftar', {}, {cache: true});
  if (r.kode_hasil !== 'OK') { el('konf').innerHTML = galatBox(r); return; }
  SLD.data = r.data; SLD.foto = '';
  var sl = r.data.slide;
  if (!sl.some(function (x) { return x.id === SLD.sel; })) { SLD.sel = sl.length ? sl[0].id : ''; }
  gambarSlide();
  sl.forEach(function (x) {   // gambar diminta serentak; tampil begitu datang
    if (SLD.img[x.id]) return;
    ambil('slide_hero_gambar', {id: x.id}).then(function (g) { if (g.kode_hasil === 'OK') { SLD.img[x.id] = g.data.gambar; if (el('spWrap')) spGambar(); } });
  });
}
function sldAda(id) { return SLD.data.slide.filter(function (x) { return x.id === id; })[0]; }
function gambarSlide() {
  var d = SLD.data, n = d.slide.length;
  var h = '<div class="pita">Foto ini tampil bergantian di panel kiri layar masuk dan daftar, dan terlihat oleh siapa pun yang membuka TEMPS sebelum masuk. Pakai foto non-pribadi (suasana kerja, bukan wajah orang).</div>' +
    '<div id="spWrap"></div><div id="spTambah"></div>';
  el('konf').innerHTML = h;
  el('spTambah').innerHTML = '<input type="file" id="sldIn" accept="image/jpeg,image/png" hidden onchange="sldPilih(this)"><input type="file" id="sldInGanti" accept="image/jpeg,image/png" hidden onchange="sldGantiPilih(this)"><div id="spForm"></div>';
  spGambar();
}
// Pratinjau panel kiri + deretan foto (satu bahasa visual dengan layar masuk)
function spGambar() {
  var d = SLD.data, sl = d.slide, n = sl.length, i = Math.max(0, sl.map(function (x) { return x.id; }).indexOf(SLD.sel)), cur = sl[i];
  var h = '<p class="m">' + n + ' dari ' + d.maks + ' slide</p>';
  if (!n) {
    h += '<div class="sp-prev sp-kos"><div class="sp-ov"><div class="sp-ttl">TEMPS</div><div class="sp-sub">Team Management &amp; Performance System</div><div class="sp-ket">Belum ada slide. Panel kiri memakai latar polos.</div></div></div>';
  } else {
    var gb = SLD.img[cur.id];
    h += '<div class="sp-prev">' + (gb ? '<img alt="" src="' + esc(gb) + '">' : '<div class="spin sp-spin"></div>') +
      '<span class="sp-badge">Pratinjau panel kiri</span>' +
      (n > 1 ? '<button type="button" class="sp-nav sp-l" aria-label="Slide sebelumnya" onclick="spGeserPilih(-1)">&lsaquo;</button><button type="button" class="sp-nav sp-r" aria-label="Slide berikutnya" onclick="spGeserPilih(1)">&rsaquo;</button>' : '') +
      '<div class="sp-ov"><div class="sp-ttl">TEMPS</div><div class="sp-sub">Team Management &amp; Performance System</div>' +
      '<div class="sp-ket' + (cur.keterangan ? '' : ' sp-ket0') + '">' + esc(cur.keterangan || 'Foto dan dokumentasi tim akan tampil di sini') + '</div>' + (cur.keterangan && cur.sub ? '<div class="sp-ket2">' + esc(cur.sub) + '</div>' : '') +
      '<div class="sp-dots">' + sl.map(function (x, k) { return '<i' + (k === i ? ' class="on"' : '') + '></i>'; }).join('') + '</div></div></div>';
    h += '<div class="sp-aksi"><button type="button" class="s" ' + (i === 0 ? 'disabled ' : '') + 'onclick="sldUrut(\'' + esc(cur.id) + '\',\'NAIK\')"><span>&lsaquo;</span> <span>Geser ke kiri</span></button>' +
      '<button type="button" class="s" ' + (i === n - 1 ? 'disabled ' : '') + 'onclick="sldUrut(\'' + esc(cur.id) + '\',\'TURUN\')"><span>Geser ke kanan</span> <span>&rsaquo;</span></button>' +
      '<button type="button" class="s" onclick="sldUbah(\'' + esc(cur.id) + '\')"><span>Ubah keterangan</span></button>' +
      '<button type="button" class="s" onclick="sldGanti(\'' + esc(cur.id) + '\')"><span>Ubah gambar</span></button>' +
      '<button type="button" class="s sp-hapus" onclick="sldHapus(\'' + esc(cur.id) + '\')"><span>Hapus</span></button></div>';
  }
  h += '<div class="sp-strip" role="list">' + sl.map(function (x, k) {
    return '<button type="button" role="listitem" class="sp-th' + (x.id === SLD.sel ? ' on' : '') + '" onclick="spPilihSlide(\'' + esc(x.id) + '\')" aria-label="Slide ' + (k + 1) + '">' +
      (SLD.img[x.id] ? '<img alt="" src="' + esc(SLD.img[x.id]) + '">' : '') + '<b>' + (k + 1) + '</b></button>';
  }).join('') + (n < d.maks ? '<label for="sldIn" class="sp-th sp-add" tabindex="0"><span class="sp-plus">+</span><span>Tambah foto</span></label>' : '') + '</div>';
  if (n >= d.maks) h += '<p class="m">Jumlah maksimal tercapai. Hapus satu slide untuk menambah yang baru.</p>';
  el('spWrap').innerHTML = h;
}
function spPilihSlide(id) { SLD.sel = id; spGambar(); }
function spGeserPilih(a) {
  var sl = SLD.data.slide, i = sl.map(function (x) { return x.id; }).indexOf(SLD.sel);
  SLD.sel = sl[(i + a + sl.length) % sl.length].id; spGambar();
}
function sldPilih(inp) {   // T1.59: tambah slide lewat modal dengan pratinjau
  var f = inp.files && inp.files[0]; SLD.foto = '';
  if (!f) return;
  dlg('<h3>Tambah slide</h3><div class="m">Memproses foto…</div>');
  kecilkanSlide(f, function (u) {
    SLD.foto = u;
    dlg('<h3>Tambah slide</h3><div class="pv-fr"><img alt="" src="' + esc(u) + '"></div>' +
      '<label for="sldKet">Keterangan utama (kalimat pendek, opsional)</label><input id="sldKet" maxlength="80">' +
      '<label for="sldSub">Sub keterangan (detail, opsional; tampil di bawah keterangan utama)</label><textarea id="sldSub" rows="3" maxlength="200"></textarea>' +
      '<div class="galat" id="sldGalat"></div><div class="cr-aksi"><button id="sldKirim" onclick="sldKirim()">Tambah slide</button><button class="s" onclick="sldBatalTambah()">Batal</button></div>');
  }, function (m) { dlg('<h3>Tambah slide</h3><div class="galat">' + esc(m) + '</div><button class="s" onclick="sldBatalTambah()">Tutup</button>'); });
}
function sldGanti(id) { SLD.gantiId = id; var i = el('sldInGanti'); if (i) { i.value = ''; i.click(); } }
function sldGantiPilih(inp) {
  var f = inp.files && inp.files[0], id = SLD.gantiId; if (!f || !id) { return; }
  dlg('<h3>Ubah gambar</h3><div class="m" id="sldGInfo">Memproses foto…</div>');
  kecilkanSlide(f, function (u) {
    SLD.fotoGanti = u;
    dlg('<h3>Ubah gambar</h3><p class="m">Gambar lama diganti dengan gambar di bawah. Keterangan slide tidak berubah.</p><div class="pv-fr"><img alt="" src="' + esc(u) + '"></div><div class="galat" id="fGalat"></div>' +
      '<div class="cr-aksi"><button id="fKirim" onclick="sldGantiKirim(\'' + esc(id) + '\')">Simpan gambar</button><button class="s" onclick="tutupDlg(); sldBersih()">Batal</button></div>');
  }, function (m) { dlg('<h3>Ubah gambar</h3><div class="galat">' + esc(m) + '</div><button class="s" onclick="tutupDlg()">Tutup</button>'); });
}
async function sldGantiKirim(id) {
  if (!SLD.fotoGanti) { return; }
  el('fKirim').disabled = true; el('fGalat').textContent = '';
  var u = SLD.fotoGanti, r = await tulisAman('slide_hero_ubah', {id: id, foto: u}), m = pesanHasil(r);
  if (m.ok) { SLD.img[id] = u; SLD.fotoGanti = ''; HERO_MUAT = false; tutupDlg(); spGambar(); } else { el('fGalat').textContent = m.teks; el('fKirim').disabled = false; }
}
function sldBersih() { SLD.foto = ''; SLD.fotoGanti = ''; ['sldIn', 'sldInGanti'].forEach(function (k) { if (el(k)) el(k).value = ''; }); }
function sldBatalTambah() { tutupDlg(); sldBersih(); }
async function sldKirim() {
  if (!SLD.foto) return;
  el('sldKirim').disabled = true; el('sldGalat').textContent = '';
  var r = await tulisAman('slide_hero_tambah', {foto: SLD.foto, keterangan: el('sldKet').value, sub_keterangan: el('sldSub').value}), m = pesanHasil(r);
  if (m.ok) { SLD.sel = (r.data && r.data.id) || SLD.sel; HERO_MUAT = false; tutupDlg(); sldBersih(); tampilSlide(); } else { el('sldGalat').textContent = m.teks; el('sldKirim').disabled = false; }
}
async function sldUrut(id, arah) {
  var r = await tulisAman('slide_hero_urut', {id: id, arah: arah}), m = pesanHasil(r);
  if (m.ok) { SLD.sel = id; tampilSlide(); } else { alert(tt(m.teks)); }
}
function sldUbah(id) {
  var x = sldAda(id); if (!x) return;
  dlg('<h3>Ubah keterangan</h3><label for="sldKetU">Keterangan utama (kalimat pendek, opsional)</label><input id="sldKetU" maxlength="80" value="' + esc(x.keterangan || '') + '">' +
    '<label for="sldSubU">Sub keterangan (detail, opsional; tampil di bawah keterangan utama)</label><textarea id="sldSubU" rows="3" maxlength="200">' + esc(x.sub || '') + '</textarea><div class="galat" id="fGalat"></div>' +
    '<button id="fKirim" onclick="sldUbahKirim(\'' + esc(id) + '\')">Simpan</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
async function sldUbahKirim(id) {
  el('fKirim').disabled = true; el('fGalat').textContent = '';
  var ket = el('sldKetU').value.trim(), sub = el('sldSubU').value.trim();
  var r = await tulisAman('slide_hero_ubah', {id: id, keterangan: ket, sub_keterangan: sub}), m = pesanHasil(r);
  if (m.ok) { var x = sldAda(id); if (x) { x.keterangan = ket; x.sub = sub; } HERO_MUAT = false; tutupDlg(); spGambar(); } else { el('fGalat').textContent = m.teks; el('fKirim').disabled = false; }
}
function sldHapus(id) {
  dlg('<h3>Hapus slide ini?</h3><p>Foto dihapus dari panel kiri. Tindakan ini tidak dapat dibatalkan.</p><div class="galat" id="fGalat"></div><button id="fKirim" onclick="sldHapusKirim(\'' + esc(id) + '\')">Hapus</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
async function sldHapusKirim(id) {
  el('fKirim').disabled = true;
  var r = await tulisAman('slide_hero_hapus', {id: id}), m = pesanHasil(r);
  if (m.ok) { tutupDlg(); delete SLD.img[id]; tampilSlide(); } else { el('fGalat').textContent = m.teks; el('fKirim').disabled = false; }
}
function dlgTeks(jenis) {
  var t = KONF.teks.teks.filter(function (x) { return x.jenis === jenis; })[0];
  var hari = KONF.data.hari_ini;
  dlg('<h3>Ubah: ' + esc(t.judul) + '</h3><label>Isi (versi baru)</label><textarea id="tIsi" rows="10" placeholder="Tulis isi teks">' + esc(t.berlaku ? t.berlaku.isi : '') + '</textarea>' +
    '<label>Berlaku mulai</label>' + tglF('tTgl', hari, hari) + '<label>Alasan <span>*</span></label><textarea id="tAlasan" rows="2" placeholder="Tulis alasan"></textarea><div class="galat" id="fGalat"></div>' +
    '<button id="fKirim" onclick="kirimTeks(\'' + jenis + '\')">Simpan versi baru</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
async function kirimTeks(jenis) {
  el('fKirim').disabled = true; el('fGalat').textContent = '';
  var r = await tulisAman('teks_ubah', {jenis: jenis, isi: el('tIsi').value, berlaku_dari: el('tTgl').value, alasan: el('tAlasan').value}), m = pesanHasil(r);
  if (m.ok) { tutupDlg(); tampilKonfigurasi('teks'); } else { el('fGalat').textContent = m.teks; el('fKirim').disabled = false; }
}
async function dlgRiwayatTeks(jenis) {
  dlg('<h3>Riwayat versi</h3><div id="rw">Memuat…</div><button class="s" onclick="tutupDlg()">Tutup</button>');
  var r = await ambil('teks_riwayat', {jenis: jenis});
  if (r.kode_hasil !== 'OK') { el('rw').textContent = 'Gagal memuat.'; return; }
  el('rw').innerHTML = r.data.riwayat.map(function (x) { return '<div class="par"><b>Versi ' + esc(x.versi) + '</b> berlaku ' + esc(x.berlaku_dari) + ' (dibuat ' + esc(fmtW(x.dibuat_pada)) + ')<pre>' + esc(x.isi.slice(0, 600)) + '</pre></div>'; }).join('');
}

/* ---------- Log Audit ---------- */
var AUD = {sebelum: '', baris: [], kode: ''};
async function tampilAudit() {
  AUD = {sebelum: '', baris: [], kode: ''};
  el('isi').innerHTML = '<div class="kartu"><h3>Log Audit</h3><label>Saring kode peristiwa (awalan, contoh A-63)</label><input id="aKode" placeholder="kosong = semua"><button onclick="muatAudit(true)">Tampilkan</button>' +
    '<p class="m">Catatan hanya-tambah; tidak dapat diubah atau dihapus. Terbaru di atas.</p></div><div id="aHasil"></div>';
  muatAudit(true);
}
function audGambar(r) {
  var h = '<div class="kartu gulir"><table class="tb-audit"><tr><th>No</th><th>Waktu</th><th>Kode</th><th>Pelaku</th><th>Objek</th><th>Lama</th><th>Baru</th><th>Alasan</th></tr>' +
    AUD.baris.map(function (x) { return '<tr><td>' + esc(x.nomor) + '</td><td>' + esc(fmtW(x.waktu)) + '</td><td>' + esc(x.kode) + '</td><td>' + esc(x.pelaku) + '</td><td>' + esc(x.objek_jenis) + ' (' + esc(x.objek_nama || x.objek_id) + ')' + '</td><td>' + esc(x.nilai_lama) + '</td><td>' + esc(x.nilai_baru) + '</td><td>' + esc(x.alasan) + '</td></tr>'; }).join('') + '</table>' +
    (AUD.baris.length ? '' : '<p class="m">Tidak ada catatan.</p>') + '</div>' + (r.data.ada_lagi ? '<button class="s" onclick="muatAudit(false)">Muat lebih lama</button>' : '');
  el('aHasil').innerHTML = h;
}
var AUD_TOK = 0;
async function muatAudit(baru) {   // aturan preload: dari cache seketika, kerangka hanya bila belum ada cache, lalu sinkron senyap
  if (baru) { AUD = {sebelum: '', baris: [], kode: el('aKode').value.trim()}; }
  var tok = ++AUD_TOK, data = {kode: AUD.kode, batas: 100, sebelum_nomor: AUD.sebelum}, dasar = AUD.baris.slice(), c = CA[caKunci('audit_lihat', data)], tampil = false;
  var akhir = function (r) { AUD.baris = dasar.concat(r.data.baris); if (r.data.baris.length) { AUD.sebelum = r.data.baris[r.data.baris.length - 1].nomor; } };
  if (c && c.r && c.r.kode_hasil === 'OK') { akhir(c.r); audGambar(c.r); tampil = true; }
  else { el('aHasil').innerHTML = '<div class="kartu sk" aria-hidden="true">' + skB('26%', 18) + skGaris(7) + '</div><span class="sr-only" role="status">' + esc(tt('Memuat…')) + '</span>'; }
  var r = await ambil('audit_lihat', data, {langsung: true});
  if (tok !== AUD_TOK || !el('aHasil')) { return; }
  if (r.kode_hasil !== 'OK') { if (!tampil) { el('aHasil').innerHTML = galatBox(r); } return; }
  if (tampil && JSON.stringify(r.data) === JSON.stringify(c.r.data)) { return; }
  akhir(r); audGambar(r);
}

/* ---------- Penjadwal (T0.5) ---------- */
async function tampilJadwal() {
  muat('Memuat…');
  var r = await ambil('penjadwal_status');
  if (r.kode_hasil !== 'OK') { el('isi').innerHTML = galatBox(r); return; }
  gambarJadwal(r.data, '');
}
async function jalankanDenyut() {
  muat('Menjalankan satu denyut…');
  var r = await ambil('penjadwal_jalankan');
  if (r.kode_hasil !== 'OK') { el('isi').innerHTML = galatBox(r); return; }
  var l = r.data.laporan;
  gambarJadwal(r.data.status, 'Denyut manual selesai dalam ' + l.ms + ' ms. ' + (l.pekerjaan.length ? l.pekerjaan.map(function (p) { return esc(p.kode) + ': ' + esc(p.hasil); }).join(', ') : 'Tidak ada pekerjaan jatuh tempo.') + (l.galat ? ' Galat: ' + esc(l.galat) : ''));
}
function gambarJadwal(d, info) {
  function baris(nama, x) {
    if (!x) return '<tr><td>' + nama + '</td><td colspan="3"><b>Belum pernah berdenyut</b></td></tr>';
    return '<tr><td>' + nama + '</td><td>' + esc(x.waktu) + '</td><td>' + esc(x.umur_menit) + ' menit lalu</td><td>' + esc(x.ms) + ' ms' + (x.galat ? ' | galat: ' + esc(x.galat) : '') + '</td></tr>';
  }
  var h = '<div class="kartu"><h3>Penjadwal</h3>' + (info ? '<p><b>' + info + '</b></p>' : '') +
    '<p>' + (d.penggerak_sehat ? 'Penggerak <b>sehat</b>.' : '<b>Penggerak tidak berdenyut</b> (lebih dari 15 menit). Pendamping akan memasang ulang pada jam berikutnya.') + '</p>' +
    '<div class="gulir"><table><tr><th>Pemicu</th><th>Denyut terakhir</th><th>Umur</th><th>Lama</th></tr>' + baris('Penggerak (5 menit)', d.penggerak) + baris('Pendamping (jam)', d.pendamping) + '</table></div>' +
    '<p class="m">Pemicu terpasang: Penggerak ' + (d.pemicu.penggerak ? 'ya' : 'TIDAK') + ', Pendamping ' + (d.pemicu.pendamping ? 'ya' : 'TIDAK') + (d.pemicu.galat ? ' (tidak terbaca: ' + esc(d.pemicu.galat) + ')' : '') + '.</p>' +
    '<p class="m">Hari ini: ' + esc(d.hari_ini.n) + ' denyut, total ' + Math.round(d.hari_ini.ms_total / 1000) + ' detik, terpanjang ' + esc(d.hari_ini.ms_maks) + ' ms. Antrean audit menunggu: ' + esc(d.antrean_audit_menunggu) + '. Kegagalan menunggu email: ' + esc(d.gagal_menunggu_email) + '.</p>' +
    '<button onclick="jalankanDenyut()">Jalankan satu denyut sekarang</button><button class="s" onclick="tampilJadwal()">Muat ulang</button></div>' +
    '<div class="kartu gulir"><h3>Katalog pekerjaan</h3><table><tr><th>Kode</th><th>Pekerjaan</th><th>Jadwal</th><th>Aktif</th><th>Terakhir</th></tr>' +
    d.katalog.map(function (j) {
      return '<tr><td>' + esc(j.kode) + '</td><td>' + esc(j.nama) + '</td><td>' + esc(j.jadwal) + '</td><td>' + (j.aktif ? 'Ya' : 'Tahap ' + esc(j.tahap)) + '</td><td>' + (j.terakhir ? esc(j.terakhir.periode) + ' ' + esc(j.terakhir.hasil) + ' (percobaan ' + esc(j.terakhir.percobaan) + ')' : '-') + '</td></tr>';
    }).join('') + '</table></div>';
  el('isi').innerHTML = h;
}

/* ---------- Notifikasi (T0.6; kartu pop-up T1.30) ---------- */
function setLonceng(n) { var b = el('hBelN'); b.textContent = n > 99 ? '99+' : String(n); b.hidden = !(n > 0); }
var NOTIF_KELOMPOK = '', NOTIF_C = null, NOTIF_BUKA = false, NOTIF_NO = 0, NOTIF_MUAT = false;
var MENU_NOTIF = {
  'N-45': 'nilai', 'N-46': 'nilai', 'N-47': 'nilai', 'N-48': 'nilai', 'N-49': 'nilai', 'N-55': 'nilai', 'N-93': 'nilai',
  'N-51': 'performa', 'N-52': 'performa', 'N-53': 'performa', 'N-54': 'performa', 'N-94': 'performa',
  'N-16': 'jadwal', 'N-17': 'jadwal', 'N-18': 'jadwal', 'N-19': 'jadwal', 'N-20': 'jadwal', 'N-26': 'jadwal', 'N-36': 'jadwal',
  'N-25': 'rkh', 'N-28': 'rkh', 'N-29': 'rkh', 'N-30': 'rkh', 'N-95': 'rkh', 'N-102': 'rkh', 'N-103': 'rkh', 'N-104': 'rkh', 'N-105': 'rkh',
  'N-38': 'submission', 'N-39': 'submission', 'N-40': 'submission', 'N-42': 'submission', 'N-43': 'submission', 'N-50': 'submission',
  'N-32': 'kehadiran', 'N-34': 'kehadiran', 'N-35': 'kehadiran',
  'N-91': 'tim', 'N-92': 'tim'
};
function menuNotifAda(k) {   // menu tujuan hanya dibuka bila memang tersedia untuk peran dan mode pengguna saat ini
  if (!SAYA || MODE === 'ADMINISTRATOR') { return false; }
  if (WS_ANAK.indexOf(k) >= 0) { return wsAnakAktif(wsGrup(k)).indexOf(k) >= 0; }
  return k === 'nilai' || k === 'performa';
}
// Hanya jenis ini yang punya halaman tujuan; selain itu hanya pemberitahuan (tidak bisa diklik).
function tujuanNotif(n) {
  var adm = (MODE === 'ADMINISTRATOR'), st = !adm && khStaff(), isi = String(n.nama_item || '');
  // CH-250: yang menunggu keputusan diarahkan ke tab Approval tempat memutuskannya
  if (n.jenis === 'N-90') { return adm ? '' : "apBuka('PND')"; }
  if (n.jenis === 'N-31' || n.jenis === 'N-33') { return st ? "apBuka('KEH')" : ''; }
  if (n.jenis === 'N-37') { return st ? "apBuka('SEMUA')" : ''; }
  if (n.jenis === 'N-85') { return st ? "apBuka('PER')" : ''; }
  if (/^N-(88|100|101)$/.test(n.jenis)) { return adm ? '' : (SAYA && SAYA.status === 'INACTIVE' ? "buka('sert_raport')" : 'bukaSertProject()'); }
  if (n.jenis === 'N-86') { return adm ? '' : "buka('profil')"; }
  if (n.jenis === 'N-50' && st) { return "apBuka('LAP')"; }
  if (n.jenis === 'N-44') { var m44 = /tidak Submit/.test(isi) ? 'submission' : 'jadwal'; return menuNotifAda(m44) ? "buka('" + m44 + "')" : ''; }
  if (st && /^proyek\//.test(String(n.tautan || '')) && (n.jenis === 'N-62' || (n.jenis === 'N-56' && /menunggu persetujuan/.test(isi)) || (n.jenis === 'N-58' && /mengajukan revisi Timeline/.test(isi)) ||
      (n.jenis === 'N-61' && /diajukan, menunggu review|diusulkan untuk diperbarui/.test(isi)) || (n.jenis === 'N-63' && /permohonan perpanjangan/.test(isi)))) { return "apBuka('PRJ')"; }
  if (n.jenis === 'N-01' || n.jenis === 'N-15') { return 'tampilPersetujuan()'; }
  if (n.jenis === 'N-84') { return adm ? 'tampilEmail()' : ''; }
  if (n.jenis === 'N-96') { return adm ? 'tampilPengajuan()' : (khStaff() ? "apBuka('PRF')" : ''); }   // Index 747 (CH-171): pengajuan perubahan data anggota
  if (n.jenis === 'N-11' || n.jenis === 'N-98') { return adm ? '' : "buka('profil')"; }
  if (n.jenis === 'N-14') { return adm ? '' : "buka('tim')"; }
  if (/^N-(22|27|41)$/.test(n.jenis)) { return st ? "apBuka('KAT')" : (n.jenis === 'N-27' && menuNotifAda('rkh') ? "buka('rkh')" : ''); }   // CH-250: usulan activity diputuskan di Approval > Katalog & Lokasi (bukan lagi di Profil)
  if (/^N-(78|79|80|81|82)$/.test(n.jenis)) { return adm ? '' : 'bukaLencana()'; }   // T3.7c: lencana dan fokus pengembangan
  var mn = MENU_NOTIF[n.jenis]; if (mn) { return menuNotifAda(mn) ? "buka('" + mn + "')" : ''; }   // CH-116: notifikasi yang punya halaman (menurut hak pengguna) membuka menu terkait
  if (/^N-(87|89)$/.test(n.jenis) && /^laporan-magang\//.test(String(n.tautan || ''))) { return adm ? '' : (khStaff() ? 'apBuka(\'LAP\')' : 'lmBuka()'); }   // Web 940: pengingat dan pembaruan status Laporan Magang membuka halaman Student
  if (n.jenis === 'N-87' && /^feedback\//.test(String(n.tautan || ''))) { return adm ? '' : (SAYA && SAYA.status === 'INACTIVE' ? "buka('sert_raport')" : 'bukaSertProject()'); }   // CH-280: pengingat feedback membuka daftar sertifikat
  var tl = String(n.tautan || ''), ik = tl.replace(/^[a-z]+\//, '').replace(/[^A-Za-z0-9_-]/g, '');   // T4.18: Task dan Project dibuka dari notifikasi (tautan 'task/ID' atau 'proyek/ID')
  if (/^N-(6[7-9]|7[0-7])$/.test(n.jenis) && /^task\//.test(tl) && ik) { return "tkDariNotif('" + ik + "')"; }
  if (/^N-(5[7-9]|6[0-6])$/.test(n.jenis) && /^proyek\//.test(tl) && ik) { return "pjDariNotif('" + ik + "')"; }
  return '';
}
async function notifPraMuat() {   // data disiapkan lebih dulu agar kartu langsung terisi saat lonceng dibuka
  if (NOTIF_MUAT || !SAYA || !TOKEN) { return; }
  NOTIF_MUAT = true;
  try {
    var r = await ambil('notif_daftar', {kelompok: '', batas: 50}, {senyap: true});
    if (r.kode_hasil === 'OK') { NOTIF_C = r.data; setLonceng(r.data.belum_dibaca); if (NOTIF_BUKA && !NOTIF_KELOMPOK) { notifGambar(NOTIF_C); } }
  } catch (e) { }
  NOTIF_MUAT = false;
}
async function segarkanLonceng() {
  if (!SAYA || !TOKEN || document.hidden) return;
  segarPending();
  var r = await ambil('notif_jumlah', {}, {senyap: true});
  if (r.kode_hasil !== 'OK') { return; }
  setLonceng(r.data.belum_dibaca);
  if (!NOTIF_C || NOTIF_C.belum_dibaca !== r.data.belum_dibaca) { notifPraMuat(); }
}
setInterval(segarkanLonceng, 120000);
document.addEventListener('visibilitychange', function () { if (!document.hidden) segarkanLonceng(); });

function notifPos() {
  var k = el('notifKartu'), b = el('hBel'); if (!k || !b) { return; }
  var r = b.getBoundingClientRect();
  k.style.top = Math.round(r.bottom + 10) + 'px';
  var kw = k.offsetWidth || 340, rt = Math.round(window.innerWidth - r.right);
  k.style.right = Math.max(10, Math.min(rt, window.innerWidth - kw - 10)) + 'px';
  k.style.maxHeight = Math.max(180, Math.min(Math.floor(window.innerHeight * 0.5), window.innerHeight - r.bottom - 24)) + 'px';
}
function bukaNotif() {
  if (NOTIF_BUKA) { tutupNotif(); return; }
  if (typeof tutupProf === 'function') { tutupProf(); }
  var p = el('notifPop');
  if (!p) {
    p = document.createElement('div'); p.id = 'notifPop';
    p.innerHTML = '<div class="nbg" onclick="tutupNotif()"></div><div id="notifKartu" role="dialog" aria-label="Notifikasi"></div>';
    document.body.appendChild(p);
    window.addEventListener('resize', function () { if (NOTIF_BUKA) { notifPos(); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && NOTIF_BUKA) { tutupNotif(); } });
  }
  NOTIF_BUKA = true; NOTIF_KELOMPOK = '';
  p.classList.remove('tutup'); p.classList.add('on'); notifPos();
  if (NOTIF_C) { notifGambar(NOTIF_C); } else { el('notifKartu').innerHTML = notifKepala(null) + notifRangka(); notifPraMuat(); }
}
function tutupNotif() {
  var p = el('notifPop'); if (!p || !NOTIF_BUKA) { return; }
  NOTIF_BUKA = false; p.classList.add('tutup');
  setTimeout(function () { if (!NOTIF_BUKA) { p.classList.remove('on', 'tutup'); } }, 170);
}
function notifRangka() { return '<div class="nrangka"><i></i><i></i><i></i></div>'; }
function notifKepala(d) {
  var opsi = ddHtml('Kelompok', [['', 'Semua kelompok']].concat(d ? d.kelompok.map(function (k) { return [k, k]; }) : []), NOTIF_KELOMPOK, 'notifKelompok');
  return '<div class="nkep"><div><h3>Notifikasi</h3>' + (d ? '<p class="m">' + esc(d.belum_dibaca) + ' belum dibaca. Notifikasi ditampilkan 90 hari terakhir.</p>' : '') + '</div>' +
    '<button class="ikon-btn ntutup" onclick="tutupNotif()" aria-label="Tutup">&times;</button></div>' +
    '<div class="nalat">' + opsi +
    '<button class="s" onclick="bacaSemuaNotif()">Tandai semua dibaca</button></div>';
}
function notifGambar(d) {
  var k = el('notifKartu'); if (!k) { return; }
  var h = notifKepala(d) + '<div class="ndaftar">';
  if (!d.daftar.length) { h += '<p class="m" style="padding:14px 4px">Tidak ada notifikasi.</p>'; }
  d.daftar.forEach(function (n) {
    var t = tujuanNotif(n);
    var isi = '<div>' + esc(n.judul) + '</div>' + (n.nama_item ? '<div>' + esc(String(n.nama_item).replace(/^Penilaian minggu/, 'Asesmen minggu')) + '</div>' : '') +
      '<div class="m">' + esc(fmtW(n.waktu)) + ' | ' + esc(n.kelompok) + '</div>';
    h += t ? '<div class="nt klik' + (n.dibaca ? '' : ' b') + '" role="button" tabindex="0" onclick="klikNotif(\'' + esc(n.id) + '\')" onkeydown="if(event.key===\'Enter\'){klikNotif(\'' + esc(n.id) + '\')}">' + isi + '<span class="npanah" aria-hidden="true">&rsaquo;</span></div>'
             : '<div class="nt info' + (n.dibaca ? '' : ' b') + '">' + isi + '</div>';
  });
  if (d.ada_lagi) { h += '<p class="m">Hanya 50 terbaru yang ditampilkan.</p>'; }
  var st = k.querySelector('.ndaftar'), y = st ? st.scrollTop : 0;
  k.innerHTML = h + '</div>'; var s2 = k.querySelector('.ndaftar'); if (s2) { s2.scrollTop = y; }
  NOTIF_NO++; var no = NOTIF_NO;   // pemberitahuan murni dianggap terbaca setelah terlihat sebentar; yang punya tujuan menunggu diklik
  var ids = d.daftar.filter(function (n) { return !n.dibaca && !tujuanNotif(n); }).map(function (n) { return n.id; });
  if (ids.length) { setTimeout(function () { if (NOTIF_BUKA && no === NOTIF_NO) { notifTandai(ids); } }, 1500); }
}
async function notifTandai(ids) {
  var r = await ambil('notif_baca', {ids: ids, kode_ketukan: uuid()}, {senyap: true});
  if (r.kode_hasil !== 'OK' && r.kode_hasil !== 'SUDAH_TERCATAT') { return; }
  if (NOTIF_C) { NOTIF_C.daftar.forEach(function (n) { if (ids.indexOf(n.id) >= 0 && !n.dibaca) { n.dibaca = true; NOTIF_C.belum_dibaca = Math.max(0, NOTIF_C.belum_dibaca - 1); } }); setLonceng(NOTIF_C.belum_dibaca); if (NOTIF_BUKA && !NOTIF_KELOMPOK) { notifGambar(NOTIF_C); } }
}
async function notifKelompok(kel) {
  NOTIF_KELOMPOK = kel || '';
  if (!NOTIF_KELOMPOK && NOTIF_C) { notifGambar(NOTIF_C); notifPraMuat(); return; }
  var d0 = NOTIF_C; var k = el('notifKartu'); if (!k) { return; }
  k.innerHTML = notifKepala(d0) + notifRangka();
  var r = await ambil('notif_daftar', {kelompok: NOTIF_KELOMPOK, batas: 50});
  if (!NOTIF_BUKA) { return; }
  if (r.kode_hasil !== 'OK') { k.innerHTML = notifKepala(d0) + '<p class="m" style="padding:14px 4px">Tidak dapat memuat (' + esc(r.kode_hasil) + ').</p>'; return; }
  setLonceng(r.data.belum_dibaca); notifGambar(r.data);
}
async function klikNotif(id) {
  var n = null; var d = NOTIF_C; if (!d) { return; }
  d.daftar.forEach(function (x) { if (x.id === id) { n = x; } });
  var t = n ? tujuanNotif(n) : ''; if (!t) { return; }
  tutupNotif();
  if (!n.dibaca) { n.dibaca = true; d.belum_dibaca = Math.max(0, d.belum_dibaca - 1); setLonceng(d.belum_dibaca); ambil('notif_baca', {ids: [id], kode_ketukan: uuid()}, {senyap: true}); }
  try { new Function(t)(); } catch (e) { }
}
async function bacaSemuaNotif() {
  var r = await ambil('notif_baca_semua', {kode_ketukan: uuid()});
  if (r.kode_hasil === 'OK' && r.data.diubah >= 400) { await bacaSemuaNotif(); return; }
  if (NOTIF_C) { NOTIF_C.daftar.forEach(function (n) { n.dibaca = true; }); NOTIF_C.belum_dibaca = 0; setLonceng(0); }
  if (NOTIF_KELOMPOK) { notifKelompok(NOTIF_KELOMPOK); } else if (NOTIF_C && NOTIF_BUKA) { notifGambar(NOTIF_C); }
}

/* ---------- Kartu profil di header (T1.31) ---------- */
var PROF_C = null, PROF_BUKA = false;
function profAvt(p, ukuran) {
  var n = String((p && p.nilai && (p.nilai.nama_panggilan || p.nilai.nama_lengkap)) || (SAYA && (SAYA.nama || SAYA.email)) || '?').trim().charAt(0).toUpperCase();
  return '<span class="hk-f' + kelJk(p && p.nilai && p.nilai.jenis_kelamin) + '">' + (p && p.foto ? '<img alt="" src="' + esc(p.foto) + '">' : esc(n)) + '</span>';
}
function profJabatan(p) {
  var j = p && p.jabatan; if (j) { return j; }
  var r = (SAYA && SAYA.roles) || [];
  if (r.indexOf('WM_STUDENT') >= 0) { return 'Student'; } if (r.indexOf('WM_EMPLOYEE') >= 0) { return 'Employee'; }
  if (r.indexOf('STAFF') >= 0) { return 'Staff'; } if (r.indexOf('ADMINISTRATOR') >= 0) { return 'Administrator'; }
  return r.length ? lblRole(r[0]) : '';
}
function profGambarKartu() {
  var b = el('hKartu'); if (!b || !SAYA) { return; }
  var p = PROF_C, n = (p && p.nilai && (p.nilai.nama_panggilan || p.nilai.nama_lengkap)) || SAYA.nama || SAYA.email || '';
  b.innerHTML = '<span class="hk-t"><span class="hk-n">' + esc(n) + '</span><span class="hk-j">' + esc(profJabatan(p)) + '</span></span>' + profAvt(p);
  b.hidden = false;
  var hv = el('hV'); if (hv) { hv.innerHTML = profAvt(p); }   // Web 1095: HP: tombol Pengaturan dan akun berupa foto profil kecil (bukan tanda v)
  try { sapaIdSimpan(); sapaSegarkan(); } catch (e) {}
}
async function profMuat() {
  if (!SAYA || !TOKEN) { return; }
  profGambarKartu();   // nama dari sesi dulu, foto dan jabatan menyusul
  var r = await ambil('profil_saya', {}, {senyap: true});
  if (r.kode_hasil === 'OK') { PROF_C = r.data; profGambarKartu(); if (PROF_BUKA) { profIsi(); } }
}
function profIsi() {
  var k = el('profKartu'); if (!k) { return; }
  var p = PROF_C, nl = (p && p.nilai && p.nilai.nama_lengkap) || SAYA.nama || '', np = (p && p.nilai && p.nilai.nama_panggilan) || '';
  var stu = (SAYA.roles || []).indexOf('WM_STUDENT') >= 0;   // T1.41: pendidikan terakhir Employee tidak dicantumkan; institusi hanya untuk Student
  var inst = p ? [stu ? (p.nilai && p.nilai.institusi) : '', p.unit].filter(function (x) { return x; }) : [];
  var ring = '<div class="pk-idw"><button type="button" class="pk-id" onclick="profDetail()" aria-label="' + esc(tt('Detail profil')) + '">' + profAvt(p) + '<span class="pk-idt"><span class="pk-ln">' + esc(np && np !== nl ? np + ' | ' + nl : nl) + '</span><span>' + esc(profJabatan(p)) + '</span>' + (inst.length ? '<span class="m">' + esc(inst.join(' · ')) + '</span>' : '') + '</span></button><span class="pk-pisah" aria-hidden="true"></span>' +
    '<button type="button" class="pk-out" onclick="keluar()" aria-label="' + esc(tt('Keluar')) + '" title="' + esc(tt('Keluar')) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4"/><path d="M15 8l4 4-4 4"/><path d="M19 12H9"/></svg></button></div>';   // WEB 1150: baris profil membuka Detail profil; tombol Keluar di kanannya
  var gel = temaEfektifGelap(), mob = !!(el('hV') && el('hV').offsetParent);   // HP: tombol tema sudah di header (kiri lonceng)
  var set = '<div class="pk-set"><h3>' + esc(tt('Pengaturan')) + '</h3>' + (mob ? '' :
    '<button type="button" class="pk-r" id="pkTema" onclick="ubahTema()"><span class="pk-i">' + (gel ? SVG_BULAN : SVG_MATAHARI) + '</span><span class="pk-l">' + esc(tt('Tampilan')) + '</span><span class="pk-v">' + esc(tt(gel ? 'Gelap' : 'Terang')) + '</span></button>') +
    '<button type="button" class="pk-r" id="pkBhs" onclick="ubahBahasa()"><span class="pk-i bendera">' + SVG_BENDERA[BAHASA].replace(/cp(Id|En)/g, '$&Pk') + '</span><span class="pk-l">' + esc(tt('Bahasa')) + '</span><span class="pk-v">' + (BAHASA === 'id' ? 'Indonesia' : 'English') + '</span></button>' +
    '<button type="button" class="pk-r' + ((SYNC && SYNC.n > 0) ? ' sync-on' : '') + '" id="pkSync" onclick="sinkronManual()"><span class="pk-i"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.9-3"/><path d="M4 4.5V8.5H8"/><path d="M4 13a8 8 0 0 0 14.9 3"/><path d="M20 19.5V15.5H16"/></svg></span><span class="pk-l">' + esc(tt('Sinkronkan data')) + '</span><span class="pk-v" id="pkSyncT"></span></button></div><div class="pk-sep pk-set"></div>';
  if ((SAYA.mode_boleh || []).length > 1) {
    var inf = {STAFF: ['Mode Staff', 'Rencana kerja, tugas, dan tim'], ADMINISTRATOR: ['Mode Administrator', 'Antrian administratif dan status sistem.']};
    k.innerHTML = '<div class="pk-pm"><h3>Pilih mode</h3>' + SAYA.mode_boleh.map(function (m) {
      return '<button type="button" class="pk-mode' + (m === MODE ? ' on' : '') + '" onclick="profMode(\'' + m + '\')"><span><b>' + inf[m][0] + '</b><small>' + inf[m][1] + '</small></span>' + (m === MODE ? '<span class="pk-c" aria-hidden="true">&#10003;</span>' : '') + '</button>';
    }).join('') + '</div><div class="pk-sep"></div>' + ring;
    k.innerHTML = set + k.innerHTML;
  } else { k.innerHTML = set + ring; }
}
function profPos() {
  var k = el('profKartu'), b = (el('hV') && el('hV').offsetParent) ? el('hV') : el('hKartu'); if (!k || !b) { return; }
  var r = b.getBoundingClientRect();
  var kw = k.offsetWidth || 340; k.style.top = Math.round(r.bottom + 10) + 'px'; k.style.right = Math.max(10, Math.min(Math.round(window.innerWidth - r.right), window.innerWidth - kw - 10)) + 'px';
}
function bukaProf() {
  if (PROF_BUKA) { tutupProf(); return; }
  tutupNotif();
  var p = el('profPop');
  if (!p) {
    p = document.createElement('div'); p.id = 'profPop';
    p.innerHTML = '<div class="nbg" onclick="tutupProf()"></div><div id="profKartu" role="dialog" aria-label="Profil"></div>';
    document.body.appendChild(p);
    window.addEventListener('resize', function () { if (PROF_BUKA) { profPos(); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && PROF_BUKA) { tutupProf(); } });
  }
  PROF_BUKA = true; p.classList.remove('tutup'); p.classList.add('on'); profPos(); profIsi();
  if (!PROF_C) { profMuat(); }
}
function tutupProf() {
  var p = el('profPop'); if (!p || !PROF_BUKA) { return; }
  PROF_BUKA = false; p.classList.add('tutup');
  setTimeout(function () { if (!PROF_BUKA) { p.classList.remove('on', 'tutup'); } }, 170);
}
function profMode(m) { tutupProf(); if (m !== MODE) { el('hMode').value = m; ubahMode(m); } }
function profDetail() { tutupProf(); DARI_BARIS = false; buka('profil'); }

/* ---------- Email (T0.6, Administrator) ---------- */
async function tampilEmail(info) {
  muat('Memuat…');
  var r = await ambil('email_status');
  if (r.kode_hasil !== 'OK') { el('isi').innerHTML = galatBox(r); return; }
  var d = r.data, a = d.antrean || {};
  var kuota = d.kuota_terbaca ? esc(d.kuota_sisa) : 'tidak terbaca';
  var peringatan = (d.kuota_terbaca && d.kuota_sisa <= d.cadangan_otp) ? '<p class="galat">Sisa kuota tinggal cadangan OTP (' + esc(d.cadangan_otp) + '). Email lain ditahan sampai kuota pulih.</p>' : '';
  var h = '<div class="kartu"><h3>Email</h3>' + (info ? '<p><b>' + info + '</b></p>' : '') +
    '<p>Sisa kuota Google hari ini: <b>' + kuota + '</b>. Terpakai menurut TEMPS: <b>' + esc(d.pemakaian_hari) + '</b> dari batas ' + esc(d.batas_harian) + '.</p>' + peringatan +
    '<p>Antrean: menunggu <b>' + esc(a.MENUNGGU || 0) + '</b>, sedang dikirim ' + esc(a.MENGIRIM || 0) + ', terkirim ' + esc(a.TERKIRIM || 0) + ', gagal <b>' + esc(a.GAGAL || 0) + '</b>.</p>' +
    (d.mode_uji ? '<p class="m">MODE UJI: semua email dialihkan ke akun pemilik dengan awalan [UJI].</p><button onclick="ujiEmailSaya()">Kirim notifikasi uji ke saya</button> ' : '') +
    '<button class="s" onclick="tampilEmail()">Muat ulang</button></div>';
  if (d.gagal_terbaru.length) {
    h += '<div class="kartu gulir"><h3>Gagal terkirim (terbaru)</h3><table><tr><th>Jenis</th><th>Percobaan</th><th>Waktu</th></tr>' +
      d.gagal_terbaru.map(function (g) { return '<tr><td>' + esc(g.jenis) + '</td><td>' + esc(g.percobaan) + '</td><td>' + esc(g.diubah_pada) + '</td></tr>'; }).join('') + '</table></div>';
  }
  el('isi').innerHTML = h;
}
async function ujiEmailSaya() {
  var r = await ambil('email_uji');
  if (r.kode_hasil !== 'OK') { tampilEmail('Gagal membuat notifikasi uji: ' + esc(r.kode_hasil) + ' ' + esc((r.data && r.data.alasan) || '')); return; }
  segarkanLonceng();
  tampilEmail('Notifikasi uji dibuat (' + esc(r.data.dibuat) + '). Email dikirim oleh Penggerak dalam maksimal 5 menit; periksa kotak masuk (juga folder spam) akun Anda dan lonceng.');
}
