/* TEMPS-Web | js/dasbor/interaksi.js | TEMPS Dashboard: tabel, rincian cup, tooltip, sorot grafik */
(function () {
'use strict';
var G = { data: [], AC: [], acuan: 0 };
const W = {EK:'#00928A',ES:'#C2620A',EP:'#5B4BA8'}, ST = {'1':['Feeding','#2A78D6'],'2':['Pengamatan','#B98900'],'3':['Selesai','#5C7A75']}, P = 14;
let q = '', u = 'muda', f = '', h = 1, bukaCup = null;
const $ = x => document.getElementById(x);
const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const tag = c => c.pd ? '<span class="tag ok">Done</span>' : c.od ? '<span class="tag bad">Overdue</span>' : '<span class="tag off">Belum</span>';
function siapkanModal(){
const B=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'],LIMIT=45;
const ms=s=>Date.parse(s+'T00:00:00Z'),tgl=t=>{const d=new Date(t);return d.getUTCDate()+' '+B[d.getUTCMonth()]},tglT=t=>tgl(t)+' '+new Date(t).getUTCFullYear();
const fmt=n=>(Math.round(n*10)/10).toLocaleString('id-ID'),fmt2=n=>(Math.round(n*100)/100).toLocaleString('id-ID');
const ST={'1':'Feeding','2':'Pengamatan','3':'Selesai'},sum=(o,h)=>Object.entries(o).reduce((a,[k,n])=>a+(+k<=h?n:0),0);
const M=document.createElement('div');M.id='md2';M.hidden=true;document.body.appendChild(M);
const tutup=()=>M.hidden=true;M.onclick=e=>{if(e.target===M||e.target.closest('.mx'))tutup()};document.addEventListener('keydown',e=>{if(e.key==='Escape')tutup()});
function buka(c){
const ACUAN=G.acuan,AC=G.AC;
const umur=Math.round((ACUAN-ms(c.tgi))/864e5)+1,v=h=>c.im[h]||0,hari=Object.keys(c.im).map(Number).sort((a,b)=>a-b),akhir=Math.max(LIMIT,...hari),kini=Math.max(7,Math.min(umur,akhir));
const total=sum(c.im,999),semua=AC.filter(x=>x.sp===c.sp),mirip=semua.filter(x=>x.be>=c.be*.75&&x.be<=c.be*1.25),pakai=c.be>0&&mirip.length>=10,acu=pakai?mirip:semua;
const avg=h=>acu.length?acu.reduce((a,x)=>a+(x.im[h]||0),0)/acu.length:0,avgK=acu.length?acu.reduce((a,x)=>a+sum(x.im,kini),0)/acu.length:0;
const sau=semua.filter(x=>x.pa===c.pa),sauK=sau.length?sau.reduce((a,x)=>a+sum(x.im,kini),0)/sau.length:0,sr=sau.length?sau.filter(x=>sum(x.im,999)>0).length/sau.length*100:0;
const first=hari[0],last=hari[hari.length-1],puncak=hari.reduce((a,h)=>v(h)>v(a)?h:a,first),tg=h=>tgl(ms(c.tgi)+(h-1)*864e5);
const tile=(l,x,s)=>'<div class="tile"><small>'+l+'</small><b>'+x+'</b><span>'+s+'</span></div>',seg=(n,cls,t)=>'<div class="seg '+cls+'" style="flex:'+n+'">'+t+'</div>',info=(l,x)=>'<div><small>'+l+'</small><b>'+x+'</b></div>';
const W=600,H=200,L=30,R=6,T=10,Bt=24,n=akhir-7,bw=(W-L-R)/n,max=Math.max(1,...hari.map(v),...Array.from({length:n},(_,i)=>avg(i+8))),top=Math.ceil(max/10)*10,y=q=>T+(H-T-Bt)*(1-q/top);
let g='';for(let i=0;i<=2;i++){const q=top*i/2;g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(q)+'" y2="'+y(q)+'" stroke="#E3EEEC"/><text x="'+(L-5)+'" y="'+(y(q)+3)+'" text-anchor="end">'+q+'</text>'}
if(umur<akhir){const x0=L+Math.max(0,umur-7)*bw;g+='<rect x="'+x0+'" y="'+T+'" width="'+(W-R-x0)+'" height="'+(H-T-Bt)+'" fill="#F3F7F6"/><text x="'+((x0+W-R)/2)+'" y="'+(T+14)+'" text-anchor="middle">belum berjalan</text>'}
for(let h=8;h<=akhir;h++){const x=L+(h-8)*bw;if(v(h)){const yy=y(v(h)),w=bw-2,r=Math.min(3,H-Bt-yy,w/2);g+='<path d="M'+(x+1)+' '+(H-Bt)+'V'+(yy+r)+'q0-'+r+' '+r+'-'+r+'h'+(w-2*r)+'q'+r+' 0 '+r+' '+r+'V'+(H-Bt)+'z" fill="#0E8C83"/>';if(h===puncak)g+='<text x="'+(x+bw/2)+'" y="'+(yy-4)+'" text-anchor="middle" class="dk">'+v(h)+'</text>'}
g+='<rect x="'+x+'" y="'+T+'" width="'+bw+'" height="'+(H-T-Bt)+'" fill="transparent" data-tip="H'+h+' · '+tg(h)+'\n'+(h<=umur?'Cup ini: '+v(h)+' ekor':'Belum berjalan')+'\nRata-rata pembanding: '+fmt(avg(h))+' ekor"/>';
if(h===8||h%5===0)g+='<text x="'+(x+bw/2)+'" y="'+(H-8)+'" text-anchor="middle">H'+h+'</text>'}
g+='<polyline fill="none" stroke="#8A9A98" stroke-width="2" stroke-linejoin="round" points="'+Array.from({length:n},(_,i)=>(L+(i+.5)*bw)+','+y(avg(i+8))).join(' ')+'"/>';
let kum=0,rows='';for(let h=8;h<=Math.min(umur,akhir);h++){kum+=v(h);rows+='<tr class="'+(v(h)?'':'nol')+'"><td>H'+h+'</td><td>'+tg(h)+'</td><td>'+(v(h)||'-')+'</td><td>'+kum+'</td></tr>'}
if(!rows)rows='<tr class="nol"><td colspan="4">Umur belum mencapai H8.</td></tr>';
const banding=umur<8?'Imago mulai dihitung di H8.':'Sampai H'+kini+', cup ini <b>'+total+' ekor</b>'+(avgK?', '+fmt(total/avgK)+' kali rata-rata '+(pakai?'cup '+c.sp+' selesai dengan betina serupa ('+Math.round(c.be*.75)+'–'+Math.round(c.be*1.25)+')':'semua cup '+c.sp+' selesai')+', yaitu '+fmt(avgK)+' ekor dari '+acu.length+' cup.':'.')+(sau.length?'<br>Parental '+c.pa+' pada hari yang sama: rata-rata <b>'+fmt(sauK)+' ekor</b> dari '+sau.length+' cup selesai, success rate '+fmt(sr)+'%.':'');
const fd=c.fd.map((x,i)=>{const nanti=i+1>umur;return '<span class="'+(x?'':nanti?'n':'k')+'" data-tip="H'+(i+1)+' · '+tg(i+1)+'\n'+(x?'Sudah diberi makan':nanti?'Belum waktunya':'Belum dicentang')+'">H'+(i+1)+'<em>'+(x?'✓':'–')+'</em></span>'}).join('');
const sisa=Math.max(0,LIMIT-umur);
M.innerHTML='<div class="m" role="dialog" aria-modal="true" aria-label="Detail '+c.id+'"><div class="hd"><h2>'+c.id+'</h2><span class="chip sp">'+c.sp+'</span><span class="chip">'+ST[c.st]+'</span><span class="chip">'+c.ket+'</span>'+(c.te?'<span class="chip">Trial</span>':'')+'<button class="mx" aria-label="Tutup">✕</button></div><div class="isiM">'
+'<div class="k"><div class="fase">'+seg(7,'f','Feeding')+seg(1,'p','')+seg(LIMIT-8,'o','Pengamatan H8–H'+LIMIT)+'<div class="now" style="left:'+((Math.min(umur,LIMIT)-.5)/LIMIT*100).toFixed(1)+'%"></div></div><div class="ket"><span>Introduksi <b>'+tglT(ms(c.tgi))+'</b> · pindah H8 <b>'+tg(8)+'</b> ('+(c.pd?'sudah':'belum')+')</span><span>Hari ini <b>H'+umur+'</b> · selesai otomatis setelah <b>'+tg(LIMIT)+'</b>, '+sisa+' hari lagi</span></div></div>'
+'<div class="tiles">'+tile('Total imago',total,'sampai H'+kini)+tile('Imago per betina',c.be?fmt2(total/c.be):'-',total+' ÷ '+c.be+' betina')+tile('Imago pertama',first?'H'+first:'-',first?tg(first):'belum muncul')+tile('Hari puncak',puncak?'H'+puncak:'-',puncak?v(puncak)+' ekor':'belum muncul')+tile('Indukan',c.be+' / '+c.ja,'betina / jantan')+'</div>'
+'<div class="dua"><div class="k"><div class="jd">Kemunculan imago per hari</div><div class="lg"><span><i></i>Cup ini</span><span><i class="gr"></i>Rata-rata '+(pakai?'cup serupa':'cup '+c.sp+' selesai')+'</span></div><svg viewBox="0 0 '+W+' '+H+'">'+g+'</svg><div class="banding">'+banding+'</div></div><div class="k"><div class="jd">Tabel harian</div><div class="tbM"><table><tr><th>Hari</th><th>Tanggal</th><th>Imago</th><th>Total</th></tr>'+rows+'</table></div></div></div>'
+'<div class="k info">'+info('Asal',c.as)+info('Parental',c.pa)+info('Filial','F'+c.fi)+info('Wadah',c.w)+info('Imago terakhir',last?'H'+last+' · '+tg(last):'-')+info('Catatan',(c.cat||'-').replace(/</g,'&lt;'))+'</div>'
+'<div class="k"><div class="jd">Feeding H1–H7 · '+c.fd.filter(Boolean).length+' dari 7</div><div class="dots">'+fd+'</div></div></div></div>';
M.hidden=false}
return buka;
}
function sorot(){
const $$=(s,r)=>[...(r||document).querySelectorAll(s)];let bersih=[];
const tandai=(el,c)=>{el.classList.add(c);bersih.push(()=>el.classList.remove(c))};
const fokus=(semua,satu)=>semua.forEach(x=>tandai(x,satu.includes(x)?'hl':'dm'));
const titik=(svg,c,warna)=>{const d=c.cloneNode(false);d.removeAttribute('data-tip');d.setAttribute('r',6);d.setAttribute('fill',warna);d.setAttribute('stroke','#fff');d.setAttribute('stroke-width',2);d.style.pointerEvents='none';svg.appendChild(d);bersih.push(()=>d.remove())};
document.addEventListener('mouseover',e=>{
 bersih.forEach(f=>f());bersih=[];const t=e.target;if(!t.closest||t.closest('#md2'))return;let x;
 if(x=t.closest('.dn svg circle')){fokus($$('circle',x.parentNode),[x]);x.setAttribute('stroke-width',31);bersih.push(()=>x.setAttribute('stroke-width',24))}
 else if(x=t.closest('.cols>div'))fokus($$(':scope>div',x.parentNode),[x]);
 else if(x=t.closest('.gn u'))fokus($$('.gn u'),$$('.gn u').filter(u=>u.style.background===x.style.background));
 else if(x=t.closest('.pb'))fokus($$('.pb',x.parentNode),[x]);
 else if(x=t.closest('table.h td')){const tr=x.parentNode,tb=tr.closest('table');tandai(x,'sel');tandai(tr.cells[0],'kepala');tandai(tb.rows[0].cells[x.cellIndex],'kepala')}
 else if(x=t.closest('svg polyline')){const svg=x.closest('svg'),garis=$$('polyline',svg);if(!garis.length)return;
  const tip=x.getAttribute('data-tip')||'',nama=tip.slice(0,2),warna=x.tagName==='polyline'?x.getAttribute('stroke'):({EK:'#00928A',ES:'#C2620A',EP:'#5B4BA8'})[nama]||x.getAttribute('fill');
  const g=garis.filter(p=>p.getAttribute('stroke')===warna);if(!g.length)return;fokus(garis,g);
  $$('circle',svg).filter(c=>c.getAttribute('fill')!=='transparent'&&c.getAttribute('fill')!==warna).forEach(c=>tandai(c,'dm'));
  if(x.tagName==='circle')titik(svg,x,warna)}
});
}

function gambar() {
  let l = G.data.filter(c => (!f || c.f.includes(f)) && (!q || (c.id + ' ' + c.as + ' ' + c.pa).toLowerCase().includes(q)));
  l.sort({muda:(a,b)=>a.h-b.h, tua:(a,b)=>b.h-a.h, az:(a,b)=>a.id.localeCompare(b.id), za:(a,b)=>b.id.localeCompare(a.id)}[u]);
  const m = Math.max(1, Math.ceil(l.length / P)); h = Math.min(Math.max(1, h), m);
  $('bd').innerHTML = l.slice((h-1)*P, h*P).map(c => '<tr data-k="' + c.k + '"><td><b>' + E(c.id) + '</b></td><td>' + E(c.w) + '</td><td><i class="dot" style="background:' + W[c.sp] + '"></i>' + c.sp + ' · ' + E(c.as) + '</td><td>' + E(c.pa) + ' · F' + E(c.fi) + '</td><td>' + c.tg + '</td><td>' + c.be + ' / ' + c.ja + '</td><td>' + tag(c) + '</td><td><span class="tag" style="background:' + ST[c.st][1] + '1c;color:' + ST[c.st][1] + '">' + ST[c.st][0] + '</span> H' + c.h + '</td><td>' + (c.tot ? '<b>' + c.tot + '</b> ekor' : '-') + '</td></tr>').join('');
  $('inf').textContent = l.length + ' cup aktif' + (f ? ' (disaring dari Alert Center)' : ''); $('hal').textContent = h + ' / ' + m; $('rst').hidden = !f;
}
const K={
'Status cup aktif':'Pembagian cup aktif menurut tahap: Feeding (H1–H7) dan Pengamatan (H8–H45).',
'Komposisi spesies (cup aktif)':'Jumlah dan persentase cup aktif tiap spesies.',
'Timeline umur (cup aktif)':'Cup aktif menurut umur. Lewat batas = masih aktif di atas H45.',
'Alert center':'Pekerjaan hari ini. Lima kartu bertanda ✓ atau ! dihitung untuk Good Job, tiga lainnya info.',
'Trend produksi imago per minggu':'Jumlah imago yang muncul tiap minggu. Minggu berjalan belum ikut, cup trial tidak dihitung.',
'Summary':'Kinerja rearing, tanpa cup trial.\nSuccess Rate: cup berimago dibagi cup selesai dan cup yang sudah berimago.\nAvg Emergence: rata-rata hari imago pertama.\nAvg Populasi/Cup: total imago dibagi cup berimago.',
'Progress generasi aktif':'Cup aktif tiap spesies menurut generasi (filial).',
'Trend population stock per akhir bulan':'Jumlah indukan di cup yang belum dipindah (H1–H8) pada akhir tiap bulan. * bulan berjalan.',
'Cup feeding heatmap (7 hari)':'Jumlah cup yang perlu diberi makan hari ini dan 6 hari berikutnya.',
'Cup pindah heatmap (7 hari)':'Jumlah cup yang jatuh jadwal pindah (H8) per hari. Lewat = sudah telat dan belum dipindah.',
'Emergence heatmap (hari ke-)':'Rata-rata imago per cup berimago pada tiap rentang 3 hari umur.',
'Data rearing (detail)':'Daftar cup aktif. Klik baris untuk melihat rincian cup.',
'Insight':'Bahan evaluasi dari cup yang sudah selesai, tanpa cup trial.',
'Kurva kemunculan imago (kumulatif)':'Berapa persen imago yang sudah muncul sampai umur tertentu.',
'Imago per betina per parental':'Total imago dibagi total indukan betina. Minimal 3 cup.',
'Tren Success Rate per bulan introduksi':'Persentase cup selesai yang menghasilkan imago, menurut bulan introduksi.',
'Success Rate per asal dan persilangan':'Persentase cup selesai yang menghasilkan imago, menurut asal indukan. Minimal 5 cup.',
'Cup Aktif':'Cup yang masih berjalan (feeding atau pengamatan).',
'Cup Feeding':'Cup aktif di H1–H7 yang masih diberi makan.',
'Cup Emergence':'Cup aktif di tahap pengamatan (H8–H45).',
'Cup Selesai':'Cup yang sudah melewati masa pengamatan.',
'Population Stock':'Jumlah indukan (betina + jantan) di cup yang belum dipindah (H1–H8).',
'Parental Stock':'Jumlah kode parental yang masih punya cup aktif.',
'Generasi Tertinggi':'Filial tertinggi di antara cup aktif.'};
const ARTI = {}; for (const k in K) ARTI[k.toLowerCase()] = K[k];
/* Dipasang setiap kali kartu digambar ulang. */
window.DASBOR_PASANG = function (r, acuan) {
  G.data = r.data; G.AC = r.AC; G.acuan = acuan; f = ''; h = 1;
  const cari = $('cari'); cari.value = q; cari.oninput = e => { q = e.target.value.toLowerCase(); h = 1; gambar(); };
  const urut = $('urut'); urut.value = u; urut.onchange = e => { u = e.target.value; gambar(); };
  $('prev').onclick = () => { h--; gambar(); }; $('next').onclick = () => { h++; gambar(); }; $('go').onchange = e => { h = +e.target.value || 1; gambar(); };
  document.querySelectorAll('.al').forEach(x => {
    x.onclick = () => { f = f === x.dataset.f ? '' : x.dataset.f; h = 1; document.querySelectorAll('.al').forEach(y => y.classList.toggle('pil', y.dataset.f === f)); gambar(); };
      });
  $('rst').onclick = () => { f = ''; document.querySelectorAll('.al').forEach(y => y.classList.remove('pil')); gambar(); };
  $('bd').onclick = e => { const t = e.target.closest('tr'); if (!t) return; const c = G.data.find(x => x.k === +t.dataset.k); if (c) { bukaCup(Object.assign({}, c, { as: E(c.as), pa: E(c.pa), w: E(c.w), id: E(c.id) })); } };
  document.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { const k = b.closest('.c'); k.querySelectorAll('[data-b]').forEach(y => y.classList.toggle('on', y === b)); k.querySelectorAll('.tm').forEach(t => t.hidden = t.dataset.m !== b.dataset.b); akhir(); });
  document.querySelectorAll('.geser').forEach(g => { let x = null, a = 0; g.onpointerdown = e => { x = e.clientX; a = g.scrollLeft; g.setPointerCapture(e.pointerId); }; g.onpointermove = e => { if (x !== null) g.scrollLeft = a - (e.clientX - x); }; g.onpointerup = g.onpointercancel = () => x = null; });
  document.querySelectorAll('.hd>span,.kh').forEach(e => {
    if (e.closest('#md2')) return; const a = ARTI[e.textContent.trim().toLowerCase()]; if (!a) return;
    const kartu = e.closest('.c.k');
    if (e.classList.contains('kh') && kartu && kartu.hasAttribute('data-tip')) return;
    if (e.classList.contains('kh') && kartu) { const rc = kartu.getAttribute('title') || ''; kartu.removeAttribute('title'); kartu.setAttribute('data-tip', a + (rc ? '\n' + rc : '')); kartu.setAttribute('data-arti', ''); }
    else { e.setAttribute('data-tip', a); e.setAttribute('data-arti', ''); }
  });
  gambar(); akhir();
};
function akhir() { requestAnimationFrame(() => document.querySelectorAll('.geser').forEach(g => g.scrollLeft = g.scrollWidth)); }
bukaCup = siapkanModal();
sorot();
function tip(){return $('tip')}
/* Grafik garis: kursor di mana saja pada plot menampilkan semua seri di titik x terdekat. */
(()=>{let jejak=[],kini='';
const bersih=()=>{jejak.forEach(f=>f());jejak=[];kini=''};
document.addEventListener('mousemove',e=>{
 const svg=e.target.closest&&e.target.closest('svg'),titik=svg?[...svg.querySelectorAll('circle[data-j]')]:[];
 if(!titik.length){if(kini){bersih();const T=tip();if(T)T.className=''}return}
 const m=svg.getScreenCTM();if(!m)return;const px=(e.clientX-m.e)/m.a;
 let dekat=titik[0];titik.forEach(c=>{if(Math.abs(+c.getAttribute('cx')-px)<Math.abs(+dekat.getAttribute('cx')-px))dekat=c});
 const cx=dekat.getAttribute('cx'),sekolom=titik.filter(c=>c.getAttribute('cx')===cx),T=tip();if(!T)return;
 if(kini!==svg.dataset.u+'|'+cx){bersih();kini=(svg.dataset.u||(svg.dataset.u=String(Math.random())))+'|'+cx;
  const ns='http://www.w3.org/2000/svg',g=document.createElementNS(ns,'line'),ys=sekolom.map(c=>+c.getAttribute('cy'));
  g.setAttribute('x1',cx);g.setAttribute('x2',cx);g.setAttribute('y1',Math.min(...ys)-10);g.setAttribute('y2',Math.max(...ys)+10);g.setAttribute('stroke','#8AA8A4');g.setAttribute('stroke-dasharray','3 3');g.style.pointerEvents='none';svg.insertBefore(g,svg.firstChild);jejak.push(()=>g.remove());
  sekolom.forEach(c=>{const d=c.cloneNode(false);['data-j','data-s','data-v'].forEach(a=>d.removeAttribute(a));d.setAttribute('r',5.5);const w=c.getAttribute('fill');d.setAttribute('fill',w==='transparent'?(({EK:'#00928A',ES:'#C2620A',EP:'#5B4BA8'})[c.dataset.s]||'#12312D'):w);d.setAttribute('stroke','#fff');d.setAttribute('stroke-width',2);d.style.pointerEvents='none';svg.appendChild(d);jejak.push(()=>d.remove())});}
 const unik=[];sekolom.forEach(c=>{const b=c.dataset.s+': '+c.dataset.v;if(!unik.includes(b))unik.push(b)});
 T.textContent=dekat.dataset.j+'\n'+unik.join('\n');T.className='on';
 const w=T.offsetWidth,h=T.offsetHeight;T.style.left=Math.max(8,Math.min(innerWidth-w-8,e.clientX+14))+'px';T.style.top=Math.max(8,Math.min(innerHeight-h-8,e.clientY-h/2))+'px';
});
document.addEventListener('scroll',bersih,true);
})();
(()=>{const T=document.createElement('div');T.id='tip';document.body.appendChild(T);
const isi=e=>{const a=e.closest('[data-tip]');if(a&&a.getAttribute('data-tip'))return[a,a.getAttribute('data-tip')];
 const td=e.closest('table.h td');if(td){const tr=td.parentNode,h=tr.closest('table').rows[0].cells[td.cellIndex].textContent,v=td.textContent.trim();return[td,tr.cells[0].textContent+' · '+(isNaN(+h)?h:'mulai H'+h)+'\n'+(v||'0')+' cup']}
 const p=e.closest('.pb');if(p)return[p,p.querySelector('.pn').textContent.replace(/^\d+\. /,'')+'\n'+p.querySelector('b').textContent+' imago per betina\ndari '+p.querySelector('small').textContent];
 const r=e.closest('.rk>*:not(.hd)');if(r){const t=r.textContent;const m=[['Success','Cup berimago ÷ cup dinilai (Selesai atau sudah muncul imago), tanpa trial'],['Avg Emergence','Rata-rata hari kemunculan imago pertama per spesies'],['Avg Pop','Total imago ÷ cup yang berimago'],['Top 5','Total imago terbanyak per parental'],['Best','Parental dengan Success Rate dan volume terbaik (minimal 3 cup)'],['Worst','Parental dengan Success Rate dan volume terendah (minimal 3 cup)']].find(x=>t.includes(x[0]));if(m)return[r,m[1]]}
 return[null,null]};
document.addEventListener('mouseover',ev=>{if(!T.isConnected)document.body.appendChild(T);const s=ev.target.closest&&ev.target.closest('svg');if(s&&s.querySelector('circle[data-j]'))return;const[a,t]=isi(ev.target);if(!a){T.className='';return}T.textContent=t;const b=a.getBoundingClientRect(),w=T.offsetWidth,h=T.offsetHeight;T.style.left=Math.max(8,Math.min(innerWidth-w-8,b.left+b.width/2-w/2))+'px';T.style.top=(b.top-h-8<8?b.bottom+8:b.top-h-8)+'px';T.className='on'});})();
})();
