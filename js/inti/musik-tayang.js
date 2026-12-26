/* TEMPS-Web | js/inti/musik-tayang.js | Web 1255 | 26 Des 2026
   Musik tayangan penghargaan: aransemen sendiri, dimainkan dengan sampel instrumen orkestra FluidR3_GM (lisensi MIT) lalu disimpan di /audio.
   iringan.mp3 memuat 1 dtk tambahan di awal dan akhir; yang diulang hanya bagian 8 birama (MSK.AWAL .. MSK.AWAL + MSK.PANJANG). */
var MSK = (function () {
  var simpan = {};
  function muat(nama) {
    if (!simpan[nama]) {
      simpan[nama] = fetch('/audio/' + nama + '.mp3?v=1255').then(function (r) { if (!r.ok) { throw new Error('audio'); } return r.arrayBuffer(); })
        .then(function (b) { return new Promise(function (ok, gagal) { AWS.c.decodeAudioData(b, ok, gagal); }); })
        .catch(function (e) { delete simpan[nama]; throw e; });
    }
    return simpan[nama];
  }
  return {AWAL: 1, PANJANG: 8 * 4 * 60 / 104, ulang: function () { return muat('iringan'); }, juara: function (n) { return muat('juara' + (n === 1 || n === 2 ? n : 3)); }};
})();
