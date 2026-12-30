/* TEMPS-Web | js/app/28-rkh-form.js | dipecah dari Index.html v860 (baris 14867-15571) | Web 861 | 7 Des 2026 */
/* ===== CH-090: panel "Buat Rencana Kegiatan" (masuk dari kanan, di bawah header), Main/Sub ketik-cari, pemilih rentang jam (meniru pemilih periode), gantt ketersediaan, rentang keterlibatan per anggota ===== */
function rkPos() {
  var p = el('rkPanel'), h = document.querySelector('header'); if (!p) { return; }
  var t = h ? Math.max(0, Math.round(h.getBoundingClientRect().bottom)) : 0; p.style.top = t + 'px';
}
function rkFokusAtas(t) {   // layar sempit: kolom yang diisi dipindah ke bagian atas form agar daftar di bawahnya terbaca di atas papan ketik
  var k = document.querySelector('#rkPanel .rp-k'); if (!k || !window.matchMedia('(max-width:899px)').matches) { return; }
  k.classList.add('kb');
  var jalan = function () {
    var hd = k.querySelector('.rf-h'), a = t.closest('.cb') || t;
    var y = a.getBoundingClientRect().top - k.getBoundingClientRect().top + k.scrollTop - (hd ? hd.offsetHeight : 0) - 30;
    k.scrollTo({top: Math.max(0, y), behavior: 'smooth'});
  };
  setTimeout(jalan, 60); setTimeout(jalan, 380);
  if (window.visualViewport) { window.visualViewport.addEventListener('resize', jalan, {once: true}); }
}
document.addEventListener('focusin', function (e) { var t = e.target; if (t && t.matches && t.matches('#rkPanel .cb-i, #rkPanel input[type=text]:not([readonly]), #rkPanel textarea')) { rkFokusAtas(t); } });
document.addEventListener('focusout', function () { setTimeout(function () { var k = document.querySelector('#rkPanel .rp-k'), a = document.activeElement; if (k && !(a && a.closest && a.closest('#rkPanel .rp-k') && a.matches('input,textarea'))) { k.classList.remove('kb'); } }, 250); });
window.addEventListener('scroll', function () { var h = document.querySelector('.rk-hd'); if (!h) { return; } var top = parseFloat(getComputedStyle(h).top) || 0; h.classList.toggle('nempel', h.getBoundingClientRect().top <= top + 0.5 && window.scrollY > 0); }, {passive: true});
function rkPanelEsc(e) { if (e.key === 'Escape' && !el('rjSheet') && !el('dlg') && !el('tglPop') && !el('tlSheet')) { rkPanelTutup(); } }
function rkPanelBuka(html, foot) {
  var p = el('rkPanel');
  if (p && p._kl) { p.remove(); p = null; }
  if (p) { var f0 = p.querySelector('.rp-f'); p.querySelector('.rp-k').innerHTML = html; f0.innerHTML = foot || ''; f0.style.display = foot ? '' : 'none'; rkPos(); return; }   // render ulang tanpa mengulang animasi
  p = document.createElement('div'); p.id = 'rkPanel'; p.className = 'rp'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Rencana Kegiatan');
  p.innerHTML = '<div class="rp-k">' + html + '</div><div class="rp-f"' + (foot ? '' : ' style="display:none"') + '>' + (foot || '') + '</div>';
  document.body.appendChild(p); document.body.classList.add('rp-buka'); rkPos();
  document.addEventListener('keydown', rkPanelEsc); document.addEventListener('click', rkKlikLuar); window.addEventListener('resize', rkPos);
}
function rkKlikLuar(e) { var f = RK.form; if (f && f.sel && !(e.target.closest && e.target.closest('.gb-pop,.gbk'))) { f.sel = null; rkSegarOrang(); } }
function rkKepala(judul, sub, kanan) {
  return '<div class="rf-h"><div class="tile t-blue">' + ikon('rkh') + '</div><div class="grow"><h3 style="margin:0">' + esc(judul) + '</h3><p class="m" style="margin:2px 0 0">' + esc(sub) + '</p></div>' + (kanan || '') +
    '<button type="button" class="s k rf-x" aria-label="Tutup" onclick="rkPanelTutup()">✕</button></div>';
}
function rkSkelPanel() { return '<div class="rf">' + rkKepala('Buat Rencana Kegiatan', 'Memuat data…') + skB('30%', 14) + skB('100%', 46, ';margin:6px 0 14px') + skB('34%', 14) + skB('100%', 46, ';margin:6px 0 14px') + skB('28%', 14) + skB('100%', 46, ';margin:6px 0 14px') + skGaris(4) + '</div>'; }
function rkPanelTutup(segera, tetap) {
  RK.tglTolak = null;   // Index 646
  if (RK.banyak) {   // Index 609: form ubah beberapa sekaligus
    if (segera) { RK.d = RK.banyak.asli; RK.banyak = null; }
    else if (RK.form) { RK.form = null; RK.d = RK.banyak.asli; rkBanyakGambar(); return; }   // dari form satu rencana kembali ke daftar
    else if (rkBanyakJumlah() && !RK.banyak.paksa) { rkBanyakKonfirmTutup(); return; }
    else { RK.banyak = null; }
  }
  var p = el('rkPanel'); document.removeEventListener('keydown', rkPanelEsc); document.removeEventListener('click', rkKlikLuar); window.removeEventListener('resize', rkPos);
  document.removeEventListener('keydown', rkJamEsc);
  document.body.classList.remove('rp-buka');
  if (p) { if (segera) { p.remove(); } else { tutupAnim(p); } }
  RK.form = null;
  if (RK.balik) {   // kembali ke tanggal yang tadi dilihat, kecuali setelah simpan (halaman mengikuti tanggal yang disimpan)
    if (!tetap || RK.mode === 'daftar') { RK.tgl = RK.balik.tgl; RK.d = RK.cache[RK.tgl] || RK.balik.d; RK.balik = null; if (el('rkWadah')) { rkGambar(); } } else { RK.balik = null; }
  }
}
/* ---- ketersediaan per orang ---- */
function rkMulaiMnt() { return rkMenit(RK.d.pilihan.awal); }
function rkAkhirMnt() { return rkMenit(RK.d.pilihan.akhir); }
function rkLangkah() { return RK.d.pilihan.langkah; }
function rkTerplotOrang(a) {   // rencana lain (bukan yang sedang diubah) tempat orang ini terplot, per rentang keterlibatannya
  var abai = RK.form && RK.form.id;
  return (a.terplot || []).filter(function (x) { return x.rencana_id !== abai; }).map(function (x) { return {m: rkMenit(x.mulai), s: rkMenit(x.selesai), nama: x.sub}; });
}
function rkKeadaanSlot(a, m, s, sibuk) {   // keadaan satu irisan waktu: {k:'sibuk'|'kerja'|'istirahat'|'luar', teks, daftar}
  var ada = sibuk.filter(function (x) { return m < x.s && x.m < s; });
  if (ada.length) { return {k: 'sibuk', teks: ada.map(function (x) { return 'Terplot di "' + x.nama + '" (' + rkJamTeks(x.m) + '–' + rkJamTeks(x.s) + ')'; }), daftar: ada}; }
  var jk = RK.d.jam_kerja.map(function (j) { return [rkMenit(j[0]), rkMenit(j[1])]; });
  if (jk.some(function (j) { return m >= j[0] && s <= j[1]; })) { return {k: 'kerja', teks: ['Tersedia']}; }
  var awal = jk.length ? jk[0][0] : 0, akhir = jk.length ? jk[jk.length - 1][1] : 0;
  return (m >= awal && s <= akhir && jk.length) ? {k: 'istirahat', teks: ['Jam istirahat']} : {k: 'luar', teks: ['Di luar jam kerja']};
}
function rkKeadaanRentang(a, m, s) {   // teks keterangan satu rentang: tersedia / istirahat / luar jam kerja / terplot di (setiap kegiatan)
  if (a.tidak_tersedia === 'SAH') { return {sibuk: true, teks: ['Tidak Tersedia (Sah)']}; }
  var sibuk = rkTerplotOrang(a), L = rkLangkah(), ada = {}, urut = [], sb = false, nama = {};
  sibuk.forEach(function (x) { if (m < x.s && x.m < s) { sb = true; var t = 'Terplot di "' + x.nama + '" (' + rkJamTeks(x.m) + '–' + rkJamTeks(x.s) + ')'; if (!nama[t]) { nama[t] = 1; urut.push(t); } } });
  for (var t0 = m; t0 < s; t0 += L) { var k = rkKeadaanSlot(a, t0, Math.min(t0 + L, s), sibuk).k; if (k !== 'sibuk') { ada[k] = 1; } }
  var out = urut.slice();
  if (ada.kerja) { out.push(sb ? 'Sisanya tersedia' : 'Tersedia'); }
  if (ada.istirahat) { out.push('Mencakup jam istirahat'); }
  if (ada.luar) { out.push('Mencakup di luar jam kerja'); }
  return {sibuk: sb, teks: out.length ? out : ['Tersedia']};
}
function rkPersenX(m) { var a = rkMulaiMnt(), z = rkAkhirMnt(); return Math.max(0, Math.min(100, (m - a) / (z - a) * 100)); }
function rkGanttDasar(a) {   // segmen dasar: hijau tersedia di jam kerja, merah terplot, abu-abu di luar jam kerja/istirahat
  var aw = rkMulaiMnt(), z = rkAkhirMnt(), L = rkLangkah(), h = '', segs = [];
  if (a.tidak_tersedia === 'SAH') { segs.push({m: aw, s: z, k: 'sibuk', t: 'Tidak Tersedia (Sah)'}); }
  else {
    var sibuk = rkTerplotOrang(a);
    for (var t = aw; t < z; t += L) {
      var ks = rkKeadaanSlot(a, t, t + L, sibuk), judul = ks.teks.join('; '), last = segs[segs.length - 1];
      if (last && last.k === ks.k && last.t === judul) { last.s = t + L; } else { segs.push({m: t, s: t + L, k: ks.k, t: judul}); }
    }
  }
  segs.forEach(function (g) {
    var kls = {sibuk: 'g2', kerja: 'g1', istirahat: 'g3', luar: 'g3'}[g.k];
    h += '<i class="' + kls + '" style="left:' + rkPersenX(g.m) + '%;width:' + (rkPersenX(g.s) - rkPersenX(g.m)) + '%" title="' + esc(rkJamTeks(g.m) + '–' + rkJamTeks(g.s) + ': ' + g.t) + '"></i>';
  });
  return h;
}
function rkGantt(a, biru, aksiId) {   // batang 05:00-17:00; aksiId: rentang biru dapat diketuk (✎ ubah, ✕ hapus)
  var h = rkGanttDasar(a), f = RK.form, pop = '';
  (biru || []).forEach(function (r, i) {
    var ke = rkKeadaanRentang(a, r[0], r[1]);
    h += '<i class="gb' + (ke.sibuk ? ' bentrok' : '') + (aksiId ? ' gbk' : '') + '" style="left:' + rkPersenX(r[0]) + '%;width:' + (rkPersenX(r[1]) - rkPersenX(r[0])) + '%" title="' + esc('Dipilih ' + rkJamTeks(r[0]) + '–' + rkJamTeks(r[1]) + ': ' + ke.teks.join('; ')) + '"' + (aksiId ? ' onclick="rkSegPilih(\'' + esc(aksiId) + '\',' + i + ',event)"' : '') + '></i>';
  });
  if (aksiId && f && f.sel && f.sel.id === aksiId && biru[f.sel.idx]) {
    var e = Math.max(22, Math.min(100, rkPersenX(biru[f.sel.idx][1])));
    pop = '<div class="gb-pop" style="left:' + e + '%"><button type="button" aria-label="Ubah rentang" title="Ubah rentang" onclick="rkSegUbah(event)">✎</button><button type="button" aria-label="Hapus rentang" title="Hapus rentang" onclick="rkSegHapus(event)">✕</button></div>';
  }
  return '<div class="gw"><div class="gt" role="img" aria-label="Ketersediaan ' + esc(a.nama) + '">' + h + '</div>' + pop + '</div>';
}
function rkSegPilih(id, i, ev) { if (ev) { ev.stopPropagation(); } var f = RK.form; f.sel = (f.sel && f.sel.id === id && f.sel.idx === i) ? null : {id: id, idx: i}; rkSegarOrang(); }
function rkSegUbah(ev) { if (ev) { ev.stopPropagation(); } var f = RK.form, s = f.sel; f.sel = null; if (s) { rkJamBuka('R', s.id, s.idx); } }
function rkSegHapus(ev) {
  if (ev) { ev.stopPropagation(); } var f = RK.form, s = f.sel; f.sel = null; if (!s) { return; }
  var c = f.agg[s.id] || [];
  if (c.length <= 1) { delete f.agg[s.id]; rkSegarOrang(); } else { rkHapusRentang(s.id, s.idx); }   // rentang tunggal dihapus = orang tidak lagi dipilih sebagai anggota
}
function rkAksiGantt(grid) {   // sumbu jam tiap 1 jam (grid: sejajar kolom batang pada daftar anggota)
  var aw = rkMulaiMnt(), z = rkAkhirMnt(), h = '';
  for (var t = aw; t <= z; t += 60) { h += '<span style="left:' + rkPersenX(t) + '%">' + ('0' + Math.floor(t / 60)).slice(-2) + '</span>'; }
  var ax = '<div class="gt-ax" aria-hidden="true">' + h + '</div>';
  return grid ? '<div class="rf-axr"><span></span>' + ax + '</div>' : ax;
}
/* ---- keadaan form ---- */
function rkSesi() {   // CH-092: sesi kegiatan pada form (1 sampai 3 rentang, urut)
  var l = (RK.form && RK.form.sesi) || [];
  return l.filter(function (x) { return x && isFinite(x[0]) && isFinite(x[1]) && x[0] < x[1]; }).map(function (x) { return [x[0], x[1]]; });
}
function rkRentangKegiatan() { var l = rkSesi(); return l.length ? [l[0][0], l[l.length - 1][1]] : null; }   // batas luar: awal sesi pertama sampai akhir sesi terakhir
function rkSamaList(a, b) { return a.length === b.length && a.every(function (x, i) { return x[0] === b[i][0] && x[1] === b[i][1]; }); }
function rkKeadaanDaftar(a, list) {   // keadaan gabungan beberapa rentang (sesi)
  var sibuk = false, teks = [], ada = {};
  list.forEach(function (r) { var k = rkKeadaanRentang(a, r[0], r[1]); if (k.sibuk) { sibuk = true; } k.teks.forEach(function (t) { if (!ada[t]) { ada[t] = 1; teks.push(t); } }); });
  return {sibuk: sibuk, teks: teks.length ? teks : ['Tersedia']};
}
function rkTeksJamR(x, d) { if (d) { return rkSesiGabung(x, d).map(function (z) { return rkJamTeks(z[0]) + '–' + rkJamTeks(z[1]); }).join(', '); } return x.sesi && x.sesi.length > 1 ? x.sesi.map(function (z) { return z[0] + '–' + z[1]; }).join(', ') : x.jam_mulai + '–' + x.jam_selesai; }
function rkRentangAnggota(id) {   // rentang keterlibatan anggota; kosong = belum diatur (anggota terpilih wajib mengatur sendiri)
  var c = RK.form.agg[id]; return c && c.length ? c.filter(function (x) { return x; }) : [];
}
function rkNorm(l) {
  var s = l.filter(function (x) { return x && x[0] < x[1]; }).slice().sort(function (a, b) { return a[0] - b[0]; }), o = [];
  s.forEach(function (x) { var u = o[o.length - 1]; if (u && x[0] <= u[1]) { u[1] = Math.max(u[1], x[1]); } else { o.push([x[0], x[1]]); } });
  return o;
}
function rkTeksRg(r) { return rkJamTeks(r[0]) + ' – ' + rkJamTeks(r[1]); }
function rkSesuaikanKegiatan() {   // sesi kegiatan berubah: potong rentang anggota agar tetap di dalam sesi; yang kosong kembali ke seluruh sesi
  var sl = rkSesi(), f = RK.form; if (!sl.length) { return; }
  Object.keys(f.agg).forEach(function (id) {
    var c = f.agg[id]; if (!c || !c.length) { return; }
    var pot = [];
    c.forEach(function (x) { if (x) { sl.forEach(function (z) { var m = Math.max(x[0], z[0]), e = Math.min(x[1], z[1]); if (m < e) { pot.push([m, e]); } }); } });
    f.agg[id] = rkNorm(pot).slice(0, 3);
  });
}
function rkAnggotaSnap() { return RK.form ? RK.form.agg : {}; }

