/* Satu berkas untuk semua alamat: temps-team.vercel.app (cabang main) memakai server PRODUKSI, alamat lain (mis. temps-uji.vercel.app, cabang uji) memakai server UJI. */
/* TEMPS-Web | js/config.js | CH-178 | 7 Des 2026
   Pengaturan halaman web. Tidak ada rahasia di sini: alamat server dan ID klien Google memang publik. */
/* Web 1085: server dipilih menurut alamat halaman. temps-team.vercel.app = PRODUKSI (diisi URL_PROD saat go live); alamat lain (mis. temps-uji.vercel.app) = UJI.
   Selama URL_PROD masih kosong, semua alamat memakai server UJI. */
var TEMPS_URL_UJI = 'https://script.google.com/macros/s/AKfycby5LrYCKUxR6k4k19RNACVtAkNdXx_j_v-vu_iI8Eg8XyiHgvZHJ7RBp_gojDx1gQGV/exec';
var TEMPS_URL_PROD = 'https://script.google.com/macros/s/AKfycbzRgGZ63vswgJf3HFkgMwWfk-9lDzA8l_bVQvn1TX9oN4eKAwfI4VcQM0IDVpQRthgY/exec';
window.TEMPS_CONFIG = {
  URL_A: (location.hostname === 'temps-team.vercel.app' && TEMPS_URL_PROD) ? TEMPS_URL_PROD : TEMPS_URL_UJI,
  MODE_WEB: (location.hostname === 'temps-team.vercel.app' && TEMPS_URL_PROD) ? 'PRODUKSI' : 'UJI',
  GOOGLE_CLIENT_ID: '1047668528693-378th26vc68086mucd9mglqcvaui2nej.apps.googleusercontent.com',
  VERSI_WEB: 910
};
