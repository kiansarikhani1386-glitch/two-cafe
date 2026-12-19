/* بخش‌های پایین صفحه: محصولات، انتخاب آسان، چرا کافه دو، راهنما، سوال‌ها، پانویس */
(function () {
  var C = window.TWO, fa = window.fa, $ = function (id) { return document.getElementById(id); };
  var product = function (id) { return C.products.filter(function (p) { return p.id === id; })[0]; };
  var grind = function (id) { return C.grinds.filter(function (g) { return g.id === id; })[0]; };
  function roast(n) { var o = '', i; for (i = 1; i <= 5; i++) o += '<i' + (i <= n ? ' class="on"' : '') + '></i>'; return '<span class="roast" role="img" aria-label="' + fa(n) + ' از ۵">' + o + '</span>'; }
  function addButton(p, g) { return '<button class="pill pill-dark" type="button" data-add="' + p.id + '"' + (g ? ' data-grind="' + g + '"' : '') + ' aria-label="' + C.shop.add + '، ' + p.name + '">' + C.shop.add + '</button>'; }
  function facts(p) { return '<dl class="facts"><div><dt>' + C.shop.roast + '</dt><dd>' + roast(p.roast) + '</dd></div><div><dt>' + C.shop.taste + '</dt><dd>' + p.taste + '</dd></div></dl>'; }
  function radios(box, name, list, now, pick) {
    box.setAttribute('role', 'radiogroup');
    box.innerHTML = list.map(function (t, i) { return '<label><input type="radio" name="' + name + '" value="' + i + '"' + (i === now ? ' checked' : '') + '><span>' + t + '</span></label>'; }).join('');
    box.addEventListener('change', function (e) { pick(+e.target.value); });
  }
  function swap(el, html) { el.innerHTML = html; el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap'); }

  /* محصولات */
  $('cards').innerHTML = C.products.map(function (p, i) {
    return '<article class="card reveal ' + p.color + '" id="p-' + p.id + '" style="--d:' + i * 0.1 + 's">' + (p.badge ? '<span class="badge">' + p.badge + '</span>' : '') +
      '<div class="bag">' + window.bagSVG(p) + '</div><div class="card-top"><h3>' + p.name + '</h3><p class="origin">' + p.origin + '</p></div>' + facts(p) +
      '<div class="buy"><span class="price">' + window.money(p.price) + '</span>' + addButton(p) + '</div></article>';
  }).join('');

  /* انتخاب آسان */
  var F = C.finder, fg = C.grinds[1].id, ft = 0;
  C.grinds.forEach(function (g) { if (g.id === window.Cart.grind()) fg = g.id; });
  function found() {
    var t = F.tastes[ft], p = product(t.product), g = grind(fg);
    $('find-out').className = 'finder-out ' + p.color;
    swap($('find-out'), '<p class="found-label">' + F.result + '</p><div class="found"><div class="bag">' + window.bagSVG(p) + '</div><div><h3>' + p.name + '</h3><p class="origin">' + p.origin + '</p><p class="found-why">' + t.why + '</p>' +
      '<p class="found-grind">' + F.grindNote + ': <b>' + g.degree + '</b></p></div></div><div class="buy"><span class="price">' + window.money(p.price) + '</span>' + addButton(p, g.id) + '</div>');
  }
  radios($('find-grind'), 'find-grind', C.grinds.map(function (g) { return g.name; }), C.grinds.map(function (g) { return g.id; }).indexOf(fg), function (i) { fg = C.grinds[i].id; found(); });
  radios($('find-taste'), 'find-taste', F.tastes.map(function (t) { return t.name; }), ft, function (i) { ft = i; found(); });
  found();

  /* چرا کافه دو */
  $('week').innerHTML = C.why.week.days.map(function (d, i) { return '<span' + (i ? '' : ' class="on"') + '>' + d + '</span>'; }).join('') + '<em>' + C.why.week.today + '</em>';
  var spots = [[22, 36, -24], [47, 22, 18], [52, 50, -8], [78, 34, 32], [101, 22, -14], [99, 52, 12]];
  $('small-beans').innerHTML = spots.map(function (s, i) {
    return '<g transform="translate(' + s[0] + ' ' + s[1] + ') rotate(' + s[2] + ')"><ellipse rx="9" ry="12.500" fill="' + (i === 3 ? '#1b63c4' : '#4a2c1d') + '"/><path d="M1-12c-5 8 4 14-1 24" fill="none" stroke="#d0d6c4" stroke-width="1.400"/></g>';
  }).join('');

  /* راهنمای دم‌آوری */
  var G = C.guide, gm = 0, cups = 2;
  function guide() {
    var m = G.methods[gm], N = G.names;
    $('cups-n').textContent = fa(cups); $('cups-less').disabled = cups < 2; $('cups-more').disabled = cups > 7;
    var cell = function (n, v, u) { return '<div><dt>' + n + '</dt><dd>' + v + (u ? ' <small>' + u + '</small>' : '') + '</dd></div>'; };
    swap($('guide-out'), '<dl class="recipe">' + cell(N.coffee, fa(m.coffee * cups), G.units.coffee) + cell(m.waterName || N.water, fa(m.water * cups), G.units.water) + cell(N.heat, m.heat) + cell(N.time, m.time) + cell(N.grind, grind(m.grind).degree) + '</dl>' +
      '<ol class="steps">' + m.steps.map(function (s, i) { return '<li><span>' + fa(i + 1) + '</span><p>' + s + '</p></li>'; }).join('') + '</ol>');
  }
  radios($('guide-tabs'), 'guide', G.methods.map(function (m) { return grind(m.grind).name; }), 0, function (i) { gm = i; guide(); });
  $('guide-tabs').setAttribute('aria-label', C.labels.chooseGrind);
  $('cups-more').setAttribute('aria-label', C.labels.more); $('cups-less').setAttribute('aria-label', C.labels.less);
  $('cups-more').addEventListener('click', function () { cups = Math.min(8, cups + 1); guide(); });
  $('cups-less').addEventListener('click', function () { cups = Math.max(1, cups - 1); guide(); });
  guide();

  /* اشتراک */
  $('plan-points').innerHTML = C.plan.points.map(function (t) { return '<li><svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" stroke-width="1.600" aria-hidden="true"><path d="M1 6l4.500 4.500L15 1"/></svg>' + t + '</li>'; }).join('');

  /* سوال‌ها */
  $('faq-list').innerHTML = C.faq.items.map(function (f, i) { return '<details name="faq"' + (i ? '' : ' open') + '><summary>' + f.q + '<i aria-hidden="true"></i></summary><p>' + f.a + '</p></details>'; }).join('');

  /* پانویس */
  $('footer-shop').innerHTML = C.products.map(function (p) { return '<a href="#p-' + p.id + '" data-go="p-' + p.id + '">' + p.name + '</a>'; }).join('') + '<a href="#plan" data-go="plan">' + C.plan.title + '</a>';
  if (C.footer.instagram) $('foot-contact').insertAdjacentHTML('beforeend', '<a dir="ltr" target="_blank" rel="noopener" href="https://instagram.com/' + C.footer.instagram + '">@' + C.footer.instagram + '</a>');
})();
