/* TEMPS-Web | js/app/44-pengingat.js | Web 1224 | 25 Des 2026
   Beranda Staff dan WM: kartu Asesmen + tombol pengingat (Asesmen dan/atau Weekly/Monthly Report) ke grup WhatsApp, berupa gambar kartu + teks.
   Hanya MEMBACA aksi yang sudah ada: nilai_peer_tinjau (siklus asesmen) dan final_ringkas (Hari Rapat). Tautan report diatur Staff di Konfigurasi (aksi server tautan_report_lihat/_simpan). Selama server belum punya aksi itu, tautan diisi per perangkat. */
var PGK = {asesmen: true, laporan: true, jenis: '', blob: null, url: '', info: null};
var PG_KUNCI = 'temps_ppt_laporan';
function pgLink() { if (PGK.tautan) { return PGK.tautan; } try { return localStorage.getItem(PG_KUNCI) || ''; } catch (e) { return PGK.link || ''; } }
function pgSimpanLink(v) { PGK.link = v; try { localStorage.setItem(PG_KUNCI, v); } catch (e) { /* abaikan */ } }
function pgLinkSah(v) { return /^https:\/\/\S+$/.test(v); }
/* Kartu Konfigurasi Staff "Pengingat Asesmen": tautan report + WM pengingat tetap. Hanya tampil bila server sudah mendukung (CH-260) */
async function pgKfgMuat() {
  var r = await ambil('tautan_report_lihat', {}, {senyap: true}), w = el('pgKfg');
  if (!w) { return; }
  if (!r || r.kode_hasil !== 'OK') { w.innerHTML = ''; return; }
  PGK.kfg = r.data || {}; PGK.tautan = PGK.kfg.tautan || ''; pgKfgGambar('');
}
function pgKfgGambar(pesan) {
  var w = el('pgKfg'), d = PGK.kfg; if (!w || !d) { return; }
  var isian = el('pgKfgIn') ? el('pgKfgIn').value : PGK.tautan;
  var opsi = [['', tt('Tidak ada')]].concat((d.anggota || []).map(function (x) { return [x.id, x.nama]; }));
  w.innerHTML = '<div class="kartu kel"><div class="kel-h"><span class="kel-i">' + ikon('konfigurasi') + '</span><h3>' + esc(tt('Pengingat Asesmen')) + '</h3></div>' +
    '<label class="m" for="pgKfgIn">' + esc(tt('Tautan Weekly/Monthly Report')) + '</label><input id="pgKfgIn" type="url" placeholder="https://..." value="' + esc(isian) + '"><button type="button" onclick="pgKfgSimpan(this)">' + esc(tt('Simpan')) + '</button>' +
    '<p class="m" style="margin:14px 0 6px">' + esc(tt('Pengingat tetap')) + '</p>' + ddHtml(tt('Pengingat tetap'), opsi, d.tetap_id || '', 'pgKfgTetap') +
    '<p class="m" style="margin:8px 0 0">' + esc(tt('Anggota ini selalu melihat tombol Ingatkan rekan saat asesmen dibuka, selain Danton hari itu. Tombol hilang bila asesmen rekan sudah lengkap.')) + '</p>' +
    '<p class="m" id="pgKfgKet" role="status"' + (pesan ? '' : ' hidden') + '>' + esc(pesan) + '</p></div>';
}
async function pgKfgTetap(id) {
  var r = await tulisAman('pengingat_tetap_simpan', {wm_id: id});
  if (r.kode_hasil === 'OK') { PGK.kfg.tetap_id = id; delete CA[caKunci('tautan_report_lihat', {})]; pgKfgGambar(tt('Pengingat tetap disimpan.')); } else { pgKfgGambar(pesanHasil(r).teks); }
}
async function pgKfgSimpan(b) {
  var v = el('pgKfgIn').value.trim(), k = el('pgKfgKet'), kabar = function (t) { k.textContent = t; k.hidden = false; };
  if (!pgLinkSah(v)) { kabar(tt('Isi tautan PPT yang diawali https://')); return; }
  b.disabled = true; var r = await tulisAman('tautan_report_simpan', {tautan: v}); b.disabled = false;
  if (r.kode_hasil === 'OK') { PGK.tautan = v; delete CA[caKunci('tautan_report_lihat', {})]; kabar(tt('Tautan disimpan.')); } else { kabar(pesanHasil(r).teks); }
}
function pgRep(j) { return j === 'Bulanan' ? 'Monthly Report' : 'Weekly Report'; }
var PG_HR = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'], PG_BL = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
/* Web 1212: kartu asesmen Beranda (sumber data lewat BS_SUMBER.asm). WM: hanya saat asesmen dibuka; tombol Ingatkan rekan hanya untuk Danton hari itu (Jumat libur: Danton Sabtu). */
function asmHariBuka() { var d = new Date(pgSekarang().substring(0, 10) + 'T00:00:00Z').getUTCDay(); return d === 5 || d === 6; }
function asmDanton(jad, saya, sabtu) {
  if (!jad || !jad.hari || !saya || !saya.person_id) { return false; }
  var hari = pgSekarang().substring(0, 10), cari = function (t) { return jad.hari.filter(function (x) { return x.tanggal === t; })[0]; };
  var x = cari(hari) || (hari === rkGeser(sabtu, -1) ? cari(sabtu) : null);
  return !!(x && x.danton && x.danton.id === saya.person_id);
}
function asmTombol(utama, teks, klik, ikonKirim) {
  return '<button type="button" class="' + (utama ? '' : 's ') + 'rk-wb" style="flex:1 1 0;min-width:0;margin:0;padding-left:6px;padding-right:6px;white-space:nowrap;font-size:clamp(11.5px,3.4vw,13.5px);display:flex;justify-content:center;align-items:center;gap:6px;min-height:46px" onclick="' + klik + '">' +
    (ikonKirim ? '<span style="display:inline-flex;width:16px;height:16px;flex:none">' + IK_KIRIM + '</span>' : '') + esc(tt(teks)) + '</button>';
}
function asmBingkai(judul, chip, isi, tombol) {
  return '<div class="kartu"><div class="bd-h lk1"><div class="tile t-yellow">' + ikon('tugas') + '</div><h3>' + esc(tt(judul)) + '</h3><span style="flex:1"></span>' + chip + '</div>' + isi +
    (tombol.length ? '<div style="display:flex;gap:8px;margin-top:12px">' + tombol.join('') + '</div>' : '') + '</div>';
}
function asmKartu(a) {
  var staff = khStaff(), d = a[0], info, e = d ? pnEfektif(d) : null;
  info = pgInfo(pgSekarang(), e && e.siklus, staff && a[1] ? a[1].periode : null);
  var buka = !!(e && e.siklus && e.boleh_ubah && info.terbuka), s = buka ? e.saya : null;
  var wajib = s ? Number(s.jumlah_wajib) || 0 : 0, isiN = s ? Number(s.jumlah_lengkap) || 0 : 0, selesai = wajib > 0 && isiN >= wajib;
  var pg = a[staff ? 2 : 3] || {};   // CH-260: {tetap, peer_lengkap}; kosong bila server lama
  var danton = !staff && buka && (!!pg.tetap || asmDanton(a[2], a[1], info.sabtu));
  if (!buka || (!staff && !wajib && !danton)) { return ''; }   // Web 1274: kartu asesmen (termasuk Pengingat Tim) hanya tampil saat periode asesmen dibuka
  if (!buka) {
    return asmBingkai('Pengingat Tim', '<span class="pn-chip pn-k0">' + esc(tt('Asesmen belum dibuka')) + '</span>',
      '<p style="margin:10px 0 0">' + esc(tt('Ingatkan tim di grup WhatsApp untuk mengisi')) + ' <b>' + esc(pgRep(info.jenis)) + '</b>.</p><p class="m" style="margin:8px 0 0">' + esc(tt('Deadline')) + ': <b>' + esc(info.batas + ' ' + info.jam) + '</b></p>',
      [asmTombol(false, 'Ingatkan tim', 'pgBuka()', true)]);
  }
  var teks = selesai ? esc(tt(staff ? 'Semua anggota sudah Anda nilai.' : 'Semua rekan sudah Anda nilai. Terima kasih.'))
    : (!wajib ? esc(tt('Asesmen minggu ini sedang dibuka.')) : esc(tt(staff ? 'Nilai anggota tim Anda untuk minggu' : 'Nilai rekan setim Anda untuk minggu')) + ' <b>' + esc(info.minggu.replace(/ \d{4}$/, '')) + '</b>.');
  if (staff) { teks += ' <b>' + esc(pgRep(info.jenis)) + '</b> ' + esc(tt('ditutup di waktu yang sama.')); }
  var tutup = esc(tt('Ditutup')) + ' <b>' + esc(info.batas.replace('Sabtu', 'Sab') + ' ' + info.jam) + '</b>';
  var isi = '<p style="margin:10px 0 0">' + teks + '</p>' +
    (wajib ? '<div class="pn-brw" style="margin-top:10px"><div class="pn-bar' + (selesai ? ' pn-fin' : '') + '"><i style="width:' + Math.min(100, Math.round(100 * isiN / wajib)) + '%"></i></div></div>' : '') +
    '<p class="m" style="margin:8px 0 0;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><span>' + (wajib ? isiN + ' / ' + wajib + ' ' + esc(tt(staff ? 'anggota sudah Anda nilai' : 'rekan sudah Anda nilai')) : '') + '</span><span>' + tutup + '</span></p>';
  var t = [];
  if (wajib && !selesai) { t.push(asmTombol(true, isiN ? 'Lanjutkan asesmen' : 'Isi asesmen', "buka('nilai')")); }
  if ((staff || danton) && !pg.peer_lengkap) { t.push(asmTombol(false, staff ? 'Ingatkan tim' : 'Ingatkan rekan', 'pgBuka()', true)); }
  return asmBingkai(staff ? 'Asesmen Tim' : 'Asesmen Rekan', '<span class="pn-chip ' + (selesai ? 'pn-k3' : 'pn-k2') + '">' + esc(selesai ? '✓ ' + tt('Selesai') : tt('Terbuka')) + '</span>', isi, t);
}
function pgSekarang() { return new Date(Date.now() + 7 * 3600000).toISOString().replace('T', ' ').substring(0, 19); }   // WIB
function pgTglPendek(t) { return +t.substring(8, 10) + ' ' + PG_BL[+t.substring(5, 7) - 1]; }
function pgSabtuTerakhir(t) { return rkGeser(t, 7).substring(5, 7) !== t.substring(5, 7); }
/* Susun keadaan minggu ini. siklus = d.siklus dari nilai_peer_tinjau; periode = d.periode dari final_ringkas (boleh kosong). */
function pgInfo(now, siklus, periode) {
  var hari = now.substring(0, 10), dow = new Date(hari + 'T00:00:00Z').getUTCDay(), sabtu = rkGeser(hari, 6 - dow);
  var jam = (periode && periode.jam_tutup) || '12:00';
  if (dow === 0) { sabtu = rkGeser(hari, 6); }
  if (now > sabtu + ' ' + jam + ':00') { sabtu = rkGeser(sabtu, 7); }
  var w = function (v) { return String(v || '').replace('T', ' ').substring(0, 19); };   // Web 1211: server menulis waktu dengan 'T'
  var buka = !!(siklus && siklus.sabtu === sabtu && w(siklus.tutup) > now && w(siklus.buka) <= now);
  if (buka) { jam = w(siklus.tutup).substring(11, 16); }
  var hr = periode && periode.hari_rapat, bulanan = hr && hr.substring(0, 7) === sabtu.substring(0, 7) ? hr === sabtu : pgSabtuTerakhir(sabtu);
  var senin = rkGeser(sabtu, -5);
  return {sabtu: sabtu, jam: jam.replace(':', '.'), terbuka: buka, jenis: bulanan ? 'Bulanan' : 'Mingguan',
    minggu: (senin.substring(5, 7) === sabtu.substring(5, 7) ? +senin.substring(8, 10) : pgTglPendek(senin)) + ' - ' + pgTglPendek(sabtu) + ' ' + sabtu.substring(0, 4),
    bulan: SKP_BLN[+sabtu.substring(5, 7) - 1] + ' ' + sabtu.substring(0, 4), batas: 'Sabtu, ' + pgTglPendek(sabtu)};
}
function pgTautanAs() { return location.origin + '/assessment'; }

