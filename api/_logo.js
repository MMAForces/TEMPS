/* TEMPS-Web | api/_logo.js | Web 1134 | Ambil logo aplikasi dari server (aksi publik logo_lihat). Alamat server dipilih seperti js/config.js. Tidak ada rahasia di sini. */
const fs = require('fs');
const path = require('path');

function alamatServer(host) {
  const s = fs.readFileSync(path.join(process.cwd(), 'js', 'config.js'), 'utf8');
  const ambil = (n) => { const m = s.match(new RegExp(n + "\\s*=\\s*'([^']*)'")); return m ? m[1] : ''; };
  return (host === 'temps-team.vercel.app' && ambil('TEMPS_URL_PROD')) || ambil('TEMPS_URL_UJI');
}

/* {ok, ada, id, gambar}; ok=false bila server tidak terjangkau (pemanggil memakai ikon bawaan tanpa menyimpannya lama) */
async function ambilLogo(host) {
  try {
    const r = await fetch(alamatServer(host), { method: 'POST', redirect: 'follow', signal: AbortSignal.timeout(9000),
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ aksi: 'logo_lihat', versi_antarmuka: 1134, data: {} }) });
    const j = await r.json();
    if (j.kode_hasil !== 'OK' || !j.data) { return { ok: false }; }
    return { ok: true, ada: !!j.data.ada, id: String(j.data.id || ''), gambar: String(j.data.gambar || '') };
  } catch (e) { return { ok: false }; }
}

module.exports = { ambilLogo };
