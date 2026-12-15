/* From concept to consumer: one red line, drawn by scrolling.
   It sketches a sweet, becomes the factory belt, then the road, then a smile. */
(function () {
  var TB = window.TB, sec = document.querySelector('.journey');
  if (!sec) return;
  var pin = sec.querySelector('.jpin'), svg = sec.querySelector('.jsvg'), text = sec.querySelector('.jtext');
  var steps = Array.prototype.slice.call(sec.querySelectorAll('.jsteps li'));
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';
  var INK = '#101d42', RED = '#d81e18', PALE = '#dfe4f0', MID = '#c3cbe0', SOFT = '#e8ecf5';
  var FLAV = ['#ef5a4c', '#7d57cf', '#e165a3', '#39a267', '#e08a1a'];
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function range(v, a, b) { return clamp((v - a) / (b - a)); }
  function mix(a, b, k) { return a + (b - a) * k; }
  function ease(x) { return x * x * (3 - 2 * x); }
  function pop(x) { x = clamp(x); return x === 0 ? 0 : 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2); }
  function f(n) { return n.toFixed(1); }
  function el(name, attrs, parent) { var e = document.createElementNS(NS, name); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function group(parent, html) { var g = el('g', {}, parent); if (html) g.innerHTML = html; return g; }

  /* places along the way */
  var BELT = 640, ROAD = 760, ENDBELT = 3400, MIX = 1300, WRAP = 1840, LENS = 2620, BOXX = 3535, STOP = 4180, SHOP = 4800, SMILE = 5520;
  function road(x) { var k = range(x, 3640, 3900) * (1 - range(x, 4340, 4560)); return ROAD - ease(k) * (34 + 30 * Math.sin((x - 3640) / 118)); }

  /* the line */
  var d = 'M-900 640L120 640C260 640 300 490 420 490A90 90 0 0 0 510 400L592 344Q572 400 592 456L510 400A90 90 0 0 0 330 400L248 456Q268 400 248 344L330 400A90 90 0 0 0 420 490C540 490 560 640 700 640L' + ENDBELT + ' 640C3440 640 3420 760 3480 760';
  for (var x = 3500; x <= 5230; x += 14) d += 'L' + x + ' ' + f(road(x));
  d += 'C5310 760 5290 590 5352 590C5400 748 5640 748 5688 590';
  var cam = group(svg), back = group(cam), hillA = group(back), hillB = group(back), behind = group(cam);
  var line = el('path', { d: d, fill: 'none', stroke: RED, 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  // sample it once, so anything can ride on it
  var pts = [], LEN;
  function sample() {
    LEN = line.getTotalLength(); pts = [];
    for (var l = 0; l <= LEN; l += 5) { var p = line.getPointAtLength(l); pts.push([p.x, p.y]); }
    line.setAttribute('stroke-dasharray', LEN + ' ' + (LEN + 40));
  }
  function at(l) { var i = clamp(l / LEN) * (pts.length - 1), a = Math.floor(i), b = Math.min(pts.length - 1, a + 1), k = i - a; return [mix(pts[a][0], pts[b][0], k), mix(pts[a][1], pts[b][1], k)]; }
  function lenAtX(x) { var lo = FIRST, hi = pts.length - 1; while (lo < hi) { var m = (lo + hi) >> 1; if (pts[m][0] < x) lo = m + 1; else hi = m; } return lo * 5; }
  var FIRST = 0, OUT = 0, TURN = 0;

  /* far hills */
  function hills(y, amp, step, fill) { var s = 'M-1200 900'; for (var x = -1200; x <= 7400; x += 40) s += 'L' + x + ' ' + f(y - amp * Math.abs(Math.sin(x / step)) - amp * .4 * Math.sin(x / step * 2.3)); return '<path d="' + s + 'L7400 900Z" fill="' + fill + '"/>'; }
  hillA.innerHTML = hills(700, 130, 520, '#ebeef6'); hillB.innerHTML = hills(745, 90, 340, '#e2e7f2');

  /* things that rise out of the ground when the line reaches them */
  var props = [];
  function prop(x, y, html, layer) { var g = group(layer || behind, html); props.push({ g: g, x: x, y: y }); return g; }

  prop(250, 640, '<g transform="rotate(-3 420 400)"><rect x="196" y="236" width="448" height="330" rx="20" fill="#fff"/>' + FLAV.map(function (c, i) { return '<circle cx="' + (476 + i * 34) + '" cy="284" r="11" fill="' + c + '"/>'; }).join('') + '<path d="M236 274h96M236 296h60" stroke="' + PALE + '" stroke-width="9" stroke-linecap="round"/></g>');
  function sweet(c, r) { // a wrapped sweet, centred on 0,0
    return '<g class="w"><path d="M' + -r * .82 + ' 0L' + -r * 1.95 + ' ' + -r * .72 + 'Q' + -r * 1.66 + ' 0 ' + -r * 1.95 + ' ' + r * .72 + 'Z" fill="' + c + '"/><path d="M' + r * .82 + ' 0L' + r * 1.95 + ' ' + -r * .72 + 'Q' + r * 1.66 + ' 0 ' + r * 1.95 + ' ' + r * .72 + 'Z" fill="' + c + '"/>' +
      '<path d="M' + -r * 1.05 + ' 0L' + -r * 1.7 + ' ' + -r * .28 + 'M' + -r * 1.05 + ' 0L' + -r * 1.7 + ' ' + r * .28 + 'M' + r * 1.05 + ' 0L' + r * 1.7 + ' ' + -r * .28 + 'M' + r * 1.05 + ' 0L' + r * 1.7 + ' ' + r * .28 + '" stroke="#fff" stroke-opacity=".55" stroke-width="' + r * .08 + '" stroke-linecap="round"/></g>' +
      '<g class="b"><circle r="' + r + '" fill="' + c + '"/><path d="M' + -r * .52 + ' ' + r * .78 + 'Q' + -r * .1 + ' 0 ' + -r * .42 + ' ' + -r * .84 + 'M' + r * .2 + ' ' + r * .92 + 'Q' + r * .62 + ' 0 ' + r * .3 + ' ' + -r * .9 + '" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="' + r * .24 + '"/><path d="M' + -r * .62 + ' ' + -r * .34 + 'A' + r * .7 + ' ' + r * .7 + ' 0 0 1 ' + -r * .2 + ' ' + -r * .68 + '" fill="none" stroke="#fff" stroke-width="' + r * .13 + '" stroke-linecap="round"/></g>';
  }
  var idea = group(behind, sweet(FLAV[0], 90));

  // belt: rollers, return side, legs
  var rollers = [];
  prop(880, 700, '<path d="M900 694H3384" stroke="' + MID + '" stroke-width="8" stroke-linecap="round"/>');
  for (x = 900; x <= 3390; x += 83) { var rg = prop(x, 668, '<circle cx="' + x + '" cy="668" r="19" fill="' + INK + '"/><circle cx="' + x + '" cy="668" r="7" fill="' + SOFT + '"/><path d="M' + x + ' 653v7" stroke="' + SOFT + '" stroke-width="5" stroke-linecap="round"/>'); rollers.push({ g: rg, x: x }); }
  for (x = 980; x < 3390; x += 332) prop(x, 800, '<path d="M' + x + ' 698V800" stroke="' + MID + '" stroke-width="14" stroke-linecap="round"/>');
  cam.appendChild(line);
  var lensBack = prop(LENS, 640, '<circle cx="' + LENS + '" cy="560" r="126" fill="#fff"/>', cam);

  /* sweets on the belt */
  var riders = [], BAD = 1;
  for (var i = 0; i < 12; i++) {
    var c = i === BAD ? '#9aa3bd' : FLAV[i % 5], g = group(cam, '<circle class="dot" r="15" fill="' + c + '"/>' + sweet(c, 34) + '<g class="ok"><circle cy="-78" r="21" fill="#1f7547"/><path d="M-9 -78l7 7 12 -14" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>');
    riders.push({ g: g, dot: g.querySelector('.dot'), w: g.querySelector('.w'), b: g.querySelector('.b'), ok: g.querySelector('.ok') });
  }

  // mixer: hopper, window with turning colours
  var drops = [];
  prop(MIX, 640, '<g class="drops">' + [0, 1, 2, 3, 4, 5].map(function (n) { return '<rect x="-11" y="-11" width="22" height="22" rx="6" fill="' + (n % 2 ? '#fff' : FLAV[n % 5]) + '"/>'; }).join('') + '</g>' +
    '<path d="M' + (MIX - 104) + ' 318H' + (MIX + 104) + 'L' + (MIX + 48) + ' 400H' + (MIX - 48) + 'Z" fill="' + INK + '"/><rect x="' + (MIX - 138) + '" y="392" width="276" height="256" rx="30" fill="#fff"/><rect x="' + (MIX - 138) + '" y="560" width="276" height="88" rx="22" fill="' + PALE + '"/><circle cx="' + MIX + '" cy="490" r="72" fill="' + INK + '"/><g class="paddle" transform="translate(' + MIX + ' 490)"><g>' + FLAV.slice(0, 4).map(function (c, n) { return '<circle r="24" cx="' + f(34 * Math.cos(n * Math.PI / 2)) + '" cy="' + f(34 * Math.sin(n * Math.PI / 2)) + '" fill="' + c + '"/>'; }).join('') + '<circle r="9" fill="#fff"/></g></g><circle cx="' + (MIX + 104) + '" cy="426" r="9" fill="' + RED + '"/>', cam);
  drops = Array.prototype.slice.call(svg.querySelectorAll('.drops rect'));
  var paddle = svg.querySelector('.paddle > g');
  // wrapper: two reels of film feeding a press
  prop(WRAP, 640, '<path d="M' + (WRAP - 62) + ' 396L' + (WRAP - 20) + ' 500M' + (WRAP + 62) + ' 396L' + (WRAP + 20) + ' 500" stroke="' + RED + '" stroke-width="7"/><rect x="' + (WRAP - 128) + '" y="470" width="256" height="178" rx="30" fill="' + INK + '"/><rect x="' + (WRAP - 92) + '" y="506" width="184" height="46" rx="23" fill="#fff"/><g class="lamps">' + [0, 1, 2].map(function (n) { return '<circle cx="' + (WRAP - 56 + n * 56) + '" cy="529" r="11"/>'; }).join('') + '</g>' +
    [-1, 1].map(function (s) { return '<g class="reel" transform="translate(' + (WRAP + s * 76) + ' 372)"><g><circle r="62" fill="#fff"/><circle r="62" fill="none" stroke="' + FLAV[s > 0 ? 2 : 4] + '" stroke-width="22" stroke-dasharray="46 19"/><circle r="15" fill="' + INK + '"/></g></g>'; }).join(''), cam);
  var reels = Array.prototype.slice.call(svg.querySelectorAll('.reel > g')), lamps = Array.prototype.slice.call(svg.querySelectorAll('.lamps circle'));
  // magnifier
  prop(LENS, 640, '<path d="M' + (LENS + 92) + ' 470L' + (LENS + 196) + ' 356" stroke="' + INK + '" stroke-width="34" stroke-linecap="round"/><circle cx="' + LENS + '" cy="560" r="126" fill="none" stroke="' + INK + '" stroke-width="20"/><path d="M' + (LENS - 84) + ' 512A98 98 0 0 1 ' + (LENS - 30) + ' 467" fill="none" stroke="' + MID + '" stroke-width="11" stroke-linecap="round"/>', cam);

  /* scenery, shop, truck */
  function palm(x) { var y = road(x) + 6; return prop(x, y, '<path d="M' + x + ' ' + y + 'Q' + (x + 14) + ' ' + (y - 90) + ' ' + (x + 4) + ' ' + (y - 170) + '" fill="none" stroke="' + MID + '" stroke-width="13" stroke-linecap="round"/>' + [-150, -115, -65, -25, 15, -190].map(function (a) { var r = a / 57.3, ex = x + 4 + Math.cos(r) * 78, ey = y - 170 + Math.sin(r) * 60 + 22; return '<path d="M' + (x + 4) + ' ' + (y - 170) + 'Q' + f((x + 4 + ex) / 2) + ' ' + f((y - 170 + ey) / 2 - 34) + ' ' + f(ex) + ' ' + f(ey) + '" fill="none" stroke="#8fb8a0" stroke-width="13" stroke-linecap="round"/>'; }).join('')); }
  function house(x, w, h, roof) { var y = road(x) + 8; prop(x, y, '<rect x="' + (x - w / 2) + '" y="' + (y - h) + '" width="' + w + '" height="' + h + '" fill="#fff"/><path d="M' + (x - w / 2 - 14) + ' ' + (y - h + 2) + 'L' + x + ' ' + (y - h - 46) + 'L' + (x + w / 2 + 14) + ' ' + (y - h + 2) + 'Z" fill="' + roof + '"/><rect x="' + (x - 13) + '" y="' + (y - h * .55) + '" width="26" height="' + h * .55 + '" rx="4" fill="' + MID + '"/>'); }
  palm(3790); house(3905, 92, 78, MID); palm(4010); house(4130, 116, 96, '#e9b1ad'); house(4235, 84, 70, MID); palm(4345); palm(4590);
  var pics = [];
  var awn = ''; for (i = 0; i < 8; i++) awn += '<path d="M' + (SHOP - 22 + i * 58) + ' 404h58v44a29 29 0 0 1 -58 0Z" fill="' + (i % 2 ? '#fff' : RED) + '"/>';
  prop(SHOP + 210, ROAD, '<rect x="' + SHOP + '" y="356" width="420" height="408" fill="#fff"/><rect x="' + SHOP + '" y="330" width="420" height="40" rx="8" fill="' + INK + '"/><rect x="' + (SHOP + 26) + '" y="466" width="368" height="252" fill="' + SOFT + '"/><path d="M' + (SHOP + 26) + ' 590h368M' + (SHOP + 26) + ' 716h368" stroke="' + MID + '" stroke-width="10"/><g class="pics"></g>' + awn);
  var holder = svg.querySelector('.pics'), seen = ['ximi-jelly-grape-flavour', 'kido-strawberry-flavour', 'ardi-masala-mango-candy', 'kido-lollipop-100pcs', 'ximi-jelly-passion-flavour', 'kiki-heart-candy'];
  seen.forEach(function (s, n) {
    var p = TB.products.filter(function (q) { return q.slug === s; })[0], g = el('g', {}, holder);
    el('rect', { x: -50, y: -50, width: 100, height: 100, rx: 10, fill: p.tint }, g);
    var cp = el('clipPath', { id: 'jc' + n }, g); el('rect', { x: -50, y: -50, width: 100, height: 100, rx: 10 }, cp);
    var im = el('image', { x: -50, y: -50, width: 100, height: 100, preserveAspectRatio: 'xMidYMid slice', 'clip-path': 'url(#jc' + n + ')' }, g);
    pics.push({ g: g, im: im, src: TB.photo(p, 384), x: SHOP + 94 + (n % 3) * 116, y: n < 3 ? 534 : 660 });
  });

  var carton = function (w, h) { return '<rect x="' + -w / 2 + '" y="' + -h + '" width="' + w + '" height="' + h + '" rx="3" fill="' + PALE + '"/><rect x="' + -w / 2 + '" y="' + -h * .5 + '" width="' + w + '" height="' + h * .5 + '" fill="' + MID + '" opacity=".45"/><rect x="-9" y="' + -h + '" width="18" height="' + h * .46 + '" fill="' + RED + '"/>'; };
  var truck = group(cam), load = group(cam), eyes = [group(cam, sweet(FLAV[0], 46)), group(cam, sweet(FLAV[1], 46))];
  truck.innerHTML = '<g transform="translate(192 -62)">' + carton(92, 84) + '</g><g transform="translate(286 -62)">' + carton(92, 84) + '</g><g transform="translate(239 -146)">' + carton(92, 84) + '</g>' +
    '<rect x="10" y="-66" width="336" height="22" rx="6" fill="' + INK + '"/><path d="M346 -44V-150a16 16 0 0 1 16 -16H414a22 22 0 0 1 20 12L456 -108a30 30 0 0 1 4 14V-44Z" fill="' + RED + '"/><path d="M378 -146H410L430 -104H378Z" fill="#fff"/><image href="' + TB.root + 'assets/img/mark.png" x="352" y="-98" width="46" height="46"/><rect x="346" y="-48" width="118" height="14" rx="6" fill="' + INK + '"/>' +
    [78, 270, 408].map(function (x) { return '<g transform="translate(' + x + ' -32)"><g class="wheel"><circle r="33" fill="' + INK + '"/><circle r="15" fill="' + PALE + '"/><path d="M0 -15V15M-15 0H15" stroke="' + INK + '" stroke-width="4"/></g></g>'; }).join('');
  var wheels = Array.prototype.slice.call(truck.querySelectorAll('.wheel'));
  load.innerHTML = '<g class="fl"><rect x="-48" y="-5" width="48" height="7" rx="2" fill="' + MID + '"/></g><g class="fr"><rect x="0" y="-5" width="48" height="7" rx="2" fill="' + MID + '"/></g>' + carton(96, 88) + '<rect class="tape" x="-9" y="-94" width="18" height="10" fill="' + RED + '"/>';
  var fl = load.querySelector('.fl'), fr = load.querySelector('.fr'), tape = load.querySelector('.tape');
  var flock = [0, 1].map(function () { return el('path', { fill: 'none', stroke: INK, 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, cam); });
  var pencil = group(cam, '<g transform="rotate(38)"><path d="M0 0L-15 -34H15Z" fill="#f2d8b4"/><path d="M0 0L-6 -14H6Z" fill="' + INK + '"/><rect x="-15" y="-168" width="30" height="134" fill="' + INK + '"/><rect x="-15" y="-190" width="30" height="24" rx="6" fill="' + RED + '"/></g>');

  sample();
  (function () { // where the sketch ends, where the belt starts
    for (var k = 0; k < pts.length; k++) if (pts[k][0] > 690 && pts[k][1] > 636) { FIRST = k; break; }
    for (k = FIRST; k > 0; k--) if (pts[k][1] < 491) { OUT = k * 5; break; }
    TURN = lenAtX(5225);
  })();
  var DROP = lenAtX(ENDBELT - 4), GAP = 172;

  var W = 0, H = 0, S = 1, VW = 0, small = false;
  function size() {
    W = pin.clientWidth; H = pin.clientHeight; small = W < 760;
    var top = small ? text.offsetTop + text.offsetHeight + 16 : Math.max(H * .37, text.offsetTop + text.querySelector('h2').offsetHeight + 10);
    S = Math.min((H - 34 - top) / 590, small ? W / 500 : 9); VW = W / S;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
  }

  var camX = null, time = 0;
  function set(g, t) { g.setAttribute('transform', t); }
  function show(g, v) { g.style.visibility = v ? '' : 'hidden'; }

  function draw(q, dt) {
    time += dt;
    /* what the scroll position means for each actor */
    var feed = OUT + (DROP - OUT) * range(q, .17, .60) + GAP * 3 * range(q, .60, .655);
    var hero = at(Math.min(feed, DROP)), drive = ease(range(q, .695, .83)), tx = mix(BOXX - 80, STOP, drive);
    var last = SMILE - clamp((VW - 573) / 1000) * 340;
    var want = q < .17 ? mix(420, hero[0], ease(range(q, .13, .17))) : q < .60 ? hero[0] : mix(ENDBELT, BOXX + 110, ease(range(q, .60, .66)));
    want = Math.max(want, 420);
    if (q > .69) want = mix(BOXX + 110, STOP + 190, drive);
    want = mix(want, SHOP + 190, ease(range(q, .835, .88))); want = mix(want, last, ease(range(q, .925, .965)));
    camX = camX === null || Math.abs(want - camX) > 2600 ? want : camX + (want - camX) * (1 - Math.exp(-dt * 9));
    set(cam, 'translate(' + f(W / 2 - camX * S) + ' ' + f(H - 34 - 800 * S) + ') scale(' + S.toFixed(4) + ')');
    set(hillA, 'translate(' + f((camX - 420) * .6) + ' 0)'); set(hillB, 'translate(' + f((camX - 420) * .34) + ' 0)');
    back.style.opacity = ease(range(q, .56, .68)).toFixed(3);

    /* the line runs ahead of the camera, then stops to draw the smile */
    var ahead = Math.min(TURN, lenAtX(camX + VW / 2 + 160)), drawn = q < .15 ? mix(380, OUT, range(q, 0, .145)) : mix(OUT, ahead, ease(range(q, .15, .20)));
    if (q > .925) drawn = mix(TURN, LEN, ease(range(q, .925, .985)));
    line.setAttribute('stroke-dashoffset', f(LEN - drawn));
    var tip = at(drawn), reach = q < .15 ? 0 : tip[0];
    set(pencil, 'translate(' + f(tip[0]) + ' ' + f(tip[1] + Math.pow(range(q, .146, .178), 2) * 900) + ')'); show(pencil, q < .18);
    props.forEach(function (p) { var k = p.x < 600 ? 1 : pop((reach - p.x) / 190); show(p.g, k > .01); if (k < 1 || p.k !== 1) { set(p.g, 'translate(' + p.x + ' ' + p.y + ') scale(' + k.toFixed(3) + ') translate(' + -p.x + ' ' + -p.y + ')'); p.k = k; } });
    var tint = ease(range(q, .128, .165)); idea.setAttribute('opacity', tint.toFixed(3)); set(idea, 'translate(420 400) scale(' + (.7 + .3 * pop(tint)).toFixed(3) + ')');

    /* machines turn with the belt */
    var turn = feed / 19 * 57.3;
    rollers.forEach(function (r) { if (Math.abs(r.x - camX) < VW && r.x < reach - 190) set(r.g, 'rotate(' + f(turn % 360) + ' ' + r.x + ' 668)'); });
    set(paddle, 'rotate(' + f(feed * .8 + time * 40) + ')'); reels.forEach(function (r, n) { set(r, 'rotate(' + f((n ? -1 : 1) * (feed * .7 + time * 20)) + ')'); });
    drops.forEach(function (r, n) { var k = ((feed / 420 + time * .12 + n / 6) % 1 + 1) % 1; set(r, 'translate(' + f(MIX + Math.sin(n * 2.4) * 56 * (1 - k)) + ' ' + f(190 + k * k * 170) + ') rotate(' + f(k * 200 + n * 50) + ')'); });
    lamps.forEach(function (l, n) { l.setAttribute('fill', Math.floor(feed / 45) % 3 === n ? FLAV[n + 1] : PALE); });

    /* sweets: what they look like depends only on where they are */
    riders.forEach(function (r, n) {
      var l = feed - n * GAP, on = l > OUT - 2 && q > .16, p = at(Math.min(l, DROP)), X = p[0], Y = p[1], sc = 1, rot = 0, jump = (l - DROP) / GAP;
      if (!on || jump >= 1 || Math.abs(X - camX) > VW / 2 + 200) { show(r.g, false); return; }
      show(r.g, true);
      var raw = X < MIX, wrapped = X > WRAP;
      var near = Math.max(0, 1 - Math.abs(X - LENS) / 150); sc = 1 + .95 * ease(near);
      r.dot.style.display = raw ? '' : 'none'; r.b.style.display = raw ? 'none' : ''; r.w.style.display = wrapped ? '' : 'none';
      Y -= raw ? 19 : 36 * sc + 3; if (!raw && !wrapped) rot = (X - MIX) * 1.7;
      if (near > 0) Y = mix(Y, 560, ease(near));
      if (n === BAD) { var fall = range(X, LENS + 150, LENS + 330); if (fall > 0) { X = LENS + 150 + 60 * fall; Y += fall * fall * 420; rot = fall * 160; if (fall >= 1) show(r.g, false); } if (wrapped) { rot += 14; } }
      if (jump > 0) { X = mix(ENDBELT, BOXX, jump); Y = mix(601, 640, jump) - 150 * 4 * jump * (1 - jump); rot = jump * 200; }
      var ok = n === BAD ? 0 : pop(range(X, LENS + 120, LENS + 190)) * (1 - range(X, ENDBELT - 120, ENDBELT - 30));
      r.ok.style.display = ok > .01 ? '' : 'none'; if (ok > .01) set(r.ok, 'translate(0 ' + f(-78 * (1 - ok) * -1) + ') scale(' + Math.max(.01, ok).toFixed(3) + ')');
      set(r.g, 'translate(' + f(X) + ' ' + f(Y) + ') rotate(' + f(rot) + ') scale(' + sc.toFixed(3) + ')');
      set(r.w, n === BAD ? 'skewY(16) scale(.8 1)' : 'scale(' + pop(range(p[0], WRAP, WRAP + 150)).toFixed(3) + ' 1)');
    });

    /* truck follows the road */
    var y1 = road(tx + 78), y2 = road(tx + 408), tilt = Math.atan2(y2 - y1, 330) * 57.3, bounce = drive > 0 && drive < 1 ? Math.sin(tx / 13) * 1.6 : 0;
    var seenT = reach > tx - 60; show(truck, seenT); show(load, seenT);
    set(truck, 'translate(' + f(tx + 78) + ' ' + f(y1 + bounce) + ') rotate(' + tilt.toFixed(2) + ') translate(-78 0)');
    wheels.forEach(function (w) { set(w, 'rotate(' + f(tx / 33 * 57.3 % 360) + ')'); });
    var hop = range(q, .835, .872), bx = tx + 80, by = road(tx + 80) - 64 + bounce, ex = SHOP - 64;
    var lx = mix(bx, ex, hop), ly = mix(by, ROAD - 4, hop) - 380 * 4 * hop * (1 - hop);
    set(load, 'translate(' + f(lx) + ' ' + f(ly) + ') rotate(' + f(hop > 0 ? hop * 360 : tilt) + ')');
    var open = 1 - ease(range(q, .655, .685)) + ease(range(q, .872, .886));
    set(fl, 'translate(-48 -88) rotate(' + f(-118 * open) + ') translate(48 0)'); set(fr, 'translate(48 -88) rotate(' + f(118 * open) + ') translate(-48 0)');
    tape.setAttribute('opacity', clamp(1 - open * 6).toFixed(2));

    /* two birds go along for the ride */
    flock.forEach(function (b, n) {
      var go = range(q, .68, .75), off = range(q, .93, 1), X = mix(tx - 500, tx + 150 + n * 92, ease(go)) + off * 200, Y = 470 - n * 34 + Math.sin(time * 1.7 + n * 2) * 12 - off * 60, flap = Math.sin(time * 9 + n * 1.3 + tx * .03) * 17;
      show(b, go > 0.02 && off < 1 && q < .9); b.setAttribute('d', 'M' + f(X - 36) + ' ' + f(Y - flap) + 'Q' + f(X - 16) + ' ' + f(Y - 15 - flap * .4) + ' ' + f(X) + ' ' + f(Y) + 'Q' + f(X + 16) + ' ' + f(Y - 15 - flap * .4) + ' ' + f(X + 36) + ' ' + f(Y - flap));
    });

    /* shelves fill, then two sweets and the line make a face */
    pics.forEach(function (p, n) {
      var k = ease(range(q, .884 + n * .0065, .910 + n * .0065)), X = mix(ex, p.x, k), Y = mix(ROAD - 90, p.y, k) - 120 * 4 * k * (1 - k);
      if (q > .5 && !p.im.hasAttribute('href')) p.im.setAttribute('href', p.src);
      show(p.g, k > 0); set(p.g, 'translate(' + f(X) + ' ' + f(Y) + ') scale(' + (.2 + .8 * k).toFixed(3) + ') rotate(' + f((1 - k) * -120) + ')');
    });
    eyes.forEach(function (e, n) {
      var k = ease(range(q, .935 + n * .012, .965 + n * .012)), X = mix(ex, SMILE - 108 + n * 216, k), Y = mix(ROAD - 90, 474, k) - 170 * 4 * k * (1 - k);
      var blink = k >= 1 && n === 1 ? Math.pow(Math.max(0, Math.sin(time * 1.5)), 40) : 0;
      show(e, k > 0); set(e, 'translate(' + f(X) + ' ' + f(Y) + ') rotate(' + f((1 - k) * -300) + ') scale(' + (.3 + .7 * k).toFixed(3) + ' ' + ((.3 + .7 * k) * (1 - .85 * blink)).toFixed(3) + ')');
    });

    var now = q < .185 ? 0 : q < .43 ? 1 : q < .575 ? 2 : q < .84 ? 3 : 4;
    if (now !== draw.now) { draw.now = now; steps.forEach(function (s, n) { s.classList.toggle('on', n === now); s.classList.toggle('past', n < now); }); }
  }

  size(); addEventListener('resize', size); TB.onLang(function () { requestAnimationFrame(size); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(size);
  if (still) { sec.classList.add('still'); size(); draw(1, 0); return; }
  var prev = performance.now(), sm = null;
  (function frame(t) {
    requestAnimationFrame(frame);
    t = t || performance.now(); var dt = Math.min(.25, Math.max(0, (t - prev) / 1000)); prev = t;
    var r = sec.getBoundingClientRect(); if (r.bottom < -80 || r.top > innerHeight + 80) { sm = null; camX = null; return; }
    var q = clamp(-r.top / (r.height - H)); sm = sm === null ? q : sm + (q - sm) * (1 - Math.exp(-dt * 7));
    draw(sm, dt);
  })();
})();
