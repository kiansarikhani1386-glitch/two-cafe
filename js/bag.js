/* بسته‌ی قهوه — نقاشی با SVG */
(function () {
  var tones = {
    beige: { a: '#b98d66', b: '#e3c19c', c: '#cfa67e', d: '#8d6444', e: '#5b3c26' },
    brown: { a: '#34241c', b: '#6f5446', c: '#4b362c', d: '#231712', e: '#0f0907' },
    green: { a: '#6d7a5c', b: '#abb696', c: '#8a9775', d: '#4b573e', e: '#2c3524' }
  };
  var n = 0;
  window.bagSVG = function (p, small) {
    var t = tones[p.color] || tones.beige, u = 'bag' + (n++), i;
    var body = 'M52 34 C51 70 45 112 41 160 C36 222 35 300 41 372 C43 388 52 394 68 395 C120 399 182 399 233 395 C248 394 257 388 259 372 C265 300 264 222 259 160 C255 112 249 70 248 34 Z';
    var crimp = ''; for (i = 0; i < 12; i++) crimp += '<path d="M52 ' + (15 + i * 1.9) + 'H248"/>';
    var part = (p.origin || '').split('·');
    return '<svg viewBox="0 0 300 420" aria-hidden="true" focusable="false"><defs>' +
      '<linearGradient id="' + u + 'a" x1="0" x2="1"><stop offset="0" stop-color="' + t.d + '"/><stop offset=".07" stop-color="' + t.a + '"/><stop offset=".25" stop-color="' + t.b + '"/><stop offset=".48" stop-color="' + t.c + '"/><stop offset=".8" stop-color="' + t.a + '"/><stop offset=".94" stop-color="' + t.d + '"/><stop offset="1" stop-color="' + t.a + '"/></linearGradient>' +
      '<linearGradient id="' + u + 'b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".2" stop-color="#fff" stop-opacity="0"/><stop offset=".72" stop-color="' + t.e + '" stop-opacity="0"/><stop offset="1" stop-color="' + t.e + '" stop-opacity=".55"/></linearGradient>' +
      '<linearGradient id="' + u + 'l" x1="0" y1="0" x2="1" y2=".25"><stop offset="0" stop-color="#fbf6ec"/><stop offset=".5" stop-color="#f4ecdf"/><stop offset="1" stop-color="#d9cdbb"/></linearGradient>' +
      '<radialGradient id="' + u + 'v"><stop offset="0" stop-color="' + t.e + '" stop-opacity=".75"/><stop offset=".35" stop-color="' + t.d + '"/><stop offset=".8" stop-color="' + t.c + '"/><stop offset="1" stop-color="' + t.a + '"/></radialGradient>' +
      '<clipPath id="' + u + 'c"><path d="' + body + '"/></clipPath>' +
      '<filter id="' + u + 's" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5"/></filter>' +
      '<filter id="' + u + 'g" x="-40%" y="-150%" width="180%" height="400%"><feGaussianBlur stdDeviation="10"/></filter>' +
      '<filter id="' + u + 'p" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .07  0 0 0 0 .05  .55 0 0 0 -.2"/></filter></defs>' +
      '<g class="ground"><ellipse cx="158" cy="396" rx="122" ry="13" fill="#24150d" opacity=".42" filter="url(#' + u + 'g)"/><ellipse cx="150" cy="394" rx="100" ry="5" fill="#1a0f09" opacity=".5" filter="url(#' + u + 's)"/></g>' +
      '<g class="body">' +
      '<path d="' + body + '" fill="url(#' + u + 'a)"/>' +
      '<g clip-path="url(#' + u + 'c)">' +
        /* چین‌های کناری و نرمی کاغذ */
        '<g filter="url(#' + u + 's)">' +
        '<path d="M54 44 C74 92 72 150 60 210 C52 260 54 330 70 396 L30 400 L30 40Z" fill="' + t.e + '" opacity=".34"/>' +
        '<path d="M246 44 C226 96 229 150 240 214 C248 262 246 330 230 396 L275 400 L275 40Z" fill="' + t.e + '" opacity=".42"/>' +
        '<path d="M88 44 C98 84 92 118 80 150" stroke="#fff" stroke-width="9" fill="none" opacity=".3"/>' +
        '<path d="M120 42 C124 70 136 92 160 104" stroke="' + t.e + '" stroke-width="7" fill="none" opacity=".26"/>' +
        '<path d="M205 42 C203 78 190 100 168 112" stroke="#fff" stroke-width="8" fill="none" opacity=".2"/>' +
        '<path d="M66 338 C110 356 190 356 236 336" stroke="#fff" stroke-width="7" fill="none" opacity=".2"/>' +
        '<path d="M58 352 C110 372 190 372 244 350" stroke="' + t.e + '" stroke-width="9" fill="none" opacity=".4"/>' +
        '</g>' +
        '<path d="M56 46 C72 100 70 160 60 214 C53 262 55 322 68 372" stroke="' + t.e + '" stroke-width="1" fill="none" opacity=".4"/>' +
        '<path d="M58 46 C74 100 72 160 62 214 C55 262 57 322 70 372" stroke="#fff" stroke-width="1" fill="none" opacity=".28"/>' +
        '<path d="M244 46 C228 100 231 160 240 214 C247 262 245 322 232 372" stroke="' + t.e + '" stroke-width="1" fill="none" opacity=".45"/>' +
        '<path d="M70 372 C120 384 182 384 232 372" stroke="' + t.e + '" stroke-width="1.1" fill="none" opacity=".45"/>' +
        '<path d="M70 373.6 C120 385.600 182 385.600 232 373.600" stroke="#fff" stroke-width=".9" fill="none" opacity=".25"/>' +
        '<rect width="300" height="420" fill="url(#' + u + 'b)"/>' +
        (small ? '' : '<rect width="300" height="420" filter="url(#' + u + 'p)" opacity=".5"/>') +
      '</g>' +
      /* لبه‌ی پرس‌شده‌ی بالا */
      '<path d="M50 12 Q50 9 53 9 H247 Q250 9 250 12 L248 38 H52Z" fill="url(#' + u + 'a)"/><path d="M50 12 Q50 9 53 9 H247 Q250 9 250 12 L248 38 H52Z" fill="#fff" opacity=".1"/>' +
      '<g stroke="' + t.e + '" stroke-width=".7" opacity=".34">' + crimp + '</g>' +
      '<path d="M52 38.500H248" stroke="' + t.e + '" stroke-width="1.4" opacity=".5"/><path d="M52 40.500H248" stroke="#fff" stroke-width="1" opacity=".28"/>' +
      /* سوپاپ */
      '<circle cx="150" cy="86" r="11" fill="url(#' + u + 'v)"/><circle cx="150" cy="86" r="11" fill="none" stroke="#fff" stroke-opacity=".25"/><circle cx="146" cy="86" r="1.200" fill="' + t.e + '"/><circle cx="154" cy="86" r="1.200" fill="' + t.e + '"/>' +
      /* برچسب */
      '<path d="M80 136 H224 V318 H80Z" fill="' + t.e + '" opacity=".5" filter="url(#' + u + 's)"/>' +
      '<path d="M78 130 Q150 133 222 130 Q224 222 222 312 Q150 316 78 312 Q76 222 78 130Z" fill="url(#' + u + 'l)"/>' +
      (small ? '' :
      '<g font-family="Vazirmatn,Tahoma,sans-serif" fill="#0c1c36" text-anchor="middle">' +
        '<use href="#two-mark" x="129" y="137" width="42" height="42"/>' +
        '<text x="150" y="193" font-size="17" font-weight="800" direction="ltr">' + window.TWO.brand + '</text>' +
        '<path d="M137 201H163" stroke="#d08a52" stroke-width="1.6"/>' +
        '<text x="150" y="214" font-size="11.500" font-weight="500" direction="rtl">' + window.TWO.brandFa + '</text>' +
        '<text x="150" y="252" font-size="40" font-weight="800" direction="rtl">' + p.name + '</text>' +
        '<text x="150" y="283" font-size="12.500" direction="rtl">' + (part[0] || '').trim() + '</text>' +
        '<text x="150" y="299" font-size="12.500" opacity=".72" direction="rtl">' + (part[1] || '').trim() + '</text></g>') +
      '</g></svg>';
  };
})();
