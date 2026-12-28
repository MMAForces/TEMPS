/* TEMPS-Web | js/app/11-komponen-isian.js | dipecah dari Index.html v860 (baris 7278-7768) | Web 861 | 7 Des 2026 */
/* ---------- Combobox: kotak pencarian dengan daftar di bawahnya ---------- */
function ddLihat(l) { setTimeout(function () { if (l && !l.hidden && l.scrollIntoView && !l.classList.contains('dd-layang')) { try { l.scrollIntoView({block: 'nearest', behavior: 'smooth'}); } catch (e) { /* abaikan */ } } }, 260); }   // Index 658: setelah daftar terbuka, gulir seperlunya agar seluruh daftar terlihat
/* ---------- Web 1279: daftar pilihan tidak boleh mendorong isi bila tampilan berkolom ----------
   Ada isi lain sejajar (tabel, baris beberapa isian, kartu bersebelahan): daftar melayang di atas tampilan.
   Hanya satu kolom: daftar tetap mendorong isi ke bawah agar tidak ada yang tertutup. */
var DDL = {sel: '.cb-l,.lok-dd,.dd-l', buka: []};
function ddlKolomBanyak(w) {
  var akar = (w.closest && (w.closest('.dlg,[role="dialog"]') || w.closest('#isi'))) || document.body;   // dialog dan panel samping dinilai sendiri
  for (var n = w; n && n !== akar && n.parentElement; n = n.parentElement) {
    var r = n.getBoundingClientRect(), s = n.parentElement.children;
    for (var k = 0; k < s.length; k++) {
      var x = s[k]; if (x === n) { continue; }
      var q = x.getBoundingClientRect(); if (!q.width || !q.height) { continue; }
      if (Math.min(q.bottom, r.bottom) - Math.max(q.top, r.top) <= 4 || (q.left < r.right - 2 && q.right > r.left + 2)) { continue; }   // tidak sejajar, atau bertumpuk
      if (/absolute|fixed/.test(getComputedStyle(x).position)) { continue; }
      if (q.width >= 100 || x.matches('input,select,textarea,.cb,.dd') || x.querySelector('input,select,textarea')) { return true; }   // tombol kecil di samping isian bukan kolom
    }
  }
  return false;
}
function ddlAtur(l) {
  var w = l.parentElement; if (!w) { return; }
  var a = w.getBoundingClientRect(), i = w.querySelector('input,button'), r = i ? i.getBoundingClientRect() : a;
  var bawah = window.innerHeight - r.bottom - 12, atas = r.top - 12, keAtas = bawah < 180 && atas > bawah;
  l.style.maxHeight = Math.max(120, Math.min(280, keAtas ? atas : bawah)) + 'px';
  var lebar = Math.min(Math.max(r.width, 220), window.innerWidth - 16);
  l.style.width = lebar + 'px';
  l.style.left = Math.max(8, Math.min(r.left, window.innerWidth - lebar - 8)) + 'px';
  l.style.top = (keAtas ? Math.max(8, r.top - 4 - l.offsetHeight) : r.bottom + 4) + 'px';
}
function ddlLepas(l) { DDL.buka = DDL.buka.filter(function (x) { return x !== l; }); if (l.classList.contains('dd-layang') && l.hidePopover) { try { l.hidePopover(); } catch (e) {} } }
function ddlUbah(l) {
  if (l.hidden) { ddlLepas(l); return; }
  l.classList.remove('dd-layang'); l.removeAttribute('popover'); ['maxHeight', 'width', 'left', 'top'].forEach(function (k) { l.style[k] = ''; });
  if (getComputedStyle(l).position !== 'static' || !l.showPopover || !ddlKolomBanyak(l.parentElement)) { return; }   // sudah melayang, peramban lama, atau satu kolom
  l.classList.add('dd-layang'); l.setAttribute('popover', 'manual');
  try { l.showPopover(); } catch (e) { l.classList.remove('dd-layang'); l.removeAttribute('popover'); return; }
  ddlAtur(l); DDL.buka.push(l);
}
function ddlSemua() { DDL.buka = DDL.buka.filter(function (l) { return l.isConnected && !l.hidden; }); DDL.buka.forEach(ddlAtur); }
new MutationObserver(function (ms) {
  ms.forEach(function (m) {
    var t = m.target; if (!t.matches || !t.matches(DDL.sel)) { return; }
    if (m.type === 'attributes') { ddlUbah(t); } else if (DDL.buka.indexOf(t) >= 0) { ddlAtur(t); }   // isi tersaring saat mengetik
  });
}).observe(document.documentElement, {subtree: true, childList: true, attributes: true, attributeFilter: ['hidden']});
window.addEventListener('scroll', function (e) { if (DDL.buka.length && DDL.buka.indexOf(e.target) < 0) { ddlSemua(); } }, true);
window.addEventListener('resize', ddlSemua);
function cbBungkus(ph, tampil) {
  return '<div class="cb"><input class="cb-i" type="text" autocomplete="off" role="combobox" aria-expanded="false" aria-autocomplete="list" placeholder="' + esc(ph) + '" value="' + esc(tampil || '') + '"><span class="cb-x" aria-hidden="true">▾</span><div class="cb-l" role="listbox" hidden></div></div>';
}
function cbSel(i) { var c = i.parentNode; return c && c.nextElementSibling && c.nextElementSibling.tagName === 'SELECT' ? c.nextElementSibling : null; }
function cbPh(o) { var t = o.textContent.trim(); return !o.value && (!t || /^pilih\b|^[—-]+$|…$|\.\.\.$/i.test(t)); }   // Index 547: opsi kosong yang berfungsi sebagai petunjuk (bukan pilihan sungguhan)
function cbTeksTerpilih(sel) { var o = sel.options[sel.selectedIndex]; return (o && !cbPh(o)) ? o.textContent : ''; }
function cbIsi(i, saring) {
  var sel = cbSel(i), l = i.parentNode.querySelector('.cb-l'); if (!sel) { return; }
  var q = (saring ? i.value : '').trim().toLowerCase(), h = '', n = 0;
  Array.prototype.forEach.call(sel.options, function (o) {
    if (cbPh(o)) { return; }
    var t = o.textContent; if (q && t.toLowerCase().indexOf(q) < 0) { return; }
    if (q && o.value === '__BARU__') { return; }   // saat mengetik, usulan baru ditampilkan dengan teks yang diketik (di bawah)
    n++; h += '<div class="cb-o' + (o.selected ? ' sel' : '') + '" role="option" data-v="' + esc(o.value) + '">' + esc(t) + '</div>';
  });
  var adaBaru = Array.prototype.some.call(sel.options, function (o) { return o.value === '__BARU__'; }), ketik = (saring ? i.value : '').trim();
  var persis = Array.prototype.some.call(sel.options, function (o) { return o.value && o.value !== '__BARU__' && o.textContent.trim().toLowerCase() === ketik.toLowerCase(); });
  if (adaBaru && ketik && !persis) { n++; h += '<div class="cb-o cb-baru" role="option" data-v="__BARU__" data-t="' + esc(ketik) + '">＋ Usulkan “' + esc(ketik) + '” sebagai baru</div>'; }
  l.innerHTML = n ? h : '<div class="cb-k">Tidak ada hasil</div>';
  l.hidden = false; i.setAttribute('aria-expanded', 'true'); ddLihat(l);
  var s1 = l.querySelector('.sel') || l.querySelector('.cb-o'); if (s1) { s1.classList.add('on'); if (!saring) { s1.scrollIntoView({block: 'nearest'}); } }
}
function cbTutup(i) {
  var l = i.parentNode.querySelector('.cb-l'); if (l) { l.hidden = true; } i.setAttribute('aria-expanded', 'false');
  var sel = cbSel(i); if (!sel) { return; }
  var t = i.value.trim().toLowerCase();
  if (t) { Array.prototype.forEach.call(sel.options, function (o) { if (!cbPh(o) && o.textContent.toLowerCase() === t && !o.selected) { cbPilih(i, o.value); } }); }
  i.value = cbTeksTerpilih(sel);
}
function cbPilih(i, v, teks) {
  var sel = cbSel(i); if (!sel) { return; }
  sel.value = v; i.value = cbTeksTerpilih(sel);
  var l = i.parentNode.querySelector('.cb-l'); if (l) { l.hidden = true; } i.setAttribute('aria-expanded', 'false');
  var id = sel.id;
  sel.dispatchEvent(new Event('change', {bubbles: true}));
  if (v === '__BARU__' && teks) {   // nama yang diketik langsung mengisi kolom usulan
    if (id === 'rkMain' && el('rkUsulMainBaru')) { el('rkUsulMainBaru').value = teks; if (el('rkSubIn')) { el('rkSubIn').focus(); } }
    else if (id === 'smTMain' && el('smTMainBaru')) { el('smTMainBaru').value = teks; }
    else if (id === 'smTSub' && el('smTSubBaru')) { el('smTSubBaru').value = teks; }
  }
}
document.addEventListener('focusin', function (e) { var i = e.target; if (i.classList && i.classList.contains('cb-i')) { cbIsi(i, false); i.select(); } });
document.addEventListener('click', function (e) { var i = e.target; if (i.classList && i.classList.contains('cb-i') && i.parentNode.querySelector('.cb-l').hidden) { cbIsi(i, false); } });
document.addEventListener('input', function (e) { var i = e.target; if (i.classList && i.classList.contains('cb-i')) { cbIsi(i, true); } });
document.addEventListener('mousedown', function (e) {
  var o = e.target.closest && e.target.closest('.cb-o');
  if (o) { e.preventDefault(); cbPilih(o.parentNode.parentNode.querySelector('.cb-i'), o.getAttribute('data-v'), o.getAttribute('data-t')); }
});
document.addEventListener('focusout', function (e) { var i = e.target; if (i.classList && i.classList.contains('cb-i')) { cbTutup(i); } });
document.addEventListener('keydown', function (e) {
  var i = e.target; if (!(i.classList && i.classList.contains('cb-i'))) { return; }
  var l = i.parentNode.querySelector('.cb-l'), os = Array.prototype.slice.call(l.querySelectorAll('.cb-o'));
  if (e.key === 'Escape') { e.stopPropagation(); cbTutup(i); return; }
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault(); if (l.hidden) { cbIsi(i, false); return; }
    var k = os.findIndex(function (x) { return x.classList.contains('on'); }); if (os[k]) { os[k].classList.remove('on'); }
    k = e.key === 'ArrowDown' ? Math.min(os.length - 1, k + 1) : Math.max(0, k - 1);
    if (os[k]) { os[k].classList.add('on'); os[k].scrollIntoView({block: 'nearest'}); }
  } else if (e.key === 'Enter' && !l.hidden) {
    e.preventDefault(); var a = l.querySelector('.cb-o.on'); if (a) { cbPilih(i, a.getAttribute('data-v'), a.getAttribute('data-t')); }
  }
});

