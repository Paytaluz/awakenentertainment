/* Shared behaviour: language, box list, product sheet, page widgets */
(function () {
  var TB = window.TB, doc = document, html = doc.documentElement;
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  var bySlug = {}; TB.products.forEach(function (p) { bySlug[p.slug] = p; });
  var brandOf = {}; TB.brands.forEach(function (b) { brandOf[b.id] = b; });
  var typeOf = {}; TB.types.forEach(function (t) { typeOf[t[0]] = t; });

  /* storage */
  var mem = {};
  function load(k) { try { return localStorage.getItem('tb.' + k); } catch (e) { return mem[k] || null; } }
  function save(k, v) { mem[k] = v; try { localStorage.setItem('tb.' + k, v); } catch (e) {} }

  /* language */
  var lang = new URLSearchParams(location.search).get('lang') || load('lang') || 'en';
  if (lang !== 'my') lang = 'en';
  var EN = {};
  $$('[data-t]').forEach(function (el) { EN[el.getAttribute('data-t')] = el.innerHTML; });
  $$('[data-tp]').forEach(function (el) { EN[el.getAttribute('data-tp')] = el.placeholder; });
  function num(n) {
    var s = typeof n === 'number' ? n.toLocaleString('en-US', { maximumFractionDigits: 1 }) : String(n);
    return lang === 'my' ? s.replace(/\d/g, function (d) { return String.fromCharCode(0x1040 + +d); }) : s;
  }
  function t(k, n) {
    var v = (TB.ui[k] || [k, k])[lang === 'my' ? 1 : 0];
    return n === undefined ? v : v.replace('{n}', typeof n === 'number' ? num(n) : n);
  }
  function name(p) { return lang === 'my' ? p.my : p.en; }
  function typeName(p) { return typeOf[p.type][lang === 'my' ? 2 : 1]; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var watchers = [];
  function onLang(f) { watchers.push(f); f(); }
  function setLang(l) {
    lang = l; html.lang = l; save('lang', l);
    $$('[data-t]').forEach(function (el) { var k = el.getAttribute('data-t'); var v = l === 'my' ? TB.my[k] : EN[k]; if (v !== undefined) el.innerHTML = v; });
    $$('[data-tp]').forEach(function (el) { var k = el.getAttribute('data-tp'); el.placeholder = l === 'my' ? TB.my[k] : EN[k]; el.setAttribute('aria-label', el.placeholder); });
    $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-lang') === l); });
    $$('[data-yr]').forEach(function (el) { el.textContent = num(el.getAttribute('data-yr')); });
    watchers.forEach(function (f) { f(); });
  }

  /* box list: [{slug, size, boxes}] */
  var list = [];
  try { list = JSON.parse(load('list') || '[]').filter(function (l) { return bySlug[l.slug] && bySlug[l.slug].packs[l.size] && l.boxes > 0; }); } catch (e) { list = []; }
  var listWatch = [];
  function listChanged(bump) {
    save('list', JSON.stringify(list));
    $$('.listbtn b').forEach(function (b) { b.textContent = num(list.length); if (bump) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); } });
    listWatch.forEach(function (f) { f(); });
  }
  function addToList(slug, size, boxes) {
    var hit = list.filter(function (l) { return l.slug === slug && l.size === size; })[0];
    if (hit) hit.boxes = Math.min(999, hit.boxes + boxes); else list.push({ slug: slug, size: size, boxes: boxes });
    listChanged(true); toast(t('added'));
  }
  function clampN(v) { v = Math.round(+v); return isFinite(v) ? Math.max(1, Math.min(999, v)) : 1; }
  function sums(p, size, n) { var k = p.packs[size]; return { packs: n * k[2], pcs: n * k[2] * k[0], kg: n * k[2] * k[1] / 1000 }; }
  function boxWord(n) { return t(n === 1 ? 'box1' : 'box', n); }

  var toastEl, toastT;
  function toast(s) {
    if (!toastEl) { toastEl = doc.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); }
    var host = $('dialog[open]') || doc.body; host.appendChild(toastEl);
    toastEl.textContent = s; void toastEl.offsetWidth; toastEl.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, 1900);
  }

  function photoHTML(p, w, cls, lazy) {
    if (p.file) return '<img src="' + TB.photo(p, w) + '" alt="' + esc(t('photoOf', name(p))) + '" ' + (lazy ? 'loading="lazy" ' : '') + 'decoding="async" class="' + (cls || '') + '" style="--tint:' + p.tint + '">';
    return '<span class="ph ' + (cls || '') + '" style="--tint:' + p.tint + '"><img src="' + brandOf[p.brand].logo + '" alt="">' + (w > 200 ? t('noPhoto') : '') + '</span>';
  }
  function stepHTML(n, id) {
    return '<span class="step"><button type="button" data-d="-1" aria-label="' + t('fewer') + '">&minus;</button><input ' + (id ? 'id="' + id + '" ' : '') + 'type="number" inputmode="numeric" min="1" max="999" value="' + n + '" aria-label="' + t('boxes') + '"><button type="button" data-d="1" aria-label="' + t('more') + '">+</button></span>';
  }
  function wireStep(root, cb) {
    var inp = $('.step input', root);
    $$('.step button', root).forEach(function (b) { b.addEventListener('click', function () { inp.value = clampN(+inp.value + +b.getAttribute('data-d')); cb(+inp.value); }); });
    inp.addEventListener('input', function () { if (inp.value !== '') cb(clampN(inp.value)); });
    inp.addEventListener('change', function () { inp.value = clampN(inp.value); cb(+inp.value); });
    return inp;
  }
  function sizeLabel(k) { return t('pcs', k[0]) + (lang === 'my' ? '၊ ' : ', ') + t('g', k[1]); }
  function logoHTML(b) { return b.word ? '<span class="word" lang="my">' + b.word + '</span>' : '<img class="logo" src="' + b.logo + '" alt="' + b.name + '">'; }

  /* navigation */
  $$('.lang button').forEach(function (b) { b.addEventListener('click', function () { setLang(b.getAttribute('data-lang')); }); });
  var mb = $('.menubtn'), links = $('.nav .links');
  function menu(open) { links.classList.toggle('open', open); mb.setAttribute('aria-expanded', open); }
  mb.addEventListener('click', function () { menu(!links.classList.contains('open')); });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && links.classList.contains('open')) { menu(false); mb.focus(); } });
  doc.addEventListener('click', function (e) { if (!e.target.closest('.nav')) menu(false); });

  /* home: count it in boxes */
  var calc = $('.calc');
  if (calc) (function () {
    var sel = $('#pick'), cur = bySlug['kido-cheese-flavour'], size = 0, n = 6, drawn = 0;
    var svg = $('.pile svg'), NS = 'http://www.w3.org/2000/svg';
    var A = 46, C = Math.cos(Math.PI / 6) * A, S = A / 2, Hh = 40, NX = 4, NY = 3, NZ = 4;
    function poly(pts, fill) { var e = doc.createElementNS(NS, 'polygon'); e.setAttribute('points', pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ')); e.setAttribute('fill', fill); if (fill[1] !== 'd' || fill === '#dfe4f0') { e.setAttribute('stroke', '#aab5d3'); e.setAttribute('stroke-width', '1'); e.setAttribute('stroke-linejoin', 'round'); } return e; }
    function carton(i) {
      var z = Math.floor(i / (NX * NY)), r = i % (NX * NY), x = r % NX, y = Math.floor(r / NX);
      var ox = (x - y) * C, oy = (x + y) * S - z * Hh;
      var g = doc.createElementNS(NS, 'g'); g.setAttribute('class', 'carton');
      var top = [[ox, oy - Hh], [ox + C, oy + S - Hh], [ox, oy + 2 * S - Hh], [ox - C, oy + S - Hh]];
      g.appendChild(poly([[ox - C, oy + S - Hh], [ox, oy + 2 * S - Hh], [ox, oy + 2 * S], [ox - C, oy + S]], '#dfe4f0'));
      g.appendChild(poly([[ox + C, oy + S - Hh], [ox, oy + 2 * S - Hh], [ox, oy + 2 * S], [ox + C, oy + S]], '#c3cbe0'));
      g.appendChild(poly(top, '#f7f8fc'));
      var f = .4, h = .6; // tape runs across the lid and down the left face
      function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
      var a1 = mix(top[0], top[1], f), a2 = mix(top[0], top[1], h), b1 = mix(top[3], top[2], f), b2 = mix(top[3], top[2], h);
      g.appendChild(poly([a1, a2, b2, b1], '#d81e18'));
      g.appendChild(poly([b1, b2, [b2[0], b2[1] + Hh * .34], [b1[0], b1[1] + Hh * .34]], '#b51510'));
      g.lastChild.removeAttribute('stroke');
      return g;
    }
    function draw() {
      var ten = n > NX * NY * NZ, want = ten ? Math.min(NX * NY * NZ * 2, Math.max(1, Math.round(n / 10))) : n;
      while (svg.childNodes.length > want) svg.removeChild(svg.lastChild);
      for (var i = svg.childNodes.length, k = 0; i < want; i++, k++) {
        var g = carton(i); if (drawn) { g.classList.add('drop'); g.style.animationDelay = Math.min(k * 28, 700) + 'ms'; } svg.appendChild(g);
      }
      var layers = Math.max(3, Math.ceil(want / (NX * NY)));
      var x0 = -NY * C - 24, w = (NX + NY) * C + 48, y0 = -layers * Hh - 34, hh = (NX + NY) * S + layers * Hh + 64;
      svg.setAttribute('viewBox', [x0, y0, w, hh].join(' '));
      drawn = want;
      $('.pile p').textContent = t(ten ? 'pileTen' : 'pileOne');
    }
    function out() {
      var s = sums(cur, size, n);
      $('.sums').innerHTML = '<span>' + t('packs', s.packs) + '</span><span>' + t('pcs', s.pcs) + '</span><span>' + t('kg', s.kg) + '</span>';
      draw();
    }
    function show() {
      $('.picked').innerHTML = photoHTML(cur, 256) + '<div><p class="mid" style="font-size:26px;line-height:' + (lang === 'my' ? 1.6 : 1.15) + '">' + esc(name(cur)) + '</p></div>';
      var seg = $('.sizes');
      seg.hidden = cur.packs.length < 2;
      $('.seg', seg).innerHTML = cur.packs.map(function (k, i) { return '<button type="button" aria-pressed="' + (i === size) + '" data-i="' + i + '">' + sizeLabel(k) + '</button>'; }).join('');
      $('.lbl', seg).textContent = t('size');
      $$('.seg button', seg).forEach(function (b) { b.addEventListener('click', function () { size = +b.getAttribute('data-i'); show(); }); });
      out();
    }
    var inp;
    onLang(function () {
      sel.innerHTML = TB.brands.map(function (b) {
        return '<optgroup label="' + (b.word && lang === 'my' ? b.word : b.name) + '">' + TB.products.filter(function (p) { return p.brand === b.id; }).map(function (p) { return '<option value="' + p.slug + '"' + (p === cur ? ' selected' : '') + '>' + esc(name(p)) + '</option>'; }).join('') + '</optgroup>';
      }).join('');
      $('.steps .holder').innerHTML = stepHTML(n, 'boxes');
      inp = wireStep($('.steps'), function (v) { n = v; presets(); out(); });
      $('.boxlbl').textContent = t('boxes');
      $('.presets').innerHTML = [1, 10, 25, 100].map(function (v) { return '<button type="button" data-v="' + v + '">' + num(v) + '</button>'; }).join('');
      $$('.presets button').forEach(function (b) { b.addEventListener('click', function () { n = +b.getAttribute('data-v'); inp.value = n; presets(); out(); }); });
      $('.calcadd').textContent = t('add');
      presets(); show();
    });
    function presets() { $$('.presets button').forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-v') === n); }); }
    sel.addEventListener('change', function () { cur = bySlug[sel.value]; size = 0; show(); });
    $('.calcadd').addEventListener('click', function () { addToList(cur.slug, size, n); });
  })();

  /* home: Ximi flavours */
  var ximi = $('.ximi');
  if (ximi) (function () {
    var F = [['ximi-jelly', '#d2312a', 'Strawberry', 'စတော်ဘယ်ရီ'], ['ximi-jelly-grape-flavour', '#5b38a6', 'Grape', 'စပျစ်'], ['ximi-jelly-lychee-flavour', '#c2387c', 'Lychee', 'လိုင်ချီး'], ['ximi-jelly-apple-flavour', '#1f7547', 'Apple', 'ပန်းသီးစိမ်း'], ['ximi-jelly-passion-flavour', '#b55c00', 'Passion fruit', 'ပင်မှည့်']];
    var C = ['#ef5a4c', '#7d57cf', '#e165a3', '#39a267', '#e08a1a'], cur = 1;
    var shot = $('.shot', ximi);
    shot.innerHTML = F.map(function (f) { return '<img src="' + TB.photo(bySlug[f[0]], 828) + '" alt="" loading="lazy" decoding="async">'; }).join('');
    function pick(i) {
      cur = i; ximi.style.setProperty('--fl', F[i][1]);
      $$('.shot img', ximi).forEach(function (im, j) { im.classList.toggle('on', j === i); im.alt = j === i ? t('photoOf', name(bySlug[F[j][0]])) : ''; });
      $$('.stick', ximi).forEach(function (b, j) { b.setAttribute('aria-pressed', j === i); });
    }
    onLang(function () {
      $('.sticks', ximi).innerHTML = F.map(function (f, i) { return '<div class="wrap"><button type="button" class="stick" style="--c:' + C[i] + '"><span>' + f[lang === 'my' ? 3 : 2] + '</span></button></div>'; }).join('');
      $$('.stick', ximi).forEach(function (b, i) { b.addEventListener('click', function () { pick(i); }); });
      pick(cur);
    });
  })();

  /* product sheet */
  var sheet;
  function openSheet(slug, from) {
    var p = bySlug[slug]; if (!p) return;
    if (!sheet) {
      sheet = doc.createElement('dialog'); sheet.className = 'sheet'; doc.body.appendChild(sheet);
      sheet.addEventListener('click', function (e) { if (e.target === sheet) sheet.close(); });
      sheet.addEventListener('close', function () { history.replaceState(null, '', location.pathname + location.search); html.style.overflow = ''; });
      sheet.addEventListener('keydown', function (e) {
        if (e.target.tagName === 'INPUT') return;
        if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1);
      });
    }
    var seq = from && from.length ? from : TB.products, at = seq.indexOf(p), size = 0, n = 1;
    function go(d) { var q = seq[at + d]; if (q) openSheet(q.slug, seq); }
    sheet.go = go;
    function render() {
      var k = p.packs[size];
      sheet.setAttribute('aria-label', name(p));
      sheet.innerHTML = '<div class="in"><div class="pic" style="--tint:' + p.tint + '">' + photoHTML(p, 1080) + '</div><div class="info">' +
        '<div class="bar2"><button class="rnd" data-a="prev" aria-label="' + t('prev') + '"' + (at <= 0 ? ' disabled' : '') + '><svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 4-6 6 6 6"/></svg></button><button class="rnd" data-a="next" aria-label="' + t('next') + '"' + (at >= seq.length - 1 ? ' disabled' : '') + '><svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m8 4 6 6-6 6"/></svg></button><button class="rnd" data-a="close" aria-label="' + t('close') + '"><svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m5 5 10 10M15 5 5 15"/></svg></button></div>' +
        '<h2 class="mid">' + esc(name(p)) + '</h2>' +
        (p.packs.length > 1 ? '<div><p class="lbl">' + t('size') + '</p><div class="seg">' + p.packs.map(function (q, i) { return '<button type="button" data-s="' + i + '" aria-pressed="' + (i === size) + '">' + sizeLabel(q) + '</button>'; }).join('') + '</div></div>' : '') +
        '<dl class="facts">' + [[t('brand'), brandOf[p.brand].word && lang === 'my' ? brandOf[p.brand].word : brandOf[p.brand].name], [t('kind'), typeName(p)], [t('inPack'), t('pcs', k[0])], [t('netWeight'), t('g', k[1])], [t('perBox'), t('packs', k[2])], [t('shelf'), t('months')]].map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + r[1] + '</dd>'; }).join('') + '</dl>' +
        '<div><p class="lbl">' + t('boxes') + '</p><div class="steps">' + stepHTML(n) + '<button type="button" class="btn red" data-a="add">' + t('add') + '</button></div><p class="say" style="margin-top:12px"></p></div></div></div>';
      function say() { var s = sums(p, size, n); $('.say', sheet).textContent = [t('packs', s.packs), t('pcs', s.pcs), t('kg', s.kg)].join(lang === 'my' ? '၊ ' : ', '); }
      wireStep(sheet, function (v) { n = v; say(); }); say();
      $$('[data-s]', sheet).forEach(function (b) { b.addEventListener('click', function () { size = +b.getAttribute('data-s'); render(); $('[data-s="' + size + '"]', sheet).focus(); }); });
      $('[data-a=prev]', sheet).addEventListener('click', function () { go(-1); });
      $('[data-a=next]', sheet).addEventListener('click', function () { go(1); });
      $('[data-a=close]', sheet).addEventListener('click', function () { sheet.close(); });
      $('[data-a=add]', sheet).addEventListener('click', function () { addToList(p.slug, size, n); });
    }
    render();
    history.replaceState(null, '', '#' + slug);
    html.style.overflow = 'hidden';
    if (!sheet.open) sheet.showModal();
    sheet.scrollTop = 0;
    var first = $('[data-a=next]:not(:disabled)', sheet) || $('[data-a=close]', sheet); first.focus({ preventScroll: true });
  }

  /* products page */
  var grid = $('.grid');
  if (grid) (function () {
    var q = new URLSearchParams(location.search), st = { brand: q.get('brand') || '', type: q.get('type') || '', s: '' }, shown = [];
    if (!brandOf[st.brand]) st.brand = ''; if (!typeOf[st.type]) st.type = '';
    var box = $('#q');
    function match(p) {
      if (st.brand && p.brand !== st.brand) return false;
      if (st.type && p.type !== st.type) return false;
      if (!st.s) return true;
      var hay = (p.en + ' ' + p.my + ' ' + brandOf[p.brand].name + ' ' + typeOf[p.type].join(' ')).toLowerCase();
      return st.s.toLowerCase().split(/\s+/).every(function (w) { return hay.indexOf(w) > -1; });
    }
    function facts(p) { var k = p.packs[0]; return t('pcs', k[0]) + (lang === 'my' ? '၊ ' : ', ') + t('g', k[1]); }
    function paint() {
      shown = TB.products.filter(match);
      $('.count').textContent = t(shown.length === 1 ? 'count1' : 'count', shown.length);
      $('.clear').hidden = !(st.brand || st.type || st.s);
      $$('.brandset button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-b') === st.brand); });
      $$('.typeset button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-y') === st.type); });
      grid.innerHTML = shown.map(function (p, i) {
        var inl = list.some(function (l) { return l.slug === p.slug; });
        return '<li class="tile"><button type="button" class="open" data-o="' + p.slug + '"><span class="pic" style="--tint:' + p.tint + '">' + (p.file ? '<img src="' + TB.photo(p, 640) + '" alt="" ' + (i > 7 ? 'loading="lazy" ' : '') + 'decoding="async">' : '<span class="ph" style="height:100%"><img src="' + brandOf[p.brand].logo + '" alt="">' + t('noPhoto') + '</span>') + '</span><span class="nm">' + esc(name(p)) + '</span><span class="ft">' + facts(p) + '</span></button><button type="button" class="plus' + (inl ? ' in' : '') + '" data-p="' + p.slug + '" aria-label="' + t('add') + ': ' + esc(name(p)) + '"><svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="' + (inl ? 'm4 10.5 4 4 8-9' : 'M10 4v12M4 10h12') + '"/></svg></button></li>';
      }).join('');
      var no = $('.nothing'); no.hidden = shown.length > 0; no.textContent = t('none', TB.products.length);
    }
    function change() {
      var u = new URLSearchParams(); if (st.brand) u.set('brand', st.brand); if (st.type) u.set('type', st.type);
      history.replaceState(null, '', location.pathname + (u.toString() ? '?' + u : ''));
      paint();
    }
    onLang(function () {
      $('.brandset').innerHTML = '<button type="button" data-b="">' + t('all') + '</button>' + TB.brands.map(function (b) { return '<button type="button" data-b="' + b.id + '" aria-label="' + b.name + '">' + logoHTML(b) + '</button>'; }).join('');
      $('.typeset').innerHTML = '<button type="button" data-y="">' + t('all') + '</button>' + TB.types.map(function (y) { return '<button type="button" data-y="' + y[0] + '">' + y[lang === 'my' ? 2 : 1] + '</button>'; }).join('');
      paint();
    });
    $('.brandset').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { st.brand = b.getAttribute('data-b'); if (st.type && !TB.products.some(function (p) { return (!st.brand || p.brand === st.brand) && p.type === st.type; })) st.type = ''; change(); } });
    $('.typeset').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { st.type = b.getAttribute('data-y'); if (st.brand && st.type && !TB.products.some(function (p) { return p.brand === st.brand && p.type === st.type; })) st.brand = ''; change(); } });
    box.addEventListener('input', function () { st.s = box.value.trim(); paint(); });
    $('.clear').addEventListener('click', function () { st = { brand: '', type: '', s: '' }; box.value = ''; change(); box.focus(); });
    grid.addEventListener('click', function (e) {
      var o = e.target.closest('[data-o]'), p = e.target.closest('[data-p]');
      if (o) openSheet(o.getAttribute('data-o'), shown);
      if (p) { var s = p.getAttribute('data-p'); addToList(s, 0, 1); var again = $('[data-p="' + s + '"]'); if (again) again.focus(); }
    });
    listWatch.push(paint);
    if (location.hash.length > 1) openSheet(decodeURIComponent(location.hash.slice(1)), TB.products);
  })();

  /* about: year strip */
  var years = $('.years');
  if (years) $$('[data-y-go]').forEach(function (b) {
    b.addEventListener('click', function () { years.scrollBy({ left: +b.getAttribute('data-y-go') * $('li', years).offsetWidth * 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
  });

  /* contact page */
  var form = $('#enquiry');
  if (form) (function () {
    var out = $('.lines'), tot = $('.tot'), say = $('.say', form);
    function paint() {
      out.innerHTML = list.map(function (l) {
        var p = bySlug[l.slug], k = p.packs[l.size];
        return '<li>' + photoHTML(p, 128) + '<div><p class="nm">' + esc(name(p)) + '</p><p class="ft">' + sizeLabel(k) + '</p></div><div class="act">' + stepHTML(l.boxes) + '<button type="button" class="rm" aria-label="' + t('remove') + ': ' + esc(name(p)) + '">' + t('remove') + '</button></div></li>';
      }).join('');
      $$('li', out).forEach(function (li, i) {
        wireStep(li, function (v) { list[i].boxes = v; save('list', JSON.stringify(list)); total(); });
        $('.rm', li).addEventListener('click', function () { list.splice(i, 1); listChanged(); $('.addmore').focus(); });
      });
      total();
    }
    function total() {
      if (!list.length) { tot.textContent = t('empty'); tot.style.fontWeight = 400; return; }
      tot.style.fontWeight = '';
      var b = 0, pk = 0, kg = 0; list.forEach(function (l) { var s = sums(bySlug[l.slug], l.size, l.boxes); b += l.boxes; pk += s.packs; kg += s.kg; });
      tot.textContent = t('total').replace('{b}', boxWord(b)).replace('{p}', t('packs', pk)).replace('{k}', t('kg', kg));
    }
    function message() {
      var f = form.elements, L = [];
      L.push(t('msgName') + ': ' + f.name.value.trim());
      if (f.shop.value.trim()) L.push(t('msgShop') + ': ' + f.shop.value.trim());
      L.push(t('msgPhone') + ': ' + f.phone.value.trim());
      if (list.length) { L.push('', t('msgList') + ':'); list.forEach(function (l) { var p = bySlug[l.slug]; L.push('- ' + name(p) + ' (' + sizeLabel(p.packs[l.size]) + '): ' + boxWord(l.boxes)); }); L.push(tot.textContent); }
      if (f.message.value.trim()) L.push('', f.message.value.trim());
      return L.join('\n');
    }
    function ok() {
      var f = form.elements, bad = !f.name.value.trim() ? f.name : !f.phone.value.trim() ? f.phone : null;
      f.name.setAttribute('aria-invalid', !f.name.value.trim()); f.phone.setAttribute('aria-invalid', !f.phone.value.trim());
      if (bad) { say.textContent = t('needName'); say.classList.add('bad'); bad.focus(); return false; }
      say.classList.remove('bad'); return true;
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault(); if (!ok()) return;
      location.href = 'mailto:twobirds.7972@gmail.com?subject=' + encodeURIComponent(t('subject', form.elements.shop.value.trim() || form.elements.name.value.trim())) + '&body=' + encodeURIComponent(message());
      say.textContent = t('opened');
    });
    $('.copy', form).addEventListener('click', function () {
      if (!ok()) return; var m = message();
      function fallback() { var a = doc.createElement('textarea'); a.value = m; doc.body.appendChild(a); a.select(); try { doc.execCommand('copy'); } catch (e) {} a.remove(); say.textContent = t('copied'); }
      if (navigator.clipboard) navigator.clipboard.writeText(m).then(function () { say.textContent = t('copied'); }, fallback); else fallback();
    });
    onLang(function () { say.textContent = ''; paint(); }); listWatch.push(paint);
  })();

  TB.num = num; TB.t = t; TB.onLang = onLang; TB.logoHTML = logoHTML; TB.isMy = function () { return lang === 'my'; };
  setLang(lang); listChanged();
})();
