/* صحنه: فریم فقط از جای اسکرول به دست می‌آید */
(function () {
  var D = window.SCENE_DATA, C = window.TWO, BG = '200,194,192';
  var $ = function (id) { return document.getElementById(id); };
  var root = document.documentElement, scene = $('scene'), stage = $('stage'), canvas = $('canvas'), ctx = canvas.getContext('2d', { alpha: false });
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var ease = function (t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  var mix = function (a, b, t) { return a + (b - a) * t; };

  /* ---- خط زمان: طول‌ها بر حسب ارتفاع صفحه، فریم‌ها از ۰ ----
     hold: نزدیک لحظه (آهسته) — بین لحظه‌ها تندتر */
  var M = [
    { hold: [0, 0.75],     f: [0, 26],    side: 'r', zoom: 1.16, free: true },
    { hold: [2.2, 3.0],    f: [108, 124], side: 'r', zoom: .92, card: 178 },
    { hold: [4.25, 5.0],   f: [184, 214], side: 'l', zoom: 1 },
    { hold: [6.1, 6.85],   f: [256, 280], side: 'l', zoom: 1 },
    { hold: [8.2, 8.9],    f: [352, 360], side: 'l', zoom: 1, card: 178, free: true }
  ];
  var END = 8.9, OUT = 0.36, IN = 0.42;

  /* منحنی یکنوا و نرم از گره‌ها */
  var X = [], Y = [], S = [];
  M.forEach(function (m) { X.push(m.hold[0], m.hold[1]); Y.push(m.f[0], m.f[1]); });
  (function () {
    var n = X.length, d = [], i;
    for (i = 0; i < n - 1; i++) d[i] = (Y[i + 1] - Y[i]) / (X[i + 1] - X[i]);
    S[0] = d[0]; S[n - 1] = d[n - 2];
    for (i = 1; i < n - 1; i++) S[i] = 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
  })();
  function frameAt(s) {
    s = clamp(s, 0, END);
    var i = 0; while (i < X.length - 2 && s > X[i + 1]) i++;
    var h = X[i + 1] - X[i], t = (s - X[i]) / h, a = t * t, b = a * t;
    return clamp((2 * b - 3 * a + 1) * Y[i] + (b - 2 * a + t) * h * S[i] + (3 * a - 2 * b) * Y[i + 1] + (b - a) * h * S[i + 1], 0, D.count - 1);
  }

  /* محدوده‌ی اجسام تا وقتی متن هر لحظه دیده می‌شود */
  function union(a, b) {
    var u = [1, 1, 0, 0], i, x;
    for (i = Math.floor(a); i <= Math.ceil(b); i++) { x = D.boxes[clamp(i, 0, D.count - 1)]; u = [Math.min(u[0], x[0]), Math.min(u[1], x[1]), Math.max(u[2], x[2]), Math.max(u[3], x[3])]; }
    return { l: u[0], t: u[1], r: u[2], b: u[3] };
  }
  M.forEach(function (m, k) {
    m.el = stage.querySelector('[data-moment="' + k + '"]');
    m.parts = Array.prototype.slice.call(m.el.children);
    m.title = m.el.querySelector('.title');
    m.aside = stage.querySelector('[data-aside="' + k + '"]');
    m.mid = k === 0 ? 0 : k === 4 ? 8.8 : (m.hold[0] + m.hold[1]) / 2;
    m.still = union(m.f[0], m.f[1]);
    m.seen = union(k ? frameAt(m.hold[0] - IN) : 0, k < 4 ? frameAt(m.hold[1] + OUT) : D.count - 1);
    if (m.side === 'l') m.seen.r = m.still.r; else m.seen.l = m.still.l;   // فقط سمتِ متن مهم است
  });

  /* ---- چیدمان ---- */
  var vw, vh, dpr, stacked, views = [], layoutW = 0, layoutH = 0;
  function css(el, o) { for (var k in o) { if (k.slice(0, 2) === '--') el.style.setProperty(k, o[k]); else el.style[k] = o[k]; } }
  /* بزرگ‌ترین عنوانی که در جای خالی جا می‌شود */
  function fit(m, w, h, max) {
    css(m.el, { width: w + 'px', '--ts': '100px' });
    var wide = 0; Array.prototype.forEach.call(m.title.children, function (s) { wide = Math.max(wide, s.offsetWidth); });
    var t = Math.min(max, w / wide * 98), hh;
    for (;;) {
      css(m.el, { '--ts': t + 'px', '--g1': clamp(t * .16, 4, 14) + 'px', '--g2': clamp(t * .24, 7, 20) + 'px', '--g3': clamp(t * .42, 13, 34) + 'px' });
      hh = m.el.offsetHeight;
      if (hh <= h || t < 24) return hh;
      t *= .95;
    }
  }
  function stacked0() { return !(stage.clientWidth > stage.clientHeight * 1.2 && stage.clientWidth >= 640); }
  function layout() {
    if (!stage.clientWidth) return;
    vw = stage.clientWidth; vh = stage.clientHeight; layoutW = vw; layoutH = vh;
    var st0 = stacked0();
    /* روی موبایل بوم کمی کوچک‌تر است تا هر فریم سبک‌تر کشیده شود */
    dpr = Math.min(window.devicePixelRatio || 1, st0 ? 1.5 : 2, Math.max(1, (st0 ? 1300 : 1920) / vw));
    canvas.width = Math.round(vw * dpr); canvas.height = Math.round(vh * dpr);
    stacked = !(vw > vh * 1.2 && vw >= 640);
    root.classList.toggle('stacked', stacked);
    root.classList.toggle('tight', vh < 700 || vw < 360);
    root.classList.toggle('narrow', vw < 480);
    var H = $('header').offsetHeight, g = parseFloat(getComputedStyle($('header')).paddingLeft);
    M.forEach(function (m, k) { (stacked ? layStacked : laySide)(m, k, H, g); });
    if (stacked) { var v = views[2]; stage.style.setProperty('--ticks-y', Math.round((H + v.bottom) / 2) + 'px'); }
  }
  function laySide(m, k, H, g) {
    var u = m.seen, bw = u.r - u.l, gap = clamp(vw * .03, 18, 52), left = g + 50, right = g;
    var beside = m.card && (vw >= 1100 || vh < 560 || k === 1), cw = beside ? clamp(vw * (k === 1 ? .118 : .135), 128, 200) : 0;
    var other = (m.side === 'r' ? left : right) + (cw ? cw + gap : 0), mine = m.side === 'r' ? right : left;
    var min = clamp(vw * (k === 1 ? .34 : .3), 200, 620), want = clamp(vw * .37, 220, 700);
    var fw = Math.min(vh * 16 / 9 * m.zoom, (vw - mine - other - gap - min) / bw), fh = fw * 9 / 16, ox = (vw - fw) / 2;
    if (m.side === 'r') ox = Math.max(Math.min(ox, vw - right - want - gap - u.r * fw), other - u.l * fw);
    else ox = Math.min(Math.max(ox, left + want + gap - u.l * fw), vw - other - u.r * fw);
    var oy = fh < vh ? (m.free ? (vh - fh) / 2 : k === 1 ? Math.min((vh - fh) / 2, H) : 0) : 0;
    views[k] = { x: ox, y: oy, w: fw, bottom: vh };
    var oL = ox + u.l * fw, oR = ox + u.r * fw;
    var w = Math.floor(Math.min(m.side === 'r' ? vw - right - oR - gap : oL - gap - left, 700));
    m.el.classList.toggle('slim', w < 400);
    var top = H + 10, bot = vh - (k === 0 && vw - right - w < vw / 2 + 80 ? 62 : 24), h = fit(m, w, bot - top, Math.min(vh * .098, vw * .054, 88));
    m.up = 34;
    css(m.el, { left: (m.side === 'r' ? vw - right - w : left) + 'px', top: Math.round(top + (bot - top - h) * .5) + 'px' });
    if (!m.aside) return;
    m.aside.classList.remove('row');
    if (beside) {
      css(m.aside, { width: cw + 'px' });
      var ah = m.aside.offsetHeight, cy = oy + (k === 1 ? .47 : .5) * fh;
      css(m.aside, { left: (k === 1 ? Math.max(left, oL - gap - cw) : Math.min(oR + gap, vw - right - cw)) + 'px', top: clamp(cy - ah / 2, top, vh - ah - 20) + 'px' });
    } else {                                     // جای باریک: کارت‌ها بالای فنجان
      m.aside.classList.add('row');
      var aw = Math.min(380, vw - right - Math.max(oL, left + w + 16)); css(m.aside, { width: aw + 'px' });
      css(m.aside, { left: vw - right - aw + 'px', top: Math.max(top, oy + m.still.t * fh - m.aside.offsetHeight - 26) + 'px' });
    }
  }
  function layStacked(m, k, H, g) {
    var u = m.still, w = vw - 2 * g, pad = k === 0 ? 58 : 22, gap = 20;
    var ah = 0; if (m.aside) { css(m.aside, { width: Math.min(w, 560) + 'px' }); ah = m.aside.offsetHeight + 12; }
    var limit = Math.min(vh * .53, vh - H - 190);
    var h = fit(m, w, limit - pad - ah, Math.min(vw * .108, vh * .056, 64)) + ah;
    var sb = vh - pad - h - gap, x0 = 34, x1 = vw - 16, room = sb - H - 6;
    var cut = u.t < .02, fw = (x1 - x0) / (u.r - u.l), oy;
    fw = Math.min(fw, room / ((cut ? u.b : u.b - u.t) * 9 / 16), vw * 2.5);
    var fh = fw * 9 / 16;
    oy = cut ? H - 4 : H + (room - (u.b - u.t) * fh) / 2 - u.t * fh;
    if (!m.free) oy = Math.min(oy, H - 4);
    if (cut) oy += Math.max(0, (room - fh * u.b) * .3);
    views[k] = { x: (x0 + x1) / 2 - (u.l + u.r) / 2 * fw, y: oy, w: fw, bottom: sb + gap * .5 };
    m.up = 12;
    css(m.el, { left: g + 'px', top: sb + gap + 'px' });
    if (m.aside) { m.aside.classList.add('row'); css(m.aside, { left: vw - g - m.aside.offsetWidth + 'px', top: sb + gap + h - ah + 12 + 'px' }); }
  }

  /* دوربین بین لحظه‌ها نرم جابه‌جا می‌شود */
  function viewAt(s) {
    for (var k = 0; k < 4; k++) {
      var a = M[k].hold[1] + OUT * .6, b = M[k + 1].hold[0] - IN;
      if (s <= a) return views[k];
      if (s < b) { var t = ease((s - a) / (b - a)), p = views[k], q = views[k + 1]; return { x: mix(p.x, q.x, t), y: mix(p.y, q.y, t), w: mix(p.w, q.w, t), bottom: mix(p.bottom, q.bottom, t) }; }
    }
    return views[4];
  }

  /* روی موبایل، لبه‌ی چپ اجسام هرگز به پنج خط کناری نمی‌رسد */
  var edge = (function () {
    var lo = [], out = [], i, j, n = D.count, q;
    for (i = 0; i < n; i++) { lo[i] = 1; for (j = -6; j <= 6; j++) lo[i] = Math.min(lo[i], D.boxes[clamp(i + j, 0, n - 1)][0]); }
    for (i = 0; i < n; i++) { q = 0; for (j = -6; j <= 6; j++) q += lo[clamp(i + j, 0, n - 1)]; out[i] = q / 13; }
    return out;
  })();
  function keepClear(v, f) {
    var i = Math.floor(f), l = mix(edge[i], edge[Math.min(i + 1, D.count - 1)], f - i), x = 31 - l * v.w;
    return stacked && v.x < x ? { x: x, y: v.y, w: v.w, bottom: v.bottom } : v;
  }

  /* ---- فریم‌ها ---- */
  var set = '', imgs = [], ready = 0;
  function wanted() { return Math.min(window.innerWidth, window.innerHeight) <= 560 || window.innerWidth <= 820 ? 'mobile' : 'desktop'; }
  function load(name, tick) {
    set = name;
    var list = [], order = [], had = {}, next = 0, done = 0;
    function push(i) { if (!had[i] && i < D.count) { had[i] = 1; order.push(i); } }
    [0, 118, 200, 268, 360].forEach(push);
    var first = 1;
    [16, 8, 4, 2, 1].forEach(function (st) { for (var i = 0; i < D.count; i += st) push(i); if (st === 4) first = order.length; });
    function one() {
      if (next >= order.length || set !== name) return;
      var i = order[next++], im = new Image(); im.decoding = 'async';
      im.onload = im.onerror = function (e) {
        if (e.type === 'load') { list[i] = im; if (set === name) { if (imgs === list || !imgs[i] || done > D.count * .9) imgs[i] = im; dirty = true; } }
        done++; if (tick) tick(Math.min(1, done / first));
        if (done === D.count && set === name) { if (imgs !== list) { imgs = list; forget(); } dirty = true; }
        one(); wake();
      };
      im.src = 'frames/' + name + '/' + ('00' + (i + 1)).slice(-3) + '.webp';
    }
    if (!imgs.length) imgs = list;
    for (var c = 0; c < 10; c++) one();
  }
  function near(i) {
    if (imgs[i]) return imgs[i];
    for (var d = 1; d < D.count; d++) { if (imgs[i - d]) return imgs[i - d]; if (imgs[i + d]) return imgs[i + d]; }
  }
  /* چند فریم جلوتر و عقب‌تر از پیش باز می‌شوند تا هنگام اسکرول هیچ مکثی نباشد.
     تعداد ثابتی بوم کوچک داریم که مدام دوباره استفاده می‌شوند (حافظه زیاد نمی‌شود) */
  var slots = [], at = {}, busy = {}, jobs = 0, aim = 0, way = 1;
  function reach() { return set === 'mobile' ? [4, 11] : [6, 17]; }
  function far(i) { var d = (i - aim) * way, r = reach(); return d < -r[0] || d > r[1]; }
  function slot() {
    var r = reach(), i, s, worst = null, w = -1, d;
    if (slots.length < r[0] + r[1] + 5) { s = { i: -1, c: document.createElement('canvas') }; slots.push(s); return s; }
    for (i = 0; i < slots.length; i++) { s = slots[i]; d = s.i < 0 ? 1e9 : Math.abs(s.i - aim); if (d > w) { w = d; worst = s; } }
    if (worst.i >= 0) delete at[worst.i];
    return worst;
  }
  function fill() {
    var r = reach(), d, j;
    for (d = 0; d <= r[1] && jobs < 3; d++) {
      j = aim + d * way; if (imgs[j] && !at[j] && !busy[j]) open(j);
      j = aim - d * way; if (d && d <= r[0] && jobs < 3 && imgs[j] && !at[j] && !busy[j]) open(j);
    }
  }
  function open(j) {
    var im = imgs[j]; busy[j] = 1; jobs++;
    function end(ok) {
      delete busy[j]; jobs--;
      if (!ok) return;
      if (imgs[j] === im && !far(j) && !at[j]) {
        var s = slot(), c = s.c;
        if (c.width !== im.naturalWidth) { c.width = im.naturalWidth; c.height = im.naturalHeight; s.x = c.getContext('2d', { alpha: false }); }
        s.x.drawImage(im, 0, 0); s.i = j; at[j] = s;
        if (j === Math.floor(lastF) || j === Math.ceil(lastF)) { dirty = true; wake(); }
      }
      fill();
    }
    if (im.decode) im.decode().then(function () { end(true); }, function () { end(false); }); else end(false);
  }
  function forget() { at = {}; slots.forEach(function (s) { s.i = -1; }); }
  function warmUp(i, dir) { aim = clamp(i, 0, D.count - 1); way = dir; fill(); }
  function pic(i) { return at[i] ? at[i].c : near(i); }

  function fade(x0, y0, x1, y1, x, y, w, h, a) {
    if (a <= 0) return;
    var gr = ctx.createLinearGradient(x0, y0, x1, y1);
    gr.addColorStop(0, 'rgba(' + BG + ',' + a + ')'); gr.addColorStop(.35, 'rgba(' + BG + ',' + a * .78 + ')'); gr.addColorStop(1, 'rgba(' + BG + ',0)');
    ctx.fillStyle = gr; ctx.fillRect(x, y, w, h);
  }
  function draw(f, v) {
    var i = Math.floor(f), a = f - i, h = v.w * 9 / 16;
    /* نزدیک عدد صحیح: همان یک فریم را بکش تا ترکیب دو تصویر لازم نشود */
    if (a < .07) a = 0; else if (a > .93) { i = Math.min(i + 1, D.count - 1); a = 0; }
    var A = pic(i), B = a > 0 ? pic(Math.min(i + 1, D.count - 1)) : A;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingQuality = 'low';
    ctx.fillStyle = 'rgb(' + BG + ')'; ctx.fillRect(0, 0, vw, vh);
    if (!A) return;
    ctx.drawImage(A, v.x, v.y, v.w, h);
    if (a > 0 && A !== B) { ctx.globalAlpha = a; ctx.drawImage(B, v.x, v.y, v.w, h); ctx.globalAlpha = 1; }
    /* لبه‌های تصویر در پس‌زمینه حل می‌شوند */
    var e = v.w * .08, r = v.x + v.w, b = v.y + h, et = h * .09, eb = h * .05, over = 2;
    fade(v.x, 0, v.x + e, 0, v.x - over, v.y - over, e + over, h + 2 * over, 1);
    fade(r, 0, r - e, 0, r - e, v.y - over, e + over, h + 2 * over, 1);
    fade(0, v.y, 0, v.y + et, v.x, v.y - over, v.w, et + over, clamp(v.y / 12, 0, 1));
    fade(0, b, 0, b - eb, v.x, b - eb, v.w, eb + over, clamp((vh - b) / 24, 0, 1));
  }

  /* ---- متن‌ها ---- */
  function part(el, a, y) { el.style.opacity = a >= 1 ? '' : a.toFixed(3); el.style.transform = y && !still.matches ? 'translate3d(0,' + y.toFixed(1) + 'px,0)' : ''; }
  function group(box, parts, enter, leave, up, live, rise) {
    var on = enter > 0 && leave < 1;
    if (box._on !== on) { box._on = on; box.style.visibility = on ? 'visible' : ''; }
    if (box._live !== live) { box._live = live; box.inert = !live; }
    if (!on) return;
    parts.forEach(function (p, i) {
      var d = i * .12, n = ease((enter * (1 + .12 * (parts.length - 1)) - d) / 1), o = ease(leave * 1.15 - i * .03);
      part(p, n * (1 - o), (1 - n) * (rise || 46) - o * up);
    });
  }
  var ticks = [], active = -1;
  function texts(s) {
    var now = 0;
    M.forEach(function (m, k) {
      var en = k ? (s - (m.hold[0] - IN)) / (IN - .02) : 1, le = k < 4 ? (s - m.hold[1]) / OUT : 0;
      en = clamp(en, 0, 1); le = clamp(le, 0, 1);
      group(m.el, m.parts, en, le, m.up, en > .6 && le < .4);
      if (m.aside) {
        if (k === 4) en = clamp((s - m.hold[0]) / .4, 0, 1);       // پس از رفتن پارچ شیر
        group(m.aside, Array.prototype.slice.call(m.aside.children), en, le, m.up, en > .6 && le < .4, m.aside.classList.contains('row') && !stacked ? 16 : 46);
      }
      if (k && s > (M[k - 1].hold[1] + m.hold[0]) / 2) now = k;
    });
    if (now !== active) { active = now; ticks.forEach(function (b, i) { if (i === now) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); }); }
    var h = 1 - clamp(s / .35, 0, 1); $('hint').style.opacity = h; $('hint').style.visibility = h ? '' : 'hidden';
    return now;
  }
  C.moments.forEach(function (m, i) {
    var b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<i></i>';
    b.setAttribute('aria-label', C.labels.moment + ' ' + window.fa(i + 1) + ': ' + m.title.join(' '));
    b.addEventListener('click', function () { window.goTo('moment-' + (i + 1)); });
    $('ticks').appendChild(b); ticks.push(b);
  });

  /* ---- حلقه‌ی اصلی ---- */
  var SOFT = 95;                                   // نرمی اسکرول (بیشتر = نرم‌تر و کندتر)
  var cur = null, mid = null, calm = 1, lastF = -1, dirty = true, raf = 0, last = 0, shown = null;
  function target() { return clamp((window.scrollY - scene.offsetTop) / vh, 0, END); }
  function loop(t) {
    raf = 0;
    var dt = Math.min(160, t - last || 16); last = t;      // اگر دستگاهی کند بود، انیمیشن از زمان عقب نماند
    var to = target();
    if (cur === null || still.matches) cur = to;
    if (mid === null || still.matches) mid = to;
    var soft = stacked ? 56 : SOFT;      // روی موبایل کمی چابک‌تر تا عقب‌ماندن از انگشت حس نشود
    var e = 1 - Math.exp(-dt / soft);
    mid += (to - mid) * e; cur += (mid - cur) * e;        // دو مرحله نرم‌کردن: شروع و توقف بدون تکان
    if (Math.abs(to - cur) < .0003 && Math.abs(to - mid) < .0003) cur = mid = to;
    var rest = cur === to;
    calm = clamp(calm + (rest ? dt / 600 : -dt / 200), 0, 1);       // در سکون، دقیقاً روی یک فریم واضح می‌نشیند
    var f = frameAt(cur), now = texts(cur), v;
    if (still.matches) { f = [8, 118, 200, 268, 360][now]; v = views[now]; }
    else { f = mix(f, Math.round(f), ease(calm)); v = keepClear(viewAt(cur), f); }
    if (dirty || f !== lastF) {
      warmUp(Math.round(f), f < lastF ? -1 : 1);
      draw(f, v); lastF = f; dirty = false;
    } else if (v !== shown) draw(f, v);
    shown = v;
    if (!rest || calm < 1) wake();
  }
  function wake() { if (!raf) raf = requestAnimationFrame(loop); }
  function relayout() { layout(); dirty = true; wake(); if (wanted() === 'desktop' && set === 'mobile') load('desktop'); }
  window.addEventListener('scroll', wake, { passive: true });
  var rt = 0;
  window.addEventListener('resize', function () {
    cancelAnimationFrame(rt);
    rt = requestAnimationFrame(function () {
      /* نوار آدرس موبایل ارتفاع را کم و زیاد می‌کند؛ چیدمان را دوباره نساز */
      if (stage.clientWidth === layoutW && Math.abs(stage.clientHeight - layoutH) < 160) return;
      relayout();
    });
  });
  still.addEventListener('change', relayout);

  window.Scene = {
    momentY: function (k) { return scene.offsetTop + M[k].mid * vh; },
    /* برای آزمایش */
    state: function () { return { s: cur, to: target(), f: lastF, view: shown, vw: vw, vh: vh, stacked: stacked, set: set }; }
  };

  /* ---- شروع و صفحه‌ی بارگذاری ---- */
  layout();
  if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('200 40px Vazirmatn', 'ن'), document.fonts.load('900 40px Vazirmatn', 'ن')]).then(relayout, function () {});
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
  var t0 = performance.now(), closed = false;
  function finish() { if (closed) return; closed = true; $('loader').classList.add('done'); relayout(); }
  load(wanted(), function (p) {
    $('loader-bar').style.transform = 'scaleX(' + p + ')';
    if (p >= 1) setTimeout(finish, Math.max(350, 1100 - (performance.now() - t0)));
  });
  setTimeout(finish, 6000);                        // هرگز بیش از ۷ ثانیه سایت را نگه نمی‌دارد
  wake();
})();