/* Index 547: semua <select> bawaan browser otomatis tampil sebagai kotak pilih bertema (sama dengan pilihan orang/PIC di RKH). <select> aslinya tetap ada (tersembunyi) sehingga semua kode lama tetap membaca nilainya. Pengecualian: header, pemilih tanggal, dan elemen ber-atribut data-asli. */
(function () {
  var KECUALI = 'header select, .tc-a select, .nalat select, [data-asli], select[multiple]';
  function wadah(sel) { var w = sel.previousElementSibling; return w && w.classList && w.classList.contains('cb') ? w : null; }
  window.cbSinkron = function (sel) {
    if (!sel || !sel.classList || !sel.classList.contains('cb-asli')) { return; }
    var w = wadah(sel); if (!w) { return; } var i = w.querySelector('.cb-i'); if (!i) { return; }
    i.value = cbTeksTerpilih(sel); i.disabled = !!sel.disabled;
    w.style.display = (sel.hidden || sel.style.display === 'none') ? 'none' : '';
  };
  function pasang(sel) {
    try {
      if (!sel || sel.tagName !== 'SELECT' || sel.hidden || wadah(sel) || (sel.matches && sel.matches(KECUALI)) || !sel.parentNode) { return; }
      var cs = getComputedStyle(sel), o0 = sel.options[0], ph = (o0 && cbPh(o0)) ? o0.textContent.trim() : '';
      var tmp = document.createElement('div'); tmp.innerHTML = cbBungkus(ph || tt('Pilih'), '');
      var w = tmp.firstChild, i = w.querySelector('.cb-i');
      // Index 553: semua kotak pilih bisa diketik untuk mencari (sama dengan PIC di form RKH), termasuk daftar pendek
      var al = sel.getAttribute('aria-label'); if (al) { i.setAttribute('aria-label', al); }
      if (/flex/.test(getComputedStyle(sel.parentNode).display)) { w.style.flex = cs.flexGrow + ' ' + cs.flexShrink + ' ' + cs.flexBasis; w.style.minWidth = '0'; }
      w.style.margin = cs.margin; if (sel.style.width) { w.style.width = sel.style.width; } if (sel.style.maxWidth) { w.style.maxWidth = sel.style.maxWidth; }
      sel.parentNode.insertBefore(w, sel); sel.classList.add('cb-asli'); cbSinkron(sel);
    } catch (e) {}
  }
  ['value', 'selectedIndex'].forEach(function (k) {
    var d = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, k); if (!d || !d.set) { return; }
    Object.defineProperty(HTMLSelectElement.prototype, k, {configurable: true, enumerable: d.enumerable, get: d.get, set: function (v) { d.set.call(this, v); cbSinkron(this); }});
  });
  new MutationObserver(function (ms) {
    ms.forEach(function (m) {
      try {
        if (m.type === 'childList') {
          for (var n = 0; n < m.addedNodes.length; n++) { var a = m.addedNodes[n]; if (a.nodeType !== 1) { continue; } if (a.tagName === 'SELECT') { pasang(a); } else if (a.querySelectorAll) { Array.prototype.forEach.call(a.querySelectorAll('select'), pasang); } }
        }
        var t = m.target && m.target.closest ? m.target.closest('select') : null; if (t) { cbSinkron(t); }
      } catch (e) {}
    });
  }).observe(document.documentElement, {childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'style', 'hidden', 'selected']});
  document.addEventListener('DOMContentLoaded', function () { Array.prototype.forEach.call(document.querySelectorAll('select'), pasang); });
  Array.prototype.forEach.call(document.querySelectorAll('select'), pasang);
})();


