/* TEMPS-Web | api/ikon.js | Web 1134 | /api/ikon?u=192|512|apple : logo aplikasi sebagai PNG; tanpa logo atau bila gagal, dialihkan ke ikon bawaan. */
const sharp = require('sharp');
const { ambilLogo } = require('./_logo');

module.exports = async (req, res) => {
  const q = new URL(req.url, 'http://x').searchParams;
  const u = ['192', '512', 'apple'].indexOf(q.get('u')) >= 0 ? q.get('u') : '192';
  const bawaan = () => { res.setHeader('Cache-Control', 'no-store'); res.writeHead(302, { Location: u === 'apple' ? '/img/ikon-apple-180.png' : '/img/ikon-' + u + '.png' }); res.end(); };
  try {
    const l = await ambilLogo(req.headers.host);
    const m = l.ok && l.ada && l.gambar.match(/^data:image\/(?:png|jpeg);base64,(.+)$/);
    if (!m) { return bawaan(); }
    const s = u === 'apple' ? 180 : Number(u);
    let im = sharp(Buffer.from(m[1], 'base64')).resize(s, s, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } });
    if (u === 'apple') { im = im.flatten({ background: '#ffffff' }); }   // iPhone tidak mendukung latar transparan
    const png = await im.png().toBuffer();
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', q.get('v') && q.get('v') === l.id ? 'public, max-age=31536000, immutable' : 'public, max-age=0, s-maxage=300');
    res.status(200).send(png);
  } catch (e) { bawaan(); }
};
