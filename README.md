# two cafe | کافه دو

Single-page website for **two cafe (کافه دو)**, a specialty coffee shop in Shiraz.

**Live site:** [two-cafe-shiraz.netlify.app](https://two-cafe-shiraz.netlify.app)

## What is in this repo

- `index.html` — page markup and the inline `#two-mark` logo symbol
- `config.js` — all texts, prices, hours, address, Instagram handle, email and colours
- `css/style.css` — styles (palette matched to the blue logo)
- `js/`
  - `scene.js` — scroll-driven scene (361 frames, desktop and mobile sets, smooth camera, lazy frame decoding)
  - `scene-data.js` — object boxes for each frame
  - `bag.js` — product bag illustrations with the logo label
  - `cart.js` — cart, grind choice, monthly plan, order email
  - `sections.js`, `app.js` — shop cards, grinder finder, brew guide, FAQ, menu
- `frames/desktop/`, `frames/mobile/` — 361 WebP frames each (`001.webp` … `361.webp`)
- `images/` — logo and photos; `fonts/` — Vazirmatn variable font
- `netlify.toml` — publish settings and cache headers

## Edit content

Most changes only need **`config.js`** (brand, address, hours, texts, prices, email).
For the logo, edit `images/logo.svg` and the `#two-mark` symbol in `index.html`.

## Run locally

Open `index.html` directly, or serve the folder:

```bash
python3 -m http.server 3000
```

## Deploy

Netlify: build command is empty, publish directory is the repo root (see `netlify.toml`).
Any static host works too.

---

© ۱۴۰۵ two cafe | کافه دو. All rights reserved.
