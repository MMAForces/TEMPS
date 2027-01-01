/* TEMPS-Web | js/app/27-rkh-kartu.js | dipecah dari Index.html v860 (baris 14460-14866) | Web 861 | 7 Des 2026 */
/* ===== T2.6r: kartu RKH tunggal: Activity terencana (per kategori), Belum terplot (gantt), Tidak Hadir, Submit ===== */
function rkIkPic() { return '<svg class="ik ik-pic" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="8" r="3.3"/><path d="M3.5 20c0-3.6 2.9-6.3 6.5-6.3 1.4 0 2.6.4 3.6 1"/><path d="M18 11.2l1.1 2.2 2.4.35-1.75 1.7.42 2.4L18 16.7l-2.17 1.15.42-2.4-1.75-1.7 2.4-.35z"/></svg>'; }
function rkIkAng() { return '<svg class="ik ik-ang" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8.2" r="3"/><path d="M3 19.5c0-3.2 2.7-5.6 6-5.6s6 2.4 6 5.6"/><circle cx="17" cy="9.2" r="2.4"/><path d="M16.3 14c2.9.15 4.9 2.2 4.9 5"/></svg>'; }
function rkIkJam() { return '<svg class="ik ik-jam" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>'; }
function rkUrutOrang(l, peta) {   // Karyawan dulu, lalu Student; di tiap kelompok urut abjad. l: larik objek bernama; peta: id -> tipe
  return l.slice().sort(function (x, y) { return (peta(x) === 'STUDENT' ? 1 : 0) - (peta(y) === 'STUDENT' ? 1 : 0) || (x.nama.toLowerCase() < y.nama.toLowerCase() ? -1 : (x.nama.toLowerCase() > y.nama.toLowerCase() ? 1 : 0)); });
}
function rkLegendaOrang() { return '<span><b class="nm nm-e">Employee</b></span><span><b class="nm nm-s">Student</b></span>'; }
function rkDan(l) { return l.length > 1 ? l.slice(0, -1).join(', ') + ' dan ' + l[l.length - 1] : (l[0] || ''); }
function rkJedaIstirahat(a, b, d) {   // Index 589: rentang menit a..b hanya berisi jam istirahat (tidak ada jam kerja); tanpa data jam kerja dianggap bukan istirahat
  if (!d || !d.jam_kerja || !d.jam_kerja.length) { return false; }
  return d.jam_kerja.every(function (j) { var js = rkMenit(j[0]), je = rkMenit(j[1]); return !(a < je && js < b); });
}
function rkGabungRg(l, d) {   // Index 590: gabungkan rentang menit [[a,b],...] yang bersambung atau hanya terpisah jam istirahat
  var o = [], u;
  l.map(function (z) { return [z[0], z[1]]; }).sort(function (x, y) { return x[0] - y[0] || x[1] - y[1]; }).forEach(function (z) {
    u = o[o.length - 1];
    if (u && (z[0] <= u[1] || rkJedaIstirahat(u[1], z[0], d))) { if (z[1] > u[1]) { u[1] = z[1]; } } else { o.push([z[0], z[1]]); }
  });
  return o;
}
function rkSesiGabung(r, d) {   // jam kegiatan (menit): sesi yang hanya dipisah jam istirahat disatukan (07:00-12:00 + 14:00-16:30 jadi 07:00-16:30), siapa pun anggotanya
  return rkGabungRg((r.sesi && r.sesi.length ? r.sesi : [[r.jam_mulai, r.jam_selesai]]).map(function (z) { return [rkMenit(z[0]), rkMenit(z[1])]; }), d);
}
function rkSamaRg(a, b) { return a.length === b.length && a.every(function (z, i) { return z[0] === b[i][0] && z[1] === b[i][1]; }); }
function rkAngKet(r, a, d) {   // keterangan jam seorang anggota (teks WA): hanya bila jam keterlibatannya berbeda dari jam kegiatan; bila sama, kosong
  var l = (a.rentang || []).map(function (z) { return [rkMenit(z[0]), rkMenit(z[1])]; });
  if (!l.length) { return ''; }
  var g = rkGabungRg(l, d);
  return rkSamaRg(g, rkSesiGabung(r, d)) ? '' : g.map(function (z) { return rkgRg(rkJamTeks(z[0]), rkJamTeks(z[1])); }).join(', ');
}
function rkAngJam(a, d) {   // jam seorang anggota sebagai teks WA (gabungan rentangnya); kosong bila tidak punya rentang
  var l = (a.rentang || []).map(function (z) { return [rkMenit(z[0]), rkMenit(z[1])]; });
  return l.length ? rkGabungRg(l, d).map(function (z) { return rkgRg(rkJamTeks(z[0]), rkJamTeks(z[1])); }).join(', ') : '';
}
function rkSesiTeks(r, d) { return rkSesiGabung(r, d).map(function (z) { return rkgRg(rkJamTeks(z[0]), rkJamTeks(z[1])); }).join(', '); }
function rkNamaGabung(n) { return n.length <= 1 ? (n[0] || '') : n.slice(0, -1).join(', ') + ' & ' + n[n.length - 1]; }   // Web 1124: A, B & C (& hanya sebelum nama terakhir dalam satu kelompok)
function rkAnggotaJam(r, d) {   // Web 1124: anggota dengan jam yang sama digabung: "Lida & Devi (14.00 - 16.30)"; beda jam: "Ayu (07.00 - 16.30) & Mara (07.00 - 12.00)". Web 1130: urutan kelompok: rentang terlengkap dulu, lalu yang mulai lebih awal (Devi (07.00 - 12.00, 14.00 - 16.30), Ihcsan (07.00 - 12.00) dan Lida (14.00 - 16.30))
  var peta = {}, grup = [];
  (r.anggota || []).forEach(function (a) {
    var jam = rkAngJam(a, d) || rkSesiTeks(r, d);
    if (!peta[jam]) {
      var rg = (a.rentang || []).length ? rkGabungRg(a.rentang.map(function (z) { return [rkMenit(z[0]), rkMenit(z[1])]; }), d) : rkSesiGabung(r, d);
      peta[jam] = { jam: jam, nama: [], tot: rg.reduce(function (t, z) { return t + (z[1] - z[0]); }, 0), mulai: rg.length ? rg[0][0] : 0, no: grup.length };
      grup.push(peta[jam]);
    }
    peta[jam].nama.push(a.nama);
  });
  grup.sort(function (x, y) { return y.tot - x.tot || x.mulai - y.mulai || x.no - y.no; });
  return rkDan(grup.map(function (g) { return rkNamaGabung(g.nama) + ' (' + g.jam + ')'; }));   // tiga kelompok atau lebih: dipisah koma, "dan" hanya sebelum kelompok terakhir
}
function rkKeping(r, d) {   // potongan waktu kegiatan menurut siapa saja yang terlibat: [{m, s, nama:[...]}] (potongan tanpa anggota dilewati)
  var sesi = (r.sesi && r.sesi.length ? r.sesi : [[r.jam_mulai, r.jam_selesai]]).map(function (z) { return [rkMenit(z[0]), rkMenit(z[1])]; });
  var tik = {}; sesi.forEach(function (z) { tik[z[0]] = 1; tik[z[1]] = 1; });
  var tp0 = {}; (d ? d.anggota : []).forEach(function (a) { tp0[a.id] = a.tipe; });
  var rg = rkUrutOrang(r.anggota, function (a) { return tp0[a.id]; }).map(function (a) { var l = (a.rentang || []).map(function (z) { return [rkMenit(z[0]), rkMenit(z[1])]; }); l.forEach(function (z) { tik[z[0]] = 1; tik[z[1]] = 1; }); return {id: a.id, nama: a.nama, l: l}; });
  var t = Object.keys(tik).map(Number).sort(function (x, y) { return x - y; }), out = [];
  for (var i = 0; i + 1 < t.length; i++) {
    var m = t[i], e = t[i + 1];
    if (!sesi.some(function (z) { return m >= z[0] && e <= z[1]; })) { continue; }
    var of = rg.filter(function (x) { return x.l.some(function (z) { return m >= z[0] && e <= z[1]; }); }), nm = of.map(function (x) { return x.nama; }), idl = of.map(function (x) { return x.id; });
    if (!nm.length) { continue; }
    var u = out[out.length - 1];
    if (u && u.nama.join('|') === nm.join('|') && (u.s === m || rkJedaIstirahat(u.s, m, d))) { u.s = e; } else { out.push({m: m, s: e, nama: nm, ids: idl}); }
  }
  return out;
}
function rkPetaOrang(d) { var m = {}; (d.anggota || []).forEach(function (a) { m[a.id] = a; }); return m; }
function rkAv(pm, id, nama, kls) {   // avatar orang (inisial dulu, foto menyusul lewat fotoMuat)
  var o = pm[id] || {}, h = fotoAvt(awalNama(o.nama || nama), {id: id, ada_foto: o.ada_foto, jk: o.jk});
  return kls ? h.replace('class="avt', 'class="avt ' + kls) : h;
}
function rkAvTumpuk(pm, ids, namaDari, maks) {   // avatar anggota bertumpuk (maks tampil; sisanya +N)
  maks = maks || 5; var tampil = ids.slice(0, maks), sisa = ids.length - tampil.length;
  return '<span class="avs" aria-hidden="true">' + tampil.map(function (id) { return rkAv(pm, id, namaDari && namaDari[id]); }).join('') + (sisa > 0 ? '<div class="avt mo">+' + sisa + '</div>' : '') + '</span>';
}
Object.assign(KAMUS, {"Belum ada anggota di tim Anda.": "Your team has no members yet.", "Kegiatan ini hanya untuk Anda sendiri.": "This activity is for yourself only.", "Rencana anggota pada tanggal ini sudah ditutup.": "Member plans for this date are closed.", "Saya sendiri": "Myself", "Main baru…": "New Main…", "Jam ini bentrok dengan": "This time overlaps with", "Tetap bisa disimpan.": "You can still save.", "Saya ikut": "I'm joining", "Batal ikut": "Cancel joining", "Didampingi": "Accompanied by", "Tanpa anggota, kegiatan ini tercatat sebagai kegiatan Anda sendiri.": "Without members, this is recorded as your own activity."});
/* CH-275: kegiatan Staff dikirim server terpisah (staff_rencana) agar hitungan tim dan Submit tidak terpengaruh; di daftar, teks, dan gambar ia digabung tanpa label khusus */
function rkSemuaRencana(d) { return (d.rencana || []).concat(d.staff_rencana || []); }
function rkBisaIsi(d) { var h = (d && d.hak) || {}; return !!(h.buat || h.kegiatan_staff); }
function rkDidampingi(r) { return (r.didampingi || []).map(function (x) { return x.nama; }).join(', '); }
function rkAksiStaffKanan(d, r) {   // CH-275 v1294: Ubah/Hapus kecil di ujung kanan baris judul kegiatan Staff sendiri
  if (!d.rb_aksi || !d.hak || !r.staff_sendiri || !r.bisa_ubah) { return ''; }
  var id = "'" + esc(r.id) + "'", tb = function (l, f) { return '<button type="button" class="s" style="margin:0;padding:2px 8px;font-size:12px;line-height:1.4" onclick="' + f + '">' + esc(tt(l)) + '</button>'; };
  return '<div style="display:flex;gap:4px;flex:none;align-self:flex-start;margin-left:auto">' + tb('Ubah', 'rkForm(' + id + ')') + tb('Hapus', 'rkHapusKonfirm(' + id + ')') + '</div>';
}
function rkAksiStaff(d, r) {   // hanya di rincian RKH: ubah/hapus kegiatan Staff sendiri, dan Saya ikut pada kegiatan tim
  if (!d.rb_aksi || !d.hak) { return ''; }
  var id = "'" + esc(r.id) + "'", tb = function (l, f) { return '<button type="button" class="s" style="margin:0;padding:4px 10px;font-size:13px" onclick="' + f + '">' + esc(tt(l)) + '</button>'; };
  if (r.staff_sendiri) { return ''; }   // CH-275 v1294: Ubah/Hapus kegiatan Staff sendiri dipindah ke baris judul (rkAksiStaffKanan)
  if (!d.hak.ikut || (r.pic && r.pic.id === d.saya_id)) { return ''; }
  return '<div style="margin-top:6px">' + tb(r.saya_ikut ? 'Batal ikut' : 'Saya ikut', 'rkIkut(' + id + ',' + (r.saya_ikut ? 'false' : 'true') + ',this)') + '</div>';
}
// Jam Staff sendiri yang bentrok hanya diperingatkan (kegiatan yang ia pimpin atau ikuti); jam anggota tetap ditolak seperti biasa
function rkBentrokSaya(d, sesi, kecuali) {
  var out = [];
  rkSemuaRencana(d).forEach(function (r) {
    if (r.id === kecuali || !((r.pic && r.pic.id === d.saya_id) || r.saya_ikut)) { return; }
    var lain = (r.sesi && r.sesi.length ? r.sesi : [[r.jam_mulai, r.jam_selesai]]).map(function (z) { return [rkMenit(z[0]), rkMenit(z[1])]; });
    if (sesi.some(function (a) { return lain.some(function (x) { return a[0] < x[1] && x[0] < a[1]; }); })) { out.push(r.sub + ' (' + lain.map(function (x) { return rkJamTeks(x[0]) + '–' + rkJamTeks(x[1]); }).join(', ') + ')'); }
  });
  return out.length ? tt('Jam ini bentrok dengan') + ' ' + out.join('; ') + '.' : '';
}
async function rkIkut(id, ikut, b) {
  var d = RK.d; if (!d) { return; }
  if (b) { b.disabled = true; }
  var r = await tulisAman('rkh_ikut', {tanggal: d.tanggal, id: id, ikut: ikut});
  if (r.data && r.data.lihat) { rkTerapkan(r.data.lihat); }
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') {
    var x = ikut && rkSemuaRencana(d).filter(function (z) { return z.id === id; })[0];
    var bs = x ? rkBentrokSaya(d, (x.sesi && x.sesi.length ? x.sesi : [[x.jam_mulai, x.jam_selesai]]).map(function (z) { return [rkMenit(z[0]), rkMenit(z[1])]; }), id) : '';
    toastKh(bs ? tt('Tersimpan.') + ' ' + bs : tt('Tersimpan.')); return;
  }
  toastKh(pesanHasil(r).teks); if (b) { b.disabled = false; }
}
function rkAktivitasHtml(d, judul, picAtas) {   // daftar Activity direncanakan per kategori (dipakai menu RKH dan Beranda WM)
  var semua = rkSemuaRencana(d);
  var lp = d.rb_lipat && semua.length ? d.rb_lipat : '';   // Beranda Staff: daftar RKH bisa dibuka/ditutup, bawaan tertutup
  var h = (lp ? '<details class="rk-sek rb-rk"' + (RB.rkh[lp] ? ' open' : '') + ' ontoggle="RB.rkh[\'' + lp + '\']=this.open"><summary>' : '<div class="rk-sek">') + '<h4' + (d.rb_kanan ? ' style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"' : '') + '>' + (d.rb_penuh ? esc(d.rb_penuh) : esc(judul) + ' (' + semua.length + ')' + (d.rb_suf ? esc(d.rb_suf) : '')) + (d.rb_kanan ? '<span style="margin-left:auto;font-weight:500">' + d.rb_kanan + '</span>' : '') + '</h4>' + (lp ? '<span class="rb-cv" aria-hidden="true">›</span></summary><div class="rk-isi">' : '');
  if (!semua.length) { return h + '<p class="m">Belum ada rencana untuk tanggal ini.</p>' + ajkLepasHtml(d) + '</div>'; }
  var grup = [], peta = {}, pm = rkPetaOrang(d);
  var nU = function (v) { return v === undefined || v === null ? 9999 : v; };   // CH-104: urutan Main/Sub mengikuti urutan katalog Staff
  semua.slice().sort(function (a, b) { return nU(a.um) - nU(b.um) || (a.jam_mulai < b.jam_mulai ? -1 : (a.jam_mulai > b.jam_mulai ? 1 : 0)); })
    .forEach(function (r) { var k = r.main || ''; if (!peta[k]) { peta[k] = {nama: k, l: []}; grup.push(peta[k]); } peta[k].l.push(r); });
  grup.forEach(function (g) { g.l.sort(function (a, b) { return nU(a.us) - nU(b.us) || (a.jam_mulai < b.jam_mulai ? -1 : (a.jam_mulai > b.jam_mulai ? 1 : 0)); }); });
  grup.forEach(function (g, gi) {
    h += '<div class="ak-g">' + (g.nama ? '<div class="ak-gh"><span class="ak-gn">' + (gi + 1) + '.</span>' + esc(g.nama) + '<span class="ak-gc" title="' + esc(tt('Jumlah aktivitas')) + '">' + g.l.length + '</span></div>' : '');
    g.l.forEach(function (r, i) {
      var kp = rkKeping(r, d), tg = rkSesiGabung(r, d), sm = kp.length > 0 && kp.every(function (x) { return x.nama.join('|') === kp[0].nama.join('|'); }) && rkSamaRg(kp.map(function (x) { return [x.m, x.s]; }), tg);   // sm: semua anggota ikut seluruh jam kegiatan, jadi jam tidak diulang di tiap kotak
      if (sm) { kp = [kp[0]]; }
      var picH = '<div class="ak-pic dk-tip" data-tip="' + esc((r.pic.nama || '—') + ' · PIC') + '">' + rkAv(pm, r.pic.id, r.pic.nama, 'k') + '<b>' + esc(r.pic.nama || '—') + '</b><span class="m">PIC</span>' + (d.tim && r.pic.id === d.tim.id ? '<span class="m">· Staff</span>' : '') + '</div>';   // CH-275 v1294: label Staff hanya di halaman (tidak ikut teks/gambar)
      h += '<div class="ak-b"><div class="ak-h"><div class="grow"><b>' + (i + 1) + '. ' + esc(r.sub) + '</b> <span class="m">(' + esc(rkTeksJamR(r, d).replace(/–/g, ' - ')) + ')</span>' +

        '<div class="m">' + esc(r.category || r.main) + ' · dibuat oleh ' + esc(r.pembuat.nama || '—') + '</div>' +
        (rkDidampingi(r) ? '<div class="m">' + esc(tt('Didampingi')) + ': ' + esc(rkDidampingi(r)) + '</div>' : '') + ajkBarisHtml(d, r) + rkAksiStaff(d, r) +
        (r.lokasi && r.lokasi.length ? '<div class="m ak-lk">Lokasi: ' + esc(r.lokasi.map(function (x) { return x.nama + (x.status === 'PENDING' ? ' (menunggu persetujuan Staff)' : ''); }).join(', ')) + '</div>' : '') +
        (r.usulan_pending ? '<div class="m"><span class="pill p-wait" style="position:static">' + (d.final ? 'Usulan belum direview saat Final' : 'Usulan menunggu review Staff') + '</span></div>' : '') + (picAtas ? picH : '') + '</div>' +
        rkAksiStaffKanan(d, r) + (d.rb_st && d.rb_st[r.id] ? '<span class="pill ' + (d.rb_st[r.id] === 'NOT_RUN' ? 'p-wait' : 'p-ok') + '" style="position:static;flex:none;align-self:flex-start">' + tt(d.rb_st[r.id] === 'NOT_RUN' ? 'Tidak terlaksana' : 'Terlaksana') + '</span>' : '') + '' + '</div>' +
        (picAtas ? '' : picH);
      if (kp.length) {
        h += '<div class="ak-c">' + kp.map(function (x) {
          return '<div class="ak-s' + (sm ? ' ak-s1' : '') + '">' + (sm ? '' : '<div class="ak-sj">' + rkIkJam() + '<b>' + esc(rkJamTeks(x.m) + ' - ' + rkJamTeks(x.s) + ' WIB') + '</b></div>') + '<div class="ak-sn dk-tip" data-tip="' + esc(tt('Anggota') + ': ' + rkDan(x.nama)) + '">' + rkAvTumpuk(pm, x.ids || [], null, 3) + '<span>' + esc(x.nama.length > 3 ? x.nama.length + ' ' + tt('anggota') : rkDan(x.nama)) + '</span></div></div>';
        }).join('') + '</div>';
      } else if (!r.staff_sendiri) { h += '<div class="m ak-0">Tanpa anggota; PIC mengerjakan sendiri.</div>'; }
      h += '</div>';
    });
    h += '</div>';
  });
  return h + ajkLepasHtml(d) + (lp ? '</div></details>' : '</div>');
}
function rkSekAktivitas(d) { return rkAktivitasHtml(d, d.rb_judul || (d.final ? 'Activity direncanakan' : 'Rencana activity'), true); }
function rkBtSegmen(a, d) {   // segmen bar: ok = sudah terplot, no = belum terplot (di jam kerja), luar = di luar jam kerja / istirahat
  var aw = rkMenit(d.pilihan.awal), z = rkMenit(d.pilihan.akhir), L = d.pilihan.langkah, segs = [];
  var jk = d.jam_kerja.map(function (j) { return [rkMenit(j[0]), rkMenit(j[1])]; });
  var tp = (a.terplot || []).map(function (x) { return [rkMenit(x.mulai), rkMenit(x.selesai)]; }).concat(rkAktOrang(d, a.id).map(function (x) { return [x.m, x.s]; }));   // Web 1238: kegiatan di luar jam kerja ikut diwarnai
  for (var t = aw; t < z; t += L) {
    var kerja = jk.some(function (j) { return t >= j[0] && t + L <= j[1]; }), ada = tp.some(function (x) { return t < x[1] && x[0] < t + L; });
    var k = !kerja ? (ada ? 'lb' : 'luar') : (ada ? 'ok' : 'no'), u = segs[segs.length - 1];
    if (u && u.k === k) { u.s = t + L; } else { segs.push({m: t, s: t + L, k: k}); }
  }
  return segs;
}
function rkAktOrang(d, id) {   // kegiatan yang diikuti seseorang: [{m, s, r}] (untuk tooltip gantt Plot jam kerja)
  var out = [];
  (d.rencana || []).forEach(function (r) {
    var a = (r.anggota || []).filter(function (x) { return x.id === id; })[0], l = [];
    if (a && a.rentang && a.rentang.length) { l = a.rentang; }
    else if (r.pic && r.pic.id === id) { l = r.sesi && r.sesi.length ? r.sesi : [[r.jam_mulai, r.jam_selesai]]; }
    l.forEach(function (z) { out.push({m: rkMenit(z[0]), s: rkMenit(z[1]), r: r}); });
  });
  (d.anggota || []).forEach(function (a) { if (a.id === id) { ajkTerplot(a).forEach(function (x) { out.push({m: rkMenit(x.mulai), s: rkMenit(x.selesai), r: {main: '', sub: x.sub}}); }); } });   // CH-275 tahap 2: jam membantu Staff pendamping
  return out;
}
function rkAktTip(x) { return (x.r.main ? x.r.main + ' › ' : '') + x.r.sub + '|' + rkJamTeks(x.m) + ' - ' + rkJamTeks(x.s) + ' WIB'; }
function gtTipBuka(e) {   // hover (desktop) / tap (mobile) pada rentang kegiatan: tampil di depan + tooltip
  var t = document.getElementById('gtTip'); if (!t) { t = document.createElement('div'); t.id = 'gtTip'; t.setAttribute('role', 'tooltip'); document.body.appendChild(t); }
  document.querySelectorAll('.bt-act.on').forEach(function (n) { if (n !== e) { n.classList.remove('on'); } });
  e.classList.add('on'); e._tb = Date.now(); var p = String(e.getAttribute('data-tip')).split('|');
  t.innerHTML = '<b>' + esc(p[0]) + '</b><span>' + esc(p[1] || '') + '</span>'; t.style.display = 'block';
  var b = e.getBoundingClientRect(), w = t.offsetWidth, x = Math.max(8, Math.min(window.innerWidth - w - 8, b.left + b.width / 2 - w / 2)), y = b.top - t.offsetHeight - 8;
  if (y < Math.max(8, tipBatasAtas() + 4)) { y = b.bottom + 8; } t.style.left = x + 'px'; t.style.top = y + 'px';   // Index 768: tooltip batang jam tidak menutupi header/tab
}
function gtTipTutup() { var t = document.getElementById('gtTip'); if (t) { t.style.display = 'none'; } document.querySelectorAll('.bt-act.on').forEach(function (n) { n.classList.remove('on'); }); }
document.addEventListener('mouseover', function (ev) { var e = ev.target && ev.target.closest && ev.target.closest('.bt-act'); if (e) { gtTipBuka(e); } else if (!(ev.target.closest && ev.target.closest('#gtTip'))) { if (document.querySelector('.bt-act.on') && !('ontouchstart' in window)) { gtTipTutup(); } } });
document.addEventListener('click', function (ev) { var e = ev.target && ev.target.closest && ev.target.closest('.bt-act'); if (e) { if (e.classList.contains('on') && ('ontouchstart' in window) && Date.now() - (e._tb || 0) > 500) { gtTipTutup(); } else { gtTipBuka(e); } } else { gtTipTutup(); } });
window.addEventListener('scroll', function () { gtTipTutup(); }, true);
function rkSekBelumTerplot(d) {   // CH-100: gantt plot jam kerja SELALU tampil untuk semua orang yang diharapkan bekerja (juga saat semuanya sudah terplot penuh)
  var h = '<div class="rk-sek"><h4>Plot jam kerja</h4>';
  if (!d.diharapkan_jumlah) { return h + '<p class="m">Tidak ada anggota tim yang diharapkan bekerja pada hari ini.</p></div>'; }
  var cm = {}; d.celah.forEach(function (c) { cm[c.wm_id] = c; });
  var baris = d.anggota.filter(function (a) { return a.diharapkan || cm[a.id]; }).map(function (a) { return {c: cm[a.id] || null, a: a}; });
  if (!baris.length) { baris = d.celah.map(function (c) { return {c: c, a: {id: c.wm_id, nama: c.nama, terplot: [], tipe: ''}}; }); }
  baris.sort(function (x, y) { return (x.c ? 0 : 1) - (y.c ? 0 : 1) || (x.a.tipe === 'STUDENT' ? 1 : 0) - (y.a.tipe === 'STUDENT' ? 1 : 0) || (x.a.nama.toLowerCase() < y.a.nama.toLowerCase() ? -1 : 1); });
  var mx = 0; baris.forEach(function (b) { mx = Math.max(mx, b.a.nama.length); });
  var adaLb = baris.some(function (b) { return rkBtSegmen(b.a, d).some(function (g) { return g.k === 'lb'; }); });
  h += (d.celah.length ? '<p class="m">Setiap orang yang diharapkan bekerja harus terplot penuh pada jam kerja sebelum RKH dapat disubmit.</p>' : '<p class="m">Semua ' + d.diharapkan_jumlah + ' anggota tim yang diharapkan bekerja sudah terplot penuh pada jam kerja.</p>') +
    '<div class="gt-lg gt-lg1" aria-hidden="true"><span><i class="bt-ok"></i>Sudah terplot</span><span><i class="bt-no"></i>Belum terplot</span>' + (adaLb ? '<span><i class="bt-lb"></i>Kegiatan di luar jam kerja</span>' : '') + '<span><i class="g3"></i>Di luar jam kerja / istirahat</span></div>' +
    '<div class="rf-box bt-box' + (baris.length > 16 ? ' bt-rapat2' : (baris.length > 8 ? ' bt-rapat' : '')) + '" style="--nmw:min(46%,' + Math.max(96, Math.round(mx * 8.6 + 62)) + 'px);--nmm:min(40%,' + Math.max(60, Math.round(mx * 7.2 + 28)) + 'px)">' + rkAksiGantt(true);
  baris.forEach(function (b) {
    var bar = rkBtSegmen(b.a, d).map(function (g) {
      return '<i class="bt-' + g.k + '" style="left:' + rkPersenX(g.m) + '%;width:' + (rkPersenX(g.s) - rkPersenX(g.m)) + '%"></i>';
    }).join('');
    var ket = b.c ? 'Belum terplot: ' + b.c.celah.join(', ') : 'Terplot penuh';
    var akt = rkAktOrang(d, b.a.id).map(function (x) {
      return '<i class="bt-act" tabindex="0" data-tip="' + esc(rkAktTip(x)) + '" style="left:' + rkPersenX(x.m) + '%;width:' + (rkPersenX(x.s) - rkPersenX(x.m)) + '%"></i>';
    }).join('');
    h += '<div class="rf-o2"><div class="rf-n"><span class="nm ' + (b.a.tipe === 'STUDENT' ? 'nm-s' : 'nm-e') + '">' + esc(b.a.nama) + '</span></div>' +
      '<div class="rf-g"><div class="gw"><div class="gt" role="img" aria-label="' + esc(b.a.nama + ': ' + ket.toLowerCase()) + '"' + (akt ? '' : ' title="' + esc(ket) + '"') + '>' + bar + '</div>' + akt + '</div></div></div>';
  });
  return h + '</div><div class="gt-lg gt-orang" aria-hidden="true">' + rkLegendaOrang() + '</div></div>';   // WEB 1150: pil Employee/Student di bawah daftar nama
}
function rkSekTidakHadir(d) {
  var l = rkUrutOrang(d.anggota.filter(function (a) { return a.tidak_tersedia === 'SAH' || a.tidak_tersedia === 'MENUNGGU'; }), function (a) { return a.tipe; });
  var h = '<div class="rk-sek"><h4>Tidak Hadir (' + l.length + ')</h4>';
  if (!l.length) { return h + '<p class="m">Tidak ada anggota tim yang tidak hadir pada tanggal ini.</p></div>'; }
  return h + '<div class="gt-lg" aria-hidden="true">' + rkLegendaOrang() + '</div><div class="th-l">' + l.map(function (a) {
    return '<span class="th-i"><span class="nm ' + (a.tipe === 'STUDENT' ? 'nm-s' : 'nm-e') + '">' + esc(a.nama) + '</span>' + (a.tidak_tersedia === 'SAH' ? '<span class="pill p-off" style="position:static">Sah</span>' : '<span class="pill p-wait" style="position:static">Menunggu pengesahan</span>') + '</span>';
  }).join('') + '</div></div>';
}
function rkDlPesan(d) { return 'Segera Submit RKH, atau ingatkan anggota tim lain bila ada usulan kegiatan yang perlu direncanakan.' + (d.celah && d.celah.length ? ' Masih ' + d.celah.length + ' anggota tim belum terplot penuh.' : ''); }
function rkDeadlineTeks(d, pesan) {   // isi banner hitung mundur; dipanggil ulang tiap detik. Index 605: pesan ikut dalam satu paragraf dengan keterangan nilai
  var ps = pesan ? ' ' + esc(pesan) : '';
  var skrg = rkSkrgMs(), tg = rkWibMs(d.tenggat_rkh), co = rkWibMs(d.cutoff_waktu), n = rkNilaiSubmit(d, skrg), dl = esc(rkWkt(d.tenggat_rkh));
  if (skrg < tg) { return '<div>Deadline Submit RKH <b>' + dl + '</b> · sisa <b class="rk-cd">' + rkCdTeks(tg - skrg) + '</b></div><div class="m">Submit sebelum deadline bernilai 100.' + ps + '</div>'; }
  if (skrg < co) { return '<div>Deadline <b>' + dl + '</b> sudah lewat · Submit sekarang bernilai <b>' + rkNilaiTeks(n.nilai) + '</b> (terlambat ' + esc(durTeks(n.telat)) + ')</div>' +
    '<div class="m">Cutoff ' + esc(d.cutoff) + ' WIB sisa <b class="rk-cd">' + rkCdTeks(co - skrg) + '</b>. Tidak Submit sampai Cutoff bernilai 0.' + ps + '</div>'; }
  return '<div>Cutoff <b>' + esc(d.cutoff) + ' WIB</b> sudah lewat. RKH menunggu finalisasi otomatis.</div>' + (ps ? '<div class="m">' + ps.trim() + '</div>' : '');
}
function rkSekDeadline(d) {   // pengingat hanya untuk Pemegang RKH yang belum memiliki Submit sah
  var h = d.hak || {};
  if (!d.hari_kerja || d.final || d.submit || !h.saya_pemegang || !(khStaff() || khWm()) || !d.tenggat_rkh || !d.cutoff_waktu) { return ''; }
  return '<div class="pita rk-dlb" id="rkDl" style="margin-top:6px;font-weight:400;line-height:1.5"><div id="rkDlT">' + rkDeadlineTeks(d, rkDlPesan(d)) + '</div></div>';
}
function rkDlDetak() {
  var e = el('rkDlT'), v = el('rkNlV'), d = RK.d;
  if ((!e && !v) || !d || d.final || d.submit) { if (RK.dlT) { clearInterval(RK.dlT); RK.dlT = null; } return; }
  if (e) { e.innerHTML = rkDeadlineTeks(d, rkDlPesan(d)); }
  if (v) { var ni = rkNilaiInfo(d); if (ni) { v.innerHTML = rkNilaiIsi(ni); } }   // Index 643: nilai pembuatan RKH ikut berjalan
}
function rkDlMulai() {
  if (RK.dlT) { clearInterval(RK.dlT); RK.dlT = null; }
  if (el('rkDlT') || el('rkNlV')) { RK.dlT = setInterval(rkDlDetak, 1000); }
}
function rkSubmitAlasan(d) {   // alasan tombol Submit belum aktif ('' bila aktif)
  if (!d.rencana.length && !d.hanya_ajakan) { return 'Belum ada rencana kegiatan.'; }
  if (d.celah.length) { return 'Masih ada ' + d.celah.length + ' anggota tim aktif yang belum terplot penuh pada jam kerja. Lengkapi dulu agar RKH dapat disubmit.'; }
  return d.bisa_submit ? '' : 'RKH belum dapat disubmit.';
}
function rkSubmitTampil(d) { var h = (d && d.hak) || {}; return !!(d && d.hari_kerja && (d.total_tim !== 0 || d.rencana.length) && !d.final && !d.submit && h.saya_pemegang && (khStaff() || khWm())); }   // sudah disubmit / final / bukan pemegang: tidak ada tombol
function rkTombolSubmit(d) {   // CH-100: tombol Submit di header, di kanan "+ Tambah rencana kerja"
  if (!rkSubmitTampil(d)) { return ''; }
  var alasan = rkSubmitAlasan(d);
  return '<button type="button" class="rk-tb" id="rkSubmitBtn" onclick="rkSubmitKonfirm()"' + (alasan ? ' disabled aria-describedby="rkSubmitKet" title="' + esc(alasan) + '"' : '') + '>' + (d.submit_ulang ? 'Submit ulang RKH' : 'Submit RKH') + '</button>';
}
var IK_SALIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
var IK_KIRIM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>';
function rkTombolSalin(d) {   // WEB 1129: tombol Kirim RKH (dulu Salin RKH): membuka dialog pratinjau teks, lalu Bagikan ke grup / Salin teks; di kiri "+ Tambah rencana kerja"
  if (!d || !d.hari_kerja || !(d.submit || d.final || d.total_tim === 0) || !rkAdaKirim(d)) { return ''; }   // setelah RKH disubmit Danton atau otomatis Final karena Cutoff
  return '<button type="button" class="s pj-ib rk-cp rk-ik" id="rkSalinBtn" onclick="rkKirimBuka()" data-tip="' + esc(tt('Kirim RKH')) + '" aria-label="' + esc(tt('Kirim RKH')) + '">' + IK_KIRIM + '<span class="rk-cpt">' + esc(tt('Kirim')) + '</span></button>';
}
function rkAdaKirim(d) { return !!(rkSemuaRencana(d).length || (d.catatan_lepas || []).length); }   // CH-275: tim yang seluruh anggotanya diajak tetap bisa mengirim catatannya
var RKG_HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
function rkgTgl(t) { var p = t.split('-'), dt = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); return RKG_HARI[dt.getUTCDay()] + ', ' + (+p[2]) + ' ' + KR_BLN.id[+p[1] - 1] + ' ' + p[0]; }
function rkgRg(a, b) { return String(a).replace(':', '.') + ' - ' + String(b).replace(':', '.'); }
function rkgBaris(t) { return String(t || '').replace(/\r/g, '').split('\n').map(function (x) { return x.trim(); }).filter(function (x) { return x; }); }
function rkgFooter(teks) {   // Web 1159: footer ditampilkan apa adanya (tanpa tanda "-" otomatis); hanya baris kosong di awal/akhir yang dibuang
  var t = String(teks || '').replace(/\r/g, '').replace(/^(\s*\n)+/, '').replace(/\s+$/, '');
  return t ? t.split('\n') : [];
}
// Web 1244: bila pelaksana = semua anggota tim selain PIC, cukup ditulis "Seluruh tim" (jam yang berbeda tetap dirinci)
function rkAngNama(r, d) {
  var pic = r.pic && r.pic.id, ada = {}, lain = (d.anggota || []).filter(function (a) { return a.id !== pic; });
  (r.anggota || []).forEach(function (a) { ada[a.id] = true; });
  if (lain.length > 1 && lain.every(function (a) { return ada[a.id]; }) && (r.anggota || []).every(function (a) { return a.id === pic || lain.some(function (b) { return b.id === a.id; }); })) { return 'Seluruh tim'; }
  return (r.anggota || []).map(function (a) { return a.nama; }).join(', ');
}
function rkgTeks(d) {   // teks RKH untuk ditempel (huruf tebal gaya WhatsApp: *teks*)
  var g = d.generator || {}, L = [], nU = function (v) { return v === undefined || v === null ? 9999 : v; };
  L.push(g.judul || 'Rencana Kerja Harian'); L.push(rkgTgl(d.tanggal)); L.push('');
  var grup = [], peta = {};
  ajkRencanaKirim(d).slice().sort(function (a, b) { return nU(a.um) - nU(b.um) || (a.jam_mulai < b.jam_mulai ? -1 : (a.jam_mulai > b.jam_mulai ? 1 : 0)); })
    .forEach(function (r) { var k = r.main || ''; if (!peta[k]) { peta[k] = {nama: k, l: []}; grup.push(peta[k]); } peta[k].l.push(r); });
  grup.forEach(function (q) { q.l.sort(function (a, b) { return nU(a.us) - nU(b.us) || (a.jam_mulai < b.jam_mulai ? -1 : (a.jam_mulai > b.jam_mulai ? 1 : 0)); }); });
  grup.forEach(function (q, gi) {
    if (q.nama) { L.push('*' + (gi + 1) + '. ' + q.nama + '*'); }
    q.l.forEach(function (r, i) {
      var sl = r.sesi && r.sesi.length ? r.sesi : [[r.jam_mulai, r.jam_selesai]];
      var lok = (r.lokasi || []).filter(function (x) { return x.status === 'ACTIVE'; }).map(function (x) { return x.nama; });
      /* Web 1123/1124: bila ada anggota yang jamnya berbeda dari jam kegiatan, jam ditulis per kelompok jam yang sama (rkAnggotaJam); bila semua sama dengan kegiatan, cukup nama. */
      var kets = (r.anggota || []).map(function (a) { return rkAngKet(r, a, d); }), adaBeda = kets.some(function (k) { return !!k; });
      var angTeks = adaBeda ? rkAnggotaJam(r, d) : rkAngNama(r, d);
      if (q.l.length > 1) { L.push((i + 1) + '. ' + r.sub); } else { L.push('- Kegiatan : ' + r.sub); }
      if (lok.length) { L.push('- Lokasi : ' + lok.join(', ')); }
      L.push('- Waktu : ' + rkSesiGabung(r, d).map(function (z) { return rkgRg(rkJamTeks(z[0]), rkJamTeks(z[1])); }).join(', ')); L.push('- PIC : ' + ((r.pic && r.pic.nama) || '-'));
      if (!r.staff_sendiri || (r.anggota || []).length) { L.push('- Anggota : ' + (angTeks || '-')); }
      if (rkDidampingi(r)) { L.push('- Didampingi : ' + rkDidampingi(r)); }
      ajkCatatanTeks(r.catatan, d).forEach(function (t) { L.push('- Catatan : ' + t); });
      L.push('');
    });
  });
  var cl = ajkCatatanTeks(d.catatan_lepas, d); if (cl.length) { cl.forEach(function (t) { L.push('Catatan : ' + t); }); L.push(''); }
  if (d.total_tim !== 0 || d.rencana.length) { L.push('*Total Tim = ' + (d.total_tim || 0) + ' Orang*'); L.push('*Danton Harian : ' + ((d.danton && d.danton.nama) || '-') + '*'); }   // CH-275: Staff tanpa anggota
  var ft = rkgFooter(g.footer); if (ft.length) { L.push(''); ft.forEach(function (x) { L.push(x); }); }
  var pn = rkgBaris(g.penutup); if (pn.length) { L.push(''); pn.forEach(function (x) { L.push(x); }); }
  return L.join('\n');
}
function rkSalinCadangan(t, ok) {
  var a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;left:-9999px;top:0';
  document.body.appendChild(a); a.select(); var b = false; try { b = document.execCommand('copy'); } catch (e) { b = false; } a.remove();
  if (b) { ok(); } else { toastKh('Tidak dapat menyalin otomatis. Coba lagi atau gunakan peramban lain.'); }
}
var IK_CEK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
function rkSalinAnim() {   // animasi setelah tombol Salin diklik: ikon berubah centang, label "Tersalin", kembali setelah 1,8 detik
  var b = el('rkSalinBtn'); if (!b) { return; }
  clearTimeout(RK.salinT); b.classList.add('ok'); b.innerHTML = IK_CEK + '<span class="rk-cpt">Tersalin</span>';
  RK.salinT = setTimeout(function () { var x = el('rkSalinBtn'); if (x) { x.classList.remove('ok'); x.innerHTML = IK_SALIN + '<span class="rk-cpt">Salin</span>'; } }, 1800);
}
function rkSalin() {
  var d = RK.d; if (!d || !d.rencana || !rkAdaKirim(d)) { return; }
  var t = rkgTeks(d), ok = function () { var b = el('rkSalinTks'); if (b) { b.innerHTML = IK_CEK + '<span>' + esc(tt('Tersalin')) + '</span>'; clearTimeout(RK.salinT); RK.salinT = setTimeout(function () { var x = el('rkSalinTks'); if (x) { x.innerHTML = IK_SALIN + '<span>' + esc(tt('Salin teks')) + '</span>'; } }, 1800); } toastKh('RKH disalin. Tempel di WhatsApp atau aplikasi lain.'); };
  if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t).then(ok, function () { rkSalinCadangan(t, ok); }); } else { rkSalinCadangan(t, ok); }
}
/* ===== WEB 1131: gambar kartu RKH (canvas, satu gambar, tinggi menyesuaikan) + dialog Kirim RKH dengan pratinjau ruang obrolan WhatsApp ===== */
var RKG_PAL = [['#E4F4F0', '#BFE0D9', '#0E7C7B', '#0B4F4D'], ['#E5F0FB', '#C2DAF0', '#3B82B6', '#1F4E79'], ['#EEEAFB', '#D3CCF0', '#7A63C4', '#4A3A8C'], ['#FDEEE2', '#F5D2B8', '#BF6420', '#8A4B1B'], ['#FCF5D9', '#EBDD9B', '#977B14', '#7A6213'], ['#FCE7EB', '#F2C3CD', '#C75A73', '#8A2F47'], ['#E9F3DE', '#CBE1B3', '#4F7F23', '#3F6120'], ['#DFF4F7', '#B5E0E8', '#1B9AAA', '#0E5F6B'], ['#E6EBFA', '#C5D0F0', '#5B72C9', '#2F428C'], ['#F3EEE4', '#DDD2BB', '#85703F', '#6B5A33']];
var RKG_IK = {
  cat: '<path d="M4 4h16v11l-5 5H4z"/><path d="M15 20v-5h5"/><path d="M8 9h8"/><path d="M8 13h4"/>',
  pin: '<path d="M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0"/><path d="M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0z"/>',
  jam: '<path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0"/><path d="M12 7v5l3 3"/>',
  pic: '<path d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0"/><path d="M6 21v-2a4 4 0 0 1 4 -4h2.5"/><path d="M17 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/><path d="M19 15.5v1.5"/><path d="M19 21v1.5"/><path d="M22 17.25l-1.3 .75"/><path d="M17.3 20l-1.3 .75"/><path d="M16 17.25l1.3 .75"/><path d="M20.7 20l1.3 .75"/>',
  ang: '<path d="M5 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0"/><path d="M3 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/><path d="M21 21v-2a4 4 0 0 0 -3 -3.85"/>',
  daftar: '<path d="M3.5 5.5l1.5 1.5l2.5 -2.5"/><path d="M3.5 11.5l1.5 1.5l2.5 -2.5"/><path d="M3.5 17.5l1.5 1.5l2.5 -2.5"/><path d="M11 6l9 0"/><path d="M11 12l9 0"/><path d="M11 18l9 0"/>'
};
var RKG_SANS = '"DM Sans", system-ui, sans-serif', RKG_SERIF = '"DM Serif Display", Georgia, serif', RKG_IMG = {};
function rkgMuatGbr(src) {
  if (!src) { return Promise.resolve(null); }
  if (RKG_IMG[src]) { return RKG_IMG[src]; }
  return (RKG_IMG[src] = new Promise(function (ok) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = function () { ok(null); }; im.src = src; }));
}
function rkgIkan(nama, warna) {   // ikon garis (gaya Tabler) -> gambar, diwarnai
  return rkgMuatGbr('data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="' + warna + '" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + RKG_IK[nama] + '</svg>'));
}
function rkgWrap(c, teks, lebar) {
  var kata = String(teks).split(/\s+/).filter(function (x) { return x; }), baris = [], cur = '';
  kata.forEach(function (k) {
    var t = cur ? cur + ' ' + k : k;
    if (c.measureText(t).width <= lebar) { cur = t; return; }
    if (cur) { baris.push(cur); cur = ''; }
    while (c.measureText(k).width > lebar && k.length > 1) { var n = k.length; while (n > 1 && c.measureText(k.slice(0, n)).width > lebar) { n--; } baris.push(k.slice(0, n)); k = k.slice(n); }
    cur = k;
  });
  if (cur) { baris.push(cur); }
  return baris.length ? baris : [''];
}
function rkgRR(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function rkgCampur(a, b, t) { var p = function (s) { return [1, 3, 5].map(function (i) { return parseInt(s.substr(i, 2), 16); }); }, x = p(a), y = p(b); return 'rgb(' + x.map(function (v, i) { return Math.round(v + (y[i] - v) * t); }).join(',') + ')'; }
function rkgSusun(d) {   // data kartu: Main Activity berurutan menurut katalog Staff, tiap Main berisi Sub Activity berurutan menurut katalog
  var nU = function (v) { return v === undefined || v === null ? 9999 : v; }, grup = [], peta = {};
  ajkRencanaKirim(d).slice().sort(function (a, b) { return nU(a.um) - nU(b.um) || (a.jam_mulai < b.jam_mulai ? -1 : (a.jam_mulai > b.jam_mulai ? 1 : 0)); })
    .forEach(function (r) { var k = r.main || ''; if (!peta[k]) { peta[k] = {nama: k, l: []}; grup.push(peta[k]); } peta[k].l.push(r); });
  grup.forEach(function (q) { q.l.sort(function (a, b) { return nU(a.us) - nU(b.us) || (a.jam_mulai < b.jam_mulai ? -1 : (a.jam_mulai > b.jam_mulai ? 1 : 0)); }); });
  var lepas = ajkCatatanTeks(d.catatan_lepas, d);
  var hasil = grup.map(function (q) {
    return {nama: q.nama || tt('Lainnya'), acts: q.l.map(function (r, i) {
      var lok = (r.lokasi || []).filter(function (x) { return x.status === 'ACTIVE'; }).map(function (x) { return x.nama; });
      var kets = (r.anggota || []).map(function (a) { return rkAngKet(r, a, d); }), adaBeda = kets.some(function (k) { return !!k; });
      return {cat: ajkCatatanTeks(r.catatan, d), sub: q.l.length > 1 ? (i + 1) + '. ' + r.sub : r.sub, lok: lok.join(', '),
        waktu: rkSesiGabung(r, d).map(function (z) { return rkgRg(rkJamTeks(z[0]), rkJamTeks(z[1])); }).join(', '), pic: (r.pic && r.pic.nama) || '',
        ang: (adaBeda ? rkAnggotaJam(r, d) : rkAngNama(r, d)) + (rkDidampingi(r) ? ((r.anggota || []).length ? ' · ' : '') + tt('Didampingi') + ': ' + rkDidampingi(r) : '')};
    })};
  });
  if (lepas.length) { hasil.push({nama: tt('Catatan'), acts: (d.catatan_lepas || []).map(function (x) { return {sub: x.nama, lok: '', waktu: ajkJam(x.sesi, d), pic: '', ang: '', cat: [x.kegiatan]}; })}); }
  return hasil;
}
async function rkgKopMuat() {   // nama perusahaan + logo (Profil penerbit dokumen), kode departemen + jabatan + nama Staff (struktur tim)
  var kop = {perusahaan: 'BUMITAMA GUNAJAYA AGRO GROUP', departemen: 'CORPORATE DEVELOPMENT', logo: '', kode: '', staff: '', jabatan: ''};
  try { var a = await adkData(); if (a) { var pe = a.penerbit || {}; kop.perusahaan = pe.nama_perusahaan || kop.perusahaan; kop.departemen = pe.departemen || kop.departemen; kop.logo = a.logo && a.logo.ada && a.logo.gambar ? a.logo.gambar : ''; } } catch (e) { /* pakai bawaan */ }
  try {
    var sd = ORG.d; if (!sd || !sd.departments) { var r = await ambil('struktur_tim', {}, {cache: true}); sd = r && r.kode_hasil === 'OK' && r.data && r.data.siap ? r.data : null; }
    if (sd) { (sd.departments || []).forEach(function (dp) { (dp.staff || []).forEach(function (st) { if (!kop.staff && st.tim_saya) { kop.staff = st.nama_panggilan || String(st.nama_lengkap || st.nama || '').split(' ')[0]; kop.jabatan = st.jabatan || ''; kop.kode = dp.kode || ''; } }); }); }
  } catch (e) { /* tanpa nama Staff */ }
  return kop;
}
async function rkgKartuGambar(d, kop) {   // satu gambar kartu HD: tata letak 1080 px, digambar 2x (2160 px; diperkecil bila sangat panjang), tinggi menyesuaikan jumlah kegiatan, tanpa ruang kosong
  try { await Promise.all([document.fonts.load('600 17px "DM Sans"'), document.fonts.load('400 15px "DM Sans"'), document.fonts.load('600 15px "DM Sans"'), document.fonts.load('47px "DM Serif Display"')]); } catch (e) { /* lanjut */ }
  var W = 1080, HD = 120, FT = 64, PX = 22, PY = 16, GAP = 10, LH = 19.2, grup = rkgSusun(d), n = grup.length;
  var F_J = '600 17px ' + RKG_SANS, F_S = '600 15px ' + RKG_SANS, F_I = '400 15px ' + RKG_SANS;
  var cv = document.createElement('canvas'), c = cv.getContext('2d');
  var ukur = function (g, cw) {
    var wi = cw - 24 - 17; c.font = F_J; var jl = rkgWrap(c, g.nama, wi - 37), hT = Math.max(27, jl.length * 20.4) + 5;
    var acts = g.acts.map(function (a) {
      c.font = F_S; var sl = rkgWrap(c, a.sub, wi); c.font = F_I; var rows = [];
      [['pin', a.lok], ['jam', a.waktu], ['pic', a.pic], ['ang', a.ang]].concat((a.cat || []).map(function (t) { return ['cat', t]; })).forEach(function (r) { if (r[1]) { rows.push({ik: r[0], l: rkgWrap(c, r[1], wi - 26)}); } });
      return {sl: sl, rows: rows, h: 1 + 6 + sl.length * LH + 1 + rows.reduce(function (t, r) { return t + 2 + r.l.length * LH; }, 0) + 4};
    });
    return {jl: jl, hT: hT, acts: acts, h: 1 + 12 + hT + acts.reduce(function (t, a) { return t + a.h; }, 0) + 10 + 1};
  };
  var CW = (W - 2 * PX - 16) / 2, kol, ks;
  if (n === 1) { kol = [[ukur(grup[0], W - 2 * PX)]]; ks = [[0]]; }
  else {
    var uk = grup.map(function (g) { return ukur(g, CW); }), terbaik = 1, sel = 1e9;
    for (var k = 1; k < n; k++) {
      var a1 = 0, b1 = 0; uk.forEach(function (u, i) { if (i < k) { a1 += u.h + GAP; } else { b1 += u.h + GAP; } });
      var m = Math.max(a1, b1); if (m < sel - 0.5) { sel = m; terbaik = k; }
    }
    kol = [uk.slice(0, terbaik), uk.slice(terbaik)]; ks = [grup.slice(0, terbaik).map(function (g, i) { return i; }), grup.slice(terbaik).map(function (g, i) { return terbaik + i; })];
  }
  var tinggiKol = function (l) { return l.reduce(function (t, u) { return t + u.h; }, 0) + GAP * (l.length - 1); };
  var KH = Math.max.apply(null, kol.map(tinggiKol)), H = HD + PY + KH + PY + FT;
  var ikon = {}; for (var i = 0; i < 4; i++) { /* ikon per warna dimuat di bawah */ }
  var gLogo = await rkgMuatGbr(kop.logo), gTemps = await rkgMuatGbr('/img/ikon-192.png');
  var ikPil = await rkgIkan('ang', '#FFFFFF'), ikDaf = await rkgIkan('daftar', '#FFFFFF');
  var ikW = {}; for (var gi = 0; gi < n; gi++) { var w2 = RKG_PAL[gi % 10][2]; if (!ikW[w2]) { ikW[w2] = {}; for (var nm in {pin: 1, jam: 1, pic: 1, ang: 1, cat: 1}) { ikW[w2][nm] = await rkgIkan(nm, w2); } } }
  var SK = Math.max(1, Math.min(2, 4096 / H));   // HD: sisi terpanjang maks. 4096 px
  cv.width = Math.round(W * SK); cv.height = Math.ceil(H * SK); c = cv.getContext('2d'); c.setTransform(SK, 0, 0, SK, 0, 0); c.textBaseline = 'middle';
  var sp = function (px) { try { c.letterSpacing = px + 'px'; } catch (e) { /* tanpa jarak huruf */ } };
  // latar badan
  var lg = c.createLinearGradient(0, HD, 0, H - FT); lg.addColorStop(0, '#EEF7F5'); lg.addColorStop(1, '#FFFFFF'); c.fillStyle = lg; c.fillRect(0, 0, W, H);
  // header
  lg = c.createLinearGradient(0, 0, W, HD); lg.addColorStop(0, '#0B4F4D'); lg.addColorStop(1, '#0E7C7B'); c.fillStyle = lg; c.fillRect(0, 0, W, HD);
  var LX = W - 28 - 92, TX = LX - 16;   // 28 Des 2026: logo + nama perusahaan di kanan, judul + tanggal di kiri
  c.fillStyle = '#FFFFFF'; rkgRR(c, LX, 14, 92, 92, 22); c.fill();
  if (gLogo) { var lw = 68, lh = gLogo.height * lw / gLogo.width; if (lh > 68) { lh = 68; lw = gLogo.width * lh / gLogo.height; } c.drawImage(gLogo, LX + (92 - lw) / 2, 14 + (92 - lh) / 2, lw, lh); }
  var nmPt = String(kop.perusahaan).toUpperCase(), nmDp = String(kop.departemen).toUpperCase() + (kop.kode ? ' · ' + kop.kode : '');
  c.textAlign = 'right'; c.fillStyle = '#FFFFFF'; c.font = '600 19px ' + RKG_SANS; sp(0.76); c.fillText(nmPt, TX, 30); var lebarKop = c.measureText(nmPt).width;
  c.font = '400 14px ' + RKG_SANS; sp(1.68); c.fillStyle = '#CFEDE9'; c.fillText(nmDp, TX, 54); lebarKop = Math.max(lebarKop, c.measureText(nmDp).width); sp(0);
  var daftarPil = []; if (kop.staff) { daftarPil.push([ikPil, 'Tim ' + kop.staff + (kop.jabatan ? ' · ' + kop.jabatan : '')]); } daftarPil.push([ikDaf, (n - ((d.catatan_lepas || []).length ? 1 : 0)) + ' ' + tt('kegiatan')]);
  c.textAlign = 'left'; c.font = '600 14.5px ' + RKG_SANS;
  var lebarPil = daftarPil.map(function (q) { return 13 + 18 + 7 + c.measureText(q[1]).width + 13; });
  var totalPil = lebarPil.reduce(function (t, w) { return t + w + 8; }, -8), px = TX - totalPil, py = 74;
  daftarPil.forEach(function (q, i) {
    var w = lebarPil[i]; c.fillStyle = 'rgba(255,255,255,.18)'; rkgRR(c, px, py, w, 29, 14.5); c.fill();
    if (q[0]) { c.drawImage(q[0], px + 13, py + 5.5, 18, 18); } c.fillStyle = '#FFFFFF'; c.fillText(q[1], px + 13 + 18 + 7, py + 15); px += w + 8;
  });
  var maksJudul = TX - Math.max(lebarKop, totalPil) - 24 - 28;   // judul panjang dirapatkan agar tidak menimpa blok kanan
  c.textAlign = 'left'; c.fillStyle = '#FFFFFF'; c.font = '47px ' + RKG_SERIF; c.fillText(String((d.generator && d.generator.judul) || 'Rencana Kerja Harian').replace(/\*/g, '').trim(), 28, 40, maksJudul);
  c.font = '400 23px ' + RKG_SANS; c.fillStyle = 'rgba(255,255,255,.88)'; c.fillText(rkgTgl(d.tanggal), 28, 82);
  // kartu
  kol.forEach(function (l, ci) {
    var x = PX + ci * (CW + 16), cw = n === 1 ? W - 2 * PX : CW, y = HD + PY, tamb = (KH - tinggiKol(l)) / l.length;
    l.forEach(function (u, ui) {
      var gi2 = ks[ci][ui], g = grup[gi2], p = RKG_PAL[gi2 % 10], h = u.h + tamb, oy = y + tamb / 2;
      c.save(); c.shadowColor = 'rgba(18,49,45,.20)'; c.shadowBlur = 14 * SK; c.shadowOffsetY = 8 * SK; c.fillStyle = p[0]; rkgRR(c, x, y, cw, h, 18); c.fill(); c.restore();
      var dx = Math.sin(155 * Math.PI / 180), dy = -Math.cos(155 * Math.PI / 180), L = Math.abs(cw * dx) + Math.abs(h * dy), cx = x + cw / 2, cy = y + h / 2;
      var gr = c.createLinearGradient(cx - dx * L / 2, cy - dy * L / 2, cx + dx * L / 2, cy + dy * L / 2); gr.addColorStop(0, rkgCampur('#FFFFFF', p[0], 0.125)); gr.addColorStop(0.7, p[0]); gr.addColorStop(1, p[0]);
      c.save(); rkgRR(c, x, y, cw, h, 18); c.fillStyle = gr; c.fill(); c.clip(); c.fillStyle = p[2]; c.fillRect(x, y, 6, h); c.restore();
      c.strokeStyle = p[1]; c.lineWidth = 1; rkgRR(c, x + 0.5, y + 0.5, cw - 1, h - 1, 17.5); c.stroke();
      c.fillStyle = p[2]; c.beginPath(); c.arc(x + 24 + 13.5, oy + 13 + (u.hT - 5) / 2, 13.5, 0, 6.2832); c.fill();
      c.fillStyle = '#FFFFFF'; c.textAlign = 'center'; c.font = '600 13.5px ' + RKG_SANS; c.fillText(String(gi2 + 1), x + 24 + 13.5, oy + 13 + (u.hT - 5) / 2 + 0.5);
      c.textAlign = 'left'; c.fillStyle = '#12312D'; c.font = F_J;
      u.jl.forEach(function (t, i) { c.fillText(t, x + 24 + 37, oy + 13 + ((u.hT - 5) - u.jl.length * 20.4) / 2 + (i + 0.5) * 20.4); });
      var ay = oy + 13 + u.hT;
      u.acts.forEach(function (a) {
        c.save(); c.setLineDash([3, 3]); c.strokeStyle = p[1]; c.lineWidth = 1; c.beginPath(); c.moveTo(x + 24, ay + 0.5); c.lineTo(x + cw - 17, ay + 0.5); c.stroke(); c.restore();
        c.fillStyle = p[3]; c.font = F_S; a.sl.forEach(function (t, i) { c.fillText(t, x + 24, ay + 1 + 6 + (i + 0.5) * LH); });
        var r0 = ay + 1 + 6 + a.sl.length * LH + 1;
        a.rows.forEach(function (r) {
          r0 += 2; if (ikW[p[2]][r.ik]) { c.drawImage(ikW[p[2]][r.ik], x + 24, r0 + 1, 18, 18); }
          c.fillStyle = '#12312D'; c.font = F_I; r.l.forEach(function (t, i) { c.fillText(t, x + 24 + 26, r0 + (i + 0.5) * LH); }); r0 += r.l.length * LH;
        });
        ay += a.h;
      });
      y += h + GAP;
    });
  });
  // footer
  c.save(); c.shadowColor = 'rgba(11,79,77,.35)'; c.shadowBlur = 14 * SK; c.shadowOffsetY = -6 * SK; c.fillStyle = '#D3EAE5'; c.fillRect(0, H - FT, W, FT); c.restore();
  c.fillStyle = '#D3EAE5'; c.fillRect(0, H - FT, W, FT); c.fillStyle = '#0E7C7B'; c.fillRect(0, H - FT, W, 4);
  if (d.total_tim !== 0 || d.rencana.length) {   // Staff tanpa anggota: tanpa Total Tim dan Danton, sama dengan teks salinan
  c.textAlign = 'left'; c.fillStyle = '#12312D'; c.font = '600 17px ' + RKG_SANS; c.fillText('Total Tim = ' + (d.total_tim || 0) + ' Orang', 28, H - FT + 4 + 20);
  c.fillStyle = '#4F6B67'; c.font = '400 14px ' + RKG_SANS; c.fillText('Danton Harian : ' + ((d.danton && d.danton.nama) || '-'), 28, H - FT + 4 + 40);
  }
  var xi = W - 28 - 40; if (gTemps) { c.save(); rkgRR(c, xi, H - FT + 4 + 8, 40, 40, 10); c.clip(); c.drawImage(gTemps, xi, H - FT + 4 + 8, 40, 40); c.restore(); }
  c.textAlign = 'right'; c.fillStyle = '#0E7C7B'; c.font = '26px ' + RKG_SERIF; c.fillText('TEMPS', xi - 10, H - FT + 4 + 19);
  c.fillStyle = '#4F6B67'; c.font = '400 11.5px ' + RKG_SANS; sp(0.46); c.fillText('Team Management & Performance System', xi - 10, H - FT + 4 + 40); sp(0);
  return cv;
}
function rkgJam() { var t = new Date(); return ('0' + t.getHours()).slice(-2) + '.' + ('0' + t.getMinutes()).slice(-2); }
var IK_UNDUH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/><path d="M7 11l5 5l5-5"/><path d="M12 4v12"/></svg>';
var WA_TICK = '<svg viewBox="0 0 16 11" width="16" height="11" fill="none" stroke="#53BDEB" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 6l3 3l6-7"/><path d="M6 8.5l.7.5l6-7"/></svg>';
var WA_IK = {
  cari: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M21 21l-5.2-5.2"/></svg>',
  menu: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="5" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="12" cy="19" r="1.2"/></svg>',
  plus: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>',
  emoji: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c1 1.4 2.2 2 3.5 2s2.5-.6 3.5-2"/><path d="M9 9.5h.01"/><path d="M15 9.5h.01"/></svg>',
  mik: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/></svg>',
  orang: '<svg viewBox="0 0 24 24" width="26" height="26" fill="#FFFFFF"><circle cx="12" cy="8.5" r="3.6"/><path d="M4.5 20c0-4 3.4-6.2 7.5-6.2s7.5 2.2 7.5 6.2z"/></svg>'
};
function rkKirimKet(teks) { var e = el('rkWaKet'); if (e) { e.textContent = teks; e.hidden = false; e.scrollIntoView({block: 'nearest'}); } else { toastKh(teks); } }   // petunjuk tampil di dalam dialog Kirim RKH
function rkKirimBuka() {   // WEB 1131: dialog Kirim RKH: pratinjau ruang obrolan WhatsApp (gambar kartu + teks, dapat digulir), Bagikan ke grup, Salin teks, Simpan gambar
  var d = RK.d; if (!d || !d.rencana || !rkAdaKirim(d)) { return; }
  var t = rkgTeks(d), pv = esc(t).replace(/\*([^*\n]+)\*/g, '<b>$1</b>'), jam = rkgJam();
  if (RK.kirim && RK.kirim.url) { try { URL.revokeObjectURL(RK.kirim.url); } catch (e) { /* abaikan */ } }
  RK.kirim = {d: d, blob: null, url: ''};
  dlg('<h3>' + esc(tt('Kirim RKH')) + '</h3><p class="m">' + esc(tt('Pratinjau pesan di grup WhatsApp. Pilih grup tujuan pada langkah berikutnya.')) + '</p>' +
    '<div class="wa"><div class="wa-h"><div class="wa-av">' + WA_IK.orang + '</div><div class="wa-hn"><b id="waNm">' + esc(tt('Grup WhatsApp')) + '</b><span>' + esc(tt('Pratinjau pesan')) + '</span></div><div class="wa-hi">' + WA_IK.cari + WA_IK.menu + '</div></div>' +
    '<div class="wa-b" id="waB"><div class="wa-tgl">' + esc(tt('HARI INI')) + '</div>' +
    '<div class="wa-m wa-g" id="waG"><div class="wa-gs" id="waGs"></div></div>' +
    '<div class="wa-m wa-t"><div class="wa-tx">' + pv + '</div><div class="wa-w">' + jam + ' ' + WA_TICK + '</div></div></div>' +
    '<div class="wa-f">' + WA_IK.plus + WA_IK.emoji + '<div class="wa-in">' + esc(tt('Ketik pesan')) + '</div>' + WA_IK.mik + '</div></div>' +
    '<p class="m" id="rkWaKet" role="status" hidden></p><div class="rk-wbs dlg-bisa-x" style="flex-wrap:nowrap">' +
    '<button type="button" class="s rk-wb" id="rkSalinGbr" style="flex:1 1 0;min-width:0;justify-content:center;white-space:nowrap" onclick="rkSalinGambar()" disabled>' + IK_SALIN + '<span>' + esc(tt('Copy gambar')) + '</span></button>' +
    '<button type="button" class="rk-wb" id="rkBagiBtn" style="flex:1 1 0;min-width:0;justify-content:center;white-space:nowrap" onclick="rkBagikan()" disabled>' + IK_KIRIM + esc(tt('Kirim ke grup')) + '</button></div>');
  rkKirimGambar(RK.kirim, jam);
}
async function rkKirimGambar(S, jam) {
  try {
    var kop = await rkgKopMuat(); if (RK.kirim !== S || !el('waG')) { return; }
    if (kop.staff && el('waNm')) { el('waNm').textContent = 'Tim ' + kop.staff; }
    var cv = await rkgKartuGambar(S.d, kop), blob = await new Promise(function (ok) { cv.toBlob(ok, 'image/png'); });
    if (RK.kirim !== S || !el('waG') || !blob) { if (RK.kirim === S && el('waG')) { throw new Error('kosong'); } return; }
    S.blob = blob; S.url = URL.createObjectURL(blob);
    el('waG').innerHTML = '<div class="wa-gi"><img alt="' + esc(tt('Kartu RKH')) + '" src="' + S.url + '" width="' + cv.width + '" height="' + cv.height + '"><div class="wa-gw">' + jam + ' ' + WA_TICK + '</div></div>';
  } catch (e) {
    if (RK.kirim !== S || !el('waG')) { return; }
    var g = el('waG'); if (g) { g.remove(); } rkKirimKet(tt('Gambar kartu tidak dapat dibuat. Pesan teks tetap bisa dikirim.'));
  }
  if (RK.kirim === S) { var b = el('rkBagiBtn'), u = el('rkSalinGbr'); if (b) { b.disabled = false; } if (u && S.blob) { u.disabled = false; } }
}
function rkUnduhGambar() {
  var S = RK.kirim; if (!S || !S.url) { return; }
  var a = document.createElement('a'); a.href = S.url; a.download = 'RKH ' + (S.d.tanggal || '') + '.png'; document.body.appendChild(a); a.click(); a.remove();
  rkKirimKet(tt('Gambar kartu RKH disimpan.'));
}
function rkHp() { return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || ''); }
function rkTulisPapan(blob) {   // gambar ke papan klip; dipanggil langsung dari klik pengguna
  if (!blob || !navigator.clipboard || !window.ClipboardItem) { return Promise.resolve(false); }
  try { return navigator.clipboard.write([new ClipboardItem({'image/png': blob})]).then(function () { return true; }, function () { return false; }); } catch (e) { return Promise.resolve(false); }
}
async function rkSalinGambar() {
  var S = RK.kirim; if (!S || !S.blob) { return; }
  var ok = await rkTulisPapan(S.blob);
  if (!ok) { rkUnduhGambar(); rkKirimKet(tt('Gambar tidak bisa disalin di peramban ini, jadi disimpan ke perangkat.')); return; }
  var b = el('rkSalinGbr'); if (b) { b.innerHTML = IK_CEK + '<span>' + esc(tt('Tersalin')) + '</span>'; clearTimeout(RK.salinT); RK.salinT = setTimeout(function () { var x = el('rkSalinGbr'); if (x) { x.innerHTML = IK_SALIN + '<span>' + esc(tt('Copy gambar')) + '</span>'; } }, 1800); }
}
async function rkBagikan() {   // WEB 1221: gambar disalin; HP: lembar bagikan (gambar + teks); komputer: tautan wa.me (teks terisi, gambar ditempel)
  var d = RK.d, S = RK.kirim || {}; if (!d || !d.rencana || !rkAdaKirim(d)) { return; }
  var t = rkgTeks(d), salin = rkTulisPapan(S.blob), data = null;
  if (rkHp() && navigator.share) {
    if (S.blob) { try { var f = new File([S.blob], 'RKH ' + d.tanggal + '.png', {type: 'image/png'}); if (navigator.canShare && navigator.canShare({files: [f]})) { data = {files: [f], text: t}; } } catch (e) { data = null; } }
    if (data) { navigator.share(data).then(function () { tutupDlg(); }, function () {}); return; }
  }
  var disalin = await salin, w = window.open('https://api.whatsapp.com/send?text=' + encodeURIComponent(t), '_blank');
  if (!w) { rkKirimKet(tt('Peramban menahan jendela baru. Izinkan pop-up untuk TEMPS, lalu tekan lagi.')); return; }
  try { w.opener = null; } catch (e) { /* abaikan */ }
  rkKirimKet(tt(disalin ? 'Teks sudah terisi dan gambar tersalin. Pilih grup, tempel gambar (Ctrl+V), lalu kirim.' : 'Teks sudah terisi. Gambar tidak tersalin: tekan Copy gambar, lalu tempel di grup.'));
}
Object.assign(KAMUS, {'Copy gambar': 'Copy image', 'Kirim ke grup': 'Send to group', 'Gambar tidak bisa disalin di peramban ini, jadi disimpan ke perangkat.': 'This browser cannot copy the image, so it was saved to your device.', 'Peramban menahan jendela baru. Izinkan pop-up untuk TEMPS, lalu tekan lagi.': 'The browser blocked the new window. Allow pop-ups for TEMPS, then press again.', 'Teks sudah terisi dan gambar tersalin. Pilih grup, tempel gambar (Ctrl+V), lalu kirim.': 'Text is filled in and the image is copied. Pick the group, paste the image (Ctrl+V), then send.', 'Teks sudah terisi. Gambar tidak tersalin: tekan Copy gambar, lalu tempel di grup.': 'Text is filled in. The image was not copied: press Copy image, then paste it in the group.'});
Object.assign(KAMUS, {'Gambar sudah disalin. Pakai WhatsApp Web?': 'The image is copied. Using WhatsApp Web?', 'Pakai WhatsApp Web?': 'Using WhatsApp Web?', 'Buka WhatsApp Web': 'Open WhatsApp Web', ', lalu Ctrl+V.': ', then press Ctrl+V.', 'Gambar kartu disalin. Di WhatsApp Web pilih grup, tekan Ctrl+V, lalu kirim.': 'Card image copied. In WhatsApp Web pick the group, press Ctrl+V, then send.', 'Gambar tidak dapat disalin. Pakai tombol Simpan gambar, lalu lampirkan di grup.': 'The image could not be copied. Use Save image, then attach it in the group.', 'Simpan gambar': 'Save image', 'Pratinjau pesan di grup WhatsApp. Pilih grup tujuan pada langkah berikutnya.': 'Message preview in the WhatsApp group. Choose the target group in the next step.', 'Grup WhatsApp': 'WhatsApp group', 'Pratinjau pesan': 'Message preview', 'HARI INI': 'TODAY', 'Ketik pesan': 'Type a message', 'Kartu RKH': 'RKH card', 'Lainnya': 'Others', 'kegiatan': 'activities', 'Gambar kartu tidak dapat dibuat. Pesan teks tetap bisa dikirim.': 'The card image could not be created. The text message can still be sent.', 'Gambar kartu RKH disimpan.': 'RKH card image saved.', 'Gambar kartu disalin. Di grup WhatsApp, tempel gambar dengan Ctrl+V.': 'Card image copied. In the WhatsApp group, paste the image with Ctrl+V.'});
/* ---- lokasi pada formulir rencana ---- */
function rkLokOpsi() {   // katalog lokasi tim + lokasi lama yang sudah nonaktif tetapi masih melekat pada rencana ini
  var f = RK.form || {}, kat = (RK.d.lokasi_katalog || []).slice();
  (f.lokLama || []).forEach(function (x) { if (!kat.some(function (k) { return k.id === x.id; })) { kat.push({id: x.id, nama: x.nama, status: x.status === 'NONAKTIF' ? 'NONAKTIF' : x.status}); } });
  return kat;
}
function rkLokPil() {   // urutan pil: lokasi dari master dahulu, lalu usulan baru
  var f = RK.form, op = rkLokOpsi(), out = [];
  f.lok.ids.forEach(function (id) { var x = op.filter(function (k) { return k.id === id; })[0]; if (x) { out.push({t: 'id', id: id, nama: x.nama, st: x.status}); } });
  f.lok.baru.forEach(function (n, i) { out.push({t: 'baru', i: i, nama: n, st: 'BARU'}); });
  return out;
}
function rkLokGambar() {
  var w = el('rkLokC'), f = RK.form; if (!w || !f || !f.lok) { return; }
  w.innerHTML = rkLokPil().map(function (x) {
    var tun = x.st === 'PENDING' || x.st === 'BARU';
    return '<span class="lok-c on' + (tun ? ' tun' : '') + '">' + esc(x.nama) + (x.st === 'PENDING' ? ' · menunggu' : (x.st === 'BARU' ? ' · usulan baru' : (x.st === 'NONAKTIF' ? ' · nonaktif' : ''))) +
      '<button type="button" class="lok-x" aria-label="Hapus ' + esc(x.nama) + '" onmousedown="event.preventDefault()" onclick="' + (x.t === 'id' ? 'rkLokToggle(\'' + esc(x.id) + '\')' : 'rkLokHapusBaru(' + x.i + ')') + '">✕</button></span>';
  }).join('');
  var i = el('rkLokBaru'); if (i) { i.placeholder = rkLokPil().length ? '' : 'Ketik untuk mencari lokasi'; }
  rkLokCari(true);
}
function rkLokToggle(id) { var f = RK.form; if (!f) { return; } var i = f.lok.ids.indexOf(id); if (i >= 0) { f.lok.ids.splice(i, 1); } else { f.lok.ids.push(id); } rkLokGambar(); var n = el('rkLokBaru'); if (n) { n.focus(); } }
function rkLokHapusBaru(i) { var f = RK.form; if (!f) { return; } f.lok.baru.splice(i, 1); rkLokGambar(); var n = el('rkLokBaru'); if (n) { n.focus(); } }
function rkLokTutupDd() { var d = el('rkLokDd'); if (d) { d.hidden = true; } RK.lokAktif = -1; }
function rkLokCari(jagaTutup) {   // daftar master yang cocok dengan ketikan; tidak muncul bila kolom tidak sedang diisi
  var f = RK.form, i = el('rkLokBaru'), d = el('rkLokDd'); if (!f || !i || !d) { return; }
  if (jagaTutup === true && document.activeElement !== i) { rkLokTutupDd(); return; }
  var q = i.value.replace(/\s+/g, ' ').trim().toLowerCase(), op = rkLokOpsi(), pakai = {};
  f.lok.ids.forEach(function (id) { pakai[id] = true; });
  var sisa = op.filter(function (x) { return !pakai[x.id] && x.status !== 'NONAKTIF' && (!q || x.nama.toLowerCase().indexOf(q) >= 0); });
  sisa.sort(function (a, b) { var pa = a.nama.toLowerCase().indexOf(q) === 0 ? 0 : 1, pb = b.nama.toLowerCase().indexOf(q) === 0 ? 0 : 1; return pa - pb || (a.nama.toLowerCase() < b.nama.toLowerCase() ? -1 : 1); });
  var persis = q && (op.some(function (x) { return x.nama.toLowerCase() === q; }) || f.lok.baru.some(function (x) { return x.toLowerCase() === q; }));
  var h = sisa.slice(0, 60).map(function (x) { return '<div class="lok-o" role="option" data-id="' + esc(x.id) + '" onmousedown="event.preventDefault();rkLokPilih(\'' + esc(x.id) + '\')">' + esc(x.nama) + (x.status === 'PENDING' ? ' <span class="m">· menunggu</span>' : '') + '</div>'; }).join('');
  if (q && !persis) { h += '<div class="lok-o baru" role="option" data-baru="1" onmousedown="event.preventDefault();rkLokTambah()">+ Tambah “' + esc(i.value.replace(/\s+/g, ' ').trim()) + '” sebagai lokasi baru</div>'; }
  if (!h) { rkLokTutupDd(); return; }
  d.innerHTML = h; d.hidden = false; ddLihat(d); RK.lokAktif = q ? 0 : -1;   // ada ketikan: pilihan pertama langsung tersorot (Enter memilihnya)
  if (q && d.firstChild) { d.firstChild.classList.add('on'); }
}
function rkLokPilih(id) {
  var f = RK.form, i = el('rkLokBaru'); if (!f) { return; }
  if (f.lok.ids.indexOf(id) < 0) { f.lok.ids.push(id); }
  if (i) { i.value = ''; } khPesan('rkGalat', ''); rkLokGambar(); rkLokTutupDd(); if (i) { i.focus(); }
}
function rkLokTambah() {
  var f = RK.form, inp = el('rkLokBaru'); if (!f || !inp) { return; }
  var n = inp.value.replace(/\s+/g, ' ').trim(); if (!n) { return; }
  var k = n.toLowerCase(), ada = rkLokOpsi().filter(function (x) { return x.nama.toLowerCase() === k; })[0];
  if (ada) { if (ada.status === 'NONAKTIF' && f.lok.ids.indexOf(ada.id) < 0) { khPesan('rkGalat', 'Lokasi "' + ada.nama + '" sudah dinonaktifkan Staff.'); return; } if (f.lok.ids.indexOf(ada.id) < 0) { f.lok.ids.push(ada.id); } }
  else if (!f.lok.baru.some(function (x) { return x.toLowerCase() === k; })) { f.lok.baru.push(n); }
  inp.value = ''; khPesan('rkGalat', ''); rkLokGambar(); rkLokTutupDd(); inp.focus();
}
function rkLokKey(e) {
  var f = RK.form, i = e.target; if (!f) { return; }
  var os = Array.prototype.slice.call(document.querySelectorAll('#rkLokDd .lok-o')), dd = el('rkLokDd');
  var tanda = function () { os.forEach(function (o, n) { o.classList.toggle('on', n === RK.lokAktif); }); if (os[RK.lokAktif]) { os[RK.lokAktif].scrollIntoView({block: 'nearest'}); } };
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault(); if (dd && dd.hidden) { rkLokCari(); os = Array.prototype.slice.call(document.querySelectorAll('#rkLokDd .lok-o')); }
    if (!os.length) { return; }
    RK.lokAktif = e.key === 'ArrowDown' ? Math.min(os.length - 1, RK.lokAktif + 1) : Math.max(0, RK.lokAktif - 1); tanda(); return;
  }
  if (e.key === 'Enter') {
    e.preventDefault();
    if (os[RK.lokAktif]) { var o = os[RK.lokAktif]; if (o.getAttribute('data-baru')) { rkLokTambah(); } else { rkLokPilih(o.getAttribute('data-id')); } return; }
    rkLokTambah(); return;
  }
  if (e.key === 'Escape') { if (dd && !dd.hidden) { e.stopPropagation(); rkLokTutupDd(); } return; }
  if (e.key === 'Backspace' && i.value === '' && i.selectionStart === 0 && i.selectionEnd === 0) {   // kolom kosong: pil terakhir kembali menjadi teks agar bisa diedit atau diganti dari master
    var pil = rkLokPil(), akhir = pil[pil.length - 1]; if (!akhir) { return; }
    e.preventDefault();
    if (akhir.t === 'id') { f.lok.ids.splice(f.lok.ids.indexOf(akhir.id), 1); } else { f.lok.baru.splice(akhir.i, 1); }
    i.value = akhir.nama; rkLokGambar(); i.focus(); try { i.setSelectionRange(i.value.length, i.value.length); } catch (x) { /* abaikan */ }
    rkLokCari();
  }
}
function rkLokHtml(lama, snap) {
  var d = RK.d, staff = d.hak && d.hak.staff;
  return '<label for="rkLokBaru">Lokasi <span class="m">· opsional, boleh lebih dari satu</span></label>' +
    '<div class="lok-tw"><div class="lok-ti" id="rkLokBox" onclick="var n=el(\'rkLokBaru\');if(n){n.focus();}"><span class="lok-pl" id="rkLokC" role="group" aria-label="Lokasi terpilih"></span>' +
    '<input id="rkLokBaru" type="text" maxlength="100" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="rkLokDd" oninput="rkLokCari()" onfocus="rkLokCari()" onblur="setTimeout(rkLokTutupDd,150)" onkeydown="rkLokKey(event)"></div>' +
    '<div class="lok-dd" id="rkLokDd" role="listbox" hidden></div></div>' +
    '<div class="m">' + (staff ? 'Lokasi baru langsung masuk daftar lokasi tim Anda.' : 'Lokasi baru menunggu persetujuan Staff pengampu. Sampai disetujui, lokasi itu belum ikut tersalin pada teks RKH.') + '</div>';
}
function rkSekSubmit(d) {   // di bawah kartu hanya keterangan bila Submit belum dapat dilakukan
  if (!rkSubmitTampil(d)) { return ''; }
  var alasan = rkSubmitAlasan(d);
  return alasan ? '<div class="rk-sek rk-sub"><span class="m" id="rkSubmitKet">' + esc(alasan) + '</span></div>' : '';
}
function rkKartuSek(h) {   // Index 584: tiap bagian rincian RKH menjadi kartu kaca sendiri (judul lengket lk1 seperti Submission)
  h = String(h || ''); if (!h) { return ''; }
  var m = h.match(/^<div class="rk-sek([^"]*)"><h4([^>]*)>([\s\S]*?)<\/h4>/);
  if (m) { return '<div class="kartu rk-sk' + m[1] + '"><h3 class="sm-h lk1"' + m[2] + '>' + m[3] + '</h3>' + h.slice(m[0].length); }
  return h.replace(/^<div class="rk-sek/, '<div class="kartu rk-sk');
}
function rkRincianRangka() {   // kerangka rincian: kartu atas + dua kolom, seukuran tampilan asli
  return '<div class="rk-w sk" aria-hidden="true"><div class="kartu rk-k1 rk-top">' + rkHeader(false) + '</div><div class="kartu sm-rg rk-rg">' + skB('30%', 12) + skB('100%', 54, ';margin-top:8px') + '</div><div class="rk-gr"><div class="kartu rk-sk">' + skB('42%', 18) + skSek(3) + '</div><div class="rk-kn sm-kanan"><div class="kartu rk-sk">' + skB('36%', 18) + skSek(2) + '</div></div></div></div>';
}
/* ===== CH-149 (Index 612): kartu "Riwayat RKH" per tanggal (garis waktu seperti Riwayat Task/Project). Data aksi rkh_riwayat: dari cache seketika, disegarkan senyap di latar; kerangka hanya bila belum ada cache. ===== */
var RK_RW = {};
Object.assign(KAMUS, {"Kirim RKH": "Send RKH", "Kirim": "Send", "Pratinjau pesan. Pilih grup WhatsApp tujuan pada langkah berikutnya.": "Message preview. Pick the WhatsApp group in the next step.", "Bagikan ke grup": "Share to group", "Salin teks": "Copy text", "Tersalin": "Copied", "Peramban menahan jendela baru. Izinkan pop-up, atau pakai tombol Salin teks.": "The browser blocked the new window. Allow pop-ups, or use Copy text.", "Salin RKH": "Copy RKH", "Riwayat RKH": "RKH History", "Rencana ditambahkan": "Plan added", "Rencana diubah": "Plan edited", "Rencana dihapus": "Plan deleted", "Rencana dipindah ke tanggal lain": "Plan moved to another date", "Rencana dipindah dari tanggal lain": "Plan moved from another date", "RKH disubmit": "RKH submitted", "RKH final (Cutoff)": "RKH finalized (Cutoff)", "Pemegang RKH beralih": "RKH holder changed", "oleh Staff": "by Staff", "Submit gugur": "Submit cancelled", "Waktu kirim": "Submitted at", "Sistem": "System", "Tampilkan semua": "Show all", "Sembunyikan": "Hide"});
var RW_JUDUL = {RENCANA_BUAT: 'Rencana ditambahkan', RENCANA_UBAH: 'Rencana diubah', RENCANA_HAPUS: 'Rencana dihapus', RENCANA_PINDAH_KELUAR: 'Rencana dipindah ke tanggal lain', RENCANA_PINDAH_MASUK: 'Rencana dipindah dari tanggal lain', SUBMIT: 'RKH disubmit', FINAL: 'RKH final (Cutoff)', PEMEGANG_BERALIH: 'Pemegang RKH beralih', AJAKAN_SETUJU: 'Ajakan Staff pendamping disetujui', AJAKAN_POTONG: 'Jam Student dipotong karena ajakan', AJAKAN_PLOT: 'Jam ajakan yang batal diplot'};
function rkRwEvent(riw) {
  return (riw || []).map(function (e) {
    var j = String(e.jenis || ''), staff = /_STAFF$/.test(j), dasar = j.replace(/_STAFF$/, ''), w = String(e.waktu || ''), lama = String(e.lama || ''), baru = String(e.baru || ''), isi = '';
    if (dasar === 'RENCANA_BUAT') { isi = baru; }
    else if (dasar === 'RENCANA_UBAH') { isi = (lama ? lama + ' → ' : '') + baru; }
    else if (dasar === 'AJAKAN_POTONG') { isi = lama + ' → ' + baru; }
    else if (dasar === 'RENCANA_HAPUS') { isi = lama; }
    else if (dasar === 'RENCANA_PINDAH_KELUAR') { isi = lama + (baru ? ' (' + baru + ')' : ''); }
    else if (dasar === 'RENCANA_PINDAH_MASUK') { isi = baru + (lama ? ' (' + lama + ')' : ''); }
    else if (dasar === 'SUBMIT') { isi = tt('Waktu kirim') + ' ' + smWkt(baru); }   // Index 620: format 25/11 | 17:38
    else if (dasar === 'FINAL') { isi = baru === 'lengkap' ? tt('Lengkap') : baru; }
    else if (dasar === 'PEMEGANG_BERALIH') { isi = lama + ' → ' + baru; }
    else { isi = baru || lama; }
    isi = isi.replace(/\b\d{4}-(\d{2})-(\d{2})(?:T(\d{2}:\d{2})(?::\d{2})?)?/g, function (m, bl, tg, jm) { return tg + '/' + bl + (jm ? ' | ' + jm : ''); });   // Index 623: tanggal mentah di teks riwayat lama ditampilkan dd/mm (| jam)
    var judul = tt(RW_JUDUL[dasar] || dasar) + (staff ? ' · ' + tt('oleh Staff') : '') + (e.gugur ? ' · ' + tt('Submit gugur') : '');
    var nm = e.pelaku && e.pelaku.nama ? e.pelaku.nama : tt('Sistem');
    return {t: w.slice(0, 10), w: w, k: (dasar === 'SUBMIT' || dasar === 'FINAL') ? 'lap' : 'lamp', judul: judul, isi: isi, oleh: nm + (w.length >= 16 ? ' · ' + w.slice(11, 16) : '')};
  });
}
function rkRwKartu(d) {
  if (!d || !d.hari_kerja) { return ''; }
  var e = CA[caKunci('rkh_riwayat', rkData({tanggal: d.tanggal}))], ok = !!(e && e.r && e.r.kode_hasil === 'OK' && e.r.data), judul = '<h3 class="sm-h lk1">' + esc(tt('Riwayat RKH')) + '</h3>';
  if (!ok) { return ((d.rencana && d.rencana.length) || d.submit) ? '<div class="kartu rk-sk" id="rkRwK">' + judul + '<div class="sk-g">' + skB('46%', 16) + skB('86%', 12) + skB('30%', 12) + skB('52%', 16, ';margin-top:12px') + skB('78%', 12) + skB('30%', 12) + skB('40%', 16, ';margin-top:12px') + skB('70%', 12) + '</div></div>' : ''; }
  var ev = rkRwEvent(e.r.data.riwayat); if (!ev.length) { return ''; }
  var n = ev.length, tampil = (RK.rwSemua || n <= 8) ? ev : ev.slice().sort(function (a, b) { return b.w.localeCompare(a.w); }).slice(0, 8);
  return '<div class="kartu rk-sk" id="rkRwK">' + judul + pjRiwayatHtml(tampil) + (n > 8 ? '<button type="button" class="s pj-rws" onclick="rkRwSemua()">' + esc(RK.rwSemua ? tt('Sembunyikan') : tt('Tampilkan semua') + ' (' + n + ')') + '</button>' : '') + '</div>';
}
function rkRwGambar() { var k = el('rkRwK'); if (!k || !RK.d) { return; } var h = rkRwKartu(RK.d); if (h) { k.outerHTML = h; } else { k.remove(); } }
function rkRwSemua() { RK.rwSemua = !RK.rwSemua; rkRwGambar(); }
function rkRwSegar() {   // cache dipakai seketika; baca ke server hanya bila belum ada, ditandai basi setelah penulisan, atau lebih tua dari 30 dtk; gambar ulang hanya bila datanya berbeda
  var d = RK.d; if (!d || !d.hari_kerja || RK.mode !== 'rincian') { return; }
  var dm = rkData({tanggal: d.tanggal}), k = caKunci('rkh_riwayat', dm), e = CA[k], ada = !!(e && e.r && e.r.kode_hasil === 'OK');
  if (ada && !e.wajib && Date.now() - e.t < 30000) { return; }
  if (RK_RW[k]) { return; } RK_RW[k] = 1;
  var tua = ada ? JSON.stringify(e.r.data) : '', tgl = d.tanggal;
  ambil('rkh_riwayat', dm, {senyap: true, langsung: true}).then(function (r) {
    delete RK_RW[k];
    if (!r || r.kode_hasil !== 'OK' || !r.data || JSON.stringify(r.data) === tua) { return; }
    if (RK.d && RK.d.tanggal === tgl && el('rkWadah')) { if (el('rkRwK')) { rkRwGambar(); } else { rkGambar(); } }
  }, function () { delete RK_RW[k]; });
}
function rkGambar() {
  if (RK.mode !== 'rincian') { rkDaftarGambar(); return; }
  var d = RK.d, w = el('rkWadah'); if (!w || !d) { return; }
  w.className = '';
  var dariSk = !!w.querySelector('.rk-w.sk');   // WEB 1152: rincian masuk beranimasi (dari daftar, atau dari kerangka)
  if (!d.hari_kerja) { w.innerHTML = '<div class="rk-w"><div class="kartu rk-k1 rk-top">' + rkHeader(rkBisaTambah()) + '</div><div class="kartu rk-sk"><p class="m" style="margin:0">' + esc(khTgl(d.tanggal)) + ' hari libur, jadi RKH tidak dibuat.</p></div></div>'; rkMasuk(dariSk); rkRiwayatGambar(); return; }
  var pt = (d.submit_gugur && !d.final ? '<div class="pita">Submit sebelumnya gugur karena ada perubahan. Pemegang RKH perlu Submit ulang setelah RKH lengkap; waktu kirim menjadi waktu Submit ulang dan memengaruhi nilai Submission.</div>' : '') + rkSekDeadline(d);
  var h = '<div class="rk-w"><div class="kartu rk-k1 rk-top">' + rkHeader(rkBisaTambah()) + '</div>' + ajkKartuHtml(d) + rkInfoKartu(d) +
    (pt ? '<div class="sm-ph rk-ph">' + pt + '</div>' : '') + rkKartuSek(rkSekSubmit(d)) +
    '<div class="rk-gr">' + rkKartuSek(rkSekAktivitas(Object.assign({}, d, {rb_aksi: true}))) + '<div class="rk-kn sm-kanan">' + rkKartuSek(rkSekBelumTerplot(d)) + rkKartuSek(rkSekTidakHadir(d)) + '</div></div>' + rkRwKartu(d) + '</div>';
  w.innerHTML = h; rkMasuk(dariSk); rkRiwayatGambar(); rkDlMulai(); fotoMuat(); rkTandai(); rkRwSegar();
}
/* CH-119: kartu RKH bertanda 'perlu tindakan' (bingkai merah) bila tanggal yang dilihat adalah RKH besok yang harus saya (Danton) submit dan belum disubmit; sumber sama dengan badge menu RKH */
function rkTandai() {
  var c = document.querySelector('#rkWadah .kartu.rk-k1'); if (!c) { return; }
  c.classList.toggle('perlu', !!(TND_X && TND_X.rkh_tgl && RK.d && RK.d.tanggal === TND_X.rkh_tgl && !RK.d.submit && (TND.rkh || 0) > 0));
}
async function rkKatalogSiap() {
  if (KAT.d && KAT.d.sub) { return true; }
  var r = await ambil('ta_katalog', {});
  if (r.kode_hasil === 'OK') { KAT.d = r.data; return true; }
  return false;
}
function rkMenit(t) { var p = String(t || '').split(':'); return p.length === 2 ? +p[0] * 60 + +p[1] : NaN; }
function rkJamTeks(m) { return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + (m % 60)).slice(-2); }