/* ---------- T1.43: tombol pilih berkas dan saran ketikan bergaya sistem (pengganti tampilan bawaan browser) ---------- */
function flPasang(inp) {
  if (inp.getAttribute('data-fl')) { return; }
  inp.setAttribute('data-fl', '1'); inp.className = (inp.className ? inp.className + ' ' : '') + 'fl-n'; inp.tabIndex = -1;
  var w = document.createElement('div'); w.className = 'fl';
  w.innerHTML = '<button type="button" class="s">' + esc(tt('Pilih berkas')) + '</button><span class="fl-t">' + esc(tt('Belum ada berkas')) + '</span>';
  inp.parentNode.insertBefore(w, inp);
  w.firstChild.onclick = function () { inp.click(); };
  inp.addEventListener('change', function () { w.lastChild.textContent = inp.files && inp.files[0] ? inp.files[0].name : tt('Belum ada berkas'); });
}
function flPindai() { document.querySelectorAll('input[type=file]:not([data-fl])').forEach(flPasang); }
document.addEventListener('DOMContentLoaded', function () { flPindai(); new MutationObserver(flPindai).observe(document.body, {childList: true, subtree: true}); });
var SG = {i: null};
function sgDaftar(i) { var id = i.getAttribute('data-dl'), d = id ? document.getElementById(id) : null; return d ? Array.prototype.map.call(d.options, function (o) { return o.value; }) : []; }
function sgTutup() { var l = el('sgList'); if (l) { l.remove(); } SG.i = null; }
function sgGambar(i) {
  var q = i.value.trim().toLowerCase(), a = sgDaftar(i).filter(function (x) { return !q || x.toLowerCase().indexOf(q) >= 0; }).filter(function (x) { return x.toLowerCase() !== q; }).slice(0, 8);
  var l = el('sgList'); if (!a.length) { sgTutup(); return; }
  if (!l) { l = document.createElement('div'); l.id = 'sgList'; l.className = 'sg-l'; l.setAttribute('role', 'listbox'); document.body.appendChild(l); }
  SG.i = i;
  var r = i.getBoundingClientRect(), tinggi = window.innerHeight - r.bottom;
  l.style.left = r.left + 'px'; l.style.width = r.width + 'px';
  if (tinggi < 170 && r.top > tinggi) { l.style.top = 'auto'; l.style.bottom = (window.innerHeight - r.top + 4) + 'px'; } else { l.style.bottom = 'auto'; l.style.top = (r.bottom + 4) + 'px'; }
  l.innerHTML = a.map(function (x, k) { return '<div class="sg-o' + (k === 0 ? ' on' : '') + '" role="option" data-v="' + esc(x) + '">' + esc(x) + '</div>'; }).join('');
}
function sgPilih(i, v) { i.value = v; sgTutup(); i.dispatchEvent(new Event('input', {bubbles: true})); }
document.addEventListener('focusin', function (e) {
  var i = e.target; if (!(i.tagName === 'INPUT' && (i.getAttribute('list') || i.getAttribute('data-dl')))) { return; }
  if (i.getAttribute('list')) { i.setAttribute('data-dl', i.getAttribute('list')); i.removeAttribute('list'); }
  sgGambar(i);
});
document.addEventListener('input', function (e) { var i = e.target; if (i.tagName === 'INPUT' && i.getAttribute('data-dl') && document.activeElement === i) { sgGambar(i); } });
document.addEventListener('focusout', function (e) { if (e.target.getAttribute && e.target.getAttribute('data-dl')) { setTimeout(sgTutup, 120); } });
document.addEventListener('mousedown', function (e) { var o = e.target.closest && e.target.closest('.sg-o'); if (o && SG.i) { e.preventDefault(); sgPilih(SG.i, o.getAttribute('data-v')); } });
document.addEventListener('keydown', function (e) {
  var l = el('sgList'); if (!l || !SG.i || e.target !== SG.i) { return; }
  var os = Array.prototype.slice.call(l.querySelectorAll('.sg-o')), k = os.findIndex(function (x) { return x.classList.contains('on'); });
  if (e.key === 'Escape') { e.stopPropagation(); sgTutup(); }
  else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (os[k]) { os[k].classList.remove('on'); } k = e.key === 'ArrowDown' ? Math.min(os.length - 1, k + 1) : Math.max(0, k - 1); os[k].classList.add('on'); os[k].scrollIntoView({block: 'nearest'}); }
  else if (e.key === 'Enter' && os[k]) { e.preventDefault(); sgPilih(SG.i, os[k].getAttribute('data-v')); }
});
window.addEventListener('scroll', function (e) { if (SG.i && !(e.target && e.target.id === 'sgList')) { sgTutup(); } }, true);
window.addEventListener('resize', sgTutup);

