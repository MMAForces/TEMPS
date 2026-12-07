/* TEMPS-Web | js/app/35-lokasi-rkhgen.js | dipecah dari Index.html v860 (baris 18173-18326) | Web 861 | 7 Des 2026 */
/* ---- CH-105: katalog lokasi dan RKH generator (kartu di Profil Staff) ---- */
var LOK = {d: null, i: -1}, RKG = {d: null};
async function lokMuat() {
  var r = await ambil('lok_daftar', {}); if (!el('lokWadah') && !el('apLok')) { return; }
  if (r.kode_hasil !== 'OK') { if (el('lokWadah')) { el('lokWadah').innerHTML = ''; } return; }
  var baru = r.data.lokasi || [], beda = JSON.stringify(baru) !== JSON.stringify(LOK.d), w1 = el('lokWadah'), w2 = el('apLok'); LOK.d = baru;
  if (beda || (w1 && !w1.innerHTML)) { lokGambar(); } if (beda || (w2 && !w2.innerHTML)) { apLokGambar(); }   // Index 734: gambar ulang hanya bila beda
}
function lokGambar() {
  var w = el('lokWadah'); if (!w || !LOK.d) { return; }
  var pend = LOK.d.filter(function (x) { return x.status === 'PENDING'; }).length;
  var lbl = {PENDING: ['p-wait', 'Menunggu persetujuan'], ACTIVE: ['p-ok', 'Aktif'], NONAKTIF: ['p-off', 'Nonaktif']};
  var h = '<div class="kartu"><h3 class="lk1">Lokasi kegiatan' + (pend ? ' <span class="pill p-wait" style="position:static">' + pend + ' menunggu</span>' : '') + '</h3>' +
    '<p class="m">Daftar lokasi yang dipilih anggota tim pada kolom Lokasi di RKH. Lokasi baru yang diketik anggota menunggu keputusan Anda: <b>Terima</b> apa adanya, atau <b>Revisi</b> (ketik nama baru, atau pilih lokasi resmi dari katalog bila anggota salah ketik).</p>' +
    '<div class="lok-add"><input id="lokBaru" maxlength="100" placeholder="Nama lokasi baru" onkeydown="if(event.key===\'Enter\'){event.preventDefault();lokTambah();}"><button type="button" class="s" onclick="lokTambah()">+ Lokasi</button></div><div class="galat" id="lokG" role="alert"></div>';
  if (!LOK.d.length) { h += '<p class="m">Belum ada lokasi.</p>'; }
  LOK.d.forEach(function (x, i) {
    var b = '';
    if (x.status === 'PENDING') { b = '<button class="s" onclick="buka(\'approval\')">Putuskan di Approval</button>'; }   // Index 661: Terima/Revisi dipindah ke menu Approval
    else if (x.status === 'ACTIVE') { b = '<button class="s" onclick="lokUbahDlg(' + i + ',false)">Ubah nama</button><button class="s" onclick="lokAksi(' + i + ',\'NONAKTIF\')">Nonaktifkan</button>'; }
    else { b = '<button class="s" onclick="lokAksi(' + i + ',\'AKTIF\')">Aktifkan</button>'; }
    h += '<div class="baris" style="cursor:default;align-items:flex-start;flex-wrap:wrap"><div class="grow"><b>' + esc(x.nama) + '</b> <span class="pill ' + lbl[x.status][0] + '" style="position:static">' + lbl[x.status][1] + '</span>' +
      (x.pengusul ? '<div class="m">Diusulkan ' + esc(x.pengusul) + '</div>' : '') + '</div><div style="display:flex;gap:6px;flex-wrap:wrap">' + b + '</div></div>';
  });
  w.innerHTML = h + '</div>';
}
function lokLokal(o) {   // Index 734: keputusan lokasi langsung tampil dari data kiriman; server tetap penentu (lokMuat mencocokkan senyap)
  var d = LOK.d; if (!d) { return; }
  var x = d.filter(function (z) { return z.id === o.id; })[0];
  if (o.aksi === 'TAMBAH') { d.push({id: '_baru' + Date.now(), nama: o.nama, status: 'ACTIVE', pengusul: ''}); }
  else if (!x) { return; }
  else if (o.aksi === 'AKTIF') { x.status = 'ACTIVE'; }
  else if (o.aksi === 'NONAKTIF') { x.status = 'NONAKTIF'; }
  else if (o.aksi === 'UBAH_NAMA') { x.nama = o.nama; }
  else if (o.aksi === 'SETUJU') { if (o.ganti_id) { LOK.d = d.filter(function (z) { return z.id !== o.id; }); } else { x.status = 'ACTIVE'; x.nama = o.nama; } }
  lokGambar(); apLokGambar();
}
async function lokKirim(o) {
  var r = await tulisAman('lok_kelola', o), p = pesanHasil(r);
  if (p.ok) { try { lokLokal(o); } catch (e) { } return ''; }
  return (r.kode_hasil === 'DITOLAK' || r.kode_hasil === 'TIDAK_BERHAK') ? ((r.data && r.data.alasan) || p.teks) : p.teks;
}
async function lokTambah() { var n = (el('lokBaru').value || '').trim(); if (!n) { return; } var m = await lokKirim({aksi: 'TAMBAH', nama: n}); if (m) { khPesan('lokG', m); return; } lokMuat(); rkSegarCacheGen(); }
async function lokAksi(i, aksi) { var x = LOK.d[i]; if (!x || String(x.id).indexOf('_baru') === 0) { return; } var m = await lokKirim({aksi: aksi, id: x.id}); if (m) { khPesan('lokG', m); return; } lokMuat(); rkSegarCacheGen(); }
function lokUbahDlg(i, setuju) {
  var x = LOK.d[i]; if (!x || String(x.id).indexOf('_baru') === 0) { return; } LOK.i = i;
  var aktif = LOK.d.filter(function (y) { return y.status === 'ACTIVE'; });
  var pilih = setuju ? '<label for="lokP">Revisi dengan</label><select id="lokP" onchange="lokToggle()"><option value="">Ketik nama baru…</option>' + aktif.map(function (y) { return '<option value="' + esc(y.id) + '">' + esc(y.nama) + '</option>'; }).join('') + '</select>' +
    '<p class="m" id="lokPc" hidden>Semua rencana yang memakai "' + esc(x.nama) + '" akan dialihkan ke lokasi yang dipilih, dan usulan ini ditutup.</p>' : '';
  dlg('<h3>' + (setuju ? 'Revisi usulan lokasi' : 'Ubah nama lokasi') + '</h3>' + (setuju ? '<p class="m">Usulan: <b>' + esc(x.nama) + '</b></p>' : '') + pilih +
    '<div id="lokNw"><label for="lokN">Nama lokasi</label><input id="lokN" maxlength="100" value="' + esc(x.nama) + '"></div><div class="galat" id="lokDG" role="alert"></div>' +
    '<button id="lokDK" onclick="lokUbahKirim(' + (setuju ? 1 : 0) + ')">' + (setuju ? 'Terima dengan revisi' : 'Simpan') + '</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
function lokToggle() { var p = el('lokP'), ada = !!(p && p.value); if (el('lokNw')) { el('lokNw').hidden = ada; } if (el('lokPc')) { el('lokPc').hidden = !ada; } }
async function lokUbahKirim(setuju) {
  var x = LOK.d[LOK.i], n = (el('lokN').value || '').trim(), b = el('lokDK'), g = el('lokP') ? el('lokP').value : ''; if (!x) { return; } b.disabled = true;
  var o = setuju ? (g ? {aksi: 'SETUJU', id: x.id, ganti_id: g} : {aksi: 'SETUJU', id: x.id, nama: n}) : {aksi: 'UBAH_NAMA', id: x.id, nama: n};
  var m = await lokKirim(o);
  if (m) { b.disabled = false; khPesan('lokDG', m); return; }
  tutupDlg(); lokMuat(); rkSegarCacheGen();
}
function rkSegarCacheGen() { if (typeof RK !== 'undefined' && RK) { RK.cache = {}; } }   // data RKH di memori memuat daftar lokasi dan teks generator
async function rkgMuat() {
  var r = await ambil('rkgen_lihat', {}); if (!el('rkgWadah')) { return; }
  if (r.kode_hasil !== 'OK') { el('rkgWadah').innerHTML = ''; return; }
  RKG.d = r.data.generator; rkgGambar();
}
function rkgGambar() {
  var w = el('rkgWadah'), g = RKG.d; if (!w || !g) { return; }
  w.innerHTML = '<div class="kartu"><h3 class="lk1">RKH generator</h3><p class="m">Mengatur teks pada tombol Salin di halaman RKH tim Anda. Isi tengahnya (kegiatan, lokasi, waktu, PIC, anggota, Total Tim, Danton Harian) dibuat otomatis dari RKH.</p>' +
    '<label for="rkgJ">Judul (bagian atas)</label><input id="rkgJ" maxlength="100" value="' + esc(g.judul) + '" oninput="rkgPratinjau()">' +
    '<label for="rkgF">Poin footer <span class="m">· satu poin per baris, tampil dengan tanda "-". Baris pertama yang berakhiran ":" (mis. "Note :") menjadi judul tanpa tanda "-"</span></label><textarea class="ta" id="rkgF" maxlength="1500" oninput="rkgPratinjau()">' + esc(g.footer) + '</textarea>' +
    '<label for="rkgP">Kalimat penutup</label><textarea class="ta" id="rkgP" maxlength="300" oninput="rkgPratinjau()">' + esc(g.penutup) + '</textarea>' +
    '<div class="m" style="margin-top:10px">Pratinjau bagian atas dan bawah</div><pre class="rkg-pr" id="rkgPr"></pre><div class="galat" id="rkgG" role="alert"></div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button id="rkgK" onclick="rkgSimpan()">Simpan</button><button class="s" onclick="rkgPulih()">Pulihkan bawaan</button></div></div>';
  rkgPratinjau();
}
function rkgPratinjau() {
  var pr = el('rkgPr'); if (!pr) { return; }
  var j = (el('rkgJ').value || '').trim() || 'Rencana Kerja Harian', L = [j, 'Senin, 26 Oktober 2026', '', '…daftar kegiatan…', '', '*Total Tim = n Orang*', '*Danton Harian : nama*'];
  var ft = rkgFooter(el('rkgF').value); if (ft.length) { L.push(''); ft.forEach(function (x) { L.push(x); }); }
  var pn = rkgBaris(el('rkgP').value); if (pn.length) { L.push(''); pn.forEach(function (x) { L.push(x); }); }
  pr.textContent = L.join('\n');
}
function rkgPulih() { el('rkgJ').value = 'Rencana Kerja Harian'; el('rkgF').value = ''; el('rkgP').value = 'Demikian disampaikan,\nTerimakasih'; rkgPratinjau(); }
async function rkgSimpan() {
  var b = el('rkgK'); b.disabled = true; khPesan('rkgG', '');
  var o = {judul: el('rkgJ').value.trim(), footer: el('rkgF').value, penutup: el('rkgP').value};
  var r = await tulisAman('rkgen_simpan', o), p = pesanHasil(r); b.disabled = false;
  if (!p.ok) { khPesan('rkgG', (r.kode_hasil === 'DITOLAK' || r.kode_hasil === 'TIDAK_BERHAK') ? ((r.data && r.data.alasan) || p.teks) : p.teks); return; }
  RKG.d = {judul: o.judul, footer: o.footer, penutup: o.penutup}; rkSegarCacheGen(); khPesan('rkgG', ''); toastKh('Konfigurasi RKH generator tersimpan.');
}
function katUsulForm(i, ubah) {
  var u = KAT.usul[i], d = KAT.d, ac = function (x) { return x.status === 'ACTIVE'; }; katKetBaru(); KAT.iu = i;
  dlg('<h3>' + (ubah ? 'Ubah &amp; Approve' : 'Approve usulan') + '</h3>' +
    (ubah ? '<label for="katMainN">Nama Main <span id="katMainTag" class="pill" style="position:static;display:none"></span></label><input id="katMainN" maxlength="100" list="katMainDl" autocomplete="off" oninput="katUsulInfo()" value="' + esc(u.main) + '"><datalist id="katMainDl">' + d.main.filter(ac).map(function (m) { return '<option value="' + esc(m.nama) + '"></option>'; }).join('') + '</datalist>' +
      '<label for="katSubN">Nama Sub <span id="katSubTag" class="pill" style="position:static;display:none"></span></label><input id="katSubN" maxlength="100" list="katSubDl" autocomplete="off" oninput="katUsulInfo()" value="' + esc(u.sub) + '"><datalist id="katSubDl"></datalist>' : '<p><b>' + esc(u.sub) + '</b><br><span class="m">' + esc('Main: ' + u.main + (u.main_baru ? ' (baru)' : '')) + '</span></p>') +
    '<label for="katCat">Category</label><select id="katCat" onchange="katToggle();katUsulInfo()">' + katOpt(d.category.filter(ac), '', 'Otomatis bila pasangan sudah ada…') + '<option value="__baru">+ Category baru…</option></select><input id="katCatBaru" maxlength="100" placeholder="Nama Category baru" oninput="katUsulInfo()" hidden>' +
    '<p class="m" id="katInfo">Pasangan Main–Sub yang baru wajib diberi Category.</p><div class="galat" id="katG" role="alert"></div><button id="katKirim" onclick="katKirimUsul(' + ubah + ')">Approve</button> <button class="s" onclick="tutupDlg()">Batal</button>');
  katUsulInfo();
}
function katNk(x) { return String(x || '').replace(/\s+/g, ' ').trim().toLowerCase(); }
function katUsulInfo() {   // Index 631: saran nama + tanda Baru/Sudah ada; tombol Approve baru menyala bila Category sudah beres (dihitung dari katalog di cache, tanpa tanya server; server tetap memeriksa)
  var d = KAT.d, ac = function (x) { return x.status === 'ACTIVE'; }, u = KAT.usul && KAT.usul[KAT.iu]; if (!d || !u || !el('katInfo')) { return; }
  var ubah = !!el('katMainN');
  var mn = katNk(ubah ? el('katMainN').value : u.main), sn = katNk(ubah ? el('katSubN').value : u.sub);
  var main = d.main.filter(function (m) { return ac(m) && katNk(m.nama) === mn; })[0];
  var dipakaiDi = [];
  if (ubah) {   // Main ada = hanya Sub milik Main itu; Main baru/kosong = semua Sub sebagai acuan, dengan keterangan "di Main apa" (nama Sub boleh sama di Main berbeda)
    var subs = main ? d.sub.filter(function (x) { return ac(x) && x.main_id === main.id; }) : d.sub.filter(ac), peta = {}, urut = [];
    var namaMain = function (id) { var m = d.main.filter(function (z) { return z.id === id; })[0]; return m ? m.nama : ''; };
    subs.forEach(function (x) { var k = katNk(x.nama); if (!peta[k]) { peta[k] = {nama: x.nama, main: []}; urut.push(k); } var nm = namaMain(x.main_id); if (nm && peta[k].main.indexOf(nm) < 0) { peta[k].main.push(nm); } });
    el('katSubDl').innerHTML = urut.map(function (k) { var p = peta[k]; return '<option value="' + esc(p.nama) + '"' + (!main && p.main.length ? ' label="' + esc('di ' + p.main.join(', ')) + '"' : '') + '></option>'; }).join('');
    dipakaiDi = (!main && sn && peta[sn]) ? peta[sn].main : [];
  }
  var sub = main ? d.sub.filter(function (x) { return ac(x) && x.main_id === main.id && katNk(x.nama) === sn; })[0] : null;
  var sel = el('katCat'), cb = el('katCatBaru'), info = el('katInfo'), btn = el('katKirim');
  var tag = function (id, ada, kosong) { var t = el(id); if (!t) { return; } if (kosong) { t.style.display = 'none'; return; } t.style.display = ''; t.className = 'pill ' + (ada ? 'p-ok' : 'p-wait'); t.textContent = ada ? 'Sudah ada di katalog' : 'Baru'; };
  tag('katMainTag', !!main, !mn); tag('katSubTag', !!sub, !sn);
  var siap = !!mn && !!sn, alasan = (!mn || !sn) ? 'Isi nama Main dan Sub dulu.' : '';
  if (sub) {
    var c = d.category.filter(function (z) { return z.id === sub.category_id; })[0];
    sel.value = sub.category_id || ''; sel.disabled = true; cb.hidden = true;
    info.textContent = 'Pasangan ini sudah ada di katalog: usulan digabung ke yang sudah ada (tidak membuat baru). Category mengikuti pasangan' + (c ? ': ' + c.nama + '.' : '.');
  } else {
    sel.disabled = false; katToggle();
    var cOk = sel.value === '__baru' ? !!cb.value.trim() : !!sel.value;
    if (!cOk && siap) { siap = false; alasan = sel.value === '__baru' ? 'Isi nama Category baru dulu.' : 'Pilih Category dulu.'; }
    info.textContent = (main ? 'Main sudah ada, Sub ini baru: pasangan baru wajib diberi Category.' : 'Pasangan Main–Sub yang baru wajib diberi Category.') + (dipakaiDi.length ? ' Nama Sub ini juga dipakai di Main: ' + dipakaiDi.join(', ') + ' (boleh sama; pasangan Main–Sub ini tetap baru).' : '') + (alasan && mn && sn ? ' ' + alasan : '');
  }
  if (btn) { btn.disabled = !siap; if (siap) { btn.removeAttribute('title'); } else { btn.title = alasan; } }
}
function katKirimUsul(ubah) {
  var u = KAT.usul[KAT.iu], o = {id: u.id, versi: u.versi, keputusan: ubah ? 'EDIT' : 'APPROVE'};
  if (ubah) { o.sub_nama = el('katSubN').value.trim(); o.main_nama = el('katMainN').value.trim(); }
  katPilihan('katCat', 'katCatBaru', 'category_id', 'category_nama', o);
  katKirim('ta_usulan_putus', o);
}
async function katSalinBuka() {   // Administrator: salin Sub dari katalog Staff lain
  katKetBaru(); KAT.sumber = ''; KAT.pilihSalin = null;
  var r = await ambil('ta_staff_daftar'); if (r.kode_hasil !== 'OK') { return; }
  var lain = r.data.staff.filter(function (s) { return s.id !== KAT.pemilik && s.jumlah_sub > 0; });
  dlg('<h3>Salin dari Staff lain</h3><label for="katSumber">Staff sumber</label><select id="katSumber">' + '<option value="">Pilih Staff…</option>' + lain.map(function (s) { return '<option value="' + esc(s.id) + '">' + esc(s.nama + ' · ' + s.jumlah_sub + ' Sub') + '</option>'; }).join('') + '</select>' +
    '<div class="galat" id="katG" role="alert"></div><div id="katPrat"></div><button id="katKirim" onclick="katSalinPratinjau()">Lihat pratinjau</button> <button class="s" onclick="tutupDlg()">Batal</button>');
}
async function katSalinPratinjau() {
  var s = el('katSumber').value; if (!s) { katG('Pilih Staff sumber'); return; }
  var r = await ambil('ta_salin_pratinjau', katData({sumber_id: s}));
  if (r.kode_hasil !== 'OK') { katG((r.data && r.data.alasan) || r.kode_hasil); return; }
  var g = r.data.ringkas; KAT.sumber = s;
  el('katPrat').innerHTML = '<p class="m">' + esc(g.baru + ' baru · ' + g.sudah_ada + ' sudah ada · ' + g.bentrok + ' bentrok Category (dilewati)') + '</p>';
  var b = el('katKirim'); b.textContent = 'Salin ' + g.baru + ' Sub'; b.disabled = g.baru === 0; b.setAttribute('onclick', 'katKirim("ta_salin",{sumber_id:KAT.sumber})');
}
