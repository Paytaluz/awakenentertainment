/* Home stage: the same packs, rearranged by scrolling.
   rings -> thrown apart -> shop shelf -> six brand fans */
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

  var brandEls = [];
  TB.onLang(function () {
    var box = brands.querySelector('.brands');
    box.innerHTML = TB.brands.map(function (b) {
      var n = TB.products.filter(function (p) { return p.brand === b.id; }).length;
      return '<a class="brand" href="' + TB.root + 'products/?brand=' + b.id + '">' + TB.logoHTML(b) + '<span>' + TB.t(n === 1 ? 'kinds1' : 'kinds', n) + '</span></a>';
    }).join('');
    brandEls = Array.prototype.slice.call(box.children);
    if (W) place();
  });

  var cols, colW, rowY, fanS;
  function place() {
    brandEls.forEach(function (el, k) {
      var c = k % cols, r = Math.floor(k / cols), up = cw * fanS * .95;
      var h = up + cw * fanS * .5 + (small ? 102 : 156);
      el.style.width = colW - 8 + 'px'; el.style.height = h + 'px';
      el.style.transform = 'translate(' + ((c - (cols - 1) / 2) * colW - (colW - 8) / 2) + 'px,' + (rowY[r] - up) + 'px)';
    });
  }
  function size() {
    W = pin.clientWidth; H = pin.clientHeight; small = W < 760;
    cw = small ? Math.min(W * .3, H * .17) : Math.max(112, Math.min(W * .135, H * .212, 220));
    R = small ? W * .56 : Math.min(W * .4, 700);
    cols = small ? 3 : 6; colW = small ? W / 3 : Math.min((W - 56) / 6, 270);
    fanS = small ? Math.min(.72, colW * .56 / cw) : colW * .7 / cw;
    rowY = small ? [-H * .13, H * .2] : [H * .07];
    world.style.setProperty('--cw', cw + 'px');
    bars.forEach(function (b) { b.style.width = cw * 1.07 * 8 + 'px'; b.style.marginLeft = -cw * 1.07 * 4 + 'px'; });
    place();
  }

  var phase = 0, time = 0, sm = 0, intro = 0, px = 0, py = 0, tx = 0, ty = 0, o = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1 };
  function A(c) {
    var k = 1 - Math.pow(1 - clamp(intro * 1.5 - c.slot / c.n * .5), 4);
    var dir = c.ring ? -1 : 1, th = (c.slot + (c.ring ? .5 : 0)) / c.n * PI * 2 + dir * phase + (1 - k) * 2.2 * dir;
    var r = R * (.25 + .75 * k);
    return { x: Math.sin(th) * r, y: (c.ring ? 1 : -1) * cw * .56 + H * (small ? .035 : .04), z: Math.cos(th) * r - R * .62, rx: 0, ry: th * D + dir * 24, rz: 0, s: .02 + .98 * k };
  }
  function B(c) {
    var f = Math.sin(time * .5 + c.d * 9) * 14;
    return { x: c.ax * W * (small ? .82 : .66), y: c.ay * H * .72 + f, z: -520 + c.az * 1050, rx: c.r1 * 50, ry: c.r2 * 80 + time * 2 * (c.r3 > 0 ? 1 : -1), rz: c.r3 * 60, s: 1 };
  }
  var tilt = 34 / D, rowsN = 5;
  function C(c, s) {
    var rows = small ? 4 : rowsN, per = Math.ceil(N / rows), col = Math.floor(c.i / rows), row = c.i % rows;
    var lx = (col - (per - 1) / 2) * cw * 1.07 + (row % 2 ? 1 : -1) * (range(s, .5, .78) - .5) * cw * .5, ly = (row - (rows - 1) / 2) * cw * 1.17;
    return { x: lx * Math.cos(tilt) - (small ? W * .04 : W * .385), y: ly - (small ? H * .2 : 0), z: -lx * Math.sin(tilt) + (small ? -80 : 60), rx: 0, ry: tilt * D, rz: 0, s: 1 };
  }
  function Dd(c) {
    var k = c.bi, col = k % cols, row = Math.floor(k / cols);
    var sp = Math.min(9, 34 / Math.max(1, c.m - 1)), a = (c.j - (c.m - 1) / 2) * sp / D, L = cw * fanS * 1.5;
    return { x: (col - (cols - 1) / 2) * colW + Math.sin(a) * L * .55, y: rowY[row] + (1 - Math.cos(a)) * L, z: c.j * 2.5, rx: 0, ry: 0, rz: a * D, s: fanS };
  }
  function blend(a, b, k) { o.x = mix(a.x, b.x, k); o.y = mix(a.y, b.y, k); o.z = mix(a.z, b.z, k); o.rx = mix(a.rx, b.rx, k); o.ry = mix(a.ry, b.ry, k); o.rz = mix(a.rz, b.rz, k); o.s = mix(a.s, b.s, k); return { x: o.x, y: o.y, z: o.z, rx: o.rx, ry: o.ry, rz: o.rz, s: o.s }; }
  function local(w, d) { return ease(clamp(w * 1.5 - d * .5)); }

  function scene(el, v, dy) { el.style.opacity = v.toFixed(3); el.style.transform = dy ? 'translateY(' + dy.toFixed(1) + 'px)' : 'none'; el.classList.toggle('on', v > .5); }

  function draw(s) {
    var w1 = range(s, .12, .33), w2 = range(s, .41, .60), w3 = range(s, .71, .90);
    var tip = -11 * (1 - ease(clamp(w1 * 1.4)));
    world.style.transform = 'rotateX(' + (tip + py * 3 * (1 - w3)).toFixed(2) + 'deg) rotateY(' + (px * 4 * (1 - w3)).toFixed(2) + 'deg)';
    pool.forEach(function (c) {
      var q;
      if (w1 <= 0) { q = A(c); c.turn = Math.round(q.ry / 360) * 360; }
      else {
        var e1 = local(w1, c.d), e2 = local(w2, c.slot / c.n), e3 = local(w3, c.bi / 6 * .7 + c.d * .3);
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
    var a = 1 - range(s, .10, .19), b = range(s, .25, .33) * (1 - range(s, .42, .49)), c2 = range(s, .54, .61) * (1 - range(s, .71, .77)), d = range(s, .85, .92);
    scene(hero, a, -(1 - a) * 60); scene(mid, b, (1 - range(s, .25, .33)) * 40 - range(s, .42, .49) * 40); scene(shelf, c2, (1 - range(s, .54, .61)) * 40); scene(brands, d, 0);
  }

  function progress() { var r = stage.getBoundingClientRect(); return clamp(-r.top / (r.height - H)); }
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
  [[hero, 0], [shelf, .66], [brands, 1]].forEach(function (z) {
    z[0].addEventListener('focusin', function () { if (!z[0].classList.contains('on')) scrollTo(0, stage.offsetTop + z[1] * (stage.offsetHeight - H)); });
  });

  var last = performance.now(), begun = last;
  sm = progress();
  function frame(now) {
    requestAnimationFrame(frame);
    var dt = Math.min(.05, (now - last) / 1000); last = now;
    if (stage.getBoundingClientRect().bottom < -50) return;
    var s = progress();
    sm += (s - sm) * (1 - Math.exp(-dt * 9)); if (Math.abs(s - sm) < .0002) sm = s;
    intro = clamp((now - begun) / 1700);
    time += dt; phase += dt * .16 * (1 - clamp(range(sm, .10, .16)));
    px += (tx - px) * Math.min(1, dt * 4); py += (ty - py) * Math.min(1, dt * 4);
    draw(sm);
  }
  requestAnimationFrame(frame);
})();