/* Pesan grup selalu berbahasa Indonesia. Web 1323: sebelum hari deadline berupa sapaan (Staff "guys", Working Member "teman-teman"); pada hari deadline berupa REMINDER tanpa sapaan. */
function pgTeks(o) {
  var i = o.info, dua = o.asesmen && o.laporan, lap = pgRep(o.jenis), waktu = o.jenis === 'Bulanan' ? 'bulan' : 'pekan';
  var isi = dua ? 'isi *Asesmen Mingguan* dan update *' + lap + '* masing-masing' : (o.asesmen ? 'isi *Asesmen Mingguan*' : 'update *' + lap + '* masing-masing');
  var tautan = (o.asesmen ? '📝 Asesmen Mingguan: ' + pgTautanAs() + (dua ? '\n' : '') : '') + (o.laporan ? '🔗 ' + lap + ': ' + o.link : '');
  var sapa = 'Halo, ' + (khStaff() ? 'guys' : 'teman-teman') + '!\n\n';
  if (pgSekarang().substring(0, 10) === i.sabtu) {   // hari deadline
    return '*REMINDER!* ⏰\n\n' + '*Deadline*-nya hari ini, ya. Yang belum, mohon segera ' + isi + ' sebelum *pukul ' + i.jam + '*:\n\n' + tautan + '\n\nAbaikan jika sudah mengisinya.\nTerima kasih!';
  }
  return sapa + 'Jangan lupa ' + isi + ', ya. Ditunggu sampai *' + i.batas + ' pukul ' + i.jam + '* lewat link berikut:\n\n' + tautan + '\n\nAkhirnya ' + waktu + ' ini hampir selesai yaaa' + (khStaff() ? '' : ' 🙌') + '\nSemangat terus semuanya! Terima kasih.';
}
function pgQr(c, teks, x, y, sisi) {
  var q = window.qrcode(0, 'M'); q.addData(teks); q.make();
  var n = q.getModuleCount(), m = Math.floor(sisi / (n + 4)), o = Math.floor((sisi - m * n) / 2), r, k;
  c.fillStyle = '#ffffff'; rkgRR(c, x, y, sisi, sisi, 20); c.fill(); c.fillStyle = '#0B4F4D';
  for (r = 0; r < n; r++) { for (k = 0; k < n; k++) { if (q.isDark(r, k)) { c.fillRect(x + o + k * m, y + o + r * m, m, m); } } }
}
function pgFont(w, px, serif) { return w + ' ' + px + 'px ' + (serif ? '"DM Serif Display",serif' : '"DM Sans",sans-serif'); }
function pgTulis(c, s, x, y, font, warna, rata) { c.font = font; c.fillStyle = warna; c.textAlign = rata || 'left'; c.fillText(s, x, y); }
function pgBaris(c, s, x, y, lebar, lh, font, warna, rata) { c.font = font; rkgWrap(c, s, lebar).forEach(function (b, i) { pgTulis(c, b, x, y + i * lh, font, warna, rata); }); return y + rkgWrap(c, s, lebar).length * lh; }
function pgKaki(c, W, H, logo, pt) {   // WEB 1323: kiri logo + nama perusahaan, kanan TEMPS + logo
  var y = H - 64;   // WEB 1324: garis kaki sejajar dengan kartu RKH, logo ringkas
  c.save(); c.shadowColor = 'rgba(11,79,77,.35)'; c.shadowBlur = 14; c.shadowOffsetY = -6; c.fillStyle = '#D3EAE5'; c.fillRect(0, y, W, 64); c.restore();
  c.fillStyle = '#0E7C7B'; c.fillRect(0, y, W, 4);
  pgKakiIsi(c, W, H, logo, pt, {ukuran: 40});
}
// WEB 1324: posisi dan ukuran logo, nama, dan kepanjangan/departemen, dipakai semua gambar. Latar dan warna tetap milik tiap gambar (g).
function pgKakiIsi(c, W, H, logo, pt, g) {
  g = g || {}; var S = g.ukuran || 60, k = S / 60, mx = g.ukuran ? 28 : 44, lt = H - (g.ukuran ? S + 12 : 76);   // ukuran 40 = kaki ringkas (dari kartu RKH)
  var wNama = g.nama || '#12312D', wSub = g.sub || '#4F6B67', wTemps = g.temps || '#0E7C7B';
  function pas(t1, f1, k1, t2, f2, k2, x, rata, spasi) {   // dua baris rapat (jarak 8px), ditengahkan pada tinggi logo
    var a1 = 0, a2 = 0; c.textAlign = rata; c.textBaseline = 'alphabetic';
    if (t1) { c.font = f1; a1 = c.measureText(t1).actualBoundingBoxAscent || 20; }
    if (t2) { c.font = f2; a2 = c.measureText(t2).actualBoundingBoxAscent || 13; }
    var atas = lt + S / 2 - (a1 + (t1 && t2 ? 8 * k : 0) + a2) / 2;   // ekor huruf (g, y) tidak dihitung agar jarak atas = bawah
    if (t1) { c.font = f1; c.fillStyle = k1; if (spasi && 'letterSpacing' in c) { c.letterSpacing = spasi; } c.fillText(t1, x, atas + a1, 430); if (spasi && 'letterSpacing' in c) { c.letterSpacing = '0px'; } }
    if (t2) { c.font = f2; c.fillStyle = k2; c.fillText(t2, x, atas + a1 + (t1 ? 8 * k : 0) + a2, 430); }
  }
  if (logo) { c.save(); rkgRR(c, W - mx - S, lt, S, S, 15 * k); c.clip(); c.drawImage(logo, W - mx - S, lt, S, S); c.restore(); }
  pas('TEMPS', (g.fontTemps || pgFont(400, 30, true)).replace('30px', 30 * k + 'px'), wTemps, 'Team Management & Performance System', pgFont(400, 17 * k), wSub, W - mx - S - 15 * k, 'right', g.spasiTemps);
  var tx = mx; pt = pt || {};
  if (pt.logo) { c.fillStyle = '#ffffff'; rkgRR(c, mx, lt, S, S, 15 * k); c.fill(); var sk = Math.min(48 * k / pt.logo.width, 48 * k / pt.logo.height); c.drawImage(pt.logo, mx + S / 2 - pt.logo.width * sk / 2, lt + S / 2 - pt.logo.height * sk / 2, pt.logo.width * sk, pt.logo.height * sk); tx = mx + 75 * k; }
  c.font = pgFont(400, 17 * k); var wk = c.measureText('Team Management & Performance System').width, px = 27 * k;   // nama perusahaan selebar tulisan sisi kanan agar simetris
  for (; px > 16 * k; px--) { c.font = '800 ' + px + 'px Montserrat,sans-serif'; if (c.measureText(pt.nama || '').width <= wk) { break; } }
  pas(pt.nama, '800 ' + px + 'px Montserrat,sans-serif', wNama, pt.departemen, pgFont(400, 17 * k), wSub, tx, 'left');
}
function pgKartu(c, y, h) { c.save(); c.shadowColor = 'rgba(11,79,77,.12)'; c.shadowBlur = 24; c.shadowOffsetY = 10; c.fillStyle = '#ffffff'; rkgRR(c, 44, y, 992, h, 30); c.fill(); c.restore(); c.strokeStyle = '#D7ECE7'; c.lineWidth = 2; rkgRR(c, 44, y, 992, h, 30); c.stroke(); }
function pgIkon(c, n, x, y, warna) {   // ikon kecil: 0 daftar centang, 1 layar presentasi
  c.fillStyle = n ? '#FDF0DA' : '#E3F2EF'; rkgRR(c, x, y, 76, 76, 20); c.fill(); c.save(); c.strokeStyle = warna; c.lineWidth = 5; c.lineCap = 'round'; c.lineJoin = 'round';
  if (!n) { [0, 1, 2].forEach(function (k) { var b = y + 22 + k * 16; c.beginPath(); c.moveTo(x + 16, b); c.lineTo(x + 21, b + 5); c.lineTo(x + 29, b - 5); c.stroke(); c.beginPath(); c.moveTo(x + 39, b); c.lineTo(x + 60, b); c.stroke(); }); }
  else { rkgRR(c, x + 15, y + 17, 46, 32, 6); c.stroke(); c.beginPath(); c.moveTo(x + 38, y + 50); c.lineTo(x + 38, y + 62); c.moveTo(x + 26, y + 62); c.lineTo(x + 50, y + 62); c.stroke(); c.beginPath(); c.moveTo(x + 25, y + 40); c.lineTo(x + 34, y + 31); c.lineTo(x + 41, y + 36); c.lineTo(x + 51, y + 26); c.stroke(); }
  c.restore();
}
function pgDeadline(c, W, y, h, judul, i) {
  var zona = i.zona || 'WIB';
  c.fillStyle = '#0E3F3C'; rkgRR(c, 44, y, W - 88, h, 30); c.fill();
  c.fillStyle = '#FFD97A'; rkgRR(c, 80, y + h / 2 - 40, 80, 80, 18); c.fill(); c.fillStyle = '#0E3F3C'; c.fillRect(80, y + h / 2 - 18, 80, 6);
  pgTulis(c, String(+i.sabtu.slice(8)), 120, y + h / 2 + 28, pgFont(700, 36), '#0E3F3C', 'center');
  pgTulis(c, judul, 186, y + h / 2 - 19, pgFont(400, 24), '#BFE5E0'); pgTulis(c, i.batas, 186, y + h / 2 + 39, pgFont(400, 50, true), '#ffffff');
  c.font = pgFont(700, 34); var w = c.measureText(zona).width;
  pgTulis(c, zona, W - 90, y + h / 2 + 25, pgFont(700, 34), '#FFD97A', 'right'); pgTulis(c, i.jam, W - 104 - w, y + h / 2 + 25, pgFont(700, 62), '#FFD97A', 'right');
}
function pgGambar(o, logo) {   // WEB 1323: tanpa ikon di kepala kartu
  var i = o.info, dua = o.asesmen && o.laporan, cv = document.createElement('canvas'), W = 1080, H = 1350; cv.width = W; cv.height = H;
  var c = cv.getContext('2d'), g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#EEF7F5'); g.addColorStop(1, '#ffffff'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.textBaseline = 'alphabetic';
  g = c.createLinearGradient(0, 0, W, 150); g.addColorStop(0, '#0B4F4D'); g.addColorStop(1, '#0E7C7B'); c.fillStyle = g; c.fillRect(0, 0, W, 150);
  var bul = o.jenis === 'Bulanan', judul = dua ? 'Tugas ' + (bul ? 'Bulanan' : 'Mingguan') : (o.asesmen ? 'Asesmen Mingguan' : pgRep(o.jenis));
  var sub = dua ? 'Reminder! Asesmen dan ' + pgRep(o.jenis) : (o.asesmen ? 'Penilaian rekan setim (Peer)' : 'PPT di Canva');
  var per = !o.asesmen && bul ? i.bulan : i.minggu, th = dua ? 190 : 150;
  if (dua) {
    [[40, 300, 260, 'rgba(14,124,123,.20)'], [1060, 700, 300, 'rgba(95,191,169,.24)'], [60, 1180, 240, 'rgba(242,184,75,.22)']].forEach(function (q) { var r = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], q[2]); r.addColorStop(0, q[3]); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, W, H); });
  }
  g = c.createLinearGradient(0, 0, W, th); g.addColorStop(0, '#0B4F4D'); g.addColorStop(1, '#0E7C7B'); c.fillStyle = g; c.fillRect(0, 0, W, th);
  c.fillStyle = 'rgba(255,255,255,.08)'; [[700, 20, 90], [800, 130, 50], [620, 120, 30]].forEach(function (q) { c.beginPath(); c.arc(q[0], q[1], q[2], 0, Math.PI * 2); c.fill(); });
  pgTulis(c, judul, 44, dua ? 100 : 76, pgFont(400, dua ? 68 : 42, true), '#ffffff'); pgTulis(c, sub, 44, dua ? 148 : 112, pgFont(400, dua ? 27 : 22), '#CFEDE9');
  c.font = pgFont(600, 22); var pw = c.measureText(per).width + 44, py = th / 2 - 26; c.fillStyle = 'rgba(255,255,255,.18)'; rkgRR(c, W - 40 - pw, py, pw, 52, 26); c.fill(); pgTulis(c, per, W - 40 - pw / 2, py + 34, pgFont(600, 22), '#ffffff', 'center');
  var y = 218;
  if (!dua) {
    pgTulis(c, o.asesmen ? 'Sudah isi Asesmen' : 'Sudah update ' + pgRep(o.jenis), W / 2, 262, pgFont(400, 78, true), '#12312D', 'center');
    pgTulis(c, (!o.asesmen && bul ? 'bulan' : 'minggu') + ' ini?', W / 2, 348, pgFont(400, 78, true), '#0E7C7B', 'center'); y = 400;
    pgDeadline(c, W, y, 140, 'Deadline', i); y += 168;
  }
  var lapIsi = bul ? 'Rangkuman kegiatan dan capaian bulan ini.' : 'Kegiatan dan progres minggu ini.';
  if (dua) {
    [['Asesmen', 'Nilai setiap rekan setim Anda.', 'Jujur, berdasarkan kejadian minggu ini.', pgTautanAs(), 'Pindai untuk menilai', '#0E7C7B'],
      [pgRep(o.jenis), 'Isi slide bagian Anda.', lapIsi, o.link, 'Pindai untuk mengisi', '#E0962B']].forEach(function (s, n) {
      pgKartu(c, y, 418); c.save(); rkgRR(c, 44, y, W - 88, 418, 30); c.clip(); c.fillStyle = s[5]; c.fillRect(44, y, 16, 418); c.restore();
      pgIkon(c, n, 94, y + 64, s[5]); pgTulis(c, s[0], 190, y + 119, pgFont(400, 54, true), '#12312D');
      var t = pgBaris(c, s[1], 94, y + 220, 550, 44, pgFont(400, 33), '#12312D'); pgBaris(c, s[2], 94, t + 18, 550, 36, pgFont(400, 26), '#4F6B67');
      c.strokeStyle = '#D7ECE7'; c.lineWidth = 2; rkgRR(c, 686, y + 24, 314, 314, 20); c.stroke(); pgQr(c, s[3], 688, y + 26, 310); pgTulis(c, s[4], 843, y + 378, pgFont(700, 24), s[5], 'center'); y += 442;
    });
    pgDeadline(c, W, 1104, 150, 'Deadline', i);
    pgKaki(c, W, H, logo, o.pt);
  } else {
    var langkah = o.asesmen ? [['Buka menu Asesmen di TEMPS', 'Lewat tautan atau kode QR di bawah'], ['Nilai setiap rekan di daftar', 'Jujur, berdasarkan kejadian minggu ini'], ['Pastikan statusnya lengkap', 'Sebelum deadline di atas']]
      : [['Buka PPT di Canva', 'Lewat tautan atau kode QR di bawah'], ['Isi slide bagian Anda', lapIsi], ['Periksa kembali', 'Pastikan sudah lengkap sebelum rapat']];
    langkah.forEach(function (l, n) {
      c.fillStyle = '#ffffff'; rkgRR(c, 44, y, W - 88, 96, 24); c.fill(); c.strokeStyle = '#D7ECE7'; c.lineWidth = 2; c.stroke();
      c.fillStyle = '#0E7C7B'; c.beginPath(); c.arc(97, y + 48, 27, 0, Math.PI * 2); c.fill(); pgTulis(c, String(n + 1), 97, y + 57, pgFont(700, 25), '#ffffff', 'center');
      pgTulis(c, l[0], 146, y + 43, pgFont(700, 28), '#12312D'); pgTulis(c, l[1], 146, y + 75, pgFont(400, 22), '#4F6B67'); y += 112;
    });
    pgTulis(c, 'Pindai untuk mengisi', 44, H - 212, pgFont(400, 42, true), '#12312D'); pgTulis(c, o.asesmen ? pgTautanAs().replace('https://', '') : 'PPT ' + pgRep(o.jenis) + ' di Canva', 44, H - 164, pgFont(400, 24), '#4F6B67');
    pgQr(c, o.asesmen ? pgTautanAs() : o.link, W - 284, H - 318, 240);
    pgKaki(c, W, H, logo, o.pt);
  }
  return cv;
}