/* ---- Main / Sub: kolom ketik-cari; Sub menyesuaikan Main ---- */
function rkCb(id, ph, opsi, pilih, onch, mati) {
  var tampil = '', o = '<option value="">' + esc(ph) + '</option>';
  opsi.forEach(function (x) { var pk = String(pilih || '') === x[0]; if (pk) { tampil = x[1]; } o += '<option value="' + esc(x[0]) + '"' + (pk ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; });
  var c = cbBungkus(ph, tampil); if (mati) { c = c.replace('<input class="cb-i"', '<input class="cb-i" disabled'); }
  return c + '<select hidden id="' + id + '"' + (onch ? ' onchange="' + onch + '"' : '') + '>' + o + '</select>';
}
function rkSubHtml(mainId) {   // Index 659: pemilih Sub bergaya Lokasi (pil + ketik cari); Sub katalog dan usulan Sub baru boleh dicampur, pil pertama = Sub utama
  if (!mainId) { return rkCb('rkSub', 'Pilih Main activity dulu', [], '', '', true); }
  var staff = RK.d && RK.d.hak && RK.d.hak.staff;
  return '<div class="lok-tw"><div class="lok-ti" id="rkSubBoxT" onclick="var n=el(\'rkSubIn\');if(n){n.focus();}"><span class="lok-pl" id="rkSubC" role="group" aria-label="Sub terpilih"></span>' +
    '<input id="rkSubIn" type="text" maxlength="100" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="rkSubDd" oninput="rkSubCari()" onfocus="rkSubCari()" onblur="setTimeout(rkSubTutupDd,150)" onkeydown="rkSubKey(event)"></div>' +
    '<div class="lok-dd" id="rkSubDd" role="listbox" hidden></div></div>' +
    '<div class="m">' + (mainId === '__BARU__' ? 'Ketik nama Sub baru lalu tekan Enter; boleh lebih dari satu.' : 'Pilih dari daftar, atau ketik nama yang belum ada untuk mengusulkan Sub baru' + (staff ? ' (langsung masuk katalog Anda).' : ' (menunggu review Staff).')) + '</div>';
}
function usulCatHtml(idSel, idBaru, pilih, baruVal) {   // Index 627: Staff yang mengusulkan Main/Sub baru langsung menyetujuinya, jadi memilih Category
  var cats = (KAT.d && KAT.d.category || []).filter(function (c) { return c.status === 'ACTIVE'; });
  var op = '<option value="">Pilih Category</option>' + cats.map(function (c) { return '<option value="' + esc(c.id) + '"' + (pilih === c.id ? ' selected' : '') + '>' + esc(c.nama) + '</option>'; }).join('') + '<option value="__BARU__"' + (pilih === '__BARU__' ? ' selected' : '') + '>＋ Category baru…</option>';
  return '<label for="' + idSel + '">Category</label><select id="' + idSel + '" onchange="el(\'' + idBaru + 'W\').style.display=this.value===\'__BARU__\'?\'\':\'none\'">' + op + '</select>' +
    '<div id="' + idBaru + 'W" style="display:' + (pilih === '__BARU__' ? '' : 'none') + '"><label for="' + idBaru + '">Nama Category baru</label><input id="' + idBaru + '" maxlength="100" value="' + esc(baruVal || '') + '"></div>';
}
function usulCatAmbil(idSel, idBaru, p) {   // isi p.usul_category_*; kembalikan teks galat bila belum dipilih
  var v = el(idSel) ? el(idSel).value : '';
  if (v === '__BARU__') { var nb = el(idBaru).value.trim(); if (!nb) { return 'Isi nama Category baru.'; } p.usul_category_nama = nb; }
  else if (v) { p.usul_category_id = v; }
  else { return 'Pilih Category untuk Main–Sub baru ini.'; }
  return '';
}
var RK_MAKS_SUB = Infinity;   // WEB 1127: jumlah Sub per rencana tidak dibatasi (semula 5, Index 656 CH-165)
function rkSubGabung(a) { a = a.filter(function (x) { return x; }); return a.length < 2 ? (a[0] || '') : (a.length === 2 ? a[0] + ' & ' + a[1] : a.slice(0, -1).join(', ') + ' dan ' + a[a.length - 1]); }   // "A", "A & B", "A, B dan C"
function rkMainGanti() { var m = el('rkMain').value; el('rkSubBox').innerHTML = rkSubHtml(m); if (RK.form) { RK.form.subs = []; } rkUsulTampil(); rkSubGambar(); }
function rkSubNamaId(id) { var x = ((KAT.d && KAT.d.sub) || []).filter(function (y) { return y.id === id; })[0]; return x ? x.nama + (x.status !== 'ACTIVE' ? ' (nonaktif)' : '') : id; }
function rkSubPil() {   // urutan pil: Sub utama (pertama), lalu Sub tambahan; usulan Sub baru bertanda usul
  return ((RK.form && RK.form.subs) || []).map(function (x) { return x.t === 'usul' ? {t: 'usul', v: x.v, nama: x.v, usul: true} : {t: 'id', v: x.v, nama: rkSubNamaId(x.v)}; });
}
function rkSubGambar() {
  var w = el('rkSubC'), f = RK.form; if (!w || !f) { return; }
  var pil = rkSubPil();
  w.innerHTML = pil.map(function (x, n) {
    return '<span class="lok-c on' + (x.usul ? ' tun' : '') + '">' + esc(x.nama) + (x.usul ? ' · usulan baru' : '') + '<button type="button" class="lok-x" aria-label="Hapus ' + esc(x.nama) + '" onmousedown="event.preventDefault()" onclick="rkSubHapus(' + n + ')">✕</button></span>';
  }).join('');
  var i = el('rkSubIn'); if (i) { i.placeholder = pil.length ? (pil.length < RK_MAKS_SUB ? '＋ Sub lain' : '') : (el('rkMain') && el('rkMain').value === '__BARU__' ? 'Ketik nama Sub baru' : 'Ketik atau pilih Sub activity'); }
  rkSubCari(true);
}
function rkSubTutupDd() { var d = el('rkSubDd'); if (d) { d.hidden = true; } RK.subAktif = -1; var i = el('rkSubIn'); if (i) { i.setAttribute('aria-expanded', 'false'); } }
function rkSubCari(jagaTutup) {
  var f = RK.form, i = el('rkSubIn'), d = el('rkSubDd'), m = el('rkMain') ? el('rkMain').value : ''; if (!f || !i || !d) { return; }
  if (jagaTutup === true && document.activeElement !== i) { rkSubTutupDd(); return; }
  var pil = rkSubPil();
  if (pil.length >= RK_MAKS_SUB) { rkSubTutupDd(); return; }
  var tek = i.value.replace(/\s+/g, ' ').trim(), q = tek.toLowerCase(), pakai = {};
  pil.forEach(function (x) { if (!x.usul) { pakai[x.v] = true; } });
  var semua = m === '__BARU__' ? [] : ((KAT.d && KAT.d.sub) || []).filter(function (x) { return x.main_id === m && x.status === 'ACTIVE'; });
  var urutKat = {}; semua.forEach(function (x, n) { urutKat[x.id] = n; });   // Web 1088: urutan Sub = urutan di katalog Staff (server sudah mengurutkan per Main)
  var sisa = semua.filter(function (x) { return !pakai[x.id] && (!q || x.nama.toLowerCase().indexOf(q) >= 0); });
  sisa.sort(function (a, b) { var pa = a.nama.toLowerCase().indexOf(q) === 0 ? 0 : 1, pb = b.nama.toLowerCase().indexOf(q) === 0 ? 0 : 1; return pa - pb || (urutKat[a.id] - urutKat[b.id]); });
  var h = sisa.slice(0, 60).map(function (x) { return '<div class="lok-o" role="option" data-id="' + esc(x.id) + '" onmousedown="event.preventDefault();rkSubPilih(\'' + esc(x.id) + '\')">' + esc(x.nama) + '</div>'; }).join('');
  var persis = q && (semua.some(function (x) { return x.nama.toLowerCase() === q; }) || pil.some(function (x) { return x.usul && x.v.toLowerCase() === q; }));
  if (q && !persis) { h += '<div class="lok-o baru" role="option" data-baru="1" onmousedown="event.preventDefault();rkSubUsul()">+ Usulkan “' + esc(tek) + '” sebagai Sub baru</div>'; }
  if (!h) { rkSubTutupDd(); return; }
  d.innerHTML = h; d.hidden = false; ddLihat(d); i.setAttribute('aria-expanded', 'true'); RK.subAktif = q ? 0 : -1;
  if (q && d.firstChild) { d.firstChild.classList.add('on'); }
}
function rkSubPilih(id) {
  var f = RK.form, i = el('rkSubIn'); if (!f) { return; }
  f.subs = f.subs || [];
  if (f.subs.length < RK_MAKS_SUB && !f.subs.some(function (x) { return x.t === 'id' && x.v === id; })) { f.subs.push({t: 'id', v: id}); }
  if (i) { i.value = ''; } khPesan('rkGalat', ''); rkUsulTampil(); rkSubGambar(); rkSubTutupDd(); if (i) { i.focus(); }
}
function rkSubUsul() {   // usulan Sub baru dari teks yang diketik (boleh beberapa, boleh bersama Sub katalog)
  var f = RK.form, i = el('rkSubIn'); if (!f || !i) { return; }
  var teks = i.value.replace(/\s+/g, ' ').trim(); if (!teks) { return; }
  f.subs = f.subs || [];
  if (f.subs.length < RK_MAKS_SUB && !f.subs.some(function (x) { return x.t === 'usul' && x.v.toLowerCase() === teks.toLowerCase(); })) { f.subs.push({t: 'usul', v: teks}); }
  i.value = ''; khPesan('rkGalat', ''); rkUsulTampil(); rkSubGambar(); rkSubTutupDd(); i.focus();
}
function rkSubHapus(n) {
  var f = RK.form; if (!f || !f.subs) { return; }
  f.subs.splice(n, 1);
  rkUsulTampil(); rkSubGambar(); var i = el('rkSubIn'); if (i) { i.focus(); }
}
function rkSubKey(e) {
  var f = RK.form, i = e.target; if (!f) { return; }
  var os = Array.prototype.slice.call(document.querySelectorAll('#rkSubDd .lok-o')), dd = el('rkSubDd');
  var tanda = function () { os.forEach(function (o, n) { o.classList.toggle('on', n === RK.subAktif); }); if (os[RK.subAktif]) { os[RK.subAktif].scrollIntoView({block: 'nearest'}); } };
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault(); if (dd && dd.hidden) { rkSubCari(); os = Array.prototype.slice.call(document.querySelectorAll('#rkSubDd .lok-o')); }
    if (!os.length) { return; }
    RK.subAktif = e.key === 'ArrowDown' ? Math.min(os.length - 1, RK.subAktif + 1) : Math.max(0, RK.subAktif - 1); tanda(); return;
  }
  if (e.key === 'Enter') {
    e.preventDefault();
    if (os[RK.subAktif]) { var o = os[RK.subAktif]; if (o.getAttribute('data-baru')) { rkSubUsul(); } else { rkSubPilih(o.getAttribute('data-id')); } }
    return;
  }
  if (e.key === 'Escape') { if (dd && !dd.hidden) { e.stopPropagation(); rkSubTutupDd(); } return; }
  if (e.key === 'Backspace' && i.value === '' && i.selectionStart === 0 && i.selectionEnd === 0) {   // kolom kosong: pil terakhir dihapus; usulan kembali menjadi teks agar bisa diedit
    var pil = rkSubPil(), akhir = pil[pil.length - 1]; if (!akhir) { return; }
    e.preventDefault(); f.subs.pop(); if (akhir.usul) { i.value = akhir.v; }
    rkUsulTampil(); rkSubGambar(); i.focus(); try { i.setSelectionRange(i.value.length, i.value.length); } catch (x) { /* abaikan */ }
  }
}
function rkUsulTampil() {   // blok usulan tampil bila Main baru atau ada Sub baru; Category (Staff) hanya bila ada Sub baru
  var m = el('rkMain') && el('rkMain').value, ada = !!(RK.form && (RK.form.subs || []).some(function (x) { return x.t === 'usul'; })), mb = m === '__BARU__';
  if (el('rkUsul')) { el('rkUsul').style.display = (ada || mb) ? '' : 'none'; }
  if (el('rkUsulMainBaruW')) { el('rkUsulMainBaruW').style.display = mb ? '' : 'none'; }
  if (el('rkUsulCatW')) { el('rkUsulCatW').style.display = ada ? '' : 'none'; }
}

