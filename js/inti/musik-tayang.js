/* TEMPS-Web | js/inti/musik-tayang.js | Web 1254 | 26 Des 2026
   Musik tayangan penghargaan, karya sendiri (tanpa berkas rekaman): iringan berulang 8 birama (dawai, terompet, timpani, simbal)
   dan fanfare saat juara dibuka. Disusun sekali dengan OfflineAudioContext lalu diputar sebagai rekaman, agar ringan di HP. */
var MSK = (function () {
  var TEMPO = 96, KETUK = 60 / TEMPO, BIRAMA = KETUK * 4, PANJANG = BIRAMA * 8, EKOR = 3;
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function panggung(c, detik) {   // keluaran bersama: gema aula + pembatas puncak
    var masuk = c.createGain(), pk = c.createDynamicsCompressor(), gema = c.createConvolver(), basah = c.createGain();
    var n = Math.floor(c.sampleRate * 2.4), ir = c.createBuffer(2, n, c.sampleRate), k, i;
    for (k = 0; k < 2; k++) { var d = ir.getChannelData(k); for (i = 0; i < n; i++) { d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); } }
    gema.buffer = ir; basah.gain.value = .32; pk.threshold.value = -14; pk.ratio.value = 6;
    masuk.connect(pk); masuk.connect(gema); gema.connect(basah); basah.connect(pk); pk.connect(c.destination);
    var bn = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), b = bn.getChannelData(0); for (i = 0; i < b.length; i++) { b[i] = Math.random() * 2 - 1; }
    return {c: c, out: masuk, derau: bn};
  }
  function amplop(p, t, naik, dur, lepas, vol) {
    var g = p.c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + naik);
    g.gain.setValueAtTime(vol, t + Math.max(naik, dur)); g.gain.exponentialRampToValueAtTime(.0001, t + Math.max(naik, dur) + lepas); g.connect(p.out); return g;
  }
  function osc(p, tipe, f, t, sampai, ke, detune) {
    var o = p.c.createOscillator(); o.type = tipe; o.frequency.value = f; o.detune.value = detune || 0; o.connect(ke); o.start(t); o.stop(sampai); return o;
  }
  function saring(p, tipe, f, ke) { var x = p.c.createBiquadFilter(); x.type = tipe; x.frequency.value = f; x.connect(ke); return x; }
  function dawai(p, m, t, dur, vol) {
    var f = saring(p, 'lowpass', 1900, amplop(p, t, .45, dur, .7, vol));
    [-9, 0, 9].forEach(function (d) { osc(p, 'sawtooth', hz(m), t, t + dur + .8, f, d); });
  }
  function tiup(p, m, t, dur, vol) {
    var f = saring(p, 'lowpass', 600, amplop(p, t, .05, dur, .22, vol));
    f.frequency.setValueAtTime(600, t); f.frequency.linearRampToValueAtTime(3200, t + .09); f.frequency.linearRampToValueAtTime(2000, t + dur);
    [-5, 5].forEach(function (d) { osc(p, 'sawtooth', hz(m), t, t + dur + .3, f, d); });
  }
  function bas(p, m, t, dur, vol) { var g = amplop(p, t, .06, dur, .3, vol); osc(p, 'triangle', hz(m), t, t + dur + .4, g); osc(p, 'sine', hz(m - 12), t, t + dur + .4, g); }
  function timpani(p, m, t, vol) {
    var g = p.c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + .9); g.connect(p.out);
    var o = osc(p, 'sine', hz(m) * 1.35, t, t + 1, g); o.frequency.setValueAtTime(hz(m) * 1.35, t); o.frequency.exponentialRampToValueAtTime(hz(m), t + .08);
  }
  function desis(p, t, dur, vol, tipe, f, swell) {
    var s = p.c.createBufferSource(), g = p.c.createGain(); s.buffer = p.derau;
    if (swell) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur); g.gain.exponentialRampToValueAtTime(.0001, t + dur + .15); }
    else { g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); }
    g.connect(p.out); s.connect(saring(p, tipe, f, g)); s.start(t); s.stop(t + dur + .2);
  }
  function lonceng(p, m, t, vol) {
    [[1, 1], [2.76, .3], [5.4, .1]].forEach(function (h) {
      var g = p.c.createGain(); g.gain.setValueAtTime(vol * h[1], t); g.gain.exponentialRampToValueAtTime(.0001, t + 1.4); g.connect(p.out); osc(p, 'sine', hz(m) * h[0], t, t + 1.5, g);
    });
  }
  function iringan(p) {   // C | G/B | Am | F | C/E | F | Dm7 | Gsus-G
    var akor = [[60, 64, 67], [59, 62, 67], [57, 60, 64], [57, 60, 65], [60, 64, 67], [60, 65, 69], [60, 62, 65], [60, 62, 67]];
    var dasar = [48, 47, 45, 41, 40, 41, 38, 43];
    var lagu = [[[0, 67, 1.5], [1.5, 72, .5], [2, 76, 2]], [[0, 74, 1.5], [1.5, 72, .5], [2, 71, 2]], [[0, 72, 1], [1, 76, 1], [2, 81, 2]], [[0, 79, 1.5], [1.5, 77, .5], [2, 76, 1], [3, 74, 1]],
      [[0, 76, 1.5], [1.5, 79, .5], [2, 84, 2]], [[0, 81, 1.5], [1.5, 79, .5], [2, 77, 2]], [[0, 74, 1], [1, 77, 1], [2, 81, 2]], [[0, 79, 3]]];
    akor.forEach(function (a, i) {
      var t = i * BIRAMA;
      a.forEach(function (m) { dawai(p, m, t, BIRAMA - .35, .02); });
      bas(p, dasar[i], t, BIRAMA - .3, .09);
      lagu[i].forEach(function (n) { tiup(p, n[1], t + n[0] * KETUK, n[2] * KETUK - .08, .045); tiup(p, n[1] - 12, t + n[0] * KETUK, n[2] * KETUK - .08, .02); });
      timpani(p, i === 7 ? 43 : 36, t, .22); timpani(p, 43, t + 2 * KETUK, .1);
      for (var k = 0; k < 8; k++) { desis(p, t + k * KETUK / 2, .07, k % 2 ? .018 : .03, 'bandpass', 2200); }   // genderang pelan
    });
    desis(p, 0, 1.6, .09, 'highpass', 6000); desis(p, PANJANG - BIRAMA / 2, BIRAMA / 2 - .15, .1, 'highpass', 5000, true);
    for (var r = 0; r < 12; r++) { timpani(p, 43, PANJANG - BIRAMA / 2 + r * KETUK / 6, .04 + r * .012); }
  }
  function fanfare(p, juara, t) {
    var i, puncak;
    if (juara === 1) {
      for (i = 0; i < 8; i++) { timpani(p, 43, t + i * .055, .08 + i * .02); }
      [[0, .13], [.16, .13], [.32, .13]].forEach(function (n) { [67, 71, 74].forEach(function (m) { tiup(p, m, t + .1 + n[0], n[1], .05); }); });
      puncak = t + .62;
      [60, 67, 72, 76, 79, 84].forEach(function (m) { tiup(p, m, puncak, 2.4, .045); });
      [60, 64, 67, 72, 76].forEach(function (m) { dawai(p, m, puncak, 2.6, .022); });
      bas(p, 36, puncak, 2.4, .2); timpani(p, 36, puncak, .5); desis(p, puncak, 2.6, .2, 'highpass', 4500);
      [84, 88, 91, 96, 91, 96].forEach(function (m, k) { lonceng(p, m, puncak + .15 + k * .14, .05); });
    } else {
      var a = juara === 2 ? [65, 69, 72, 77] : [62, 67, 71, 74];
      tiup(p, a[0], t, .16, .06); tiup(p, a[1], t + .18, .16, .06); puncak = t + .36;
      a.forEach(function (m) { tiup(p, m, puncak, 1.4, .042); dawai(p, m - 12, puncak, 1.5, .02); });
      bas(p, a[0] - 24, puncak, 1.3, .15); timpani(p, 36, puncak, .35); desis(p, puncak, 1.4, .1, 'highpass', 5000);
      [a[1] + 12, a[2] + 12, a[3] + 12].forEach(function (m, k) { lonceng(p, m, puncak + .1 + k * .12, .045); });
    }
  }
  function rekam(detik, isi) {
    var O = window.OfflineAudioContext || window.webkitOfflineAudioContext, c = new O(2, Math.ceil(32000 * detik), 32000);
    isi(panggung(c, detik));
    return new Promise(function (ok) { c.oncomplete = function (e) { ok(e.renderedBuffer); }; c.startRendering(); });
  }
  var simpan = null;
  function ulang() {   // iringan tanpa sambungan: ekor gema ditumpangkan kembali ke awal
    if (!simpan) {
      simpan = rekam(PANJANG + EKOR, iringan).then(function (b) {
        var n = Math.round(PANJANG * b.sampleRate), k, i;
        var h = new AudioBuffer({numberOfChannels: 2, length: n, sampleRate: b.sampleRate});
        for (k = 0; k < 2; k++) { var s = b.getChannelData(k), d = h.getChannelData(k); d.set(s.subarray(0, n)); for (i = n; i < s.length; i++) { d[i - n] += s[i]; } }
        return h;
      });
    }
    return simpan;
  }
  var fan = {};
  function juara(n) { n = n === 1 || n === 2 ? n : 3; if (!fan[n]) { fan[n] = rekam(n === 1 ? 6 : 4.5, function (p) { fanfare(p, n, 0); }); } return fan[n]; }
  return {ulang: ulang, juara: juara};
})();
