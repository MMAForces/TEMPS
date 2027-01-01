/* TEMPS-Web | js/app/37-konfigurasi.js | dipecah dari Index.html v860 (baris 18615-19060) | Web 861 | 7 Des 2026 */
/* ---------- Konfigurasi ---------- */
var KONF = {tab: 'parameter', data: null, kal: null};
async function tampilKonfigurasi(tab) {   // T1.56: baris tab tetap (tidak ikut memuat); hanya isi di bawahnya yang memuat
  if (tab) KONF.tab = tab;
  var seq = KONF.seq = (KONF.seq || 0) + 1; if (typeof hh === 'function') { hh(); }
  var tabs = [['parameter', 'Parameter'], ['kalender', 'Kalender Kerja'], ['teks', 'Teks'], ['organisasi', 'Organisasi'], ['slide', 'Slide'], ['logo', 'Logo']];
  if (!document.querySelector('#isi .tab-lengket') || !el('konf')) {
    el('isi').innerHTML = '<div class="tab-lengket tb-hold">' + tbHtml('konf', tabs, KONF.tab, 'tampilKonfigurasi', {lepas: true, pn: 'konf'}) + '</div><div id="konfPita"></div><div id="konf"></div>';
  }
  tbSet(document.querySelector('#isi .tab-lengket .tb-wrap'), KONF.tab);
  if (!SEGAR_JALAN) { el('konfPita').innerHTML = ''; el('konf').innerHTML = skRangka(''); }
  if (!tab && !SEGAR_JALAN) { setTimeout(konfPraMuat, 300); }
  var rs = await Promise.all([ambil('parameter_daftar', {}, {cache: true}), ambil('kalender_daftar', {tahun: String(new Date().getFullYear())}, {cache: true})]);
  if (seq !== KONF.seq || !el('konf')) { return; }
  if (rs[0].kode_hasil !== 'OK') { el('konf').innerHTML = galatBox(rs[0]); return; }
  KONF.data = rs[0].data; KONF.kal = rs[1].kode_hasil === 'OK' ? rs[1].data : null;
  el('konfPita').innerHTML = (KONF.kal && KONF.kal.tahun_depan_kosong) ? '<div class="pita">Kalender kerja tahun ' + esc(KONF.kal.tahun_depan) + ' belum memiliki hari libur.</div>' : '';
  if (KONF.tab === 'parameter') gambarParameter(); else if (KONF.tab === 'kalender') tampilKalender(); else if (KONF.tab === 'organisasi') tampilOrganisasi(); else if (KONF.tab === 'slide') tampilSlide(); else if (KONF.tab === 'logo') tampilLogo(); else tampilTeks();
}

