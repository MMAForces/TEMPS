/* Kartu ucapan hari libur (Web 1304). Tombol "Kirim ucapan" di Beranda > Acara Mendatang > Hari libur, untuk semua pengguna, pada hari liburnya.
   Daftar dan tanggal dari database Hari Libur; gambar kartu dipilih dari nama liburnya; kutipan dan ucapan dari impor CSV (bawaan bila kosong). Angka tahun dihitung dari tanggal.
   Kartu digambar di peramban (PNG 1080x1350). Dialog, salin gambar, dan kirim memakai fungsi kartu ulang tahun (46). Tidak ada yang terkirim otomatis. */
Object.assign(KAMUS, {'Kartu ucapan hari libur': 'Holiday greeting card'});
var KL_KARTU = [   // urutan penting: "Tahun Baru" Masehi paling akhir agar Imlek dan Islam terpilih lebih dulu
  {k: '02', f: '02-isra-miraj', p: /isra|mi.?raj/, q: ['Mahasuci Allah, yang telah memperjalankan hamba-Nya pada malam hari dari Masjidilharam ke Masjidilaqsa.','QS. Al-Isra: 1'], s: 'Selamat memperingati Isra Mi’raj!', u: 'Semoga setiap ibadah dan pekerjaan kita bernilai kebaikan dan penuh berkah.'},
  {k: '03', f: '03-imlek', p: /imlek/, q: ['Jika suatu hari dapat membarui diri, barulah diri setiap hari.','Kitab Ajaran Besar (Daxue), Konfusianisme'], s: 'Gong Xi Fa Cai!', u: 'Semoga Tahun {shio} {unsur} membawa rezeki lancar, badan sehat, dan keluarga rukun.'},
  {k: '04', f: '04-nyepi', p: /nyepi/, q: ['Hendaklah seseorang mengangkat dirinya dengan dirinya sendiri, jangan merendahkan dirinya.','Bhagavad Gita 6.5'], s: 'Selamat Hari Raya Nyepi!', u: 'Selamat menjalani Catur Brata Penyepian. Semoga keheningan menjernihkan pikiran dan hati.'},
  {k: '05', f: '05-idul-fitri', p: /idul ?fitri/, q: ['Hendaklah kamu mengagungkan Allah atas petunjuk-Nya yang diberikan kepadamu, agar kamu bersyukur.','QS. Al-Baqarah: 185'], s: 'Selamat Idul Fitri{h}!', u: 'Taqabbalallahu minna wa minkum. Mohon maaf lahir dan batin. Semoga kita kembali ke fitri dengan hati yang bersih dan semangat yang baru.'},
  {k: '06', f: '06-jumat-agung', p: /wafat|jumat agung/, q: ['Tidak ada kasih yang lebih besar dari pada kasih seorang yang memberikan nyawanya untuk sahabat-sahabatnya.','Yohanes 15:13'], s: 'Selamat memperingati Wafat Yesus Kristus.', u: 'Semoga pengorbanan Kristus di kayu salib meneguhkan kasih, pengampunan, dan pengharapan.'},
  {k: '07', f: '07-paskah', p: /paskah/, q: ['Ia tidak ada di sini, sebab Ia telah bangkit, sama seperti yang telah dikatakan-Nya.','Matius 28:6'], s: 'Selamat Paskah!', u: 'Semoga sukacita kebangkitan Kristus membawa harapan dan semangat hidup yang baru.'},
  {k: '08', f: '08-hari-buruh', p: /buruh/, q: ['Hadiah terbaik dalam hidup adalah kesempatan bekerja keras untuk pekerjaan yang layak dikerjakan.','Theodore Roosevelt'], s: 'Selamat Hari Buruh!', u: 'Terima kasih atas kerja keras setiap hari. Semoga setiap pekerja makin sejahtera dan selamat.'},
  {k: '09', f: '09-kenaikan', p: /kenaikan/, q: ['Ketahuilah, Aku menyertai kamu senantiasa sampai kepada akhir zaman.','Matius 28:20'], s: 'Selamat memperingati Kenaikan Yesus Kristus!', u: 'Semoga peringatan kenaikan Tuhan Yesus ke surga menguatkan iman dan semangat melayani.'},
  {k: '10', f: '10-idul-adha', p: /idul ?adha/, q: ['Daging dan darahnya sekali-kali tidak akan sampai kepada Allah, tetapi yang sampai kepada-Nya adalah ketakwaan kamu.','QS. Al-Hajj: 37'], s: 'Selamat Idul Adha{h}!', u: 'Semoga semangat berkurban Nabi Ibrahim menumbuhkan keikhlasan dan kepedulian kepada sesama.'},
  {k: '11', f: '11-waisak', p: /waisak/, q: ['Kebencian tak akan berakhir bila dibalas dengan kebencian, tetapi berakhir bila dibalas dengan tidak membenci.','Dhammapada 5'], s: 'Selamat Hari Raya Waisak!', u: 'Semoga peringatan kelahiran, pencerahan, dan parinibbana Buddha membawa kedamaian batin.'},
  {k: '12', f: '12-pancasila', p: /pancasila/, q: ['Kita hendak mendirikan suatu negara, semua buat semua.','Bung Karno, 1 Juni 1945'], s: 'Selamat Hari Lahir Pancasila!', u: 'Mari amalkan lima sila dalam kerja tim: saling menghormati, bermusyawarah, dan berlaku adil.'},
  {k: '13', f: '13-tahun-baru-islam', p: /tahun baru islam|hijri/, q: ['Hendaklah setiap orang memperhatikan apa yang telah diperbuatnya untuk hari esok.','QS. Al-Hasyr: 18'], s: 'Selamat Tahun Baru Islam{h}!', u: 'Semoga semangat hijrah{di} membawa kita menjadi pribadi yang lebih baik.'},
  {k: '14', f: '14-maulid', p: /maulid/, q: ['Sungguh, telah ada pada diri Rasulullah itu suri teladan yang baik bagimu.','QS. Al-Ahzab: 21'], s: 'Selamat memperingati Maulid Nabi Muhammad SAW!', u: 'Semoga akhlak Rasulullah, jujur dan amanah, menjadi teladan kita dalam bekerja.'},
  {k: '15', f: '15-kemerdekaan', p: /kemerdekaan|proklamasi/, q: ['Bahwa sesungguhnya kemerdekaan itu ialah hak segala bangsa.','Pembukaan UUD 1945'], s: 'Dirgahayu Republik Indonesia ke-{ke}!', u: '{ke} tahun merdeka. Mari isi kemerdekaan dengan karya terbaik dan semangat gotong royong.'},
  {k: '16', f: '16-natal', p: /natal/, q: ['Kemuliaan bagi Allah di tempat yang mahatinggi dan damai sejahtera di bumi di antara manusia yang berkenan kepada-Nya.','Lukas 2:14'], s: 'Selamat Natal!', u: 'Semoga sukacita kelahiran Kristus membawa damai dan kehangatan bagi keluarga.'},
  {k: '01', f: '01-tahun-baru', p: /tahun baru/, q: ['Tanamkan dalam hati bahwa setiap hari adalah hari terbaik sepanjang tahun.','Ralph Waldo Emerson'], s: 'Selamat Tahun Baru {th}!', u: 'Tahun baru, semangat baru. Terima kasih sudah berjuang bersama. Semoga setiap langkah di {th} membawa hasil terbaik, sehat, dan bahagia untuk kita semua.'},
  {k: '18', f: '18-libur-lain', p: null, q: ['Istirahat bukanlah bermalas-malasan.','John Lubbock'], s: 'Selamat hari libur!', u: 'Semoga waktu libur ini memulihkan tenaga, dan kita kembali bekerja dengan semangat baru.'}
];
var KL_LIBUR = [];
var KL_SHIO = ['Tikus', 'Kerbau', 'Macan', 'Kelinci', 'Naga', 'Ular', 'Kuda', 'Kambing', 'Monyet', 'Ayam', 'Anjing', 'Babi'];
var SHIO_HURUF = ['鼠', '牛', '虎', '兔', '龍', '蛇', '馬', '羊', '猴', '雞', '狗', '豬'];
var KL_BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
var KL_GAMBAR = {muh: '/img/libur-muhammad.png', gar: '/img/libur-garuda.svg', ik: '/img/ikon-512.png'};
function klTombol(x) {
  if (bdSelisih(x.tanggal) > 0) { return ''; }
  return '<button type="button" class="ku-b" onclick="klBuka(\'' + esc(x.tanggal) + '\')"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 3 10.5 13.5M21 3l-6.5 18-4-7.5L3 9.5z"/></svg>' + esc(tt('Kirim ucapan')) + '</button>';
}
function klPilih(nama, tanggal) {
  var n = String(nama || '').toLowerCase();
  if (/tahun baru islam|hijri/.test(n)) { return KL_KARTU.filter(function (k) { return k.k === '13'; })[0]; }
  var k = KL_KARTU.filter(function (z) { return z.p && z.p.test(n); })[0] || KL_KARTU[KL_KARTU.length - 1];
  if (k.k === '02' && Number(String(tanggal).split('-')[1]) === 12) { k = Object.assign({}, k, {f: '17-isra-miraj-1449'}); }
  return k;
}
function klTahunH(nama, tanggal) {   // tahun Hijriah: dari nama di database, atau dihitung peramban
  var m = String(nama).match(/(1[45]\d\d)\s*H\b/);
  if (m) { return m[1]; }
  try { return String(new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {year: 'numeric'}).format(new Date(tanggal + 'T12:00:00')).match(/\d{4}/)[0]); } catch (e) { return ''; }
}
function klTanggal(x, daftar) {   // hari libur bernama sama yang berurutan ditulis sebagai rentang: 10–11 Maret 2027
  var sama = (daftar || []).filter(function (z) { return z.nama === x.nama && Math.abs(Date.parse(z.tanggal) - Date.parse(x.tanggal)) <= 3 * 864e5; }).map(function (z) { return z.tanggal; }).concat(x.tanggal).sort();
  var a = sama[0].split('-'), b = sama[sama.length - 1].split('-'), bln = function (p) { return KL_BULAN[Number(p[1]) - 1]; };
  if (a.join() === b.join()) { return Number(a[2]) + ' ' + bln(a) + ' ' + a[0]; }
  return (a[1] === b[1] ? Number(a[2]) : Number(a[2]) + ' ' + bln(a)) + '–' + Number(b[2]) + ' ' + bln(b) + ' ' + b[0];
}
// Web 1319: teks English untuk mode English. Kutipan, ucapan, dan sapaan di Kalender Kerja berbahasa Indonesia, jadi mode English memakai teks bawaan ini.
var KL_EN = {
  '01': ['Happy New Year {th}!', 'New year, new spirit. Thank you for working hard together. May every step in {th} bring great results, good health, and happiness to all of us.'],
  '02': ['Wishing you a blessed Isra and Mi’raj!', 'May every act of worship and every bit of our work bring goodness and blessings.'],
  '03': ['Gong Xi Fa Cai!', 'May the Year of the {unsur} {shio} bring prosperity, good health, and harmony to your family.'],
  '04': ['Happy Day of Silence (Nyepi)!', 'May the stillness of Nyepi clear the mind and the heart.'],
  '05': ['Happy Eid al-Fitr{h}!', 'Taqabbalallahu minna wa minkum. Please forgive us for any wrongs. May we return with a clean heart and new energy.'],
  '06': ['Remembering Good Friday.', 'May the sacrifice of Christ on the cross strengthen love, forgiveness, and hope.'],
  '07': ['Happy Easter!', 'May the joy of the resurrection bring new hope and a renewed spirit.'],
  '08': ['Happy Labour Day!', 'Thank you for your hard work every day. May every worker be safe and prosper.'],
  '09': ['Happy Ascension Day!', 'May this day strengthen faith and the spirit of service.'],
  '10': ['Happy Eid al-Adha{h}!', 'May the spirit of Prophet Ibrahim’s sacrifice grow sincerity and care for others.'],
  '11': ['Happy Vesak Day!', 'May Vesak bring inner peace to all.'],
  '12': ['Happy Pancasila Day!', 'Let us live the five principles in our teamwork: respect each other, decide together, and be fair.'],
  '13': ['Happy Islamic New Year{h}!', 'May the spirit of hijrah help us become better.'],
  '14': ['Remembering the birth of Prophet Muhammad (PBUH).', 'May his honesty and trustworthiness be our example at work.'],
  '15': ['Happy {ke} Independence Day, Indonesia!', 'Let us fill our independence with our best work and a spirit of togetherness.'],
  '16': ['Merry Christmas!', 'May the joy of Christmas bring peace and warmth to your family.'],
  '18': ['Happy holiday!', 'May this break restore your energy, and may we return to work refreshed.']
};
var KL_NAMA_EN = {'01': "New Year's Day", '02': 'Isra and Mi’raj', '03': 'Chinese New Year', '04': 'Day of Silence (Nyepi)', '05': 'Eid al-Fitr', '06': 'Good Friday', '07': 'Easter Sunday', '08': 'Labour Day', '09': 'Ascension Day', '10': 'Eid al-Adha', '11': 'Vesak Day', '12': 'Pancasila Day', '13': 'Islamic New Year', '14': 'Prophet Muhammad’s Birthday', '15': 'Independence Day', '16': 'Christmas Day'};
function klInggris(nama, tanggal) {
  var th = Number(String(tanggal).split('-')[0]), k = klPilih(nama, tanggal).k, h = /^(05|10|13|14)$/.test(k) ? klTahunH(nama, tanggal) : '';
  var shio = (th - 4) % 12, ke = th - 1945, akhiran = ke % 100 > 10 && ke % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][ke % 10] || 'th';
  var isi = {th: th, ke: ke + akhiran, h: h ? ' ' + h + ' AH' : '', shio: ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'][shio], unsur: ['Wood', 'Fire', 'Earth', 'Metal', 'Water'][Math.floor(((th - 4) % 10) / 2)]};
  var pasang = function (t) { return t.replace(/\{(\w+)\}/g, function (s, n) { return isi[n]; }); };
  return {s: pasang(KL_EN[k][0]), u: pasang(KL_EN[k][1])};
}
// Nama hari libur untuk ditampilkan: mode English menerjemahkan nama yang dikenal, selain itu apa adanya.
function klNama(nama, tanggal) {
  if (BAHASA !== 'en' || !nama) { return nama; }
  var bersama = /^cuti bersama\s*/i, inti = String(nama).replace(bersama, ''), en = KL_NAMA_EN[klPilih(inti, tanggal).k];
  if (!en) { return nama; }
  var th = inti.match(/\b\d{4}(\s*H\b)?/);
  if (th) { en += ' ' + th[0].replace(/\s*H$/, ' AH'); }
  return bersama.test(nama) ? 'Collective leave: ' + en : en;
}
function klData(x, daftar) {
  var th = Number(String(x.tanggal).split('-')[0]), k = klPilih(x.nama, x.tanggal), h = /^(05|10|13|14)$/.test(k.k) ? klTahunH(x.nama, x.tanggal) : '';
  var shio = (th - 4) % 12, isi = {th: th, ke: th - 1945, shio: KL_SHIO[shio], unsur: ['Kayu', 'Api', 'Tanah', 'Logam', 'Air'][Math.floor(((th - 4) % 10) / 2)], h: h ? ' ' + h + ' H' : '', di: h ? ' di tahun ' + h + ' H' : ''};
  var pasang = function (t) { return t.replace(/\{(\w+)\}/g, function (s, n) { return isi[n]; }); };
  var inggris = BAHASA === 'en' ? klInggris(x.nama, x.tanggal) : null;
  var ucapan = x.ucapan || pasang(k.u), sapa = x.sapaan || pasang(k.s), q = x.kutipan && x.sumber ? [x.kutipan.replace(/^["“]+|["”]+$/g, ''), x.sumber] : k.q;   // teks dari impor CSV; kosong = teks bawaan
  return {kartu: k, q: q, kustom: q !== k.q, nama: x.nama, th: th, h: h, shio: shio, tanggal: klTanggal(x, daftar), ucapan: ucapan, caption: inggris ? '*' + inggris.s + '*\n\n' + inggris.u + '\n\nWarm regards,\n*The Whole Team*' : '*' + sapa + '*\n\n_“' + q[0] + '”_ — ' + q[1] + '\n\n' + ucapan + KU_SALAM};
}

