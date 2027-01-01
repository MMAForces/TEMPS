/* Kartu ucapan ulang tahun (Web 1266). Tombol "Kirim" di Beranda > Acara Mendatang > Ulang tahun, Mode Staff untuk anggota timnya, dan anggota untuk Staff-nya (CH-268), pada hari ulang tahunnya.
   Data: tim_saya (nama lengkap, jabatan, institusi), foto_kecil, aset_dok_lihat (logo dan nama perusahaan, department). Kartu digambar di peramban (PNG 1080x1350).
   Tidak ada yang terkirim otomatis: di HP membuka menu Bagikan, di laptop menyalin gambar dan membuka wa.me dengan teks terisi. Tampilan dialog mengikuti Kirim RKH. */
/* Web 1316: teks WhatsApp ucapan (ultah dan hari libur): judul tebal dan salam penutup; pratinjau meniru tebal *...* dan miring _..._ WhatsApp */
var KU_SALAM = '\n\nSalam hangat,\n*Segenap Tim*';
function kuTampil(t) { return esc(t).replace(/\*([^*\n]+)\*/g, '<b>$1</b>').replace(/(^|\n)_([^\n]+?)_(?= |\n|$)/g, '$1<i>$2</i>'); }
Object.assign(KAMUS, {'Hari libur': 'Holidays', 'Ubah hari libur': 'Edit holiday', 'Kutipan': 'Quote', 'Sumber kutipan': 'Quote source', 'Kirim ucapan': 'Send wishes', 'Kirim': 'Send', 'Kartu ucapan ulang tahun': 'Birthday greeting card', 'Ucapan': 'Greeting', 'Unduh': 'Download', 'Kartu gagal dibuat. Coba lagi.': 'Card could not be created. Try again.', 'Anggota tidak ditemukan di tim Anda.': 'Member not found in your team.', 'Pratinjau pesan di WhatsApp. Pilih tujuan pada langkah berikutnya.': 'Message preview in WhatsApp. Choose the recipient in the next step.', 'Caption juga disalin. Kalau tidak ikut terisi, tempel di WhatsApp.': 'The caption is also copied. If it does not appear, paste it in WhatsApp.', 'Teks sudah terisi. Gambar disimpan ke perangkat, lampirkan di WhatsApp.': 'The text is filled in. The image was saved to your device, attach it in WhatsApp.'});
var KU_UCAPAN = 'Terima kasih atas dedikasi dan semangat setiap hari. Semoga di usia yang baru, selalu diberikan kesehatan, kebahagiaan, dan dilapangkan jalan untuk terus bertumbuh. \uD83D\uDCAA\uD83C\uDFFC';
var KU_UCAPAN_ATASAN = 'Terima kasih sudah membimbing kami dan selalu memberi ruang untuk belajar. Semoga tahun ini membawa banyak kabar baik, kesehatan, dan semangat baru.';   // CH-268: ucapan dari anggota untuk Staff-nya
var KU_ATASAN = {};
var KU = {d: null, blob: null, urut: 0, tunda: null};
function kuTombol(x, t) {   // dipakai bdUltahBaris: pada harinya, bukan diri sendiri; Mode Staff untuk anggota tim, anggota untuk Staff-nya (x.atasan dari server)
  if (bdSelisih(t) > 0 || !x.id || (PROF_C && x.id === PROF_C.person_id)) { return ''; }
  if (khStaff() ? x.tim === false : !x.atasan) { return ''; }
  if (!khStaff()) { KU_ATASAN[x.id] = x.atasan; }
  return '<button type="button" class="ku-b" onclick="kuBuka(\'' + esc(x.id) + '\',\'' + esc(t) + '\')"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 3 10.5 13.5M21 3l-6.5 18-4-7.5L3 9.5z"/></svg>' + esc(tt('Kirim ucapan')) + '</button>';
}
async function kuBuka(id, tanggal) {
  var n = ++KU.urut; KU.d = null; KU.blob = null;
  var keAtasan = !khStaff();
  dlg('<h3>' + esc(tt('Kirim ucapan')) + '</h3><p class="m">' + esc(tt('Pratinjau pesan di WhatsApp. Pilih tujuan pada langkah berikutnya.')) + '</p>' +
    '<div class="wa" id="kuWa"><div class="wa-h"><div class="wa-av">' + WA_IK.orang + '</div><div class="wa-hn"><b id="kuNm">WhatsApp</b><span>' + esc(tt('Pratinjau pesan')) + '</span></div><div class="wa-hi">' + WA_IK.cari + WA_IK.menu + '</div></div>' +
    '<div class="wa-b"><div class="wa-tgl">' + esc(tt('HARI INI')) + '</div><div class="wa-m wa-g" id="kuG"><div class="wa-gs"></div></div><div class="wa-m wa-t" id="kuT" hidden></div></div>' +
    '<div class="wa-f">' + WA_IK.plus + WA_IK.emoji + '<div class="wa-in">' + esc(tt('Ketik pesan')) + '</div>' + WA_IK.mik + '</div></div>' +
    '<p class="m" id="kuKet" role="status" hidden></p><div class="rk-wbs dlg-bisa-x" style="flex-wrap:nowrap">' +
    '<button type="button" class="s rk-wb" id="kuSalin" style="flex:1 1 0;min-width:0;justify-content:center;white-space:nowrap" onclick="kuSalinGambar()" disabled>' + IK_SALIN + '<span>' + esc(tt('Copy gambar')) + '</span></button>' +
    '<button type="button" class="rk-wb" id="kuKirim" style="flex:1 1 0;min-width:0;justify-content:center;white-space:nowrap" onclick="kuKirim()" disabled>' + IK_KIRIM + esc(tt('Kirim ucapan')) + '</button></div>');
  try {
    var hs = await Promise.all([keAtasan ? {kode_hasil: 'OK', data: {}} : ambil('tim_saya', {}, {cache: true}), ambil('aset_dok_lihat', {})]);
    if (n !== KU.urut || !el('kuG')) { return; }
    if (hs[0].kode_hasil !== 'OK') { kuGagal(pesanHasil(hs[0]).teks); return; }
    var a0 = KU_ATASAN[id], m = keAtasan ? (a0 && {nama_lengkap: a0.nama_lengkap, jabatan: a0.jabatan, ada_foto: true}) : (hs[0].data.anggota || []).filter(function (a) { return a.id === id; })[0];
    if (!m) { kuGagal(tt('Anggota tidak ditemukan di tim Anda.')); return; }
    if (m.ada_foto && !FOTO_KECIL[id]) { var f = await ambil('foto_kecil', {ids: [id]}); if (f.kode_hasil === 'OK' && f.data) { fotoTerima(f.data); } }
    var ad = hs[1].kode_hasil === 'OK' ? hs[1].data : {}, pn = ad.penerbit || {};
    var im = await Promise.all([FOTO_KECIL[id] || '', ad.logo ? ad.logo.gambar : '', '/img/ikon-512.png'].map(psjGambarMuat));
    if (document.fonts && document.fonts.load) { await Promise.all(['800 24px Montserrat', '700 54px Caveat', '400 28px "DM Sans"', '700 27px "DM Sans"'].map(function (x) { return document.fonts.load(x).catch(function () {}); })); }
    if (n !== KU.urut || !el('kuG')) { return; }
    KU.d = {nama: m.nama_lengkap || m.nama || '', sub: (m.tipe === 'STUDENT' || m.tipe === 'WM_STUDENT' || m.institusi) ? (m.institusi || '') : (m.jabatan || ''), tanggal: tanggal,
      perusahaan: String(pn.nama_perusahaan || '').replace(/^PT\.?\s+/i, ''), departemen: String(pn.departemen || '').replace(/\s+Department$|^Departemen\s+/i, ''), foto: im[0], logo: im[1], temps: im[2]};
    var u = keAtasan ? KU_UCAPAN_ATASAN : KU_UCAPAN, c = kuLukis(KU.d, u.replace(/\s*[\u{1F300}-\u{1FAFF}]/gu, '')), blob = await new Promise(function (ok) { c.toBlob(ok, 'image/png'); });
    if (n !== KU.urut || !el('kuG')) { return; }
    if (!blob) { throw new Error('kosong'); }
    var jam = rkgJam();
    KU.blob = blob; KU.caption = '*Selamat ulang tahun, ' + KU.d.nama + '!* \uD83C\uDF89\n\n' + u + KU_SALAM;
    el('kuNm').textContent = KU.d.nama;
    el('kuG').innerHTML = '<div class="wa-gi"><img alt="' + esc(tt('Kartu ucapan ulang tahun')) + '" src="' + c.toDataURL('image/png') + '" width="' + c.width + '" height="' + c.height + '"><div class="wa-gw">' + jam + ' ' + WA_TICK + '</div></div>';
    el('kuT').innerHTML = '<div class="wa-tx">' + kuTampil(KU.caption) + '</div><div class="wa-w">' + jam + ' ' + WA_TICK + '</div>'; el('kuT').hidden = false;
    el('kuSalin').disabled = false; el('kuKirim').disabled = false;
  } catch (e) { console.error(e); if (n === KU.urut && el('kuG')) { kuGagal(tt('Kartu gagal dibuat. Coba lagi.')); } }
}
function kuGagal(teks) { var w = el('kuWa'); if (w) { w.remove(); } kuKet(teks); }
function kuNamaBerkas() { return String(KU.d.berkas || 'Kartu Ulang Tahun ' + KU.d.nama).replace(/[^\p{L}\p{N} .\-]/gu, '') + '.png'; }
function kuUnduh() {
  if (!KU.blob || !KU.d) { return; }
  var a = document.createElement('a'); a.href = URL.createObjectURL(KU.blob); a.download = kuNamaBerkas(); document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function () { URL.revokeObjectURL(a.href); }, 30000);
}
function kuKet(teks) { var p = el('kuKet'); if (p) { p.textContent = teks; p.hidden = false; p.scrollIntoView({block: 'nearest'}); } }
async function kuSalinGambar() {
  if (!KU.blob || !KU.d) { return; }
  if (!(await rkTulisPapan(KU.blob))) { kuUnduh(); kuKet(tt('Gambar tidak bisa disalin di peramban ini, jadi disimpan ke perangkat.')); return; }
  var b = el('kuSalin'); if (b) { b.innerHTML = IK_CEK + '<span>' + esc(tt('Tersalin')) + '</span>'; clearTimeout(KU.tunda); KU.tunda = setTimeout(function () { var x = el('kuSalin'); if (x) { x.innerHTML = IK_SALIN + '<span>' + esc(tt('Copy gambar')) + '</span>'; } }, 1800); }
}
async function kuKirim() {   // gambar sudah disiapkan, sehingga menu Bagikan dipanggil langsung dari ketukan
  if (!KU.blob || !KU.d) { return; }
  var cap = KU.caption, f = null; try { f = new File([KU.blob], kuNamaBerkas(), {type: 'image/png'}); } catch (e) { f = null; }
  if (rkHp() && f && navigator.canShare && navigator.canShare({files: [f]})) {
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(cap).then(function () { kuKet(tt('Caption juga disalin. Kalau tidak ikut terisi, tempel di WhatsApp.')); }, function () {}); }   // sebagian HP membuang teks saat berbagi gambar
    navigator.share({files: [f], text: cap}).catch(function (e) { if (!e || e.name !== 'AbortError') { kuUnduh(); } });
    return;
  }
  var disalin = await rkTulisPapan(KU.blob);
  if (!disalin) { kuUnduh(); }
  var w = window.open('https://api.whatsapp.com/send?text=' + encodeURIComponent(cap), '_blank');
  if (!w) { kuKet(tt('Peramban menahan jendela baru. Izinkan pop-up untuk TEMPS, lalu tekan lagi.')); return; }
  try { w.opener = null; } catch (e) { /* abaikan */ }
  kuKet(tt(disalin ? 'Teks sudah terisi dan gambar tersalin. Pilih grup, tempel gambar (Ctrl+V), lalu kirim.' : 'Teks sudah terisi. Gambar disimpan ke perangkat, lampirkan di WhatsApp.'));
}