var KONF_PRA = 0;
function konfPraMuat() {   // T1.65: saat Konfigurasi dibuka, data semua tab diambil di latar agar pindah tab langsung tampil dari cache
  if (Date.now() - KONF_PRA < CA_TTL) { return; } KONF_PRA = Date.now();
  var th = String(new Date().getFullYear());
  (async function () {
    var daftar = [['teks_daftar', {}], ['org_status', {}], ['kalender_daftar', {tahun: th}], ['slide_hero_daftar', {}], ['logo_lihat', {}], ['aset_dok_lihat', {}]];
    for (var i = 0; i < daftar.length; i++) {
      var k = caKunci(daftar[i][0], daftar[i][1]);
      if (CA[k] && Date.now() - CA[k].t < CA_TTL) { continue; }
      try { var r = await panggil(daftar[i][0], daftar[i][1], {senyap: true}); } catch (e) { continue; }
      if (daftar[i][0] === 'slide_hero_daftar' && r && r.kode_hasil === 'OK') {
        for (var j = 0; j < r.data.slide.length; j++) {
          var id = r.data.slide[j].id; if (SLD.img[id]) { continue; }
          try { var g = await panggil('slide_hero_gambar', {id: id}, {senyap: true}); if (g.kode_hasil === 'OK') { SLD.img[id] = g.data.gambar; } } catch (e) {}
        }
      }
    }
  })();
}
function gambarParameter() {
  var d = KONF.data, per = {};
  d.parameter.forEach(function (p) { (per[p.kelompok] = per[p.kelompok] || []).push(p); });
  var h = '<p class="m">Hari ini ' + esc(d.hari_ini) + '. Perubahan berlaku ke depan dan tercatat di Log Audit.</p>';
  d.kelompok.forEach(function (g, gi) {
    var ps = per[g] || [];
    h += '<details class="pg"><summary><span class="pg-no">' + (gi + 1) + '</span><span class="pg-t">' + esc(g) + '</span><span class="pg-c">' + ps.length + '</span><span class="pg-k" aria-hidden="true"></span></summary><div class="isi">';
    ps.forEach(function (p) {
      var ubah = p.nilai !== p.nilai_awal;
      h += '<div class="par"><div class="par-a"><span class="kd">' + esc(p.kode) + '</span><span class="par-n">' + esc(p.nama) + '</span><span class="pil">' + esc(p.status) + '</span></div>' +
        '<div class="par-v"><span class="par-l">Nilai</span><span class="nilai">' + esc(p.nilai) + '</span>' + (ubah ? '<span class="m par-aw">awal: ' + esc(p.nilai_awal) + '</span>' : '') + '</div>' +
        (p.menunggu ? '<div class="par-w"><span class="pil w">Menunggu</span> menjadi <span class="nilai">' + esc(p.menunggu.nilai_baru) + '</span> pada ' + esc(p.menunggu.berlaku_dari) + '</div>' : '') + '<div class="par-b">';
      if (p.bisa_diubah) {
        h += '<button class="k" onclick="dlgUbah(\'' + p.kode + '\')">Ubah</button>';
        if (ubah || p.menunggu) h += '<button class="k s" onclick="dlgReset(\'' + p.kode + '\')">Kembalikan ke nilai awal</button>';
        if (p.menunggu) h += '<button class="k s" onclick="dlgBatal(\'' + p.kode + '\')">Batalkan perubahan menunggu</button>';
      } else h += '<span class="m par-t">Diatur di tab lain (Kalender Kerja / Teks / Toggle).</span> ';
      h += '<button class="k s" onclick="dlgRiwayat(\'' + p.kode + '\')">Riwayat</button></div></div>';
    });
    h += '</div></details>';
  });
  el('konf').innerHTML = h;
}
function par(kode) { return KONF.data.parameter.filter(function (p) { return p.kode === kode; })[0]; }
function petunjukTipe(t) {
  t = t || '';
  if (t.indexOf('BOBOT') === 0) return 'Angka dipisah garis miring, total 100 (contoh 20/30/30/20).';
  if (t === 'PECAHAN') return 'Pecahan a/b dari jumlah hari kerja dalam bulan; bukan Minggu dan bukan libur (contoh 2/3).';
  if (t === 'SKALA') return '5 angka naik dipisah garis miring (contoh 20/40/60/80/100).';
  if (t === 'JAM') return 'Format HH:MM-HH:MM; beberapa rentang dipisah titik koma (contoh 07:00-12:00;14:00-16:30).';
  if (t === 'WAKTU') return 'Format jam HH:MM (contoh 06:30).';
  if (t === 'ZONA') return 'WIB, WITA, atau WIT.';
  if (t.indexOf('INT') === 0) { var b = t.split(':'); return 'Bilangan bulat ' + b[1] + ' sampai ' + b[2] + '.'; }
  return 'Teks.';
}
function ketAwal(p) { return p.berlaku === 'PM' ? 'Berlaku mulai tanggal 1 bulan berikutnya atau yang lebih jauh (harus tanggal 1).' : p.berlaku === 'P' ? 'Berlaku mulai Senin berikutnya atau yang lebih jauh (harus hari Senin).' : 'Berlaku mulai 00:00 WIB hari berikutnya atau yang lebih jauh.'; }
function dlgUbah(kode) {
  var p = par(kode);
  dlg('<h3>Ubah ' + esc(p.kode) + '</h3><p>' + esc(p.nama) + '</p><p class="m">Nilai sekarang: <span class="nilai">' + esc(p.nilai) + '</span></p>' +
    '<label>Nilai baru</label><input id="fNilai" placeholder="Masukkan nilai" value="' + esc(p.menunggu ? p.menunggu.nilai_baru : p.nilai) + '"><div class="m">' + esc(petunjukTipe(p.tipe)) + '</div>' +
    '<label>Tanggal efektif</label>' + tglF('fTgl', p.tanggal_efektif_paling_awal, p.tanggal_efektif_paling_awal) + '<div class="m">' + esc(ketAwal(p)) + '</div>' +
    (p.menunggu ? '<div class="pita">Perubahan yang menunggu (' + esc(p.menunggu.nilai_baru) + ' pada ' + esc(p.menunggu.berlaku_dari) + ') akan diganti.</div>' : '') +
    (kode === 'P-01' ? '<label><input type="checkbox" id="fKonf" style="width:auto"> Saya paham mengubah zona waktu memengaruhi seluruh jadwal.</label>' : '') +
    '<label>Alasan <span>*</span></label><textarea id="fAlasan" rows="2" placeholder="Tulis alasan"></textarea><div class="galat" id="fGalat"></div>' +
    '<button id="fKirim" onclick="kirimUbah(\'' + kode + '\',\'parameter_ubah\')">Simpan</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
function dlgReset(kode) {
  var p = par(kode);
  dlg('<h3>Kembalikan ' + esc(p.kode) + ' ke nilai awal</h3><p>' + esc(p.nama) + '</p><p>Nilai awal: <span class="nilai">' + esc(p.nilai_awal) + '</span></p>' +
    '<label>Tanggal efektif</label>' + tglF('fTgl', p.tanggal_efektif_paling_awal, p.tanggal_efektif_paling_awal) + '<div class="m">' + esc(ketAwal(p)) + '</div>' +
    '<label>Alasan <span>*</span></label><textarea id="fAlasan" rows="2"></textarea><div class="galat" id="fGalat"></div>' +
    '<button id="fKirim" onclick="kirimUbah(\'' + kode + '\',\'parameter_reset\')">Kembalikan</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
function dlgBatal(kode) {
  dlg('<h3>Batalkan perubahan menunggu ' + esc(kode) + '</h3><label>Alasan <span>*</span></label><textarea id="fAlasan" rows="2"></textarea><div class="galat" id="fGalat"></div>' +
    '<button id="fKirim" onclick="kirimUbah(\'' + kode + '\',\'parameter_batal\')">Batalkan perubahan</button> <button class="s" onclick="tutupDlg()">Tutup</button>');
}
async function kirimUbah(kode, aksi) {
  var data = {kode: kode, alasan: el('fAlasan').value, kode_ketukan: uuid()};
  if (el('fNilai')) data.nilai_baru = el('fNilai').value;
  if (el('fTgl')) data.berlaku_dari = el('fTgl').value;
  if (el('fKonf')) data.konfirmasi = el('fKonf').checked;
  el('fKirim').disabled = true; el('fGalat').textContent = '';
  var r = await tulisAman(aksi, data), m = pesanHasil(r);
  if (m.ok) { tutupDlg(); tampilKonfigurasi('parameter'); } else { el('fGalat').textContent = m.teks; el('fKirim').disabled = false; }
}
async function dlgRiwayat(kode) {
  dlg('<h3>Riwayat ' + esc(kode) + '</h3><div id="rw">Memuat…</div><button class="s" onclick="tutupDlg()">Tutup</button>');
  var r = await ambil('parameter_riwayat', {kode: kode});
  if (r.kode_hasil !== 'OK') { el('rw').textContent = 'Gagal memuat.'; return; }
  var rw = r.data.riwayat;
  el('rw').innerHTML = rw.length ? '<div class="gulir"><table><tr><th>Waktu</th><th>Lama</th><th>Baru</th><th>Efektif</th><th>Status</th><th>Alasan</th></tr>' +
    rw.map(function (x) { return '<tr><td>' + esc(fmtW(x.dibuat_pada)) + '</td><td>' + esc(x.nilai_lama) + '</td><td>' + esc(x.nilai_baru) + '</td><td>' + esc(x.berlaku_dari) + '</td><td>' + esc(x.status) + '</td><td>' + esc(x.alasan) + '</td></tr>'; }).join('') + '</table></div>' : '<p class="m">Belum ada perubahan.</p>';
}

/* ---------- Kalender Kerja ---------- */
var CSV_TEKS = '';
async function tampilKalender(tahun) {
  var th = tahun || KONF.kalTahun || String(new Date().getFullYear()); KONF.kalTahun = th;
  var r = await ambil('kalender_daftar', {tahun: th}, {cache: true});
  if (r.kode_hasil !== 'OK') { el('konf').innerHTML = galatBox(r); return; }
  var d = r.data, y = new Date().getFullYear(), opsi = '';
  [y - 1, y, y + 1, y + 2].forEach(function (t) { opsi += '<option value="' + t + '"' + (String(t) === th ? ' selected' : '') + '>' + t + '</option>'; });
  KONF.libur = d.libur;
  var h = '<div class="kartu"><b>Hari libur</b><label>Tahun</label><select onchange="tampilKalender(this.value)">' + opsi + '</select>' +
    (d.libur.length ? '<div class="gulir"><table class="tb-libur"><tr><th>Tanggal</th><th>Nama</th><th>Sapaan</th><th>Kutipan</th><th>Sumber kutipan</th><th>Ucapan</th><th>Sumber</th><th></th></tr>' + d.libur.map(function (x) {
      return '<tr><td>' + esc(x.tanggal) + '</td><td>' + esc(x.nama) + '</td><td>' + esc(x.sapaan || '-') + '</td><td class="lb-t">' + esc(x.kutipan || '-') + '</td><td>' + esc(x.sumber_kutipan || '-') + '</td><td class="lb-t">' + esc(x.ucapan || '-') + '</td><td>' + esc(x.sumber) + '</td><td>' + (x.terkunci ? '<span class="m">terkunci</span>' : '<button class="k s" onclick="dlgLibur(\'' + x.id + '\')">Ubah</button> <button class="k s" onclick="hapusLibur(\'' + x.id + '\',\'' + x.versi + '\')">Hapus</button>') + '</td></tr>'; }).join('') + '</table></div>' : '<p class="m">Belum ada hari libur pada tahun ini.</p>') +
    '<p class="m">Senin sampai Sabtu hari kerja; Minggu libur. Tanggal yang sudah lewat tidak dapat diubah.</p></div>' +
    '<div class="kartu"><b>Tambah satu hari libur</b>' + tglF('kTgl', '') + '<input id="kNama" maxlength="100" placeholder="Nama libur"><div class="galat" id="kGalat"></div><button onclick="tambahLibur()">Tambah</button></div>' +
    '<div class="kartu"><b>Impor dari CSV</b><p class="m">Kolom: tanggal (AAAA-BB-HH), nama_libur, dan opsional kutipan, sumber, ucapan, sapaan (judul pesan) untuk kartu ucapan (kosong = teks bawaan). Pemisah koma, UTF-8.</p>' +
    '<button class="s" onclick="unduhTemplat()">Unduh templat CSV</button><input type="file" id="kFile" accept=".csv,text/csv" onchange="bacaBerkas(this)"><div id="kPrat"></div></div>';
  el('konf').innerHTML = h;
}
function unduhTemplat() {
  var b = new Blob(['﻿tanggal,nama_libur,kutipan,sumber,ucapan,sapaan\r\n2027-08-17,Hari Kemerdekaan RI,,,,\r\n'], {type: 'text/csv;charset=utf-8'});
  var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'TEMPS_Template_Impor_Hari_Libur.csv'; document.body.appendChild(a); a.click(); a.remove();
}
async function tambahLibur() {
  el('kGalat').textContent = '';
  var r = await tulisAman('kalender_tambah', {tanggal: el('kTgl').value, nama: el('kNama').value}), m = pesanHasil(r);
  if (m.ok) tampilKonfigurasi('kalender'); else el('kGalat').textContent = m.teks;
}
function dlgLibur(id) {
  var x = KONF.libur.filter(function (l) { return String(l.id) === id; })[0]; if (!x) return;
  dlg('<h3>Ubah hari libur</h3><p class="m">' + esc(x.tanggal) + '</p><label>Nama libur</label><input id="lNama" maxlength="100" value="' + esc(x.nama) + '">' +
    '<label>Sapaan (judul pesan)</label><input id="lSapaan" maxlength="80" value="' + esc(x.sapaan || '') + '">' +
    '<label>Kutipan</label><textarea id="lKutipan" rows="3" maxlength="180">' + esc(x.kutipan || '') + '</textarea>' +
    '<label>Sumber kutipan</label><input id="lSumber" maxlength="80" value="' + esc(x.sumber_kutipan || '') + '">' +
    '<label>Ucapan</label><textarea id="lUcapan" rows="3" maxlength="200">' + esc(x.ucapan || '') + '</textarea>' +
    '<p class="m">Kosongkan untuk memakai teks bawaan. Kutipan dan sumbernya diisi berpasangan.</p><div class="galat" id="lGalat"></div>' +
    '<button id="lKirim" onclick="simpanLibur(\'' + x.id + '\',\'' + x.versi + '\')">Simpan</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
async function simpanLibur(id, versi) {
  el('lKirim').disabled = true; el('lGalat').textContent = '';
  var r = await tulisAman('kalender_ubah', {id: id, versi: versi, nama: el('lNama').value, kutipan: el('lKutipan').value, sumber_kutipan: el('lSumber').value, ucapan: el('lUcapan').value, sapaan: el('lSapaan').value}), m = pesanHasil(r);
  if (m.ok) { tutupDlg(); tampilKonfigurasi('kalender'); } else { el('lGalat').textContent = m.teks; el('lKirim').disabled = false; }
}
async function hapusLibur(id, versi) {
  if (!confirm(tt('Hapus hari libur ini?'))) return;
  var r = await tulisAman('kalender_hapus', {id: id, versi: versi}), m = pesanHasil(r);
  if (m.ok) tampilKonfigurasi('kalender'); else alert(tt(m.teks));
}
function bacaBerkas(inp) {
  var f = inp.files[0]; if (!f) return;
  var fr = new FileReader();
  fr.onload = async function () {
    CSV_TEKS = String(fr.result);
    el('kPrat').innerHTML = 'Memeriksa…';
    var r = await ambil('kalender_pratinjau', {csv: CSV_TEKS});
    if (r.kode_hasil !== 'OK') { el('kPrat').innerHTML = '<div class="galat">' + esc((r.data && r.data.alasan) || r.kode_hasil) + '</div>'; return; }
    var rs = r.data.ringkas, warna = {BARU: 'ok', PERBARUI: 'w', SUDAH_ADA: '', TIDAK_VALID: 'e'}, ubah = rs.PERBARUI || 0;
    el('kPrat').innerHTML = '<p>Baru: <b>' + rs.BARU + '</b> | Teks diperbarui: <b>' + ubah + '</b> | Sudah ada: ' + rs.SUDAH_ADA + ' | Tidak valid: ' + rs.TIDAK_VALID + '</p><div class="gulir"><table><tr><th>Baris</th><th>Tanggal</th><th>Nama</th><th>Sapaan</th><th>Kutipan</th><th>Sumber kutipan</th><th>Ucapan</th><th>Status</th></tr>' +
      r.data.baris.map(function (x) { return '<tr><td>' + x.no + '</td><td>' + esc(x.tanggal) + '</td><td>' + esc(x.nama) + '</td><td>' + esc(x.sapaan || '') + '</td><td>' + esc(x.kutipan || '') + '</td><td>' + esc(x.sumber || '') + '</td><td>' + esc(x.ucapan || '') + '</td><td><span class="pil ' + warna[x.status] + '">' + x.status + '</span> ' + esc(x.alasan) + '</td></tr>'; }).join('') + '</table></div>' +
      (rs.BARU + ubah > 0 ? '<button id="kSimpan" onclick="simpanCsv()">Simpan ' + (rs.BARU + ubah) + ' baris</button>' : '<p class="m">Tidak ada baris baru untuk disimpan.</p>') + '<div class="galat" id="kGalat2"></div>';
  };
  fr.readAsText(f, 'UTF-8');
}
async function simpanCsv() {
  el('kSimpan').disabled = true;
  var r = await tulisAman('kalender_simpan', {csv: CSV_TEKS}), m = pesanHasil(r);
  if (m.ok) tampilKonfigurasi('kalender'); else { el('kGalat2').textContent = m.teks; el('kSimpan').disabled = false; }
}

/* ---------- Organisasi dan master (T1.2) ---------- */
var ORG = {data: null, csv: '', wil: null, prov: ''};
var JABATAN_AWAL_UI = [['Rearing Technician', 'EMPLOYEE'], ['Field Technician', 'EMPLOYEE'], ['Mahasiswa Magang/Riset', 'STUDENT'], ['Siswa Magang/PKL', 'STUDENT']];
function hariLokal() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function pilStatus(s) {
  var m = {SELESAI: ['ok', 'Selesai'], BELUM: ['w', 'Belum'], NANTI: ['', 'Nanti'], TAHAP_LAIN: ['', 'Tahap lain'], ACTIVE: ['ok', 'Aktif'], INACTIVE: ['', 'Nonaktif'], ARCHIVED: ['', 'Diarsipkan']}[s] || ['', s];
  return '<span class="pil ' + m[0] + '">' + esc(m[1]) + '</span>';
}
async function orgTulis(aksi, data, galatId, sukses) {
  var g = el(galatId); if (g) g.textContent = '';
  var r = await tulisAman(aksi, data), m = pesanHasil(r);
  if (m.ok) { if (sukses) sukses(r); else tampilOrganisasi(); }
  else if (g) { g.textContent = m.teks; } else { alert(tt(m.teks)); }
  return m;
}
async function tampilOrganisasi() {
  if (!el('konf')) return;
  var r = await ambil('org_status', {}, {cache: true});
  if (r.kode_hasil !== 'OK') { el('konf').innerHTML = galatBox(r); return; }
  var d = ORG.data = r.data, h = '';
  var pct = d.total ? Math.round(d.selesai * 100 / d.total) : 0;
  h += '<div class="kartu"><h3>Setup awal</h3><p>' + esc(d.selesai + ' dari ' + d.total + ' langkah selesai') + '</p>' +
    '<div style="height:8px;border-radius:6px;background:var(--chip);margin:6px 0 10px"><div style="height:8px;border-radius:6px;background:var(--okfg);width:' + pct + '%"></div></div>' +
    d.langkah.map(function (l) {
      return '<div class="baris" style="padding:6px 0"><div class="grow"><b>' + l.no + '.</b> ' + esc(l.judul) + (l.ket ? '<div class="m">' + esc(l.ket) + '</div>' : '') + '</div>' + pilStatus(l.status) + '</div>';
    }).join('') + '</div>';

  // Struktur
  h += '<div class="kartu"><h3>Struktur organisasi</h3>';
  if (!d.group) {
    h += '<p class="m">Belum ada Group Department aktif. Buat dulu; hanya satu yang boleh aktif pada satu waktu.</p>' +
      '<label>Nama Group Department</label><input id="oGrp" maxlength="100" placeholder="Contoh: Corporate Development Group Department"><label>Kode singkat (opsional)</label><input id="oGrpK" maxlength="8" placeholder="Contoh: BUMI" autocapitalize="characters">' +
      '<button onclick="orgBuatGroup()">Buat Group Department</button>';
  } else {
    h += '<div class="baris" style="padding:4px 0"><div class="grow"><b>' + unitNama(d.group) + '</b><div class="m">Group Department | Head: ' + esc(d.group.jabatan_head) + '</div></div>' +
      '<button class="k s" onclick="orgDlgNama(\'GROUP\',\'' + esc(d.group.id) + '\')">Ubah Nama</button> <button class="k s" onclick="orgDlgKode(\'GROUP\',\'' + esc(d.group.id) + '\')">Ubah Kode</button></div>';
    h += '<h4 style="margin:14px 0 4px">Department</h4>';
    if (!d.departments.length) { h += '<p class="m">Belum ada Department.</p>'; }
    d.departments.forEach(function (x) {
      h += '<div class="par" style="padding:8px 0;border-top:1px solid var(--line)"><div class="baris" style="padding:0"><div class="grow"><b>' + unitNama(x) + '</b> ' + pilStatus(x.status) +
        (x.pemilik_di_sini ? ' <span class="pil ok">' + esc('Kamu ditempatkan di sini') + '</span>' : '') +
        '<div class="m">Head: ' + esc(x.jabatan_head) + '</div></div></div><div style="margin-top:6px">' +
        (x.status === 'ACTIVE' ? '<button class="k s" onclick="orgDlgNama(\'DEPT\',\'' + esc(x.id) + '\')">Ubah Nama</button> ' : '') + '<button class="k s" onclick="orgDlgKode(\'DEPT\',\'' + esc(x.id) + '\')">Ubah Kode</button> ' +
        (x.status === 'ACTIVE' && !d.pemilik_ditempatkan ? '<button class="k" onclick="orgTempatkan(\'' + esc(x.id) + '\')">Tempatkan saya sebagai Staff</button> ' : '') +
        '<button class="k s" onclick="orgStatusDept(\'' + esc(x.id) + '\',\'' + (x.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE') + '\')">' + (x.status === 'ACTIVE' ? 'Nonaktifkan' : 'Aktifkan kembali') + '</button></div></div>';
    });
    h += '<label>Tambah Department</label><input id="oDept" maxlength="100" placeholder="Nama Department"><input id="oDeptK" maxlength="8" placeholder="Kode singkat (opsional), mis. BUMI" autocapitalize="characters" style="margin-top:6px"><button onclick="orgBuatDept()">Tambah Department</button>';
  }
  h += '<div class="galat" id="oGalatS"></div></div>';

  // Ubah Nama terjadwal dan riwayat nama
  var ter = d.nama_terjadwal || [], rw = d.riwayat_nama || [];
  if (ter.length || rw.length) {
    h += '<div class="kartu"><h3>Ubah Nama</h3>';
    if (ter.length) {
      h += '<h4 style="margin:6px 0 4px">Terjadwal</h4>';
      ter.forEach(function (x, i) {
        h += '<div class="baris" style="cursor:default;align-items:flex-start"><div class="grow"><b>' + esc(x.nama_lama) + ' → ' + esc(x.nama_baru) + '</b><div class="m">' + esc(x.jenis === 'GROUP' ? 'Group Department' : 'Department') + ' · berlaku ' + tglPendek(x.tanggal) + '</div>' +
          (x.status === 'DITAHAN' ? '<div style="margin-top:6px"><span class="pill p-bad" style="position:static">Ditahan</span></div><div class="m">' + esc(x.alasan) + '</div>' : '') +
          '<div class="galat" id="oGalatN_' + i + '" role="alert"></div><div style="margin-top:8px"><button class="s" onclick="orgBatalNama(\'' + esc(x.id) + '\',' + i + ')">Batalkan</button></div></div></div>';
      });
    }
    if (rw.length) {
      h += '<h4 style="margin:14px 0 4px">Riwayat nama</h4>' + rw.slice(0, 8).map(function (x) {
        return '<div class="baris" style="cursor:default;padding:4px 0"><div class="grow">' + esc(x.nama_lama) + ' → ' + esc(x.nama_baru) + '<div class="m">' + esc(x.jenis === 'GROUP' ? 'Group Department' : 'Department') + ' · ' + tglPendek(x.tanggal) + '</div></div></div>';
      }).join('');
    }
    h += '</div>';
  }

  // Jabatan
  h += '<div class="kartu"><h3>Jabatan Formal Working Member</h3><p class="m">Dipilih Administrator saat Approve. Item yang sudah dipakai dinonaktifkan, tidak dihapus. Jabatan Student menentukan jenis institusinya.</p>';
  [['EMPLOYEE', 'Employee'], ['STUDENT', 'Student']].forEach(function (t) {
    var daftar = d.jabatan.filter(function (j) { return j.person_type_berlaku === t[0]; });
    h += '<h4 style="margin:10px 0 4px">' + t[1] + '</h4>' + (daftar.length ? daftar.map(function (j) {
      var inst = '';
      if (t[0] === 'STUDENT') {
        inst = '<div class="m"><label for="jI_' + esc(j.id) + '" style="display:inline">Jenis institusi</label>: <select id="jI_' + esc(j.id) + '" onchange="orgJenisJabatan(\'' + esc(j.id) + '\',this.value)">' +
          (j.jenis_institusi ? '' : '<option value="">Belum diatur: pengguna memilih sendiri</option>') +
          '<option value="PERGURUAN_TINGGI"' + (j.jenis_institusi === 'PERGURUAN_TINGGI' ? ' selected' : '') + '>Perguruan Tinggi</option><option value="SEKOLAH_MENENGAH"' + (j.jenis_institusi === 'SEKOLAH_MENENGAH' ? ' selected' : '') + '>Sekolah Menengah</option></select></div>';
      }
      return '<div class="baris" style="padding:4px 0"><div class="grow">' + esc(j.nama) + ' ' + pilStatus(j.status) + inst + '</div><button class="k s" onclick="orgStatusJabatan(\'' + esc(j.id) + '\',\'' + (j.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE') + '\')">' +
        (j.status === 'ACTIVE' ? 'Nonaktifkan' : 'Aktifkan kembali') + '</button></div>';
    }).join('') : '<p class="m">Belum ada.</p>');
  });
  var kurang = JABATAN_AWAL_UI.filter(function (a) { return !d.jabatan.some(function (j) { return j.person_type_berlaku === a[1] && j.nama.toLowerCase() === a[0].toLowerCase(); }); });
  h += '<label>Tambah Jabatan Formal</label><input id="oJab" maxlength="100" placeholder="Nama jabatan"><select id="oJabTipe" onchange="orgJabatanTipe()"><option value="EMPLOYEE">Employee</option><option value="STUDENT">Student</option></select>' +
    '<div id="oJabInstB" hidden><label for="oJabInst">Jenis institusi <span>*</span></label><select id="oJabInst"><option value="">Pilih jenis institusi</option><option value="PERGURUAN_TINGGI">Perguruan Tinggi</option><option value="SEKOLAH_MENENGAH">Sekolah Menengah</option></select></div>' +
    '<button onclick="orgTambahJabatan()">Tambah Jabatan</button>' + (kurang.length ? ' <button class="s" onclick="orgJabatanAwal()">Muat jabatan awal (' + kurang.length + ')</button>' : '') +
    '<div class="galat" id="oGalatJ"></div></div>';

  // Wilayah
  var w = d.wilayah;
  h += '<div class="kartu"><h3>Master Wilayah</h3><p>' + esc(w.provinsi + ' provinsi, ' + w.kabkota + ' kab/kota aktif (resmi: ' + w.resmi_provinsi + ' dan ' + w.resmi_kabkota + ')') + '</p>' +
    (w.tanggal_sumber ? '<p class="m">Tanggal sumber data: ' + esc(w.tanggal_sumber) + '. Verifikasi terhadap lampiran resmi Kemendagri sebelum dipakai sungguhan.</p>' : '<p class="m">Belum dimuat.</p>') +
    '<b>Impor dari CSV</b><p class="m">Kolom: kode_provinsi, nama_provinsi, kode_kabkota, nama_kabkota, jenis. Pemisah koma, UTF-8. Baris yang sudah ada dilewati.</p>' +
    '<label>Tanggal sumber data</label>' + tglF('wTgl', hariLokal()) + '<input type="file" id="wFile" accept=".csv,text/csv" onchange="wilBerkas(this)"><div id="wPrat"></div>' +
    '<div style="margin-top:12px"><button class="s" onclick="wilBuka()">Kelola daftar wilayah</button></div><div id="wKelola"></div><div class="galat" id="oGalatW"></div></div>';
  el('konf').innerHTML = h;
}

async function orgBuatGroup() { await orgTulis('group_buat', {nama: el('oGrp').value, kode: el('oGrpK').value}, 'oGalatS'); }
async function orgBuatDept() { await orgTulis('dept_buat', {nama: el('oDept').value, kode: el('oDeptK').value}, 'oGalatS'); }
async function orgTempatkan(id) { await orgTulis('tempatkan_pemilik', {department_id: id}, 'oGalatS'); }
async function orgStatusDept(id, st) { await orgTulis('dept_status', {id: id, status: st}, 'oGalatS'); }
function orgDlgNama(jenis, id) {
  var d = ORG.data, nama = '';
  if (jenis === 'GROUP') { nama = d.group.nama; } else { nama = d.departments.filter(function (x) { return x.id === id; })[0].nama; }
  dlg('<h3>Ubah Nama</h3><label>Nama baru <span>*</span></label><input id="fNama" maxlength="100" placeholder="Masukkan nama" value="' + esc(nama) + '"><label>Berlaku mulai</label>' + tglF('fTgl', hariLokal(), hariLokal()) + '<p class="m">Hari ini berlaku langsung; tanggal berikutnya dijadwalkan. Nama lama tersimpan di riwayat, sertifikat yang sudah terbit tidak berubah.</p><div class="galat" id="fGalat"></div>' +
    '<button id="fKirim" onclick="orgKirimNama(\'' + jenis + '\',\'' + esc(id) + '\')">Simpan</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
async function orgKirimNama(jenis, id) {
  el('fKirim').disabled = true;
  var m = await orgTulis('unit_nama', {jenis: jenis, id: id, nama: el('fNama').value, tanggal_berlaku: el('fTgl').value || hariLokal()}, 'fGalat', function () { tutupDlg(); tampilOrganisasi(); });
  if (!m.ok) { el('fKirim').disabled = false; }
}
function orgDlgKode(jenis, id) {
  var d = ORG.data, k = jenis === 'GROUP' ? (d.group.kode || '') : (d.departments.filter(function (x) { return x.id === id; })[0].kode || '');
  dlg('<h3>Ubah Kode</h3><label for="fKode">Kode singkat (opsional)</label><input id="fKode" maxlength="8" autocapitalize="characters" placeholder="Contoh: BUMI" value="' + esc(k) + '"><p class="m">2 sampai 8 huruf atau angka, tidak boleh sama dengan kode lain. Kosongkan untuk menghapus kode. Berlaku langsung.</p><div class="galat" id="fGalat" role="alert"></div>' +
    '<button id="fKirim" onclick="orgKirimKode(\'' + jenis + '\',\'' + esc(id) + '\')">Simpan</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
async function orgKirimKode(jenis, id) {
  el('fKirim').disabled = true;
  var m = await orgTulis('unit_kode', {jenis: jenis, id: id, kode: el('fKode').value}, 'fGalat', function () { tutupDlg(); tampilOrganisasi(); });
  if (!m.ok) { el('fKirim').disabled = false; }
}
async function orgBatalNama(id, i) { await orgTulis('unit_nama_batal', {id: id}, 'oGalatN_' + i); }
function orgJabatanTipe() { el('oJabInstB').hidden = el('oJabTipe').value !== 'STUDENT'; }
async function orgTambahJabatan() { await orgTulis('jabatan_tambah', {nama: el('oJab').value, person_type_berlaku: el('oJabTipe').value, jenis_institusi: el('oJabTipe').value === 'STUDENT' ? el('oJabInst').value : ''}, 'oGalatJ'); }
async function orgJenisJabatan(id, v) { if (v) { await orgTulis('jabatan_institusi', {id: id, jenis_institusi: v}, 'oGalatJ'); } }
async function orgStatusJabatan(id, st) { await orgTulis('jabatan_status', {id: id, status: st}, 'oGalatJ'); }
async function orgJabatanAwal() { await orgTulis('jabatan_awal', {}, 'oGalatJ'); }

function wilBerkas(inp) {
  var f = inp.files[0]; if (!f) return;
  var fr = new FileReader();
  fr.onload = async function () {
    ORG.csv = String(fr.result);
    el('wPrat').innerHTML = 'Memeriksa…';
    var r = await ambil('wilayah_pratinjau', {csv: ORG.csv});
    if (r.kode_hasil !== 'OK') { el('wPrat').innerHTML = '<div class="galat">' + esc((r.data && r.data.alasan) || r.kode_hasil) + '</div>'; return; }
    var rs = r.data.ringkas, baru = rs.PROVINSI_BARU + rs.KABKOTA_BARU, w = ORG.data.wilayah;
    var jml = (rs.PROVINSI_BARU + rs.PROVINSI_SUDAH_ADA !== w.resmi_provinsi) || (rs.KABKOTA_BARU + rs.KABKOTA_SUDAH_ADA !== w.resmi_kabkota);
    el('wPrat').innerHTML = '<p>' + esc('Provinsi baru: ' + rs.PROVINSI_BARU + ' (sudah ada ' + rs.PROVINSI_SUDAH_ADA + ') | Kab/kota baru: ' + rs.KABKOTA_BARU + ' (sudah ada ' + rs.KABKOTA_SUDAH_ADA + ') | Tidak valid: ' + rs.TIDAK_VALID) + '</p>' +
      (jml ? '<div class="pita">Jumlah baris tidak sama dengan data resmi (38 provinsi dan 514 kab/kota). Pastikan berkas sumbernya benar.</div>' : '') +
      (r.data.tidak_valid.length ? '<div class="gulir"><table><tr><th>Baris</th><th>Kode</th><th>Nama</th><th>Masalah</th></tr>' + r.data.tidak_valid.map(function (x) {
        return '<tr><td>' + x.no + '</td><td>' + esc(x.kode) + '</td><td>' + esc(x.nama) + '</td><td>' + esc(x.alasan) + '</td></tr>'; }).join('') + '</table></div>' : '') +
      (rs.TIDAK_VALID > 0 ? '<p class="m">Perbaiki berkas lalu pilih lagi. Berkas dengan baris tidak valid tidak disimpan.</p>' :
        (baru > 0 ? '<button id="wSimpan" onclick="wilSimpan()">Simpan ' + baru + ' baris baru</button>' : '<p class="m">Tidak ada baris baru untuk disimpan.</p>'));
  };
  fr.readAsText(f, 'UTF-8');
}
async function wilSimpan() {
  el('wSimpan').disabled = true; el('wPrat').insertAdjacentHTML('beforeend', '<p class="m" id="wTunggu">Menyimpan… ini bisa memakan waktu beberapa detik.</p>');
  var m = await orgTulis('wilayah_simpan', {csv: ORG.csv, tanggal_sumber: el('wTgl').value}, 'oGalatW');
  if (!m.ok) { el('wSimpan').disabled = false; var t = el('wTunggu'); if (t) t.remove(); }
}
async function wilBuka(provId) {
  var r = await ambil('wilayah_daftar', provId ? {provinsi_id: provId} : {});
  if (r.kode_hasil !== 'OK') { el('wKelola').innerHTML = galatBox(r); return; }
  ORG.wil = r.data; ORG.prov = provId || ORG.prov;
  if (!r.data.provinsi.length) { el('wKelola').innerHTML = '<p class="m">Belum ada data wilayah.</p>'; return; }
  var h = '<label>Provinsi</label><select onchange="wilBuka(this.value)"><option value="">Pilih provinsi…</option>' + r.data.provinsi.map(function (p) {
    return '<option value="' + esc(p.id) + '"' + (p.id === ORG.prov ? ' selected' : '') + '>' + esc(p.kode + ' ' + p.nama + (p.status !== 'ACTIVE' ? ' (nonaktif)' : '') + ' - ' + p.jumlah) + '</option>'; }).join('') + '</select>';
  if (ORG.prov) {
    var pv = r.data.provinsi.filter(function (p) { return p.id === ORG.prov; })[0];
    h += '<div class="baris" style="padding:4px 0"><div class="grow"><b>' + esc(pv.nama) + '</b> ' + pilStatus(pv.status) + '</div>' +
      '<button class="k s" onclick="wilDlgNama(\'' + esc(pv.id) + '\')">Ubah Nama</button> <button class="k s" onclick="wilStatus(\'' + esc(pv.id) + '\',\'' + (pv.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE') + '\')">' + (pv.status === 'ACTIVE' ? 'Nonaktifkan' : 'Aktifkan kembali') + '</button></div>';
    h += '<div class="gulir"><table><tr><th>Kode</th><th>Nama</th><th></th></tr>' + r.data.kabkota.map(function (x) {
      return '<tr><td>' + esc(x.kode) + '</td><td>' + esc(x.nama) + (x.status !== 'ACTIVE' ? ' ' + pilStatus(x.status) : '') + '</td><td><button class="k s" onclick="wilDlgNama(\'' + esc(x.id) + '\')">Ubah Nama</button> ' +
        '<button class="k s" onclick="wilStatus(\'' + esc(x.id) + '\',\'' + (x.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE') + '\')">' + (x.status === 'ACTIVE' ? 'Nonaktifkan' : 'Aktifkan kembali') + '</button></td></tr>'; }).join('') + '</table></div>' +
      '<b>Tambah kab/kota</b><input id="wKode" maxlength="5" placeholder="Kode, contoh 16.20"><select id="wJenis"><option value="Kabupaten">Kabupaten</option><option value="Kota">Kota</option></select><input id="wNama" maxlength="100" placeholder="Nama, diawali Kabupaten atau Kota">' +
      '<button onclick="wilTambah()">Tambah</button>';
  }
  el('wKelola').innerHTML = h;
}
function wilCari(id) {
  var w = ORG.wil; var p = w.provinsi.filter(function (x) { return x.id === id; })[0];
  return p || w.kabkota.filter(function (x) { return x.id === id; })[0];
}
function wilDlgNama(id) {
  var x = wilCari(id);
  dlg('<h3>Ubah Nama</h3><label>Nama baru <span>*</span></label><input id="fNama" maxlength="100" placeholder="Masukkan nama" value="' + esc(x.nama) + '"><div class="galat" id="fGalat"></div>' +
    '<button id="fKirim" onclick="wilKirimNama(\'' + esc(id) + '\')">Simpan</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
async function wilKirimNama(id) {
  el('fKirim').disabled = true;
  var m = await orgTulis('wilayah_ubah', {id: id, versi: wilCari(id).versi, nama: el('fNama').value}, 'fGalat', function () { tutupDlg(); wilBuka(ORG.prov); tampilOrganisasiRingkas(); });
  if (!m.ok) { el('fKirim').disabled = false; }
}
async function wilStatus(id, st) {
  await orgTulis('wilayah_ubah', {id: id, versi: wilCari(id).versi, status: st}, 'oGalatW', function () { wilBuka(ORG.prov); tampilOrganisasiRingkas(); });
}
async function wilTambah() {
  await orgTulis('wilayah_tambah', {provinsi_id: ORG.prov, kode: el('wKode').value, jenis: el('wJenis').value, nama: el('wNama').value}, 'oGalatW', function () { wilBuka(ORG.prov); tampilOrganisasiRingkas(); });
}
async function tampilOrganisasiRingkas() { var r = await ambil('org_status'); if (r.kode_hasil === 'OK') { ORG.data = r.data; } }

/* ---------- Teks berversi ---------- */
async function tampilTeks() {
  var r = await ambil('teks_daftar', {}, {cache: true});
  if (r.kode_hasil !== 'OK') { el('konf').innerHTML = galatBox(r); return; }
  KONF.teks = r.data;
  var h = '<p class="m">Perubahan membuat versi baru; catatan lama tetap pada versinya.</p>';
  r.data.teks.forEach(function (t) {
    h += '<div class="kartu"><b>' + esc(t.judul) + '</b> <span class="pil">versi berlaku ' + esc(t.berlaku ? t.berlaku.versi : '-') + ' dari ' + t.jumlah_versi + '</span>' +
      '<pre>' + esc(t.berlaku ? t.berlaku.isi.slice(0, 400) + (t.berlaku.isi.length > 400 ? '…' : '') : '(kosong)') + '</pre>' +
      '<button class="k" onclick="dlgTeks(\'' + t.jenis + '\')">Ubah</button><button class="k s" onclick="dlgRiwayatTeks(\'' + t.jenis + '\')">Riwayat</button></div>';
  });
  h += '<div class="kartu"><b>Toggle penanda tangan</b><p class="m">' + r.data.toggle.map(function (t) { return 'Level ' + t.level + ': ' + (t.aktif ? 'aktif' : 'tidak aktif'); }).join(' | ') + '</p><p class="m">Pengubahan toggle tersedia pada tahap dokumen penyelesaian.</p></div>';
  el('konf').innerHTML = h;
}
/* ---------- Logo aplikasi (31 Okt 2026) ---------- */
var LGO = {data: null, foto: ''};
function kecilkanLogo(f, sukses, gagal) {
  if (!f) return;
  if (!/^image\/(jpeg|png)$/.test(f.type)) { gagal('Logo harus JPEG atau PNG'); return; }
  var rd = new FileReader();
  rd.onload = function () {
    var im = new Image();
    im.onload = function () {
      // WEB 1134: tanpa bingkai atau latar tambahan; gambar dipakai apa adanya di kanvas persegi transparan
      var buat = function (T) { var c = document.createElement('canvas'), x = c.getContext('2d'); c.width = T; c.height = T; var k = Math.min(T / im.width, T / im.height), w = im.width * k, h = im.height * k; x.imageSmoothingQuality = 'high'; x.drawImage(im, (T - w) / 2, (T - h) / 2, w, h); return c.toDataURL('image/png'); };
      var u = buat(512);
      if (u.length > 440000) { u = buat(256); }
      if (u.length > 440000) { gagal('Logo terlalu besar; pilih gambar lain'); return; }
      sukses(u);
    };
    im.onerror = function () { gagal('Berkas bukan gambar yang sah'); };
    im.src = rd.result;
  };
  rd.readAsDataURL(f);
}
async function tampilLogo() {
  el('konf').innerHTML = skRangka('');
  var r = await ambil('logo_lihat', {}, {cache: true});
  if (r.kode_hasil !== 'OK') { el('konf').innerHTML = galatBox(r); return; }
  LGO.data = r.data; LGO.foto = '';
  gambarLogo(r.data.ada ? (r.data.gambar || LOGO.gambar) : '');
  if (r.data.ada && !r.data.gambar && !LOGO.gambar) { var g = await panggil('logo_lihat', {}, {senyap: true}); if (g.kode_hasil === 'OK' && g.data.gambar && el('konf')) { LOGO = {id: g.data.id, gambar: g.data.gambar}; simpanLokal('temps_logo', JSON.stringify(LOGO)); logoTerap(g.data.gambar); gambarLogo(g.data.gambar); } }
}
function gambarLogo(gb) {
  var d = LGO.data || {}, ada = !!d.ada;
  var h = '<div class="pita">Logo tampil di samping tulisan TEMPS (menu, layar masuk, panel kiri) dan menjadi ikon tab browser serta ikon aplikasi di layar utama HP (di HP yang sudah memasang, pergantian bisa terlambat). Gambar dipakai apa adanya, tanpa bingkai tambahan; paling baik PNG persegi (512 x 512) berlatar transparan. Logo terlihat oleh siapa pun yang membuka TEMPS sebelum masuk.</div>' +
    '<div class="kartu"><h3>Logo aplikasi</h3><div class="lg-prev">' + (gb ? '<img alt="" src="' + esc(gb) + '">' : '<div class="lg-kos">' + (ada ? 'Memuat…' : 'Belum ada logo') + '</div>') + '<span class="lg-t">TEMPS</span></div>' +
    '<input type="file" id="lgIn" accept="image/jpeg,image/png" hidden onchange="lgPilih(this)">' +
    '<div class="sp-aksi"><button type="button" onclick="el(\'lgIn\').value=\'\'; el(\'lgIn\').click()">' + (ada ? 'Ganti logo' : 'Unggah logo') + '</button>' + (ada ? '<button type="button" class="s sp-hapus" onclick="lgHapus()">Hapus logo</button>' : '') + '</div></div>';
  el('konf').innerHTML = h + '<div id="adkLogo"></div>'; adkLogoMuat();
}
function lgPilih(inp) {
  var f = inp.files && inp.files[0]; LGO.foto = '';
  if (!f) return;
  dlg('<h3>Logo aplikasi</h3><div class="m">Memproses gambar…</div>');
  kecilkanLogo(f, function (u) {
    LGO.foto = u;
    dlg('<h3>Simpan logo ini?</h3><div class="pv-fr"><img alt="" src="' + esc(u) + '"></div><p class="m">Logo lama (bila ada) diganti.</p><div class="galat" id="lgGalat"></div>' +
      '<div class="cr-aksi"><button id="lgKirim" onclick="lgKirim()">Simpan logo</button><button class="s" onclick="tutupDlg(); LGO.foto = \'\'">Batal</button></div>');
  }, function (m) { dlg('<h3>Logo aplikasi</h3><div class="galat">' + esc(m) + '</div><button class="s" onclick="tutupDlg()">Tutup</button>'); });
}
async function lgKirim() {
  if (!LGO.foto) return;
  el('lgKirim').disabled = true; el('lgGalat').textContent = '';
  var u = LGO.foto, r = await tulisAman('logo_simpan', {foto: u}), m = pesanHasil(r);
  if (m.ok) { LOGO = {id: (r.data && r.data.id) || '', gambar: u}; simpanLokal('temps_logo', JSON.stringify(LOGO)); logoTerap(u); LGO.foto = ''; tutupDlg(); tampilLogo(); }
  else { el('lgGalat').textContent = m.teks; el('lgKirim').disabled = false; }
}
function lgHapus() {
  dlg('<h3>Hapus logo?</h3><p>Tulisan TEMPS tampil tanpa logo dan ikon kembali ke bawaan. Berkas logo masuk Tempat Sampah Drive.</p><div class="galat" id="fGalat"></div><button id="fKirim" onclick="lgHapusKirim()">Hapus</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
async function lgHapusKirim() {
  el('fKirim').disabled = true; el('fGalat').textContent = '';
  var r = await tulisAman('logo_hapus', {}), m = pesanHasil(r);
  if (m.ok) { LOGO = {id: '', gambar: ''}; simpanLokal('temps_logo', ''); logoTerap(''); tutupDlg(); tampilLogo(); } else { el('fGalat').textContent = m.teks; el('fKirim').disabled = false; }
}
