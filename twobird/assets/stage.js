/* Home stage: the same packs, rearranged by scrolling.
   rings -> thrown apart -> shop shelf -> brand list with a ring of its packs */
(function () {
  var TB = window.TB, stage = document.querySelector('.stage');
  if (!stage) return;
  var pin = stage.querySelector('.pin'), world = stage.querySelector('.world');
  var hero = stage.querySelector('.s-hero'), mid = stage.querySelector('.s-mid'), shelf = stage.querySelector('.s-shelf'), brands = stage.querySelector('.s-brands');
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W, H, small, cw, R;
  var PI = Math.PI, D = 180 / PI;

  function rnd(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var rand = rnd(1997);
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function range(v, a, b) { return clamp((v - a) / (b - a)); }
  function ease(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function mix(a, b, k) { return a + (b - a) * k; }

  /* packs, dealt so neighbours come from different brands */
  var phone = innerWidth < 760, per = {}, pool = [];
  TB.products.forEach(function (p) {
    if (!p.file) return;
    per[p.brand] = (per[p.brand] || 0) + 1;
    if (phone && per[p.brand] > 5) { per[p.brand]--; return; }
    pool.push({ p: p, b: p.brand, j: per[p.brand] - 1 });
  });
  pool.forEach(function (c) { c.m = per[c.b]; c.key = (c.j + .5) / c.m + rand() * .04; });
  pool.sort(function (a, b) { return a.key - b.key; });
  var N = pool.length, half = Math.ceil(N / 2);

  pool.forEach(function (c, i) {
    var el = document.createElement('div'); el.className = 'card'; el.style.setProperty('--tint', c.p.tint);
    var src = TB.photo(c.p, phone ? 256 : 384);
    ['face', 'face back'].forEach(function (k) { var im = new Image(); im.className = k; im.alt = ''; im.decoding = 'async'; im.draggable = false; im.src = src; el.appendChild(im); });
    world.appendChild(el); c.el = el; c.i = i;
    c.ring = i % 2; c.slot = Math.floor(i / 2); c.n = c.ring ? N - half : half; c.turn = 0;
    var a = i / N * PI * 2 + rand() * .5, far = .62 + rand() * .55;
    c.ax = Math.cos(a) * far; c.ay = Math.sin(a) * far; c.az = rand(); c.r1 = rand() - .5; c.r2 = rand() - .5; c.r3 = rand() - .5; c.d = rand();
    c.bi = TB.brands.map(function (b) { return b.id; }).indexOf(c.b);
  });
  var bars = [0, 1, 2, 3, 4].map(function () { var b = document.createElement('div'); b.className = 'bar'; world.appendChild(b); return b; });

  /* brand list and its ring of curved packs */
  var LEN = 860, LIST0 = 458, LIST1 = 846; // scroll units: one unit is about 1% of the screen height
  var BR = TB.brands, SLOTS = 10, CUT = 6, strips = [], rows = [], on = -1, ang = 0, spin = 0, ringX = 0, ringY = 0, ringR = 0, rowH = 0, pack = 0, tall = false;
  var ringbox = brands.querySelector('.ringbox'), ring = brands.querySelector('.ring'), arrow = brands.querySelector('.arrow'), ul = brands.querySelector('.rows'), now = brands.querySelector('.now'), ruler = brands.querySelector('.ruler'), ink = ruler.getContext('2d');
  var packs = BR.map(function (b) { return pool.filter(function (c) { return c.b === b.id; }).sort(function (x, y) { return x.j - y.j; }); });
  for (var sl = 0; sl < SLOTS; sl++) for (var cu = 0; cu < CUT; cu++) {
    var st = document.createElement('div'); st.className = 'strip'; st.innerHTML = '<i></i><i></i>'; ring.appendChild(st);
    strips.push({ el: st, f: st.firstChild, k: st.lastChild, s: sl, j: cu, a: 0, side: 0, b: -1 });
  }
  function dress(t, b) {
    t.b = b;
    var list = packs[b], c = list[t.s % list.length], im = c.el.firstChild, r = im.naturalWidth ? im.naturalWidth / im.naturalHeight : 1;
    var w = r > 1 ? pack * r : pack, h = r > 1 ? pack : pack / r, x = (w - pack) / 2, y = -(h - pack) / 2;
    [[t.f, t.j], [t.k, CUT - 1 - t.j]].forEach(function (q) {
      q[0].style.backgroundColor = c.p.tint; q[0].style.backgroundImage = 'url("' + im.src + '")';
      q[0].style.backgroundSize = w + 'px ' + h + 'px'; q[0].style.backgroundPosition = (-x - q[1] * pack / CUT) + 'px ' + y + 'px';
    });
  }
  function fit() {
    tall = small || H > W * 1.1; brands.classList.toggle('tall', tall);
    pack = tall ? Math.min(W * .27, H * .135) : Math.min(W * .132, H * .24);
    ringR = SLOTS * pack * 1.1 / (2 * PI);
    var across = pack / ringR, wide = pack / CUT + .8, cr = pack * .09 + 'px';
    strips.forEach(function (t) {
      t.a = t.s / SLOTS * 2 * PI + (t.j - (CUT - 1) / 2) * across / CUT;
      t.el.style.cssText = 'width:' + wide + 'px;height:' + pack + 'px;margin:' + -pack / 2 + 'px 0 0 ' + -wide / 2 + 'px;transform:rotateY(' + t.a * D + 'deg) translateZ(' + ringR + 'px)';
      var l = t.j === 0 ? cr : 0, r = t.j === CUT - 1 ? cr : 0;
      t.f.style.borderRadius = l + ' ' + r + ' ' + r + ' ' + l; t.k.style.borderRadius = r + ' ' + l + ' ' + l + ' ' + r;
      if (t.b >= 0) dress(t, t.b);
    });
    rowH = rows.length ? rows[0].parentNode.offsetHeight : 0;
    if (tall) { var top = ul.offsetHeight + 92, end = H - 24 - now.offsetHeight; ringX = W * .02; ringY = (top + end) / 2 - H / 2; }
    else { ringX = W * .245; ringY = -H * .015; }
    ringbox.style.perspectiveOrigin = (W / 2 + ringX) + 'px ' + (H / 2 + ringY) + 'px';
    var dpr = Math.min(2, window.devicePixelRatio || 1); ruler.width = ruler.clientWidth * dpr; ruler.height = H * dpr; ink.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function label(b) { return b.word && TB.isMy() ? b.word : b.name; }
  function kinds(b) {
    var seen = [], my = TB.isMy(), list = TB.products.filter(function (p) { return p.brand === b.id; });
    list.forEach(function (p) { if (seen.indexOf(p.type) < 0) seen.push(p.type); });
    var names = TB.types.filter(function (y) { return seen.indexOf(y[0]) > -1; }).map(function (y) { return my ? y[2] : y[1].toLowerCase(); });
    return TB.t(list.length === 1 ? 'count1' : 'count', list.length) + (my ? '၊ ' : ': ') + names.join(my ? '၊ ' : ', ');
  }
  function caption() {
    if (on < 0) return;
    var b = BR[on], a = now.querySelector('a');
    now.querySelector('p').textContent = kinds(b);
    a.textContent = TB.t('seeAll', label(b)); a.href = TB.root + 'products/?brand=' + b.id;
  }
  function choose(i, dir) {
    if (i === on) return;
    if (on >= 0 && dir) spin = Math.max(-1.7 * PI, Math.min(1.7 * PI, spin + dir * 1.3 * PI));
    on = i;
    rows.forEach(function (r, k) { if (k === i) r.setAttribute('aria-current', 'true'); else r.removeAttribute('aria-current'); });
    caption();
  }
  TB.onLang(function () {
    if (still) {
      ul.className = 'brands';
      ul.innerHTML = BR.map(function (b) { var n = TB.products.filter(function (p) { return p.brand === b.id; }).length; return '<li><a class="brand" href="' + TB.root + 'products/?brand=' + b.id + '">' + TB.logoHTML(b) + '<span>' + TB.t(n === 1 ? 'kinds1' : 'kinds', n) + '</span></a></li>'; }).join('');
      return;
    }
    ul.innerHTML = BR.map(function (b) {
      var s = label(b), parts = s === b.word ? ['<span class="l my" style="--j:0;--r:0">' + s + '</span>'] : s.split('').map(function (ch, j) { return '<span class="l" style="--j:' + j + ';--r:' + (s.length - 1 - j) + '">' + ch + '</span>'; });
      return '<li><button type="button" class="row" aria-label="' + s + '"><span aria-hidden="true">' + parts.join('') + '</span></button></li>';
    }).join('');
    rows = Array.prototype.slice.call(ul.querySelectorAll('.row'));
    rows.forEach(function (r, i) {
      if (i === on) r.setAttribute('aria-current', 'true');
      r.addEventListener('click', function () { scrollTo({ top: stage.offsetTop + (LIST0 + i / (BR.length - 1) * (LIST1 - LIST0)) / LEN * (stage.offsetHeight - H), behavior: 'smooth' }); });
    });
    caption(); if (W) fit();
  });
  function drawRuler(pos, show) {
    ink.clearRect(0, 0, 60, H); if (show <= 0) return;
    var n = Math.round(H / 11), lead = tall ? 6 : 8, grow = tall ? 10 : 24, y0 = ul.getBoundingClientRect().top - pin.getBoundingClientRect().top + (pos + .5) * rowH;
    for (var i = 0; i <= n; i++) {
      var y = i * H / n, g = Math.exp(-Math.pow((y - y0) / (rowH * .62), 2));
      ink.globalAlpha = show * (.22 + .78 * g); ink.fillStyle = g > .5 ? '#d81e18' : '#101d42'; ink.fillRect(0, y, lead + grow * g, 1);
    }
  }
  function dwell(x) { var i = Math.floor(x), k = clamp((x - i - .2) / .6); return i + k * k * (3 - 2 * k); }
  function brandScene(u, dt, du, w3) {
    var bloom = ease(range(w3, .45, 1)), pos = dwell(range(u, LIST0, LIST1) * (BR.length - 1)), i = Math.round(pos);
    ringbox.style.opacity = bloom > .01 ? Math.min(1, bloom * 2).toFixed(3) : 0;
    if (bloom <= .01) { spin = 0; choose(i, 0); strips.forEach(function (t) { if (t.b !== i) dress(t, i); t.side = 0; }); return; }
    choose(i, i > on ? 1 : -1);
    var go = spin * (1 - Math.exp(-dt * 3.1)); spin -= go;
    ang -= go + dt * .16 + du * .0085;
    ring.style.transform = 'translate3d(' + (W / 2 + ringX).toFixed(1) + 'px,' + (H / 2 + ringY).toFixed(1) + 'px,' + (-ringR * .35).toFixed(1) + 'px) rotateZ(-9deg) rotateX(' + (-13 + py * 3).toFixed(2) + 'deg) rotateY(' + (ang * D + px * 5).toFixed(2) + 'deg) scale(' + (.15 + .85 * bloom).toFixed(3) + ')';
    // a strip changes brand at the moment it is edge-on, so the swap is never seen
    var view = 1300 + ringR * .35;
    strips.forEach(function (t) {
      var side = view * Math.cos(t.a + ang + px * .087) - ringR > 0 ? 1 : -1;
      if (t.side && side !== t.side && t.b !== on) dress(t, on);
      t.side = side;
    });
    arrow.style.transform = 'translateY(' + (pos * rowH).toFixed(1) + 'px)';
    rows.forEach(function (r, k) { var d = Math.abs(k - pos); r.style.opacity = d < .5 ? 1 : Math.max(.2, .66 - .11 * d).toFixed(3); });
  }

  function size() {
    W = pin.clientWidth; H = pin.clientHeight; small = W < 760;
    cw = small ? Math.min(W * .3, H * .17) : Math.max(112, Math.min(W * .135, H * .2, 220));
    R = small ? W * .56 : Math.min(W * .4, 700);
    world.style.setProperty('--cw', cw + 'px');
    bars.forEach(function (b) { b.style.width = cw * 1.07 * 8 + 'px'; b.style.marginLeft = -cw * 1.07 * 4 + 'px'; });
    if (!still) fit();
  }

  var phase = 0, time = 0, sm = 0, intro = 0, px = 0, py = 0, tx = 0, ty = 0, o = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1 };
  function A(c) {
    var k = 1 - Math.pow(1 - clamp(intro * 1.5 - c.slot / c.n * .5), 4);
    var dir = c.ring ? -1 : 1, th = (c.slot + (c.ring ? .5 : 0)) / c.n * PI * 2 + dir * phase + (1 - k) * 2.2 * dir;
    var r = R * (.25 + .75 * k);
    return { x: Math.sin(th) * r, y: (c.ring ? 1 : -1) * cw * .56 + H * (small ? .035 : .03), z: Math.cos(th) * r - R * .62, rx: 0, ry: th * D + dir * 24, rz: 0, s: .02 + .98 * k };
  }
  function B(c) {
    var f = Math.sin(time * .5 + c.d * 9) * 14;
    return { x: c.ax * W * (small ? .82 : .66), y: c.ay * H * .72 + f, z: -520 + c.az * 1050, rx: c.r1 * 50, ry: c.r2 * 80 + time * 2 * (c.r3 > 0 ? 1 : -1), rz: c.r3 * 60, s: 1 };
  }
  var tilt = 34 / D, rowsN = 5;
  function C(c, s) {
    var rows = small ? 4 : rowsN, per = Math.ceil(N / rows), col = Math.floor(c.i / rows), row = c.i % rows;
    var lx = (col - (per - 1) / 2) * cw * 1.07 + (row % 2 ? 1 : -1) * (range(s, 260, 405) - .5) * cw * .5, ly = (row - (rows - 1) / 2) * cw * 1.17;
    return { x: lx * Math.cos(tilt) - (small ? W * .04 : W * .385), y: ly - (small ? H * .2 : 0), z: -lx * Math.sin(tilt) + (small ? -80 : 60), rx: 0, ry: tilt * D, rz: 0, s: 1 };
  }
  function Dd(c) {
    var th = c.i / N * PI * 2;
    return { x: ringX + Math.sin(th) * ringR * .5, y: ringY, z: Math.cos(th) * ringR * .5 - ringR * .35, rx: 0, ry: 120, rz: -9, s: .01 };
  }
  function blend(a, b, k) { o.x = mix(a.x, b.x, k); o.y = mix(a.y, b.y, k); o.z = mix(a.z, b.z, k); o.rx = mix(a.rx, b.rx, k); o.ry = mix(a.ry, b.ry, k); o.rz = mix(a.rz, b.rz, k); o.s = mix(a.s, b.s, k); return { x: o.x, y: o.y, z: o.z, rx: o.rx, ry: o.ry, rz: o.rz, s: o.s }; }
  function local(w, d) { return ease(clamp(w * 1.5 - d * .5)); }

  function scene(el, v, dy) { el.style.opacity = v.toFixed(3); el.style.transform = dy ? 'translateY(' + dy.toFixed(1) + 'px)' : 'none'; el.classList.toggle('on', v > .5); }

  function draw(s) {
    var w1 = range(s, 62, 172), w2 = range(s, 213, 312), w3 = range(s, 362, 446);
    var tip = -11 * (1 - ease(clamp(w1 * 1.4)));
    world.style.transform = 'rotateX(' + (tip + py * 3 * (1 - w3)).toFixed(2) + 'deg) rotateY(' + (px * 4 * (1 - w3)).toFixed(2) + 'deg)';
    pool.forEach(function (c) {
      var q;
      if (w1 <= 0) { q = A(c); c.turn = Math.round(q.ry / 360) * 360; }
      else {
        var e1 = local(w1, c.d), e2 = local(w2, c.slot / c.n), e3 = local(w3, c.d);
        if (e3 >= 1) q = Dd(c);
        else {
          if (e2 >= 1) q = C(c, s);
          else if (e1 >= 1) q = B(c);
          else { q = A(c); q.ry -= c.turn; q = blend(q, B(c), e1); }
          if (e2 > 0 && e2 < 1) q = blend(q, C(c, s), e2);
          if (e3 > 0) q = blend(q, Dd(c), e3);
        }
      }
      c.el.style.transform = 'translate3d(' + q.x.toFixed(1) + 'px,' + q.y.toFixed(1) + 'px,' + q.z.toFixed(1) + 'px) rotateY(' + q.ry.toFixed(2) + 'deg) rotateX(' + q.rx.toFixed(2) + 'deg) rotateZ(' + q.rz.toFixed(2) + 'deg) scale(' + q.s.toFixed(3) + ')';
    });
    var bo = range(w2, .75, 1) * (1 - range(w3, 0, .2)), rows = small ? 4 : rowsN;
    bars.forEach(function (b, r) {
      b.style.opacity = r < rows ? bo.toFixed(3) : 0;
      b.style.transform = 'translate3d(' + (small ? -W * .04 : -W * .385).toFixed(1) + 'px,' + ((r - (rows - 1) / 2) * cw * 1.17 + cw * .515 - (small ? H * .2 : 0)).toFixed(1) + 'px,' + (small ? -80 : 60) + 'px) rotateY(' + (tilt * D) + 'deg)';
    });
    var a = 1 - range(s, 52, 99), b = range(s, 130, 172) * (1 - range(s, 218, 255)), c2 = range(s, 281, 317) * (1 - range(s, 366, 396)), d = range(s, 414, 446);
    scene(hero, a, -(1 - a) * 60); scene(mid, b, (1 - range(s, 130, 172)) * 40 - range(s, 218, 255) * 40); scene(shelf, c2, (1 - range(s, 281, 317)) * 40); scene(brands, d, 0);
    world.style.visibility = w3 >= 1 ? 'hidden' : 'visible';
    return w3;
  }

  function progress() { var r = stage.getBoundingClientRect(); return clamp(-r.top / (r.height - H)) * LEN; }
  size();

  if (still) {
    stage.classList.add('still');
    var flow = document.createElement('div'); flow.className = 'still-flow';
    [mid, shelf, brands].forEach(function (s) { flow.appendChild(s); }); stage.appendChild(flow);
    intro = 1; size(); draw(0); addEventListener('resize', function () { size(); draw(0); });
    return;
  }

  addEventListener('resize', size);
  addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { tx = e.clientX / innerWidth * 2 - 1; ty = 1 - e.clientY / innerHeight * 2; } }, { passive: true });
  // keyboard users: bring a scene into view when something inside it is focused
  [[hero, 0], [shelf, 340 / LEN], [brands, 470 / LEN]].forEach(function (z) {
    z[0].addEventListener('focusin', function () { if (!z[0].classList.contains('on')) scrollTo(0, stage.offsetTop + z[1] * (stage.offsetHeight - H)); });
  });

  var last = performance.now(), begun = last;
  sm = progress();
  function frame(now) {
    requestAnimationFrame(frame);
    var dt = Math.min(.05, (now - last) / 1000); last = now;
    if (stage.getBoundingClientRect().bottom < -50) return;
    var s = progress();
    var was = sm; sm += (s - sm) * (1 - Math.exp(-dt * 6.5)); if (Math.abs(s - sm) < .05) sm = s;
    intro = clamp((now - begun) / 1700);
    time += dt; phase += dt * .16 * (1 - clamp(range(sm, 52, 83)));
    px += (tx - px) * Math.min(1, dt * 4); py += (ty - py) * Math.min(1, dt * 4);
    var w3 = draw(sm); brandScene(sm, dt, sm - was, w3); drawRuler(dwell(range(sm, LIST0, LIST1) * (BR.length - 1)), range(sm, 414, 446));
  }
  requestAnimationFrame(frame);
})();