/* ---- dialog ---- */
async function pgBuka() {
  PGK.info = null; PGK.asesmen = true; PGK.laporan = true; PGK.jenis = '';
  dlg('<h3>' + esc(tt('Kirim pengingat')) + '</h3><p class="m">' + esc(tt('Memuat…')) + '</p>');
  var st = khStaff(), rs = await Promise.all([ambil(st ? 'nilai_peer_tinjau' : 'nilai_peer_lihat', {}), st ? ambil('final_ringkas', fnlData(), {cache: true}) : null, ambil('tautan_report_lihat', {}, {senyap: true})]);   // WM: Hari Rapat = Sabtu terakhir bulan
  if (!el('dlg')) { return; }
  var a = rs[0] && rs[0].kode_hasil === 'OK' ? rs[0].data : null, f = rs[1] && rs[1].kode_hasil === 'OK' ? rs[1].data : null;
  PGK.info = pgInfo(pgSekarang(), a && a.siklus, f && f.periode);
  PGK.asesmen = PGK.info.terbuka; PGK.jenis = PGK.info.jenis;
  PGK.tautan = rs[2] && rs[2].kode_hasil === 'OK' && rs[2].data ? rs[2].data.tautan || '' : '';
  PGK.info.zona = (rs[2] && rs[2].data && rs[2].data.zona) || 'WIB';
  pgForm();
}
function pgCek(k, judul, ket, mati) {
  return '<label class="rd" style="margin:8px 0' + (mati ? ';opacity:.55' : '') + '"><input type="checkbox" style="width:auto;margin:2px 0 0"' + (PGK[k] ? ' checked' : '') + (mati ? ' disabled' : '') + ' onchange="PGK.' + k + '=this.checked;pgForm()"><span><b>' + esc(tt(judul)) + '</b><span class="m" style="display:block;margin:2px 0 0">' + esc(tt(ket)) + '</span></span></label>';
}
function pgForm() {
  var i = PGK.info; if (!i) { return; }
  var h = '<h3>' + esc(tt('Kirim pengingat')) + '</h3><div class="pg-isi dlg-bisa-x"></div>' + pgCek('asesmen', 'Asesmen', i.terbuka ? 'Rekan setim, minggu ini' : 'Asesmen sedang tidak dibuka', !i.terbuka) + pgCek('laporan', pgRep(PGK.jenis), 'PPT di Canva');
  if (PGK.laporan) {
    if (!PGK.tautan) { h += '<label class="m" for="pgLinkIn">' + esc(tt('Tautan PPT')) + ' *</label><input id="pgLinkIn" type="url" placeholder="https://..." value="' + esc(pgLink()) + '" oninput="pgSimpanLink(this.value.trim())">'; }
  }
  h += '<p class="m">' + esc(tt('Deadline')) + ': <b>' + esc(i.batas + ' ' + i.jam) + '</b></p><p class="m" id="pgGalat" role="alert" hidden></p><div class="rk-wbs"><button type="button" class="rk-wb" onclick="pgPratinjau()"' + (PGK.asesmen || PGK.laporan ? '' : ' disabled') + '>' + esc(tt('Pratinjau')) + '</button></div>';
  dlg(h);
}
async function pgPratinjau() {
  var o = {info: PGK.info, asesmen: PGK.asesmen, laporan: PGK.laporan, jenis: PGK.jenis, link: pgLink()};
  if (o.laporan && !pgLinkSah(o.link)) { var e = el('pgGalat'); if (e) { e.textContent = tt('Isi tautan PPT yang diawali https://'); e.hidden = false; } return; }
  var t = pgTeks(o), jam = rkgJam(); if (PGK.url) { try { URL.revokeObjectURL(PGK.url); } catch (x) { /* abaikan */ } }
  var S = PGK.kirim = {teks: t, blob: null}; PGK.url = '';
  dlg('<h3 class="pg-isi">' + esc(tt('Kirim pengingat')) + '</h3><p class="m">' + esc(tt('Pratinjau pesan di grup WhatsApp. Pilih grup tujuan pada langkah berikutnya.')) + '</p>' +
    '<div class="wa"><div class="wa-h"><div class="wa-av">' + WA_IK.orang + '</div><div class="wa-hn"><b>' + esc(tt('Grup WhatsApp')) + '</b><span>' + esc(tt('Pratinjau pesan')) + '</span></div></div>' +
    '<div class="wa-b"><div class="wa-m wa-g" id="waG"><div class="wa-gs"></div></div><div class="wa-m wa-t"><div class="wa-tx" style="overflow-wrap:anywhere">' + esc(t).replace(/\*([^*\n]+)\*/g, '<b>$1</b>') + '</div><div class="wa-w">' + jam + ' ' + WA_TICK + '</div></div></div></div>' +
    '<p class="m" id="rkWaKet" role="status" hidden></p><div class="rk-wbs dlg-bisa-x" style="flex-wrap:nowrap">' +
    '<button type="button" class="s rk-wb" id="pgSalinGbr" style="flex:1 1 0;min-width:0;justify-content:center;white-space:nowrap;padding-left:6px;padding-right:6px;gap:6px;font-size:clamp(11.5px,3.4vw,13.5px)" onclick="pgSalinGambar()" disabled>' + IK_SALIN + '<span>' + esc(tt('Copy gambar')) + '</span></button>' +
    '<button type="button" class="rk-wb" id="pgBagiBtn" style="flex:1 1 0;min-width:0;justify-content:center;white-space:nowrap;padding-left:6px;padding-right:6px;gap:6px;font-size:clamp(11.5px,3.4vw,13.5px)" onclick="pgBagikan()" disabled>' + IK_KIRIM + esc(tt('Ingatkan Team')) + '</button></div>');
  try {
    await sertMuatSkrip(SRT_LIB.qr, function () { return typeof window.qrcode === 'function'; });
    try { await Promise.all([document.fonts.load('400 40px "DM Serif Display"'), document.fonts.load('400 24px "DM Sans"'), document.fonts.load('700 24px "DM Sans"'), document.fonts.load('800 27px Montserrat')]); } catch (x) { /* pakai fon cadangan */ }
    var logo = await new Promise(function (ok) { var m = new Image(); m.onload = function () { ok(m); }; m.onerror = function () { ok(null); }; m.src = '/img/ikon-192.png'; });
    var rd = await ambil('aset_dok_lihat', {}), ad = rd && rd.kode_hasil === 'OK' && rd.data ? rd.data : {}, pn = ad.penerbit || {};
    o.pt = {logo: await psjGambarMuat(ad.logo ? ad.logo.gambar : ''), nama: String(pn.nama_perusahaan || '').replace(/^PT\.?\s+/i, ''), departemen: String(pn.departemen || '').replace(/\s+Department$|^Departemen\s+/i, '')};
    var cv = pgGambar(o, logo), blob = await new Promise(function (ok) { cv.toBlob(ok, 'image/png'); });
    if (PGK.kirim !== S || !el('waG') || !blob) { return; }
    S.blob = blob; PGK.url = URL.createObjectURL(blob);
    el('waG').innerHTML = '<div class="wa-gi"><img alt="' + esc(tt('Kartu pengingat')) + '" src="' + PGK.url + '" width="1080" height="1350"><div class="wa-gw">' + jam + ' ' + WA_TICK + '</div></div>';
  } catch (x) {
    if (PGK.kirim !== S || !el('waG')) { return; }
    el('waG').remove(); rkKirimKet(tt('Gambar kartu tidak dapat dibuat. Pesan teks tetap bisa dikirim.'));
  }
  if (PGK.kirim === S) { var b = el('pgBagiBtn'), u = el('pgSalinGbr'); if (b) { b.disabled = false; } if (u && S.blob) { u.disabled = false; } }
}
async function pgSalinGambar() {
  var S = PGK.kirim; if (!S || !S.blob) { return; }
  var ok = await rkTulisPapan(S.blob);
  if (!ok) { pgUnduh(); rkKirimKet(tt('Gambar tidak bisa disalin di peramban ini, jadi disimpan ke perangkat.')); return; }
  var b = el('pgSalinGbr'); if (b) { b.innerHTML = IK_CEK + '<span>' + esc(tt('Tersalin')) + '</span>'; clearTimeout(PGK.salinT); PGK.salinT = setTimeout(function () { var x = el('pgSalinGbr'); if (x) { x.innerHTML = IK_SALIN + '<span>' + esc(tt('Copy gambar')) + '</span>'; } }, 1800); }
}
function pgUnduh() {
  if (!PGK.url) { return; }
  var a = document.createElement('a'); a.href = PGK.url; a.download = 'Pengingat ' + PGK.info.sabtu + '.png'; document.body.appendChild(a); a.click(); a.remove();
  rkKirimKet(tt('Gambar pengingat disimpan.'));
}
async function pgBagikan() {   // WEB 1222: gambar disalin; HP: lembar bagikan (gambar + teks); komputer: tautan wa.me
  var S = PGK.kirim, salin = rkTulisPapan(S.blob), data = null;
  if (rkHp() && navigator.share) {
    if (S.blob) { try { var f = new File([S.blob], 'Pengingat ' + PGK.info.sabtu + '.png', {type: 'image/png'}); if (navigator.canShare && navigator.canShare({files: [f]})) { data = {files: [f], text: S.teks}; } } catch (e) { data = null; } }
    if (!data) { data = {text: S.teks}; }
    navigator.share(data).then(function () { tutupDlg(); }, function () {}); return;
  }
  var disalin = await salin, w = window.open('https://api.whatsapp.com/send?text=' + encodeURIComponent(S.teks), '_blank');
  if (!w) { rkKirimKet(tt('Peramban menahan jendela baru. Izinkan pop-up untuk TEMPS, lalu tekan lagi.')); return; }
  try { w.opener = null; } catch (e) { /* abaikan */ }
  rkKirimKet(tt(disalin ? 'Teks sudah terisi dan gambar tersalin. Pilih grup, tempel gambar (Ctrl+V), lalu kirim.' : 'Teks sudah terisi. Gambar tidak tersalin: tekan Copy gambar, lalu tempel di grup.'));
}
Object.assign(KAMUS, {'Kirim pengingat': 'Send reminder', 'Rekan setim, minggu ini': 'Teammates, this week', 'Asesmen sedang tidak dibuka': 'Assessment is not open', 'PPT di Canva': 'Slides in Canva', 'Laporan': 'Report',
  'Mingguan': 'Weekly', 'Bulanan': 'Monthly', 'Tautan PPT': 'Slides link', 'Batas waktu': 'Deadline', 'Isi tautan PPT yang diawali https://': 'Enter a slides link starting with https://', 'Kartu pengingat': 'Reminder card', 'Gambar pengingat disimpan.': 'Reminder image saved.', 'Kegiatan di luar jam kerja': 'Activity outside working hours'});