/* ---- pembukaan form ---- */
function rkSnapForm() {
  var f = RK.form; if (!f || !el('rkMain')) { return null; }
  return {main: el('rkMain').value, usulMain: el('rkUsulMainBaru') ? el('rkUsulMainBaru').value : '', usulCat: el('rkUsulCat') ? el('rkUsulCat').value : '', usulCatBaru: el('rkUsulCatBaru') ? el('rkUsulCatBaru').value : '',
    subs: JSON.parse(JSON.stringify(f.subs || [])), sesi: JSON.parse(JSON.stringify(f.sesi || [])), pic: el('rkPic') ? el('rkPic').value : '', agg: JSON.parse(JSON.stringify(f.agg)), tamu: Object.keys(f.tamu || {}), lok: JSON.parse(JSON.stringify(f.lok || {ids: [], baru: []}))};
}
function rkCatTerkunci(tgl) {   // v269: catatan bila ada hari kerja sebelum tanggal form yang sudah terkunci (Submit Danton / Final)
  var h = rkIsoHariIni(), l = [], s = [];
  Object.keys(RK.cache).sort().forEach(function (k) { var x = RK.cache[k]; if (k >= h && k < tgl && x && x.hari_kerja && x.hak && !x.hak.buat) { (x.hak.kegiatan_staff ? s : l).push(khTgl(k)); } });
  var p = function (t) { return '<p class="m" style="margin:4px 0 0">' + esc(t) + '</p>'; };
  return (l.length ? p('Tanggal ' + l.join(', ') + ' terkunci (RKH sudah disubmit Danton atau sudah Final), jadi tidak bisa ditambah. Bila perlu mengubahnya, hubungi Danton; Danton yang berwenang membukanya kembali.') : '') +
    (s.length && RK.d && RK.d.anggota.length ? p('Rencana anggota ' + s.join(', ') + ' sudah ditutup. Untuk kegiatan Anda sendiri, pilih tanggal itu.') : '');   // CH-275
}
async function rkForm(id, snap) {
  var d = RK.d; if (!d) { return; }
  var tunggu = !(KAT.d && KAT.d.sub);   // kerangka hanya bila katalog memang belum ada
  if (tunggu && !el('rkPanel')) { rkPanelBuka(rkSkelPanel(), ''); }
  var siap = await rkKatalogSiap();
  if (tunggu && !el('rkPanel')) { return; }   // ditutup pengguna saat menunggu
  if (!siap) { if (RK.banyak) { RK.form = null; RK.d = RK.banyak.asli; rkBanyakGambar(); toastKh('Katalog activity tim belum dapat dimuat. Coba lagi.'); return; } rkPanelTutup(true); toastKh('Katalog activity tim belum dapat dimuat. Coba lagi.'); return; }
  var lama = id ? rkSemuaRencana(d).filter(function (x) { return x.id === id; })[0] : null;
  if (id && !lama) { return; }
  var kat = KAT.d, mainPilih = '', subs0 = [], usulMain = '', usulCat = '', usulCatBaru = '';
  if (snap) { mainPilih = snap.main; subs0 = snap.subs || []; usulMain = snap.usulMain; usulCat = snap.usulCat || ''; usulCatBaru = snap.usulCatBaru || ''; }
  else if (lama) {
    if (lama.sub_id) { var ss = kat.sub.filter(function (x) { return x.id === lama.sub_id; })[0]; mainPilih = ss ? ss.main_id : ''; subs0.push({t: 'id', v: lama.sub_id}); }
    else { var mm = kat.main.filter(function (m) { return m.status === 'ACTIVE' && m.nama.toLowerCase() === String(lama.main).toLowerCase(); })[0]; if (mm) { mainPilih = mm.id; } else { mainPilih = '__BARU__'; usulMain = lama.main; } subs0.push({t: 'usul', v: lama.sub_utama || lama.sub}); }
    (lama.sub_tambahan || []).forEach(function (id) { subs0.push({t: 'id', v: id}); });
    (lama.sub_usul_tambahan || []).forEach(function (nm) { subs0.push({t: 'usul', v: nm}); });
  }
  var picWajib = d.hak.staff || d.hak.danton;
  var picAwal = snap ? snap.pic : (lama ? lama.pic.id : (picWajib ? '' : (d.saya_id || '')));   // WM pembuat otomatis menjadi PIC (dapat diubah); Staff/Danton memilih sendiri
  // CH-275: Staff dapat memilih dirinya sebagai PIC. Mode "kegiatan sendiri saja" bila timnya tanpa anggota, RKH sudah tidak bisa ditambah, atau yang diubah kegiatan Staff
  var sendiri = !!d.hak.kegiatan_staff && !RK.banyak, hanyaSaya = sendiri && (!d.hak.buat || !d.anggota.length || !!(lama && lama.staff_sendiri));
  var pakaiSaya = sendiri || !!(lama && lama.pic.id === d.saya_id && d.hak.staff);
  if (lama && !lama.staff_sendiri && lama.pic.id === d.saya_id && d.hak.staff) { pakaiSaya = true; }
  if (hanyaSaya) { picAwal = d.saya_id; }
  if (picAwal && !(pakaiSaya && picAwal === d.saya_id) && !d.anggota.some(function (a) { return a.id === picAwal; })) { picAwal = ''; }
  var agg = {};
  if (snap) { Object.keys(snap.agg).forEach(function (k) { if (d.anggota.some(function (a) { return a.id === k; })) { agg[k] = snap.agg[k]; } }); } else if (lama) { lama.anggota.forEach(function (a) { agg[a.id] = a.rentang.map(function (x) { return [rkMenit(x[0]), rkMenit(x[1])]; }); }); }
  RK.form = {id: id, versi: lama ? lama.versi : '', subs: subs0, sesi: snap ? snap.sesi : (lama ? (lama.sesi && lama.sesi.length ? lama.sesi : [[lama.jam_mulai, lama.jam_selesai]]).map(function (z) { return [rkMenit(z[0]), rkMenit(z[1])]; }) : []), pic: picAwal, agg: agg, lok: snap && snap.lok ? snap.lok : {ids: lama ? (lama.lokasi || []).map(function (x) { return x.id; }) : [], baru: []}, lokLama: lama ? (lama.lokasi || []) : []};
  var mainOpsi = kat.main.filter(function (m) { return m.status === 'ACTIVE'; }).map(function (m) { return [m.id, m.nama]; }); mainOpsi.push(['__BARU__', hanyaSaya ? '＋ ' + tt('Main baru…') : '＋ Usulkan Main baru…']);
  RK.form.tamu = ajkTamuAwal(d, lama, snap);
  RK.form.pakaiSaya = pakaiSaya; RK.form.hanyaSaya = hanyaSaya;
  var tglBox = (RK.banyak || RK.mode === 'rincian') ? '<div class="rentang kosong" style="cursor:default">' + esc(tglPanjang(d.tanggal)) + '</div>' : rkTglFormHtml(d.tanggal);   // Index 618: tanggal hanya dapat dipilih saat Tambah dari halaman utama; dari halaman detail draft dan di panel Ubah beberapa, tanggal mengikuti RKH yang dibuka (tidak dapat diubah)
  var picOpsi = (hanyaSaya ? [] : d.anggota.map(function (a) { return [a.id, a.nama + (a.id === d.saya_id ? ' (saya)' : '')]; }));
  if (pakaiSaya) { picOpsi.unshift([d.saya_id, tt('Saya sendiri') + (d.tim && d.tim.nama ? ' (' + d.tim.nama + ')' : '')]); }
  var h = '<div class="rf">' + rkKepala(lama ? 'Ubah Rencana Kegiatan' : 'Buat Rencana Kegiatan', 'Rencanakan kegiatan untuk tanggal yang dipilih.') +
    (RK.banyak ? '<div class="pita">' + esc(tt('Perubahan ini baru tersimpan setelah Anda menekan Simpan semua di daftar.')) + '</div>' : '') +
    (!RK.banyak && !hanyaSaya && d.hak.staff_pasca ? '<div class="pita">RKH sudah disubmit Danton. Perubahan Anda tersimpan langsung, Submit Danton tetap berlaku, dan Danton diberi tahu. RKH harus tetap lengkap.</div>' : '') +
    '<label>Tanggal kerja</label>' + tglBox + (RK.banyak ? '' : rkTglTolakHtml() + rkCatTerkunci(d.tanggal)) +
    '<label>Main activity</label>' + rkCb('rkMain', 'Pilih Main activity', mainOpsi, mainPilih, 'rkMainGanti()', false) +
    '<div id="rkUsulMainBaruW" style="display:none"><label for="rkUsulMainBaru">Nama Main baru</label><input id="rkUsulMainBaru" maxlength="100" value="' + esc(usulMain) + '"></div>' +
    '<label>Sub activity <span class="m">· boleh lebih dari satu</span></label><div id="rkSubBox">' + rkSubHtml(mainPilih) + '</div>' +
    '<div id="rkUsul" style="display:none">' +
    (d.hak.staff ? '<div id="rkUsulCatW" style="display:none">' + usulCatHtml('rkUsulCat', 'rkUsulCatBaru', usulCat, usulCatBaru) +
      '<p class="m">Anda Staff, jadi usulan ini langsung disetujui dan masuk katalog Anda; tidak perlu review. Category berlaku untuk semua Sub baru pada rencana ini. Bila nama sudah ada di katalog, Anda diminta memilihnya dari daftar.</p></div></div>'
    : '<p class="m">Usulan ini direview oleh Staff. Sampai diputuskan, rencana tetap dihitung terplot dan RKH tetap dapat disubmit; usulan hanya dapat dipakai pada rencana Anda sendiri. Bila nama sudah ada di katalog, Anda diminta memilihnya dari daftar.</p></div>') +
    rkLokHtml(lama, snap) +
    '<label>Waktu kegiatan</label><div id="rkJamW"></div><div class="pita" id="rkSayaBentrok" role="status" style="display:none"></div>' +
    '<div id="rkOrangW"><label>PIC' + (picWajib ? ' <span>*</span>' : '') + ' <span class="m">· terlibat sepanjang waktu kegiatan</span></label>' + rkCb('rkPic', 'Pilih PIC', picOpsi, picAwal, 'rkSegarOrang(true)', false) + '<div id="rkPicGt"></div><div class="m" id="rkPicInfo" aria-live="polite"></div>' +
    '<div class="rf-ah"><label style="margin:0">Anggota (opsional)</label><button type="button" class="s" id="rkPilihSemua" onclick="rkPilihSemuaTersedia()"' + (hanyaSaya ? ' style="display:none"' : '') + '>Pilih semua yang tersedia</button></div>' +
    '<div class="gt-lg" aria-hidden="true"' + (hanyaSaya ? ' style="display:none"' : '') + '><span><i class="g1"></i>Tersedia</span><span><i class="g2"></i>Terplot</span><span><i class="g3"></i>Di luar jam kerja / istirahat</span><span><i class="gb"></i>Dipilih</span><span><b class="nm nm-e">Employee</b></span><span><b class="nm nm-s">Student</b></span></div>' +
    '<div class="rf-box bt-box" id="rkAggBox" role="group" aria-label="Anggota"></div><div class="m" id="rkAggInfo"></div></div><div id="rkTamuW"></div></div>';
  var ft = '<div class="galat" id="rkGalat" role="alert"></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button id="rkKirim" onclick="rkSimpan()">' + (RK.banyak ? 'Terapkan' : 'Simpan') + '</button> <button class="s" onclick="rkPanelTutup()">Batal</button></div>';
  rkPanelBuka(h, ft);
  rkUsulTampil(); rkSubGambar(); rkJamGambar(); rkSegarOrang(true); rkLokGambar();
  if (!lama && !snap && !RK.banyak) { rkPraTanggalForm(); }
}
async function rkPraTanggalForm() {   // Index 602: saat form dibuka, muat senyap beberapa tanggal berikutnya (maks 3) agar ganti tanggal di form langsung tampil dari cache
  var n = 0, t0 = rkMinTglForm();
  for (var i = 0; i < 10 && n < 3; i++) {
    var t = rkGeser(t0, i);
    if (t === RK.tgl || RK.cache[t] || (RK.libur && RK.libur[t])) { continue; }
    if (!el('rkPanel')) { return; }
    n++; try { await rkAmbil(t, false, true); } catch (e) { return; }
  }
}
function rkJamGambar() {
  var sl = rkSesi(), w = el('rkJamW'); if (!w) { return; }
  var kl = function (i) { return 'onclick="rkJamBuka(\'A\',\'\',' + i + ')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){rkJamBuka(\'A\',\'\',' + i + ');event.preventDefault();}"'; };
  if (RK.form && RK.form.tunggu) {   // Index 602: jam kerja yang sudah dikenal langsung ditampilkan; hanya ketersediaan anggota yang masih dimuat
    w.innerHTML = RK.form.jkTeks ? '<div class="rentang kosong" id="rkJamBtn" role="status" aria-busy="true" style="cursor:default"><span>Jam kerja ' + esc(RK.form.jkTeks) + '</span> <span class="rk-pm">' + esc(tt('memuat ketersediaan…')) + '</span></div>' : '<div class="sk-b rk-muat" id="rkJamBtn" role="status" aria-busy="true">Memuat jam kerja hari itu…</div>'; return; }
  if (!sl.length) { w.innerHTML = '<div class="rentang kosong" id="rkJamBtn" role="button" tabindex="0" ' + kl(0) + '>Pilih jam mulai sampai selesai</div>'; return; }
  var tambah = sl.length < 3 ? '<button type="button" class="s ses-t" onclick="rkJamBuka(\'A\',\'\',' + sl.length + ')">＋ Tambah waktu</button>' : '';
  if (sl.length === 1) { w.innerHTML = '<div class="rentang" id="rkJamBtn" role="button" tabindex="0" ' + kl(0) + '>' + esc(rkTeksRg(sl[0])) + '</div>' + tambah; return; }
  w.innerHTML = '<div class="ses-w">' + sl.map(function (x, i) {
    return '<span class="ses-p"><button type="button" class="ses-e"' + (i === 0 ? ' id="rkJamBtn"' : '') + ' aria-label="Ubah waktu ' + (i + 1) + '" onclick="rkJamBuka(\'A\',\'\',' + i + ')">' + esc(rkTeksRg(x)) + '</button>' +
      '<button type="button" class="ses-x2" aria-label="Hapus waktu ' + (i + 1) + '" onclick="rkSesiHapus(' + i + ')">✕</button></span>';
  }).join('') + '</div>' + tambah;
}
function rkSesiHapus(i) {
  var f = RK.form; if (!f) { return; } var sl = rkSesi(); sl.splice(i, 1); f.sesi = sl;
  rkSesuaikanKegiatan(); rkJamGambar(); rkSegarOrang();
}
function rkTglId(iso) { return /^\d{4}-\d{2}-\d{2}$/.test(iso || '') ? iso.slice(8) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4) : ''; }
function rkTglFormHtml(iso) {   // kolom tanggal form dengan batas periode dan keterangan di kalender
  var b = rkBatasForm(), h = tglF('rkTglForm', iso, b.min, true, b.max || null, true);
  return b.ket ? h.replace('<input type="hidden"', '<input type="hidden" data-ket="' + esc(b.ket) + '"') : h;
}
function rkTglTolakHtml() {   // pesan tanggal yang dipilih tidak dapat diisi; hilang saat tanggal berhasil diganti atau panel ditutup
  var x = RK.tglTolak; if (!x) { return ''; }
  return '<div class="pita pita-tk" id="rkTglTolak" role="alert"><b>' + esc(rkTglId(x.tgl)) + '</b> ' + esc(tt('tidak dapat dipilih')) + '. ' + esc(x.teks) + '</div>';
}
function rkAlasanTgl(dn, t) {   // Index 646 (CH-158): alasan tanggal t tidak dapat diisi, dari hak.tutup (server) bila ada
  var h = (dn && dn.hak) || {}, m = h.masa || [];
  switch (h.tutup) {
    case 'FINAL': return tt('RKH tanggal ini sudah Final (melewati Cutoff), jadi tidak dapat ditambah atau diubah.');
    case 'SEBELUM_PERIODE': return tt('Periode kerja Anda baru dimulai pada') + ' ' + rkTglId(m[0]) + '. ' + tt('Tanggal sebelum itu tidak dapat Anda isi.');
    case 'SETELAH_PERIODE': return tt('Periode kerja Anda berakhir pada') + ' ' + rkTglId(m[1]) + '. ' + tt('Tanggal sesudah itu tidak dapat Anda isi.');
    case 'BUKAN_ANGGOTA': return tt('Anda belum tergabung dalam tim pada tanggal ini.');
    case 'BUKAN_KERJA': return tt('Tanggal ini bukan hari kerja (Minggu atau hari libur).');
    case 'SUDAH_SUBMIT': return tt('RKH tanggal ini sudah disubmit Danton, jadi tidak dapat ditambah. Hubungi Danton bila perlu mengubahnya.');
  }
  return tt('Anda tidak memiliki hak mengisi RKH pada tanggal ini.');
}
function rkBatasForm() {   // Index 646: batas pilihan tanggal di form: tidak sebelum hari ini/hari terbuka dan di dalam periode kerja Student
  var d = RK.d, m = d && d.hak && d.hak.masa, mn = rkMinTglForm(), mx = '', ket = '';
  if (m && m[0] && m[0] > mn) { mn = m[0]; }
  if (m && m[1]) { mx = m[1]; }
  if (m && (m[0] || m[1])) { ket = tt('Periode kerja Anda') + ': ' + (m[0] ? rkTglId(m[0]) : '…') + ' – ' + (m[1] ? rkTglId(m[1]) : '…') + '. ' + tt('Tanggal di luar periode tidak dapat dipilih.'); }
  return {min: mn, max: mx, ket: ket};
}
async function rkFormGantiTgl(t) {   // ganti tanggal kerja dari kolom tanggal di form; isian dipertahankan; halaman di belakang tidak berubah
  if (!t || t === RK.tgl) { return; }
  var snap = rkSnapForm(), alasanSrv = '';
  if (!RK.cache[t]) { var bx = el('rkAggBox'); if (bx) { bx.innerHTML = skGaris(4); } if (RK.form) { RK.form.tunggu = true; RK.form.jkTeks = rkJkTeks(t); rkJamGambar(); } var rr = await rkAmbil(t, false); if (rr && rr.data && rr.data.alasan) { alasanSrv = String(rr.data.alasan); } }
  if (!el('rkPanel')) { return; }
  var dn = RK.cache[t];
  if (dn && rkBisaIsi(dn)) {
    if (RK.balik && RK.balik.tgl === t) { RK.balik = null; } else if (!RK.balik) { RK.balik = {tgl: RK.tgl, d: RK.d}; }
    if (snap && snap.sesi && snap.sesi.length) {   // ganti tanggal: waktu kegiatan dan rentang anggota direset (jam kerja dan ketersediaan tiap hari berbeda)
      snap.sesi = []; Object.keys(snap.agg).forEach(function (k) { snap.agg[k] = []; });
      toastKh('Tanggal diganti. Pilih ulang waktu kegiatan.');
    }
    RK.tglTolak = null; RK.tgl = t; RK.d = dn; rkForm('', snap); return;
  }
  RK.tglTolak = {tgl: t, teks: dn ? rkAlasanTgl(dn, t) : (alasanSrv || tt('Tanggal itu belum dapat diisi. Pilih tanggal lain.'))};   // Index 646: alasan tampil tetap di bawah kolom tanggal (bukan di bawah form)
  await rkForm('', snap);
}

