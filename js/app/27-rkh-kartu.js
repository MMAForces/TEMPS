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
function rkAktivitasHtml(d, judul, picAtas) {   // daftar Activity direncanakan per kategori (dipakai menu RKH dan Beranda WM)
  var h = '<div class="rk-sek"><h4' + (d.rb_kanan ? ' style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"' : '') + '>' + (d.rb_penuh ? esc(d.rb_penuh) : esc(judul) + ' (' + d.rencana.length + ')' + (d.rb_suf ? esc(d.rb_suf) : '')) + (d.rb_kanan ? '<span style="margin-left:auto;font-weight:500">' + d.rb_kanan + '</span>' : '') + '</h4>';
  if (!d.rencana.length) { return h + '<p class="m">Belum ada rencana untuk tanggal ini.</p></div>'; }
  var grup = [], peta = {}, pm = rkPetaOrang(d);
  var nU = function (v) { return v === undefined || v === null ? 9999 : v; };   // CH-104: urutan Main/Sub mengikuti urutan katalog Staff
  d.rencana.slice().sort(function (a, b) { return nU(a.um) - nU(b.um) || (a.jam_mulai < b.jam_mulai ? -1 : (a.jam_mulai > b.jam_mulai ? 1 : 0)); })
    .forEach(function (r) { var k = r.main || ''; if (!peta[k]) { peta[k] = {nama: k, l: []}; grup.push(peta[k]); } peta[k].l.push(r); });
  grup.forEach(function (g) { g.l.sort(function (a, b) { return nU(a.us) - nU(b.us) || (a.jam_mulai < b.jam_mulai ? -1 : (a.jam_mulai > b.jam_mulai ? 1 : 0)); }); });
  grup.forEach(function (g, gi) {
    h += '<div class="ak-g">' + (g.nama ? '<div class="ak-gh"><span class="ak-gn">' + (gi + 1) + '.</span>' + esc(g.nama) + '<span class="ak-gc" title="' + esc(tt('Jumlah aktivitas')) + '">' + g.l.length + '</span></div>' : '');
    g.l.forEach(function (r, i) {
      var kp = rkKeping(r, d), tg = rkSesiGabung(r, d), sm = kp.length > 0 && kp.every(function (x) { return x.nama.join('|') === kp[0].nama.join('|'); }) && rkSamaRg(kp.map(function (x) { return [x.m, x.s]; }), tg);   // sm: semua anggota ikut seluruh jam kegiatan, jadi jam tidak diulang di tiap kotak
      if (sm) { kp = [kp[0]]; }
      var picH = '<div class="ak-pic dk-tip" data-tip="' + esc((r.pic.nama || '—') + ' · PIC') + '">' + rkAv(pm, r.pic.id, r.pic.nama, 'k') + '<b>' + esc(r.pic.nama || '—') + '</b><span class="m">PIC</span></div>';
      h += '<div class="ak-b"><div class="ak-h"><div class="grow"><b>' + (i + 1) + '. ' + esc(r.sub) + '</b> <span class="m">(' + esc(rkTeksJamR(r, d).replace(/–/g, ' - ')) + ')</span>' +

        '<div class="m">' + esc(r.category || r.main) + ' · dibuat oleh ' + esc(r.pembuat.nama || '—') + '</div>' +
        (r.lokasi && r.lokasi.length ? '<div class="m ak-lk">Lokasi: ' + esc(r.lokasi.map(function (x) { return x.nama + (x.status === 'PENDING' ? ' (menunggu persetujuan Staff)' : ''); }).join(', ')) + '</div>' : '') +
        (r.usulan_pending ? '<div class="m"><span class="pill p-wait" style="position:static">' + (d.final ? 'Usulan belum direview saat Final' : 'Usulan menunggu review Staff') + '</span></div>' : '') + (picAtas ? picH : '') + '</div>' +
        (d.rb_st && d.rb_st[r.id] ? '<span class="pill ' + (d.rb_st[r.id] === 'NOT_RUN' ? 'p-wait' : 'p-ok') + '" style="position:static;flex:none;align-self:flex-start">' + tt(d.rb_st[r.id] === 'NOT_RUN' ? 'Tidak terlaksana' : 'Terlaksana') + '</span>' : '') + '' + '</div>' +
        (picAtas ? '' : picH);
      if (kp.length) {
        h += '<div class="ak-c">' + kp.map(function (x) {
          return '<div class="ak-s' + (sm ? ' ak-s1' : '') + '">' + (sm ? '' : '<div class="ak-sj">' + rkIkJam() + '<b>' + esc(rkJamTeks(x.m) + ' - ' + rkJamTeks(x.s) + ' WIB') + '</b></div>') + '<div class="ak-sn dk-tip" data-tip="' + esc(tt('Anggota') + ': ' + rkDan(x.nama)) + '">' + rkAvTumpuk(pm, x.ids || [], null, 3) + '<span>' + esc(x.nama.length > 3 ? x.nama.length + ' ' + tt('anggota') : rkDan(x.nama)) + '</span></div></div>';
        }).join('') + '</div>';
      } else { h += '<div class="m ak-0">Tanpa anggota; PIC mengerjakan sendiri.</div>'; }
      h += '</div>';
    });
    h += '</div>';
  });
  return h + '</div>';
}
function rkSekAktivitas(d) { return rkAktivitasHtml(d, d.rb_judul || (d.final ? 'Activity direncanakan' : 'Rencana activity'), true); }
function rkBtSegmen(a, d) {   // segmen bar: ok = sudah terplot, no = belum terplot (di jam kerja), luar = di luar jam kerja / istirahat
  var aw = rkMenit(d.pilihan.awal), z = rkMenit(d.pilihan.akhir), L = d.pilihan.langkah, segs = [];
  var jk = d.jam_kerja.map(function (j) { return [rkMenit(j[0]), rkMenit(j[1])]; });
  var tp = (a.terplot || []).map(function (x) { return [rkMenit(x.mulai), rkMenit(x.selesai)]; });
  for (var t = aw; t < z; t += L) {
    var kerja = jk.some(function (j) { return t >= j[0] && t + L <= j[1]; }), ada = tp.some(function (x) { return t < x[1] && x[0] < t + L; });
    var k = !kerja ? 'luar' : (ada ? 'ok' : 'no'), u = segs[segs.length - 1];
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
  h += (d.celah.length ? '<p class="m">Setiap orang yang diharapkan bekerja harus terplot penuh pada jam kerja sebelum RKH dapat disubmit.</p>' : '<p class="m">Semua ' + d.diharapkan_jumlah + ' anggota tim yang diharapkan bekerja sudah terplot penuh pada jam kerja.</p>') +
    '<div class="gt-lg" aria-hidden="true"><span><i class="bt-ok"></i>Sudah terplot</span><span><i class="bt-no"></i>Belum terplot</span><span><i class="g3"></i>Di luar jam kerja / istirahat</span>' + rkLegendaOrang() + '</div>' +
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
  return h + '</div></div>';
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
  if (!d.rencana.length) { return 'Belum ada rencana kegiatan.'; }
  if (d.celah.length) { return 'Masih ada ' + d.celah.length + ' anggota tim aktif yang belum terplot penuh pada jam kerja. Lengkapi dulu agar RKH dapat disubmit.'; }
  return d.bisa_submit ? '' : 'RKH belum dapat disubmit.';
}
function rkSubmitTampil(d) { var h = (d && d.hak) || {}; return !!(d && d.hari_kerja && !d.final && !d.submit && h.saya_pemegang && (khStaff() || khWm())); }   // sudah disubmit / final / bukan pemegang: tidak ada tombol
function rkTombolSubmit(d) {   // CH-100: tombol Submit di header, di kanan "+ Tambah rencana kerja"
  if (!rkSubmitTampil(d)) { return ''; }
  var alasan = rkSubmitAlasan(d);
  return '<button type="button" class="rk-tb" id="rkSubmitBtn" onclick="rkSubmitKonfirm()"' + (alasan ? ' disabled aria-describedby="rkSubmitKet" title="' + esc(alasan) + '"' : '') + '>' + (d.submit_ulang ? 'Submit ulang RKH' : 'Submit RKH') + '</button>';
}
var IK_SALIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
var IK_KIRIM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>';
function rkTombolSalin(d) {   // WEB 1129: tombol Kirim RKH (dulu Salin RKH): membuka dialog pratinjau teks, lalu Bagikan ke grup / Salin teks; di kiri "+ Tambah rencana kerja"
  if (!d || !d.hari_kerja || !(d.submit || d.final) || !(d.rencana && d.rencana.length)) { return ''; }   // setelah RKH disubmit Danton atau otomatis Final karena Cutoff
  return '<button type="button" class="s pj-ib rk-cp rk-ik" id="rkSalinBtn" onclick="rkKirimBuka()" data-tip="' + esc(tt('Kirim RKH')) + '" aria-label="' + esc(tt('Kirim RKH')) + '">' + IK_KIRIM + '<span class="rk-cpt">' + esc(tt('Kirim')) + '</span></button>';
}
var RKG_HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
function rkgTgl(t) { var p = t.split('-'), dt = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); return RKG_HARI[dt.getUTCDay()] + ', ' + (+p[2]) + ' ' + KR_BLN.id[+p[1] - 1] + ' ' + p[0]; }
function rkgRg(a, b) { return String(a).replace(':', '.') + ' - ' + String(b).replace(':', '.'); }
function rkgBaris(t) { return String(t || '').replace(/\r/g, '').split('\n').map(function (x) { return x.trim(); }).filter(function (x) { return x; }); }
function rkgFooter(teks) {   // baris pertama yang berakhiran ":" (mis. "Note :") menjadi judul tanpa tanda "-"; baris lainnya diberi "- "
  return rkgBaris(teks).map(function (x, i) { return (i === 0 && /:\s*$/.test(x)) ? x : '- ' + x.replace(/^[-•*]\s*/, ''); });
}
function rkgTeks(d) {   // teks RKH untuk ditempel (huruf tebal gaya WhatsApp: *teks*)
  var g = d.generator || {}, L = [], nU = function (v) { return v === undefined || v === null ? 9999 : v; };
  L.push(g.judul || 'Rencana Kerja Harian'); L.push(rkgTgl(d.tanggal)); L.push('');
  var grup = [], peta = {};
  d.rencana.slice().sort(function (a, b) { return nU(a.um) - nU(b.um) || (a.jam_mulai < b.jam_mulai ? -1 : (a.jam_mulai > b.jam_mulai ? 1 : 0)); })
    .forEach(function (r) { var k = r.main || ''; if (!peta[k]) { peta[k] = {nama: k, l: []}; grup.push(peta[k]); } peta[k].l.push(r); });
  grup.forEach(function (q) { q.l.sort(function (a, b) { return nU(a.us) - nU(b.us) || (a.jam_mulai < b.jam_mulai ? -1 : (a.jam_mulai > b.jam_mulai ? 1 : 0)); }); });
  grup.forEach(function (q, gi) {
    if (q.nama) { L.push('*' + (gi + 1) + '. ' + q.nama + '*'); }
    q.l.forEach(function (r, i) {
      var sl = r.sesi && r.sesi.length ? r.sesi : [[r.jam_mulai, r.jam_selesai]];
      var lok = (r.lokasi || []).filter(function (x) { return x.status === 'ACTIVE'; }).map(function (x) { return x.nama; });
      /* Web 1123/1124: bila ada anggota yang jamnya berbeda dari jam kegiatan, jam ditulis per kelompok jam yang sama (rkAnggotaJam); bila semua sama dengan kegiatan, cukup nama. */
      var kets = (r.anggota || []).map(function (a) { return rkAngKet(r, a, d); }), adaBeda = kets.some(function (k) { return !!k; });
      var angTeks = adaBeda ? rkAnggotaJam(r, d) : (r.anggota || []).map(function (a) { return a.nama; }).join(', ');
      if (q.l.length > 1) { L.push((i + 1) + '. ' + r.sub); } else { L.push('- Kegiatan : ' + r.sub); }
      if (lok.length) { L.push('- Lokasi : ' + lok.join(', ')); }
      L.push('- Waktu : ' + rkSesiGabung(r, d).map(function (z) { return rkgRg(rkJamTeks(z[0]), rkJamTeks(z[1])); }).join(', ')); L.push('- PIC : ' + ((r.pic && r.pic.nama) || '-'));
      L.push('- Anggota : ' + (angTeks || '-')); L.push('');
    });
  });
  L.push('*Total Tim = ' + (d.total_tim || 0) + ' Orang*'); L.push('*Danton Harian : ' + ((d.danton && d.danton.nama) || '-') + '*');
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
  var d = RK.d; if (!d || !d.rencana || !d.rencana.length) { return; }
  var t = rkgTeks(d), ok = function () { var b = el('rkSalinTks'); if (b) { b.textContent = tt('Tersalin'); clearTimeout(RK.salinT); RK.salinT = setTimeout(function () { var x = el('rkSalinTks'); if (x) { x.textContent = tt('Salin teks'); } }, 1800); } toastKh('RKH disalin. Tempel di WhatsApp atau aplikasi lain.'); };
  if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t).then(ok, function () { rkSalinCadangan(t, ok); }); } else { rkSalinCadangan(t, ok); }
}
function rkKirimBuka() {   // WEB 1129: dialog pratinjau teks RKH + Bagikan ke grup + Salin teks
  var d = RK.d; if (!d || !d.rencana || !d.rencana.length) { return; }
  var t = rkgTeks(d), pv = esc(t).replace(/\*([^*\n]+)\*/g, '<b>$1</b>');
  dlg('<h3>' + esc(tt('Kirim RKH')) + '</h3><p class="m">' + esc(tt('Pratinjau pesan. Pilih grup WhatsApp tujuan pada langkah berikutnya.')) + '</p>' +
    '<div id="rkKirimPv" style="background:rgba(127,127,127,.08);border-radius:12px;padding:12px 14px;font-size:14px;line-height:1.5;white-space:pre-wrap;max-height:50vh;overflow:auto;margin:10px 0 14px">' + pv + '</div>' +
    '<button id="rkBagiBtn" onclick="rkBagikan()">' + esc(tt('Bagikan ke grup')) + '</button> <button class="s" id="rkSalinTks" onclick="rkSalin()">' + esc(tt('Salin teks')) + '</button>');
}
function rkBagikan() {   // HP: lembar bagikan bawaan perangkat (pilih WhatsApp lalu grup); komputer: WhatsApp (wa.me) untuk memilih grup
  var d = RK.d; if (!d || !d.rencana || !d.rencana.length) { return; }
  var t = rkgTeks(d), hp = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
  if (hp && navigator.share) { navigator.share({text: t}).then(function () { tutupDlg(); }, function () {}); return; }
  var w = window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener');
  if (w) { tutupDlg(); } else { toastKh(tt('Peramban menahan jendela baru. Izinkan pop-up, atau pakai tombol Salin teks.')); }
}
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
var RW_JUDUL = {RENCANA_BUAT: 'Rencana ditambahkan', RENCANA_UBAH: 'Rencana diubah', RENCANA_HAPUS: 'Rencana dihapus', RENCANA_PINDAH_KELUAR: 'Rencana dipindah ke tanggal lain', RENCANA_PINDAH_MASUK: 'Rencana dipindah dari tanggal lain', SUBMIT: 'RKH disubmit', FINAL: 'RKH final (Cutoff)', PEMEGANG_BERALIH: 'Pemegang RKH beralih'};
function rkRwEvent(riw) {
  return (riw || []).map(function (e) {
    var j = String(e.jenis || ''), staff = /_STAFF$/.test(j), dasar = j.replace(/_STAFF$/, ''), w = String(e.waktu || ''), lama = String(e.lama || ''), baru = String(e.baru || ''), isi = '';
    if (dasar === 'RENCANA_BUAT') { isi = baru; }
    else if (dasar === 'RENCANA_UBAH') { isi = (lama ? lama + ' → ' : '') + baru; }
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
  if (!d.hari_kerja) { w.innerHTML = '<div class="rk-w"><div class="kartu rk-k1 rk-top">' + rkHeader(rkBisaTambah()) + '</div><div class="kartu rk-sk"><p class="m" style="margin:0">' + esc(khTgl(d.tanggal)) + ' hari libur, jadi RKH tidak dibuat.</p></div></div>'; rkRiwayatGambar(); return; }
  var pt = (d.submit_gugur && !d.final ? '<div class="pita">Submit sebelumnya gugur karena ada perubahan. Pemegang RKH perlu Submit ulang setelah RKH lengkap; waktu kirim menjadi waktu Submit ulang dan memengaruhi nilai Submission.</div>' : '') + rkSekDeadline(d);
  var h = '<div class="rk-w"><div class="kartu rk-k1 rk-top">' + rkHeader(rkBisaTambah()) + '</div>' + rkInfoKartu(d) +
    (pt ? '<div class="sm-ph rk-ph">' + pt + '</div>' : '') + rkKartuSek(rkSekSubmit(d)) +
    '<div class="rk-gr">' + rkKartuSek(rkSekAktivitas(d)) + '<div class="rk-kn sm-kanan">' + rkKartuSek(rkSekBelumTerplot(d)) + rkKartuSek(rkSekTidakHadir(d)) + '</div></div>' + rkRwKartu(d) + '</div>';
  w.innerHTML = h; rkRiwayatGambar(); rkDlMulai(); fotoMuat(); rkTandai(); rkRwSegar();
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
