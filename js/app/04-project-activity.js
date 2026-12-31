/* TEMPS-Web | js/app/04-project-activity.js | dipecah dari Index.html v860 (baris 3440-4775) | Web 861 | 7 Des 2026 */
/* ---------- T4.8b: Activity, Plan dan Actual mingguan, Timeline Project, Gantt, dan kelola kategori ---------- */
var PJ_STACT = {NOT_STARTED: ['Belum mulai', 'pn-k0'], ON_PROGRESS: ['Berjalan', 'pn-k1'], COMPLETED: ['Selesai', 'pn-k2'], CANCELLED: ['Dibatalkan', 'pn-k0']};
var PJ_AGR = {INCREMENTAL: 'Mingguan', CUMULATIVE: 'Kumulatif'};
function pjAng(n) { if (n === null || n === undefined) { return '–'; } try { return new Intl.NumberFormat(BAHASA === 'en' ? 'en-GB' : 'id-ID', {maximumFractionDigits: 2}).format(n); } catch (e) { return String(n); } }
function pjPct(p) { if (p === null || p === undefined) { return 'N/A'; } return pjAng(Math.round(p * 10) / 10) + '%'; }
function pjMs(iso) { return Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)); }
function pjIsoMs(ms) { var d = new Date(ms); return d.getUTCFullYear() + '-' + pad2(d.getUTCMonth() + 1) + '-' + pad2(d.getUTCDate()); }
function pjSenin(iso) { var ms = pjMs(iso), dow = new Date(ms).getUTCDay(); return pjIsoMs(ms - ((dow + 6) % 7) * 86400000); }
function pjTglK(iso) { var b = BAHASA === 'en' ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] : ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']; return +iso.slice(8, 10) + ' ' + b[+iso.slice(5, 7) - 1]; }
function pjChipAct(s) { var x = PJ_STACT[s] || [s, 'pn-k0']; return '<span class="pn-chip ' + x[1] + '">' + esc(tt(x[0])) + '</span>'; }
async function pjRenMuat() {
  var id = PJ.id, d0 = {project_id: id}, c = CA[caKunci('proyek_rencana', d0)];
  if (c && c.r && c.r.kode_hasil === 'OK' && !(PJ.ren && PJ.ren.project_id === id)) { PJ.ren = c.r.data; pjRenGambar(); }
  var r = await ambil('proyek_rencana', d0);
  if (PJ.id !== id || !el('pjWadah')) { return; }
  if (r.kode_hasil !== 'OK') { if (!(PJ.ren && PJ.ren.project_id === id) && el('pjRenW')) { el('pjRenW').innerHTML = '<div class="kartu"><p class="m">' + esc(pesanHasil(r).teks) + '</p></div>'; } return; }
  if (!(PJ.ren && PJ.ren.project_id === id) || JSON.stringify(r.data) !== JSON.stringify(PJ.ren)) { PJ.ren = r.data; pjRenGambar(); }
}
/* tinggi tabel Gantt dibatasi: header kartu (sticky) + tabel + legenda muat satu layar; isi Activity bergulir di dalam tabel */
function pjGwUkur() {
  var w = el('pjRenW'), gw = w && w.querySelector('.pj-gw'); if (!gw) { return; }
  var hd0 = document.querySelector('.pj-w > .pj-hd'); if (hd0) { stkPino(hd0.parentNode, hd0); }
  var th = gw.querySelector('thead'); if (th) { gw.style.setProperty('--thh', th.offsetHeight + 'px'); }
  var k = gw.parentNode, lk = k.querySelector(':scope > .lk1'), lg = k.querySelector(':scope > .pj-lg2'); if (!lk || !lg) { return; }
  var cs = function (e, p) { return parseFloat(getComputedStyle(e)[p]) || 0; }, ant = 0, e = gw.previousElementSibling;
  while (e && e !== lk) { ant += e.offsetHeight + cs(e, 'marginTop') + cs(e, 'marginBottom'); e = e.previousElementSibling; }
  var hp = window.innerWidth <= 700;   // di HP tabel dibuat lebih tinggi; legenda boleh di bawah layar (menu bawah ± 90 px)
  var mx = window.innerHeight - (cs(lk, 'top') || 70) - lk.offsetHeight - cs(lk, 'marginBottom') - ant - (hp ? 90 : lg.offsetHeight + cs(lg, 'marginTop') + 30);
  gw.style.maxHeight = Math.max(hp ? 320 : 220, Math.round(mx)) + 'px'; pjGwOv();
}
/* header tabel Gantt tetap terlihat di bawah judul kartu (yang menempel) walau halaman digulir lebih jauh: baris atas tabel yang tertutup judul diganti dengan pergeseran header (--ov) */
var PJ_OV_T = 0;
function pjGwOv() {
  PJ_OV_T = 0; var w = el('pjRenW'), gw = w && w.querySelector('.pj-gw'); if (!gw) { return; }
  var k = gw.parentNode, lk = k && k.querySelector(':scope > .lk1'), th = gw.querySelector('thead'); if (!lk || !th) { return; }
  var ov = Math.round(lk.getBoundingClientRect().bottom - gw.getBoundingClientRect().top);
  ov = Math.max(0, Math.min(ov, gw.clientHeight - th.offsetHeight - 24));
  if (gw._ov !== ov) { gw._ov = ov; gw.style.setProperty('--ov', ov + 'px'); }
}
window.addEventListener('scroll', function () { if (!PJ_OV_T) { PJ_OV_T = requestAnimationFrame(pjGwOv); } }, {passive: true});
window.addEventListener('resize', function () { pjGwUkur(); pjGwOv(); });
function pjRenGambar() {
  var w = el('pjRenW'); if (!w) { return; }
  pjMenuTutup(); var dariSk = !!w.querySelector('.sk'), gs = w.querySelector('.pj-gw'), sx = gs ? gs.scrollLeft : 0, sy = gs ? gs.scrollTop : 0, ada = !!gs;
  w.innerHTML = pjRenIsi(); pjBawahGambar(); var bw = el('pjBnW'); if (bw) { bw.innerHTML = typeof pjArsip === 'function' && pjArsip() ? '' : pjBanHtml(PJ.ren); }
  var g2 = w.querySelector('.pj-gw'); if (g2) { pjGwUkur(); if (ada) { g2.scrollLeft = sx; g2.scrollTop = sy; } else { var ini = g2.querySelector('th.mg.now'); if (ini) { g2.scrollLeft = Math.max(0, ini.offsetLeft - (window.innerWidth <= 700 ? 140 : 480)); } } }
  pjSorot();
  if (dariSk && w.animate && !pjKurang()) { Array.prototype.forEach.call(w.children, function (c, i) { c.animate([{opacity: 0, transform: 'translateY(12px)'}, {opacity: 1, transform: 'none'}], {duration: 420, delay: Math.min(i, 5) * 60, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards'}); }); }
}
/* Gantt: batang Timeline Project, Planned, Actual keseluruhan lalu per Activity; garis tegak = hari ini; Activity dibatalkan tercatat di bawah */
function pjRenRangka() {
  var b = function (w) { return skB(w, 16); }, baris = '';
  for (var i = 0; i < 6; i++) { baris += '<div class="sk-r" style="margin-top:10px">' + skB('22%', 18) + skB('8%', 18) + skB('10%', 18) + '<span class="sk-sp"></span>' + skB('46%', 18, ';border-radius:9px') + '</div>'; }
  return skKartu('<div class="sk-hd" style="margin-bottom:12px">' + skB('18%', 22) + '<span class="sk-sp"></span>' + skB('110px', 36, ';border-radius:18px') + skB('140px', 36, ';border-radius:18px') + '</div>' + skB('34%', 12) + baris);
}
function pjRenIsi() {
  var n = PJ.ren; if (!n || n.project_id !== PJ.id) { PJ.rw = ''; return pjRenRangka(); }
  if (typeof pjArsip === 'function' && pjArsip()) { n = arPjRencana(n); }   // CH-242
  return pjGanttHtml(n);
}
/* daftar minggu (Senin): dari minggu Timeline Project (atau data paling awal bila lebih awal) sampai akhir Timeline Project/data; tanggal sebelum itu tidak ditampilkan */
function pjMingguDaftar(n, ekstra) {
  var bl = n.baseline, mulai = bl ? pjSenin(bl.mulai) : '', akhir = bl ? pjSenin(bl.selesai) : '';
  (n.aktivitas || []).forEach(function (a) { if (a.status === 'CANCELLED') { return; } a.catatan.forEach(function (c) { if (!mulai || c.minggu < mulai) { mulai = c.minggu; } if (!akhir || c.minggu > akhir) { akhir = c.minggu; } }); });
  if (!mulai) { return []; }   // Timeline Project belum diatur dan belum ada data: belum ada timeline
  var out = [], t = pjMs(mulai), z = pjMs(akhir) + (ekstra || 0) * 7 * 86400000;
  while (t <= z && out.length < 400) { out.push(pjIsoMs(t)); t += 7 * 86400000; }
  while (out.length && out.length < 4) { out.push(pjIsoMs(pjMs(out[out.length - 1]) + 7 * 86400000)); }
  return out;
}
function pjBulanGrup(mg) {
  var B = BAHASA === 'en' ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] : ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'], g = [];
  mg.forEach(function (m) { var k = m.slice(0, 7); if (g.length && g[g.length - 1].k === k) { g[g.length - 1].n++; } else { g.push({k: k, n: 1, t: B[+m.slice(5, 7) - 1] + ' ' + m.slice(0, 4)}); } });
  return g;
}
function pjMgCls(mg) { return mg.map(function (m, i) { return (i === mg.length - 1 || mg[i + 1].slice(0, 7) !== m.slice(0, 7)) ? 'be' : 'we'; }); }
function pjMLabel(mg) { return mg.map(function (m) { return 'M' + (Math.floor((+m.slice(8, 10) - 1) / 7) + 1) + ' (' + (+m.slice(8, 10)) + '–' + (+pjIsoMs(pjMs(m) + 6 * 86400000).slice(8, 10)) + ')'; }); }
var PJ_CONTOH = [['Rancangan Percobaan', [['Penyusunan rancangan dan metode penelitian', '%'], ['Penentuan perlakuan dan kontrol', 'Perlakuan'], ['Penentuan parameter pengamatan', 'Parameter']]], ['Persiapan Bahan', [['Pengadaan bahan penelitian', 'Item'], ['Persiapan bahan perlakuan', 'Item'], ['Pemeriksaan kesiapan dan kualitas bahan', 'Item']]], ['Persiapan Lokasi', [['Penentuan lokasi dan unit percobaan', 'Lokasi'], ['Persiapan area penelitian', 'Unit'], ['Penandaan unit percobaan', 'Unit']]], ['Pelaksanaan', [['Pelaksanaan perlakuan', 'Aplikasi'], ['Pemeliharaan unit percobaan', 'Unit'], ['Monitoring pelaksanaan penelitian', 'Kegiatan'], ['Dokumentasi kegiatan', 'Kegiatan']]], ['Pengamatan', [['Pengamatan parameter penelitian', 'Parameter'], ['Pengambilan dan pengukuran sampel', 'Sampel'], ['Pencatatan data hasil pengamatan', 'Data'], ['Validasi data pengamatan', 'Data']]], ['Pengolahan Data', [['Input dan cleaning data', 'Data'], ['Tabulasi dan perhitungan data', 'Data'], ['Analisis statistik', 'Analisis'], ['Penyajian tabel dan grafik', 'Output']]], ['Evaluasi', [['Evaluasi progres penelitian mingguan', 'Evaluasi'], ['Evaluasi hasil sementara', 'Evaluasi'], ['Identifikasi kendala dan tindak lanjut', 'Item']]], ['Pelaporan', [['Penyusunan laporan penelitian mingguan', 'Dokumen'], ['Penyusunan laporan akhir penelitian', '%'], ['Review dan perbaikan laporan', '%'], ['Finalisasi dan penyampaian laporan', 'Dokumen']]]];
function pjContohBuka() {
  var no = 0, baris = PJ_CONTOH.map(function (k, ki) { return k[1].map(function (r, i) { no++; return '<tr style="--h:' + PJ_HUE[ki % PJ_HUE.length] + '">' + (i === 0 ? '<td class="k" rowspan="' + k[1].length + '">' + esc(k[0]) + '</td>' : '') + '<td class="n">' + no + '</td><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td></tr>'; }).join(''); }).join('');
  dlg('<h3>' + esc(tt('Contoh Gantt')) + '</h3><p class="m" style="margin:0 0 8px">' + esc(tt('Contoh susunan Activity untuk Project penelitian, sebagai acuan. Kelompokkan Activity per Kategori sesuai alur kerja, tulis Satuan yang jelas, lalu isi Target, Plan, dan Act. per minggu lewat Update Progress.')) + '</p>' +
    '<div class="pj-ctw"><table class="pj-ct"><thead><tr><th>' + esc(tt('Kategori')) + '</th><th>No</th><th>' + esc(tt('Detail kegiatan')) + '</th><th>' + esc(tt('Satuan')) + '</th></tr></thead><tbody>' + baris + '</tbody></table></div>' +
    '<p class="m" style="margin:10px 0 4px"><b>' + esc(tt('Cara membaca Gantt')) + '</b></p><p class="m" style="margin:0 0 12px">' + esc(tt('Timeline Project = rentang waktu rencana Project. Plan = target per minggu. Act. = capaian nyata per minggu. Progress = Act. ÷ Plan × 100.')) + '</p><p class="m" style="margin:0 0 12px">' + esc(tt('Baris Overall: Plan dan Act. per minggu berupa persen kumulatif seluruh Project, yaitu rata-rata progres semua Activity terhadap total Plan-nya (boleh lebih dari 100%). Bandingkan Plan dengan Act. untuk melihat sejak minggu ke berapa Project tertinggal.')) + '</p><p class="m" style="margin:0 0 12px">' + esc(tt('Sel mingguan Overall hanya menampilkan angka persen kumulatif tanpa warna. Dua sel gabungan Overall di sisi kanan berwarna menurut aturan persen Progress: merah 50% atau kurang, kuning di atas 50% sampai kurang dari 80%, hijau 80% sampai 100%, biru di atas 100%.')) + '</p><p class="m" style="margin:0 0 12px">' + esc(tt('Warna minggu pada tiap Activity: kuning = Rencana (minggu mendatang atau belum ada Actual). Merah = Dikerjakan, belum tercapai (Actual sudah diisi tetapi belum memenuhi Plan). Hijau = Tercapai (Actual kumulatif sudah memenuhi Plan kumulatif minggu itu, termasuk lewat pengejaran di minggu berikutnya).')) + '</p>' +
    ((PJ.ren && PJ.ren.bisa_impor) ? '<button onclick="pjContohPakai()">' + esc(tt('Gunakan contoh ini')) + '</button> ' : '') + '<button class="s" onclick="tutupDlg()">' + esc(tt('Tutup')) + '</button>'); pjGridLebar();
}
var PJ_HUE = [158, 212, 28, 276, 340, 48, 190, 100];
function pjAktifUrut(n) {
  return (n.aktivitas || []).filter(function (a) { return a.status !== 'CANCELLED'; });   // urutan dari server: per Category (kemunculan pertama), lalu urutan manual
}
function pjPetaHue(akt) { var u = [], h = {}; akt.forEach(function (a) { if (u.indexOf(a.category_id) < 0) { u.push(a.category_id); } }); u.sort(function (a, b) { var na = '', nb = ''; akt.forEach(function (x) { if (x.category_id === a) { na = x.category || ''; } if (x.category_id === b) { nb = x.category || ''; } }); return na.toLowerCase() < nb.toLowerCase() ? -1 : 1; }); u.forEach(function (id, i) { h[id] = PJ_HUE[i % PJ_HUE.length]; }); return h; }
function pjPetaCatatan(a) { var p = {}; a.catatan.forEach(function (c) { p[c.minggu] = c; }); return p; }
/* kurva Overall: persen kumulatif seluruh Project per minggu (rata-rata progres Activity terhadap total Plan, tiap Activity maks. 100%) */
/* warna Progress per Activity: <=50 merah, >50 s.d. <80 kuning, 80 s.d. 100 hijau, >100 biru; N/A tanpa warna */
function pjWarnaPr(x) { if (x === null || x === undefined || isNaN(x)) { return ''; } return x <= 50 ? ' pm' : x < 80 ? ' pk' : x <= 100 ? ' ph' : ' pb'; }
/* status warna sel mingguan per Activity (disetujui pemilik 16 Nov): tiga keadaan, dari minggu pertama sampai minggu terakhir yang terisi.
   sg hijau = Tercapai: Actual kumulatif s.d. minggu ini >= Plan kumulatif minggu itu (termasuk lewat pengejaran minggu berikutnya).
   sm merah = Dikerjakan, belum tercapai: minggu (<= minggu ini) yang Actual-nya sudah diisi tetapi belum memenuhi.
   sy kuning = Rencana: minggu mendatang, serta minggu yang belum ada Actual-nya dan belum tertutup. Minggu kosong sebelum data pertama tidak diwarnai. */
function pjStatusMinggu(a, mg, now) {
  var p = pjPetaCatatan(a), n = mg.length, isi = function (v) { return v !== null && v !== undefined && v !== ''; }, aF = [], awal = -1, akhir = -1, i, out = [], E = 1e-9;
  for (i = 0; i < n; i++) { var c = p[mg[i]] || {}, af = isi(c.actual); aF.push(af); if (af || isi(c.plan)) { if (awal < 0) { awal = i; } akhir = i; } }
  var Ater = now ? pjKumAgr(a, 'actual', now) : 0;
  for (i = 0; i < n; i++) {
    if (awal < 0 || i < awal || i > akhir) { out.push(''); continue; }
    if (now && mg[i] > now) { out.push('sy'); continue; }
    var P = pjKumAgr(a, 'plan', mg[i]);
    if (Ater >= P - E && (P > 0 || aF[i])) { out.push('sg'); continue; }
    out.push(aF[i] ? 'sm' : 'sy');
  }
  return out;
}
function pjKumAgr(a, kol, m) {
  var u = (a.catatan || []).filter(function (c) { return c.minggu <= m && c[kol] !== null && c[kol] !== undefined && c[kol] !== ''; }).sort(function (x, y) { return x.minggu < y.minggu ? -1 : x.minggu > y.minggu ? 1 : 0; });
  if (!u.length) { return 0; }
  if (a.agregasi === 'CUMULATIVE') { return +u[u.length - 1][kol] || 0; }
  return u.reduce(function (t, c) { return t + (+c[kol] || 0); }, 0);
}
function pjKurva(akt, mg, now) {
  var A = akt.filter(function (a) { return a.plan > 0; }), pl = [], ac = [], adaAct = akt.some(function (a) { return (a.catatan || []).some(function (c) { return c.actual !== null && c.actual !== undefined; }); });
  mg.forEach(function (m) {
    if (!A.length) { pl.push(null); ac.push(null); return; }
    var sp = 0, sa = 0;
    A.forEach(function (a) { sp += pjKumAgr(a, 'plan', m) / a.plan * 100; sa += pjKumAgr(a, 'actual', m) / a.plan * 100; });
    pl.push(sp / A.length); ac.push(adaAct && (!now || m <= now) ? sa / A.length : null);
  });
  /* Overall hanya terisi sampai minggu terakhir yang Plan-nya terisi (bukan sampai akhir Timeline) */
  var lp = -1; akt.forEach(function (a) { var pm = pjPetaCatatan(a); mg.forEach(function (m, i) { if (pm[m] && pm[m].plan !== null && pm[m].plan !== undefined && i > lp) { lp = i; } }); });
  mg.forEach(function (m, i) { if (i > lp) { pl[i] = null; ac[i] = null; } });
  return {pl: pl, ac: ac};
}
/* grup bulan (T4.10): tanda +/- per bulan; awal: bulan berjalan terbuka, bulan lain tertutup; keadaan diingat per Project selama sesi (tahan Sync) */
function pjBlnGrup(n, mg) {
  var bulan = pjBulanGrup(mg), now = n.minggu_ini, st = PJ.bln && PJ.bln[PJ.id], ak = now ? now.slice(0, 7) : '', i0 = 0, out = [], buka = '', ada = false;
  bulan.forEach(function (b) { if (b.k === ak) { ada = true; } });
  if (ada) { buka = ak; } else if (bulan.length) { buka = ak > bulan[bulan.length - 1].k ? bulan[bulan.length - 1].k : bulan[0].k; }
  bulan.forEach(function (b) { out.push({k: b.k, t: b.t, n: b.n, i0: i0, buka: (!st || st.auto) ? b.k === buka : !!st.buka[b.k]}); i0 += b.n; });
  return out;
}
function pjBlnSimpan(fn) {
  var n = PJ.ren; if (!n) { return; }
  var g = pjBlnGrup(n, pjMingguDaftar(n)), s = {auto: false, buka: {}}; g.forEach(function (x) { s.buka[x.k] = fn(x, g); });
  PJ.bln = PJ.bln || {}; PJ.bln[PJ.id] = s; pjRenGambar();
}
function pjBlnTog(k) { pjBlnSimpan(function (x) { return x.k === k ? !x.buka : x.buka; }); }
function pjBlnSemua() { pjBlnSimpan(function (x, g) { return !g.every(function (y) { return y.buka; }); }); }
/* hitungan kolom Capaian bulan: dipakai tampilan, PNG, PDF, dan Excel agar angkanya sama */
function pjCapAct(a, st, g, mg, now) {
  var la = g.i0 + g.n - 1, s = '', q; for (q = g.i0; q <= la; q++) { if (st[q] === 'sm') { s = 'sm'; break; } if (st[q] === 'sy') { s = 'sy'; } else if (st[q] === 'sg' && !s) { s = 'sg'; } }
  var mulai = !!now && mg[g.i0] <= now, P = pjKumAgr(a, 'plan', mg[la]), lewat = !!now && mg[la] < now, A = now ? pjKumAgr(a, 'actual', lewat ? mg[la] : now) : 0;   // bulan lalu: Act. s.d. akhir bulan itu; bulan berjalan: s.d. minggu ini
  return {s: s, mulai: mulai, P: P, A: A, lewat: lewat, pct: (s && mulai && P > 0) ? A / P * 100 : null};
}
function pjCapOv(kv, g) {
  var la = g.i0 + g.n - 1, j = -1, jp = -1, q; for (q = g.i0; q <= la; q++) { if (kv.ac[q] !== null) { j = q; } if (kv.pl[q] !== null) { jp = q; } }
  var pl = jp >= 0 ? kv.pl[jp] : null, ac = j >= 0 ? kv.ac[j] : null;
  return {pl: pl, ac: ac, r: (ac !== null && pl !== null && pl > 0) ? ac / pl * 100 : null};
}
var PJ_CV = null;
function pjLebarAct(akt) {   // lebar kolom Activity mengikuti nama terpanjang (atau "Overall"), dibatasi lebar awal; lebih panjang dari itu: nama diwrap
  var cap = window.innerWidth <= 700 ? 150 : 210, mn = 110, mx = 0;
  try {
    if (!PJ_CV) { PJ_CV = document.createElement('canvas').getContext('2d'); }
    PJ_CV.font = "600 12px 'DM Sans', system-ui, sans-serif";
    akt.forEach(function (a) { mx = Math.max(mx, PJ_CV.measureText(String(a.nama || '')).width); });
    PJ_CV.font = "700 12px 'DM Sans', system-ui, sans-serif";
    mx = Math.max(mx, PJ_CV.measureText('Overall').width, PJ_CV.measureText('Activity').width);
  } catch (e) { return cap; }
  return Math.max(mn, Math.min(cap, Math.ceil(mx) + 16 + 5 + 8));   // padding kiri-kanan 16, garis warna 5, cadangan 8
}
function pjBanHtml(n) {
  if (!n || n.project_id !== PJ.id) { return ''; }
  var bi = n.baseline_info || {}, pem = bi.peran === 'PEMILIK';
  var ban = '';
  if (bi.menunggu) { var mm = bi.menunggu; ban = '<div class="pj-bn"><b>' + esc(tt('Pengajuan revisi Timeline Project menunggu Staff')) + '</b><br>' + esc(pjBlFmt(mm.mulai + '|' + mm.selesai)) + ' · ' + esc(mm.oleh_nama || '') + '<br><span class="m">' + esc(tt('Alasan')) + ': ' + esc(mm.alasan) + '</span>' +
    (pem ? '<div class="pj-a"><button type="button" onclick="pjRevSetujuBuka()">' + esc(tt('Setujui')) + '</button><button type="button" class="s" onclick="pjRevTolakBuka()">' + esc(tt('Tolak')) + '</button></div>' : (mm.milik_saya ? '<div class="pj-a"><button type="button" class="s" onclick="pjRevTarikBuka()">' + esc(tt('Tarik pengajuan')) + '</button></div>' : '')) + '</div>'; }
  return ban;
}
function pjGanttHtml(n) {
  var bu = n.bisa_ubah, pr = n.progress || {}, bl = n.baseline, g = n.gantt || {}, akt = pjAktifUrut(n), hue = pjPetaHue(akt), mg = pjMingguDaftar(n), grp = pjBlnGrup(n, mg), now = n.minggu_ini, MC = mg.map(function () { return 'we'; }), ML = pjMLabel(mg), semuaBuka = grp.every(function (g) { return g.buka; }), nk = grp.reduce(function (t, g) { return t + (g.buka ? g.n * 2 : 0) + 1; }, 0);
  var bz = function (g) { return g === grp[grp.length - 1] ? ' bz' : ''; };
  var bi = n.baseline_info || {}, pem = bi.peran === 'PEMILIK';
  var tombol = (n.bisa_ubah_baseline ? pjIb('kalender', bl ? 'Ubah Timeline Project' : 'Atur Timeline Project', 'pjBlBuka()') : '') + (bi.bisa_revisi && (pem || !bi.menunggu) ? pjIb('kalenderPena', pem ? 'Revisi Timeline Project' : 'Ajukan revisi Timeline Project', 'pjRevBuka()') : '') +
    (bu && n.bisa_impor ? pjIb('impor', 'Impor CSV', 'pjImBuka()') : '') +
    (mg.length ? pjIb(semuaBuka ? 'tutupSemua' : 'bukaSemua', semuaBuka ? 'Tutup semua bulan' : 'Buka semua bulan', 'pjBlnSemua()') : '') + (mg.length && akt.length && n.hak !== 'REPO' ? pjIb('simpan', 'Simpan Gantt', 'pjSimpanMenu(event)') : '') +
    (bu && !n.terbatas ? pjIb('daftar', 'Kelola Activity', 'pjKlBuka()', true) : '') + (bu && akt.length && mg.length ? pjIb('progres', 'Update Progress', 'pjGridBuka()', true) : '');   // aksi utama (hijau) di ujung kanan
  var judul = '<div class="pn-st lk1"><h2>Gantt</h2><button type="button" class="pj-i" aria-label="' + esc(tt('Contoh Gantt')) + '" title="' + esc(tt('Contoh Gantt')) + '" onclick="pjContohBuka()">i</button><span class="grow"></span><span class="pj-a">' + tombol + '</span></div>';
  var blTeks = '<p class="m" style="margin:6px 0 10px">' + esc(tt('Timeline Project')) + ': ' + (bl ? esc(pjTglK(bl.mulai) + ' ' + bl.mulai.slice(0, 4) + ' → ' + pjTglK(bl.selesai) + ' ' + bl.selesai.slice(0, 4)) : esc(tt('belum diatur')) + (bu ? ' · ' + esc(tt('atur Timeline Project untuk menampilkan timeline mingguan')) : '')) + (bu && !n.bisa_ubah_baseline ? ' · ' + esc(tt('terkunci karena Project sudah berjalan')) : '') + '</p>';
  var kol = '<colgroup><col class="cn"><col class="c1"><col class="c2"><col class="c3">' + grp.map(function (g) { var c = ''; if (g.buka) { for (var q = 0; q < g.n; q++) { c += '<col class="cp"><col class="cp">'; } } return c + '<col class="cs">'; }).join('') + '<col class="cg"><col class="cg"><col class="cg"><col class="cg"><col class="cg"><col class="cg">' + '</colgroup>';
  var th = function (kls, t, rs) { return '<th class="' + kls + '" rowspan="' + (rs || 3) + '">' + esc(t) + '</th>'; };
  var h1 = '<tr>' + th('s0', 'No') + th('s1', tt('Activity')) + th('s2', 'Target') + th('s3', tt('Satuan')) + grp.map(function (g) { var tg = tt(g.buka ? 'Tutup bulan' : 'Buka bulan') + ' ' + g.t; return '<th colspan="' + ((g.buka ? g.n * 2 : 0) + 1) + '" class="bln be' + bz(g) + '"><span class="bt"><button type="button" class="pj-tg" aria-expanded="' + (g.buka ? 'true' : 'false') + '" title="' + esc(tg) + '" aria-label="' + esc(tg) + '" onclick="pjBlnTog(\'' + g.k + '\')">' + (g.buka ? '\u2212' : '+') + '</button>' + esc(g.buka ? g.t : g.t.split(' ')[0]) + '</span></th>'; }).join('') + '<th colspan="6" class="pg sr rg0">Progress</th></tr>';
  var blIn = bl ? [pjSenin(bl.mulai), pjSenin(bl.selesai)] : null;
  var wkTh = function (i) {
    var m = mg[i], dlm = blIn && m >= blIn[0] && m <= blIn[1], aw = dlm && m === blIn[0], ak = dlm && m === blIn[1], tip = pjTglK(m) + ' – ' + pjTglK(pjIsoMs(pjMs(m) + 6 * 86400000));
    if (aw) { tip += '\n' + tt('Timeline Project mulai') + ' ' + pjTglK(bl.mulai) + ' ' + bl.mulai.slice(0, 4); }
    if (ak) { tip += '\n' + tt('Timeline Project selesai') + ' ' + pjTglK(bl.selesai) + ' ' + bl.selesai.slice(0, 4); }
    return '<th colspan="2" class="mg ' + MC[i] + (m === now ? ' now' : '') + (dlm ? ' blw' : '') + '" title="' + esc(tip) + '">' + (aw ? '<span class="bf" aria-hidden="true">⚑</span>' : '') + (ak && !aw ? '<span class="bf e" aria-hidden="true">⚑</span>' : '') + esc(ML[i]) + '</th>';
  };
  var h2 = '<tr>' + grp.map(function (g) {
    var c = ''; if (g.buka) { for (var i = g.i0; i < g.i0 + g.n; i++) { c += wkTh(i); } }
    return c + '<th rowspan="2" class="mg ms be' + bz(g) + (now && now.slice(0, 7) === g.k ? ' now' : '') + '" title="' + esc(tt('Act. kumulatif dibanding Plan kumulatif akhir bulan (bulan berjalan: s.d. minggu ini)')) + '">' + esc(tt('Capaian')) + '</th>';
  }).join('') + '<th colspan="3" class="pg sr rg1">' + esc(tt('s.d. Minggu Ini')) + '</th><th colspan="3" class="pg sr rg0">Overall</th></tr>';
  var h3 = '<tr>' + grp.map(function (g) {
    var c = ''; if (g.buka) { for (var i = g.i0; i < g.i0 + g.n; i++) { c += '<th class="pa' + (mg[i] === now ? ' now' : '') + '">Plan</th><th class="pa ' + MC[i] + '">Act.</th>'; } }
    return c;
  }).join('') + ['Plan', 'Act.', '%', 'Plan', 'Act.', '%'].map(function (x, i) { return '<th class="pa pg sr rk' + i + '">' + x + '</th>'; }).join('') + '</tr>';
  var sel = function (kls, isi) { return '<td class="' + kls + '">' + isi + '</td>'; }, kos = '';
  var kv = pjKurva(akt, mg, now), kt = function (x) { return x === null ? '' : ' title="' + esc(pjPct(Math.round(x * 10) / 10)) + '"'; }, kn = function (x) { return x === null ? '' : Math.round(x) + '%'; };
  var ovS = function (g) {
    var o = pjCapOv(kv, g), r = o.r, pl = o.pl, ac = o.ac;
    return '<td class="ms be' + bz(g) + (r !== null ? ' ow oa' + pjWarnaPr(r) : '') + '"' + (pl === null ? '' : ' title="' + esc('Plan ' + Math.round(pl) + '% · Act. ' + (ac === null ? '–' : Math.round(ac) + '%')) + '"') + '>' + (r === null ? '' : Math.round(r) + '%') + '</td>';
  };
  var rOv = '<tr class="ov">' + sel('s0', '') + sel('s1', '<b>Overall</b>') + sel('s2', '100').replace('class="s2"', 'class="s2" data-u="%"') + sel('s3', '%') +
    grp.map(function (g) {
      var c = ''; if (g.buka) { for (var i = g.i0; i < g.i0 + g.n; i++) { var m = mg[i]; c += '<td class="' + (kv.pl[i] !== null ? 'ow' : '') + (m === now ? ' now' : '') + '"' + kt(kv.pl[i]) + '>' + kn(kv.pl[i]) + '</td><td class="' + (kv.ac[i] !== null ? 'ow oa ' : '') + MC[i] + '"' + kt(kv.ac[i]) + '>' + kn(kv.ac[i]) + '</td>'; } }
      return c + ovS(g);
    }).join('') + '<td colspan="3" class="pgv sr rg1' + pjWarnaPr(pr.sampai_minggu_ini) + '"><b>' + esc(pjPct(pr.sampai_minggu_ini)) + '</b></td><td colspan="3" class="pgv sr rg0' + pjWarnaPr(pr.overall) + '"><b>' + esc(pjPct(pr.overall)) + '</b></td>' + kos + '</tr>';
  var isi = akt.map(function (a, i) {
    var p = pjPetaCatatan(a), u = a.satuan ? esc(a.satuan) : '–', h = hue[a.category_id], st = pjStatusMinggu(a, mg, now), pc = a.satuan === '%' ? '%' : '', sf = function (x) { return x !== null && x !== undefined ? pc : ''; };
    var Ater = now ? pjKumAgr(a, 'actual', now) : 0;
    var sumA = function (g) {
      var c = pjCapAct(a, st, g, mg, now), tip = c.s && c.mulai ? tt('Plan s.d. akhir bulan') + ': ' + pjAng(c.P) + pc + ' · ' + tt(c.lewat ? 'Act. s.d. akhir bulan' : 'Act. s.d. minggu ini') + ': ' + pjAng(c.A) + pc : '';
      return '<td class="gc ms be' + bz(g) + (c.s ? ' ' + c.s : '') + '"' + (tip ? ' title="' + esc(tip) + '"' : '') + '>' + (c.pct === null ? '' : Math.round(c.pct) + '%') + '</td>';
    };
    return '<tr style="--h:' + h + '" data-akt="' + esc(a.id) + '"><td class="s0 ak an">' + (i + 1) + '</td><td class="s1 ak1" title="' + esc(a.nama + ' · ' + (a.category || '') + ' · ' + tt(PJ_AGR[a.agregasi] || a.agregasi) + '\n' + pjJenisTip(a.agregasi)) + '"><span>' + esc(a.nama) + '</span></td><td class="s2 an"' + (a.satuan ? ' data-u="' + esc(a.satuan) + '"' : '') + '>' + esc(pjAng(a.plan)) + '</td><td class="s3">' + u + '</td>' +
      grp.map(function (g) {
        var c = ''; if (g.buka) { for (var ci = g.i0; ci < g.i0 + g.n; ci++) { var m = mg[ci], cc = p[m] || {}, vp = cc.plan !== null && cc.plan !== undefined, va = cc.actual !== null && cc.actual !== undefined, sc = st[ci] ? ' ' + st[ci] : ''; c += '<td class="gc pp' + (vp ? ' v' : '') + sc + (m === now ? ' now' : '') + '">' + (vp ? esc(pjAng(cc.plan)) + pc : '') + '</td><td class="gc aa ' + MC[ci] + (va ? ' v' : '') + sc + '">' + (va ? esc(pjAng(cc.actual)) + pc : '') + '</td>'; } }
        return c + sumA(g);
      }).join('') + [a.plan_sampai, a.actual_sampai, null, a.plan, a.actual, null].map(function (x, k) { var v = k === 2 ? '<b>' + esc(pjPct(a.progress_sampai)) + '</b>' : k === 5 ? '<b>' + esc(pjPct(a.progress)) + '</b>' : esc(pjAng(x)) + sf(x); return '<td class="pgv sr rk' + k + pjWarnaPr(k < 3 ? a.progress_sampai : a.progress) + '">' + v + '</td>'; }).join('') + '</tr>';
  }).join('') || '<tr><td class="kosong" colspan="' + (10 + nk) + '">' + esc(tt('Belum ada Activity.')) + (bu ? ' ' + esc(tt(n.bisa_impor ? 'Klik Kelola Activity atau Impor CSV untuk menambah.' : 'Klik Kelola Activity untuk menambah.')) : '') + '</td></tr>';
  var lg = [], sudah = {}; akt.forEach(function (a) { if (!sudah[a.category_id]) { sudah[a.category_id] = 1; lg.push('<span><i class="pj-sw" style="--h:' + hue[a.category_id] + '"></i> ' + esc(a.category || '–') + '</span>'); } });
  var legenda = '<div class="pj-lg2"><div class="pj-lgk">' + lg.join('') + '</div><div class="pj-lgr"><span><i class="pj-sw bl pj-swf"><b aria-hidden="true">⚑</b></i> ' + esc(tt('Timeline Project')) + '</span><span><i class="pj-sw hr"></i> ' + esc(tt('Minggu ini')) + '</span><span><i class="pj-sw sy"></i> ' + esc(tt('Rencana')) + '</span><span><i class="pj-sw sm"></i> ' + esc(tt('Dikerjakan, belum tercapai')) + '</span><span><i class="pj-sw sg"></i> ' + esc(tt('Tercapai')) + '</span></div></div>';
  var ev = [];   // riwayat Project (kartu terpisah, garis waktu): revisi Timeline dan Activity dibatalkan
  (bi.riwayat || []).forEach(function (x) {
    var tolak = x.via !== 'LANGSUNG' && x.via !== 'DISETUJUI', st = x.via === 'LANGSUNG' ? tt('Direvisi oleh') + ' ' + (x.oleh_nama || '–') + ' (Staff)' : tt('Diajukan oleh') + ' ' + (x.oleh_nama || '–') + ' (Leader) · ' + tt(x.via === 'DISETUJUI' ? 'Disetujui oleh' : 'Ditolak oleh') + ' ' + (x.pemutus_nama || '–') + ' (Staff)';
    ev.push({t: String(x.waktu || '').slice(0, 10), w: String(x.waktu || ''), k: tolak ? 'tolak' : 'tl', judul: tt(x.via === 'LANGSUNG' ? 'Timeline Project direvisi' : tolak ? 'Usulan revisi Timeline ditolak' : 'Revisi Timeline disetujui'),
      isi: pjBlFmt(x.lama) + (tolak ? ', ' + tt('usulan menjadi') : ' ' + tt('diubah menjadi')) + ' ' + pjBlFmt(x.baru), oleh: st, alasan: (x.alasan || '') + (x.catatan ? ' (' + x.catatan + ')' : '')});
  });
  (g.riwayat_batal || []).forEach(function (x) { ev.push({t: x.tanggal || '', w: x.waktu || '', k: 'act', judul: tt('Activity dihapus'), isi: x.nama, oleh: x.oleh_nama ? tt('Dihapus oleh') + ' ' + x.oleh_nama + pjPeranTeks(x.oleh) : '', alasan: x.alasan || ''}); });
  ((n && n.riwayat_progress && n.riwayat_progress.daftar) || []).forEach(function (x) {
    if (x.jenis === 'STAFF') {   // CH-238: perubahan rencana oleh Staff pemilik
      ev.push({t: x.tanggal || '', w: x.waktu || '', k: 'tl', judul: tt('Perubahan oleh Staff'), isi: x.teks || '', oleh: tt('Diubah oleh') + ' ' + (x.oleh_nama || '–') + ' (Staff)', alasan: ''});
      return;
    }
    var ak = x.jenis === 'ACTUAL';
    ev.push({t: x.tanggal || '', w: x.waktu || '', k: 'prog', judul: tt('Update Progress') + ' (' + (ak ? 'Actual' : 'Plan') + ')', isi: x.jumlah + ' ' + tt('sel diubah oleh') + ' ' + (x.oleh_nama || '–') + (pjPeranTeks(x.oleh) || (PJ.det && PJ.det.pemilik && PJ.det.pemilik.id === x.oleh ? ' (Staff)' : '')) + (x.cara === 'BANYAK' ? ' · ' + tt('banyak Activity') : ''), oleh: '', alasan: '', rinci: x.rinci || [], lebih: Math.max(0, (x.jumlah || 0) - (x.rinci || []).length)});
  });
  PJ.rw = ev;   // riwayat dipindah ke kartu terpisah di bagian bawah halaman (pjBawahGambar)
  return '<div class="kartu">' + judul + blTeks + '<div class="pj-gw"><table class="pj-gx" aria-label="Gantt" style="--wn:34px;--rk:0px;--w1:' + pjLebarAct(akt) + 'px;width:calc(var(--wn) + var(--w1) + var(--w2) + var(--w3) + ' + (grp.reduce(function (t, g) { return t + (g.buka ? g.n * 80 : 0) + 64; }, 0) + 300) + 'px)">' + kol + '<thead>' + h1 + h2 + h3 + '</thead><tbody>' + rOv + isi + '</tbody></table></div>' + legenda + '</div>';
}
/* ===== Simpan Gantt (T4.10b): PNG dan PDF digambar dari data tabel (bukan tangkapan layar); mengikuti keadaan tabel (bulan terbuka/tertutup) ===== */
var PJ_EK_KHAS = {8364: 128, 8218: 130, 402: 131, 8222: 132, 8230: 133, 8224: 134, 8225: 135, 710: 136, 8240: 137, 352: 138, 8249: 139, 338: 140, 381: 142, 8216: 145, 8217: 146, 8220: 147, 8221: 148, 8226: 149, 8211: 150, 8212: 151, 732: 152, 8482: 153, 353: 154, 8250: 155, 339: 156, 382: 158, 376: 159};
var PJ_EK_C = {BG: '#FFFFFF', HDR: '#D8EAEA', PHDR: '#C5E0DF', OV: '#ECF5F4', OVS: '#E9F4F3', PGV: '#F3F9F9', PGVO: '#D8EAEA', OW: '#EEF0F0', BLW: '#BDC5C4', BLWB: '#596F6C', LINE: '#E3EFED', WK: '#BCC7C5', MO: '#728985', T: '#12312D', M: '#4F6B67', NOW: '#6D5BD0',
  ST: {sg: ['#D9F2E6', '#2E8062'], sy: ['#FFF1CC', '#9A7421'], sm: ['#FBE1E1', '#B5535A'], sb: ['#DCE8FA', '#4A74B5']}};
function pjEkByte(ch) { var k = ch.charCodeAt(0); if ((k >= 32 && k <= 126) || (k >= 160 && k <= 255)) { return k; } return PJ_EK_KHAS[k] || 0; }
function pjEkBersih(s) {
  s = String(s === null || s === undefined ? '' : s).replace(/→/g, '-').replace(/−/g, '-').replace(/[\r\n\t]+/g, ' ');
  var o = '', i; for (i = 0; i < s.length; i++) { o += pjEkByte(s.charAt(i)) ? s.charAt(i) : '?'; } return o;
}
function pjEkW(s, b, sz) { var T = b ? PJ_EK_HB : PJ_EK_HW, w = 0, i; for (i = 0; i < s.length; i++) { w += T[pjEkByte(s.charAt(i)) - 32] || 0; } return w * sz / 1000; }
function pjEkFit(s, b, sz, mx) { if (pjEkW(s, b, sz) <= mx) { return s; } while (s.length > 1 && pjEkW(s + '…', b, sz) > mx) { s = s.slice(0, -1); } return s + '…'; }
function pjEkHsl(h, s, l, a) {
  s /= 100; l /= 100; var k = function (n) { return (n + h / 30) % 12; }, q = s * Math.min(l, 1 - l), f = function (n) { return l - q * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); };
  return '#' + [f(0), f(8), f(4)].map(function (v) { v = a === undefined ? v : v * a + (1 - a); v = Math.round(v * 255); return (v < 16 ? '0' : '') + v.toString(16); }).join('');
}
function pjEkPr(x) { if (x === null || x === undefined || isNaN(x)) { return ''; } return x <= 50 ? 'sm' : x < 80 ? 'sy' : x <= 100 ? 'sg' : 'sb'; }
/* susun tata letak: daftar bentuk (kotak, teks, pil, segitiga) yang dipakai PNG dan PDF sehingga hasilnya sama */
function pjEkTim(d) {   // PIC dan daftar Member untuk judul unduhan (PNG, PDF, Excel)
  var tim = (d.tim || []).filter(function (r) { return !r.berlaku_sampai && r.status !== 'MENUNGGU' && r.status !== 'DITOLAK'; });
  var mem = tim.filter(function (r) { return r.peran !== 'LEADER' && r.nama; }).map(function (r) { return r.nama; });
  return {pic: d.leader && d.leader.nama ? d.leader.nama : '–', member: mem.length > 1 ? mem.slice(0, -1).join(', ') + ' & ' + mem[mem.length - 1] : (mem[0] || '')};
}
function pjEkKepala(d, bl, TW) {   // Web 1168: susunan tulisan di atas tabel; nama member yang panjang dilanjutkan ke baris berikutnya
  var tim = (d.tim || []).filter(function (r) { return !r.berlaku_sampai && r.status !== 'MENUNGGU' && r.status !== 'DITOLAK'; });
  var pic = d.leader && d.leader.nama ? d.leader.nama : '–';
  var mem = tim.filter(function (r) { return r.peran !== 'LEADER' && r.nama; }).map(function (r) { return r.nama; });
  var lb = ['Project Title', 'Project Member', 'Project Timeline'], sz = [15, 12, 12], bb = [true, false, false];
  var xt = Math.max(pjEkW(lb[0], true, 15), pjEkW(lb[1], false, 12), pjEkW(lb[2], false, 12)) + 8, xi = xt + 12, lebar = Math.max(200, TW - xi);
  var baris = [], y = 22;
  var bungkus = function (teksnya, b, s, awal) {   // pecah per kata; awal = lebar yang sudah terpakai di baris pertama
    var out = [], cur = '', sisa = lebar - awal;
    pjEkBersih(teksnya).split(' ').forEach(function (k) {
      var c = cur ? cur + ' ' + k : k;
      if (cur && pjEkW(c, b, s) > sisa) { out.push(cur); cur = k; sisa = lebar; } else { cur = c; }
    });
    out.push(cur); return out;
  };
  var tambah = function (label, i, isi) { y += i === 0 ? 30 : (label ? 22 : 17); baris.push({label: label, isi: isi, y: y, sz: sz[i], b: bb[i]}); };
  bungkus(d.nama || '–', true, 15, 0).forEach(function (t, k) { tambah(k ? '' : lb[0], 0, [t]); });
  var depan = ['PIC ', null, pjEkBersih(' ' + pic) + (mem.length ? '  |  Member ' : '')]; if (mem.length) { depan.push(null); }   // Web 1170: panah juga setelah Member
  if (!mem.length) { tambah(lb[1], 1, depan); }
  else {
    var nm = mem.length > 1 ? mem.slice(0, -1).join(', ') + ' & ' + mem[mem.length - 1] : mem[0];
    var lw = pjEkW(depan[0], false, 12) + 16 + pjEkW(depan[2], false, 12) + 16 + pjEkW(' ', false, 12);
    bungkus(nm, false, 12, lw).forEach(function (t, k) { tambah(k ? '' : lb[1], 1, k ? [t] : depan.concat([' ' + t])); });
  }
  var tg = bl ? pjTglK(bl.mulai) + ' ' + bl.mulai.slice(0, 4) + ' s.d. ' + pjTglK(bl.selesai) + ' ' + bl.selesai.slice(0, 4) : tt('belum diatur');
  tambah(lb[2], 2, [pjEkBersih(tg)]);
  return {t: y + 20, xt: xt, xi: xi, baris: baris};
}
function pjEkLayout() {
  var n = PJ.ren; if (!n) { return null; }
  var C = PJ_EK_C, d = PJ.det || {}, akt = pjAktifUrut(n), hue = pjPetaHue(akt), mg = pjMingguDaftar(n), grp = pjBlnGrup(n, mg), now = n.minggu_ini, ML = pjMLabel(mg), bl = n.baseline, pr = n.progress || {}, P = [];
  var blIn = bl ? [pjSenin(bl.mulai), pjSenin(bl.selesai)] : null, kv = pjKurva(akt, mg, now), kn = function (x) { return x === null ? '' : Math.round(x) + '%'; };
  var wAct = 210; akt.forEach(function (a) { wAct = Math.max(wAct, Math.ceil(pjEkW(pjEkBersih(a.nama), true, 12)) + 26); }); wAct = Math.min(wAct, 380);
  var cw = [34, wAct, 70, 84], gc = [], q, q6;
  grp.forEach(function (g) { var c = cw.length; if (g.buka) { for (q = 0; q < g.n * 2; q++) { cw.push(40); } } cw.push(64); gc.push({c: c, cap: cw.length - 1}); });
  var rc = cw.length; for (q6 = 0; q6 < 6; q6++) { cw.push(44); }
  var rh = [26, 26, 26, 32]; akt.forEach(function () { rh.push(32); }); if (!akt.length) { rh.push(60); }
  var cx = [0], ry = [0]; cw.forEach(function (w) { cx.push(cx[cx.length - 1] + w); }); rh.forEach(function (h) { ry.push(ry[ry.length - 1] + h); });
  var TW = cx[cx.length - 1], TH = ry[ry.length - 1], PAD = 24, X0 = PAD, W = TW + PAD * 2;
  var KP = pjEkKepala(d, bl, TW), Y0 = PAD + KP.t;
  var teks = function (t, x, base, sz, b, c) { P.push({k: 't', s: t, x: x, y: base, sz: sz, b: !!b, c: c}); };
  var cell = function (r, c, rs, cs, t, o) {
    o = o || {}; var x = X0 + cx[c], y = Y0 + ry[r], w = cx[c + cs] - cx[c], h = ry[r + rs] - ry[r], br = o.br || [C.LINE, 1], ik = o.stripe ? 5 : 0;
    P.push({k: 'r', x: x, y: y, w: w, h: h, f: o.f || C.BG});
    if (o.bar) { P.push({k: 'r', x: x, y: y + h - 4, w: w, h: 4, f: o.bar}); }
    if (o.stripe) { P.push({k: 'r', x: x, y: y, w: 5, h: h, f: o.stripe}); }
    if (o.now) { P.push({k: 'r', x: x, y: y, w: 2, h: h, f: C.NOW}); }
    if (o.flag === 'a') { P.push({k: 'f', f: '#B45309', pts: [[x + 3, y + 3], [x + 10, y + 6.5], [x + 3, y + 10]]}); }
    if (o.flag === 'e') { P.push({k: 'f', f: '#B45309', pts: [[x + w - 3, y + 3], [x + w - 10, y + 6.5], [x + w - 3, y + 10]]}); }
    P.push({k: 'r', x: x + w - br[1], y: y, w: br[1], h: h, f: br[0]}); P.push({k: 'r', x: x, y: y + h - 1, w: w, h: 1, f: C.LINE});
    if (t !== '' && t !== null && t !== undefined) {
      var sz = o.sz || 11, b = !!o.b, pad = o.pad === undefined ? 6 : o.pad, s = pjEkFit(pjEkBersih(t), b, sz, w - pad * 2 - ik), tw = pjEkW(s, b, sz), al = o.al || 'c';
      teks(s, al === 'l' ? x + pad + ik : al === 'r' ? x + w - pad - tw : x + (w - tw) / 2, y + h / 2 + sz * 0.35, sz, b, o.c || C.T);
    }
  };
  /* judul (Web 1168): Gantt chart, lalu Project Title, Member, dan Timeline dengan titik dua sejajar */
  teks('Gantt chart', X0, PAD + 22, 22, true, C.T);
  var tgl = new Date(), simp = pjEkBersih(tt('Disimpan') + ': ' + tgl.getDate() + ' ' + pjTglK(tgl.getFullYear() + '-' + pad2(tgl.getMonth() + 1) + '-' + pad2(tgl.getDate())).split(' ')[1] + ' ' + tgl.getFullYear());
  teks(simp, X0 + TW - pjEkW(simp, false, 11), PAD + 22, 11, false, C.M);
  KP.baris.forEach(function (ln) {
    var y = PAD + ln.y;
    if (ln.label) { teks(ln.label, X0, y, ln.sz, ln.b, C.T); teks(':', X0 + KP.xt, y, ln.sz, ln.b, C.T); }
    var x = X0 + KP.xi;
    ln.isi.forEach(function (k) {
      if (k === null) { P.push({k: 'f', f: C.T, pts: [[x, y - 5], [x + 6, y - 5], [x + 6, y - 8], [x + 12, y - 4], [x + 6, y], [x + 6, y - 3], [x, y - 3]]}); x += 16; return; }   // panah digambar (huruf ➜ tidak ada di font PDF)
      teks(k, x, y, ln.sz, ln.b, C.T); x += pjEkW(k, ln.b, ln.sz);
    });
  });
  /* kepala tabel */
  cell(0, 0, 3, 1, 'No', {f: C.HDR, b: true, sz: 12, c: C.M});
  cell(0, 1, 3, 1, tt('Activity'), {f: C.HDR, b: true, sz: 12});
  cell(0, 2, 3, 1, 'Target', {f: C.HDR, b: true, sz: 12});
  cell(0, 3, 3, 1, tt('Satuan'), {f: C.HDR, b: true, sz: 12, br: [C.LINE, 2]});
  grp.forEach(function (g, gi) {
    var G = gc[gi], span = (g.buka ? g.n * 2 : 0) + 1;
    cell(0, G.c, 1, span, g.buka ? g.t : g.t.split(' ')[0], {f: C.HDR, b: true, sz: 12, br: [C.MO, 2]});
    if (g.buka) { for (q = 0; q < g.n; q++) {
      var i = g.i0 + q, m = mg[i], c = G.c + q * 2, dlm = blIn && m >= blIn[0] && m <= blIn[1], aw = dlm && m === blIn[0], ak = dlm && m === blIn[1];
      cell(1, c, 1, 2, ML[i], {f: dlm ? C.BLW : C.HDR, bar: dlm ? C.BLWB : null, b: true, sz: 11, c: m === now ? C.NOW : C.T, flag: aw ? 'a' : (ak ? 'e' : ''), br: [C.WK, 1]});
      cell(2, c, 1, 1, 'Plan', {f: C.HDR, b: true, sz: 11, c: m === now ? C.NOW : C.T});
      cell(2, c + 1, 1, 1, 'Act.', {f: C.HDR, b: true, sz: 11, br: [C.WK, 1]});
    } }
    cell(1, G.cap, 2, 1, tt('Capaian'), {f: C.HDR, b: true, sz: 11, c: now && now.slice(0, 7) === g.k ? C.NOW : C.T, br: [C.MO, 2]});
  });
  cell(0, rc, 1, 6, 'Progress', {f: C.PHDR, b: true, sz: 12});
  cell(1, rc, 1, 3, tt('s.d. Minggu Ini'), {f: C.PHDR, b: true, sz: 11});
  cell(1, rc + 3, 1, 3, 'Overall', {f: C.PHDR, b: true, sz: 11});
  ['Plan', 'Act.', '%', 'Plan', 'Act.', '%'].forEach(function (x, k) { cell(2, rc + k, 1, 1, x, {f: C.PHDR, b: true, sz: 11}); });
  /* baris Overall */
  cell(3, 0, 1, 1, '', {f: C.OVS}); cell(3, 1, 1, 1, 'Overall', {f: C.OVS, b: true, sz: 12}); cell(3, 2, 1, 1, '100', {f: C.OVS, sz: 12, al: 'r', pad: 8}); cell(3, 3, 1, 1, '%', {f: C.OVS, sz: 12, al: 'l', pad: 8, br: [C.LINE, 2]});
  grp.forEach(function (g, gi) {
    var G = gc[gi];
    if (g.buka) { for (q = 0; q < g.n; q++) {
      var i = g.i0 + q, c = G.c + q * 2;
      cell(3, c, 1, 1, kn(kv.pl[i]), {f: kv.pl[i] !== null ? C.OW : C.OV, sz: 10, now: mg[i] === now});
      cell(3, c + 1, 1, 1, kn(kv.ac[i]), {f: kv.ac[i] !== null ? C.OW : C.OV, sz: 10, b: kv.ac[i] !== null, br: [C.WK, 1]});
    } }
    var o = pjCapOv(kv, g), key = o.r === null ? '' : pjEkPr(o.r);
    cell(3, G.cap, 1, 1, o.r === null ? '' : Math.round(o.r) + '%', {f: key ? C.ST[key][0] : C.OV, c: key ? C.ST[key][1] : C.T, sz: 11, b: true, br: [C.MO, 2]});
  });
  var k1 = pjEkPr(pr.sampai_minggu_ini), k2 = pjEkPr(pr.overall);
  cell(3, rc, 1, 3, pjPct(pr.sampai_minggu_ini), {f: k1 ? C.ST[k1][0] : C.PGVO, c: k1 ? C.ST[k1][1] : C.T, b: true, sz: 11});
  cell(3, rc + 3, 1, 3, pjPct(pr.overall), {f: k2 ? C.ST[k2][0] : C.PGVO, c: k2 ? C.ST[k2][1] : C.T, b: true, sz: 11});
  /* baris Activity */
  if (!akt.length) { cell(4, 0, 1, cw.length, tt('Belum ada Activity.'), {c: C.M, sz: 12}); }
  akt.forEach(function (a, ri) {
    var r = 4 + ri, p = pjPetaCatatan(a), h = hue[a.category_id], st = pjStatusMinggu(a, mg, now), pc = a.satuan === '%' ? '%' : '', Ater = now ? pjKumAgr(a, 'actual', now) : 0;
    cell(r, 0, 1, 1, String(ri + 1), {sz: 11, c: C.M, stripe: pjEkHsl(h, 62, 46)});
    cell(r, 1, 1, 1, a.nama, {b: true, sz: 12, al: 'l', pad: 10});
    cell(r, 2, 1, 1, pjAng(a.plan), {sz: 12, al: 'r', pad: 8});
    cell(r, 3, 1, 1, a.satuan || '–', {sz: 12, al: 'l', pad: 8, br: [C.LINE, 2]});
    grp.forEach(function (g, gi) {
      var G = gc[gi];
      if (g.buka) { for (q = 0; q < g.n; q++) {
        var i = g.i0 + q, m = mg[i], c = G.c + q * 2, cc = p[m] || {}, vp = cc.plan !== null && cc.plan !== undefined, va = cc.actual !== null && cc.actual !== undefined, S = st[i] ? C.ST[st[i]] : null;
        cell(r, c, 1, 1, vp ? pjAng(cc.plan) + pc : '', {f: S ? S[0] : (vp ? pjEkHsl(h, 62, 48, 0.28) : C.BG), c: S ? S[1] : C.T, sz: 11, now: m === now});
        cell(r, c + 1, 1, 1, va ? pjAng(cc.actual) + pc : '', {f: S ? S[0] : (va ? pjEkHsl(h, 62, 38, 0.82) : C.BG), c: S ? S[1] : (va ? '#FFFFFF' : C.T), sz: 11, b: va, br: [C.WK, 1]});
      } }
      var cp = pjCapAct(a, st, g, mg, now), S2 = cp.s ? C.ST[cp.s] : null;
      cell(r, G.cap, 1, 1, cp.pct === null ? '' : Math.round(cp.pct) + '%', {f: S2 ? S2[0] : C.BG, c: S2 ? S2[1] : C.T, sz: 11, b: true, br: [C.MO, 2]});
    });
    [a.plan_sampai, a.actual_sampai, null, a.plan, a.actual, null].forEach(function (x, k) {
      var pk = pjEkPr(k < 3 ? a.progress_sampai : a.progress), t = k === 2 ? pjPct(a.progress_sampai) : k === 5 ? pjPct(a.progress) : (x === null || x === undefined ? '–' : pjAng(x) + pc);
      cell(r, rc + k, 1, 1, t, {f: pk ? C.ST[pk][0] : C.PGV, c: pk ? C.ST[pk][1] : C.T, sz: 11, b: k === 2 || k === 5});
    });
  });
  /* Web 1168: garis setebal pemisah bulan di batas Satuan-bulan pertama, antara kepala tabel dan Overall, dan keliling tabel */
  [[X0 + cx[4] - 2, Y0, 2, TH], [X0, Y0 + ry[3] - 1, TW, 2], [X0 - 2, Y0 - 2, TW + 4, 2], [X0 - 2, Y0 + TH, TW + 4, 2], [X0 - 2, Y0, 2, TH], [X0 + TW, Y0, 2, TH]].forEach(function (g) { P.push({k: 'r', x: g[0], y: g[1], w: g[2], h: g[3], f: C.MO}); });
  /* legenda: kategori di kiri (60%), status di kanan (30%) */
  var kat = [], sdh = {}; akt.forEach(function (a) { if (!sdh[a.category_id]) { sdh[a.category_id] = 1; kat.push({t: a.category || '–', f: pjEkHsl(hue[a.category_id], 62, 46), w: 'p'}); } });
  var ST = C.ST, sts = [{t: tt('Timeline Project'), f: C.BLW, w: 'p', fl: 1}, {t: tt('Minggu ini'), f: C.NOW, w: 'b'}, {t: tt('Rencana'), f: ST.sy[0], s: ST.sy[1], w: 'p'}, {t: tt('Dikerjakan, belum tercapai'), f: ST.sm[0], s: ST.sm[1], w: 'p'}, {t: tt('Tercapai'), f: ST.sg[0], s: ST.sg[1], w: 'p'}];
  var LY = Y0 + TH + 20, alir = function (items, x0, wmax, kanan) {
    var ln = [[]], lw = [0];
    items.forEach(function (it) {
      var s = pjEkBersih(it.t), iw = 24 + pjEkW(s, false, 11), cur = ln.length - 1;
      if (ln[cur].length && lw[cur] + 16 + iw > wmax) { ln.push([]); lw.push(0); cur++; }
      lw[cur] += (ln[cur].length ? 16 : 0) + iw; ln[cur].push({it: it, s: s, iw: iw});
    });
    ln.forEach(function (L, li) {
      var x = kanan ? x0 + wmax - lw[li] : x0, y = LY + li * 22;
      L.forEach(function (o) {
        var it = o.it;
        if (it.w === 'p') { P.push({k: 'p', x: x, y: y + 5, w: 18, h: 10, f: it.f, s: it.s || ''}); if (it.fl) { P.push({k: 'f', f: '#B45309', pts: [[x + 4, y + 6.5], [x + 11, y + 10], [x + 4, y + 13.5]]}); } } else { P.push({k: 'r', x: x + 7.5, y: y + 4, w: 3, h: 12, f: it.f}); }
        teks(o.s, x + 24, y + 10 + 11 * 0.35, 11, false, C.T); x += o.iw + 16;
      });
    });
    return ln.length * 22;
  };
  var lSts = sts.reduce(function (j, it) { return j + 24 + pjEkW(pjEkBersih(it.t), false, 11) + 16; }, -16);   // Web 1169: pil status selalu satu baris
  var hk = alir(kat, X0, Math.max(200, TW - lSts - 32), false), hs = alir(sts, X0 + TW - Math.min(TW, lSts), Math.min(TW, lSts), true), H = LY + Math.max(hk, hs) + PAD;
  P.unshift({k: 'r', x: 0, y: 0, w: W, h: H, f: C.BG});
  return {w: W, h: H, p: P};
}
function pjEkRR(cx, x, y, w, h) { var r = h / 2; cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }
function pjEkPng(L, cb) {
  var sk = Math.min(2, 15000 / L.w, 15000 / L.h), cv = document.createElement('canvas'); cv.width = Math.round(L.w * sk); cv.height = Math.round(L.h * sk);
  var cx = cv.getContext('2d'); cx.scale(sk, sk);
  L.p.forEach(function (q) {
    if (q.k === 'r') { cx.fillStyle = q.f; cx.fillRect(q.x, q.y, q.w, q.h); }
    else if (q.k === 'p') { pjEkRR(cx, q.x, q.y, q.w, q.h); cx.fillStyle = q.f; cx.fill(); if (q.s) { cx.strokeStyle = q.s; cx.lineWidth = 1.5; cx.stroke(); } }
    else if (q.k === 'f') { cx.beginPath(); q.pts.forEach(function (p, i) { if (i) { cx.lineTo(p[0], p[1]); } else { cx.moveTo(p[0], p[1]); } }); cx.closePath(); cx.fillStyle = q.f; cx.fill(); }
    else if (q.k === 't') { cx.font = (q.b ? 'bold ' : '') + q.sz + 'px Arial, Helvetica, "Liberation Sans", sans-serif'; cx.fillStyle = q.c; cx.textBaseline = 'alphabetic'; cx.fillText(q.s, q.x, q.y); }
  });
  cv.toBlob(function (b) { cb(b); }, 'image/png');
}
function pjEkRgb(h) { var v = parseInt(h.slice(1), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255].map(function (x) { return (x / 255).toFixed(3); }).join(' '); }
function pjEkEsc(s) {
  var o = '', i, b; for (i = 0; i < s.length; i++) { b = pjEkByte(s.charAt(i)) || 63; if (b === 92 || b === 40 || b === 41) { o += '\\' + String.fromCharCode(b); } else if (b > 126) { o += '\\' + ('00' + b.toString(8)).slice(-3); } else { o += String.fromCharCode(b); } }
  return o;
}
function pjEkPdf(L) {
  var S = 0.75, f = function (x) { return String(Math.round(x * 100) / 100); }, X = function (x) { return f(x * S); }, Y = function (y) { return f((L.h - y) * S); }, c = [], i;
  L.p.forEach(function (q) {
    if (q.k === 'r') { c.push(pjEkRgb(q.f) + ' rg ' + X(q.x) + ' ' + Y(q.y + q.h) + ' ' + f(q.w * S) + ' ' + f(q.h * S) + ' re f'); }
    else if (q.k === 'f') { c.push(pjEkRgb(q.f) + ' rg ' + q.pts.map(function (p, j) { return X(p[0]) + ' ' + Y(p[1]) + (j ? ' l' : ' m'); }).join(' ') + ' h f'); }
    else if (q.k === 'p') {
      var x = q.x, y = q.y, w = q.w, h = q.h, r = h / 2, k = 0.5523 * r, p2 = function (a, b) { return X(a) + ' ' + Y(b); };
      c.push(pjEkRgb(q.f) + ' rg ' + (q.s ? pjEkRgb(q.s) + ' RG ' + f(1.5 * S) + ' w ' : '') + p2(x + r, y) + ' m ' + p2(x + w - r, y) + ' l ' + p2(x + w - r + k, y) + ' ' + p2(x + w, y + r - k) + ' ' + p2(x + w, y + r) + ' c ' +
        p2(x + w, y + h - r + k) + ' ' + p2(x + w - r + k, y + h) + ' ' + p2(x + w - r, y + h) + ' c ' + p2(x + r, y + h) + ' l ' + p2(x + r - k, y + h) + ' ' + p2(x, y + h - r + k) + ' ' + p2(x, y + h - r) + ' c ' + p2(x, y + r - k) + ' ' + p2(x + r - k, y) + ' ' + p2(x + r, y) + ' c h ' + (q.s ? 'B' : 'f'));
    }
    else if (q.k === 't') { c.push('BT /' + (q.b ? 'F2' : 'F1') + ' ' + f(q.sz * S) + ' Tf ' + pjEkRgb(q.c) + ' rg ' + X(q.x) + ' ' + Y(q.y) + ' Td (' + pjEkEsc(q.s) + ') Tj ET'); }
  });
  var ct = c.join('\n'), ob = [], out = '%PDF-1.4\n', off = [], xr, u;
  ob[1] = '<< /Type /Catalog /Pages 2 0 R >>'; ob[2] = '<< /Type /Pages /Kids [3 0 R] /Count 1 >>';
  ob[3] = '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + f(L.w * S) + ' ' + f(L.h * S) + '] /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> /Contents 4 0 R >>';
  ob[4] = '<< /Length ' + ct.length + ' >>\nstream\n' + ct + '\nendstream';
  ob[5] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'; ob[6] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
  for (i = 1; i <= 6; i++) { off[i] = out.length; out += i + ' 0 obj\n' + ob[i] + '\nendobj\n'; }
  xr = out.length; out += 'xref\n0 7\n0000000000 65535 f \n'; for (i = 1; i <= 6; i++) { out += ('0000000000' + off[i]).slice(-10) + ' 00000 n \n'; }
  out += 'trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n' + xr + '\n%%EOF';
  u = new Uint8Array(out.length); for (i = 0; i < out.length; i++) { u[i] = out.charCodeAt(i) & 255; }
  return new Blob([u], {type: 'application/pdf'});
}
function pjEkNama(ext) {
  var d = PJ.det || {}, t = new Date(), tg = t.getFullYear() + '-' + pad2(t.getMonth() + 1) + '-' + pad2(t.getDate());
  return 'Gantt - ' + String(d.nama || 'Project').replace(/[\\\/:*?"<>|\r\n\t]+/g, '-').replace(/\s+/g, ' ').trim().slice(0, 80) + ' - ' + tg + '.' + ext;
}
function pjEkUnduh(blob, nama) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); }
function pjEkGagal() { dlg('<h3>' + esc(tt('Simpan Gantt')) + '</h3><p class="m">' + esc(tt('Gantt belum dapat disimpan. Muat ulang halaman lalu coba lagi.')) + '</p><button class="s" onclick="tutupDlg()">' + esc(tt('Tutup')) + '</button>'); }
function pjEkSimpan(jenis) {
  var L; try { L = pjEkLayout(); } catch (e) { L = null; } if (!L) { pjEkGagal(); return; }
  try {
    if (jenis === 'png') { pjEkPng(L, function (b) { if (b) { pjEkUnduh(b, pjEkNama('png')); } else { pjEkGagal(); } }); }
    else if (jenis === 'pdf') { pjEkUnduh(pjEkPdf(L), pjEkNama('pdf')); }
    else if (jenis === 'xlsx') { pjEkUnduh(pjXlZip(pjXlBuat(PJ.ren, PJ.det || {})), pjEkNama('xlsx')); }
  } catch (e2) { pjEkGagal(); }
}
function pjSimpanMenu(ev) {
  ev.stopPropagation(); var ada = el('pjMenu'), sama = ada && ada.getAttribute('data-id') === 'simpan'; pjMenuTutup(); if (sama) { return; }
  var b = ev.currentTarget, r = b.getBoundingClientRect(), m = document.createElement('div'); m.id = 'pjMenu'; m.className = 'pj-mn'; m.setAttribute('role', 'menu'); m.setAttribute('data-id', 'simpan');
  var it = function (t, j) { return '<button type="button" role="menuitem" onclick="pjMenuTutup();pjEkSimpan(\'' + j + '\')">' + esc(tt(t)) + '</button>'; };
  m.innerHTML = it('Gambar (PNG)', 'png') + it('PDF', 'pdf') + it('Excel (.xlsx)', 'xlsx');
  document.body.appendChild(m);
  var w = m.offsetWidth, h = m.offsetHeight, x = Math.max(8, Math.min(window.innerWidth - w - 8, r.right - w)), y = r.bottom + 6; if (y + h > window.innerHeight - 8) { y = Math.max(8, r.top - h - 6); }
  m.style.left = x + 'px'; m.style.top = y + 'px';
  setTimeout(function () { document.addEventListener('click', pjMenuTutup); document.addEventListener('keydown', pjMenuKey); window.addEventListener('resize', pjMenuTutup); }, 0);
}
var PJ_EK_HW = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,761,556,0,222,556,333,1000,556,556,333,1000,667,333,1000,0,611,0,0,222,222,333,333,350,556,1000,333,1000,500,333,944,0,500,667,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,333,400,584,333,333,333,556,537,278,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,584,611,556,556,556,556,500,556,500], PJ_EK_HB = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,761,556,0,278,556,500,1000,556,556,333,1000,667,333,1000,0,611,0,0,278,278,500,500,350,556,1000,333,1000,556,333,944,0,500,667,278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,333,400,584,333,333,333,611,556,278,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,584,611,611,611,611,611,556,611,556];
/* ===== Simpan Gantt ke Excel (T4.10c): satu lembar, kolom minggu dikelompokkan per bulan, rumus + conditional formatting; mengikuti keadaan tabel ===== */
function pjXlCol(n) { var s = '', m; while (n > 0) { m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - m) / 26); } return s; }
function pjXlEsc(s) { return String(s === null || s === undefined ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ''); }
function pjXlSerial(iso) { return pjMs(iso) / 86400000 + 25569; }
function pjXlStil() {
  var fo = ['<font><sz val="10"/><name val="Arial"/></font>'], fi = ['<fill><patternFill patternType="none"/></fill>', '<fill><patternFill patternType="gray125"/></fill>'], bo = ['<border><left/><right/><top/><bottom/><diagonal/></border>'], nf = [], xf = ['<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'], dx = [], kc = {};
  var id = function (a, x) { var i = a.indexOf(x); if (i < 0) { a.push(x); i = a.length - 1; } return i; };
  var bs = function (t, b) { return b ? '<' + t + ' style="' + b[0] + '"><color rgb="FF' + b[1].slice(1) + '"/></' + t + '>' : '<' + t + '/>'; };
  var def = {};
  var api = {
    plus: function (i, ex) { var o = JSON.parse(JSON.stringify(def[i] || {})), kk; for (kk in ex) { o[kk] = ex[kk]; } return api.s(o); },
    s: function (o) {
      var k = JSON.stringify(o); if (kc[k] !== undefined) { return kc[k]; }
      var f = id(fo, '<font>' + (o.b ? '<b/>' : '') + '<sz val="' + (o.sz || 10) + '"/><color rgb="FF' + (o.c || '#12312D').slice(1) + '"/><name val="Arial"/></font>'),
        fl = o.f ? id(fi, '<fill><patternFill patternType="solid"><fgColor rgb="FF' + o.f.slice(1) + '"/><bgColor indexed="64"/></patternFill></fill>') : 0,
        L = ['thin', '#E3EFED'], b = id(bo, '<border>' + bs('left', o.bL || L) + bs('right', o.bR || L) + bs('top', o.bT || L) + bs('bottom', o.bB || L) + '<diagonal/></border>'),
        nm = 0; if (o.fmt) { var j = nf.indexOf(o.fmt); if (j < 0) { nf.push(o.fmt); j = nf.length - 1; } nm = 164 + j; }
      xf.push('<xf numFmtId="' + nm + '" fontId="' + f + '" fillId="' + fl + '" borderId="' + b + '" xfId="0" applyFont="1" applyFill="1" applyBorder="1"' + (nm ? ' applyNumberFormat="1"' : '') + ' applyAlignment="1"><alignment horizontal="' + (o.al || 'left') + '" vertical="center"' + (o.wrap ? ' wrapText="1"' : '') + '/></xf>');
      kc[k] = xf.length - 1; def[kc[k]] = o; return kc[k];
    },
    d: function (fill, font, bold, borderL) { dx.push('<dxf>' + (font || bold ? '<font>' + (bold ? '<b/>' : '') + (font ? '<color rgb="FF' + font.slice(1) + '"/>' : '') + '</font>' : '') + (fill ? '<fill><patternFill><bgColor rgb="FF' + fill.slice(1) + '"/></patternFill></fill>' : '') + (borderL ? '<border><left style="medium"><color rgb="FF' + borderL.slice(1) + '"/></left></border>' : '') + '</dxf>'); return dx.length - 1; },
    xml: function () {
      return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
        (nf.length ? '<numFmts count="' + nf.length + '">' + nf.map(function (x, i) { return '<numFmt numFmtId="' + (164 + i) + '" formatCode="' + pjXlEsc(x) + '"/>'; }).join('') + '</numFmts>' : '') +
        '<fonts count="' + fo.length + '">' + fo.join('') + '</fonts><fills count="' + fi.length + '">' + fi.join('') + '</fills><borders count="' + bo.length + '">' + bo.join('') + '</borders>' +
        '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="' + xf.length + '">' + xf.join('') + '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>' +
        '<dxfs count="' + dx.length + '">' + dx.join('') + '</dxfs></styleSheet>';
    }
  };
  return api;
}
/* susun isi lembar. o.tanpaNilai = tanpa nilai cadangan (untuk uji hitung ulang) */
function pjXlBuat(n, d, o) {
  o = o || {};
  var C = PJ_EK_C, ST = pjXlStil(), akt = pjAktifUrut(n), hue = pjPetaHue(akt), mg = pjMingguDaftar(n), grp = pjBlnGrup(n, mg), now = n.minggu_ini, ML = pjMLabel(mg), bl = n.baseline, N = mg.length, G = grp.length, K = akt.length;
  var blIn = bl ? [pjSenin(bl.mulai), pjSenin(bl.selesai)] : null, kv = pjKurva(akt, mg, now), i, g, q, r, k;
  /* peta kolom */
  var pc = [], ac = [], cap = [], col = 7;
  grp.forEach(function (gr, gi) { for (q = 0; q < gr.n; q++) { pc[gr.i0 + q] = col++; ac[gr.i0 + q] = col++; } cap[gi] = col++; });
  var mainEnd = col - 1, R = []; for (k = 0; k < 6; k++) { R.push(col++); }
  var H0 = col + 1, HM0 = H0 + 1, HMe = HM0 + 2 * N - 1, HB1 = HMe + 1, HB2 = HB1 + N, HB3 = HB2 + N, HB4 = HB3 + N, HB5 = HB4 + N, HAT = HB5 + G, HHS = HAT + 1, HHO = HHS + 1, HPb = HHO + 1, HAb = HPb + N, lastCol = HAb + N - 1;
  var X = pjXlCol(mainEnd), T5 = '$' + pjXlCol(HM0) + '$6:$' + pjXlCol(HMe) + '$6', T6 = '$' + pjXlCol(HM0) + '$7:$' + pjXlCol(HMe) + '$7', RW = function (rr) { return '$' + pjXlCol(HM0) + rr + ':$' + pjXlCol(HMe) + rr; };
  var rOv = 11, r1 = 12, rL = 11 + K, NOW = '$F$1', L = function (c) { return pjXlCol(c); };
  var rows = {}, merges = [], hid = {}, cf = [];
  var cell = function (rr, c, st, kind, val, f) {
    var a = L(c) + rr, x;
    if (rr >= 8 && rr <= rL && c <= R[5]) {   // Web 1193: garis tebal sama dengan PNG/PDF: keliling tabel, bawah kepala tabel, dan batas kolom kiri dengan bulan pertama
      var tb = {}, MB = ['medium', C.MO];
      if (c === 1) { tb.bL = MB; } if (c === R[5]) { tb.bR = MB; } if (c === 6) { tb.bR = MB; } if (c === 7) { tb.bL = MB; }
      if (rr === 8) { tb.bT = MB; } if (rr === rL) { tb.bB = MB; } if (rr === 10) { tb.bB = MB; } if (rr === rOv) { tb.bT = MB; }
      for (var ada in tb) { st = ST.plus(st, tb); break; }
    }
    if (kind === 't') { x = '<c r="' + a + '" s="' + st + '" t="inlineStr"><is><t xml:space="preserve">' + pjXlEsc(val) + '</t></is></c>'; }
    else if (kind === 'n') { x = '<c r="' + a + '" s="' + st + '"><v>' + val + '</v></c>'; }
    else if (kind === 'b') { x = '<c r="' + a + '" s="' + st + '"/>'; }
    else {
      var isS = typeof val === 'string', v = o.tanpaNilai ? '' : '<v>' + (isS ? pjXlEsc(val) : (val === null || val === undefined ? '' : val)) + '</v>';
      x = '<c r="' + a + '" s="' + st + '"' + (isS || val === null || val === undefined ? ' t="str"' : '') + '><f>' + pjXlEsc(f) + '</f>' + (o.tanpaNilai ? '' : (val === null || val === undefined ? '<v></v>' : v)) + '</c>';
    }
    (rows[rr] = rows[rr] || {})[c] = x;
  };
  var m = function (a, b) { merges.push(a + ':' + b); };
  /* gaya */
  var BL = ['thin', C.LINE], MO = ['medium', C.MO], sPct = 'General"%"', sRp = '0"%"';
  var NAVY = '#1F4E79', GD = '#297530', GM = '#548235', GL = '#DAF2D0', GLT = '#E2EFDA', CPL = '#FFD85B', CAC = '#B5E6A2', CPC = '#C0E6F5', CSB = '#CCFFCC', GTL = '#A9D18E', WH = '#FFFFFF', GB = '#8FA79A', BD = ['thin', '#9FB1AD'], GR = '#D9D9D9', OVL = '#DDEBF7';
  var mix = function (o2, ex) { for (var kk in ex) { o2[kk] = ex[kk]; } return o2; };
  var hs = function (f, c, ex) { return ST.s(mix({b: 1, f: f, c: c, al: 'center', wrap: 1, bL: ['thin', GB], bR: ['thin', GB], bT: ['thin', GB], bB: ['thin', GB]}, ex)); };
  var nb = function (ex) { return mix({f: GR, bL: ['none', C.BG], bR: ['none', C.BG], bT: ['none', C.BG], bB: ['none', C.BG]}, ex); };
  /* judul: blok abu-abu 4 baris seperti contoh; "Minggu ini" di kanan judul */
  var sGt = ST.s(nb({b: 1, sz: 15, c: C.T})), sMl = ST.s(nb({b: 1, c: C.M, al: 'right'})), sLb = ST.s(nb({b: 1, c: C.T})), sVl = ST.s(nb({b: 1, c: C.T}));
  cell(1, 1, sGt, 't', 'Gantt chart'); cell(1, 2, sGt, 'b'); cell(1, 3, sGt, 'b'); m('A1', 'C1');
  cell(1, 4, sMl, 't', tt('Minggu ini') + ' (' + tt('Senin') + ')'); cell(1, 5, sMl, 'b'); m('D1', 'E1');
  cell(1, 6, ST.s({b: 1, c: C.NOW, al: 'center', fmt: 'dd mmm yyyy', f: WH, bL: BD, bR: BD, bT: BD, bB: BD}), 'f', now ? pjXlSerial(now) : 0, 'TODAY()-WEEKDAY(TODAY(),3)');
  /* judul sama dengan PNG/PDF (Web 1193): Project Title, Project Member (PIC dan Member), Project Timeline, tanggal disimpan */
  var tm = pjEkTim(d), info = [['Project Title', d.nama || ''], ['Project Member', 'PIC ➜ ' + tm.pic + (tm.member ? '  |  Member ➜ ' + tm.member : '')], ['Project Timeline', bl ? pjTglK(bl.mulai) + ' ' + bl.mulai.slice(0, 4) + ' s.d. ' + pjTglK(bl.selesai) + ' ' + bl.selesai.slice(0, 4) : tt('belum diatur')]];
  var sVw = ST.s(nb({c: C.T, wrap: 1})), sLn = ST.s(nb({c: C.T}));
  info.forEach(function (x, j) { var rr = 2 + j, sv = j ? sVw : ST.s(nb({b: 1, c: C.T, wrap: 1})); cell(rr, 1, j ? sLn : sLb, 't', x[0]); cell(rr, 2, sLb, 'b'); m('A' + rr, 'B' + rr); cell(rr, 3, sv, 't', ': ' + x[1]); for (q = 4; q <= 6; q++) { cell(rr, q, sv, 'b'); } m('C' + rr, 'F' + rr); });
  var hr = new Date(), simp = tt('Disimpan') + ': ' + hr.getDate() + ' ' + pjTglK(hr.getFullYear() + '-' + pad2(hr.getMonth() + 1) + '-' + pad2(hr.getDate())).split(' ')[1] + ' ' + hr.getFullYear();
  var sSp = ST.s({c: C.M, al: 'right', bL: ['none', C.BG], bR: ['none', C.BG], bT: ['none', C.BG], bB: ['none', C.BG]});
  cell(1, R[0], sSp, 't', simp); for (q = 1; q < 6; q++) { cell(1, R[q], sSp, 'b'); } m(L(R[0]) + '1', L(R[5]) + '1');
  /* baris bantu tersembunyi: urutan, penanda, tanggal */
  var sB = ST.s({});
  for (i = 0; i < N; i++) { [pc[i], ac[i]].forEach(function (c, j) { cell(5, c, sB, 'n', i + 1); cell(6, c, sB, 't', j ? 'A' : 'P'); cell(7, c, sB, 'n', pjXlSerial(mg[i])); }); }
  for (i = 0; i < N; i++) { [HM0 + 2 * i, HM0 + 2 * i + 1].forEach(function (c, j) { cell(6, c, sB, 't', j ? 'A' : 'P'); cell(7, c, sB, 'n', pjXlSerial(mg[i])); }); }
  for (i = 0; i < N; i++) { cell(7, HPb + i, sB, 'n', pjXlSerial(mg[i])); }
  grp.forEach(function (gr, gi) { cell(5, cap[gi], sB, 'n', -(gi + 1)); cell(6, cap[gi], sB, 't', 'C'); cell(7, cap[gi], sB, 'n', pjXlSerial(mg[gr.i0])); });
  hid[5] = hid[6] = hid[7] = 1;
  /* kepala: kolom awal biru tua (seperti contoh), waktu/progress hijau */
  var sHL = hs(NAVY, WH);
  [tt('Kategori').toUpperCase(), 'No', tt('Activity').toUpperCase(), 'Target', tt('Satuan'), tt('Jenis')].forEach(function (t, j) { cell(8, 1 + j, sHL, 't', t); cell(9, 1 + j, sHL, 'b'); cell(10, 1 + j, sHL, 'b'); m(L(1 + j) + '8', L(1 + j) + '10'); });
  grp.forEach(function (gr, gi) {
    var c0 = pc[gr.i0], c1 = cap[gi], sMo = hs(GD, WH, {bR: ['medium', WH]}), sCp = hs(GM, WH, {bR: MO}), sPl9 = hs(CPL, C.T), sAc9 = hs(CAC, C.T);
    cell(8, c0, sMo, 't', gr.t); for (q = c0 + 1; q <= c1; q++) { cell(8, q, sMo, 'b'); } m(L(c0) + '8', L(c1) + '8');
    for (q = 0; q < gr.n; q++) {
      var i2 = gr.i0 + q, dlm = blIn && mg[i2] >= blIn[0] && mg[i2] <= blIn[1], sw = hs(dlm ? GTL : GL, C.T);
      cell(9, pc[i2], sw, 't', ML[i2]); cell(9, ac[i2], sw, 'b'); m(L(pc[i2]) + '9', L(ac[i2]) + '9');
      cell(10, pc[i2], sPl9, 't', 'Plan'); cell(10, ac[i2], sAc9, 't', 'Actual');
    }
    cell(9, c1, sCp, 't', tt('Capaian')); cell(10, c1, sCp, 'b'); m(L(c1) + '9', L(c1) + '10');
  });
  var sPg = hs(GD, WH), sPs = hs(CSB, C.T), sP9b = [hs(CPL, C.T), hs(CAC, C.T), hs(CPC, C.T)];
  cell(8, R[0], sPg, 't', 'Progress'); for (k = 1; k < 6; k++) { cell(8, R[k], sPg, 'b'); } m(L(R[0]) + '8', L(R[5]) + '8');
  cell(9, R[0], sPs, 't', tt('s.d. Minggu Ini')); cell(9, R[1], sPs, 'b'); cell(9, R[2], sPs, 'b'); m(L(R[0]) + '9', L(R[2]) + '9');
  cell(9, R[3], sPs, 't', 'Overall'); cell(9, R[4], sPs, 'b'); cell(9, R[5], sPs, 'b'); m(L(R[3]) + '9', L(R[5]) + '9');
  ['Plan', 'Actual', '%', 'Plan', 'Actual', '%'].forEach(function (t, j) { cell(10, R[j], sP9b[j % 3], 't', t); });
  /* rumus */
  var rngs = function (c, r2a, r2b) { return '$' + L(c) + '$' + r2a + ':$' + L(c) + '$' + r2b; };
  var DT = '$' + L(HPb) + '$7:$' + L(HPb + N - 1) + '$7';
  var blk = function (rr, tag) { var b0 = tag === 'P' ? HPb : HAb; return '$' + L(b0) + rr + ':$' + L(b0 + N - 1) + rr; };
  var kExp = function (w) { return 'COUNTIF(' + DT + ',"<="&' + w + ')'; };
  var pre = function (rr, tag, w) { return '$' + L(tag === 'P' ? HPb : HAb) + rr + ':INDEX(' + blk(rr, tag) + ',' + kExp(w) + ')'; };
  var cumOf = function (rr, rg) { return 'IF($F' + rr + '="' + tt('Kumulatif') + '",IF(COUNT(' + rg + ')=0,0,LOOKUP(9.99E+307,' + rg + ')),SUM(' + rg + '))'; };
  var cumExpr = function (rr, tag, w) { return w ? 'IF(' + kExp(w) + '=0,0,' + cumOf(rr, pre(rr, tag, w)) + ')' : cumOf(rr, blk(rr, tag)); };
  var cntExpr = function (rr, tag, w) { return w ? 'IF(' + kExp(w) + '=0,0,COUNT(' + pre(rr, tag, w) + '))' : 'COUNT(' + blk(rr, tag) + ')'; };
  /* baris Activity */
  var sOvT = ST.s({b: 1, f: OVL, al: 'center', bL: BD, bR: BD, bT: BD, bB: BD}), sOvN = ST.s({b: 1, f: OVL, al: 'center', bL: BD, bR: BD, bT: BD, bB: BD}), sOvL = ST.s({f: OVL, al: 'center', bL: BD, bR: MO, bT: BD, bB: BD});
  var cumsA = [], hsA = [], hoA = [], statA = [];
  akt.forEach(function (a, ri) {
    r = r1 + ri; var p = pjPetaCatatan(a), st = pjStatusMinggu(a, mg, now), pct = a.satuan === '%', Ater = now ? pjKumAgr(a, 'actual', now) : 0, fm = pct ? 'General"%"' : '', h = hue[a.category_id];
    var planT = a.plan, ok = planT !== null && planT !== undefined && planT > 0, cumP = [];
    var pas = pjEkHsl(h, 50, 84), sk = function (al, ex) { return ST.s(mix({f: pas, al: al, bL: BD, bR: BD, bT: BD, bB: BD}, ex)); };
    cell(r, 1, sk('left', {b: 1}), 't', a.category || '–'); cell(r, 2, sk('center'), 'n', ri + 1); cell(r, 3, sk('left'), 't', a.nama);
    cell(r, 4, sk('center', {fmt: fm}), 'f', planT === null || planT === undefined ? '–' : planT, L(R[3]) + r);
    cell(r, 5, sk('center'), 't', a.satuan || '–'); cell(r, 6, sk('center', {bR: MO}), 't', tt(PJ_AGR[a.agregasi] || a.agregasi));
    /* kolom kanan */
    var ps = a.plan_sampai, as = a.actual_sampai;
    cell(r, R[0], ST.s({al: 'right', fmt: fm, bL: ['medium', C.LINE]}), 'f', ps === null || ps === undefined ? '–' : ps, 'IF(' + cntExpr(r, 'P', NOW) + '=0,"–",' + cumExpr(r, 'P', NOW) + ')');
    cell(r, R[1], ST.s({al: 'right', fmt: fm}), 'f', as === null || as === undefined ? '–' : as, 'IF(' + cntExpr(r, 'A', NOW) + '=0,"–",' + cumExpr(r, 'A', NOW) + ')');
    cell(r, R[2], ST.s({b: 1, al: 'right', fmt: sPct}), 'f', a.progress_sampai === null || a.progress_sampai === undefined ? 'N/A' : a.progress_sampai, 'IF(AND(ISNUMBER(' + L(R[0]) + r + '),' + L(R[0]) + r + '>0),ROUND(IF(ISNUMBER(' + L(R[1]) + r + '),' + L(R[1]) + r + ',0)/' + L(R[0]) + r + '*100,1),"N/A")');
    cell(r, R[3], ST.s({al: 'right', fmt: fm, bL: ['medium', C.LINE]}), 'f', planT === null || planT === undefined ? '–' : planT, 'IF(' + cntExpr(r, 'P') + '=0,"–",' + cumExpr(r, 'P') + ')');
    cell(r, R[4], ST.s({al: 'right', fmt: fm}), 'f', a.actual === null || a.actual === undefined ? '–' : a.actual, 'IF(' + cntExpr(r, 'A') + '=0,"–",' + cumExpr(r, 'A') + ')');
    cell(r, R[5], ST.s({b: 1, al: 'right', fmt: sPct}), 'f', a.progress === null || a.progress === undefined ? 'N/A' : a.progress, 'IF(AND(ISNUMBER(' + L(R[3]) + r + '),' + L(R[3]) + r + '>0),ROUND(IF(ISNUMBER(' + L(R[4]) + r + '),' + L(R[4]) + r + ',0)/' + L(R[3]) + r + '*100,1),"N/A")');
    /* sel mingguan */
    for (i = 0; i < N; i++) {
      var c = p[mg[i]] || {}, vp = c.plan !== null && c.plan !== undefined, va = c.actual !== null && c.actual !== undefined;
      var base = {al: 'center', fmt: fm};
      if (vp) { cell(r, pc[i], ST.s(base), 'n', c.plan); } else { cell(r, pc[i], ST.s(base), 'b'); }
      var bz = {al: 'center', fmt: fm, bR: ['thin', C.WK]};
      if (va) { cell(r, ac[i], ST.s(bz), 'n', c.actual); } else { cell(r, ac[i], ST.s(bz), 'b'); }
      cumP[i] = pjKumAgr(a, 'plan', mg[i]);
      cell(r, HM0 + 2 * i, sB, 'f', vp ? c.plan : '', 'IF(ISNUMBER(' + L(pc[i]) + r + '),' + L(pc[i]) + r + ',"")');
      cell(r, HM0 + 2 * i + 1, sB, 'f', va ? c.actual : '', 'IF(ISNUMBER(' + L(ac[i]) + r + '),' + L(ac[i]) + r + ',"")');
      cell(r, HPb + i, sB, 'f', vp ? c.plan : '', 'IF(ISNUMBER(' + L(pc[i]) + r + '),' + L(pc[i]) + r + ',"")');
      cell(r, HAb + i, sB, 'f', va ? c.actual : '', 'IF(ISNUMBER(' + L(ac[i]) + r + '),' + L(ac[i]) + r + ',"")');
    }
    /* bantu */
    var hsv = ok ? (as === null || as === undefined ? 0 : as) / ps * 100 : null;
    var psOk = ps !== null && ps !== undefined && ps > 0, asv = as === null || as === undefined ? 0 : as, hsv2 = psOk ? asv / ps * 100 : '', hov = ok ? (a.actual === null || a.actual === undefined ? 0 : a.actual) / planT * 100 : '';
    var adaA = akt.some(function (x) { return (x.catatan || []).some(function (cc) { return cc.actual !== null && cc.actual !== undefined; }); }) ? 1 : 0;
    cell(r, HAT, sB, 'f', Ater, 'IF(ISNUMBER(' + L(R[1]) + r + '),' + L(R[1]) + r + ',0)');
    cell(r, HHS, sB, 'f', hsv2, 'IF(AND(ISNUMBER(' + L(R[0]) + r + '),' + L(R[0]) + r + '>0),IF(ISNUMBER(' + L(R[1]) + r + '),' + L(R[1]) + r + ',0)/' + L(R[0]) + r + '*100,"")');
    cell(r, HHO, sB, 'f', hov, 'IF(AND(ISNUMBER(' + L(R[3]) + r + '),' + L(R[3]) + r + '>0),IF(ISNUMBER(' + L(R[4]) + r + '),' + L(R[4]) + r + ',0)/' + L(R[3]) + r + '*100,"")');
    for (i = 0; i < N; i++) {
      var w = '$' + L(pc[i]) + '$7', cA = pjKumAgr(a, 'actual', mg[i]), tagPA = '((' + T5 + '="P")+(' + T5 + '="A"))';
      cell(r, HB1 + i, sB, 'f', cumP[i], cumExpr(r, 'P', w));
      cell(r, HB2 + i, sB, 'f', ok ? cumP[i] / planT * 100 : '', 'IF(AND(ISNUMBER(' + L(R[3]) + r + '),' + L(R[3]) + r + '>0),' + L(HB1 + i) + r + '/' + L(R[3]) + r + '*100,"")');
      cell(r, HB3 + i, sB, 'f', (adaA && now && mg[i] <= now && ok) ? cA / planT * 100 : '', 'IF(AND(' + '$' + L(H0) + '$3=1,' + w + '<=' + NOW + ',ISNUMBER(' + L(R[3]) + r + '),' + L(R[3]) + r + '>0),' + cumExpr(r, 'A', w) + '/' + L(R[3]) + r + '*100,"")');
      cell(r, HB4 + i, sB, 'f', st[i] ? st[i].charAt(1) : '', 'IF(OR(SUMPRODUCT(' + tagPA + '*(' + T6 + '<=' + w + ')*ISNUMBER(' + RW(r) + '))=0,SUMPRODUCT(' + tagPA + '*(' + T6 + '>=' + w + ')*ISNUMBER(' + RW(r) + '))=0),"",IF(' + w + '>' + NOW + ',"y",IF(AND($' + L(HAT) + r + '>=' + L(HB1 + i) + r + '-0.000000001,OR(' + L(HB1 + i) + r + '>0,ISNUMBER(' + L(ac[i]) + r + '))),"g",IF(ISNUMBER(' + L(ac[i]) + r + '),"m","y"))))');
    }
    grp.forEach(function (gr, gi) {
      var cp = pjCapAct(a, st, gr, mg, now), wa = '$' + L(pc[gr.i0 + gr.n - 1]) + '$7', rg = '$' + L(HB4 + gr.i0) + r + ':$' + L(HB4 + gr.i0 + gr.n - 1) + r, hs5 = '$' + L(HB5 + gi) + r;
      cell(r, HB5 + gi, sB, 'f', cp.s ? cp.s.charAt(1) : '', 'IF(COUNTIF(' + rg + ',"m")>0,"m",IF(COUNTIF(' + rg + ',"y")>0,"y",IF(COUNTIF(' + rg + ',"g")>0,"g","")))');
      cell(r, cap[gi], ST.s({b: 1, al: 'center', fmt: sRp, bR: MO}), 'f', cp.pct === null ? '' : cp.pct, 'IF(AND(' + hs5 + '<>"",' + L(cap[gi]) + '$7<=' + NOW + ',' + L(HB1 + gr.i0 + gr.n - 1) + r + '>0),IF(' + wa + '<' + NOW + ',' + cumExpr(r, 'A', wa) + ',$' + L(HAT) + r + ')/' + L(HB1 + gr.i0 + gr.n - 1) + r + '*100,"")');
    });
  });
  /* baris Overall */
  var adaAll = akt.some(function (x) { return (x.catatan || []).some(function (cc) { return cc.actual !== null && cc.actual !== undefined; }); }) ? 1 : 0;
  cell(3, H0, sB, 'f', adaAll, K ? 'IF(SUMPRODUCT((' + T5 + '="A")*ISNUMBER($' + pjXlCol(HM0) + '$' + r1 + ':$' + pjXlCol(HMe) + '$' + rL + '))>0,1,0)' : '0');
  cell(rOv, 1, sOvT, 't', 'Overall'); cell(rOv, 2, sOvT, 'b'); cell(rOv, 3, sOvT, 'b'); m('A' + rOv, 'C' + rOv); cell(rOv, 4, sOvN, 't', '100'); cell(rOv, 5, sOvN, 't', '%'); cell(rOv, 6, sOvL, 'b');
  var wk = ST.s({al: 'center', f: C.OW, fmt: sRp}), wkA = ST.s({al: 'center', f: C.OW, b: 1, fmt: sRp, bR: ['thin', C.WK]});
  for (i = 0; i < N; i++) {
    var rp = K ? rngs(HB2 + i, r1, rL) : '', ra = K ? rngs(HB3 + i, r1, rL) : '';
    var adaP = K ? 'COUNT($' + L(HPb + i) + '$' + r1 + ':$' + L(HPb + N - 1) + '$' + rL + ')>0' : 'FALSE';
    cell(rOv, HB2 + i, sB, 'f', kv.pl[i] === null ? '' : kv.pl[i], K ? 'IF(OR(COUNT(' + rp + ')=0,NOT(' + adaP + ')),"",AVERAGE(' + rp + '))' : '""');
    cell(rOv, HB3 + i, sB, 'f', kv.ac[i] === null ? '' : kv.ac[i], K ? 'IF(OR(COUNT(' + ra + ')=0,NOT(' + adaP + ')),"",AVERAGE(' + ra + '))' : '""');
    cell(rOv, pc[i], wk, 'f', kv.pl[i] === null ? '' : kv.pl[i], L(HB2 + i) + rOv);
    cell(rOv, ac[i], wkA, 'f', kv.ac[i] === null ? '' : kv.ac[i], L(HB3 + i) + rOv);
  }
  var pr = n.progress || {};
  grp.forEach(function (gr, gi) {
    var o2 = pjCapOv(kv, gr), la = gr.i0 + gr.n - 1, rg2 = '$' + L(HB2 + gr.i0) + '$' + rOv + ':$' + L(HB2 + la) + '$' + rOv, rg3 = '$' + L(HB3 + gr.i0) + '$' + rOv + ':$' + L(HB3 + la) + '$' + rOv;
    cell(rOv, cap[gi], ST.s({b: 1, al: 'center', fmt: sRp, f: C.OV, bR: MO}), 'f', o2.r === null ? '' : o2.r, 'IF(AND(COUNT(' + rg2 + ')>0,COUNT(' + rg3 + ')>0),IF(LOOKUP(9.99E+307,' + rg2 + ')>0,LOOKUP(9.99E+307,' + rg3 + ')/LOOKUP(9.99E+307,' + rg2 + ')*100,""),"")');
  });
  var hsR = K ? rngs(HHS, r1, rL) : '', hoR = K ? rngs(HHO, r1, rL) : '', sOP = ST.s({b: 1, al: 'center', f: C.PGVO, fmt: sPct});
  cell(rOv, R[0], sOP, 'f', pr.sampai_minggu_ini === null || pr.sampai_minggu_ini === undefined ? 'N/A' : pr.sampai_minggu_ini, K ? 'IF(COUNT(' + hsR + ')=0,"N/A",ROUND(AVERAGE(' + hsR + '),1))' : '"N/A"');
  cell(rOv, R[1], sOP, 'b'); cell(rOv, R[2], sOP, 'b'); m(L(R[0]) + rOv, L(R[2]) + rOv);
  cell(rOv, R[3], sOP, 'f', pr.overall === null || pr.overall === undefined ? 'N/A' : pr.overall, K ? 'IF(COUNT(' + hoR + ')=0,"N/A",ROUND(AVERAGE(' + hoR + '),1))' : '"N/A"');
  cell(rOv, R[4], sOP, 'b'); cell(rOv, R[5], sOP, 'b'); m(L(R[3]) + rOv, L(R[5]) + rOv);
  var lr = rL + 6;
  /* legenda warna (seperti PNG/PDF) */
  var polos = {bL: ['none', C.BG], bR: ['none', C.BG], bT: ['none', C.BG], bB: ['none', C.BG]};
  [[tt('Timeline Project'), GTL], [tt('Minggu ini'), '#E7E2FB'], [tt('Rencana'), C.ST.sy[0]], [tt('Dikerjakan, belum tercapai'), C.ST.sm[0]], [tt('Tercapai'), C.ST.sg[0]]].forEach(function (x, j) {
    cell(rL + 2 + j, 2, ST.s({f: x[1], bL: BD, bR: BD, bT: BD, bB: BD}), 'b'); cell(rL + 2 + j, 3, ST.s(mix({c: C.T}, polos)), 't', x[0]);
  });
  /* conditional formatting */
  var dG = ST.d(C.ST.sg[0], C.ST.sg[1]), dY = ST.d(C.ST.sy[0], C.ST.sy[1]), dM = ST.d(C.ST.sm[0], C.ST.sm[1]), dB = ST.d(C.ST.sb[0], C.ST.sb[1]), dNow = ST.d('#E7E2FB', C.NOW, true), dBd = ST.d(null, null, false, C.NOW), pri = 1;
  var rule = function (f, dxf) { return '<cfRule type="expression" dxfId="' + dxf + '" priority="' + (pri++) + '"><formula>' + pjXlEsc(f) + '</formula></cfRule>'; };
  if (K && N) {
    var A1 = 'G' + r1, hb4 = '$' + L(HB4) + r1 + ':$' + L(HB4 + N - 1) + r1, hb5 = '$' + L(HB5) + r1 + ':$' + L(HB5 + G - 1) + r1;
    var sx = 'IF(G$5>0,INDEX(' + hb4 + ',G$5),IF(G$5<0,INDEX(' + hb5 + ',-G$5),""))';
    cf.push('<conditionalFormatting sqref="G' + r1 + ':' + X + rL + '">' + rule(sx + '="m"', dM) + rule(sx + '="y"', dY) + rule(sx + '="g"', dG) + '</conditionalFormatting>');
    cf.push('<conditionalFormatting sqref="G9:' + X + '10">' + rule('AND(G$6="P",G$7=' + NOW + ')', dNow) + '</conditionalFormatting>');
    cf.push('<conditionalFormatting sqref="G' + rOv + ':' + X + rL + '">' + rule('AND(G$6="P",G$7=' + NOW + ')', dBd) + '</conditionalFormatting>');
  }
  var pctRules = function (a1) { return rule('AND(ISNUMBER(' + a1 + '),' + a1 + '<=50)', dM) + rule('AND(ISNUMBER(' + a1 + '),' + a1 + '>50,' + a1 + '<80)', dY) + rule('AND(ISNUMBER(' + a1 + '),' + a1 + '>=80,' + a1 + '<=100)', dG) + rule('AND(ISNUMBER(' + a1 + '),' + a1 + '>100)', dB); };
  if (K) {
    [R[2], R[5]].forEach(function (c) { cf.push('<conditionalFormatting sqref="' + L(c) + r1 + ':' + L(c) + rL + '">' + pctRules(L(c) + r1) + '</conditionalFormatting>'); });
    [R[0], R[3]].forEach(function (c) { cf.push('<conditionalFormatting sqref="' + L(c) + rOv + '">' + pctRules(L(c) + rOv) + '</conditionalFormatting>'); });
    grp.forEach(function (gr, gi) { cf.push('<conditionalFormatting sqref="' + L(cap[gi]) + rOv + '">' + pctRules(L(cap[gi]) + rOv) + '</conditionalFormatting>'); });
  }
  /* kolom */
  var wAct = 30; akt.forEach(function (a) { wAct = Math.max(wAct, Math.min(60, Math.ceil(String(a.nama).length * 1.15) + 3)); });
  var cols = [], ca = function (a, b, wd, ex) { cols.push('<col min="' + a + '" max="' + b + '" width="' + wd + '" customWidth="1"' + (ex || '') + '/>'); };
  var wKat = 14; akt.forEach(function (a) { wKat = Math.max(wKat, Math.min(26, Math.ceil(String(a.category || '').length * 1.2) + 2)); });
  ca(1, 1, wKat); ca(2, 2, 5); ca(3, 3, wAct); ca(4, 4, 9); ca(5, 5, 12); ca(6, 6, 13);
  grp.forEach(function (gr, gi) {
    var c0 = pc[gr.i0], c1 = ac[gr.i0 + gr.n - 1];
    ca(c0, c1, 8.5, ' outlineLevel="1"' + (gr.buka ? '' : ' hidden="1"')); ca(cap[gi], cap[gi], 11, gr.buka ? '' : ' collapsed="1"');
  });
  ca(R[0], R[5], 9.5); ca(R[5] + 1, lastCol, 8, ' hidden="1"');
  /* baris */
  var rk = Object.keys(rows).map(Number).sort(function (x, y) { return x - y; });
  var sd = rk.map(function (rr) { return '<row r="' + rr + '"' + (hid[rr] ? ' hidden="1"' : '') + (rr === 1 ? ' ht="26" customHeight="1"' : rr === 8 ? ' ht="20" customHeight="1"' : (rr === 2 || rr === 3) ? ' ht="' + 18 * Math.max(1, Math.ceil((info[rr - 2][1].length + 2) / ((wAct + 34) * 0.95))) + '" customHeight="1"' : (rr === 4 || rr === 9 || rr === 10) ? ' ht="18" customHeight="1"' : '') + '>' + Object.keys(rows[rr]).map(Number).sort(function (x, y) { return x - y; }).map(function (cc) { return rows[rr][cc]; }).join('') + '</row>'; }).join('');
  var dv = K ? '<dataValidations count="1"><dataValidation type="list" allowBlank="0" showErrorMessage="1" showInputMessage="1" promptTitle="Jenis angka" prompt="' + pjXlEsc((tt('Mingguan') + ': ' + tt('isi hanya yang dikerjakan pada minggu itu; total = jumlah semua minggu (contoh 20, 30, 25 → total 75).') + ' ' + tt('Kumulatif') + ': ' + tt('isi nilai total yang sudah tercapai sampai minggu itu; tidak boleh turun (contoh 20, 50, 75 → total 75).')).slice(0, 255)) + '" errorTitle="Jenis" error="' + pjXlEsc(tt('Pilih Mingguan atau Kumulatif')) + '." sqref="F' + r1 + ':F' + rL + '"><formula1>"' + tt('Mingguan') + ',' + tt('Kumulatif') + '"</formula1></dataValidation></dataValidations>' : '';
  var sh = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><outlinePr summaryRight="1"/><pageSetUpPr fitToPage="1"/></sheetPr><dimension ref="A1:' + L(lastCol) + lr + '"/>' +
    '<sheetViews><sheetView showGridLines="0" workbookViewId="0"><pane xSplit="6" ySplit="10" topLeftCell="G11" activePane="bottomRight" state="frozen"/><selection pane="bottomRight" activeCell="G11" sqref="G11"/></sheetView></sheetViews>' +
    '<sheetFormatPr defaultRowHeight="15" outlineLevelCol="1"/><cols>' + cols.join('') + '</cols><sheetData>' + sd + '</sheetData>' +
    '<mergeCells count="' + merges.length + '">' + merges.map(function (x) { return '<mergeCell ref="' + x + '"/>'; }).join('') + '</mergeCells>' + cf.join('') + dv +
    '<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>';
  var ns = 'http://schemas.openxmlformats.org/', F = {};
  F['[Content_Types].xml'] = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>';
  F['_rels/.rels'] = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="' + ns + 'officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>';
  F['xl/workbook.xml'] = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="' + ns + 'officeDocument/2006/relationships"><bookViews><workbookView xWindow="0" yWindow="0" windowWidth="28800" windowHeight="15000"/></bookViews><sheets><sheet name="Gantt" sheetId="1" r:id="rId1"/></sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>';
  F['xl/_rels/workbook.xml.rels'] = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="' + ns + 'officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="' + ns + 'officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>';
  F['xl/styles.xml'] = ST.xml(); F['xl/worksheets/sheet1.xml'] = sh;
  return F;
}
var PJ_XL_CRC = null;
function pjXlCrc(u) {
  if (!PJ_XL_CRC) { PJ_XL_CRC = []; for (var n = 0, c, k; n < 256; n++) { c = n; for (k = 0; k < 8; k++) { c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); } PJ_XL_CRC[n] = c >>> 0; } }
  var c2 = 0xFFFFFFFF, i; for (i = 0; i < u.length; i++) { c2 = PJ_XL_CRC[(c2 ^ u[i]) & 255] ^ (c2 >>> 8); } return (c2 ^ 0xFFFFFFFF) >>> 0;
}
function pjXlZip(F) {
  var te = new TextEncoder(), nm = Object.keys(F), parts = [], cen = [], off = 0, dt = new Date(), tm = (dt.getHours() << 11) | (dt.getMinutes() << 5) | (dt.getSeconds() >> 1), dd = ((dt.getFullYear() - 1980) << 9) | ((dt.getMonth() + 1) << 5) | dt.getDate();
  nm.forEach(function (k) {
    var nb = te.encode(k), db = te.encode(F[k]), crc = pjXlCrc(db), h = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint16(10, tm, true); h.setUint16(12, dd, true); h.setUint32(14, crc, true); h.setUint32(18, db.length, true); h.setUint32(22, db.length, true); h.setUint16(26, nb.length, true); h.setUint16(28, 0, true);
    parts.push(new Uint8Array(h.buffer), nb, db);
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true); c.setUint16(12, tm, true); c.setUint16(14, dd, true); c.setUint32(16, crc, true); c.setUint32(20, db.length, true); c.setUint32(24, db.length, true); c.setUint16(28, nb.length, true); c.setUint32(42, off, true);
    cen.push(new Uint8Array(c.buffer), nb); off += 30 + nb.length + db.length;
  });
  var cl = 0; cen.forEach(function (x) { cl += x.length; });
  var e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, nm.length, true); e.setUint16(10, nm.length, true); e.setUint32(12, cl, true); e.setUint32(16, off, true);
  return new Blob(parts.concat(cen, [new Uint8Array(e.buffer)]), {type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
/* menu ... per Activity */
function pjMenuTutup() { var m = el('pjMenu'); if (m) { m.remove(); } document.removeEventListener('click', pjMenuTutup); document.removeEventListener('keydown', pjMenuKey); window.removeEventListener('resize', pjMenuTutup); }
function pjMenuKey(e) { if (e.key === 'Escape') { pjMenuTutup(); } }
/* pop up tabel Gantt yang dapat disunting seperti sel Excel: Update Progress (Plan dan Act. sekaligus) */
async function pjGridBuka() {
  var n0 = PJ.ren; if (!n0 || !n0.bisa_ubah) { return; }
  PJ.ketukan = uuid(); PJ.gr = {ekstra: 0, ed: {}, n: n0};
  pjGridGambar(true); pjGridLebar();   // langsung tampil dari data Gantt yang sudah ada; penyegaran senyap di latar
  var r = await ambil('proyek_rencana', {project_id: PJ.id}, {langsung: true, senyap: true}); if (!el('dlg') || !PJ.gr || !document.querySelector('#dlg .pj-ge')) { return; }   // senyap: penyegaran latar tidak memutar tombol
  if (r.kode_hasil !== 'OK' || JSON.stringify(r.data) === JSON.stringify(PJ.gr.n)) { return; }
  var ak = document.activeElement, fr = ak && ak.classList && ak.classList.contains('pj-gi') ? [ak.getAttribute('data-r'), ak.getAttribute('data-c')] : null;
  pjGridSimpanEd(); PJ.ren = r.data; PJ.gr.n = r.data; pjRenGambar(); pjGridGambar(false);
  if (fr) { var f = document.querySelector('#dlg .pj-gi[data-r="' + fr[0] + '"][data-c="' + fr[1] + '"]'); if (f && !f.disabled) { f.focus(); } }
}
function pjGridLebar() { var d = el('dlg'); if (d) { d.classList.add('pj-lebar'); } }
function pjGridSimpanEd() { var G = PJ.gr; G.ed = {}; Array.prototype.forEach.call(document.querySelectorAll('#dlg .pj-gi'), function (i) { if (i.value.trim().replace(',', '.') !== i.getAttribute('data-o')) { G.ed[i.getAttribute('data-a') + '|' + i.getAttribute('data-m') + '|' + i.getAttribute('data-k')] = i.value; } }); }
function pjGridGambar(awal) {
  var G = PJ.gr, n = G.n, akt = pjAktifUrut(n), mg = pjMingguDaftar(n, G.ekstra), bulan = pjBulanGrup(mg), hue = pjPetaHue(akt), now = n.minggu_ini, MC = pjMgCls(mg), ML = pjMLabel(mg);
  G.mg = mg;
  var th2 = bulan.map(function (b) { return '<th colspan="' + b.n * 2 + '" class="bln be"><span class="bt">' + esc(b.t) + '</span></th>'; }).join('');
  var th3 = mg.map(function (m, i) { var e = pjIsoMs(pjMs(m) + 6 * 86400000); return '<th colspan="2" class="mg ' + MC[i] + (m === now ? ' now' : '') + '" title="' + esc(pjTglK(m) + ' – ' + pjTglK(e)) + '">' + esc(ML[i]) + '</th>'; }).join('');
  var th4 = mg.map(function (m, i) { return '<th class="pa' + (m === now ? ' now' : '') + '">Plan</th><th class="pa ' + MC[i] + (m > now ? ' off' : '') + '">Act.</th>'; }).join('');
  var baris = akt.map(function (a, r) {
    var p = pjPetaCatatan(a), u = (a.satuan ? ' <span class="m">(' + esc(a.satuan) + ')</span>' : '') + ' <span class="pj-jn" tabindex="0" title="' + esc(pjJenisTip(a.agregasi)) + '">' + esc(tt(PJ_AGR[a.agregasi] || a.agregasi)) + '</span>';
    return '<tr style="--h:' + hue[a.category_id] + ';--i:' + r + '" data-a="' + esc(a.id) + '" data-g="' + esc(a.agregasi) + '"><td class="s1 ak" title="' + esc(a.category || '') + '"><span>' + (r + 1) + '. ' + esc(a.nama) + u + '</span></td><td class="s2 tot tp">–</td><td class="s3 tot ta">–</td>' +
      mg.map(function (m, c) {
        var cc = p[m] || {};
        return ['plan', 'actual'].map(function (kd, j) {
          var v = cc[kd], o = (v === null || v === undefined) ? '' : String(v), tk = a.id + '|' + m + '|' + kd, tampil = G.ed[tk] !== undefined ? G.ed[tk] : o, mati = kd === 'actual' && m > now;
          return '<td class="gi' + (m === now && j === 0 ? ' now' : '') + (mati ? ' off' : '') + (j === 0 ? ' pl' : ' ac ' + MC[c]) + '"><input class="pj-gi' + (tampil !== o ? ' ub' : '') + '" inputmode="decimal" autocomplete="off" data-r="' + r + '" data-c="' + (c * 2 + j) + '" data-k="' + kd + '" data-a="' + esc(a.id) + '" data-m="' + m + '" data-o="' + esc(o) + '" value="' + esc(tampil) + '"' + (mati ? ' disabled' : '') + ' aria-label="' + esc(a.nama + ' ' + pjTglK(m) + ' ' + (j ? 'Actual' : 'Plan')) + '"></td>';
        }).join('');
      }).join('') + '</tr>';
  }).join('');
  var h = '<h3>Update Progress</h3><p class="m" style="margin:0 0 8px">' + esc(tt('Isi Plan (boleh sampai minggu ke depan) dan Act. (sampai minggu ini) langsung di sel. Gunakan panah, Enter, atau Tab untuk berpindah sel; tempel (paste) dari Excel didukung.')) + '</p>' +
    '<div class="pj-gww"><table class="pj-gx pj-ge"><colgroup><col class="e1"><col class="e2"><col class="e2">' + mg.map(function () { return '<col class="ep"><col class="ep">'; }).join('') + '</colgroup><thead><tr><th class="s1" rowspan="3">Activity</th><th class="s2" rowspan="3">Total Plan</th><th class="s3" rowspan="3">Total Act.</th>' + th2 + '</tr><tr>' + th3 + '</tr><tr>' + th4 + '</tr></thead><tbody>' + baris + '</tbody></table></div>' +
    '<div class="pj-gb2"><button type="button" class="s" onclick="pjGridMinggu()">+ ' + esc(tt('Tambah minggu')) + '</button><span class="m" id="pjGCt"></span></div><div id="pjAlW"></div><div class="galat" id="pjGalat" role="alert"></div>' +
    '<button id="pjKirim" onclick="pjGridKirim()">' + esc(tt('Simpan')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>';
  var w0 = document.querySelector('#dlg .pj-gww'), sx = w0 ? w0.scrollLeft : 0, sy = w0 ? w0.scrollTop : 0;
  dlg(h); pjGridLebar();
  var t = document.querySelector('#dlg .pj-ge'); if (t) { t.addEventListener('keydown', pjGridKey); t.addEventListener('input', pjGridHitung); t.addEventListener('paste', pjGridTempel); t.addEventListener('focusin', function (e) { if (e.target.classList && e.target.classList.contains('pj-gi')) { e.target.select(); } }); }
  var w = document.querySelector('#dlg .pj-gww'); if (w) { if (awal) { var ini = w.querySelector('th.mg.now'); w.scrollLeft = ini ? Math.max(0, ini.offsetLeft - 300) : 0; } else { w.scrollLeft = sx; w.scrollTop = sy; } }
  pjGridHitung();
  if (awal) { var f = document.querySelector('#dlg .pj-gi:not([disabled])'); if (f) { try { f.focus({preventScroll: true}); } catch (e) { f.focus(); } } }
}
function pjGridNum(s) { var t = String(s).trim().replace(',', '.'); if (t === '') { return null; } var x = Number(t); return isFinite(x) ? x : NaN; }
function pjGridHitung() {
  var rows = document.querySelectorAll('#dlg .pj-ge tbody tr'), ub = 0;
  var GR = PJ.gr, mgG = (GR && GR.mg) || [], nowG = GR && GR.n ? GR.n.minggu_ini : '';
  Array.prototype.forEach.call(rows, function (r) {
    var T = {plan: {j: 0, a: null, d: false}, actual: {j: 0, a: null, d: false}}, cat = {};
    Array.prototype.forEach.call(r.querySelectorAll('.pj-gi'), function (i) {
      var v = pjGridNum(i.value), mm = i.getAttribute('data-m'); if (v !== null && !isNaN(v)) { (cat[mm] = cat[mm] || {minggu: mm})[i.getAttribute('data-k')] = v; }
      var beda = i.value.trim().replace(',', '.') !== i.getAttribute('data-o'), o = T[i.getAttribute('data-k')]; i.classList.toggle('ub', beda); i.classList.toggle('salah', v !== null && isNaN(v)); if (beda) { ub++; }
      if (v !== null && !isNaN(v)) { o.j += v; o.a = v; o.d = true; }
    });
    var cum = r.getAttribute('data-g') === 'CUMULATIVE', fm = function (o) { var tv = cum ? o.a : (o.d ? o.j : null); return tv === null ? '–' : pjAng(Math.round(tv * 100) / 100); };
    var a = r.querySelector('.tp'), b = r.querySelector('.ta'); if (a) { a.textContent = fm(T.plan); } if (b) { b.textContent = fm(T.actual); }
    var stw = pjStatusMinggu({agregasi: r.getAttribute('data-g'), catatan: Object.keys(cat).map(function (k) { return cat[k]; })}, mgG, nowG);   // warna sel sama dengan Gantt: hijau tercapai, merah dikerjakan belum tercapai, kuning rencana
    Array.prototype.forEach.call(r.querySelectorAll('.pj-gi'), function (i) {
      var td = i.parentNode, q = mgG.indexOf(i.getAttribute('data-m')), sc = q >= 0 ? stw[q] : '', vv = pjGridNum(i.value);
      td.classList.toggle('sg', sc === 'sg'); td.classList.toggle('sm', sc === 'sm'); td.classList.toggle('sy', sc === 'sy'); td.classList.toggle('v', vv !== null && !isNaN(vv));
    });
  });
  var c = el('pjGCt'); if (c) { c.textContent = ub ? ub + ' ' + tt('sel diubah') : ''; }
}
function pjGridKey(ev) {
  var t = ev.target; if (!t.classList || !t.classList.contains('pj-gi')) { return; }
  var r = +t.getAttribute('data-r'), c = +t.getAttribute('data-c'), dr = 0, dc = 0, k = ev.key;
  if (k === 'ArrowDown' || (k === 'Enter' && !ev.shiftKey)) { dr = 1; } else if (k === 'ArrowUp' || (k === 'Enter' && ev.shiftKey)) { dr = -1; }
  else if (k === 'ArrowRight' && t.selectionStart === t.value.length && t.selectionEnd === t.value.length) { dc = 1; } else if (k === 'ArrowLeft' && t.selectionStart === 0 && t.selectionEnd === 0) { dc = -1; } else { return; }
  ev.preventDefault(); var s = document.querySelector('#dlg .pj-gi[data-r="' + (r + dr) + '"][data-c="' + (c + dc) + '"]');
  if (s && !s.disabled) { s.focus(); } else if (dc) { var j = c + dc, x; while ((x = document.querySelector('#dlg .pj-gi[data-r="' + r + '"][data-c="' + (j += dc) + '"]')) && x.disabled) { } if (x) { x.focus(); } }
}
function pjGridTempel(ev) {
  var t = ev.target; if (!t.classList || !t.classList.contains('pj-gi')) { return; }
  var tx = (ev.clipboardData || window.clipboardData).getData('text'); if (!/[\t\n]/.test(tx.replace(/\n$/, ''))) { return; }
  ev.preventDefault(); var r0 = +t.getAttribute('data-r'), c0 = +t.getAttribute('data-c');
  tx.replace(/\r/g, '').replace(/\n$/, '').split('\n').forEach(function (b, i) { b.split('\t').forEach(function (v, j) { var s = document.querySelector('#dlg .pj-gi[data-r="' + (r0 + i) + '"][data-c="' + (c0 + j) + '"]'); if (s && !s.disabled) { s.value = v.trim(); } }); });
  pjGridHitung();
}
function pjGridMinggu() { pjGridSimpanEd(); var G = PJ.gr; G.ekstra += 1; pjGridGambar(false); var w = document.querySelector('#dlg .pj-gww'); if (w) { w.scrollTo ? w.scrollTo({left: w.scrollWidth, behavior: 'smooth'}) : (w.scrollLeft = w.scrollWidth); } }
async function pjGridKirim() {
  var G = PJ.gr, g = el('pjGalat'), b = el('pjKirim'), alasan = el('pjAlasan'); g.textContent = '';
  var per = {}, urut = [], salah = null;
  Array.prototype.forEach.call(document.querySelectorAll('#dlg .pj-gi:not([disabled])'), function (i) {
    var v = i.value.trim().replace(',', '.'); if (v === i.getAttribute('data-o')) { return; }
    if (v !== '' && isNaN(Number(v))) { salah = salah || i; return; }
    var a = i.getAttribute('data-a'), m = i.getAttribute('data-m'); if (!per[a]) { per[a] = {}; urut.push(a); }
    var o = per[a][m] || (per[a][m] = {minggu: m}); o[i.getAttribute('data-k')] = v;
  });
  if (salah) { g.textContent = tt('Angka tidak valid: gunakan bilangan 0 atau lebih.'); salah.focus(); return; }
  if (!urut.length) { g.textContent = tt('Belum ada perubahan untuk disimpan.'); return; }
  b.disabled = true; b.textContent = tt('Menyimpan…');
  if (G.n.status !== 'READY_FOR_COMPLETION') {   // jalur cepat: semua Activity dalam satu permintaan; hasil terbaru ikut dikirim balik
    var rb = await tulisAman('proyek_catatan_simpan_banyak', {project_id: PJ.id, perubahan: urut.map(function (id) { return {activity_id: id, catatan: Object.keys(per[id]).sort().map(function (m) { return per[id][m]; })}; }), kode_ketukan: uuid()});
    if (rb.kode_hasil === 'OK' || rb.kode_hasil === 'SUDAH_TERCATAT') {
      if (rb.data && rb.data.rencana) { CA[caKunci('proyek_rencana', {project_id: PJ.id})] = {r: {kode_hasil: 'OK', data: rb.data.rencana}, t: Date.now(), a: 'proyek_rencana'}; }
      tutupDlg(); pjSesudah('proyek_catatan_simpan_banyak', {project_id: PJ.id}, rb); return;
    }
    b.disabled = false; b.textContent = tt('Simpan'); pjGridHitung(); g.textContent = pesanHasil(rb).teks; return;
  }
  for (var k = 0; k < urut.length; k++) {
    var id = urut[k], a = (G.n.aktivitas || []).filter(function (x) { return x.id === id; })[0], daftar = Object.keys(per[id]).sort().map(function (m) { return per[id][m]; }), d = {project_id: PJ.id, activity_id: id, catatan: daftar, kode_ketukan: uuid()};
    if (alasan && alasan.value.trim()) { d.alasan = alasan.value.trim(); }
    var r = await tulisAman('proyek_catatan_simpan', d);
    if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') {
      Array.prototype.forEach.call(document.querySelectorAll('#dlg .pj-gi[data-a="' + id + '"]'), function (i) { i.setAttribute('data-o', i.value.trim().replace(',', '.')); });
      continue;
    }
    b.disabled = false; b.textContent = tt('Simpan'); pjGridHitung();
    g.textContent = (a ? a.nama + ': ' : '') + pesanHasil(r).teks + (k ? ' ' + tt('(Activity sebelumnya sudah tersimpan.)') : '');
    if (r.data && r.data.perlu_alasan && !el('pjAlasan')) { el('pjAlW').innerHTML = '<label for="pjAlasan">' + esc(tt('Alasan')) + ' <span>*</span></label><textarea id="pjAlasan" rows="2" maxlength="200"></textarea>'; }
    return;
  }
  tutupDlg(); pjSesudah('proyek_catatan_simpan', {project_id: PJ.id}, r);
}

/* menu ... per Activity */
function pjBlFmt(t) { var q = String(t || '').split('|'); return q.length === 2 && q[0] && q[1] ? pjTglK(q[0]) + ' ' + q[0].slice(0, 4) + ' → ' + pjTglK(q[1]) + ' ' + q[1].slice(0, 4) : '–'; }
async function pjUrut(id, arah) {
  var r = await tulisAman('proyek_activity_urut', {project_id: PJ.id, activity_id: id, arah: arah, kode_ketukan: uuid()});
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { pjSesudah('proyek_activity_urut', {project_id: PJ.id}, r); return; }
  dlg('<h3>' + esc(tt('Urutan tidak dapat diubah')) + '</h3><p>' + esc(pesanHasil(r).teks) + '</p><button onclick="tutupDlg()">OK</button>');
}
/* revisi Timeline Project setelah Project berjalan */
function pjRevBuka() {
  var n = PJ.ren, b = n.baseline || {}, pem = (n.baseline_info || {}).peran === 'PEMILIK'; PJ.bl = {mulai: b.mulai || '', selesai: b.selesai || ''}; PJ.ketukan = uuid();
  dlg('<h3>' + esc(tt(pem ? 'Revisi Timeline Project' : 'Ajukan revisi Timeline Project')) + '</h3><p class="m">' + esc(tt(pem ? 'Project sudah berjalan. Revisi berlaku langsung dan tercatat beserta alasannya. Plan dan Actual yang sudah terisi tidak berubah.' : 'Project sudah berjalan. Pengajuan baru berlaku setelah Staff pemilik menyetujui. Plan dan Actual yang sudah terisi tidak berubah.')) + '</p>' +
    '<p class="m">' + esc(tt('Timeline Project saat ini')) + ': ' + esc(pjBlFmt(b.mulai ? b.mulai + '|' + b.selesai : '')) + '. ' + esc(tt('Tanggal mulai baru tidak boleh melewati minggu pertama yang sudah berisi Actual.')) + '</p>' +
    '<label>' + esc(tt('Periode')) + ' <span>*</span></label><button type="button" class="pj-tb" id="pjBlR" onclick="pjBlPilih()"></button>' +
    '<label for="pjAlasan">' + esc(tt('Alasan')) + ' <span>*</span></label><textarea id="pjAlasan" rows="3" maxlength="300"></textarea>' +
    '<div class="galat" id="pjGalat" role="alert"></div><button id="pjKirim" onclick="pjRevKirim()">' + esc(tt(pem ? 'Simpan revisi' : 'Kirim pengajuan')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
  pjBlTampil();
}
function pjRevKirim() {
  var g = el('pjGalat'), al = el('pjAlasan').value.trim();
  if (!PJ.bl.mulai || !PJ.bl.selesai) { g.textContent = tt('Tanggal mulai dan selesai wajib diisi.'); return; }
  if (PJ.bl.selesai < PJ.bl.mulai) { g.textContent = tt('Tanggal selesai tidak boleh sebelum tanggal mulai.'); return; }
  if (!al) { g.textContent = tt('Alasan wajib diisi.'); return; }
  pjTulisTim('proyek_baseline_revisi', {mulai: PJ.bl.mulai, selesai: PJ.bl.selesai, alasan: al});
}
function pjRevSetujuBuka() {
  var n = PJ.ren, m = (n.baseline_info || {}).menunggu; if (!m) { return; } PJ.ketukan = uuid();
  dlg('<h3>' + esc(tt('Setujui revisi Timeline Project?')) + '</h3><p>' + esc(pjBlFmt(n.baseline ? n.baseline.mulai + '|' + n.baseline.selesai : '')) + ' → <b>' + esc(pjBlFmt(m.mulai + '|' + m.selesai)) + '</b></p><p class="m">' + esc(m.oleh_nama || '') + ' · ' + esc(tt('Alasan')) + ': ' + esc(m.alasan) + '</p>' +
    '<div class="galat" id="pjGalat" role="alert"></div><button id="pjKirim" onclick="pjTulisTim(\'proyek_baseline_putuskan\',{putusan:\'SETUJU\'})">' + esc(tt('Setujui')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
}
function pjRevTolakBuka() { pjDlgAlasan(tt('Tolak revisi Timeline Project'), tt('Tulis alasan penolakan untuk Leader.'), tt('Tolak'), "pjTulisTim('proyek_baseline_putuskan',{putusan:'TOLAK',catatan:el('pjAlasan').value.trim()})", true); }
function pjRevTarikBuka() {
  PJ.ketukan = uuid();
  dlg('<h3>' + esc(tt('Tarik pengajuan?')) + '</h3><p class="m">' + esc(tt('Pengajuan revisi Timeline Project akan dibatalkan.')) + '</p><div class="galat" id="pjGalat" role="alert"></div><button id="pjKirim" onclick="pjTulisTim(\'proyek_baseline_tarik\',{})">' + esc(tt('Tarik pengajuan')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
}
/* impor Activity dari CSV */
var PJ_IM_CONTOH = [['Rancangan Percobaan', 'Penyusunan rancangan dan metode penelitian', '%', 'INCREMENTAL'], ['Pelaksanaan', 'Pengambilan sampel', 'Sampel', 'CUMULATIVE'], ['Pelaporan', 'Penyusunan laporan akhir penelitian', 'Dokumen', 'INCREMENTAL']];
function pjCsvSel(x) { x = String(x == null ? '' : x); return /[;,"\r\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; }
function pjImTemplat() {
  var L = ['#TEMPS - Template impor Activity Project', '#Isi baris Activity di bawah judul kolom. Baris berawalan tanda # diabaikan. Hapus baris contoh yang tidak diperlukan.', '#Kategori    : kelompok pekerjaan, mis. Persiapan Lokasi. Kategori yang belum ada dibuat otomatis. Wajib.',
    '#Activity    : nama pekerjaan. Wajib, maksimal 80 karakter, tidak boleh sama dengan Activity lain di Project ini.', '#Satuan      : satuan hitung, mis. Sampel, Unit, Dokumen, %. Boleh kosong, maksimal 30 karakter.',
    '#Jenis angka : isi Mingguan atau Kumulatif. Kosong dianggap Mingguan.', '#   Mingguan  = pada tiap minggu isi hanya yang dikerjakan minggu itu; total = jumlah semua minggu. Contoh 20, 30, 25 -> total 75.',
    '#   Kumulatif = pada tiap minggu isi nilai total yang sudah tercapai sampai minggu itu (tidak boleh turun). Contoh 20, 50, 75 -> total 75.', '#Plan dan Actual per minggu diisi di aplikasi (tombol Update Progress), bukan di berkas ini.',
    ['Kategori', 'Activity', 'Satuan', 'Jenis angka'].join(';')];
  PJ_IM_CONTOH.forEach(function (r) { L.push([r[0], r[1], r[2], r[3] === 'CUMULATIVE' ? 'Kumulatif' : 'Mingguan'].map(pjCsvSel).join(';')); });
  var b = new Blob(['﻿' + L.join('\r\n') + '\r\n'], {type: 'text/csv;charset=utf-8'}), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'TEMPS_Template_Impor_Activity.csv'; document.body.appendChild(a); a.click(); a.remove();
}
function pjCsvParse(t) {
  t = String(t || '').replace(/^﻿/, ''); var first = t.split(/\r?\n/).filter(function (l) { return l.trim() && l.trim().charAt(0) !== '#'; })[0] || '';
  var sep = [';', ',', '\t'].map(function (d) { return [d, first.split(d).length]; }).sort(function (a, b) { return b[1] - a[1]; })[0][0], rows = [], row = [], cur = '', q = false, i, c;
  for (i = 0; i < t.length; i++) {
    c = t.charAt(i);
    if (q) { if (c === '"') { if (t.charAt(i + 1) === '"') { cur += '"'; i++; } else { q = false; } } else { cur += c; } continue; }
    if (c === '"') { q = true; } else if (c === sep) { row.push(cur); cur = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && t.charAt(i + 1) === '\n') { i++; } row.push(cur); cur = ''; rows.push(row); row = []; } else { cur += c; }
  }
  if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
  return rows.filter(function (r) { var j = r.join('').trim(); return j && String(r[0]).trim().charAt(0) !== '#'; });
}
function pjImKunci(x) { return String(x || '').replace(/\s+/g, ' ').trim().toLowerCase(); }
function pjImBaca(teks) {
  var rows = pjCsvParse(teks), norm = function (x) { return pjImKunci(x).replace(/[^a-z ]/g, ''); }, h = (rows.shift() || []).map(norm), idx = function (ns) { for (var i = 0; i < h.length; i++) { if (ns.indexOf(h[i]) >= 0) { return i; } } return -1; };
  var ik = idx(['kategori', 'category']), ia = idx(['activity', 'nama', 'nama activity', 'detail kegiatan']), is = idx(['satuan', 'unit']), ij = idx(['jenis angka', 'jenis', 'agregasi']);
  if (ik < 0 || ia < 0) { return null; }
  return rows.map(function (r) { var j = ij >= 0 ? pjImKunci(r[ij]) : ''; return {kategori: String(r[ik] || '').replace(/\s+/g, ' ').trim(), nama: String(r[ia] || '').replace(/\s+/g, ' ').trim(), satuan: is >= 0 ? String(r[is] || '').replace(/\s+/g, ' ').trim() : '', agregasi: (j === 'kumulatif' || j === 'cumulative') ? 'CUMULATIVE' : (j === '' || j === 'mingguan' || j === 'incremental') ? 'INCREMENTAL' : 'X:' + j}; });
}
function pjImJarak(a, b) { var m = a.length, n = b.length, d = [], i, j; if (Math.abs(m - n) > 2) { return 9; } for (i = 0; i <= m; i++) { d[i] = [i]; } for (j = 1; j <= n; j++) { d[0][j] = j; } for (i = 1; i <= m; i++) { for (j = 1; j <= n; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1)); } } return d[m][n]; }
function pjImNormal(t) {   // cermin server (A_158): spasi rapi, huruf kapital per kata, singkatan 2-4 huruf dipertahankan
  t = String(t || '').replace(/\s+/g, ' ').trim(); var semua = !/[a-z]/.test(t);
  return t.replace(/[^\s\-\/]+/g, function (w) { if (/^[A-Z0-9&]{2,4}$/.test(w) && (!semua || /[&0-9]/.test(w))) { return w; } return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(); });
}
function pjImSembarang(t) {
  t = String(t || '').trim();
  if (t.length < 3) { return tt('Nama Kategori minimal 3 karakter'); }
  if (!/[A-Za-zÀ-ɏ]/.test(t)) { return tt('Nama Kategori harus memuat huruf'); }
  if (t.replace(/[A-Za-zÀ-ɏ0-9\s&]/g, '').length > t.length * 0.3) { return tt('Nama Kategori terlalu banyak simbol'); }
  if (/(.)\1{3,}/.test(t)) { return tt('Nama Kategori tidak wajar (karakter berulang)'); }
  return '';
}
function pjImToken(k) { return k.split(/[\s\-\/]+/).filter(function (x) { return x; }); }
function pjImMirip(nama) {   // kategori yang sudah ada (aktif dan nonaktif): salah ketik <= 2 huruf (nama pendek: 1) atau kata-katanya termuat dalam yang lain
  var k = pjImKunci(nama), tk = pjImToken(k), best = null, bs = 99, ren = PJ.ren || {};
  (ren.kategori_activity || []).map(function (c) { return c.nama; }).concat(ren.kategori_nonaktif || []).forEach(function (n) {
    var kn = pjImKunci(n); if (!kn || kn === k) { return; }
    var j = pjImJarak(k, kn), sk = j <= (Math.min(k.length, kn.length) <= 5 ? 1 : 2) ? j : 99;
    if (sk === 99) { var tn = pjImToken(kn), kc = tk.length <= tn.length ? tk : tn, bg = tk.length <= tn.length ? tn : tk;
      if (kc.length && kc.length < bg.length && bg.length - kc.length <= 2 && kc.every(function (w) { return bg.indexOf(w) >= 0; })) { sk = 3; } }
    if (sk < bs) { bs = sk; best = n; }
  });
  return best;
}
function pjImPakai(i) { var r = PJ.im.baris[i], m = pjImMirip(pjImNormal(r.kategori)); if (m) { r.kategori = m; } pjImPratinjau(); }
function pjImNilai() {
  var n = PJ.ren, ada = {}, kat = {}, mati = {}, hasil = [], konf = PJ.im.konf || (PJ.im.konf = {});
  (n.aktivitas || []).forEach(function (a) { ada[pjImKunci(a.nama)] = 1; }); (n.kategori_activity || []).forEach(function (k) { kat[pjImKunci(k.nama)] = 1; }); (n.kategori_nonaktif || []).forEach(function (k) { mati[pjImKunci(k)] = 1; });
  PJ.im.baris.forEach(function (r, i) {
    var st = {k: 'ok', t: ''}; r.no = i + 1;
    if (!r.nama) { st = {k: 'x', t: tt('Nama Activity kosong')}; } else if (!r.kategori) { st = {k: 'x', t: tt('Kategori kosong')}; } else if (r.nama.length > 80 || r.kategori.length > 80) { st = {k: 'x', t: tt('Maksimal 80 karakter')}; } else if (r.satuan.length > 30) { st = {k: 'x', t: tt('Satuan maksimal 30 karakter')}; }
    else if (String(r.agregasi).indexOf('X:') === 0) { st = {k: 'x', t: tt('Jenis angka harus Mingguan atau Kumulatif')}; }
    else if (ada[pjImKunci(r.nama)]) { st = {k: 'l', t: tt('Dilewati: nama sudah ada')}; }
    else {
      var kk = pjImKunci(r.kategori);
      if (mati[kk]) { st = {k: 'x', t: tt('Kategori sedang nonaktif. Pilih kategori lain atau minta Staff mengaktifkannya')}; }
      else if (kat[kk]) { ada[pjImKunci(r.nama)] = 1; }
      else {
        var sb = pjImSembarang(r.kategori);
        if (sb) { st = {k: 'x', t: sb}; }
        else {
          ada[pjImKunci(r.nama)] = 1; var nn = pjImNormal(r.kategori), kn = pjImKunci(nn), mir = pjImMirip(nn);
          st = {k: 'ok', t: '', baru: true, nama: nn, kn: kn};
          if (mir) { st.mirip = mir; st.aktif = !!kat[pjImKunci(mir)]; if (konf[kn]) { st.konf = true; } else { st.k = 'x'; } }
        }
      }
    }
    hasil.push(st);
  });
  return hasil;
}
function pjImKls(s) { return s.mirip && !s.konf ? 'm' : s.k; }
function pjImStatusHtml(s, i) {
  if (s.k === 'l' || (s.k === 'x' && !s.mirip)) { return esc(s.t); }
  var cb = s.mirip ? '<label class="pj-kf"><input type="checkbox"' + (s.konf ? ' checked' : '') + ' onchange="pjImKonf(' + i + ',this.checked)"> ' + esc(tt('Tetap buat kategori baru')) + '</label>' : '';
  if (s.mirip && !s.konf) { return '⚠ ' + esc(tt('Mirip dengan')) + ' “' + esc(s.mirip) + '” ' + (s.aktif ? '<button type="button" class="pj-pk" onclick="pjImPakai(' + i + ')">' + esc(tt('Pakai ini')) + '</button>' : '') + '<br>' + cb; }
  return '✓ ' + esc(tt(s.baru ? 'Kategori baru' : 'Siap')) + (s.baru ? ' “' + esc(s.nama) + '”' : '') + (s.konf ? '<br>' + cb : '');
}
function pjImKonf(i, v) { var s = pjImNilai()[i]; if (!s || !s.kn) { return; } PJ.im.konf[s.kn] = !!v; pjImSegar(); }
function pjImRingkas(st) {
  var ok = 0, lw = 0, x = 0, kb = {}, nk = 0, q = (PJ.ren && PJ.ren.kuota_kategori) || {maks_impor: 99, sisa_project: 99};
  st.forEach(function (s) { if (s.k === 'ok') { ok++; } else if (s.k === 'l') { lw++; } else { x++; } if (s.baru && s.kn && !kb[s.kn]) { kb[s.kn] = 1; nk++; } });
  var lebih = nk > Math.min(q.maks_impor, q.sisa_project), h = '<b>' + ok + '</b> ' + esc(tt('siap diimpor')) + (lw ? ' · ' + lw + ' ' + esc(tt('dilewati')) : '') + (x ? ' · <span class="st-x">' + x + ' ' + esc(tt('perlu diperbaiki')) + '</span>' : '');
  if (nk) { h += '<br>' + esc(tt('Kategori baru')) + ': <b>' + nk + '</b> / ' + q.maks_impor + ' ' + esc(tt('per impor')) + ' · ' + esc(tt('sisa jatah Project ini')) + ': ' + q.sisa_project; }
  if (lebih) { h += '<br><span class="st-x">' + esc(nk > q.maks_impor ? tt('Kategori baru terlalu banyak. Pakai kategori yang sudah ada, atau minta Staff menambah kategori.') : tt('Jatah kategori baru Project ini tidak cukup. Pakai kategori yang sudah ada, atau minta Staff menambah kategori.')) + '</span>'; }
  return {ok: ok, x: x, html: h, siap: ok > 0 && x === 0 && !lebih};
}
function pjImSegar() {
  var st = pjImNilai(), tb = el('pjImTb'); if (!tb) { return; }
  st.forEach(function (s, i) { var c = tb.rows[i].cells[5]; c.className = 'st st-' + pjImKls(s); c.innerHTML = pjImStatusHtml(s, i); });
  var g = pjImRingkas(st), r = el('pjImRing'); if (r) { r.innerHTML = g.html; } var b = el('pjKirim'); if (b) { b.disabled = !g.siap; }
}
function pjImGambar() {
  var st = pjImNilai(), g = pjImRingkas(st);
  var tb = PJ.im.baris.map(function (r, i) {
    var s = st[i];
    return '<tr data-i="' + i + '"><td class="n">' + (i + 1) + '</td><td><input data-f="kategori" value="' + esc(r.kategori) + '" maxlength="80" aria-label="Kategori"></td><td><input data-f="nama" value="' + esc(r.nama) + '" maxlength="80" aria-label="Activity"></td><td><input data-f="satuan" value="' + esc(r.satuan) + '" maxlength="30" aria-label="Satuan"></td>' +
      '<td><select data-f="agregasi" aria-label="Jenis angka"><option value="INCREMENTAL"' + (r.agregasi === 'INCREMENTAL' ? ' selected' : '') + '>' + esc(tt('Mingguan')) + '</option><option value="CUMULATIVE"' + (r.agregasi === 'CUMULATIVE' ? ' selected' : '') + '>' + esc(tt('Kumulatif')) + '</option>' + (String(r.agregasi).indexOf('X:') === 0 ? '<option value="' + esc(r.agregasi) + '" selected>?</option>' : '') + '</select></td>' +
      '<td class="st st-' + pjImKls(s) + '">' + pjImStatusHtml(s, i) + '</td><td><button type="button" class="pj-x" aria-label="' + esc(tt('Hapus baris')) + '" onclick="pjImHapus(' + i + ')"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg></button></td></tr>';
  }).join('');
  return {tb: tb, ring: '<span id="pjImRing">' + g.html + '</span>', ok: g.ok, x: g.x, siap: g.siap};
}
function pjImPratinjau() {
  var g = pjImGambar();
  dlg('<h3>' + esc(tt('Pratinjau impor Activity')) + '</h3><p class="m" style="margin:0 0 8px">' + esc(tt('Periksa dan ubah bila perlu. Tidak ada yang tersimpan sebelum Anda menekan Impor. Kategori yang belum ada dibuat otomatis (jumlahnya dibatasi); bila namanya mirip kategori lain, pilih kategori yang ada atau centang “Tetap buat kategori baru”.')) + '</p>' +
    '<div class="pj-ctw pj-im"><table class="pj-ct"><thead><tr><th>No</th><th>' + esc(tt('Kategori')) + '</th><th>Activity</th><th>' + esc(tt('Satuan')) + '</th><th>' + esc(tt('Jenis angka')) + '</th><th>' + esc(tt('Status')) + '</th><th></th></tr></thead><tbody id="pjImTb">' + g.tb + '</tbody></table></div>' +
    '<div id="pjTbK" style="margin:10px 0"></div>' + '<p class="m" style="margin:8px 0">' + g.ring + '</p><div class="galat" id="pjGalat" role="alert"></div><button id="pjKirim" onclick="pjImKirim()"' + (g.siap ? '' : ' disabled') + '>' + esc(tt('Impor')) + '</button> <button class="s" onclick="pjImBuka()">' + esc(tt('Kembali')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>'); pjGridLebar();
  var tb = el('pjImTb'); if (tb) { tb.addEventListener('input', pjImUbah); tb.addEventListener('change', pjImUbah); tb.addEventListener('focusin', function (e) { if (e.target.getAttribute && e.target.getAttribute('data-f') === 'agregasi') { pjTbKet(e.target.value); } }); }
  pjTbKet(PJ.im.baris[0] && PJ.im.baris[0].agregasi === 'CUMULATIVE' ? 'CUMULATIVE' : 'INCREMENTAL');
}
function pjImUbah(e) {
  var t = e.target, tr = t.closest ? t.closest('tr') : null; if (!tr || !t.getAttribute('data-f')) { return; }
  PJ.im.baris[+tr.getAttribute('data-i')][t.getAttribute('data-f')] = t.tagName === 'SELECT' ? t.value : t.value.replace(/\s+/g, ' ').trim();
  if (t.getAttribute('data-f') === 'agregasi') { pjTbKet(t.value); }
  pjImSegar();
}
function pjImHapus(i) { PJ.im.baris.splice(i, 1); pjImPratinjau(); }
function pjImBuka() {
  var n = PJ.ren; if (!n || !n.bisa_impor) { return; } PJ.im = PJ.im || {baris: []};
  dlg('<h3>' + esc(tt('Impor Activity dari CSV')) + '</h3><p class="m">' + esc(tt('Isi banyak Activity sekaligus. Unduh template, isi di Excel, simpan sebagai CSV, lalu unggah di sini. Hanya tersedia selama belum ada Plan atau Actual yang terisi.')) + '</p>' +
    '<div class="pj-a" style="margin:6px 0 10px"><button type="button" class="s" onclick="pjImTemplat()">' + esc(tt('Unduh template CSV')) + '</button></div>' +
    '<label for="pjImF">' + esc(tt('Berkas CSV')) + '</label><input type="file" id="pjImF" accept=".csv,text/csv,text/plain" onchange="pjImFile(this)">' +
    '<details style="margin:10px 0"><summary>' + esc(tt('Arti Jenis angka')) + '</summary><p class="m"><b>' + esc(tt('Mingguan')) + '</b>: ' + esc(tt('isi hanya yang dikerjakan pada minggu itu; total = jumlah semua minggu (contoh 20, 30, 25 → total 75).')) + '<br><b>' + esc(tt('Kumulatif')) + '</b>: ' + esc(tt('isi nilai total yang sudah tercapai sampai minggu itu; tidak boleh turun (contoh 20, 50, 75 → total 75).')) + '</p></details>' +
    '<div class="galat" id="pjGalat" role="alert"></div>' + (PJ.im.baris.length ? '<button onclick="pjImPratinjau()">' + esc(tt('Lanjut ke pratinjau')) + '</button> ' : '') + '<button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
}
async function pjImFile(inp) {
  var f = inp.files && inp.files[0], g = el('pjGalat'); if (!f) { return; } g.textContent = '';
  if (f.size > 1024 * 1024) { g.textContent = tt('Berkas terlalu besar.'); return; }
  var t = ''; try { t = await f.text(); } catch (e) { g.textContent = tt('Berkas tidak dapat dibaca.'); return; }
  var b = pjImBaca(t);
  if (!b) { g.textContent = tt('Judul kolom tidak dikenali. Pakai template: Kategori; Activity; Satuan; Jenis angka.'); return; }
  if (!b.length) { g.textContent = tt('Tidak ada baris Activity di berkas.'); return; }
  if (b.length > 100) { g.textContent = tt('Maksimal 100 baris sekali impor.'); return; }
  PJ.im = {baris: b}; pjImPratinjau();
}
function pjContohPakai() { PJ.im = {baris: []}; PJ_CONTOH.forEach(function (k) { k[1].forEach(function (r) { PJ.im.baris.push({kategori: k[0], nama: r[0], satuan: r[1], agregasi: 'INCREMENTAL'}); }); }); pjImPratinjau(); }
function pjImKirim() {
  var st = pjImNilai(), baris = PJ.im.baris.filter(function (r, i) { return st[i].k === 'ok'; }).map(function (r, i) { return {no: i + 1, kategori: r.kategori, nama: r.nama, satuan: r.satuan, agregasi: r.agregasi}; });
  var kf = {}; st.forEach(function (s) { if (s.baru && s.konf && s.nama) { kf[s.nama] = 1; } });
  if (!baris.length) { return; } PJ.ketukan = uuid(); pjTulisTim('proyek_activity_impor', {baris: baris, konfirmasi_baru: Object.keys(kf)}).then(function (ok) { if (ok) { PJ.im = {baris: []}; } });
}
/* dialog Timeline Project */
function pjBlBuka() {
  var b = (PJ.ren && PJ.ren.baseline) || {}; PJ.bl = {mulai: b.mulai || '', selesai: b.selesai || ''}; PJ.ketukan = uuid();
  dlg('<h3>' + esc(tt('Timeline Project')) + '</h3><p class="m">' + esc(tt('Rentang waktu rujukan Project. Dapat diubah selama Project belum mulai; setelah Actual pertama, Timeline Project terkunci.')) + '</p>' +
    '<label>' + esc(tt('Periode')) + ' <span>*</span></label><button type="button" class="pj-tb" id="pjBlR" onclick="pjBlPilih()"></button>' +
    '<div class="galat" id="pjGalat" role="alert"></div><button id="pjKirim" onclick="pjBlKirim()">' + esc(tt('Simpan')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
  pjBlTampil();
}
function pjBlTampil() { var r = el('pjBlR'); if (r) { r.textContent = PJ.bl.mulai && PJ.bl.selesai ? pjTglK(PJ.bl.mulai) + ' ' + PJ.bl.mulai.slice(0, 4) + '  →  ' + pjTglK(PJ.bl.selesai) + ' ' + PJ.bl.selesai.slice(0, 4) : tt('Pilih tanggal mulai dan selesai'); } }
function pjBlPilih() { rkKalRentang(PJ.bl.mulai, PJ.bl.selesai, function (a, b) { PJ.bl.mulai = a; PJ.bl.selesai = b; pjBlTampil(); }); }
function pjBlKirim() {
  if (!PJ.bl.mulai || !PJ.bl.selesai) { el('pjGalat').textContent = tt('Tanggal mulai dan selesai wajib diisi.'); return; }
  if (PJ.bl.selesai < PJ.bl.mulai) { el('pjGalat').textContent = tt('Tanggal selesai tidak boleh sebelum tanggal mulai.'); return; }
  pjTulisTim('proyek_baseline_simpan', {mulai: PJ.bl.mulai, selesai: PJ.bl.selesai});
}
/* dialog Activity */
/* ===== T4.9c: Kelola Activity (satu tabel: ubah, tambah, urutan, hapus/batalkan) ===== */
var KL_IKON = {
  naik: '<path d="M6 15l6-6 6 6"/>', turun: '<path d="M6 9l6 6 6-6"/>',
  hapus: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  batal: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>'
};
var IB_IKON = {
  sertifikat: '<rect x="3.5" y="4" width="17" height="12" rx="2"/><path d="M7.5 8h9M7.5 11.5h5"/><path d="M14.5 15.5v5l2-1.4 2 1.4v-5"/>',
  ubahBanyak: '<path d="M3 7.5h4.5M3 12.5h4.5M3 18.5h18"/><g transform="translate(6.4 -.6) scale(.82)"><path vector-effect="non-scaling-stroke" d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z"/><path vector-effect="non-scaling-stroke" d="M13.5 6.5l4 4"/></g>',   /* Index 614: pensil berdaftar = ubah beberapa sekaligus (beda dari pensil polos Ubah per baris) */
  tambah: '<path d="M12 5v14M5 12h14"/>',
  batal: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
  lihat: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  jadikanLeader: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8z"/>',
  keluarkan: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 11h6"/>',
  kembali: '<path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/>',
  tambahAnggota: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M19 8v6M16 11h6"/>',
  selesai: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',
  jam: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  batalSelesai: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  ubah: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>',
  daftar: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/>',
  impor: '<path d="M12 15V3"/><path d="M7 8l5-5 5 5"/><path d="M5 21h14"/>',
  revisi: '<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/>',
  kalenderPena: '<path d="M12 20.5H6A2.5 2.5 0 0 1 3.5 18V7.5A2.5 2.5 0 0 1 6 5h12a2.5 2.5 0 0 1 2.5 2.5V11"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M13.5 21l.9-3.4 5.8-5.8a1.45 1.45 0 0 1 2.1 2.1l-5.8 5.8z"/>',
  kalender: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  progres: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  bukaSemua: '<path d="M12 4v16"/><path d="M8 8l-4 4 4 4"/><path d="M16 8l4 4-4 4"/>',
  simpan: '<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M5 21h14"/>',
  tutupSemua: '<path d="M12 4v16"/><path d="M4 8l4 4-4 4"/><path d="M20 8l-4 4 4 4"/>',
  jeda: '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>',
  lanjut: '<path d="M7 4l13 8-13 8z"/>',
  tautan: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  hapus: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'
};
function pjJenisTip(agr) { return tt(agr === 'CUMULATIVE' ? 'Kumulatif: isi total sampai minggu itu, tidak boleh turun; total = nilai terakhir.' : 'Mingguan: isi hanya yang dikerjakan pada minggu itu; total = jumlah semua minggu.') + ' ' + tt('Untuk mengubah jenis angka, gunakan Kelola Activity.'); }
function pjIb(ikon, tip, fn, primer) { var t = tt(tip); return '<button type="button" class="pj-ib' + (primer ? '' : ' s') + '" data-tip="' + esc(t) + '" aria-label="' + esc(t) + '" onclick="' + fn + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + IB_IKON[ikon] + '</svg></button>'; }
function pjKlTombol(ikon, label, fn, kls, mati) { return '<button type="button" class="pj-x' + (kls ? ' ' + kls : '') + '" aria-label="' + esc(label) + '" title="' + esc(label) + '"' + (mati ? ' disabled' : ' onclick="' + fn + '"') + '><svg viewBox="0 0 24 24" aria-hidden="true">' + KL_IKON[ikon] + '</svg></button>'; }
function pjKlBaruKosong(r) { return {id: '', nama: '', category_id: r && r.category_id || '', satuan: '', agregasi: 'INCREMENTAL'}; }
function pjKlBuka() {
  var n = PJ.ren; if (!n) { return; }
  PJ.ketukan = uuid(); PJ.actId = '';
  var ada = pjAktifUrut(n).map(function (a) { return {id: a.id, nama: a.nama, category_id: a.category_id, satuan: a.satuan || '', agregasi: a.agregasi, bisa_hapus: !!a.bisa_hapus}; });
  var asli = {}; ada.forEach(function (a) { asli[a.id] = {nama: a.nama, category_id: a.category_id, satuan: a.satuan, agregasi: a.agregasi}; });
  PJ.kl = {baris: ada, asli: asli, urut0: ada.map(function (a) { return a.id; }), buang: []};
  pjKlGambar();
}
function pjKlUbahBaris(r) { var o = PJ.kl.asli[r.id]; return !!o && (o.nama !== r.nama || o.category_id !== r.category_id || o.satuan !== r.satuan || o.agregasi !== r.agregasi); }
function pjKlUrut0() { var b = {}; PJ.kl.buang.forEach(function (x) { b[x.id] = 1; }); return PJ.kl.urut0.filter(function (id) { return !b[id]; }); }   // urutan awal tanpa Activity yang akan dihapus/dibatalkan
function pjKlUrutBerubah() { var u = PJ.kl.baris.filter(function (r) { return r.id; }).map(function (r) { return r.id; }); return u.join('|') !== pjKlUrut0().join('|'); }
function pjKlNilai() {   // status tiap baris: ok / ubah / x (galat) / kosong
  var n = PJ.ren || {}, kat = {}, nama = {}, hasil = [];
  (n.kategori_activity || []).forEach(function (k) { kat[k.id] = 1; });
  (n.aktivitas || []).forEach(function (a) { if (a.status === 'CANCELLED') { nama[pjImKunci(a.nama)] = (nama[pjImKunci(a.nama)] || 0) + 1; } });
  PJ.kl.baris.forEach(function (r) { var k = pjImKunci(r.nama); if (k && (r.id || r.nama)) { nama[k] = (nama[k] || 0) + 1; } });
  PJ.kl.buang.forEach(function (x) { if (x.jenis === 'batal') { var k = pjImKunci(x.nama); if (k) { nama[k] = (nama[k] || 0) + 1; } } });   // yang dibatalkan tetap menyimpan namanya
  PJ.kl.baris.forEach(function (r) {
    var baru = !r.id, st = {k: 'ok', t: ''}, mati = r.id && !pjKlUbahBaris(r);
    if (baru && !r.nama && !r.satuan) { st = {k: 'kosong', t: ''}; }
    else if (mati) { st = {k: 'sama', t: ''}; }
    else if (!r.nama) { st = {k: 'x', t: tt('Nama Activity kosong')}; }
    else if (!r.category_id || !(kat[r.category_id] || (r.id && PJ.kl.asli[r.id] && PJ.kl.asli[r.id].category_id === r.category_id))) { st = {k: 'x', t: tt('Pilih Category')}; }
    else if (r.nama.length > 100) { st = {k: 'x', t: tt('Maksimal 100 karakter')}; }
    else if (r.satuan.length > 30) { st = {k: 'x', t: tt('Satuan maksimal 30 karakter')}; }
    else if (nama[pjImKunci(r.nama)] > 1) { st = {k: 'x', t: tt('Nama sudah ada')}; }
    else { st = {k: baru ? 'ok' : 'ubah', t: ''}; }
    hasil.push(st);
  });
  return hasil;
}
function pjKlKategoriUrut(nb) { var u = []; PJ.kl.baris.slice(0, nb).forEach(function (r) { if (u.indexOf(r.category_id) < 0) { u.push(r.category_id); } }); return u; }
function pjKlNExist() { return PJ.kl.baris.filter(function (r) { return r.id; }).length; }
function pjKlKelompok() {   // rapikan: Activity yang ada dikelompokkan per Category menurut kemunculan pertama (sama seperti tampilan Gantt)
  var nb = pjKlNExist(), cats = pjKlKategoriUrut(nb), ada = PJ.kl.baris.slice(0, nb), baru = PJ.kl.baris.slice(nb), h = [];
  cats.forEach(function (c) { ada.forEach(function (r) { if (r.category_id === c) { h.push(r); } }); });
  PJ.kl.baris = h.concat(baru);
}
function pjKlBarisHtml(r, i, nb) {
  var n = PJ.ren || {}, baru = !r.id, asliKat = !baru && PJ.kl.asli[r.id] ? PJ.kl.asli[r.id].category_id : '', ada = {};
  var kat = (n.kategori_activity || []).map(function (k) { ada[k.id] = 1; return '<option value="' + esc(k.id) + '"' + (r.category_id === k.id ? ' selected' : '') + '>' + esc(k.nama) + (k.baru ? ' (' + esc(tt('Baru')) + ')' : '') + '</option>'; }).join('');
  if (asliKat && !ada[asliKat]) { var ak = (n.aktivitas || []).filter(function (x) { return x.id === r.id; })[0]; kat = '<option value="' + esc(asliKat) + '"' + (r.category_id === asliKat ? ' selected' : '') + '>' + esc(ak ? ak.category : '–') + ' (' + esc(tt('nonaktif')) + ')</option>' + kat; }
  var ik = '';
  if (baru) { ik = pjKlTombol('hapus', tt('Hapus baris'), 'pjKlBuang(' + i + ')'); }
  else {
    var L = PJ.kl.baris, cats = pjKlKategoriUrut(nb), ci = cats.indexOf(r.category_id);
    var samaAtas = i > 0 && L[i - 1].category_id === r.category_id, samaBawah = i + 1 < nb && L[i + 1].category_id === r.category_id;
    var naikOk = samaAtas || ci > 0, turunOk = samaBawah || ci < cats.length - 1;
    ik = pjKlTombol('naik', tt(samaAtas || !naikOk ? 'Naikkan' : 'Naikkan Category'), 'pjKlGeser(' + i + ',-1)', '', !naikOk) + pjKlTombol('turun', tt(samaBawah || !turunOk ? 'Turunkan' : 'Turunkan Category'), 'pjKlGeser(' + i + ',1)', '', !turunOk) +
      (r.bisa_hapus ? pjKlTombol('hapus', tt('Hapus Activity'), "pjKlBuangAct('" + esc(r.id) + "')", 'dg') : pjKlTombol('batal', tt('Batalkan Activity'), "pjKlBuangAct('" + esc(r.id) + "')", 'dg'));
  }
  return '<tr data-i="' + i + '"><td class="n">' + (i + 1) + '</td><td><select data-f="category_id" aria-label="Category"><option value="">' + esc(tt('Pilih…')) + '</option>' + kat + '</select></td>' +
    '<td><input data-f="nama" value="' + esc(r.nama) + '" maxlength="100" autocomplete="off" aria-label="Activity"></td><td><input data-f="satuan" value="' + esc(r.satuan) + '" maxlength="30" autocomplete="off" aria-label="Satuan"></td>' +
    '<td><select data-f="agregasi" aria-label="Jenis angka"><option value="INCREMENTAL"' + (r.agregasi === 'INCREMENTAL' ? ' selected' : '') + '>' + esc(tt('Mingguan')) + '</option><option value="CUMULATIVE"' + (r.agregasi === 'CUMULATIVE' ? ' selected' : '') + '>' + esc(tt('Kumulatif')) + '</option></select></td>' +
    '<td class="st"></td><td class="ak">' + ik + '</td></tr>';
}
function pjKlIsiTabel(kilat) {
  var tb = el('pjKlTb'); if (!tb) { return; }
  var nb = pjKlNExist(), w = tb.parentNode, y = w ? w.scrollTop : 0;
  tb.innerHTML = PJ.kl.baris.map(function (r, i) { return pjKlBarisHtml(r, i, nb); }).join(''); if (w) { w.scrollTop = y; } pjKlSegar();
  if (kilat && kilat.length) { PJ.kl.baris.forEach(function (r, i) { if (kilat.indexOf(r.id) >= 0 && tb.rows[i]) { tb.rows[i].classList.add('kl-k'); } }); setTimeout(function () { Array.prototype.forEach.call(tb.rows, function (tr) { tr.classList.remove('kl-k'); }); }, 1100); }
}
function pjKlSegar() {
  var st = pjKlNilai(), tb = el('pjKlTb'); if (!tb) { return; }
  var ub = 0, bar = 0, x = 0, u0 = pjKlUrut0();
  st.forEach(function (s, i) {
    var tr = tb.rows[i]; if (!tr) { return; } var c = tr.cells[5]; c.className = 'st st-' + (s.k === 'x' ? 'x' : s.k === 'ubah' ? 'd' : 'ok');
    var rr = PJ.kl.baris[i], pindah = rr.id && s.k === 'sama' && u0.indexOf(rr.id) !== i;
    if (pindah) { c.className = 'st st-d'; }
    c.innerHTML = s.k === 'x' ? esc(s.t) : s.k === 'ubah' ? esc(tt('Diubah')) : s.k === 'ok' ? '✓ ' + esc(tt('Siap')) : pindah ? esc(tt('Urutan berubah')) : '';
    tr.className = s.k === 'ubah' || pindah || (s.k === 'ok' && !rr.id) ? 'ubh' : '';
    if (s.k === 'ubah') { ub++; } else if (s.k === 'ok') { bar++; } else if (s.k === 'x') { x++; }
  });
  var ur = pjKlUrutBerubah(), r = el('pjKlRing'), nh = PJ.kl.buang.filter(function (q) { return q.jenis === 'hapus'; }).length, nb2 = PJ.kl.buang.length - nh;
  pjKlBuangGambar();
  if (r) { r.innerHTML = (ub + bar + (ur ? 1 : 0) + nh + nb2 ? '<b>' + ub + '</b> ' + esc(tt('diubah')) + ' · <b>' + bar + '</b> ' + esc(tt('baru')) + (ur ? ' · ' + esc(tt('urutan berubah')) : '') + (nh ? ' · <b>' + nh + '</b> ' + esc(tt('akan dihapus')) : '') + (nb2 ? ' · <b>' + nb2 + '</b> ' + esc(tt('akan dibatalkan')) : '') : esc(tt('Belum ada perubahan untuk disimpan.'))) + (x ? ' · <span class="st-x">' + x + ' ' + esc(tt('perlu diperbaiki')) + '</span>' : ''); }
  var b = el('pjKirim'); if (b) { b.disabled = !((ub + bar || ur || PJ.kl.buang.length) && !x); }
}
function pjKlGambar() {
  dlg('<h3>' + esc(tt('Kelola Activity')) + '</h3><p class="m" style="margin:0 0 8px">' + esc(tt('Ubah langsung di tabel, atau tekan Tambah baris untuk Activity baru. Panah mengatur urutan; di ujung kelompok, seluruh Category ikut berpindah. Ikon tempat sampah mengeluarkan Activity dari baris; penghapusan atau pembatalan baru dilakukan setelah Anda menekan Simpan dan mengonfirmasi. Tidak ada yang tersimpan sebelum Anda menekan Simpan.')) + '</p>' +
    '<div class="pj-ctw pj-im pj-kl"><table class="pj-ct"><thead><tr><th>No</th><th>Category</th><th>Activity</th><th>' + esc(tt('Satuan')) + '</th><th>' + esc(tt('Jenis angka')) + '</th><th>' + esc(tt('Status')) + '</th><th></th></tr></thead><tbody id="pjKlTb"></tbody></table></div>' +
    '<div class="pj-a" style="margin:8px 0"><button type="button" class="s" onclick="pjKlTambah()">' + esc(tt('Tambah baris')) + '</button></div>' +
    '<div id="pjKlBg"></div><div class="pj-tip" id="pjTbK"></div>' +
    '<p class="m" style="margin:8px 0" id="pjKlRing"></p><div class="galat" id="pjGalat" role="alert"></div><button id="pjKirim" onclick="pjKlKirim()" disabled>' + esc(tt('Simpan')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>'); pjGridLebar();
  var t = el('pjKlTb'); if (t) { t.addEventListener('input', pjKlUbah); t.addEventListener('change', pjKlUbah); t.addEventListener('focusin', function (e) { if (e.target.getAttribute && e.target.getAttribute('data-f') === 'agregasi') { pjTbKet(e.target.value); } }); }
  pjKlIsiTabel(); pjTbKet('INCREMENTAL');
}
function pjKlUbah(e) {
  var t = e.target, tr = t.closest ? t.closest('tr') : null; if (!tr || !t.getAttribute('data-f')) { return; }
  var f = t.getAttribute('data-f'); if (f === 'agregasi') { pjTbKet(t.value); }
  var v = t.value; if (t.tagName !== 'SELECT') { v = v.replace(/\s+/g, ' ').trim(); }
  PJ.kl.baris[+tr.getAttribute('data-i')][f] = v;
  if (f === 'category_id') { var rid = PJ.kl.baris[+tr.getAttribute('data-i')]; if (rid.id) { pjKlKelompok(); } pjKlIsiTabel(rid.id ? [rid.id] : null); var q = PJ.kl.baris.indexOf(rid), ik = el('pjKlTb') && el('pjKlTb').rows[q]; var sl = ik && ik.querySelector('select[data-f=category_id]'); if (sl) { sl.focus(); } } else { pjKlSegar(); }
}
function pjKlTambah() {
  var l = PJ.kl.baris, baru = l.filter(function (r) { return !r.id; }).length; if (!el('pjKlTb')) { return; }
  if (baru >= 50) { var g = el('pjGalat'); if (g) { g.textContent = tt('Maksimal 50 baris sekali tambah.'); } return; }
  l.push(pjKlBaruKosong(l[l.length - 1])); pjKlIsiTabel();
  var tb = el('pjKlTb'), w = tb.parentNode; if (w) { w.scrollTop = w.scrollHeight; } var inp = tb.rows[l.length - 1].querySelector('input[data-f=nama]'); if (inp) { inp.focus(); }
}
function pjKlBuang(i) { PJ.kl.baris.splice(i, 1); pjKlIsiTabel(); }   // baris baru dibuang sungguhan; baris baru hanya muncul lewat Tambah baris
function pjKlGeser(i, arah) {   // tukar dengan Activity di sebelahnya (Category sama); di ujung kelompok, seluruh Category berpindah melewati Category tetangga
  var l = PJ.kl.baris, nb = pjKlNExist(), id = l[i].id, ke = l[i].category_id, j = i + arah, kilat = [id];
  if (j >= 0 && j < nb && l[j].category_id === ke) { var t = l[i]; l[i] = l[j]; l[j] = t; kilat.push(l[i].id === id ? l[j].id : l[i].id); }
  else {
    var cats = pjKlKategoriUrut(nb), ci = cats.indexOf(ke), cj = ci + arah; if (cj < 0 || cj >= cats.length) { return; }
    var tk = cats[ci]; cats[ci] = cats[cj]; cats[cj] = tk;
    var ada = l.slice(0, nb), h = []; cats.forEach(function (c) { ada.forEach(function (r) { if (r.category_id === c) { h.push(r); } }); });
    kilat = ada.filter(function (r) { return r.category_id === ke; }).map(function (r) { return r.id; }); PJ.kl.baris = h.concat(l.slice(nb));
  }
  pjKlIsiTabel(kilat);
  var k = 0, tb = el('pjKlTb'); PJ.kl.baris.forEach(function (r, q) { if (r.id === id) { k = q; } });
  var tr = tb.rows[k]; if (tr) { var bt = tr.querySelector('.pj-x[aria-label^=' + (arah < 0 ? 'Naikkan' : 'Turunkan') + ']:not([disabled])') || tr.querySelector('.pj-x:not([disabled])'); if (bt) { bt.focus(); } if (tr.scrollIntoView) { tr.scrollIntoView({block: 'nearest'}); } }
}
function pjKlBuangAct(id) {   // Activity langsung hilang dari baris; baru dihapus/dibatalkan di server saat Simpan dikonfirmasi
  var i = -1; PJ.kl.baris.forEach(function (x, q) { if (x.id === id) { i = q; } }); if (i < 0) { return; }
  var r = PJ.kl.baris[i]; PJ.kl.buang.push({id: id, nama: r.nama, jenis: r.bisa_hapus ? 'hapus' : 'batal', i: i, baris: r});
  PJ.kl.baris.splice(i, 1); pjKlIsiTabel();
}
function pjKlPulih(id) {   // kembalikan baris yang tadi dibuang (isian yang sempat diubah ikut kembali)
  var k = -1; PJ.kl.buang.forEach(function (x, q) { if (x.id === id) { k = q; } }); if (k < 0) { return; }
  var x = PJ.kl.buang.splice(k, 1)[0], nb = pjKlNExist(); PJ.kl.baris.splice(Math.min(x.i, nb), 0, x.baris); pjKlKelompok(); pjKlIsiTabel([x.id]);
}
function pjKlBuangGambar() {
  var w = el('pjKlBg'); if (!w) { return; }
  var b = PJ.kl.buang;
  w.innerHTML = b.length ? '<div class="pj-tip" style="margin:8px 0"><b>' + esc(tt('Akan dihapus atau dibatalkan saat Simpan')) + '</b>' + b.map(function (x) {
    return '<div class="m" style="display:flex;gap:8px;align-items:center;margin-top:4px"><span class="pn-chip">' + esc(tt(x.jenis === 'hapus' ? 'Hapus' : 'Batalkan')) + '</span><span class="grow">' + esc(x.nama || '–') + '</span><button type="button" class="s" style="padding:2px 12px;font-size:12px" onclick="pjKlPulih(\'' + esc(x.id) + '\')">' + esc(tt('Pulihkan')) + '</button></div>';
  }).join('') + '</div>' : '';
}
function pjKlData() {
  var st = pjKlNilai(), ubah = [], baru = [];
  PJ.kl.baris.forEach(function (r, i) {
    var d = {nama: r.nama, category_id: r.category_id, satuan: r.satuan, agregasi: r.agregasi};
    if (st[i].k === 'ubah') { d.activity_id = r.id; ubah.push(d); } else if (st[i].k === 'ok') { baru.push(d); }
  });
  var data = {ubah: ubah, baru: baru}; if (pjKlUrutBerubah()) { data.urutan = PJ.kl.baris.filter(function (r) { return r.id; }).map(function (r) { return r.id; }); }
  var h = PJ.kl.buang.filter(function (x) { return x.jenis === 'hapus'; }).map(function (x) { return x.id; }), b = PJ.kl.buang.filter(function (x) { return x.jenis === 'batal'; }).map(function (x) { return x.id; });
  if (h.length) { data.hapus = h; } if (b.length) { data.batal = b; }
  return data;
}
function pjKlKirim() {
  var data = pjKlData();
  if (!data.ubah.length && !data.baru.length && !data.urutan && !data.hapus && !data.batal) { return; }
  if (data.hapus || data.batal) { pjKlKonfirm(data); return; }
  pjTulisTim('proyek_activity_kelola', data);
}
function pjKlKonfirm(data) {   // ringkasan Activity yang akan dihapus/dibatalkan; pembatalan memakai satu alasan bersama
  var daf = function (jenis) { return PJ.kl.buang.filter(function (x) { return x.jenis === jenis; }).map(function (x) { return '<li>' + esc(x.nama || '–') + '</li>'; }).join(''); };
  var nh = (data.hapus || []).length, nb = (data.batal || []).length;
  var lain = [data.ubah.length ? data.ubah.length + ' ' + tt('diubah') : '', data.baru.length ? data.baru.length + ' ' + tt('baru') : '', data.urutan ? tt('urutan berubah') : ''].filter(Boolean).join(' · ');
  PJ.ketukan = uuid();
  dlg('<h3>' + esc(tt('Konfirmasi perubahan Activity')) + '</h3>' +
    (nh ? '<p class="m"><b>' + esc(tt('Akan dihapus')) + ' (' + nh + ')</b> · ' + esc(tt('belum punya Plan atau Actual.')) + '</p><ul class="pj-ls">' + daf('hapus') + '</ul>' : '') +
    (nb ? '<p class="m"><b>' + esc(tt('Akan dibatalkan')) + ' (' + nb + ')</b> · ' + esc(tt('sudah punya Plan atau Actual; tidak dihapus, tetapi dicatat sebagai dibatalkan di bawah Gantt. Pembatalan tidak dapat dikembalikan.')) + '</p><ul class="pj-ls">' + daf('batal') + '</ul>' +
      '<label for="pjAlasan">' + esc(tt('Alasan pembatalan')) + ' <span>*</span></label><textarea id="pjAlasan" rows="3" maxlength="200"></textarea>' : '') +
    (lain ? '<p class="m">' + esc(tt('Perubahan lain yang ikut disimpan')) + ': ' + esc(lain) + '</p>' : '') +
    '<div class="galat" id="pjGalat" role="alert"></div><button id="pjKirim" class="dg" onclick="pjKlSimpanAkhir()">' + esc(tt('Simpan')) + '</button> <button class="s" onclick="pjKlGambar()">' + esc(tt('Kembali')) + '</button>');
}
function pjKlSimpanAkhir() {
  var data = pjKlData(), g = el('pjGalat');
  if (data.batal) { var a = el('pjAlasan') ? el('pjAlasan').value.trim() : ''; if (!a) { if (g) { g.textContent = tt('Alasan wajib diisi.'); } return; } data.alasan_batal = a; }
  pjTulisTim('proyek_activity_kelola', data);
}
function pjTbKet(agr) {   // penjelasan ringkas (satu baris tiap jenis) + contoh tabel; jenis dari baris yang sedang dipilih disorot
  var k = el('pjTbK'); if (!k) { return; }
  var cu = agr === 'CUMULATIVE', mg = esc(tt('Minggu')), baris = function (on, nama, ket, a, b, c, t, tk) { return '<tr class="' + (on ? 'on' : '') + '"><th>' + nama + ' <span>' + esc(tt(ket)) + '</span></th><td>' + a + '</td><td>' + b + '</td><td>' + c + '</td><td class="tot">' + t + ' <span>(' + esc(tt(tk)) + ')</span></td></tr>'; };
  k.innerHTML = '<p class="pj-tj"><b>' + esc(tt('Mingguan: dijumlahkan')) + '</b> · ' + esc(tt('isi yang dikerjakan minggu itu saja (mis. sampel yang diambil).')) + '<br><b>' + esc(tt('Kumulatif: nilai berjalan')) + '</b> · ' + esc(tt('isi total sampai minggu itu, tidak boleh turun (mis. % penyusunan laporan).')) + '</p>' +
    '<div class="pj-tw"><table class="pj-tb2"><thead><tr><th>' + esc(tt('Contoh Actual')) + '</th><th>' + mg + ' 1</th><th>' + mg + ' 2</th><th>' + mg + ' 3</th><th>' + esc(tt('Total Actual')) + '</th></tr></thead><tbody>' +
    baris(!cu, tt('Mingguan'), 'isi per minggu', 20, 30, 25, 75, 'dijumlah') + baris(cu, tt('Kumulatif'), 'isi nilai berjalan', '20%', '50%', '75%', '75%', 'nilai terakhir') + '</tbody></table></div>';
}
/* dialog Plan dan Actual mingguan */
/* kelola kategori (Staff): Project Category dan Category Project Activity */
async function pjMstBuka() {
  dlg('<h3>' + esc(tt('Kelola kategori')) + '</h3>' + skB('100%', 40, ';border-radius:12px') + skB('100%', 40, ';border-radius:12px') + skB('100%', 40, ';border-radius:12px'));
  await pjMstMuat();
}
async function pjMstMuat() {
  var r = await ambil('master_proyek_daftar', {}, {langsung: true}); if (!el('dlg')) { return; }
  if (r.kode_hasil !== 'OK') { dlg('<h3>' + esc(tt('Kelola kategori')) + '</h3><p class="m">' + esc(pesanHasil(r).teks) + '</p><button class="s" onclick="tutupDlg()">' + esc(tt('Tutup')) + '</button>'); return; }
  PJ.mst = {d: r.data, edit: '', pilih: {}, gabung: ''}; pjMstGambar();
}
function pjMstDaftar(jenis, judul, daftar) {
  var act = jenis === 'CATEGORY_ACTIVITY', sk = function (x) { return '\'' + esc(x) + '\''; };
  var h = '<div class="pj-mh"><b>' + esc(judul) + '</b> <span class="m">(' + daftar.length + ')</span></div><div class="pj-ctw"><table class="pj-ct pj-mt"><thead><tr><th>' + esc(tt('Nama')) + '</th><th>' + esc(tt('Status')) + '</th><th></th></tr></thead><tbody>';
  h += daftar.length ? daftar.map(function (x) {
    var aktif = x.status === 'ACTIVE';
    if (PJ.mst.edit === x.id) { return '<tr><td colspan="2"><input id="pjMstE" maxlength="100" value="' + esc(x.nama) + '" aria-label="' + esc(tt('Nama')) + '" onkeydown="if(event.key===\'Enter\'){pjMstNama(' + sk(x.id) + ',' + sk(x.versi) + ')}"><div class="galat pj-mg" id="pjMstGE" role="alert"></div></td><td class="ak"><button type="button" class="pj-pk" onclick="pjMstNama(' + sk(x.id) + ',' + sk(x.versi) + ')">' + esc(tt('Simpan')) + '</button><button type="button" class="pj-pk s" onclick="pjMstEdit(\'\')">' + esc(tt('Batal')) + '</button></td></tr>'; }
    return '<tr class="' + (aktif ? '' : 'mati') + '"><td>' + esc(x.nama) + '</td><td>' + (act && x.asal === 'BARU' ? '<span class="pn-chip pn-k1">' + esc(tt('Baru')) + '</span> ' : '') + '<span class="pn-chip ' + (aktif ? 'pn-k2' : 'pn-k0') + '">' + esc(tt(aktif ? 'Aktif' : 'Nonaktif')) + '</span></td>' +
      '<td class="ak"><button type="button" class="pj-pk s" onclick="pjMstEdit(' + sk(x.id) + ')">' + esc(tt('Ubah nama')) + '</button><button type="button" class="pj-pk s" onclick="pjMstStatus(' + sk(x.id) + ',' + sk(x.versi) + ',\'' + (aktif ? 'INACTIVE' : 'ACTIVE') + '\')">' + esc(tt(aktif ? 'Nonaktifkan' : 'Aktifkan')) + '</button></td></tr>';
  }).join('') : '<tr><td colspan="3" class="m">' + esc(tt('Belum ada.')) + '</td></tr>';
  return h + '<tr class="tbh"><td colspan="2"><input id="pjMstN_' + jenis + '" maxlength="100" placeholder="' + esc(tt('Nama baru')) + '" autocomplete="off" aria-label="' + esc(tt('Nama baru')) + '" onkeydown="if(event.key===\'Enter\'){pjMstTambah(\'' + jenis + '\')}"><div class="galat pj-mg" id="pjMstG_' + jenis + '" role="alert"></div></td><td class="ak"><button type="button" class="pj-pk" onclick="pjMstTambah(\'' + jenis + '\')">' + esc(tt('Tambah')) + '</button></td></tr></tbody></table></div>';
}
function pjMstGambar() {
  var d = PJ.mst.d, simpan = {};
  ['PROJECT_CATEGORY', 'CATEGORY_ACTIVITY'].forEach(function (j) { var i = el('pjMstN_' + j); if (i) { simpan[j] = i.value; } });
  var gl = el('pjGalat'), galatLama = gl ? gl.textContent : '', gulir = document.querySelector('#dlg .pj-kkb'), yLama = gulir ? gulir.scrollTop : 0, baru = pjMstBaruHtml(d);
  if (PJ.mst.kosong) { delete simpan[PJ.mst.kosong]; PJ.mst.kosong = ''; }
  dlg('<div class="pj-kkh"><h3>' + esc(tt('Kelola kategori')) + '</h3><p class="m">' + esc(tt('Kategori tidak dihapus, hanya dinonaktifkan, sehingga Project lama tetap utuh. Berlaku untuk seluruh Staff pada Group Department yang sama.')) + '</p></div>' +
    '<div class="pj-kkb">' + (baru ? '<div class="pj-ks">' + baru + '</div>' : '') + '<div class="pj-ks">' + pjMstDaftar('CATEGORY_ACTIVITY', tt('Kategori Activity'), d.kategori_activity || []) + '</div><div class="pj-ks">' + pjMstDaftar('PROJECT_CATEGORY', tt('Kategori Project'), d.kategori_project || []) + '</div></div>' +
    '<div class="pj-kkf"><div class="galat" id="pjGalat" role="alert">' + esc(galatLama) + '</div><button class="s" onclick="tutupDlg()">' + esc(tt('Tutup')) + '</button></div>'); pjGridLebar();
  var dd = el('dlg'); if (dd) { dd.classList.add('pj-kk'); } gulir = document.querySelector('#dlg .pj-kkb'); if (gulir) { gulir.scrollTop = yLama; }
  Object.keys(simpan).forEach(function (j) { var i = el('pjMstN_' + j); if (i) { i.value = simpan[j]; } });
  var e = el('pjMstE'); if (e) { e.focus(); e.select(); }
}
function pjMstBaruHtml(d) {   // kategori Activity buatan WM (status Baru): rapikan massal; tidak wajib, sistem membakukan atau menonaktifkan sendiri
  var L = (d.kategori_activity || []).filter(function (x) { return x.asal === 'BARU' && x.status === 'ACTIVE'; }), pil = PJ.mst.pilih || {};
  if (!L.length) { return ''; }
  var h = '<div class="pj-mh"><b>' + esc(tt('Kategori Baru')) + '</b> <span class="m">(' + L.length + ')</span></div><p class="m" style="margin:0 0 6px">' + esc(tt('Dibuat WM lewat impor. Tidak wajib ditinjau: otomatis menjadi baku bila dipakai di 2 Project atau 5 Activity, dan otomatis nonaktif bila tidak terpakai lama.')) + '</p>' +
    '<div class="pj-ctw"><table class="pj-ct pj-mt"><thead><tr><th></th><th>' + esc(tt('Kategori')) + '</th><th>' + esc(tt('Pemakaian')) + '</th><th>' + esc(tt('Project asal')) + '</th><th></th></tr></thead><tbody>';
  h += L.map(function (x) {
    var ck = '<td class="n"><input type="checkbox" aria-label="' + esc(tt('Pilih')) + '"' + (pil[x.id] ? ' checked' : '') + ' onchange="pjMstPilih(\'' + esc(x.id) + '\',this.checked)"></td>';
    if (PJ.mst.gabung === x.id) {
      var op = (d.kategori_activity || []).filter(function (y) { return y.status === 'ACTIVE' && y.id !== x.id; }).map(function (y) { return '<option value="' + esc(y.id) + '">' + esc(y.nama) + '</option>'; }).join('');
      return '<tr>' + ck + '<td>' + esc(x.nama) + ' →</td><td colspan="2"><select id="pjMstG" aria-label="' + esc(tt('Gabungkan ke')) + '">' + op + '</select></td><td class="ak"><button type="button" class="pj-pk" onclick="pjMstGabung(\'' + esc(x.id) + '\')">' + esc(tt('Gabungkan')) + '</button><button type="button" class="pj-pk s" onclick="pjMstGabungBuka(\'\')">' + esc(tt('Batal')) + '</button></td></tr>';
    }
    return '<tr>' + ck + '<td>' + esc(x.nama) + '</td><td>' + x.pakai_activity + ' Activity · ' + x.pakai_project + ' Project</td><td>' + esc(x.project_asal_nama || '–') + '</td><td class="ak"><button type="button" class="pj-pk s" onclick="pjMstGabungBuka(\'' + esc(x.id) + '\')">' + esc(tt('Gabungkan ke…')) + '</button></td></tr>';
  }).join('') + '</tbody></table></div><div class="pj-a" style="margin:8px 0 4px"><button type="button" onclick="pjMstBaku()">' + esc(tt('Baku-kan terpilih')) + '</button> <button type="button" class="s" onclick="pjMstNonaktifPilih()">' + esc(tt('Nonaktifkan terpilih')) + '</button></div><div class="galat pj-mg" id="pjMstGB" role="alert"></div>';
  return h;
}
function pjMstPilih(id, v) { PJ.mst.pilih = PJ.mst.pilih || {}; if (v) { PJ.mst.pilih[id] = 1; } else { delete PJ.mst.pilih[id]; } }
function pjMstGabungBuka(id) { PJ.mst.gabung = id; pjMstGambar(); }
function pjMstGabung(id) { var s = el('pjMstG'); if (!s || !s.value) { return; } pjMstTulis('master_proyek_gabung', {id: id, ke: s.value}, 'pjMstGB'); }
function pjMstBaku() { var ids = Object.keys(PJ.mst.pilih || {}); if (!ids.length) { pjMstPesan('pjMstGB', tt('Pilih kategori terlebih dahulu.')); return; } pjMstTulis('master_proyek_baku', {ids: ids}, 'pjMstGB'); }
async function pjMstNonaktifPilih() {
  var ids = Object.keys(PJ.mst.pilih || {}), g = el('pjMstGB'); if (!ids.length) { pjMstPesan('pjMstGB', tt('Pilih kategori terlebih dahulu.')); return; }
  for (var i = 0; i < ids.length; i++) {
    var x = (PJ.mst.d.kategori_activity || []).filter(function (r) { return r.id === ids[i]; })[0]; if (!x) { continue; }
    var r = await tulisAman('master_proyek_status', {id: x.id, status: 'INACTIVE', versi: x.versi, kode_ketukan: uuid()});
    if (r.kode_hasil !== 'OK' && r.kode_hasil !== 'SUDAH_TERCATAT') { pjMstPesan('pjMstGB', pesanHasil(r).teks); break; }
  }
  PJ.opsi = null; await pjMstMuat();
}
function pjMstEdit(id) { PJ.mst.edit = id; pjMstGambar(); }
function pjMstPesan(gid, teks) { var g = (gid && el(gid)) || el('pjGalat'); if (g) { g.textContent = teks; } }
async function pjMstTulis(aksi, data, gid) {
  var g = el('pjGalat'); if (g) { g.textContent = ''; } Array.prototype.forEach.call(document.querySelectorAll('#dlg .pj-mg'), function (x) { x.textContent = ''; });
  data.kode_ketukan = uuid(); var r = await tulisAman(aksi, data);
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { PJ.opsi = null; PJ.mst.edit = ''; var g0 = el('pjGalat'); if (g0) { g0.textContent = ''; } await pjMstMuat(); return true; }
  pjMstPesan(gid, (r.data && r.data.galat && Object.keys(r.data.galat).length ? r.data.galat[Object.keys(r.data.galat)[0]] : pesanHasil(r).teks)); return false;
}
async function pjMstTambah(jenis) { var i = el('pjMstN_' + jenis), n = i ? i.value.trim() : ''; if (!n) { pjMstPesan('pjMstG_' + jenis, tt('Nama wajib diisi.')); return; } PJ.mst.kosong = jenis; var ok = await pjMstTulis('master_proyek_tambah', {jenis: jenis, nama: n}, 'pjMstG_' + jenis); if (!ok && PJ.mst) { PJ.mst.kosong = ''; } }
function pjMstNama(id, versi) { var i = el('pjMstE'), n = i ? i.value.trim() : ''; if (!n) { return; } pjMstTulis('master_proyek_nama', {id: id, nama: n, versi: versi}, 'pjMstGE'); }
function pjMstStatus(id, versi, st) { pjMstTulis('master_proyek_status', {id: id, status: st, versi: versi}); }

async function pjBuatBuka() {
  PJ.ketukan = uuid();
  dlg('<h3>' + esc(tt('Buat Project')) + '</h3>' + skB('100%', 44, ';border-radius:14px') + skB('100%', 70, ';border-radius:14px') + skB('100%', 44, ';border-radius:14px'));
  var r = await pjOpsiMuat(); if (!el('dlg')) { return; }
  if (r.kode_hasil !== 'OK') { dlg('<h3>' + esc(tt('Buat Project')) + '</h3><p class="m">' + esc(pesanHasil(r).teks) + '</p><button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>'); return; }
  var o = PJ.opsi, ori = o.orang || [];
  var kat = (o.kategori || []).map(function (k) { return '<option value="' + esc(k.id) + '">' + esc(k.nama) + '</option>'; }).join('');
  var diri = o.saya ? [{id: o.saya.id, nama: tt('Saya') + ' (' + o.saya.nama + ')', tim_sendiri: true}] : [];   // CH-269: Staff boleh memimpin sendiri
  pjpMulai('lead', {opsi: diri.concat(ori), maks: 1, ph: tt('Ketik untuk mencari nama'), saat: function () { var l = PJPK.lead.ids[0]; if (l) { PJPK.ang.ids = PJPK.ang.ids.filter(function (x) { return x !== l; }); pjpGambar('ang'); } }});
  pjpMulai('ang', {opsi: ori, ph: tt('Ketik untuk mencari nama'), kecuali: function () { var k = {}; if (PJPK.lead.ids[0]) { k[PJPK.lead.ids[0]] = 1; } return k; }});
  pjDlgMasuk('<h3>' + esc(tt('Buat Project')) + '</h3><label for="pjNama">' + esc(tt('Nama Project')) + ' <span>*</span></label><input id="pjNama" maxlength="200" autocomplete="off">' +
    pjTujuanHtml('') +
    '<label for="pjKat">' + esc(tt('Kategori')) + ' <span>*</span></label><select id="pjKat"><option value="">' + esc(tt('Pilih…')) + '</option>' + kat + '</select>' +
    pjpHtml('lead', 'Leader', true, diri.length ? tt('pilih Saya bila Anda yang memimpin') : '') + pjpHtml('ang', tt('Anggota lain'), false, tt('opsional, boleh lebih dari satu')) +
    '<div class="galat" id="pjGalat" role="alert"></div><button id="pjKirim" onclick="pjBuatKirim()">' + esc(tt('Simpan')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
  pjpGambar('lead'); pjpGambar('ang'); var pn = el('pjNama'); if (pn) { pn.focus(); }
}
async function pjBuatKirim() {
  var g = el('pjGalat'), b = el('pjKirim'); g.textContent = '';
  var lead = PJPK.lead.ids[0] || '', ids = PJPK.ang.ids.filter(function (x) { return x !== lead; });
  if ((el('pjp_lead').value || '').trim() && !lead) { g.textContent = tt('Pilih nama Leader dari daftar.'); return; }
  if ((el('pjp_ang').value || '').trim()) { g.textContent = tt('Pilih nama anggota dari daftar atau hapus ketikannya.'); return; }
  var data = {nama: el('pjNama').value.trim(), tujuan: el('pjTujuan').value.trim(), category_id: el('pjKat').value, leader_id: lead, anggota_ids: ids, kode_ketukan: PJ.ketukan};
  if (!data.nama || !data.tujuan || !data.category_id || !data.leader_id) { g.textContent = tt('Nama, tujuan, kategori, dan Leader wajib diisi.'); return; }
  b.disabled = true; var r = await tulisAman('proyek_buat', data);
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); PJ.daftar = null; var id = r.data && r.data.project_id; if (id) { pjBuka(id); } else { tampilProject(); } return; }
  PJ.ketukan = uuid(); b.disabled = false; g.textContent = (r.data && r.data.galat && Object.keys(r.data.galat).length ? Object.keys(r.data.galat).map(function (k) { return r.data.galat[k]; })[0] : pesanHasil(r).teks);
}
/* dialog tim */
function pjDlgAlasan(judul, ket, tombol, fn, wajib) {
  PJ.ketukan = uuid();
  dlg('<h3>' + esc(judul) + '</h3>' + (ket ? '<p class="m">' + esc(ket) + '</p>' : '') + '<label for="pjAlasan">' + esc(tt('Alasan')) + (wajib ? ' <span>*</span>' : ' (' + esc(tt('opsional')) + ')') + '</label><textarea id="pjAlasan" rows="3" maxlength="200"></textarea>' +
    '<div class="galat" id="pjGalat" role="alert"></div><button id="pjKirim" onclick="' + (wajib ? "if(!el('pjAlasan').value.trim()){el('pjGalat').textContent=tt('Alasan wajib diisi.');el('pjAlasan').focus();return;}" : '') + fn + '">' + esc(tombol) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
}
function pjTujuanHtml(v) { v = v || ''; return '<label for="pjTujuan">' + esc(tt('Tujuan (secara singkat)')) + ' <span>*</span></label><input id="pjTujuan" maxlength="80" autocomplete="off" oninput="pjCnt()" value="' + esc(v) + '"><p class="m pj-cnt" id="pjCnt">' + v.length + '/80</p>'; }
function pjCnt() { var t = el('pjTujuan'), c = el('pjCnt'); if (t && c) { c.textContent = t.value.length + '/80'; } }
function pjInfoBuka() {
  var d = PJ.det; if (!d) { return; }
  PJ.ketukan = uuid();
  dlg('<h3>' + esc(tt('Ubah judul dan tujuan')) + '</h3><p class="m">' + esc(tt('Perubahan tidak perlu approval. Anggota Project akan diberi tahu.')) + '</p><label for="pjNama">' + esc(tt('Nama Project')) + ' <span>*</span></label><input id="pjNama" maxlength="200" autocomplete="off" value="' + esc(d.nama) + '">' + pjTujuanHtml(d.tujuan) +
    '<div class="galat" id="pjGalat" role="alert"></div><button id="pjKirim" onclick="pjInfoKirim()">' + esc(tt('Simpan')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
  var pn = el('pjNama'); if (pn) { pn.focus(); }
}
function pjInfoKirim() {
  var d = PJ.det, n = el('pjNama').value.trim(), t = el('pjTujuan').value.trim(), g = el('pjGalat'); if (!d) { return; }
  if (!n || !t) { g.textContent = tt('Nama dan tujuan wajib diisi.'); return; }
  if (n === d.nama && t === d.tujuan) { g.textContent = tt('Tidak ada perubahan.'); return; }
  pjTulisTim('proyek_info_ubah', {nama: n, tujuan: t});
}
function pjSelesaiBuka() {
  PJ.ketukan = uuid();
  dlg('<h3>' + esc(tt('Selesaikan Project?')) + '</h3><p class="m">' + esc(tt('Status menjadi Siap diselesaikan dan Leader dapat mengajukan Laporan Akhir. Bila progres kembali di bawah 100%, status turun otomatis ke Berjalan.')) + '</p><div class="galat" id="pjGalat" role="alert"></div><button id="pjKirim" onclick="pjTulisTim(\'proyek_selesai\',{aksi:\'SELESAIKAN\'})">' + esc(tt('Selesaikan Project')) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Batal')) + '</button>');
}
function pjBatalSelesaiBuka() { pjDlgAlasan(tt('Batalkan penyelesaian'), tt('Status kembali menjadi Berjalan. Deadline pengajuan Laporan Akhir tidak berubah.'), tt('Batalkan penyelesaian'), "pjTulisTim('proyek_selesai',{aksi:'BATALKAN',alasan:el('pjAlasan').value.trim()})", true); }
async function pjTulisTim(aksi, data) {
  var g = el('pjGalat'), b = el('pjKirim'); if (b) { b.disabled = true; } if (g) { g.textContent = ''; }
  data.project_id = PJ.id; data.kode_ketukan = PJ.ketukan; var r = await tulisAman(aksi, data);
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); PY = {id: '', lp: null, lm: null}; pjSesudah(aksi, data, r); return true; }
  PJ.ketukan = uuid(); if (b) { b.disabled = false; } if (g) { g.textContent = pesanHasil(r).teks; } return false;
}