/* ---- daftar PIC dan anggota dengan gantt ---- */
function rkPenuh(a) {   // tidak ada waktu kosong sama sekali di jam kerja (atau Tidak Tersedia Sah)
  if (a.tidak_tersedia === 'SAH') { return true; }
  var jk = RK.d.jam_kerja.map(function (j) { return [rkMenit(j[0]), rkMenit(j[1])]; }), s = rkTerplotOrang(a), L = rkLangkah(), ada = false;
  jk.forEach(function (j) { for (var t = j[0]; t < j[1]; t += L) { if (!s.some(function (x) { return t < x.s && x.m < t + L; })) { ada = true; } } });
  return jk.length > 0 && !ada;
}
function rkTakTersedia(a, sl) {   // v195: tidak ada waktu kosong sama sekali pada waktu kegiatan (atau Tidak Tersedia Sah)
  if (a.tidak_tersedia === 'SAH') { return true; }
  return !!sl.length && sl.every(function (r) { return !rkLuang(a, r).length; });
}
function rkIsiPicOpsi() {   // PIC hanya orang yang tersedia sepanjang waktu kegiatan; pilihan yang sedang aktif tetap tampil agar tidak hilang diam-diam
  var sel = el('rkPic'), d = RK.d; if (!sel || !d) { return; }
  var sl = rkSesi(), cur = sel.value, ada = [];
  d.anggota.forEach(function (a) { if (a.id === cur || !sl.length || (a.tidak_tersedia !== 'SAH' && !rkKeadaanDaftar(a, sl).sibuk)) { ada.push(a); } });
  var sig = ada.map(function (a) { return a.id; }).join(',');
  if (sel.getAttribute('data-sig') === sig) { return; }
  sel.setAttribute('data-sig', sig);
  var opSaya = RK.form && RK.form.pakaiSaya ? '<option value="' + esc(d.saya_id) + '"' + (cur === d.saya_id ? ' selected' : '') + '>' + esc(tt('Saya sendiri') + (d.tim && d.tim.nama ? ' (' + d.tim.nama + ')' : '')) + '</option>' : '';
  if (RK.form && RK.form.hanyaSaya) { sel.innerHTML = opSaya; return; }
  sel.innerHTML = '<option value="">Pilih PIC</option>' + opSaya + ada.map(function (a) { return '<option value="' + esc(a.id) + '"' + (a.id === cur ? ' selected' : '') + '>' + esc(a.nama + (a.id === d.saya_id ? ' (saya)' : '')) + '</option>'; }).join('');
}
function rkSegarOrang(dariPic) {
  var d = RK.d, f = RK.form, box = el('rkAggBox'); if (!d || !f || !box) { return; }
  rkIsiPicOpsi(); ajkTamuGambar();
  var rg = rkRentangKegiatan(), sl = rkSesi(), pic = el('rkPic').value; f.pic = pic;
  var sb = el('rkSayaBentrok'); if (sb) { var bs = pic && pic === d.saya_id && d.hak.kegiatan_staff ? rkBentrokSaya(d, sl, f.id) : ''; sb.textContent = bs ? bs + ' ' + tt('Tetap bisa disimpan.') : ''; sb.style.display = bs ? '' : 'none'; }
  if (pic && f.agg.hasOwnProperty(pic)) { delete f.agg[pic]; }   // PIC tidak boleh jadi anggota
  var pa = d.anggota.filter(function (x) { return x.id === pic; })[0];
  el('rkPicGt').innerHTML = pa ? rkAksiGantt(false) + rkGantt(pa, sl, '') : '';
  var info = '';
  if (pa) { var ke = sl.length ? rkKeadaanDaftar(pa, sl) : null; info = ke ? (ke.sibuk ? 'PIC bentrok: ' + ke.teks.join('; ') : 'PIC tersedia sepanjang waktu kegiatan.') : 'Pilih waktu kegiatan untuk mengecek ketersediaan PIC.'; }
  else if (f.pakaiSaya && pic === d.saya_id && !Object.keys(f.agg).some(function (k) { return f.agg[k] && f.agg[k].length; })) { info = tt('Tanpa anggota, kegiatan ini tercatat sebagai kegiatan Anda sendiri.'); }   // CH-275: hanya bila memang tanpa anggota terpilih
  else if (pic && pic === d.saya_id) { info = ''; }   // CH-275: PIC Saya sendiri sudah terpilih, jadi tidak perlu ajakan memilih PIC
  else { info = 'Pilih PIC.'; }
  var ip = el('rkPicInfo'); ip.textContent = info; ip.className = 'm' + (pa && sl.length && rkKeadaanDaftar(pa, sl).sibuk ? ' rf-bad' : '');
  if (f.hanyaSaya) {   // CH-275: susunan form sama, hanya pilihan anggota yang tidak ada
    var lamaSendiri = f.id && (d.staff_rencana || []).some(function (x) { return x.id === f.id; });
    box.innerHTML = '<p class="m" style="margin:0;padding:10px 12px">' + esc(tt(!d.anggota.length ? 'Belum ada anggota di tim Anda.' : (lamaSendiri && d.hak.buat ? 'Kegiatan ini hanya untuk Anda sendiri.' : 'Rencana anggota pada tanggal ini sudah ditutup.'))) + '</p>';
    el('rkAggInfo').textContent = ''; rkTombolSimpan(); return;
  }
  var rows = d.anggota.filter(function (a) { return a.id !== pic; }).map(function (a) {
    var sah = a.tidak_tersedia === 'SAH', cek = f.agg.hasOwnProperty(a.id) && !sah, rr = cek ? rkRentangAnggota(a.id) : [];
    return {a: a, sah: sah, cek: cek, rr: rr, penuh: rkPenuh(a), tt: rkTakTersedia(a, sl)};
  });
  // urutan: yang masih punya waktu kosong dulu, yang terplot penuh di jam kerja di bawahnya; di tiap kelompok Employee lalu Student
  rows.sort(function (x, y) { return (x.tt ? 1 : 0) - (y.tt ? 1 : 0) || (x.penuh ? 1 : 0) - (y.penuh ? 1 : 0) || (x.a.tipe === 'STUDENT' ? 1 : 0) - (y.a.tipe === 'STUDENT' ? 1 : 0) || (x.a.nama.toLowerCase() < y.a.nama.toLowerCase() ? -1 : 1); });
  var ttMulai = false;
  box.innerHTML = rkAksiGantt(true) + (rows.length ? rows.map(function (r) {
    var a = r.a, idc = 'rkA' + esc(a.id), ket = '', sekat = '';
    if (r.tt && !ttMulai) { ttMulai = true; sekat = '<div class="rf-tt">Tidak tersedia pada waktu kegiatan</div>'; }
    if (r.sah) { ket = esc('Tidak Tersedia (Sah)'); }
    else if (r.cek) {   // keterangan hanya untuk yang perlu perhatian (bentrok / belum diatur); ketersediaan terbaca dari gantt
      ket = r.rr.length ? r.rr.map(function (x) { var k = rkKeadaanRentang(a, x[0], x[1]); return k.sibuk ? '<div class="rf-bad">' + esc(rkTeksRg(x) + ': ' + k.teks.join('; ')) + '</div>' : ''; }).join('') : '<div class="rf-bad">Atur waktu keterlibatan: ketuk tombol + pada batang.</div>';
    }
    else if (sl.length) { var k0 = rkKeadaanDaftar(a, sl); ket = k0.sibuk ? esc(k0.teks.join('; ')) : ''; }
    var jml = r.cek && rg ? (f.agg[a.id] || []).length : 0;
    var plus = (r.cek && rg && jml < 3 && !r.sah) ? '<button type="button" class="rf-p" aria-label="Tambah rentang" title="Tambah rentang" onclick="rkTambahRentang(\'' + esc(a.id) + '\')">+</button>' : '<span class="rf-p0"></span>';   // Index 767: tombol + kecil menempel di ujung kanan batang; baris lain diberi ruang kosong yang sama agar semua batang dan sumbu jam sejajar
    return sekat + '<div class="rf-o2' + (r.sah || (r.tt && !r.cek) ? ' off' : '') + (r.penuh ? ' pn' : '') + '"><div class="rf-n"><label class="rf-cb" for="' + idc + '"><input type="checkbox" id="' + idc + '" style="width:auto" value="' + esc(a.id) + '"' + (r.cek ? ' checked' : '') + (r.sah || (r.tt && !r.cek) ? ' disabled' : '') + ' onchange="rkAggToggle(\'' + esc(a.id) + '\',this.checked)"><span class="nm ' + (a.tipe === 'STUDENT' ? 'nm-s' : 'nm-e') + '">' + esc(a.nama) + '</span></label>' +
      (!a.diharapkan && !r.sah ? '<span class="m">tidak diharapkan bekerja hari ini</span>' : '') + '</div>' +
      '<div class="rf-g' + ((!r.cek && !r.sah && !r.tt) ? ' rf-ketuk' : '') + '"' + ((!r.cek && !r.sah && !r.tt) ? ' role="button" tabindex="0" title="Ketuk untuk memilih jam keterlibatan anggota ini" onclick="rkPilihLangsung(\'' + esc(a.id) + '\',true)" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();rkPilihLangsung(\'' + esc(a.id) + '\',true);}"' : '') + '>' + rkGantt(a, r.cek ? r.rr : [], r.cek ? a.id : '') + plus + '</div><div class="rf-k m">' + ket + '</div></div>';
  }).join('') : '<p class="m" style="margin:8px">Tidak ada anggota lain.</p>');
  var mx = 0; rows.forEach(function (r) { mx = Math.max(mx, r.a.nama.length); });
  box.style.setProperty('--nmw', 'min(46%, ' + Math.max(96, Math.round(mx * 8.6 + 62)) + 'px)'); box.style.setProperty('--nmm', 'min(42%, ' + Math.max(92, Math.round(mx * 7.2 + 28)) + 'px)');   // kolom nama selebar nama terpanjang; batang gantt memakai sisanya
  rkHitungAgg(); rkTombolSimpan();
}
function rkBentrokList() {   // semua bentrok pada isian form saat ini (PIC dan rentang anggota)
  var f = RK.form, d = RK.d, out = []; if (!f || !d || !el('rkPic')) { return out; }
  var sl = rkSesi(), pic = el('rkPic').value, pa = d.anggota.filter(function (q) { return q.id === pic; })[0];
  if (pa && sl.length) { var kp = rkKeadaanDaftar(pa, sl); if (kp.sibuk) { out.push('PIC ' + pa.nama + ': ' + kp.teks.join('; ')); } }
  Object.keys(f.agg).forEach(function (id) {
    var a = d.anggota.filter(function (q) { return q.id === id; })[0]; if (!a) { return; }
    rkRentangAnggota(id).forEach(function (r) { var k = rkKeadaanRentang(a, r[0], r[1]); if (k.sibuk) { out.push(a.nama + ' ' + rkTeksRg(r) + ': ' + k.teks.join('; ')); } });
  });
  return out.concat(ajkTamuBentrok());
}
function rkTombolSimpan() {   // tombol Simpan rencana tidak dapat diketuk selama ada bentrok
  var b = el('rkKirim'), f = RK.form; if (!b || !f || !el('rkPic') || f.mengirim) { return; }
  var n = rkBentrokList(); b.disabled = n.length > 0; b.title = n.length ? 'Ada bentrok: ' + n[0] : ''; b.removeAttribute('data-tt');
  if (n.length) { khPesan('rkGalat', 'Ada yang bentrok (lihat batang merah): ' + n.join(' | ') + '. Ubah rentang atau lepaskan orangnya.'); }
  else if (el('rkGalat') && /^Ada yang bentrok/.test(el('rkGalat').textContent)) { khPesan('rkGalat', ''); }
}
var RJ_CEK = '';   // Index 765: anggota yang baru dipilih (centang / ketuk batang) dan pemilih jamnya sedang terbuka; bila ditutup tanpa menyimpan, pilihannya dibatalkan
function rkAggToggle(id, on) { if (on) { rkPilihLangsung(id, false); } else { delete RK.form.agg[id]; rkSegarOrang(); } }
function rkPilihLangsung(id, dariBatang) {   // Index 765: memilih anggota langsung membuka pemilih jam keterlibatannya (satu langkah, tanpa mengetuk + lagi)
  var f = RK.form; if (!f || f.agg.hasOwnProperty(id)) { return; }
  if (!rkRentangKegiatan()) { if (dariBatang) { toastKh('Pilih waktu kegiatan dulu.'); return; } f.agg[id] = []; rkSegarOrang(); return; }
  f.agg[id] = []; RJ_CEK = id; rkSegarOrang(); rkTambahRentang(id);
}
function rkHitungAgg() {
  var f = RK.form; if (!f) { return; }
  var n = Object.keys(f.agg).length, t = RK.d.anggota.filter(function (a) { return a.id !== f.pic && a.tidak_tersedia !== 'SAH'; }).length;
  if (el('rkAggInfo')) { el('rkAggInfo').textContent = n + ' anggota dipilih' + (t ? ' dari ' + t + ' yang dapat dipilih.' : '.') + (f.catatan ? ' ' + f.catatan : ''); }
}
function rkLuang(a, rg) {   // potongan waktu kosong orang itu di dalam rentang kegiatan
  var sib = rkTerplotOrang(a).filter(function (x) { return x.m < rg[1] && x.s > rg[0]; }).sort(function (p, q) { return p.m - q.m; }), out = [], cur = rg[0];
  sib.forEach(function (x) { if (x.m > cur) { out.push([cur, Math.min(x.m, rg[1])]); } cur = Math.max(cur, x.s); });
  if (cur < rg[1]) { out.push([cur, rg[1]]); }
  return rkNorm(out);
}
function rkPilihSemuaTersedia() {   // orang bebas penuh: seluruh kegiatan; kosong sebagian: rentang = potongan kosongnya (maks 3 terpanjang); terplot penuh/Tidak Tersedia: tidak ikut
  var f = RK.form, sl = rkSesi(), pic = el('rkPic').value; if (!sl.length) { toastKh('Pilih waktu kegiatan dulu.'); return; }
  var cand = RK.d.anggota.filter(function (a) { return a.id !== pic && a.tidak_tersedia !== 'SAH'; }).map(function (a) { var p = []; sl.forEach(function (z) { p = p.concat(rkLuang(a, z)); }); return {a: a, p: p}; }).filter(function (c) { return c.p.length; });
  var semua = cand.length && cand.every(function (c) { return f.agg.hasOwnProperty(c.a.id); }), dipotong = false;
  if (semua) { cand.forEach(function (c) { delete f.agg[c.a.id]; }); f.catatan = ''; }
  else {
    cand.forEach(function (c) {
      if (f.agg.hasOwnProperty(c.a.id)) { return; }
      var p = c.p;
      if (p.length > 3) { p = p.slice().sort(function (x, y) { return (y[1] - y[0]) - (x[1] - x[0]); }).slice(0, 3).sort(function (x, y) { return x[0] - y[0]; }); dipotong = true; }
      f.agg[c.a.id] = p;
    });
    f.catatan = dipotong ? 'Sebagian orang punya lebih dari 3 jeda waktu kosong di dalam kegiatan ini. Yang dipilih otomatis hanya 3 jeda terpanjang.' : '';
  }
  rkSegarOrang();
}
function rkHapusRentang(id, i) {
  var f = RK.form, c = (f.agg[id] || []).slice(); c.splice(i, 1);
  f.agg[id] = c; rkSegarOrang();
}
function rkTambahRentang(id) {   // langsung membuka pemilih jam; rentang bawaan (seluruh kegiatan) digantikan oleh rentang pertama yang dipilih
  var f = RK.form, rg = rkRentangKegiatan(); if (!rg) { return; }
  var c = f.agg[id]; if (c && c.length >= 3) { return; }
  if (!c || !c.length) { f.agg[id] = [null]; rkJamBuka('R', id, 0); }
  else { f.agg[id] = c.map(function (x) { return [x[0], x[1]]; }).concat([null]); rkJamBuka('R', id, c.length); }
}
/* ---- pemilih rentang jam (Opsi A: garis waktu, hanya menutupi bagian form) ---- */
var RJ = {jenis: '', id: '', idx: 0, a: null, b: null, lo: 0, hi: 0, baru: false, seret: ''};
function rkJamPerson() { return RJ.jenis === 'R' ? RK.d.anggota.filter(function (q) { return q.id === RJ.id; })[0] : RK.d.anggota.filter(function (q) { return q.id === RK.form.pic; })[0] || null; }
function rkJamLain() {   // rentang lain milik orang yang sama pada rencana ini (selain yang sedang diatur)
  var f = RK.form; if (RJ.jenis === 'A') { return rkSesi().filter(function (x, i) { return i !== RJ.idx; }); }
  var c = (f.agg[RJ.id] || []); return c.filter(function (x, i) { return x && i !== RJ.idx; });
}
function rkJamPotong(a, b) {   // Index 655: rentang anggota boleh menyeberangi jeda antar sesi; yang disimpan hanya potongan di dalam sesi kegiatan
  return rkSesi().map(function (z) { return [Math.max(a, z[0]), Math.min(b, z[1])]; }).filter(function (x) { return x[0] < x[1]; });
}
function rkJamAwalBaru() {   // usulan awal rentang baru (Index 655): potongan kosong pertama orang itu yang tidak bertabrakan dengan rentang lain, tanpa batas 2 jam dan boleh menyeberangi jeda antar sesi: seluruh rentang kegiatan bila orang itu bebas penuh, bila tidak, sisa waktu kosongnya
  var p = rkJamPerson(), L = rkLangkah(), sib = (p ? rkTerplotOrang(p) : []).map(function (x) { return [x.m, x.s]; }).concat(rkJamLain()), fr = [], a = null, t, i;
  for (t = RJ.lo; t + L <= RJ.hi; t += L) {
    var bebas = !sib.some(function (x) { return t < x[1] && x[0] < t + L; });
    if (bebas) { if (a === null) { a = t; } }
    else if (a !== null) { fr.push([a, t]); a = null; }
  }
  if (a !== null) { fr.push([a, Math.min(RJ.hi, t)]); }
  for (i = 0; i < fr.length; i++) { var pc = rkJamPotong(fr[i][0], fr[i][1]); if (pc.length) { return [pc[0][0], pc[pc.length - 1][1]]; } }
  return [null, null];
}
function rkJamBuka(jenis, id, idx) {
  var f = RK.form, d = RK.d, rg = rkRentangKegiatan(), p = el('rkPanel'); if (!p || !f) { return; }
  if (f.tunggu) { toastKh('Menunggu data jam kerja tanggal itu…'); return; }
  RJ = {jenis: jenis, id: id || '', idx: idx || 0, a: null, b: null, lo: rkMulaiMnt(), hi: rkAkhirMnt(), baru: false, seret: ''};
  var judul = 'Waktu Kegiatan';
  if (jenis === 'R') {
    if (!rg) { toastKh('Pilih waktu kegiatan dulu.'); return; }
    var c = f.agg[id] || [], x = c[idx]; RJ.lo = rg[0]; RJ.hi = rg[1];
    var ao = d.anggota.filter(function (q) { return q.id === id; })[0]; judul = 'Keterlibatan ' + (ao ? ao.nama : '');
    if (x) { RJ.a = x[0]; RJ.b = x[1]; } else { RJ.baru = true; var g = rkJamAwalBaru(); RJ.a = g[0]; RJ.b = g[1]; }
  } else {   // sesi kegiatan nomor idx (baru bila idx = jumlah sesi); sesi baru mulai dari blok jam kerja pertama yang belum terpakai sesi lain
    var sl0 = rkSesi(), xs = sl0[RJ.idx]; if (sl0.length > 1 || RJ.idx > 0) { judul += ' · ke-' + (RJ.idx + 1); }
    if (xs) { RJ.a = xs[0]; RJ.b = xs[1]; }
    else {
      RJ.baru = true;
      var bl = d.jam_kerja.map(function (j) { return [rkMenit(j[0]), rkMenit(j[1])]; }).filter(function (j) { return !sl0.some(function (z) { return j[0] < z[1] && z[0] < j[1]; }); })[0];
      if (bl) { RJ.a = bl[0]; RJ.b = bl[1]; }
    }
  }
  var pr = rkJamPerson(), dasar = pr ? rkGanttDasar(pr) : rkGanttDasar({terplot: [], tidak_tersedia: ''});
  var aw = rkMulaiMnt(), z = rkAkhirMnt(), ax = '';
  for (var t = aw; t <= z; t += 60) { ax += '<span style="left:' + rkPersenX(t) + '%">' + ('0' + Math.floor(t / 60)).slice(-2) + '</span>'; }
  var x1 = rkPersenX(RJ.lo), x2 = rkPersenX(RJ.hi);
  var sh = document.createElement('div'); sh.id = 'rjSheet'; sh.className = 'rjs'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true');
  sh.innerHTML = '<div class="rj-c"><div class="ps-h"><div class="ps-top"><button type="button" aria-label="Tutup" onclick="rkJamTutup()">✕</button><button type="button" id="rjSimpan" onclick="rkJamSimpan()" disabled>Simpan</button></div>' +
    '<div class="ps-lbl">' + esc(judul) + '</div><div class="ps-r"><span id="rjR"></span> <span id="rjDur" class="rj-dur"></span></div></div>' +
    '<div class="rj-p"><div class="m">Jam kerja ' + esc(khTgl(d.tanggal)) + ': ' + (d.jam_kerja.length ? d.jam_kerja.map(function (j) { return esc(j[0] + '–' + j[1]); }).join(', ') : 'libur') + '. Geser gagang atau ketuk batang. Warna sama dengan batang ketersediaan.</div>' +
    '<div class="rj-st" id="rjSt"><div class="gt rj-gt">' + dasar + '</div>' + (x1 > 0 ? '<div class="rj-x" style="left:0;width:' + x1 + '%"></div>' : '') + (x2 < 100 ? '<div class="rj-x" style="left:' + x2 + '%;right:0"></div>' : '') + rkJamCelahHtml() +
    '<div class="rj-bl" id="rjBl"></div><div class="rj-h" id="rjHa"><i></i></div><div class="rj-h" id="rjHb"><i></i></div></div>' +
    '<div class="gt-ax" aria-hidden="true">' + ax + '</div>' +
    '<div class="rj-f"><div><div class="rj-fl">Mulai</div><div class="rj-fb"><button type="button" aria-label="Mulai lebih awal" onclick="rkJamGeser(\'a\',-1)">‹</button><b id="rjFa">--:--</b><button type="button" aria-label="Mulai lebih lambat" onclick="rkJamGeser(\'a\',1)">›</button></div></div>' +
    '<div><div class="rj-fl">Selesai</div><div class="rj-fb"><button type="button" aria-label="Selesai lebih awal" onclick="rkJamGeser(\'b\',-1)">‹</button><b id="rjFb">--:--</b><button type="button" aria-label="Selesai lebih lambat" onclick="rkJamGeser(\'b\',1)">›</button></div></div></div>' +
    '<div id="rjChip" class="rj-chip"></div><div class="rj-i m" id="rjInfo" aria-live="polite"></div></div></div>';
  p.appendChild(sh); document.addEventListener('keydown', rkJamEsc);
  sh.addEventListener('mousedown', function (e) { if (e.target === sh) { rkJamTutup(); } });
  var st = el('rjSt');
  st.addEventListener('pointerdown', function (e) { e.preventDefault(); st.setPointerCapture(e.pointerId); rkJamTitik(e, true); });
  st.addEventListener('pointermove', function (e) { if (RJ.seret) { rkJamTitik(e, false); } });
  st.addEventListener('pointerup', function () { RJ.seret = ''; }); st.addEventListener('pointercancel', function () { RJ.seret = ''; });
  rkJamSel();
}
function rkJamCelahHtml() {   // pemilih rentang anggota: celah antar sesi kegiatan diredupkan
  if (!RJ || RJ.jenis !== 'R') { return ''; } var sl = rkSesi(), h = '';
  for (var i = 1; i < sl.length; i++) { h += '<div class="rj-x" style="left:' + rkPersenX(sl[i - 1][1]) + '%;width:' + (rkPersenX(sl[i][0]) - rkPersenX(sl[i - 1][1])) + '%"></div>'; }
  return h;
}
function rkJamTitik(e, awal) {
  var st = el('rjSt'); if (!st) { return; }
  var r = st.getBoundingClientRect(), aw = rkMulaiMnt(), z = rkAkhirMnt(), L = rkLangkah();
  var t = aw + (e.clientX - r.left) / r.width * (z - aw); t = Math.round(t / L) * L; t = Math.max(RJ.lo, Math.min(RJ.hi, t));
  if (awal) {
    if (RJ.a === null || RJ.b === null) { RJ.a = Math.min(t, RJ.hi - L); RJ.b = Math.min(RJ.hi, RJ.a + 60); RJ.seret = 'b'; }
    else { RJ.seret = Math.abs(t - RJ.a) <= Math.abs(t - RJ.b) ? 'a' : 'b'; }
  }
  if (RJ.seret === 'a') { RJ.a = Math.min(t, RJ.b - L); } else if (RJ.seret === 'b') { RJ.b = Math.max(t, RJ.a + L); }
  rkJamSel();
}
function rkJamGeser(k, n) {
  var L = rkLangkah(); if (RJ.a === null || RJ.b === null) { return; }
  if (k === 'a') { RJ.a = Math.max(RJ.lo, Math.min(RJ.b - L, RJ.a + n * L)); } else { RJ.b = Math.min(RJ.hi, Math.max(RJ.a + L, RJ.b + n * L)); }
  rkJamSel();
}
function rkJamPasang(a, b) { RJ.a = a; RJ.b = b; rkJamSel(); }
function rkJamSemuaKerja() {   // "Seluruh jam kerja": semua blok jam kerja hari itu menjadi sesi kegiatan (tanpa jam istirahat), lalu pemilih ditutup
  var f = RK.form, bl = [];
  RK.d.jam_kerja.forEach(function (j) { var m1 = Math.max(rkMenit(j[0]), RJ.lo), s1 = Math.min(rkMenit(j[1]), RJ.hi); if (m1 < s1) { bl.push([m1, s1]); } });
  bl = bl.slice(0, 3); if (!bl.length) { return; }
  f.sesi = bl; rkSesuaikanKegiatan();
  RJ.baru = false; document.removeEventListener('keydown', rkJamEsc); var s = el('rjSheet'); if (s) { tutupAnim(s); }
  rkJamGambar(); rkSegarOrang();
}
function rkJamSel() {   // perbarui batang biru, gagang, teks, saran cepat, keterangan, tombol Simpan
  var a = RJ.a, b = RJ.b, ada = a !== null && b !== null, p = rkJamPerson();
  var bl = el('rjBl'), ha = el('rjHa'), hb = el('rjHb'); if (!bl) { return; }
  bl.style.display = ha.style.display = hb.style.display = ada ? '' : 'none';
  if (ada) { bl.style.left = rkPersenX(a) + '%'; bl.style.width = (rkPersenX(b) - rkPersenX(a)) + '%'; ha.style.left = rkPersenX(a) + '%'; hb.style.left = rkPersenX(b) + '%'; }
  el('rjR').textContent = ada ? rkJamTeks(a) + ' – ' + rkJamTeks(b) : 'Pilih jam';
  var dur = ada ? (b - a) / 60 : 0; el('rjDur').textContent = ada ? '· ' + (dur === Math.floor(dur) ? dur : String(dur.toFixed(1)).replace('.', ',')) + ' jam' : '';
  el('rjFa').textContent = a !== null ? rkJamTeks(a) : '--:--'; el('rjFb').textContent = b !== null ? rkJamTeks(b) : '--:--';
  var jk = RK.d.jam_kerja.map(function (j) { return [rkMenit(j[0]), rkMenit(j[1])]; }), ch = [];
  var urut = ['pertama', 'kedua', 'ketiga'], blok = [];
  if (RJ.jenis === 'R') { var sl9 = rkSesi(); sl9.forEach(function (z, i) { ch.push([(sl9.length > 1 ? 'Jam ' + ['pertama', 'kedua', 'ketiga'][i] + ' · ' : 'Seluruh kegiatan · ') + rkJamTeks(z[0]) + '–' + rkJamTeks(z[1]), z[0], z[1]]); }); if (sl9.length > 1) { ch.push(['Seluruh kegiatan · ' + rkJamTeks(sl9[0][0]) + '–' + rkJamTeks(sl9[sl9.length - 1][1]), sl9[0][0], sl9[sl9.length - 1][1]]); } }
  else {
    jk.forEach(function (j) { var m1 = Math.max(j[0], RJ.lo), s1 = Math.min(j[1], RJ.hi); if (m1 < s1) { blok.push([m1, s1]); } });
    blok = blok.slice(0, 3);
    if (blok.length > 1) {
      blok.forEach(function (z, i) { ch.push(['Jam ' + urut[i] + ' · ' + rkJamTeks(z[0]) + '–' + rkJamTeks(z[1]), z[0], z[1]]); });
      ch.push(['Seluruh jam kerja', 'semua', 'semua']);
    } else if (blok.length === 1) { ch.push(['Seluruh jam kerja · ' + rkJamTeks(blok[0][0]) + '–' + rkJamTeks(blok[0][1]), blok[0][0], blok[0][1]]); }
  }
  var semuaOn = blok.length > 1 && rkSamaList(rkSesi(), blok);
  el('rjChip').innerHTML = ch.map(function (c) {
    if (c[1] === 'semua') { return '<button type="button" class="chip' + (semuaOn ? ' on' : '') + '" onclick="rkJamSemuaKerja()">' + esc(c[0]) + '</button>'; }
    return '<button type="button" class="chip' + (a === c[1] && b === c[2] ? ' on' : '') + '" onclick="rkJamPasang(' + c[1] + ',' + c[2] + ')">' + esc(c[0]) + '</button>';
  }).join('');
  var info = '', ok = ada, galat = false;
  if (ada) {
    if (RJ.jenis === 'R') {
      var lain = rkJamLain(), pcs = rkJamPotong(a, b), tab = lain.filter(function (x) { return pcs.some(function (q) { return q[0] < x[1] && x[0] < q[1]; }); })[0];
      if (tab) { ok = false; galat = true; info = 'Beririsan dengan rentang lain (' + rkTeksRg(tab) + '). Ubah rentang itu dulu.'; }
      else if (!pcs.length) { ok = false; galat = true; info = 'Waktu keterlibatan harus berada di dalam waktu kegiatan.'; }
      else if (lain.length + pcs.length > 3) { ok = false; galat = true; info = 'Maksimal 3 potongan waktu per anggota (jeda antar sesi memisahkan potongan). Persempit rentang atau hapus rentang lain.'; }
      else {
        var tk = [], sbk = false; pcs.forEach(function (q) { var ke = rkKeadaanRentang(p, q[0], q[1]); if (ke.sibuk) { sbk = true; } ke.teks.forEach(function (z) { if (tk.indexOf(z) < 0) { tk.push(z); } }); });
        info = tk.join('; ') + (pcs.length > 1 ? ' · tersimpan sebagai ' + pcs.length + ' potongan (jeda dilewati)' : ''); if (sbk) { ok = false; galat = true; info = 'Bentrok: ' + info; }
      }
    } else {
      var lainA = rkJamLain(), tabA = lainA.filter(function (x) { return a < x[1] && x[0] < b; })[0];
      if (tabA) { ok = false; galat = true; info = 'Beririsan dengan waktu lain (' + rkTeksRg(tabA) + '). Ubah waktu itu dulu.'; }
      else if (p) { var kp = rkKeadaanRentang(p, a, b); info = 'PIC ' + p.nama + ': ' + kp.teks.join('; '); if (kp.sibuk) { galat = true; ok = false; info = 'Bentrok: ' + info; } }
    }
  } else { info = RJ.jenis === 'R' ? 'Tidak ada waktu kosong di dalam kegiatan. Ketuk batang untuk memilih sendiri.' : 'Ketuk batang atau geser gagang untuk memilih jam.'; }
  el('rjInfo').textContent = info; el('rjInfo').className = 'rj-i m' + (galat ? ' rf-bad' : ''); el('rjSimpan').disabled = !ok;
}
function rkJamEsc(e) { if (e.key === 'Escape') { e.stopPropagation(); rkJamTutup(); } }
function rkJamTutup() {
  document.removeEventListener('keydown', rkJamEsc); var s = el('rjSheet'); if (s) { tutupAnim(s); }
  if (RJ.jenis === 'R' && RJ.baru && RK.form) { var c = RK.form.agg[RJ.id]; if (c) { c = c.filter(function (x) { return x; }); if (!c.length && RJ_CEK === RJ.id) { delete RK.form.agg[RJ.id]; } else { RK.form.agg[RJ.id] = c; } rkSegarOrang(); } }
  RJ_CEK = '';
}
function rkJamSimpan() {
  if (RJ.a === null || RJ.b === null) { return; }
  var f = RK.form, a = RJ.a, b = RJ.b;
  if (RJ.jenis === 'A') { var sl1 = rkSesi(); sl1[RJ.idx] = [a, b]; f.sesi = rkNorm(sl1.filter(function (x) { return x; })).slice(0, 3); rkSesuaikanKegiatan(); }
  else {
    var c = (f.agg[RJ.id] || []).map(function (x) { return x ? [x[0], x[1]] : null; }).filter(function (x, i) { return x && i !== RJ.idx; });
    f.agg[RJ.id] = rkNorm(c.concat(rkJamPotong(a, b)));   // Index 655: rentang yang menyeberangi jeda disimpan sebagai potongan per sesi
  }
  RJ_CEK = ''; RJ.baru = false; document.removeEventListener('keydown', rkJamEsc); var s = el('rjSheet'); if (s) { tutupAnim(s); }
  rkJamGambar(); rkSegarOrang();
}