Object.assign(KAMUS, {"Asesmen Rekan": "Peer Assessment", "Asesmen Tim": "Team Assessment", "Pengingat Tim": "Team Reminder", "Lanjutkan asesmen": "Continue assessment", "Isi asesmen": "Start assessment", "Ingatkan rekan": "Remind peers", "Ingatkan tim": "Remind team", "Asesmen belum dibuka": "Assessment not open yet", "Ingatkan tim di grup WhatsApp untuk mengisi": "Remind the team in the WhatsApp group to fill in", "Semua anggota sudah Anda nilai.": "You have assessed every member.", "Semua rekan sudah Anda nilai. Terima kasih.": "You have assessed every peer. Thank you.", "Asesmen minggu ini sedang dibuka.": "This week's assessment is open.", "Nilai anggota tim Anda untuk minggu": "Assess your team members for week", "Nilai rekan setim Anda untuk minggu": "Assess your teammates for week", "sama.": "uses the same deadline.", "Batas": "The deadline for", "rekan selesai": "peers done", "anggota selesai": "members done", "rekan sudah Anda nilai": "teammates rated by you", "anggota sudah Anda nilai": "members rated by you", "Penilaian Anda lengkap": "Your ratings are complete"});
Object.assign(KAMUS, {'Tautan Weekly/Monthly Report': 'Weekly/Monthly Report link', 'Tautan disimpan.': 'Link saved.'});
Object.assign(KAMUS, {'ditutup di waktu yang sama.': 'closes at the same time.'});
Object.assign(KAMUS, {'Ingatkan Team': 'Remind team'});
Object.assign(KAMUS, {'Pengingat Asesmen': 'Assessment Reminder', 'Pengingat tetap': 'Fixed reminder', 'Tidak ada': 'None', 'Semua anggota': 'All members', 'Pengingat tetap disimpan.': 'Fixed reminder saved.',
  'Anggota ini selalu melihat tombol Ingatkan rekan saat asesmen dibuka, selain Danton hari itu. Tombol hilang bila asesmen rekan sudah lengkap.': 'This member always sees the Remind peers button while the assessment is open, in addition to the day Danton. The button disappears once peer assessment is complete.'});