/* ===== CH-275 tahap 2 (Web 1297): ajakan Student dampingan oleh Staff pendamping ===== */
(function (k) { Object.keys(k).forEach(function (x) { if (!KAMUS.hasOwnProperty(x)) { KAMUS[x] = k[x]; } }); })({"Catatan": "Note", "Rencana tersimpan. Status ajakan terlihat di rincian RKH.": "Plan saved. The invitation status is shown in the RKH details.", "Ajakan Staff pendamping": "Mentor invitations", "Setuju": "Approve", "Tolak": "Decline", "Cabut persetujuan": "Withdraw approval", "Jawab sebelum": "Answer before", "Menunggu persetujuan": "Awaiting approval", "Disetujui": "Approved", "Ditolak": "Declined", "Tidak dijawab": "Not answered", "Dicabut": "Withdrawn", "Dibatalkan": "Cancelled", "Mengajak": "Invited", "Student dampingan (opsional)": "Mentored Students (optional)", "Jam kosong karena ajakan batal": "Empty hours from a cancelled invitation", "Plot": "Assign", "Setujui ajakan?": "Approve invitation?", "Tolak ajakan?": "Decline invitation?", "Cabut persetujuan?": "Withdraw approval?", "Pilih PIC pengganti": "Choose a new PIC", "Pilih kegiatan": "Choose an activity", "Tersimpan.": "Saved."});
var AJK = {};   // ajakan yang sedang tampil: id -> {o, tanggal}
function ajkJam(sesi, d) { return rkSesiTeks({sesi: sesi}, d); }
function ajkTerplot(a) { return (a.terplot || []).filter(function (x) { return String(x.rencana_id).indexOf('AJK:') === 0; }); }
function ajkJamH(sesi, d) { return ajkJam(sesi, d).replace(/(\d{2})\.(\d{2})/g, '$1:$2'); }   // di halaman memakai titik dua; teks dan gambar memakai titik
function ajkCatatanTeks(l, d, hal) { return (l || []).map(function (x) { return x.nama + ' – ' + x.kegiatan + ' (' + (hal ? ajkJamH : ajkJam)(x.sesi, d) + ')'; }); }
function ajkRencanaKirim(d) {   // untuk teks dan gambar: Student yang ajakannya sudah disetujui tampil sebagai anggota kegiatan pendamping
  return rkSemuaRencana(d).map(function (r) {
    var t = (r.tamu || []).filter(function (x) { return x.status === 'SETUJU'; }); if (!t.length) { return r; }
    return Object.assign({}, r, {anggota: (r.anggota || []).concat(t.map(function (x) { return {id: x.wm_id, nama: x.wm_nama, rentang: x.sesi}; }))});
  });
}
function ajkPil(s) {
  var m = {MENUNGGU: ['p-wait', 'Menunggu persetujuan'], SETUJU: ['p-ok', 'Disetujui'], DITOLAK: ['p-off', 'Ditolak'], KEDALUWARSA: ['p-off', 'Tidak dijawab'], DICABUT: ['p-off', 'Dicabut']}[s] || ['p-off', 'Dibatalkan'];
  return '<span class="pill ' + m[0] + '" style="position:static">' + esc(tt(m[1])) + '</span>';
}
function ajkBarisHtml(d, r) {   // baris pada satu kegiatan: Student yang diajak (sisi pendamping) dan catatan (sisi tim penanggung jawab)
  var h = (r.tamu || []).length ? '<div class="m" style="display:flex;gap:4px 8px;flex-wrap:wrap;align-items:center;margin-top:4px">' + esc(tt('Mengajak')) + ': ' + r.tamu.map(function (x) {
    return '<span style="display:inline-flex;gap:6px;align-items:center;flex-wrap:wrap"><b>' + esc(x.wm_nama) + '</b>' + ajkPil(x.status) + (x.status === 'MENUNGGU' ? '<span>' + esc(x.pj_sebut) + '</span>' : '') + ((x.status === 'DICABUT' || x.status === 'DITOLAK' || x.status === 'DIBATALKAN') && x.alasan ? '<span>' + esc(x.alasan) + '</span>' : '') + '</span>'; }).join('') + '</div>' : '';
  return h + ajkCatatanTeks(r.catatan, d, true).map(function (t) { return '<div class="m">' + esc(tt('Catatan')) + ': ' + esc(t) + '</div>'; }).join('');
}
function ajkLepasHtml(d) { var l = ajkCatatanTeks(d.catatan_lepas, d, true); return l.length ? '<div class="ak-g">' + l.map(function (t) { return '<div class="m">' + esc(tt('Catatan')) + ': ' + esc(t) + '</div>'; }).join('') + '</div>' : ''; }
function ajkKartuHtml(d) {   // di atas daftar kegiatan (RKH dan Beranda Staff): ajakan untuk dijawab, jam kosong karena batal
  var masuk = d.ajakan_masuk || [], batal = d.jam_batal || [], h = '';
  if (!masuk.length && !batal.length) { return ''; }
  var tb = function (l, f, s) { return '<button type="button"' + (s ? ' class="s"' : '') + ' style="margin:0;padding:6px 14px;font-size:14px" onclick="' + f + '">' + esc(tt(l)) + '</button>'; };
  masuk.concat(batal).forEach(function (o) { AJK[o.id] = {o: o, d: d}; });
  masuk.forEach(function (o) {
    if (!o.bisa_putus && !o.bisa_cabut && o.status === 'SETUJU') { return; }   // sudah tampil sebagai catatan kegiatan
    var id = "'" + esc(o.id) + "'";
    h += '<div class="pita" style="display:flex;gap:8px 12px;flex-wrap:wrap;align-items:center"><div class="grow" style="flex:1 1 220px"><b>' + esc(o.staff_sebut) + '</b> ' + esc(BAHASA === 'en' ? 'invites' : 'mengajak') + ' <b>' + esc(o.wm_nama) + '</b>: ' + esc(o.kegiatan.replace(/^Support .*? : /, '')) + ' (' + esc(ajkJamH(o.sesi, d)) + ')' +
      '<div class="m">' + (o.status === 'SETUJU' ? ajkPil('SETUJU') : (o.bisa_putus ? esc(tt('Jawab sebelum')) + ' <b>' + esc(khTgl(d.tanggal)) + ', ' + esc(o.batas) + ' WIB</b>' : ajkPil('MENUNGGU'))) + '</div></div>' +
      (o.bisa_putus ? '<div style="display:flex;gap:6px">' + tb('Setuju', 'ajkSetuju(' + id + ')') + tb('Tolak', 'ajkTolak(' + id + ')', true) + '</div>' : (o.bisa_cabut ? tb('Cabut persetujuan', 'ajkCabut(' + id + ')', true) : '')) + '</div>';
  });
  batal.forEach(function (o) {
    h += '<div class="pita" style="display:flex;gap:8px 12px;flex-wrap:wrap;align-items:center"><div class="grow" style="flex:1 1 220px"><b>' + esc(o.wm_nama) + '</b> · ' + esc(ajkJamH(o.sesi, d)) + '<div class="m">' + esc(tt('Jam kosong karena ajakan batal')) + ' (' + esc(o.staff_sebut) + '). ' +
      esc(d.submit ? (BAHASA === 'en' ? 'Assigning it does not void the Submit.' : 'Memplotnya tidak membatalkan Submit.') : '') + '</div></div>' + (o.bisa_plot ? tb('Plot', "ajkPlotDlg('" + esc(o.id) + "')") : '') + '</div>';
  });
  return h ? '<div class="sm-ph" style="margin-bottom:10px">' + h + '</div>' : '';
}
function ajkTombol(l, f) { return '<div class="galat" id="ajkGalat" role="alert"></div><button id="ajkKirim" onclick="' + f + '">' + esc(tt(l)) + '</button> <button class="s" onclick="tutupDlg()">' + esc(tt('Kembali')) + '</button>'; }
function ajkJudul(x) { return '<p class="m">' + esc(x.o.staff_sebut) + ' ' + esc(BAHASA === 'en' ? 'invites' : 'mengajak') + ' <b>' + esc(x.o.wm_nama) + '</b>: ' + esc(x.o.kegiatan) + ' (' + esc(ajkJamH(x.o.sesi, x.d)) + ')</p>'; }
function ajkSetuju(id) {
  var x = AJK[id]; if (!x) { return; }
  var o = x.o, nm = o.wm_nama, pic = o.dampak.some(function (q) { return q.pic; }), en = BAHASA === 'en';
  var h = '<h3>' + esc(tt('Setujui ajakan?')) + '</h3>' + ajkJudul(x);
  if (pic) { h += '<div class="pita pita-tk" role="alert">' + esc(en ? nm + ' is the PIC in your team plan. Check the impact below.' : nm + ' adalah PIC di rencana tim Anda. Periksa dampaknya di bawah.') + '</div>'; }
  o.dampak.forEach(function (q, i) {
    var sisa = q.sisa.length ? ajkJamH(q.sisa, x.d) : '', t;
    if (q.sendirian) { t = sisa ? (en ? 'activity time becomes ' : 'jam kegiatan menjadi ') + sisa : (en ? 'the activity is removed' : 'kegiatan dihapus, karena tidak ada anggota lain'); }
    else { t = sisa ? nm + (en ? ' stays as a member for ' : (q.pic ? ' menjadi anggota pada ' : ' tetap ikut pada ')) + sisa : nm + (en ? ' leaves this activity' : ' keluar dari kegiatan ini'); }
    h += '<div style="margin:10px 0"><b>' + esc(q.sub) + '</b><div class="m">' + esc(t) + '</div>' +
      (q.pic && !q.sendirian ? (q.calon.length ? rkCb('ajkPic' + i, tt('Pilih PIC pengganti'), q.calon.map(function (c) { return [c.id, c.nama]; }), q.calon.length === 1 ? q.calon[0].id : '', '', false) : '<div class="rf-bad">' + esc(en ? 'No member is free for the whole activity to become PIC. Change the plan first.' : 'Tidak ada anggota yang bebas sepanjang kegiatan untuk menjadi PIC. Ubah dulu rencananya.') + '</div>') : '') + '</div>';
  });
  h += '<p class="m">' + esc(x.d.submit ? (en ? 'Submit and its time stay the same.' : 'Submit dan waktu Submit tidak berubah.') + (o.dampak.length ? ' ' + (en ? 'The Danton is notified to resend the plan to the group.' : 'Danton diberi tahu untuk mengirim ulang RKH ke grup.') : '') : '') + '</p>';
  dlg(h + ajkTombol('Setuju', "ajkSetujuKirim('" + esc(id) + "')"));
}
function ajkSetujuKirim(id) {
  var x = AJK[id], g = {}, kurang = false; if (!x) { return; }
  x.o.dampak.forEach(function (q, i) { if (q.pic && !q.sendirian) { var v = elAtas('ajkPic' + i) ? elAtas('ajkPic' + i).value : ''; if (!v) { kurang = true; } g[q.id] = v; } });
  if (kurang) { khPesan('ajkGalat', tt('Pilih PIC pengganti')); return; }
  ajkKirim('rkh_ajakan_putus', x, {id: id, keputusan: 'SETUJU', konfirmasi: true, pic_ganti: g});
}
function ajkTolak(id) { var x = AJK[id]; if (x) { dlg('<h3>' + esc(tt('Tolak ajakan?')) + '</h3>' + ajkJudul(x) + '<label for="ajkAlasan">' + esc(tt('Alasan (opsional)')) + '</label><input id="ajkAlasan" maxlength="300">' + ajkTombol('Tolak', "ajkAlasanKirim('" + esc(id) + "',false)")); } }
function ajkCabut(id) { var x = AJK[id]; if (x) { dlg('<h3>' + esc(tt('Cabut persetujuan?')) + '</h3>' + ajkJudul(x) + '<p class="m">' + esc(BAHASA === 'en' ? 'Those hours become empty and must be assigned again; they are not restored automatically.' : 'Jam itu menjadi kosong dan perlu diplot ulang; tidak dikembalikan otomatis.') + '</p><label for="ajkAlasan">' + esc(tt('Alasan')) + ' *</label><input id="ajkAlasan" maxlength="300">' + ajkTombol('Cabut persetujuan', "ajkAlasanKirim('" + esc(id) + "',true)")); } }
function ajkAlasanKirim(id, cabut) {
  var x = AJK[id], a = elAtas('ajkAlasan') ? elAtas('ajkAlasan').value.trim() : ''; if (!x) { return; }
  if (cabut && !a) { khPesan('ajkGalat', tt('Alasan wajib diisi')); return; }
  ajkKirim(cabut ? 'rkh_ajakan_cabut' : 'rkh_ajakan_putus', x, cabut ? {id: id, alasan: a} : {id: id, keputusan: 'TOLAK', alasan: a});
}
async function ajkPlotDlg(id) {
  var x = AJK[id]; if (!x) { return; }
  await rkKatalogSiap(); var sub = ((KAT.d && KAT.d.sub) || []).filter(function (s) { return s.status === undefined || s.status === 'ACTIVE'; }), en = BAHASA === 'en';
  var ops = (x.o.pilihan || []).map(function (q) { return ['A:' + q.id, (en ? 'Join: ' : 'Gabung: ') + q.sub + ' (' + ajkJamH(q.sesi, x.d) + ')']; }).concat(sub.map(function (s) { return ['S:' + s.id, (en ? 'New: ' : 'Kegiatan baru: ') + s.nama]; }));
  dlg('<h3>Plot ' + esc(x.o.wm_nama) + '</h3><p class="m">' + esc(ajkJamH(x.o.sesi, x.d)) + '. ' + esc(en ? 'For a new activity, the Student becomes the PIC.' : 'Pada kegiatan baru, Student ini menjadi PIC.') + '</p>' + rkCb('ajkKeg', tt('Pilih kegiatan'), ops, '', '', false) + ajkTombol('Simpan', "ajkPlotKirim('" + esc(id) + "')"));
}
function ajkPlotKirim(id) {
  var x = AJK[id], v = elAtas('ajkKeg') ? elAtas('ajkKeg').value : ''; if (!x) { return; } if (!v) { khPesan('ajkGalat', tt('Pilih kegiatan')); return; }
  ajkKirim('rkh_ajakan_plot', x, v.charAt(0) === 'A' ? {id: id, activity_id: v.slice(2)} : {id: id, sub_id: v.slice(2)});
}
async function ajkKirim(aksi, x, p) {
  var b = elAtas('ajkKirim'); if (b) { b.disabled = true; }
  var d = x.d, r = await tulisAman(aksi, Object.assign({tanggal: d.tanggal}, d.tim ? {tim_id: d.tim.id} : {}, p)), lh = r.data && r.data.lihat;
  if (lh) { rkTerapkan(lh); if (el('rbIsi') && RB.lihat) { Object.keys(RB.lihat).forEach(function (k) { if (RB.lihat[k] && RB.lihat[k].tanggal === lh.tanggal && RB.lihat[k].tim && lh.tim && RB.lihat[k].tim.id === lh.tim.id) { RB.lihat[k] = lh; } }); rbGambar(); } }
  if (r.kode_hasil === 'OK' || r.kode_hasil === 'SUDAH_TERCATAT') { tutupDlg(); toastKh(tt('Tersimpan.')); return; }
  khPesan('ajkGalat', pesanHasil(r).teks); if (b) { b.disabled = false; }
}
/* ---- bagian "Student dampingan" pada form ---- */
function ajkTamuAwal(d, lama, snap) {
  var o = {}, ids = snap ? (snap.tamu || []) : ((lama && lama.tamu) || []).filter(function (x) { return x.status === 'MENUNGGU' || x.status === 'SETUJU'; }).map(function (x) { return x.wm_id; });
  ids.forEach(function (id) { if ((d.dampingan || []).some(function (a) { return a.id === id; })) { o[id] = true; } });
  return o;
}
function ajkTamuKeadaan(a) {   // {k: 'off'|'kosong'|'terisi', t: keterangan}
  var f = RK.form, d = RK.d, sl = rkSesi(), iris = function (l) { return l.filter(function (x) { return sl.some(function (z) { return z[0] < x.s && x.m < z[1]; }); }); };
  if (a.tidak_tersedia) { return {k: 'off', t: BAHASA === 'en' ? 'Not available on this date (leave or sick).' : 'Tidak tersedia pada tanggal ini (izin, sakit, atau cuti).'}; }
  if (!sl.length) { return {k: 'tunggu', t: BAHASA === 'en' ? 'Choose the activity time first.' : 'Pilih waktu kegiatan dulu.'}; }
  var lain = []; (a.ajakan || []).forEach(function (q) { if (q.sumber_id !== f.id) { q.sesi.forEach(function (z) { lain.push({m: rkMenit(z[0]), s: rkMenit(z[1]), nama: q.kegiatan}); }); } });
  var bl = iris(lain); if (bl.length) { return {k: 'off', t: (BAHASA === 'en' ? 'Already invited: ' : 'Sudah diajak: ') + bl[0].nama + ' (' + rkJamTeks(bl[0].m) + '–' + rkJamTeks(bl[0].s) + ').'}; }
  var isi = iris((a.terplot || []).map(function (x) { return {m: rkMenit(x.mulai), s: rkMenit(x.selesai), nama: x.sub}; }));
  if (isi.length && !a.submit) { return {k: 'off', t: BAHASA === 'en' ? a.nama + ' is already in the team plan at the chosen time. Ask ' + a.pj_sebut + ' to agree and free that time first.' : 'Pada jam yang dipilih, ' + a.nama + ' sudah ada di rencana tim. Konfirmasikan ke ' + a.pj_sebut + ' untuk mengajak timnya dan mengosongkannya dulu.'}; }
  if (isi.length) { var nm = isi.map(function (x) { return x.nama; }).filter(function (x, i, l) { return l.indexOf(x) === i; }).join(', '); return {k: 'terisi', t: BAHASA === 'en' ? 'Currently in ' + nm + ' (team of ' + a.pj_sebut + '). Sent as an invitation awaiting approval.' : 'Sedang di ' + nm + ' (tim ' + a.pj_sebut + '). Dikirim sebagai ajakan, menunggu persetujuan.'}; }
  return {k: 'kosong', t: BAHASA === 'en' ? 'Free. Sent as an invitation awaiting approval from ' + a.pj_sebut + '.' : 'Kosong. Dikirim sebagai ajakan, menunggu persetujuan ' + a.pj_sebut + '.'};
}
function ajkTamuStatus(id) { var f = RK.form, r = f && f.id ? rkSemuaRencana(RK.d).filter(function (x) { return x.id === f.id; })[0] : null; return r ? ((r.tamu || []).filter(function (x) { return x.wm_id === id; })[0] || {}).status || '' : ''; }
function ajkTamuGambar() {
  var w = el('rkTamuW'), d = RK.d, f = RK.form; if (!w || !d || !f) { return; }
  var l = RK.banyak ? [] : (d.dampingan || []); if (!l.length) { w.innerHTML = ''; return; }
  var sl = rkSesi(), tutup = !d.hak.ajak, mx = 0; l.forEach(function (a) { mx = Math.max(mx, a.nama.length); });
  w.innerHTML = '<label>' + esc(tt('Student dampingan (opsional)')) + '</label><p class="m" style="margin:0 0 6px">' + esc(tutup ? (BAHASA === 'en' ? 'Invitations for this date closed at ' + (d.ajak_batas || '06:00') + ' WIB.' : 'Ajakan untuk tanggal ini sudah ditutup pukul ' + (d.ajak_batas || '06:00') + ' WIB.') : (BAHASA === 'en' ? 'They join for the whole activity time, after their supervising Staff approves (by 06:30 WIB that day).' : 'Ikut sepanjang waktu kegiatan, setelah disetujui Staff penanggung jawabnya (paling lambat 06:30 WIB hari itu).')) + '</p>' +
    '<div class="rf-box bt-box" role="group" aria-label="' + esc(tt('Student dampingan (opsional)')) + '" style="--nmw:min(46%,' + Math.max(96, Math.round(mx * 8.6 + 62)) + 'px);--nmm:min(42%,' + Math.max(92, Math.round(mx * 7.2 + 28)) + 'px)">' + rkAksiGantt(true) + l.map(function (a) {
    var cek = !!f.tamu[a.id], q = ajkTamuKeadaan(a), st = cek ? ajkTamuStatus(a.id) : '', mati = !cek && (tutup || q.k === 'off' || q.k === 'tunggu'), ax = Object.assign({}, a, {terplot: (a.terplot || []).concat.apply(a.terplot || [], (a.ajakan || []).filter(function (z) { return z.sumber_id !== f.id; }).map(function (z) { return z.sesi.map(function (y) { return {rencana_id: 'L', sub: z.kegiatan, mulai: y[0], selesai: y[1]}; }); }))});
    var ket = cek && q.k !== 'off' && st === 'SETUJU' ? ajkPil('SETUJU') : (cek && q.k === 'off' ? '<div class="rf-bad">' + esc(q.t) + '</div>' : esc(q.t));
    return '<div class="rf-o2' + (mati ? ' off' : '') + '"><div class="rf-n"><label class="rf-cb" for="rkT' + esc(a.id) + '"><input type="checkbox" id="rkT' + esc(a.id) + '" style="width:auto"' + (cek ? ' checked' : '') + (mati ? ' disabled' : '') + ' onchange="ajkTamuPilih(\'' + esc(a.id) + '\',this.checked)"><span class="nm nm-s">' + esc(a.nama) + '</span></label></div><div class="rf-g">' + rkGantt(ax, cek ? sl : [], '') + '</div><div class="rf-k m">' + ket + '</div></div>';
  }).join('') + '</div>';
}
function ajkTamuPilih(id, on) { var f = RK.form; if (!f) { return; } if (on) { f.tamu[id] = true; } else { delete f.tamu[id]; } ajkTamuGambar(); rkTombolSimpan(); }
function ajkTamuBentrok() {
  var f = RK.form, d = RK.d, out = []; if (!f || !f.tamu || RK.banyak || !d) { return out; }
  (d.dampingan || []).forEach(function (a) { if (f.tamu[a.id]) { var q = ajkTamuKeadaan(a); if (q.k === 'off') { out.push(a.nama + ': ' + q.t.replace(/\.$/, '')); } } });
  return out;
}
