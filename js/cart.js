/* سبد خرید */
(function () {
  var C = window.TWO, T = C.cart, KEY = 'two-cart', GKEY = 'two-grind';
  var $ = function (id) { return document.getElementById(id); };
  var fa = window.fa = function (v) {
    return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '٬').replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; });
  };
  var money = window.money = function (v) { return fa(v) + ' ' + C.currency; };
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function write(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  function find(id) {
    if (id === C.plan.id) return { id: id, name: C.plan.title, price: C.plan.price, plan: true };
    return C.products.filter(function (p) { return p.id === id; })[0];
  }
  function grind(id) { return C.grinds.filter(function (g) { return g.id === id; })[0]; }

  var chosen = grind(read(GKEY)) ? read(GKEY) : C.defaultGrind;
  var items = [];
  try {
    var saved = JSON.parse(read(KEY) || '[]');
    if (Array.isArray(saved)) items = saved.filter(function (i) { return i && find(i.id) && grind(i.grind) && i.n > 0; })
      .map(function (i) { return { id: i.id, grind: i.grind, n: Math.min(99, Math.floor(i.n) || 1) }; });
  } catch (e) {}

  var panel = $('cart'), veil = $('veil'), body = $('cart-body'), foot = $('cart-foot'), opener = null, sent = false;
  var sum = function (f) { return items.reduce(function (s, i) { return s + f(i); }, 0); };
  var total = function () { return sum(function (i) { return find(i.id).price * i.n; }); };

  function orderText() {
    var out = [T.mailHello, ''];
    items.forEach(function (i, k) {
      var p = find(i.id);
      out.push(fa(k + 1) + '. ' + p.name + (p.origin ? ' (' + p.origin + ')' : ''));
      out.push('   ' + T.grind + ': ' + grind(i.grind).name + ' (' + grind(i.grind).degree + ')');
      out.push('   ' + C.labels.count + ': ' + fa(i.n) + '  |  ' + money(p.price * i.n) + (p.plan ? ' ' + C.plan.per : ''));
    });
    out.push('', T.total + ': ' + money(total()), '');
    return out.concat(T.mailFields).join('\r\n');
  }

  function render() {
    var count = fa(sum(function (i) { return i.n; }));
    document.querySelectorAll('[data-cart-count]').forEach(function (e) {
      if (e.textContent !== count) { e.textContent = count; e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); }
    });
    if (!items.length) {
      body.innerHTML = '<div class="cart-empty"><svg width="64" height="64" viewBox="0 0 64 64" fill="none" stroke="#0c1c36" stroke-width="1.2" aria-hidden="true"><path d="M12 26h34v12a15 15 0 0 1-15 15h-4a15 15 0 0 1-15-15zM46 29h4a6 6 0 0 1 0 14h-5"/><path d="M23 18c-3-4 3-5 0-9M34 18c-3-4 3-5 0-9" stroke="#1b63c4" stroke-linecap="round"/></svg><b>' +
        T.empty + '</b><p>' + T.emptyText + '</p><button class="pill pill-dark" type="button" data-act="shop">' + T.emptyButton + '</button></div>';
      foot.innerHTML = '';
      return;
    }
    body.innerHTML = items.map(function (i, k) {
      var p = find(i.id), a = ' data-k="' + k + '" ';
      return '<article class="item"><div class="thumb ' + (p.plan ? 'plan-thumb' : p.color) + '" aria-hidden="true">' + (p.plan ? fa(2) + '×' : window.bagSVG(p, true)) + '</div><div>' +
        '<div class="item-top"><h3>' + p.name + '</h3><span>' + money(p.price * i.n) + (p.plan ? ' ' + C.plan.per : '') + '</span></div>' +
        '<label class="item-grind">' + T.grind + '<select' + a + 'data-act="grind">' + C.grinds.map(function (g) {
          return '<option value="' + g.id + '"' + (g.id === i.grind ? ' selected' : '') + '>' + g.name + '</option>'; }).join('') + '</select></label>' +
        '<div class="item-act"><div class="qty"><button type="button"' + a + 'data-act="more" aria-label="' + C.labels.more + '، ' + p.name + '">+</button><output>' + fa(i.n) + '</output><button type="button"' + a + 'data-act="less" aria-label="' + C.labels.less + '، ' + p.name + '">−</button></div>' +
        '<button class="remove" type="button"' + a + 'data-act="remove" aria-label="' + T.remove + ' ' + p.name + '">' + T.remove + '</button></div></div></article>';
    }).join('');
    foot.innerHTML = '<p class="sum"><span>' + T.total + '</span><b>' + money(total()) + '</b></p>' +
      '<button class="pill pill-dark" type="button" data-act="order">' + T.order + '</button>' +
      (sent ? '<div class="sent" role="status"><b>' + T.sentTitle + '</b>' + T.sentText + '<div class="row"><a dir="ltr" href="mailto:' + C.email + '">' + C.email + '</a><button class="pill pill-line" type="button" data-act="copy">' + T.copy + '</button></div></div>' : '');
  }
  function change() { sent = false; write(KEY, JSON.stringify(items)); render(); }

  function add(id, g) {
    g = grind(g) ? g : chosen;
    var same = items.filter(function (i) { return i.id === id && i.grind === g; })[0];
    if (same) same.n = Math.min(99, same.n + 1); else items.push({ id: id, grind: g, n: 1 });
    change(); open();
  }

  function open() {
    if (panel.classList.contains('open')) return;
    opener = document.activeElement;
    panel.inert = false; panel.classList.add('open'); veil.classList.add('open');
    document.documentElement.classList.add('locked');
    panel.focus({ preventScroll: true });
  }
  function close(keep) {
    if (!panel.classList.contains('open')) return;
    panel.inert = true; panel.classList.remove('open'); veil.classList.remove('open');
    document.documentElement.classList.remove('locked');
    if (keep !== true && opener && opener.focus) opener.focus({ preventScroll: true });
  }
  function copy(text, done) {
    function old() {
      var t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; panel.appendChild(t); t.select();
      try { if (document.execCommand('copy')) done(); } catch (e) {} t.remove();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, old); else old();
  }

  panel.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-act]'); if (!b) return;
    var act = b.dataset.act, k = +b.dataset.k, it = items[k];
    if (act === 'shop') { close(true); window.goTo('products'); return; }
    if (act === 'order') {
      sent = true;
      window.location.href = 'mailto:' + C.email + '?subject=' + encodeURIComponent(T.mailSubject) + '&body=' + encodeURIComponent(orderText());
      render(); foot.querySelector('[data-act=order]').focus(); return;
    }
    if (act === 'copy') { copy(orderText(), function () { b.textContent = T.copied; }); return; }
    if (act === 'more') it.n = Math.min(99, it.n + 1);
    if (act === 'less') it.n--;
    if (act === 'remove' || it.n < 1) items.splice(k, 1);
    change();
    var again = panel.querySelector('[data-act="' + act + '"][data-k="' + k + '"]') || panel;   // فوکوس صفحه‌کلید گم نشود
    again.focus({ preventScroll: true });
  });
  panel.addEventListener('change', function (e) {
    if (e.target.dataset.act !== 'grind') return;
    var k = +e.target.dataset.k, it = items[k]; it.grind = e.target.value;
    items = items.filter(function (o) {                       // دو ردیف یکسان، یکی می‌شوند
      if (o !== it && o.id === it.id && o.grind === it.grind) { it.n = Math.min(99, it.n + o.n); return false; } return true; });
    change();
    var s = panel.querySelector('select[data-k="' + items.indexOf(it) + '"]'); if (s) s.focus();
  });
  $('cart-close').setAttribute('aria-label', C.labels.closeCart);
  $('cart-close').addEventListener('click', close);
  veil.addEventListener('click', close);
  document.querySelectorAll('[data-cart-open]').forEach(function (b) { b.addEventListener('click', open); });
  window.addEventListener('storage', function (e) {            // هماهنگی بین دو زبانه‌ی باز
    if (e.key !== KEY) return;
    try { items = (JSON.parse(e.newValue) || []).filter(function (i) { return find(i.id) && grind(i.grind); }); render(); } catch (x) {}
  });

  window.Cart = {
    add: add, open: open, close: close,
    isOpen: function () { return panel.classList.contains('open'); },
    grind: function () { return chosen; },
    setGrind: function (id) { chosen = id; write(GKEY, id); },
    orderText: orderText
  };
  render();
})();
