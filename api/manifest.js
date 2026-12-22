/* TEMPS-Web | api/manifest.js | Web 1134 | /manifest.webmanifest: ikon aplikasi terpasang mengikuti logo di Konfigurasi. Alamat ikon memuat ID logo agar Android mengenali pergantian. */
const { ambilLogo } = require('./_logo');

module.exports = async (req, res) => {
  const l = await ambilLogo(req.headers.host);
  const pakai = l.ok && l.ada && l.id;
  const ikon = (u) => ({ src: pakai ? '/api/ikon?u=' + u + '&v=' + encodeURIComponent(l.id) : '/img/ikon-' + u + '.png', sizes: u + 'x' + u, type: 'image/png', purpose: 'any' });
  res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
  res.setHeader('Cache-Control', l.ok ? 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400' : 'no-store');
  res.status(200).send(JSON.stringify({
    name: 'TEMPS - Team Management & Performance System', short_name: 'TEMPS', start_url: '/', scope: '/', display: 'standalone', orientation: 'portrait',
    background_color: '#f5f5f7', theme_color: '#1d1d1f', lang: 'id', icons: [ikon('192'), ikon('512')]
  }));
};
