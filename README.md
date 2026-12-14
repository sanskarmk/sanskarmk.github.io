# Sanskar Khandelwal — portfolio

Static site: HTML + CSS + vanilla JS, no build step. Smooth scroll uses Lenis from a CDN (site still works without it).

Run locally: `python3 -m http.server 8000` then open http://localhost:8000

Deploy: push these files to the root of the `sanskarmk/sanskarmk.github.io` repo (branch `main`). Pages serves it at https://sanskarmk.github.io.

Edit copy in `index.html`, colours in the `:root` / `[data-theme="dark"]` blocks of `assets/style.css`.
Effects are off under `prefers-reduced-motion`.