// ---------- Lukisan (kanvas 1080x1350) ----------
function klLukis(o, I) {
const W=1080,H=1350,P=Math.PI,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
let skala=1,bawah=0,seed=7,G=0;   // G: turunkan isi bawah agar tidak ada ruang kosong di atas kaki
if(!x.roundRect){x.roundRect=function(a,b,w,h,r){const q=Array.isArray(r)?r:[r,r,r,r];this.moveTo(a+q[0],b);this.arcTo(a+w,b,a+w,b+h,q[1]);this.arcTo(a+w,b+h,a,b+h,q[2]);this.arcTo(a,b+h,a,b,q[3]);this.arcTo(a,b,a+w,b,q[0]);this.closePath();};}
const T=(s,a,y,f,col,al='center',sp=0)=>{x.font=f;x.fillStyle=col;x.textAlign=al;x.textBaseline='alphabetic';x.letterSpacing=sp+'px';x.fillText(s,a,y);x.letterSpacing='0px';};
const wrap=(s,f,mw)=>{x.font=f;const o=[];let l='';for(const w of s.split(' ')){const t=l?l+' '+w:w;if(x.measureText(t).width>mw&&l){o.push(l);l=w;}else l=t;}o.push(l);return o;};
const P_=(s,a,y,f,col,mw,lh,al='center')=>{f=f.replace(/(\d+)px/,(m,n)=>Math.round(n*skala)+'px');lh=Math.round(lh*skala);const b=wrap(s,f,mw);b.forEach((l,i)=>T(l,a,y+i*lh,f,col,al));bawah=Math.max(bawah,y+(b.length-1)*lh);return y+b.length*lh;};
const grad=(x0,y0,x1,y1,st)=>{const g=x.createLinearGradient(x0,y0,x1,y1);st.forEach((q,i)=>g.addColorStop(q[0],q[1]));return g;};
const bg=f=>{x.fillStyle=f;x.fillRect(0,0,W,H);};
const dot=(a,y,r,col)=>{x.fillStyle=col;x.beginPath();x.arc(a,y,r,0,2*P);x.fill();};
const line=(a,y,c2,d,col,w=2)=>{x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(a,y);x.lineTo(c2,d);x.stroke();};
const star=(a,y,r,col,n=4,k=.22)=>{x.fillStyle=col;x.beginPath();for(let i=0;i<n*2;i++){const t=i*P/n-P/2,q=i%2?r*k:r;x.lineTo(a+q*Math.cos(t),y+q*Math.sin(t));}x.fill();};
const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
const grain=(al)=>{for(let i=0;i<14000;i++){x.fillStyle=R()>.5?`rgba(255,255,255,${al})`:`rgba(0,0,0,${al})`;x.fillRect(R()*W,R()*H,2,2);}};
const tint=(im,stops)=>{const o=document.createElement('canvas');o.width=im.width;o.height=im.height;const q=o.getContext('2d');q.drawImage(im,0,0);q.globalCompositeOperation='source-in';const g=q.createLinearGradient(0,0,im.width,im.height);stops.forEach(z=>g.addColorStop(z[0],z[1]));q.fillStyle=g;q.fillRect(0,0,o.width,o.height);return o;};
// footer: satu-satunya unsur yang sama di semua kartu
const footer=(fg,sub)=>{line(28,H-64,W-28,H-64,sub,1);x.save();   // WEB 1324: posisi dan ukuran logo dan tulisan sama dengan kartu pengingat
 pgKakiIsi(x,W,H,I.ik,{logo:I.logo,nama:o.perusahaan,departemen:o.departemen},{nama:fg,sub:sub,temps:fg,fontTemps:'800 30px Montserrat',ukuran:40});x.restore();};
const goat=(fill,det)=>{// kambing gaya guntingan kertas
 x.save();x.translate(385,775);x.scale(1.5,1.5);x.fillStyle=fill;
 x.fill(new Path2D('M-130 -148 C-95 -170 -40 -160 10 -166 C38 -170 50 -196 66 -226 C74 -246 90 -262 112 -262 C128 -262 140 -250 152 -238 L176 -222 C184 -214 178 -202 166 -201 C150 -200 134 -208 124 -212 C112 -200 112 -180 114 -160 C116 -132 108 -110 96 -98 L104 -40 L110 0 L86 0 L80 -38 L66 -88 L56 -82 L46 -38 L48 0 L24 0 L26 -44 L30 -90 C4 -82 -30 -82 -56 -94 L-72 -52 L-62 0 L-86 0 L-98 -52 L-106 -74 L-116 -42 L-114 0 L-138 0 L-140 -48 L-130 -90 C-142 -108 -140 -132 -130 -148 Z'));
 x.fill(new Path2D('M-128 -146 C-146 -154 -160 -172 -158 -196 C-148 -180 -132 -176 -114 -160 Z'));x.fill(new Path2D('M108 -258 C92 -300 40 -306 14 -278 C0 -262 2 -238 20 -230 C16 -250 30 -270 54 -272 C74 -274 90 -266 96 -250 Z'));x.fill(new Path2D('M90 -240 C72 -238 56 -226 52 -210 C70 -208 90 -218 100 -232 Z'));x.fill(new Path2D('M138 -204 C142 -184 138 -166 126 -150 C124 -172 118 -190 124 -212 Z'));
 dot(130,-236,5,det);x.strokeStyle=det;x.lineWidth=5;x.lineCap='round';['M-92 -124 C-112 -124 -112 -150 -90 -150 C-66 -150 -64 -114 -96 -108 C-126 -104 -132 -140 -114 -154','M52 -130 C70 -130 72 -152 56 -154 C38 -156 32 -128 56 -114 C80 -102 100 -128 92 -150','M-52 -124 C-28 -108 0 -108 24 -124'].forEach(d=>x.stroke(new Path2D(d)));x.restore();
 const api=(a,y,s,col)=>{x.save();x.translate(a,y);x.scale(s,s);x.fillStyle=col;x.fill(new Path2D('M0 0 C-34 -4 -44 -30 -30 -54 C-28 -36 -18 -32 -12 -34 C-22 -62 -6 -86 16 -100 C8 -72 24 -62 32 -46 C36 -54 36 -62 34 -70 C54 -50 56 -14 30 -2 C22 2 10 2 0 0 Z'));x.restore();};
 [[200,800,.8,'#e8792a'],[270,812,1.1,'#d5342b'],[360,820,.8,'#f2a62e'],[470,820,.9,'#e8792a'],[550,810,1.15,'#d5342b'],[620,795,.75,'#f2a62e']].forEach(a=>api(...a));
};
const ilus=()=>{const o=document.createElement('canvas');o.width=o.height=1000;const g=o.getContext('2d');const M='#4a1218',RD='#d3202a',CR='#f7f0df',SG='#a9b3a4';
const path=(d,f,s,w=3)=>{const p=new Path2D(d);if(f){g.fillStyle=f;g.fill(p);}if(s){g.strokeStyle=s;g.lineWidth=w;g.lineJoin=g.lineCap='round';g.stroke(p);}return p;};
// sinar
for(let i=0;i<70;i++){const t=Math.PI+i*Math.PI/69,r0=250+((i*37)%90),r1=r0+110+((i*53)%120);g.strokeStyle=i%3?'rgba(179,32,42,.5)':'rgba(168,122,60,.6)';g.lineWidth=2+i%2;g.beginPath();g.moveTo(520+r0*Math.cos(t),520+r0*Math.sin(t));g.lineTo(520+r1*Math.cos(t),520+r1*Math.sin(t));g.stroke();}
// awan berlapis
const awan=(list)=>list.forEach(([a,b,r])=>{g.fillStyle=CR;g.beginPath();g.arc(a,b,r,0,7);g.fill();g.strokeStyle='#8c8a78';g.lineWidth=2.5;g.stroke();for(let k=1;k<6;k++){g.strokeStyle=`rgba(125,140,122,${.7-k*.1})`;g.lineWidth=2;g.beginPath();g.arc(a,b,Math.max(4,r-k*7),.15*Math.PI,.85*Math.PI);g.stroke();}});
awan([[110,560,62],[175,610,78],[95,660,80],[250,665,72],[180,715,90],[330,720,70],[900,540,64],[830,600,80],[915,650,85],[755,665,72],[820,715,90],[670,725,70],[420,750,75],[580,750,75],[500,770,80]]);
// sayap
const bulu=(a,b,ang,len,w,col)=>{g.save();g.translate(a,b);g.rotate(ang);g.fillStyle=col;g.beginPath();g.moveTo(0,0);g.bezierCurveTo(len*.3,-w,len*.75,-w*.8,len,-2);g.bezierCurveTo(len*.7,w*.5,len*.3,w*.8,0,0);g.fill();g.strokeStyle=M;g.lineWidth=2.5;g.stroke();g.beginPath();g.moveTo(8,0);g.lineTo(len*.92,-2);g.stroke();g.restore();};
for(const m of [1,-1]){g.save();g.translate(500,0);g.scale(m,1);g.translate(-500,0);
 for(let i=0;i<11;i++)bulu(415,860,Math.PI+.02+i*.072,400-i*19,30,i%2?'#8d7f70':'#6d5750');
 for(let i=0;i<9;i++)bulu(420,868,Math.PI-.05+i*.08,270-i*15,24,i%2?'#d8cdb6':'#b9ab94');
 g.restore();}
// tiang dan bendera besar
g.strokeStyle=M;g.lineWidth=13;g.lineCap='round';g.beginPath();g.moveTo(145,235);g.lineTo(415,805);g.stroke();g.fillStyle=M;g.beginPath();g.arc(140,224,20,0,7);g.fill();
const red='M158 262 C300 225 380 250 480 180 C560 125 650 95 735 135 C745 185 775 215 830 232 C760 225 700 225 610 280 C500 350 370 320 242 440 Z';
const white='M242 440 C370 320 500 350 610 280 C700 225 760 225 830 232 C870 270 900 320 945 370 C850 320 790 320 700 385 C590 465 450 430 325 615 Z';
const lipat=(p,base,gel,terang)=>{g.save();const q=new Path2D(p);g.fillStyle=base;g.fill(q);g.clip(q);[[150,gel,0],[330,terang,1],[500,gel,0],[660,terang,1],[810,gel,0]].forEach(([a,c])=>{const gr=g.createLinearGradient(a-100,0,a+100,0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.5,c);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(a-100,0,200,700);});g.strokeStyle='rgba(60,20,20,.18)';g.lineWidth=1.5;for(let y=0;y<900;y+=9){g.beginPath();g.moveTo(100,y+120);g.bezierCurveTo(400,y-60,650,y+40,980,y-90);g.stroke();}g.restore();g.strokeStyle=M;g.lineWidth=3.5;g.stroke(q);};
lipat(red,RD,'rgba(70,0,10,.6)','rgba(255,110,90,.45)');lipat(white,CR,'rgba(90,110,90,.55)','rgba(255,255,255,.8)');
// jet
g.save();g.translate(770,500);g.rotate(-.55);const tr=g.createLinearGradient(-230,0,-60,0);tr.addColorStop(0,'rgba(211,32,42,0)');tr.addColorStop(1,'rgba(211,32,42,.55)');g.fillStyle=tr;g.beginPath();g.moveTo(-230,0);g.lineTo(-60,-9);g.lineTo(-60,9);g.fill();
path('M110 0 L40 -11 L20 -13 L-35 -62 L-52 -60 L-28 -14 L-55 -12 L-78 -34 L-90 -32 L-78 -6 L-78 6 L-90 32 L-78 34 L-55 12 L-28 14 L-52 60 L-35 62 L20 13 L40 11 Z',M);g.restore();
// bendera kecil
const kecil=(a,b,k,m=1)=>{g.save();g.translate(a,b);g.scale(k*m,k);g.strokeStyle=M;g.lineWidth=6;g.beginPath();g.moveTo(0,0);g.lineTo(0,120);g.stroke();path('M0 0 C30 -20 60 20 100 0 L100 32 C60 52 30 12 0 32 Z',RD,M,3);path('M0 32 C30 12 60 52 100 32 L100 64 C60 84 30 44 0 64 Z','#fffaf0',M,3);g.restore();};
kecil(265,690,.9,-1);kecil(735,690,.9);kecil(345,640,.7,-1);
// pejuang (siluet)
const orang=(a,b,k,pose)=>{g.save();g.translate(a,b);g.scale(k,k);g.fillStyle=g.strokeStyle=M;g.lineCap='round';g.lineJoin='round';const L=(pts,w)=>{g.lineWidth=w;g.beginPath();pts.forEach(([p,q],i)=>i?g.lineTo(p,q):g.moveTo(p,q));g.stroke();};
 g.beginPath();g.arc(0,-150,17,0,7);g.fill();path('M-20 -158 C-10 -178 16 -176 20 -158 Z',M);g.fillStyle=RD;g.fillRect(-17,-158,34,7);g.fillStyle=M;path('M-24 -130 L24 -130 L16 -62 L-16 -62 Z',M,M,8);L([[-10,-64],[-20,-30],[-24,0]],17);L([[10,-64],[18,-32],[28,0]],17);
 if(pose==='angkat'){L([[18,-124],[46,-160],[62,-196]],13);L([[-18,-124],[-48,-100],[-62,-72]],13);L([[62,-270],[62,-150]],6);}
 else if(pose==='bambu'){L([[20,-122],[38,-92],[24,-80]],12);L([[-20,-122],[-34,-92],[-12,-84]],12);L([[-52,-40],[46,-214]],7);}
 else{L([[20,-122],[42,-150],[40,-185]],12);L([[-20,-122],[-36,-88],[-34,-66]],12);L([[40,-245],[40,-120]],7);}
 g.restore();};
orang(330,815,.72,'bambu');orang(670,815,.72,'tegak');orang(402,825,.88,'tegak');orang(600,825,.88,'bambu');orang(505,838,1.12,'angkat');
path('M262 872 L292 842 L318 846 L345 818 L385 826 L420 806 L470 822 L505 808 L545 826 L590 808 L625 828 L668 816 L690 846 L716 844 L742 874 C620 852 390 852 262 872 Z','#9a7b5c',M,3);['M345 818 L362 850 L348 866','M420 806 L446 842 L478 854','M545 826 L532 850 L560 866','M625 828 L604 848 L622 864','M690 846 L660 862'].forEach(d=>path(d,null,'#6b4f38',3));path('M345 818 L385 826 L420 806 L446 842 L400 856 L362 850 Z','#b89a78');path('M545 826 L590 808 L625 828 L604 848 L560 850 Z','#b89a78');
// pita merah putih
const pita=(dy,col)=>path(`M150 ${850+dy} C240 ${800+dy} 290 ${930+dy} 385 ${882+dy} C450 ${842+dy} 550 ${842+dy} 615 ${882+dy} C710 ${930+dy} 760 ${800+dy} 850 ${850+dy} L838 ${884+dy} C760 ${844+dy} 710 ${968+dy} 605 ${918+dy} C545 ${882+dy} 455 ${882+dy} 395 ${918+dy} C290 ${968+dy} 240 ${844+dy} 162 ${884+dy} Z`,col,M,3);
pita(0,RD);pita(34,'#fffaf0');
for(const [a,b,r] of [[130,905,9],[190,945,7],[880,900,9],[810,950,8],[270,968,6],[725,972,6],[90,480,8],[935,460,8]]){g.fillStyle=RD;g.beginPath();g.ellipse(a,b,r*1.6,r,a,0,7);g.fill();}
return o;};
const old15=()=>{bg('#f3eadb');grain(.04);
 x.fillStyle='#c4161c';x.beginPath();x.moveTo(0,0);x.lineTo(W,0);x.lineTo(W,120);x.lineTo(0,210);x.fill();
 T(String(o.th-1945),1045,640,'400 620px Anton','rgba(196,22,28,.12)','right');
 T('DIRGAHAYU',70,112,'600 34px Montserrat','#fff','left',18);
 T('REPUBLIK',64,400,'400 200px Anton','#c4161c','left',2);T('INDONESIA',66,575,'400 186px Anton','#1b1512','left',2);
 x.fillStyle='#c4161c';x.fillRect(70,610,120,10);T('ke-'+(o.th-1945)+'  ·  '+d[1],210,624,'700 30px "DM Sans"','#1b1512','left',1);
 x.drawImage(ilus(),425,570,650,650);
 let y=P_('“'+o.q[0]+'”',70,740,'500 italic 38px "Cormorant Garamond"','#8d1015',370,46,'left');
 T(o.q[1],70,y+4,'700 18px "DM Sans"','#a8781d','left',2);
 P_(o.ucapan,70,y+68,'400 27px "DM Sans"','#1b1512',340,40,'left');
 footer('#1b1512','rgba(27,21,18,.6)');};
// kartu tambahan + versi terang
const IV='#f8f2e6';
const center=(q,src,uc,y,qc,uccol,mw=840,al='center',a=540)=>{let e=P_('“'+q+'”',a,y,'500 italic 32px "Cormorant Garamond"',qc,mw,39,al);T(src,a,e+2,'700 18px "DM Sans"','#a8781d',al,2);return P_(uc,a,e+50,'400 26px "DM Sans"',uccol,mw,37,al);};
const kambing=(px,by,k,m,bulu)=>{x.save();x.translate(px,by);x.scale(k*m,k);[-70,-35,35,70].forEach(a=>{x.fillStyle=bulu;x.fillRect(a-9,-70,18,66);x.fillStyle='#4a3424';x.fillRect(a-10,-14,20,14);});x.fillStyle=bulu;x.beginPath();x.ellipse(0,-98,100,56,0,0,2*P);x.fill();const pl=(p,c)=>{x.fillStyle=c;x.beginPath();p.forEach(([a,b])=>x.lineTo(a,b));x.fill();};pl([[-92,-118],[-128,-150],[-98,-95]],bulu);pl([[52,-120],[88,-188],[128,-170],[96,-92]],bulu);x.beginPath();x.ellipse(120,-184,44,32,.35,0,2*P);x.fill();x.fillStyle='#e8cdb0';x.beginPath();x.ellipse(150,-170,22,17,.35,0,2*P);x.fill();x.fillStyle=bulu;x.beginPath();x.ellipse(82,-188,30,11,-.35,0,2*P);x.fill();x.strokeStyle='#8a6232';x.lineWidth=11;x.lineCap='round';x.beginPath();x.moveTo(110,-212);x.quadraticCurveTo(100,-258,62,-246);x.stroke();pl([[136,-154],[156,-154],[140,-112]],'#d9cbb0');dot(128,-192,6,'#2a1a10');dot(164,-170,3.5,'#2a1a10');x.restore();};
const blob=(pts,col)=>{x.fillStyle=col;x.beginPath();x.moveTo(0,H);x.lineTo(...pts[0]);for(let i=1;i<pts.length;i+=3)x.bezierCurveTo(...pts[i],...pts[i+1],...pts[i+2]);x.lineTo(W,H);x.fill();};
const masjid=(base,col,list)=>{x.fillStyle=col;list.forEach(([a,r,m])=>{x.beginPath();x.moveTo(a-r,base);x.bezierCurveTo(a-r*1.15,base-r*.9,a-r*.2,base-r*1.05,a,base-r*1.45);x.bezierCurveTo(a+r*.2,base-r*1.05,a+r*1.15,base-r*.9,a+r,base);x.fill();line(a,base-r*1.4,a,base-r*1.75,col,4);if(m){x.fillStyle=col;x.fillRect(a+r+18,base-r*2,14,r*2);x.beginPath();x.moveTo(a+r+12,base-r*2);x.lineTo(a+r+25,base-r*2.45);x.lineTo(a+r+38,base-r*2);x.fill();}});};
const FT=(c='#1d2433')=>footer(c,c+'99');
const more={
'01-tahun-baru'(d,q,s){bg(IV);grain(.03);
 for(const [a,y,r,col] of [[900,240,230,'#c8922b'],[130,590,170,'#e0604f'],[950,760,130,'#3b6fd0']]){for(let i=0;i<60;i++){const t=i*2*P/60,r0=r*(.25+R()*.35),r1=r*(.7+R()*.3);line(a+r0*Math.cos(t),y+r0*Math.sin(t),a+r1*Math.cos(t),y+r1*Math.sin(t),col+'99',2);dot(a+r1*Math.cos(t),y+r1*Math.sin(t),3,col);}}
 T(String(o.th).slice(0,2),70,520,'900 500px "Playfair Display"','#17235a','left',-14);T(String(o.th).slice(2),1020,825,'900 500px "Playfair Display"',grad(560,500,1000,900,[[0,'#e3bd5c'],[.5,'#a9781f'],[1,'#d4a845']]),'right',-14);
 T('Selamat',820,240,'400 116px "Great Vibes"','#17235a');T('TAHUN BARU',820,305,'800 34px Montserrat','#a9781f','center',12);
 T('HAPPY',80,680+G/2,'800 42px Montserrat','#17235a','left',10);T('NEW YEAR',80,734+G/2,'800 42px Montserrat','#17235a','left',10);line(80,766+G/2,340,766+G/2,'#c8922b',4);T(d[1],80,810+G/2,'400 26px "DM Sans"','#5a6079','left');
 center(q,s,d[4],958+G,'#6b4d0f','#1d2433',890);FT();},
'02-isra-miraj'(d,q,s){bg(grad(0,0,0,H,[[0,'#cfe0f5'],[.4,'#eef2fa'],[.7,'#fbeede'],[.9,'#f6cfa8']]));
 for(let i=0;i<70;i++)star(R()*W,R()*620,3+R()*8,'rgba(201,154,53,.55)');
 const B=t=>{const u=1-t;return[u*u*u*1000+3*u*u*t*1070+3*u*t*t*1020+t*t*t*780,u*u*u*1190+3*u*u*t*800+3*u*t*t*300+t*t*t*85];};for(let i=0;i<140;i++){const [a,y]=B(i/140),[e,f]=B((i+1)/140);line(a,y,e,f,`rgba(176,124,30,${.05+.7*i/140})`,1+i/28);}star(780,85,46,'#b07c1e',4,.14);
 x.save();x.shadowColor='rgba(255,255,255,.9)';x.shadowBlur=40;const m=tint(I.muh,[[0,'#7d5609'],[.35,'#b88a1d'],[.6,'#8f660b'],[1,'#7d5609']]);x.drawImage(m,270,160,520,520*m.height/m.width);x.restore();
 T('MEMPERINGATI',540,745+G/2,'800 26px Montserrat','#a9781f','center',14);T('Isra Mi’raj',540,850+G/2,'900 104px "Playfair Display"','#14305c');T(d[1],540,897+G/2,'400 24px "DM Sans"','#4a5573','center',3);
 center(q,s,d[4],945+G,'#14305c','#1d2433',800);masjid(1280,'#2c4470',[[130,34,1],[330,26,0],[890,38,1],[975,30,0]]);x.fillStyle='#2c4470';x.fillRect(0,1278,W,8);x.fillStyle=IV;x.fillRect(0,1286,W,64);FT();},
'03-imlek'(d,q,s){bg('#fbf0e2');grain(.025);x.strokeStyle='rgba(184,20,28,.09)';x.lineWidth=2;for(let j=0;j<22;j++)for(let i=0;i<13;i++){const a=i*100+(j%2)*50,y=j*62;for(const r of [48,34,20]){x.beginPath();x.arc(a,y,r,P,0);x.stroke();}}
 const gold=grad(80,200,760,900,[[0,'#f6d27a'],[.4,'#b9831f'],[.65,'#e8bd58'],[1,'#8f5f0c']]);
 x.save();x.translate(0,-30);dot(410,545,345,grad(100,200,700,900,[[0,'#d62f30'],[1,'#8e0f16']]));x.strokeStyle=gold;x.lineWidth=14;x.beginPath();x.arc(410,545,368,0,2*P);x.stroke();x.lineWidth=2;x.beginPath();x.arc(410,545,392,0,2*P);x.stroke();
 if(o.shio===7)goat(gold,'#8e0f16');else T(SHIO_HURUF[o.shio],410,690,'700 390px "Noto Serif SC","Songti SC",serif',gold);
 x.restore();
 ['恭','喜','发','财'].forEach((c,i)=>T(c,940,270+i*165,'700 130px "Noto Serif SC","Songti SC",serif','#b3141c'));
 T('Gong Xi Fa Cai',70,1018+G/2,'900 italic 92px "Playfair Display"','#a80f18','left');T('TAHUN BARU IMLEK '+(o.th+551)+'  ·  '+d[1].toUpperCase(),74,1064+G/2,'600 22px Montserrat','#6d3a10','left',3);
 let y=P_('“'+q+'” ('+(o.kustom?s:'Daxue')+')',74,1118+G,'500 italic 29px "Cormorant Garamond"','#8f5f0c',930,36,'left');P_(d[4],74,y+22,'400 25px "DM Sans"','#2a1a14',930,34,'left');FT('#5a1a12');},
'04-nyepi'(d,q,s){bg('#f1eef7');grain(.02);x.strokeStyle='rgba(74,63,122,.16)';x.lineWidth=1.5;for(let r=60;r<900;r+=52){x.beginPath();x.arc(540,470,r,0,2*P);x.stroke();}
 dot(540,470,190,grad(0,280,0,660,[[0,'#f7d98a'],[1,'#f3b28c']]));
 const gate=m=>{x.save();x.translate(540,0);x.scale(m,1);x.fillStyle='#3d3466';const G=28;[[720,190],[650,160],[570,128],[490,100],[415,72],[345,48]].forEach(([y,w],k,A)=>{const top=k<A.length-1?A[k+1][0]:290;x.fillRect(G,top,w,y-top);x.beginPath();x.moveTo(G,top+4);x.lineTo(G+w+20,top+4);x.lineTo(G+w-6,top-14);x.lineTo(G,top-14);x.fill();});x.beginPath();x.moveTo(G,292);x.lineTo(G+34,292);x.lineTo(G,225);x.fill();x.restore();};gate(1);gate(-1);x.fillStyle='#3d3466';x.fillRect(260,718,560,8);
 T('SELAMAT HARI RAYA',540,815+G/2,'600 24px Montserrat','#6a5f96','center',12);T('NYEPI',560,935+G/2,'700 130px Cinzel','#2c2450','center',40);T(d[1]+'  ·  Tahun Baru Saka '+(o.th-78),540,980+G/2,'400 24px "DM Sans"','#6a5f96','center',2);
 center(q,s,d[4],1035+G,'#3d3466','#241f38',820);FT('#241f38');},
'05-idul-fitri'(d,q,s){bg('#fbf5e6');grain(.03);
 const arch=(a,y,w,h)=>{x.beginPath();x.moveTo(a,y+h);x.lineTo(a,y+w*.55);x.bezierCurveTo(a,y+w*.2,a+w*.33,y+w*.19,a+w/2,y);x.bezierCurveTo(a+w*.67,y+w*.19,a+w,y+w*.2,a+w,y+w*.55);x.lineTo(a+w,y+h);x.closePath();};
 x.save();x.translate(0,G*.6);   // gambar ikut turun
 x.save();arch(150,70,780,830);x.fillStyle=grad(0,70,0,900,[[0,'#bfe3d2'],[.6,'#e8f3e2'],[1,'#f8dfa0']]);x.fill();x.clip();
 for(let i=0;i<60;i++)star(150+R()*780,90+R()*440,3+R()*9,'rgba(255,255,255,.95)');dot(690,285,70,'#e3a92a');dot(720,262,64,'#cbe8d8');
 [[250,880,70],[390,900,110],[560,880,62],[730,900,125],[880,890,64]].forEach(([a,y,r])=>{x.fillStyle='#2f8066';x.beginPath();x.arc(a,y-r*.4,r,P,0);x.fill();x.fillRect(a-r,y-r*.4,r*2,120);line(a,y-r*1.4,a,y-r*1.75,'#2f8066',5);});x.fillStyle='#2f8066';x.fillRect(150,850,780,60);x.restore();
 arch(132,45,816,872);x.strokeStyle='#b8862b';x.lineWidth=3;x.stroke();
 const ketupat=(a,len,z)=>{line(a,-200,a,len,'#b8862b',2.5);x.save();x.translate(a,len+z*.72);x.rotate(P/4);x.shadowColor='rgba(0,0,0,.22)';x.shadowBlur=18;x.fillStyle='#d9b04a';x.fillRect(-z/2,-z/2,z,z);x.shadowBlur=0;const q2=z/4;for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?'#efd079':'#8da53a';x.fillRect(-z/2+i*q2+2,-z/2+j*q2+2,q2-4,q2-4);}x.restore();x.strokeStyle='#b8942f';x.lineWidth=6;[[-18,60],[14,72]].forEach(([e,l])=>{x.beginPath();x.moveTo(a,len+z*1.4);x.quadraticCurveTo(a+e*.4,len+z*1.4+30,a+e,len+z*1.4+l);x.stroke();});};
 ketupat(105,330,100);ketupat(215,190,70);ketupat(975,430,84);
 T('Selamat Hari Raya',540,470,'400 76px "Great Vibes"','#8a5f0c');T('IDUL FITRI',540,590,'700 104px Cinzel','#0d4a3c','center',4);T(d[1]+(o.h?'  ·  '+o.h+' H':''),540,645,'400 25px "DM Sans"','#245a48','center',3);x.restore();
 center(q,s,d[4],975+G,'#0d4a3c','#243a34',870);FT('#0d4a3c');},
'06-jumat-agung'(d,q,s){bg('#efe8df');grain(.05);
 let g=x.createRadialGradient(330,390,0,330,390,600);g.addColorStop(0,'#fffaf0');g.addColorStop(1,'rgba(255,250,240,0)');bg(g);
 x.fillStyle='#5a2f3f';x.fillRect(296,0,68,1286);x.fillRect(0,356,W,68);
 T('SELAMAT MEMPERINGATI',420,520+G/2,'600 22px Montserrat','#8a5a68','left',8);T('Jumat',416,660+G/2,'900 150px "Playfair Display"','#3a1c28','left');T('Agung',416,800+G/2,'900 italic 150px "Playfair Display"','#5a2f3f','left');T(d[1],422,855+G/2,'400 26px "DM Sans"','#8a5a68','left',3);
 T('WAFAT YESUS KRISTUS',1010,320,'600 20px Montserrat','#5a2f3f','right',6);
 center(q,s,d[4],930+G,'#5a2f3f','#2a1a20',610,'left',420);FT('#3a1c28');},
'07-paskah'(d,q,s){bg(grad(0,0,0,H,[[0,'#dff0f2'],[.55,'#fff6da'],[1,'#fbe1c4']]));
 for(let i=0;i<28;i++){const t=P+i*P/27;x.fillStyle=i%2?'rgba(246,196,73,.20)':'rgba(255,255,255,.35)';x.beginPath();x.moveTo(540,640);x.arc(540,640,900,t,t+P/27);x.fill();}
 x.fillStyle='#8f7d70';x.beginPath();x.arc(540,560,250,P,0);x.lineTo(790,720);x.lineTo(290,720);x.fill();x.fillStyle=grad(0,380,0,720,[[0,'#fffdf2'],[1,'#ffd97a']]);x.beginPath();x.arc(540,560,165,P,0);x.lineTo(705,720);x.lineTo(375,720);x.fill();dot(810,640,108,'#a8968a');dot(810,640,70,'#b9a89c');
 x.fillStyle='#8a5a2b';x.fillRect(531,455,18,120);x.fillRect(500,488,80,18);
 blob([[0,720],[300,680],[700,770],[1080,700]],'#8fbf8a');for(let i=0;i<46;i++){const a=R()*W,y=745+R()*40;for(let k=0;k<5;k++)dot(a+7*Math.cos(k*1.26),y+7*Math.sin(k*1.26),5,['#fff','#f7a8a0','#c9b4ef'][i%3]);dot(a,y,4,'#f4c02e');}
 x.fillStyle=IV;x.fillRect(0,800,W,550);T('Selamat',540,880+G/3,'400 90px "Great Vibes"','#2f6f76');T('PASKAH',540,985+G/3,'700 112px Cinzel','#1f4f56','center',12);T(d[1],540,1025+G/3,'400 23px "DM Sans"','#5c7a7d','center',3);
 let y=P_('“'+q+'” ('+s+')',540,1085+G*.7,'500 italic 29px "Cormorant Garamond"','#7a5a10',900,35);P_(d[4],540,y+22+G*.3/2,'400 25px "DM Sans"','#1d2b2e',880,34);FT('#1f4f56');},
'08-hari-buruh'(d,q,s){bg('#f6efdf');grain(.04);
 x.fillStyle='#f2b51d';x.beginPath();x.moveTo(420,0);x.lineTo(W,0);x.lineTo(W,720);x.fill();
 const gear=(a,y,r,col,n)=>{x.fillStyle=col;x.save();x.translate(a,y);for(let i=0;i<n;i++){x.rotate(2*P/n);x.fillRect(-r*.13,-r*1.18,r*.26,r*.3);}x.beginPath();x.arc(0,0,r,0,2*P);x.arc(0,0,r*.45,0,2*P,true);x.fill('evenodd');x.restore();};
 gear(965,175,250,'#163a63',14);gear(690,70,110,'#d9482b',10);gear(1020,520,105,'#fff6df',10);
 T('SELAMAT',70,330,'600 34px Montserrat','#163a63','left',14);T('HARI',62,520,'400 210px Anton','#163a63','left');T('BURUH',62,745,'400 250px Anton','#d9482b','left');
 x.fillStyle='#163a63';x.fillRect(70,785+G/2,940,64);T('INTERNASIONAL',92,830+G/2,'800 34px Montserrat','#fff','left',16);T('1.5.'+o.th,988,830+G/2,'800 34px Montserrat','#f2b51d','right',4);
 center(q,s,d[4],925+G,'#163a63','#1d2433',900,'left',70);FT('#163a63');},
'09-kenaikan'(d,q,s){bg(grad(0,0,0,H,[[0,'#fffdf4'],[.5,'#dcecfb'],[1,'#b9d4f2']]));
 for(let i=-6;i<=6;i++){x.fillStyle=`rgba(247,204,96,${i%2?.16:.30})`;x.beginPath();x.moveTo(540,-60);x.lineTo(540+i*105-30,900);x.lineTo(540+i*105+30,900);x.fill();}
 let g=x.createRadialGradient(540,200,0,540,200,380);g.addColorStop(0,'#fff');g.addColorStop(1,'rgba(255,255,255,0)');bg(g);
 x.fillStyle='#a8741c';x.fillRect(526,95,28,230);x.fillRect(470,150,140,26);
 x.save();x.translate(0,G*.7);   // gambar ikut turun
 const awan=(a,y,k,col)=>{x.fillStyle=col;[[0,0,90],[-100,30,70],[100,28,75],[-45,-35,70],[55,-30,62],[-170,55,48],[170,55,48]].forEach(([p,o,r])=>dot(a+p*k,y+o*k,r*k,col));};
 awan(230,520,1,'rgba(255,255,255,.85)');awan(870,450,.8,'rgba(255,255,255,.8)');awan(150,780,1.4,'#fff');awan(930,760,1.5,'#fff');awan(540,840,2,'#fff');x.fillStyle='#fff';x.fillRect(0,860,W,100);
 T('SELAMAT MEMPERINGATI',540,420,'600 24px Montserrat','#4a6a96','center',10);T('Kenaikan',540,560,'900 italic 150px "Playfair Display"','#17396b');T('YESUS KRISTUS',540,645,'700 62px Cinzel','#17396b','center',8);T(d[1],540,700,'400 25px "DM Sans"','#4a6a96','center',3);
 x.fillStyle=IV;x.fillRect(0,930,W,420);x.restore();center(q,s,d[4],985+G,'#8a5f0c','#1d2b44',860);FT('#17396b');},
'10-idul-adha'(d,q,s){bg(grad(0,0,0,820,[[0,'#fbf3dd'],[1,'#f3d9a4']]));
 dot(860,240,120,'#e0a32e');dot(905,205,108,'#f9ebc6');
 T('Selamat Hari Raya',70,170,'400 72px "Great Vibes"','#7a5514','left');T('IDUL',66,310,'700 150px Cinzel','#2f4a22','left');T('ADHA',66,450,'700 150px Cinzel','#4d6b3a','left');T(d[1]+(o.h?'  ·  10 Dzulhijjah '+o.h+' H':''),72,505,'400 25px "DM Sans"','#6a5a30','left',2);
 x.save();x.translate(0,G*.7);   // gambar ikut turun
 blob([[0,690],[260,560],[520,720],[1080,590]],'#c9b56a');masjid(650,'#3f5c30',[[730,44,1],[830,85,0],[950,44,1]]);x.fillStyle='#3f5c30';x.fillRect(680,645,330,40);
 blob([[0,720],[300,660],[700,800],[1080,700]],'#8ea257');blob([[0,800],[350,760],[700,860],[1080,790]],'#647d3c');
 kambing(290,830,1.25,1,'#fffaf0');kambing(820,850,1,-1,'#b9834f');
 x.fillStyle=IV;x.fillRect(0,880,W,470);x.restore();center(q,s,d[4],940+G,'#3f5c30','#232b18',900);FT('#2f4a22');},
'11-waisak'(d,q,s){bg('#fbf1dc');grain(.03);
 let g=x.createRadialGradient(540,330,0,540,330,430);g.addColorStop(0,'#ffe6a0');g.addColorStop(1,'rgba(255,230,160,0)');bg(g);dot(540,330,230,'#fdf8e8');x.strokeStyle='#c9962f';x.lineWidth=2;for(const r of [252,268]){x.beginPath();x.arc(540,330,r,0,2*P);x.stroke();}
 T('SELAMAT HARI RAYA',540,270,'600 22px Montserrat','#8a5a1e','center',9);T('Waisak',540,380,'900 italic 110px "Playfair Display"','#6a3f0c');T((o.th+544)+' BE  ·  '+d[1],540,430,'400 23px "DM Sans"','#8a5a1e','center',1);
 const petal=(rot,len,w,col)=>{x.save();x.translate(540,830);x.rotate(rot);x.fillStyle=grad(0,0,0,-len,[[0,'#fbe0e4'],[1,col]]);x.beginPath();x.moveTo(0,0);x.bezierCurveTo(-w,-len*.3,-w*.6,-len*.8,0,-len);x.bezierCurveTo(w*.6,-len*.8,w,-len*.3,0,0);x.fill();x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=3;x.stroke();x.restore();};
 [[-1.35,330,80],[1.35,330,80],[-.95,340,100],[.95,340,100],[-.5,330,110],[.5,330,110],[0,300,115]].forEach(([r,l,w])=>petal(r,l,w,'#d9648c'));[[-1.1,200,70],[1.1,200,70],[-.4,190,80],[.4,190,80]].forEach(([r,l,w])=>petal(r,l,w,'#e88aa9'));
 for(let i=0;i<5;i++){x.strokeStyle=`rgba(47,127,110,${.55-i*.09})`;x.lineWidth=3;x.beginPath();x.ellipse(540,845,220+i*90,14+i*9,0,0,P);x.stroke();}
 center(q,s,d[4],940+G,'#8a3a58','#2e2010',860);FT('#5a3608');},
'12-pancasila'(d,q,s){bg('#fbf7ef');grain(.03);
 x.fillStyle='#b81d24';x.fillRect(0,0,W,430+G*.5);for(let i=0;i<48;i++){const t=i*2*P/48;x.fillStyle='rgba(255,215,120,.13)';x.beginPath();x.moveTo(540,430+G*.5);x.arc(540,430+G*.5,760,t,t+P/48);x.fill();}x.fillStyle='#fbf7ef';x.fillRect(0,430+G*.5,W,920);
 T('SELAMAT HARI LAHIR',540,130+G*.25,'600 28px Montserrat','#ffe2a8','center',12);T('PANCASILA',540,260+G*.25,'700 118px Cinzel','#fff','center',8);T('1 Juni 1945 – 1 Juni '+o.th,540,315+G*.25,'400 25px "DM Sans"','#ffe2a8','center',3);
 x.save();x.translate(0,G*.65);dot(540,600,232,'#fff');x.strokeStyle='#c9962f';x.lineWidth=5;x.beginPath();x.arc(540,600,232,0,2*P);x.stroke();const gh=400,gw=gh*I.gar.width/I.gar.height;x.drawImage(I.gar,540-gw/2,400,gw,gh);x.restore();
 center(q,s,d[4],905+G,'#8d1015','#2a1612',880);FT('#5a1014');},
'13-tahun-baru-islam'(d,q,s){bg(grad(0,0,0,H,[[0,'#e2f1ee'],[.6,'#fbf0d8'],[1,'#f3d9a4']]));
 for(let i=0;i<34;i++)star(640+R()*420,30+R()*400,3+R()*8,'rgba(31,107,107,.45)',8,.55);
 dot(800,250,150,'#d9a02c');dot(862,212,138,'#e6f1e9');

 T('Selamat',80,190,'400 92px "Great Vibes"','#135252','left');T('TAHUN BARU',76,330,'800 66px Montserrat','#135252','left',4);T('ISLAM',72,480,'700 140px Cinzel','#a9781f','left',8);T((o.h?'1 Muharram '+o.h+' H  ·  ':'')+d[1],80,535,'400 25px "DM Sans"','#2f5f5a','left',1);
 x.save();x.translate(0,G*.7);   // gambar ikut turun
 blob([[0,720],[300,600],[520,820],[1080,640]],'#e6bd6e');blob([[0,760],[280,880],[700,640],[1080,790]],'#d29a4a');
 const unta=(a,y,k)=>{x.save();x.translate(a,y);x.scale(k,k);x.fillStyle='#4a3a20';x.fill(new Path2D('M0 0 L6 -46 L2 -70 C-6 -92 22 -104 40 -90 C48 -124 82 -124 92 -90 C104 -86 112 -88 118 -100 L128 -130 C130 -144 148 -146 156 -138 L168 -130 L156 -122 L144 -124 L138 -100 C134 -76 122 -64 108 -60 L112 0 L104 0 L96 -50 L88 0 L80 0 L82 -54 C62 -48 44 -48 30 -56 L26 0 L18 0 L18 -48 L8 0 Z'));x.restore();};unta(560,735,.95);unta(720,718,.75);unta(850,722,.62);
 x.fillStyle=IV;x.fillRect(0,880,W,470);x.restore();center(q,s,d[4],940+G,'#135252','#14282a',870);FT('#135252');},
'14-maulid'(d,q,s){bg('#f7f3e4');grain(.025);
 x.save();x.beginPath();x.rect(0,0,W,520);x.clip();x.fillStyle='#1f6b4a';x.fillRect(0,0,W,520);x.strokeStyle='rgba(246,214,140,.45)';x.lineWidth=2;for(let j=0;j<6;j++)for(let i=0;i<10;i++){const a=i*120,y=j*120;for(const rot of [0,P/4]){x.save();x.translate(a,y);x.rotate(rot);x.strokeRect(-42,-42,84,84);x.restore();}}x.restore();
 dot(540,520,300,'#f7f3e4');x.strokeStyle='#c9962f';x.lineWidth=3;x.beginPath();x.arc(540,520,278,0,2*P);x.stroke();
 const m=tint(I.muh,[[0,'#7d5609'],[.35,'#b88a1d'],[.6,'#8f660b'],[1,'#7d5609']]);x.drawImage(m,325,300,430,430*m.height/m.width);
 T('Memperingati',540,885+G/3,'400 66px "Great Vibes"','#1f6b4a');T('MAULID NABI',540,970+G/3,'700 80px Cinzel','#123f2b','center',6);T((o.h?'12 Rabiul Awal '+o.h+' H  ·  ':'')+d[1],540,1012+G/3,'400 23px "DM Sans"','#4f6a58','center',2);
 let y=P_('“'+q+'” ('+s+')',540,1070+G*.7,'500 italic 29px "Cormorant Garamond"','#8a5f0c',900,35);P_(d[4],540,y+22+G*.15,'400 25px "DM Sans"','#14261c',880,34);FT('#123f2b');},
'15-kemerdekaan'(){old15();},
'16-natal'(d,q,s){bg('#faf4ea');grain(.03);
 const daun=(ox,oy,m,len,ang)=>{x.save();x.translate(ox,oy);x.scale(m,1);x.rotate(ang);line(0,0,len,0,'#6b4a2a',7);for(let i=0;i<len;i+=13){line(i,0,i+38,-48+R()*14,['#1f5f45','#2f7d55','#174833'][i%3],5);line(i,0,i+38,48-R()*14,['#1f5f45','#2f7d55','#174833'][(i+1)%3],5);}x.restore();};
 daun(-20,30,1,430,.22);daun(1100,30,1,430,.22);daun(-20,10,1,250,.7);daun(1100,10,1,250,.7);
 const bola=(a,len,r,col)=>{line(a,0,a,len,'#b8862b',2);x.fillStyle='#b8862b';x.fillRect(a-13,len,26,20);x.shadowColor='rgba(0,0,0,.25)';x.shadowBlur=22;let g=x.createRadialGradient(a-r*.35,len+20+r*.6,4,a,len+20+r,r);g.addColorStop(0,'#fff6');g.addColorStop(.15,col);g.addColorStop(1,col);dot(a,len+20+r,r,col);x.shadowBlur=0;dot(a-r*.38,len+20+r*.6,r*.16,'rgba(255,255,255,.7)');};
 bola(200,210,66,'#b3202a');bola(330,120,42,'#c9962f');bola(880,240,78,'#1f5f45');bola(750,130,46,'#b3202a');bola(980,90,34,'#c9962f');
 star(540,330,70,'#c9962f',8,.4);
 T('Selamat Hari',540,570+G/3,'400 92px "Great Vibes"','#1f5f45');T('Natal',540,765+G/3,'900 italic 230px "Playfair Display"','#a81c26');T(d[1],540,830+G/3,'400 27px "DM Sans"','#5a6a5c','center',5);line(420,862+G/3,660,862+G/3,'#c9962f',3);
 center(q,s,d[4],925+G,'#1f5f45','#1d2a22',880);FT('#174833');},
'17-isra-miraj-1449'(d,q,s){bg('#f6f1e6');grain(.025);
 x.fillStyle=grad(560,0,1080,900,[[0,'#dbe6f7'],[1,'#f3d9c0']]);x.beginPath();x.roundRect(560,60,460,1226,[230,230,0,0]);x.fill();
 for(let i=0;i<40;i++)star(580+R()*420,150+R()*700,3+R()*7,'rgba(176,124,30,.6)');
 const B=t=>[790+Math.sin(t*P*2.2)*110*(1-t),1080-t*880];for(let i=0;i<120;i++){const [a,y]=B(i/120),[e,f]=B((i+1)/120);line(a,y,e,f,`rgba(176,124,30,${.1+.7*i/120})`,1+i/24);}star(790,190,48,'#b07c1e',4,.14);
 masjid(1280,'#2c4470',[[700,48,1],[880,66,0]]);x.fillStyle='#2c4470';x.fillRect(560,1278,460,8);
 const m=tint(I.muh,[[0,'#7d5609'],[.35,'#b88a1d'],[.6,'#8f660b'],[1,'#7d5609']]);x.drawImage(m,70,110,420,420*m.height/m.width);
 T('MEMPERINGATI',72,615+G/2,'800 24px Montserrat','#a9781f','left',10);T('Isra',68,730+G/2,'900 130px "Playfair Display"','#14305c','left');T('Mi’raj',68,850+G/2,'900 italic 130px "Playfair Display"','#14305c','left');T(d[1],74,900+G/2,'400 24px "DM Sans"','#4a5573','left',3);
 x.fillStyle='rgba(246,241,230,.0)';let y=P_('“'+q+'” ('+s+')',72,960+G,'500 italic 27px "Cormorant Garamond"','#14305c',450,33,'left');P_(d[4],72,y+20,'400 23px "DM Sans"','#1d2433',450,32,'left');FT();},
'18-libur-lain'(d,q,s){bg('#fbf2df');grain(.035);
 [['#f9d67a',330],['#f4a94f',270],['#ec7d4f',210],['#d9534a',150]].forEach(([c,r])=>{x.fillStyle=c;x.beginPath();x.arc(540,640,r,P,0);x.fill();});
 [['#7cc3c2',640],['#4aa3ad',700],['#2f7f8f',760]].forEach(([c,y],i)=>{x.fillStyle=c;x.beginPath();x.moveTo(0,y);for(let a=0;a<=W;a+=180)x.quadraticCurveTo(a+45,y-28,a+90,y),x.quadraticCurveTo(a+135,y+28,a+180,y);x.lineTo(W,860);x.lineTo(0,860);x.fill();});
 T('Selamat',540,130,'400 90px "Great Vibes"','#1f5a66');T('HARI LIBUR',540,300,'400 130px Anton','#1f5a66','center',8);x.font='700 27px "DM Sans"';P_(o.nama+'  ·  '+d[1],540,352,'700 27px "DM Sans"','#1f5a66',900,36);
 x.fillStyle='#fbf2df';x.fillRect(0,860,W,490);center(q,s,d[4],945+G,'#8a5a10','#14303a',860);FT('#1f5a66');}
};
const d=['',o.tanggal,'','',o.ucapan];
const batas=o.kartu.f==='02-isra-miraj'?1150:1228,sasar=o.kartu.f==='02-isra-miraj'?1180:1222;   // sasar: baris terakhir teks
const gambar=()=>{bawah=0;seed=7;x.clearRect(0,0,W,H);more[o.kartu.f](d,o.q[0],o.q[1]);};
for(const k of [1,.92,.85,.78,.72,.66]){skala=k;G=0;gambar();if(bawah<=batas)break;}   // teks tidak boleh menimpa bagian bawah
if(bawah&&bawah<sasar){G=sasar-bawah;gambar();}   // sisa ruang: turunkan isinya, ukuran huruf tetap
return c;
}