/* ---------- Tanggal: tampil dd/mm/yyyy (sama untuk semua bahasa); nilai kirim tetap AAAA-BB-HH ---------- */
var TGL = {h: null, y: 0, m: 0, pilih: '', rg: null};
function tglPanjang(iso) {   // Index 605: 'Senin, 30 November 2026' (nama hari, tanggal, nama bulan penuh, tahun); mengikuti bahasa
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) { return ''; }
  var d = new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10), 12));
  var hr = BAHASA === 'en' ? ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] : ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  return hr[d.getUTCDay()] + ', ' + iso.slice(8, 10) + ' ' + tglNamaBulan(+iso.slice(5, 7) - 1) + ' ' + iso.slice(0, 4);
}
function tglF(id, iso, min, ro, maks, panjang) {   // ro: hanya lewat kalender (kolom tidak dapat diketik); panjang: tampil 'dddd, dd mmmm yyyy' (hanya bersama ro)
  var tampil = /^\d{4}-\d{2}-\d{2}$/.test(iso || '') ? (panjang && ro ? tglPanjang(iso) : iso.slice(8) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4)) : '';
  return '<div class="pf tg"><input class="tgl-i" type="text" ' + (ro ? 'readonly inputmode="none" onclick="tglBuka(this.parentNode.querySelector(\'.tg-b\'))" style="cursor:pointer" aria-haspopup="dialog" ' : 'inputmode="numeric" ') + 'autocomplete="off" ' + (panjang && ro ? 'data-pj="1" placeholder="Pilih tanggal" ' : 'maxlength="10" placeholder="dd/mm/yyyy" ') + 'value="' + esc(tampil) + '" oninput="tglInput(this)">' +
    '<button type="button" class="tg-b" aria-label="Pilih tanggal" title="Pilih tanggal" onclick="tglBuka(this)"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg></button></div>' +
    '<input type="hidden" id="' + id + '" value="' + esc(iso || '') + '"' + (min ? ' data-min="' + esc(min) + '"' : '') + (maks ? ' data-max="' + esc(maks) + '"' : '') + '>';
}
function formGrid(k) {
  if (!k || k.classList.contains('fgrid')) { return; }
  var g = null;
  Array.prototype.slice.call(k.children).forEach(function (c) {
    if (c.tagName === 'LABEL') {
      g = document.createElement('div'); g.className = 'fg' + (/Orang$/.test(c.getAttribute('for') || '') ? ' fw' : '');
      k.insertBefore(g, c); g.appendChild(c);
    } else if (g && (c.tagName === 'SELECT' || c.tagName === 'INPUT' || c.tagName === 'TEXTAREA' || c.classList.contains('galat') || c.classList.contains('pf'))) { g.appendChild(c); }
    else { g = null; c.classList.add('fw'); }
  });
  var kk = Array.prototype.slice.call(k.children), tb = [], q = kk.length - 1;
  while (q >= 0 && kk[q].tagName === 'BUTTON') { kk[q].classList.remove('fw'); tb.unshift(kk[q]); q--; }
  if (tb.length) { var fa = document.createElement('div'); fa.className = 'fa'; k.insertBefore(fa, tb[0]); tb.forEach(function (b) { fa.appendChild(b); }); }
  k.classList.add('fgrid');
}
function tglNamaBulan(i) { try { return new Date(2000, i, 1).toLocaleDateString(BAHASA === 'en' ? 'en-GB' : 'id-ID', {month: 'long'}); } catch (e) { return String(i + 1); } }
function rkKalBuka(iso, cb, ada) {   // kalender bulanan untuk memilih tanggal RKH/Submission (memakai komponen kalender yang sama dengan isian tanggal)
  var d = new Date(); if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) { iso = rkIsoHariIni(); }
  TGL.rg = null; TGL.h = null; TGL.t = null; TGL.cb = cb; TGL.pilih = iso; TGL.y = +iso.slice(0, 4); TGL.m = +iso.slice(5, 7) - 1;
  TGL.ada = {}; (ada || []).forEach(function (t) { TGL.ada[t] = 1; });
  tglGambar();
}
function rkKalRentang(a, b, cb) {   // kalender pemilih rentang periode: ketuk tanggal mulai lalu tanggal selesai, lalu Terapkan
  var ok = function (x) { return /^\d{4}-\d{2}-\d{2}$/.test(x || ''); }, ref = ok(a) ? a : rkIsoHariIni();
  TGL.h = null; TGL.t = null; TGL.cb = null; TGL.ada = null; TGL.pilih = ''; TGL.rg = {a: ok(a) ? a : '', b: ok(b) ? b : '', cb: cb};
  TGL.y = +ref.slice(0, 4); TGL.m = +ref.slice(5, 7) - 1; tglGambar();
}
function tglKelRg(iso) {
  var r = TGL.rg; if (!r) { return iso === TGL.pilih ? ' pl' : ''; }
  var k = iso === r.a || iso === r.b ? ' pl' : ''; if (r.a && r.b && iso > r.a && iso < r.b) { k += ' rgm'; }
  if (r.a && r.b && r.a !== r.b) { if (iso === r.a) { k += ' rgs'; } if (iso === r.b) { k += ' rge'; } }
  return k;
}
function tglRgInfo() {
  var r = TGL.rg, i = el('tcRg'), b = el('tcTerap'); if (!r) { return; }
  var f = function (x) { return pjTglK(x) + ' ' + x.slice(0, 4); };
  if (i) { i.textContent = r.a && r.b ? f(r.a) + '  →  ' + f(r.b) : r.a ? f(r.a) + '  →  ' + tt('pilih tanggal selesai') : tt('Pilih tanggal mulai'); }
  if (b) { b.disabled = !(r.a && r.b); }
}
function tglRgPilih(iso) {
  var r = TGL.rg; if (!r.a || (r.a && r.b)) { r.a = iso; r.b = ''; } else if (iso < r.a) { r.b = r.a; r.a = iso; } else { r.b = iso; }
  tglGanti(0); tglRgInfo();
}
function tglRgTerap() { var r = TGL.rg; if (!r || !r.a || !r.b) { return; } var f = r.cb; TGL.rg = null; tglTutup(); if (f) { f(r.a, r.b); } }
function tglBuka(b) {
  TGL.cb = null; TGL.ada = null; TGL.rg = null;
  var w = b.closest('.pf'), h = w.nextElementSibling, t = w.querySelector('.tgl-i'), d = new Date();
  var iso = /^\d{4}-\d{2}-\d{2}$/.test(h.value) ? h.value : '';
  TGL.h = h; TGL.t = t; TGL.pilih = iso;
  TGL.y = iso ? +iso.slice(0, 4) : d.getFullYear(); TGL.m = iso ? +iso.slice(5, 7) - 1 : d.getMonth();
  tglGambar();
}
function tglTutup() { var e = el('tglPop'); if (e) { tutupAnim(e); } }
function tglGeser(n) { TGL.m += n; if (TGL.m < 0) { TGL.m = 11; TGL.y--; } else if (TGL.m > 11) { TGL.m = 0; TGL.y++; } tglGanti(n); }
function tglSet(y, m) { var lama = TGL.y * 12 + TGL.m; if (y) { TGL.y = Math.min(2100, Math.max(1900, +y)); } if (m !== null && m !== undefined) { TGL.m = +m; } tglGanti(TGL.y * 12 + TGL.m >= lama ? 1 : -1); }
function tglLiburAda(iso) { return !!(typeof RK !== 'undefined' && RK.libur && RK.libur[iso]); }
function tglGrid() {   // isi kisi tanggal bulan TGL.m/TGL.y; Minggu dan hari libur merah
  var hr = new Date(), hrIso = hr.getFullYear() + '-' + pad2(hr.getMonth() + 1) + '-' + pad2(hr.getDate());
  var awal = new Date(TGL.y, TGL.m, 1).getDay(), hari = new Date(TGL.y, TGL.m + 1, 0).getDate(), geser = (awal + 6) % 7;
  var nm = BAHASA === 'en' ? ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] : ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
  var g = '', i, mn = TGL.h && TGL.h.getAttribute('data-min') || '', mx = TGL.h && TGL.h.getAttribute('data-max') || '';
  for (i = 0; i < 7; i++) { g += '<span class="tc-h' + (i === 6 ? ' mg' : '') + '">' + nm[i] + '</span>'; }
  for (i = 0; i < geser; i++) { g += '<span></span>'; }
  for (i = 1; i <= hari; i++) {
    var iso = TGL.y + '-' + pad2(TGL.m + 1) + '-' + pad2(i), kol = (geser + i - 1) % 7;
    var mati = (mn && iso < mn) || (mx && iso > mx), ketT = TGL.h && TGL.h.getAttribute('data-ket') || '';
    g += '<button type="button"' + (mati ? ' disabled' + (ketT ? ' title="' + esc(ketT) + '"' : '') : '') + ' class="tc-d' + (mati ? ' tk' : '') + tglKelRg(iso) + (iso === hrIso ? ' hr' : '') + (TGL.ada && TGL.ada[iso] ? ' ada' : '') + (kol === 6 || tglLiburAda(iso) ? ' mg' : '') + '" onclick="tglPilihHari(' + i + ')">' + i + '</button>';
  }
  for (i = geser + hari; i < 42; i++) { g += '<span aria-hidden="true"></span>'; }   // v259: selalu 6 baris agar tinggi kalender tetap (tidak melompat saat ganti bulan)
  return g;
}
function tglGanti(arah) {   // ganti bulan: kisi bergeser (tanpa membangun ulang popup); tepi atas kartu tetap, tepi bawah menyesuaikan jumlah baris
  var e = el('tglPop'); if (!e) { return; }
  var gw = e.querySelector('.tc-gw'), bl = e.querySelector('.tc-bln'), th = e.querySelector('.tc-thn');
  bl.value = String(TGL.m); th.value = String(TGL.y);
  Array.prototype.slice.call(gw.querySelectorAll('.tc-g')).slice(0, -1).forEach(function (x) { x.remove(); });   // selesaikan geseran sebelumnya
  var lama = gw.querySelector('.tc-g'), baru = document.createElement('div'); baru.className = 'tc-g'; baru.innerHTML = tglGrid();
  var kurang = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (kurang || !arah) { gw.replaceChild(baru, lama); gw.style.height = ''; return; }
  var h0 = lama.offsetHeight; gw.style.height = h0 + 'px';
  lama.classList.add('ke'); baru.classList.add('ke'); baru.style.transform = 'translateX(' + (arah > 0 ? 36 : -36) + 'px)'; baru.style.opacity = '0';
  gw.appendChild(baru);
  var h1 = baru.offsetHeight; void baru.offsetWidth;
  lama.style.transform = 'translateX(' + (arah > 0 ? -36 : 36) + 'px)'; lama.style.opacity = '0';
  baru.style.transform = 'translateX(0)'; baru.style.opacity = '1'; gw.style.height = h1 + 'px';
  setTimeout(function () { if (lama.parentNode) { lama.remove(); } baru.classList.remove('ke'); baru.style.transform = ''; baru.style.opacity = ''; gw.style.height = ''; }, 260);
}
function tglGambar() {
  tglTutup();
  var o = '', i;
  for (i = 0; i < 12; i++) { o += '<option value="' + i + '"' + (i === TGL.m ? ' selected' : '') + '>' + esc(tglNamaBulan(i)) + '</option>'; }
  var th = '';
  for (i = 2100; i >= 1900; i--) { th += '<option value="' + i + '"' + (i === TGL.y ? ' selected' : '') + '>' + i + '</option>'; }
  var e = document.createElement('div'); e.id = 'tglPop'; e.className = 'dlg'; e.onclick = function (ev) { if (ev.target === e) { tglTutup(); } };
  e.innerHTML = '<div class="tc"><div class="tc-a"><button type="button" class="tc-n" aria-label="' + esc(tt('Bulan sebelumnya')) + '" onclick="tglGeser(-1)">&#8249;</button>' +
    '<select class="tc-bln" aria-label="' + esc(tt('Bulan')) + '" onchange="tglSet(null,this.value)">' + o + '</select><select class="tc-thn" aria-label="' + esc(tt('Tahun')) + '" onchange="tglSet(this.value,null)">' + th + '</select>' +
    '<button type="button" class="tc-n" aria-label="' + esc(tt('Bulan berikutnya')) + '" onclick="tglGeser(1)">&#8250;</button></div>' +
    '<div class="tc-gw"><div class="tc-g">' + tglGrid() + '</div></div>' + (TGL.h && TGL.h.getAttribute('data-ket') ? '<p class="tc-ket">' + esc(TGL.h.getAttribute('data-ket')) + '</p>' : '') +
    (TGL.rg ? '<div class="tc-rg" id="tcRg"></div><div class="tc-f"><button type="button" id="tcTerap" onclick="tglRgTerap()">' + esc(tt('Terapkan')) + '</button><button type="button" class="s" onclick="tglTutup()">' + esc(tt('Tutup')) + '</button></div></div>'
      : '<div class="tc-f"><button type="button" class="s" onclick="tglHariIni()">' + esc(tt('Hari ini')) + '</button>' + (TGL.cb ? '' : '<button type="button" class="s" onclick="tglKosong()">' + esc(tt('Kosongkan')) + '</button>') + '<button type="button" class="s" onclick="tglTutup()">' + esc(tt('Tutup')) + '</button></div></div>');
  var pn = el('rkPanel'), dalam = pn && TGL.h && TGL.h.id === 'rkTglForm';
  if (dalam) { e.classList.add('di-panel'); pn.appendChild(e); } else { document.body.appendChild(e); }   // dari form rencana: kalender tampil di dalam panel
  tglRgInfo(); var tc = e.querySelector('.tc'), TT = TGL.rg ? 510 : 470;   // tepi atas tetap; hanya tepi bawah yang bergeser saat jumlah baris berubah
  if (dalam) { var pr = pn.getBoundingClientRect(), fr = TGL.t.getBoundingClientRect(); tc.style.margin = Math.max(8, Math.min(fr.bottom - pr.top + 8, pr.height - TT)) + 'px auto 0'; }
  else { tc.style.margin = Math.max(16, Math.round((window.innerHeight - TT) / 2)) + 'px auto 0'; }
}
function tglIsi(iso) {
  if (TGL.cb) { var f = TGL.cb; TGL.cb = null; tglTutup(); if (iso) { f(iso); } return; }
  var t = TGL.t;
  if (t && t.getAttribute('data-pj')) {   // Index 605: kolom tampil panjang (hanya-baca): isi tampilan, nilai kirim ISO langsung ke kolom tersembunyi
    var hp = t.closest('.pf').nextElementSibling; t.value = iso ? tglPanjang(iso) : ''; hp.value = iso || '';
    tglTutup(); if (hp.id === 'rkTglForm' && /^\d{4}-\d{2}-\d{2}$/.test(iso) && typeof rkFormGantiTgl === 'function') { rkFormGantiTgl(iso); } return;
  }
  t.value = iso ? iso.slice(8) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4) : '';
  tglInput(t); tglTutup();
}
function tglPilihHari(d) { if (TGL.rg) { tglRgPilih(TGL.y + '-' + pad2(TGL.m + 1) + '-' + pad2(d)); return; } tglIsi(TGL.y + '-' + pad2(TGL.m + 1) + '-' + pad2(d)); }
function tglHariIni() { var d = new Date(); if (TGL.cb) { tglIsi(rkIsoHariIni()); return; } tglIsi(d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate())); }
function tglKosong() { tglIsi(''); }
function tglInput(x) {
  var d = x.value.replace(/\D/g, '').slice(0, 8), t = d;
  if (d.length > 4) { t = d.slice(0, 2) + '/' + d.slice(2, 4) + '/' + d.slice(4); } else if (d.length > 2) { t = d.slice(0, 2) + '/' + d.slice(2); }
  x.value = t;
  var h = x.closest('.pf').nextElementSibling, iso = '';
  if (d.length === 8) {
    var dd = +d.slice(0, 2), mm = +d.slice(2, 4), yy = +d.slice(4), dt = new Date(yy, mm - 1, dd);
    if (dt.getFullYear() === yy && dt.getMonth() === mm - 1 && dt.getDate() === dd) { iso = yy + '-' + pad2(mm) + '-' + pad2(dd); } else { iso = t; }   // tidak sah: server menolak dengan pesannya
  } else if (d.length) { iso = t; }
  h.value = iso;
  if (h.id === 'rkTglForm' && /^\d{4}-\d{2}-\d{2}$/.test(iso) && typeof rkFormGantiTgl === 'function') { rkFormGantiTgl(iso); }
}

