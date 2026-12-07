/* TEMPS-Web | js/web/mulai.js | CH-177 | 7 Des 2026
   Awal aplikasi di halaman web (pengganti baris akhir Index.html lama "mulai(); terapBahasa(); mulaiPengamat();"):
   balasan login Google (cara pengalihan) diproses dulu; ada sesi = alur aplikasi lama (mulai); belum ada sesi = halaman masuk. */
(function () {
  if (window.TEMPS_POPUP) { return; }
  WEB.ruteAwalBaca();
  var b = window.TEMPS_BALASAN; window.TEMPS_BALASAN = null;
  if (b) {
    try { el('muatTeks').textContent = tt('Memeriksa akun Google…'); } catch (e) {}
    WEB.balasanPengalihan(b).then(function (h) {
      if (h.ok) { WEB.setelahMasuk(); } else { WEB.tampilMasuk(h.batal && !h.pesan ? '' : h.pesan); }
    });
  } else if (WEB.adaSesi()) {
    mulai();
  } else {
    WEB.tampilMasuk();
  }
  terapBahasa(); mulaiPengamat();
})();
