# TEMPS-Web (UJI)

Antarmuka TEMPS untuk Vercel (https://temps-team.vercel.app). Server tetap Proyek A (Google Apps Script, `TEMPS-Data (UJI)`).
Versi web: **870** = lapisan web (kartu Kalender TEMPS, CH-191 sampai CH-192e, 8 Des 2026). Diatur di `js/app/01-dasar.js` (VERSI_ANTARMUKA); setiap berkas di `index.html` memakai `?v=` yang sama.

## Susunan
- `index.html`: kerangka halaman (markup dari Index.html lama) dan urutan pemuatan skrip.
- `css/app.css`: gaya aplikasi (sama dengan Index.html v860). `css/web.css`: kartu masuk dan kartu Kata sandi.
- `js/config.js`: alamat server A dan ID klien Google (publik, tanpa rahasia).
- `js/app/01-dasar.js` s.d. `39-sistem.js`: kode aplikasi lama, dipecah per bagian, urutan wajib dipertahankan.
- `js/web/balasan.js` (balasan login Google), `sesi.js` (sesi 30 hari), `masuk.js` (halaman masuk, lupa kata sandi, daftar dengan email, kartu Kata sandi), `rute.js` (alamat /login, /register, /app/...), `mulai.js` (awal aplikasi).
- `privacy-policy.html`: kebijakan privasi. `vercel.json`: alamat dan header keamanan.

## Alamat
`/login`, `/register`, `/` (sapaan dan status), `/app/home`, `/app/daily-plan`, `/app/schedule`, `/app/submission`, `/app/attendance`, `/app/projects`, `/app/tasks`,
`/app/assessment`, `/app/performance`, `/app/approval`, `/app/team`, `/app/profile`, `/app/system`, `/app/configuration`, `/app/audit`, `/app/more`, `/privacy-policy`.

## Rilis
Ubah berkas, naikkan `VERSI_ANTARMUKA` di `js/app/01-dasar.js` dan angka `?v=` di `index.html`, lalu `git add -A`, `git commit`, `git push`. Vercel memasang otomatis.
