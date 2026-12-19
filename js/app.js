/* متن‌ها، سربرگ، منو، اسکرول نرم، ظاهر شدن بخش‌ها */
(function () {
  var C = window.TWO, $ = function (id) { return document.getElementById(id); };
  var all = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var get = function (path) { return path.split('.').reduce(function (o, k) { return o[k]; }, C); };

  /* ---- متن‌ها از config.js ---- */
  document.title = C.pageTitle;
  all('[data-t]').forEach(function (e) { e.textContent = get(e.dataset.t); });
  all('[data-title]').forEach(function (e) {
    e.innerHTML = get(e.dataset.title).map(function (l) { return '<span>' + l + '</span>'; }).join(' ');
  });
  var links = function (n, i) { return '<a style="--i:' + i + '" href="#' + (n.to.indexOf('moment') ? n.to : 'scene') + '" data-go="' + n.to + '">' + n.name + '</a>'; };
  ['nav', 'menu-nav', 'footer-nav'].forEach(function (id) { $(id).innerHTML = C.nav.map(links).join(''); });
  $('numbers').innerHTML = C.moments[2].numbers.map(function (n) { return '<div><dt>' + n.name + '</dt><dd>' + n.value + '</dd></div>'; }).join('');
  $('taste').innerHTML = C.moments[4].cards.map(function (c) { return '<div class="glass"><span>' + c.name + '</span><strong>' + c.value + '</strong></div>'; }).join('');
  $('plan-price').textContent = window.money(C.plan.price) + ' ' + C.plan.per;
  all('[data-mail]').forEach(function (a) { a.textContent = C.email; a.href = 'mailto:' + C.email; });
  $('copyright').textContent = '© ' + C.year + ' ' + C.brand + ' ' + C.copyright;

  /* ---- انتخاب آسیاب ---- */
  var sizes = { espresso: 3, filter: 7, french: 13, moka: 5 };
  $('grinds').setAttribute('aria-label', C.labels.chooseGrind);
  $('grinds').innerHTML = C.grinds.map(function (g) {
    return '<label><input type="radio" name="grind" value="' + g.id + '"' + (g.id === window.Cart.grind() ? ' checked' : '') + '><span>' + g.name + '</span></label>';
  }).join('');
  function showGrind() {
    var g = C.grinds.filter(function (x) { return x.id === window.Cart.grind(); })[0];
    $('grind-degree').textContent = g.degree;
    $('grain').style.setProperty('--s', (sizes[g.id] || 7) + 'px');
  }
  $('grinds').addEventListener('change', function (e) { window.Cart.setGrind(e.target.value); showGrind(); });
  showGrind();

  /* ---- دکمه‌های خرید ---- */
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-add]'); if (b) window.Cart.add(b.dataset.add, b.dataset.grind); });
  $('plan-add').addEventListener('click', function () { window.Cart.add(C.plan.id); });

  /* ---- اسکرول نرم ---- */
  var anim = 0;
  function stop() { cancelAnimationFrame(anim); anim = 0; }
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(function (n) { window.addEventListener(n, stop, { passive: true }); });
  function scrollToY(y) {
    stop();
    y = Math.max(0, Math.min(y, document.documentElement.scrollHeight - window.innerHeight));
    var from = window.scrollY, d = y - from;
    if (still.matches || Math.abs(d) < 2) { window.scrollTo(0, y); return; }
    var ms = Math.min(2400, 700 + Math.abs(d) / window.innerHeight * 190), t0 = 0;
    (function step(t) {
      if (!t0) t0 = t || performance.now();
      var p = Math.max(0, Math.min(1, ((t || t0) - t0) / ms)), e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      window.scrollTo(0, from + d * e);
      if (p < 1) anim = requestAnimationFrame(step); else anim = 0;
    })(0);
  }
  window.goTo = function (to) {
    var m = /^moment-(\d)$/.exec(to);
    if (m) { scrollToY(window.Scene.momentY(m[1] - 1)); return; }
    var el = $(to); if (!el) return;
    scrollToY(to === 'top' ? 0 : el.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0));
    el.focus({ preventScroll: true });
  };
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-go]'); if (!a) return;
    e.preventDefault(); closeMenu(true); window.goTo(a.dataset.go);
  });

  /* ---- منوی موبایل ---- */
  var menu = $('menu'), mb = $('menu-btn'), root = document.documentElement;
  menu.setAttribute('aria-label', C.labels.openMenu);
  mb.setAttribute('aria-label', C.labels.openMenu);
  function setMenu(on) {
    menu.classList.toggle('open', on); menu.inert = !on; root.classList.toggle('locked', on);
    mb.setAttribute('aria-expanded', on); mb.setAttribute('aria-label', on ? C.labels.closeMenu : C.labels.openMenu);
    document.querySelector('main').inert = on; document.querySelector('.footer').inert = on; head();
  }
  function closeMenu(quiet) { if (!menu.classList.contains('open')) return; setMenu(false); if (quiet !== true) mb.focus(); }
  mb.addEventListener('click', function () { if (menu.classList.contains('open')) closeMenu(); else { setMenu(true); menu.querySelector('a').focus(); } });
  window.matchMedia('(min-width:901px)').addEventListener('change', function (e) { if (e.matches) closeMenu(true); });
  all('[data-cart-open]').forEach(function (b) { b.addEventListener('click', function () { if (menu.classList.contains('open')) { setMenu(false); root.classList.add('locked'); } }); });

  /* ---- Esc و چرخش فوکوس داخل پنجره‌ها ---- */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (window.Cart.isOpen()) window.Cart.close(); else closeMenu(); return; }
    if (e.key !== 'Tab') return;
    var ring = window.Cart.isOpen() ? all('button,select,a[href]', $('cart')) : menu.classList.contains('open') ? all('button,a', $('header')).filter(function (x) { return x.offsetParent; }).concat(all('a', menu)) : null;
    if (!ring || !ring.length) return;
    var i = ring.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); ring[ring.length - 1].focus(); }
    else if (!e.shiftKey && (i === ring.length - 1 || i < 0)) { e.preventDefault(); ring[0].focus(); }
  });

  /* ---- رنگ سربرگ ---- */
  function head() { $('header').classList.toggle('low', menu.classList.contains('open') || $('products').getBoundingClientRect().top < 64); }
  window.addEventListener('scroll', head, { passive: true }); head();

  /* ---- ظاهر شدن آرام ---- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    all('.reveal').forEach(function (e) { io.observe(e); });
  } else all('.reveal').forEach(function (e) { e.classList.add('in'); });
})();