async function rkSimpan() {
  var f = RK.form, d = RK.d, b = el('rkKirim'); if (!f || !d) { return; }
  if (f.tunggu) { toastKh('Menunggu data jam kerja tanggal itu…'); return; }
  if (el('rkLokBaru') && el('rkLokBaru').value.trim()) { rkLokTambah(); }
  var rg = rkRentangKegiatan(), sl = rkSesi();
  if (!rg) { khPesan('rkGalat', 'Pilih waktu kegiatan (jam mulai sampai selesai).'); return; }
  var pic = el('rkPic').value, kust = {}, bentrok = [], belum = [];
  Object.keys(f.agg).forEach(function (id) {
    var ao = d.anggota.filter(function (q) { return q.id === id; })[0];
    if (!(f.agg[id] && f.agg[id].filter(function (x) { return x; }).length)) { belum.push(ao ? ao.nama : id); return; }
    var c = f.agg[id]; if (c && c.length) { kust[id] = c.map(function (x) { return [rkJamTeks(x[0]), rkJamTeks(x[1])]; }); }
  });
  bentrok = rkBentrokList();
  if (belum.length) { khPesan('rkGalat', 'Atur waktu keterlibatan untuk: ' + belum.join(', ') + ' (ketuk + pada batang anggota), atau hilangkan centangnya.'); return; }
  if (bentrok.length) { khPesan('rkGalat', 'Ada yang bentrok: ' + bentrok.join(' | ') + '. Ubah rentang atau lepaskan orangnya.'); return; }
  if (b) { b.disabled = true; } f.mengirim = true;
  var p = {tanggal: d.tanggal, jam_mulai: rkJamTeks(rg[0]), jam_selesai: rkJamTeks(rg[1]), sesi: sl.map(function (z) { return [rkJamTeks(z[0]), rkJamTeks(z[1])]; }), pic_id: pic, anggota_ids: Object.keys(f.agg), anggota_rentang: kust, lokasi_ids: (f.lok && f.lok.ids) || [], lokasi_baru: (f.lok && f.lok.baru) || []};
  var mainV = el('rkMain').value, subs = f.subs || [];
  if (!mainV || !subs.length) { khPesan('rkGalat', 'Pilih Main activity dan Sub activity.'); f.mengirim = false; rkTombolSimpan(); return; }
  var adaUsul = subs.some(function (x) { return x.t === 'usul'; });
  if (mainV === '__BARU__' && (!el('rkUsulMainBaru').value.trim() || !adaUsul)) { khPesan('rkGalat', 'Isi nama Main baru dan minimal satu nama Sub baru.'); f.mengirim = false; rkTombolSimpan(); return; }
  if (adaUsul) {
    if (mainV === '__BARU__') { p.usul_main_nama = el('rkUsulMainBaru').value.trim(); } else { p.usul_main_id = mainV; }
    if (d.hak.staff) { var gc = usulCatAmbil('rkUsulCat', 'rkUsulCatBaru', p); if (gc) { khPesan('rkGalat', gc); f.mengirim = false; rkTombolSimpan(); return; } }
  }
  if (subs[0].t === 'id') { p.sub_id = subs[0].v; } else { p.usul_sub_nama = subs[0].v; }   // Index 659 (CH-165): pil pertama = Sub utama
  p.sub_tambahan = subs.slice(1).filter(function (x) { return x.t === 'id'; }).map(function (x) { return x.v; });
  p.usul_sub_tambahan = subs.slice(1).filter(function (x) { return x.t === 'usul'; }).map(function (x) { return x.v; });
  if (RK.banyak) {   // Index 609: tidak dikirim ke server; dicatat pada daftar perubahan
    // Index 651 (CH-163): lokasi baru kini boleh di mode ubah banyak; dibuat server saat "Simpan semua"
    rkBanyakTerapkan(p, f); return;
  }
  if (d.dampingan) { p.tamu_ids = Object.keys(f.tamu || {}); }   // CH-275 tahap 2: Student dampingan yang diajak
  if (f.id) { p.id = f.id; p.versi = f.versi; }
  RK.ulang = {aksi: 'rkh_simpan', p: p};
  var r = await tulisAman('rkh_simpan', p);
  if (rkPerluKonfirm(r)) { f.mengirim = false; rkTombolSimpan(); return; }
  var lh = r.data && r.data.lihat;
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { rkPanelTutup(false, true); rkSelesaiTulis(lh); toastKh(r.data && r.data.peringatan ? r.data.peringatan : (p.tamu_ids && p.tamu_ids.length ? tt('Rencana tersimpan. Status ajakan terlihat di rincian RKH.') : 'Rencana tersimpan.')); return; }
  if (r.kode_hasil === 'BERUBAH') { if (lh) { rkTerapkan(lh); } else { delete RK.cache[RK.tgl]; rkMuat(); } khPesan('rkGalat', 'Rencana ini baru saja diubah orang lain. Tutup dan buka kembali untuk melihat versi terbaru.'); f.mengirim = false; rkTombolSimpan(); return; }
  var pt = pesanHasil(r).teks;
  if (r.kode_hasil === 'DITOLAK' && /sudah terplot/.test(pt)) { if (lh) { rkTerapkan(lh); khPesan('rkGalat', pt + ' Ketersediaan sudah diperbarui dari server (lihat batang merah). Ubah rentang atau lepaskan orangnya, lalu simpan lagi.'); } else { await rkSegarkanForm(pt); } f.mengirim = false; rkTombolSimpan(); return; }
  if (lh) { rkTerapkan(lh); }
  khPesan('rkGalat', pt); f.mengirim = false; rkTombolSimpan();
}
