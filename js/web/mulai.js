/* TEMPS-Web | js/web/mulai.js | CH-178 | 7 Des 2026
   CH-178: di halaman masuk, ping hangat membangunkan server selagi pengguna mengetik (mengisi cache master, tanpa data pengguna).
   Awal aplikasi di halaman web (pengganti baris akhir Index.html lama "mulai(); terapBahasa(); mulaiPengamat();"):
   balasan login Google (cara pengalihan) diproses dulu; ada sesi = alur aplikasi lama (mulai); belum ada sesi = halaman masuk. */
(function () {
  if (window.TEMPS_POPUP) { return; }
  if (window.TAMU && TAMU.aktif) { TAMU.mulai(); terapBahasa(); mulaiPengamat(); return; }   // /reveal: penonton berkode, tanpa masuk akun
  WEB.ruteAwalBaca();
  var b = window.TEMPS_BALASAN; window.TEMPS_BALASAN = null;
  if (b) {
    try { el('muatTeks').textContent = tt('Memeriksa akun Google…'); } catch (e) {}
    WEB.balasanPengalihan(b).then(function (h) {
      if (h.ok) { WEB.setelahMasuk(); } else { WEB.tampilMasuk(h.batal && !h.pesan ? '' : h.pesan); }
    });
  } else if (WEB.adaSesi()) {
    WEB.pernahMasuk = true;   // Web 1272: lihat WEB.setelahMasuk
    mulai();
  } else {
    WEB.tampilMasuk();
    try { WEB.api('ping', {hangat: true}, null, {ulang: false}); } catch (e) {}   // CH-178: bangunkan server (hasil tidak dipakai)
  }
  terapBahasa(); mulaiPengamat();
})();