// ---------- Dialog ----------
function klHuruf() {   // huruf khusus kartu dimuat saat pertama dipakai; bila gagal, peramban memakai huruf cadangan
  if (!KL_HURUF) {
    KL_HURUF = new Promise(function (ok) {
      var l = document.createElement('link'); l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Anton&family=Cinzel:wght@700&family=Cormorant+Garamond:ital,wght@1,500&family=Great+Vibes&family=Playfair+Display:ital,wght@0,700;0,900;1,900&display=swap';
      var z = document.createElement('link'); z.rel = 'stylesheet';
      z.href = 'https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@700&display=swap&text=' + encodeURIComponent('恭喜发财' + SHIO_HURUF.join(''));
      var sisa = 2, selesai = function () { if (--sisa === 0) { ok(); } };
      l.onload = z.onload = l.onerror = z.onerror = selesai; document.head.appendChild(l); document.head.appendChild(z); setTimeout(ok, 6000);
    });
  }
  return KL_HURUF.then(function () {
    if (!document.fonts || !document.fonts.load) { return null; }
    return Promise.all(['400 100px Anton', '700 100px Cinzel', 'italic 500 32px "Cormorant Garamond"', '400 90px "Great Vibes"', '700 100px "Playfair Display"', '900 100px "Playfair Display"', 'italic 900 100px "Playfair Display"', '700 100px "Noto Serif SC"', '600 24px Montserrat', '800 24px Montserrat', '400 26px "DM Sans"', '700 26px "DM Sans"'].map(function (f) { return document.fonts.load(f, f.indexOf('Noto') >= 0 ? '恭喜发财' : undefined).catch(function () {}); }));
  });
}
var KL_HURUF = null;
async function klBuka(tanggal) {
  var x = KL_LIBUR.filter(function (z) { return z.tanggal === tanggal; })[0]; if (!x) { return; }
  var n = ++KU.urut; KU.d = null; KU.blob = null;
  dlg('<h3>' + esc(tt('Kirim ucapan')) + '</h3><p class="m">' + esc(tt('Pratinjau pesan di WhatsApp. Pilih tujuan pada langkah berikutnya.')) + '</p>' +
    '<div class="wa" id="kuWa"><div class="wa-h"><div class="wa-av">' + WA_IK.orang + '</div><div class="wa-hn"><b>WhatsApp</b><span>' + esc(tt('Pratinjau pesan')) + '</span></div><div class="wa-hi">' + WA_IK.cari + WA_IK.menu + '</div></div>' +
    '<div class="wa-b"><div class="wa-tgl">' + esc(tt('HARI INI')) + '</div><div class="wa-m wa-g" id="kuG"><div class="wa-gs"></div></div><div class="wa-m wa-t" id="kuT" hidden></div></div>' +
    '<div class="wa-f">' + WA_IK.plus + WA_IK.emoji + '<div class="wa-in">' + esc(tt('Ketik pesan')) + '</div>' + WA_IK.mik + '</div></div>' +
    '<p class="m" id="kuKet" role="status" hidden></p><div class="rk-wbs dlg-bisa-x" style="flex-wrap:nowrap">' +
    '<button type="button" class="s rk-wb" id="kuSalin" style="flex:1 1 0;min-width:0;justify-content:center;white-space:nowrap" onclick="kuSalinGambar()" disabled>' + IK_SALIN + '<span>' + esc(tt('Copy gambar')) + '</span></button>' +
    '<button type="button" class="rk-wb" id="kuKirim" style="flex:1 1 0;min-width:0;justify-content:center;white-space:nowrap" onclick="kuKirim()" disabled>' + IK_KIRIM + esc(tt('Kirim ucapan')) + '</button></div>');
  try {
    var o = klData(x, KL_LIBUR), hs = await Promise.all([ambil('aset_dok_lihat', {}), klHuruf()]);
    var ad = hs[0].kode_hasil === 'OK' ? hs[0].data : {}, pn = ad.penerbit || {};
    var kunci = ['ik'].concat(/^(02|14)$/.test(o.kartu.k) ? ['muh'] : [], o.kartu.k === '12' ? ['gar'] : []);
    var im = await Promise.all(kunci.map(function (z) { return psjGambarMuat(KL_GAMBAR[z]); }).concat(psjGambarMuat(ad.logo ? ad.logo.gambar : '')));
    if (n !== KU.urut || !el('kuG')) { return; }
    var I = {logo: im[kunci.length]};
    kunci.forEach(function (z, i) { if (!im[i]) { throw new Error('gambar ' + z); } I[z] = im[i]; });
    o.perusahaan = String(pn.nama_perusahaan || '').replace(/^PT\.?\s+/i, ''); o.departemen = String(pn.departemen || '').replace(/\s+Department$|^Departemen\s+/i, '');
    var c = klLukis(o, I), blob = await new Promise(function (ok) { c.toBlob(ok, 'image/png'); });
    if (n !== KU.urut || !el('kuG')) { return; }
    if (!blob) { throw new Error('kosong'); }
    var jam = rkgJam();
    KU.d = {nama: x.nama, berkas: 'Kartu Ucapan ' + x.nama}; KU.blob = blob; KU.caption = o.caption;
    el('kuG').innerHTML = '<div class="wa-gi"><img alt="' + esc(tt('Kartu ucapan hari libur')) + '" src="' + c.toDataURL('image/png') + '" width="' + c.width + '" height="' + c.height + '"><div class="wa-gw">' + jam + ' ' + WA_TICK + '</div></div>';
    el('kuT').innerHTML = '<div class="wa-tx">' + kuTampil(KU.caption) + '</div><div class="wa-w">' + jam + ' ' + WA_TICK + '</div>'; el('kuT').hidden = false;
    el('kuSalin').disabled = false; el('kuKirim').disabled = false;
  } catch (e) { console.error(e); if (n === KU.urut && el('kuG')) { kuGagal(tt('Kartu gagal dibuat. Coba lagi.')); } }
}
