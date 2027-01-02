(function () {
/* TEMPS-Web | js/dasbor/hitung.js | aturan Monitoring Rearing (murni). Sumber: Hitung.js. */
var ATURAN = { feeding: 7, pindah: 8, batas: 45, batasSpesies: {}, batasParental: {}, minCup: 3, kritis: 3 };

// Judul kolom dibaca dari baris header, jadi kolom hari boleh ditambah.
function batasCup(c, a) {
  var p = a.batasParental[c.spesies + '|' + c.parental], s = a.batasSpesies[c.spesies];
  return p || s || a.batas;
}
function olahCup(b, acuan, a) { // b: {id,spesies,parental,filial,intro(Date),pindah,betina,jantan,status,ket,feeding[],imago{H:n},te}
  var c = {}; for (var k in b) c[k] = b[k];
  c.h = b.intro ? Math.floor((acuan - b.intro) / 864e5) + 1 : null;
  var hari = Object.keys(b.imago).map(Number).filter(function (d) { return b.imago[d] > 0; }).sort(function (x, y) { return x - y; });
  c.total = hari.reduce(function (t, d) { return t + b.imago[d]; }, 0);
  c.pertama = hari.length ? hari[0] : null;
  c.aktif = b.ket === 'Aktif';
  c.nStatus = String(b.status).charAt(0); // 1 Feeding, 2 Pengamatan, 3 Selesai
  c.batas = batasCup(c, a);
  var h = c.h, f = c.aktif && c.nStatus === '1' && h >= 1 && h <= a.feeding;
  c.perluFeeding = f;
  c.sudahFeeding = f && !!b.feeding[h - 1];
  c.feedingTerlewat = c.aktif && c.nStatus === '1' && h > 1 &&
    b.feeding.slice(0, Math.min(h - 1, a.feeding)).some(function (v) { return !v; });
  c.pindahHariIni = c.aktif && h === a.pindah && !b.pindah;
  c.overdue = c.aktif && h > a.pindah && !b.pindah;
  return c;
}
var HIT = { // penyaring: dipakai kartu, rincian, DAN tabel, supaya angkanya selalu sama
  feedingHariIni: function (c) { return c.perluFeeding; },
  pindahHariIni: function (c) { return c.pindahHariIni; },
  overdue: function (c) { return c.overdue; },
  feedingTerlewat: function (c) { return c.feedingTerlewat; }
};
function jumlah(l, f) { return l.reduce(function (t, c) { return t + f(c); }, 0); }
function dinilai(c) { return !c.te && (c.nStatus === '3' || c.total > 0); } // penyebut Success Rate
function performa(l) {
  var n = l.filter(dinilai), s = n.filter(function (c) { return c.total > 0; });
  return { dinilai: n.length, sukses: s.length, sr: n.length ? s.length / n.length : null,
    imago: jumlah(s, function (c) { return c.total; }),
    rataImago: s.length ? Math.ceil(jumlah(s, function (c) { return c.total; }) / s.length) : null,
    rataHari: s.length ? Math.floor(jumlah(s, function (c) { return c.pertama; }) / s.length) : null };
}
function kelompok(l, f) { var g = {}; l.forEach(function (c) { var k = f(c); (g[k] = g[k] || []).push(c); }); return g; }
function kunciParental(c) { return c.spesies + '|' + c.parental; }
function peringkatParental(l, a) {
  var g = kelompok(l, kunciParental), r = Object.keys(g).map(function (k) { var p = performa(g[k]); p.kunci = k; return p; })
    .filter(function (p) { return p.dinilai > 0; });
  var layak = r.filter(function (p) { return p.dinilai >= a.minCup; }); if (!layak.length) layak = r.slice();
  var urut = function (f) { var s = layak.slice().sort(function (x, y) { return f(y) - f(x); }); return function (p) { return s.indexOf(p); }; };
  var rs = urut(function (p) { return p.sr; }), rv = urut(function (p) { return p.imago; });
  var gab = layak.slice().sort(function (x, y) { return (rs(x) + rv(x)) - (rs(y) + rv(y)); });
  return { top5: r.slice().sort(function (x, y) { return y.imago - x.imago; }).slice(0, 5), terbaik: gab[0] || null, terburuk: gab[gab.length - 1] || null };
}
function mingguISO(d) {
  var t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())), n = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - n);
  return t.getUTCFullYear() + '-W' + ('0' + Math.ceil(((t - Date.UTC(t.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7)).slice(-2);
}
function ringkasan(baris, acuan, atur) {
  var a = {}, k; for (k in ATURAN) a[k] = ATURAN[k]; for (k in atur || {}) a[k] = atur[k];
  var l = baris.map(function (b) { return olahCup(b, acuan, a); });
  var aktif = l.filter(function (c) { return c.aktif; }), st = kelompok(l, function (c) { return c.nStatus; });
  var par = kelompok(aktif, kunciParental), alert = {};
  Object.keys(HIT).forEach(function (n) { alert[n] = l.filter(HIT[n]).length; });
  alert.feedingSelesai = l.filter(function (c) { return c.sudahFeeding; }).length;
  alert.parentalKritis = Object.keys(par).filter(function (p) { return par[p].length <= a.kritis; }).sort();
  var tren = {}, senin = new Date(acuan - ((acuan.getUTCDay() || 7) - 1) * 864e5);
  l.forEach(function (c) { if (c.te || !c.intro) return; for (var d in c.imago) { if (!(c.imago[d] > 0)) continue;
    var tgl = new Date(+c.intro + (d - 1) * 864e5); if (tgl >= senin) continue; var w = mingguISO(tgl);
    (tren[w] = tren[w] || {})[c.spesies] = (tren[w][c.spesies] || 0) + c.imago[d]; } });
  var panas = {}; // rata-rata imago per cup berimago, per rentang 3 hari
  l.forEach(function (c) { if (c.te || !c.total) return; var s = panas[c.spesies] = panas[c.spesies] || { cup: 0, sel: {} }; s.cup++;
    for (var d in c.imago) { var i = Math.floor((d - a.pindah) / 3); if (i >= 0) s.sel[i] = (s.sel[i] || 0) + c.imago[d]; } });
  return { cup: l, atur: a,
    total: l.length, feeding: l.filter(function (c) { return c.nStatus === '1' && c.h >= 1 && c.h <= a.feeding; }).length,
    pengamatan: (st['2'] || []).length, selesai: (st['3'] || []).length, aktif: aktif.length,
    stok: jumlah(l.filter(function (c) { return c.h >= 1 && c.h <= a.pindah && !c.pindah; }), function (c) { return c.betina + c.jantan; }), // indukan belum dipindah (H1-H8)
    parental: Object.keys(par).length,
    filial: aktif.reduce(function (m, c) { return Math.max(m, parseInt(c.filial, 10) || 0); }, 0),
    trial: l.filter(function (c) { return c.te; }).length,
    performa: performa(l), spesies: kelompok(l, function (c) { return c.spesies; }),
    alert: alert, peringkat: peringkatParental(l, a), tren: tren, panas: panas };
}
window.HITUNG = { ATURAN: ATURAN, ringkasan: ringkasan, mingguISO: mingguISO };
})();