// ---------- Lukisan ----------
function kuBaris(x, teks, maks) {
  var out = [''];
  String(teks || '').split(/\s+/).filter(Boolean).forEach(function (k) { var z = out.length - 1, coba = out[z] ? out[z] + ' ' + k : k; if (out[z] && x.measureText(coba).width > maks) { out.push(k); } else { out[z] = coba; } });
  return out;
}
function kuLukis(d, ucapan) {   // Web 1321: polaroid "Papan kenangan", latar terang warna TEMPS
  var W = 1080, H = 1350, P = Math.PI, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
  function kotak(px, py, w, h, r) { x.beginPath(); x.moveTo(px + r, py); x.arcTo(px + w, py, px + w, py + h, r); x.arcTo(px + w, py + h, px, py + h, r); x.arcTo(px, py + h, px, py, r); x.arcTo(px, py, px + w, py, r); x.closePath(); }
  function teks(t, px, py, font, warna, rata, maks) { x.font = font; x.textAlign = rata || 'center'; x.textBaseline = 'middle'; x.fillStyle = warna; if (maks) { x.fillText(t, px, py, maks); } else { x.fillText(t, px, py); } }
  function bayang(warna, kabur, turun) { x.shadowColor = warna; x.shadowBlur = kabur; x.shadowOffsetY = turun; }
  var HURUF = 'Caveat, cursive', EMAS = 'rgba(242,184,75,.82)';
  // latar: mint bergaris kotak
  var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#EEF7F5'); g.addColorStop(1, '#E0F1ED'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(14,124,123,.13)'; x.lineWidth = 2; var i, j;
  for (i = 0; i <= W; i += 54) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); }
  for (j = 0; j <= H; j += 54) { x.beginPath(); x.moveTo(0, j); x.lineTo(W, j); x.stroke(); }
  [[70, 90, '✦', '#F2B84B'], [1010, 80, '♥', '#FF9D8A'], [65, 1180, '♥', '#0E7C7B'], [1015, 1180, '✦', '#F2B84B']].forEach(function (q) { teks(q[2], q[0], q[1], '700 60px sans-serif', q[3]); });
  function catatan(px, py, putar, warna, a, b) {
    x.save(); x.translate(px, py); x.rotate(putar); bayang('rgba(11,79,77,.18)', 14, 6); x.fillStyle = warna; x.fillRect(-82, -70, 164, 140); x.shadowColor = 'transparent';
    teks(a, 0, -20, '700 38px ' + HURUF, '#0B4F4D'); teks(b, 0, 24, '700 38px ' + HURUF, '#0B4F4D'); x.restore();
  }
  catatan(955, 350, .1, '#FFE79A', 'Sehat', 'selalu!'); catatan(125, 680, -.08, '#CFF0E4', 'Makin', 'sukses!');
  // judul
  teks('Selamat Ulang Tahun!', 540, 135, '700 100px ' + HURUF, '#0B4F4D', 'center', 940);
  // polaroid utama berisi foto dan tanggal
  var p = String(d.tanggal).split('-'), tgl = Number(p[2]) + ' ' + ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'][Number(p[1]) - 1] + ' ' + p[0];
  x.save(); x.translate(540, 500); x.rotate(.03);
  x.save(); bayang('rgba(11,79,77,.25)', 40, 18); x.fillStyle = '#fff'; x.fillRect(-232, -272, 464, 562); x.restore();
  x.save(); x.beginPath(); x.rect(-204, -244, 408, 408); x.clip(); x.fillStyle = '#CFE6E0'; x.fillRect(-204, -244, 408, 408);
  if (d.foto) { var si = Math.min(d.foto.width, d.foto.height); x.imageSmoothingQuality = 'high'; x.drawImage(d.foto, (d.foto.width - si) / 2, (d.foto.height - si) / 2, si, si, -204, -244, 408, 408); }
  else { teks(inisialPsj(d.nama), 0, -40, '800 130px Montserrat, sans-serif', '#3d7f74'); }
  x.restore();
  teks(tgl, 0, 226, '700 54px ' + HURUF, '#0B4F4D');
  x.rotate(.05); x.fillStyle = EMAS; x.fillRect(-92, -304, 184, 56); x.restore();
  // nama lengkap (maksimal 2 baris) dan jabatan/institusi
  var fs = 48, br; for (;;) { x.font = '800 ' + fs + 'px Montserrat, sans-serif'; br = kuBaris(x, d.nama, 820); if ((br.length <= 2 && br.every(function (z) { return x.measureText(z).width <= 820; })) || fs <= 28) { break; } fs -= 2; }
  var y = 862; br.slice(0, 2).forEach(function (z) { teks(z, 540, y, '800 ' + fs + 'px Montserrat, sans-serif', '#0B4F4D', 'center', 900); y += fs * 1.15; });
  y += fs / 2 + 22 - fs * 1.15;
  if (d.sub) { teks(d.sub, 540, y + 2, '700 27px "DM Sans", sans-serif', '#0E7C7B', 'center', 800); y += 40; }
  // ucapan: huruf dikecilkan bila panjang agar tidak menabrak penutup
  var fu = 28, bu, atas = y + 10, batas = 1128; for (;;) { x.font = '400 ' + fu + 'px "DM Sans", sans-serif'; bu = kuBaris(x, ucapan, 850); if (atas + bu.length * fu * 1.5 <= batas || fu <= 18) { break; } fu -= 1; }
  bu.forEach(function (z, n) { teks(z, 540, atas + fu * .8 + n * fu * 1.5, '400 ' + fu + 'px "DM Sans", sans-serif', '#33524E', 'center', 940); });
  var ttd = Math.min(atas + bu.length * fu * 1.5 + 32, 1160);
  teks('Salam hangat,', 540, ttd, '400 25px "DM Sans", sans-serif', '#4F6B67'); teks('Segenap Tim', 540, ttd + 35, '700 31px "DM Sans", sans-serif', '#0B4F4D');
  // pojok bawah: perusahaan (kiri) dan TEMPS (kanan)
  var tx = 40;
  if (d.logo) { x.fillStyle = '#fff'; kotak(40, 1268, 42, 42, 10); x.fill(); var sk = Math.min(34 / d.logo.width, 34 / d.logo.height); x.drawImage(d.logo, 61 - d.logo.width * sk / 2, 1289 - d.logo.height * sk / 2, d.logo.width * sk, d.logo.height * sk); tx = 93; }
  if (d.perusahaan) { teks(d.perusahaan, tx, 1278, '800 19px Montserrat, sans-serif', '#0B4F4D', 'left', 420); }
  if (d.departemen) { teks(d.departemen, tx, 1301, '400 14px "DM Sans", sans-serif', '#4F6B67', 'left', 420); }
  if (d.temps) { x.save(); kotak(998, 1268, 42, 42, 10); x.clip(); x.drawImage(d.temps, 998, 1268, 42, 42); x.restore(); }
  if ('letterSpacing' in x) { x.letterSpacing = '1.5px'; }
  teks('TEMPS', 987, 1278, '800 21px Montserrat, sans-serif', '#0B4F4D', 'right');
  if ('letterSpacing' in x) { x.letterSpacing = '0px'; }
  teks('Team Management & Performance System', 987, 1301, '400 14px "DM Sans", sans-serif', '#4F6B67', 'right');
  return c;
}