/* ---------- Media sosial: awalan tetap, tautan yang bisa diklik ---------- */
var SOS_AWAL = {linkedin: 'https://www.linkedin.com/in/', instagram: '@'};
function sosNorm(f, t) {
  t = String(t == null ? '' : t).trim();
  if (f === 'linkedin') { t = t.replace(/^https?:\/\/([a-z0-9-]+\.)?linkedin\.com\/(in\/)?/i, '').replace(/^(www\.)?linkedin\.com\/(in\/)?/i, '').replace(/[\/?#].*$/, ''); }
  else if (f === 'instagram') { t = t.replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/^(www\.)?instagram\.com\//i, '').replace(/^@+/, '').replace(/[\/?#].*$/, ''); }
  return t;
}
function sosInput(x) { var f = x.getAttribute('data-f'), b = sosNorm(f, x.value); if (b !== x.value) { x.value = b; } }
function tautWa(telp) {
  var d = String(telp || '').replace(/[^\d+]/g, ''); if (!d) { return ''; }
  if (d.charAt(0) === '+') { d = d.slice(1); } else if (d.charAt(0) === '0') { d = '62' + d.slice(1); }
  return /^\d{8,16}$/.test(d) ? 'https://wa.me/' + d : '';
}
function tautSos(jenis, nilai) {
  var v = String(nilai || '').trim(); if (!v) { return '<span class="m">—</span>'; }
  var href = '', teks = v;
  if (jenis === 'telp') { href = tautWa(v); }
  else if (jenis === 'linkedin') {
    if (/^https?:\/\//i.test(v) && /linkedin\.com\//i.test(v)) { href = v; teks = sosNorm('linkedin', v) || v; }
    else { teks = sosNorm('linkedin', v); href = teks ? 'https://www.linkedin.com/in/' + encodeURIComponent(teks) : ''; }
  } else if (jenis === 'instagram') {
    var u = sosNorm('instagram', v); teks = u ? '@' + u : v; href = u ? 'https://instagram.com/' + encodeURIComponent(u) : '';
  }
  return href ? '<a class="tk" href="' + esc(href) + '" target="_blank" rel="noopener noreferrer">' + esc(teks) + '</a>' : esc(teks);
}
async function bukaKontak(id, ev) {
  if (ev) { ev.preventDefault(); ev.stopPropagation(); }
  dlg('<div class="tengah"><div class="spin"></div>Memuat kontak…</div>');
  var r = await ambil('kontak_anggota', {id: id});
  if (r.kode_hasil !== 'OK') { dlg('<h3>Kontak</h3><p class="galat">' + esc((r.data && r.data.alasan) || 'Tidak dapat memuat kontak') + '</p><button class="s" onclick="tutupDlg()">Tutup</button>'); return; }
  var d = r.data;
  dlg('<h3>' + esc(d.nama) + '</h3>' +
    '<div class="par"><div class="m">WhatsApp</div><div>' + tautSos('telp', d.telp) + '</div></div>' +
    '<div class="par"><div class="m">LinkedIn</div><div>' + tautSos('linkedin', d.linkedin) + '</div></div>' +
    '<div class="par"><div class="m">Instagram</div><div>' + tautSos('instagram', d.instagram) + '</div></div>' +
    '<p><button class="s" onclick="tutupDlg()">Tutup</button></p>');
}


/* ---------- Tanggal lahir: roda tiga kolom (bulan, tanggal, tahun) ---------- */
function dfTglLahir(label, f, v, o) {
  o = o || {}; var g = REG.galat[f], a = (v && v[f]) || '';
  return '<label>' + esc(label) + ' <span>*</span></label><input type="hidden" data-f="' + f + '" value="' + esc(a) + '">' +
    '<div class="rentang' + (a ? '' : ' kosong') + '" id="tlBtn_' + f + '" role="button" tabindex="0" onclick="tlBuka(\'' + f + '\')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){tlBuka(\'' + f + '\');event.preventDefault();}">' + esc(a ? tglIndah(a) : 'Pilih tanggal') + '</div>' +
    (g ? '<div class="galat">' + esc(g) + '</div>' : '');
}
var TL = {f: '', m: 0, d: 1, y: 2000, yMin: 1930, yMax: 0, cb: null, judul: ''};
function tlNamaBulan() { return BAHASA === 'en' ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] : ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']; }
function tlHari(y, m) { return new Date(y, m + 1, 0).getDate(); }
function tlKolom(id, items, idx) {
  return '<div class="tl-l" id="' + id + '" role="listbox">' + items.map(function (t, i) { return '<div class="tl-i' + (i === idx ? ' on' : '') + '" data-i="' + i + '" role="option">' + esc(t) + '</div>'; }).join('') + '</div>';
}
function tlBuka(f) {
  var inp = document.querySelector('[data-f="' + f + '"]'), v = inp ? inp.value : '', now = new Date();
  TL.f = f; TL.m = 0; TL.d = 1; TL.y = 2000; TL.cb = null; TL.yMin = 1930; TL.yMax = now.getFullYear(); TL.judul = 'Tanggal Lahir';
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) { var p = v.split('-'); TL.y = +p[0]; TL.m = +p[1] - 1; TL.d = +p[2]; }
  tlRakit(f);
}
function tlBukaTgl(judul, iso, yMin, yMax, cb) {   // roda tanggal serbaguna: hasil dikirim ke cb(iso)
  var p = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso.split('-') : rkIsoHariIni().split('-');
  TL.f = ''; TL.cb = cb; TL.yMin = yMin; TL.yMax = yMax; TL.judul = judul; TL.y = Math.max(yMin, Math.min(yMax, +p[0])); TL.m = +p[1] - 1; TL.d = +p[2];
  tlRakit('');
}
function tlRakit(f) {
  var sh = document.createElement('div'); sh.id = 'tlSheet'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true');
  sh.innerHTML = '<div class="tl-k"><div class="tl-t">' + esc(TL.judul) + '</div><div class="tl-c" id="tlC"></div>' +
    '<div class="tl-a"><button type="button" aria-label="Simpan" onclick="tlSimpan()">✓</button><button type="button" aria-label="Tutup" onclick="tlTutup()">✕</button></div></div>';
  document.body.appendChild(sh); document.addEventListener('keydown', tlEsc);
  sh.addEventListener('mousedown', function (e) { if (e.target === sh) { tlTutup(); } });
  tlGambar(true);
  requestAnimationFrame(function () { tlPosisi(sh, f); });
}
// Layar lebar: tampil sebagai popover tepat di bawah (atau di atas) kolomnya; layar sempit: di tengah.
function tlPosisi(sh, f) {
  var b = el('tlBtn_' + f), k = sh.firstChild; if (!b || window.innerWidth < 900) { return; }
  var r = b.getBoundingClientRect(), W = k.offsetWidth, H = k.offsetHeight, vw = window.innerWidth, vh = window.innerHeight;
  sh.classList.add('pop');
  var kiri = Math.max(8, Math.min(r.left, vw - W - 8)), atas = r.bottom + 6;
  if (atas + H > vh - 8) { atas = (r.top - H - 6 >= 8) ? r.top - H - 6 : Math.max(8, vh - H - 8); }
  k.style.left = kiri + 'px'; k.style.top = atas + 'px';
}
function tlEsc(e) { if (e.key === 'Escape') { tlTutup(); } else if (e.key === 'Enter') { tlSimpan(); } }
function tlTutup() { TL.cb = null; var x = el('tlSheet'); if (x) { tutupAnim(x); } document.removeEventListener('keydown', tlEsc); }
function tlGambar(awal) {
  var th = TL.yMax, tahun = [], hari = [], n = tlHari(TL.y, TL.m);
  for (var y = th; y >= TL.yMin; y--) { tahun.push(y); }
  for (var d = 1; d <= n; d++) { hari.push(d); }
  if (TL.d > n) { TL.d = n; }
  var c = el('tlC'), st = awal ? [0, 0, 0] : [el('tlM').scrollTop, el('tlD').scrollTop, el('tlY').scrollTop];
  c.innerHTML = tlKolom('tlM', tlNamaBulan(), TL.m) + tlKolom('tlD', hari, TL.d - 1) + tlKolom('tlY', tahun, th - TL.y);
  el('tlM').scrollTop = TL.m * 44; el('tlD').scrollTop = (TL.d - 1) * 44; el('tlY').scrollTop = (th - TL.y) * 44;
  [['tlM', 'm'], ['tlD', 'd'], ['tlY', 'y']].forEach(function (k) {
    var l = el(k[0]), t;
    l.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(function () { tlAmbil(k[1], Math.round(l.scrollTop / 44)); }, 90); });
    l.addEventListener('click', function (e) { var it = e.target.closest('.tl-i'); if (it) { l.scrollTo({top: +it.getAttribute('data-i') * 44, behavior: 'smooth'}); } });
  });
}
function tlAmbil(k, i) {
  var th = TL.yMax, n = k === 'm' ? 12 : (k === 'd' ? tlHari(TL.y, TL.m) : th - TL.yMin + 1);
  i = Math.max(0, Math.min(n - 1, i));
  var lama = TL.y + '-' + TL.m;
  if (k === 'm') { TL.m = i; } else if (k === 'd') { TL.d = i + 1; } else { TL.y = th - i; }
  var kolom = {m: 'tlM', d: 'tlD', y: 'tlY'}[k];
  document.querySelectorAll('#' + kolom + ' .tl-i').forEach(function (x, j) { x.classList.toggle('on', j === i); });
  if (k !== 'd' && lama !== TL.y + '-' + TL.m && tlHari(TL.y, TL.m) !== document.querySelectorAll('#tlD .tl-i').length) { tlGambar(false); }
}
function tlSimpan() {
  if (TL.cb) { var cb = TL.cb, iso = TL.y + '-' + pad2(TL.m + 1) + '-' + pad2(TL.d); TL.cb = null; tlTutup(); cb(iso); return; }
  var f = TL.f, inp = document.querySelector('[data-f="' + f + '"]'), b = el('tlBtn_' + f);
  if (inp) { inp.value = TL.y + '-' + pad2(TL.m + 1) + '-' + pad2(TL.d); inp.dispatchEvent(new Event('change', {bubbles: true})); }
  if (b) { b.textContent = tglIndah(inp.value); b.classList.remove('kosong'); }
  tlTutup();
}

/* ---------- Periode (satu isian, pemilih rentang tanggal) ---------- */
var PS = {a: '', b: '', sm: false, awal: null, izin: false, tunggu: false};
function pad2(n) { return (n < 10 ? '0' : '') + n; }
function tglKode(y, m, d) { return y + '-' + pad2(m + 1) + '-' + pad2(d); }
function tglIndah(t) {
  if (!t) { return ''; }
  var p = t.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]);
  return d.toLocaleDateString(BAHASA === 'en' ? 'en-GB' : 'id-ID', {day: 'numeric', month: 'short', year: 'numeric'});
}
function dfPeriode(v, sm) {   // Web 1089: tombol periode membuka kalender rentang TEMPS (tanpa batas tanggal); isian tersembunyi tetap periode_mulai/periode_selesai
  var a = v.periode_mulai || '', b = v.periode_selesai || '', g = REG.galat.periode_mulai || REG.galat.periode_selesai || REG.galat.periode;
  var t = (a && b) ? tglIndah(a) + ' – ' + tglIndah(b) : '', aksi = 'dfPerKal()';
  return '<label>' + esc(sm ? 'Periode PKL' : 'Periode Magang/Penelitian') + ' <span>*</span></label>' +
    '<input type="hidden" data-f="periode_mulai" value="' + esc(a) + '"><input type="hidden" data-f="periode_selesai" value="' + esc(b) + '">' +
    '<div class="rentang' + (t ? '' : ' kosong') + '" id="dfPerBtn" role="button" tabindex="0" onclick="' + aksi + '" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){' + aksi + ';event.preventDefault();}">' + esc(t || 'Pilih tanggal mulai sampai selesai') + '</div>' +
    '<div class="m" id="dfPerPeringat" role="status">' + esc(dfPerPeringat(a, b)) + '</div>' +
    (g ? '<div class="galat">' + esc(g) + '</div>' : '');
}
function dfPerPeringat(a, b) {   // peringatan lembut (tidak menghalangi): menangkap salah ketik tahun; server tidak membatasi tanggal
  var ok = function (x) { return /^\d{4}-\d{2}-\d{2}$/.test(x || ''); }; if (!ok(a) || !ok(b)) { return ''; }
  var pa = a.split('-'), pb = b.split('-'), da = new Date(+pa[0], +pa[1] - 1, +pa[2]), db = new Date(+pb[0], +pb[1] - 1, +pb[2]), now = new Date();
  var bln = function (x, y) { return (y.getFullYear() - x.getFullYear()) * 12 + y.getMonth() - x.getMonth(); };
  if (bln(da, now) > 12) { return tt('Tanggal mulai lebih dari 12 bulan yang lalu. Pastikan tahunnya sudah benar.'); }
  if (bln(da, db) > 24) { return tt('Periode lebih dari 24 bulan. Pastikan tanggalnya sudah benar.'); }
  return '';
}
function dfPerKal() {
  var h1 = document.querySelector('[data-f=periode_mulai]'), h2 = document.querySelector('[data-f=periode_selesai]'); if (!h1 || !h2) { return; }
  rkKalRentang(h1.value, h2.value, function (a, b) {
    h1.value = a; h2.value = b;
    var btn = el('dfPerBtn'); if (btn) { btn.textContent = tglIndah(a) + ' – ' + tglIndah(b); btn.className = 'rentang'; }
    var pr = el('dfPerPeringat'); if (pr) { pr.textContent = dfPerPeringat(a, b); }
  });
}
function perHeader() {
  var t = PS.a ? (PS.izin && PS.a === PS.b ? tglIndah(PS.a) : tglIndah(PS.a) + ' – ' + (PS.b ? tglIndah(PS.b) : '…')) : (PS.izin ? 'Pilih tanggal' : 'Pilih tanggal mulai dan selesai');
  el('perR').textContent = t; el('perSimpan').disabled = !(PS.a && PS.b);
}
function perBadan() {
  var en = BAHASA === 'en', now = new Date(), hariIni = tglKode(now.getFullYear(), now.getMonth(), now.getDate()), h = '';
  for (var n = 0; n < PS.n; n++) {
    var d0 = new Date(PS.awal.getFullYear(), PS.awal.getMonth() + n, 1), y = d0.getFullYear(), m = d0.getMonth();
    var awal = (d0.getDay() + 6) % 7, jml = new Date(y, m + 1, 0).getDate();
    h += '<div class="ps-m" id="perM_' + y + '-' + pad2(m + 1) + '">' + esc(d0.toLocaleDateString(en ? 'en-GB' : 'id-ID', {month: 'long', year: 'numeric'})) + '</div><div class="ps-g">';
    for (var i = 0; i < awal; i++) { h += '<div></div>'; }
    for (var d = 1; d <= jml; d++) {
      var k = tglKode(y, m, d), kol = (awal + d - 1) % 7, kls = 'cd', ik = 'cdn';
      if (PS.a && PS.b && k > PS.a && k < PS.b) { kls += ' mid'; if (kol === 0 || d === 1) { kls += ' rl'; } if (kol === 6 || d === jml) { kls += ' rr'; } }
      else if (PS.a && PS.b && PS.a !== PS.b && k === PS.a) { kls += ' rs'; }
      else if (PS.a && PS.b && PS.a !== PS.b && k === PS.b) { kls += ' re'; }
      if (k === PS.a || k === PS.b) { ik += ' on'; } else if (k === hariIni) { ik += ' ini'; }
      h += '<div class="' + kls + '" role="button" onclick="perPilih(\'' + k + '\')"><span class="' + ik + '">' + d + '</span></div>';
    }
    h += '</div>';
  }
  return h;
}
function perBuka(sm, izin, satu) {   // izin=true: pemilih tanggal izin (satu hari atau rentang)
  var ha = izin ? el(satu ? 'isTgl' : 'khDari') : document.querySelector('[data-f=periode_mulai]'), hb = izin ? el(satu ? 'isTgl' : 'khSampai') : document.querySelector('[data-f=periode_selesai]'), en = BAHASA === 'en';
  PS.a = ha.value; PS.b = hb.value || ha.value; PS.sm = sm; PS.izin = !!izin; PS.satu = !!satu; PS.tunggu = false;
  var now = new Date(), awal = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  if (PS.a) { var p = PS.a.split('-'), d0 = new Date(+p[0], +p[1] - 1, 1); if (d0 < awal) { awal = d0; } }
  PS.awal = awal; PS.n = 36;
  var hr = en ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] : ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
  var sh = document.createElement('div'); sh.id = 'perSheet'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true');
  sh.innerHTML = '<div><div class="ps-h"><div class="ps-top"><button type="button" aria-label="Tutup" onclick="perTutup()">✕</button><button type="button" id="perSimpan" onclick="perSimpan()" disabled>Simpan</button></div>' +
    '<div class="ps-lbl">' + esc(izin ? 'Tanggal izin' : (sm ? 'Periode PKL' : 'Periode Magang/Penelitian')) + '</div><div class="ps-r" id="perR"></div></div>' +
    '<div class="ps-w">' + hr.map(function (x) { return '<div>' + x + '</div>'; }).join('') + '</div><div class="ps-b" id="perB"></div></div>';
  var dk = izin && el('dlg') && el('dlg').firstElementChild;   // pemilih tanggal izin berada di dalam dialog, selebar dialog
  if (dk) { sh.className = 'perDlg'; dk.style.position = 'relative'; dk.scrollTop = 0; dk.appendChild(sh); } else { document.body.appendChild(sh); }
  document.addEventListener('keydown', perEsc);
  el('perB').innerHTML = perBadan(); perHeader();
  var tm = el('perM_' + (PS.a ? PS.a.slice(0, 7) : tglKode(now.getFullYear(), now.getMonth(), 1).slice(0, 7)));
  if (tm) { el('perB').scrollTop = tm.offsetTop - el('perB').offsetTop - 4; }
}
function perEsc(e) { if (e.key === 'Escape') { perTutup(); } }
function perTutup() { var x = el('perSheet'); if (x) { tutupAnim(x); } document.removeEventListener('keydown', perEsc); }
function perPilih(k) {
  if (PS.izin && PS.satu) { PS.a = k; PS.b = k; var b1 = el('perB'), st1 = b1.scrollTop; b1.innerHTML = perBadan(); b1.scrollTop = st1; perHeader(); return; }   // izin sebagian hari: pilihan tunggal
  if (PS.izin) {   // satu ketukan = satu hari; ketukan kedua = rentang (urutan tanggal otomatis)
    if (!PS.tunggu) { PS.a = k; PS.b = k; PS.tunggu = true; }
    else { if (k < PS.a) { PS.b = PS.a; PS.a = k; } else { PS.b = k; } PS.tunggu = false; }
    var b0 = el('perB'), st0 = b0.scrollTop; b0.innerHTML = perBadan(); b0.scrollTop = st0; perHeader(); return;
  }
  if (!PS.a || PS.b) { PS.a = k; PS.b = ''; }
  else if (k < PS.a) { PS.a = k; }
  else if (k === PS.a) { return; }
  else { PS.b = k; }
  var b = el('perB'), st = b.scrollTop; b.innerHTML = perBadan(); b.scrollTop = st; perHeader();   // tidak menutup: pengguna dapat memeriksa dulu
}
function perSimpan() {
  if (!(PS.a && PS.b)) { return; }
  if (PS.izin && PS.satu) { el('isTgl').value = PS.a; el('isTglTampil').textContent = tglIndah(PS.a); perTutup(); return; }
  if (PS.izin) { el('khDari').value = PS.a; el('khSampai').value = PS.b; el('khRentang').textContent = PS.a === PS.b ? tglIndah(PS.a) : tglIndah(PS.a) + ' – ' + tglIndah(PS.b); perTutup(); return; }
  document.querySelector('[data-f=periode_mulai]').value = PS.a; document.querySelector('[data-f=periode_selesai]').value = PS.b;
  var btn = el('dfPerBtn'); btn.textContent = tglIndah(PS.a) + ' – ' + tglIndah(PS.b); btn.className = 'rentang';
  perTutup();
}
