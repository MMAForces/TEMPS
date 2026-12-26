/* TEMPS-Web | js/inti/musik-tayang.js | Web 1257 | 26 Des 2026
   Musik tayangan penghargaan: komposisi sendiri, dimainkan dengan rekaman pemain orkestra VSCO 2 Community Edition (lisensi CC0) lalu disimpan di /audio.
   Tiap adegan punya musiknya (awMusik). Berkas berulang memuat 1 dtk tambahan di awal dan akhir; yang diulang hanya MSK.AWAL .. MSK.AWAL + MSK.PANJANG[nama]. */
var MSK = (function () {
  var simpan = {};
  function muat(nama) {
    if (!simpan[nama]) {
      simpan[nama] = fetch('/audio/' + nama + '.mp3?v=1257').then(function (r) { if (!r.ok) { throw new Error('audio'); } return r.arrayBuffer(); })
        .then(function (b) { return new Promise(function (ok, gagal) { AWS.c.decodeAudioData(b, ok, gagal); }); })
        .catch(function (e) { delete simpan[nama]; throw e; });
    }
    return simpan[nama];
  }
  return {AWAL: 1, PANJANG: {tunggu: 19.200000, latar: 11.428571, tegang: 6.000000, rekap: 20.869565, lencana: 11.428571},
    SEMUA: ['tunggu', 'judul', 'latar', 'intro', 'tegang', 'hitung4', 'hitung6', 'juara1', 'juara2', 'juara3', 'rekap', 'lencana', 'papan', 'geser', 'dentum', 'detik'], muat: muat};
})();
