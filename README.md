# FNews – Site Resource Generator

A static web app for GitHub Pages that lets you paste a list of links, generate a **Site Resource Map**, and create individual pages for each link.

Live URL: `https://mimohivi4.github.io/fnews/`

## Features

- Paste a list of links (one per line) into the **Generator** tab
- Duplicates are removed automatically
- Generate a **Site Resource Map** page (same style as your example) listing all your links
- Each link gets its own page (client-side routed, e.g. `#/page/0`)
- Download the Site Resource Map as a real `sitemap.html` file to commit to your repo
- Works entirely client-side — no backend required

## Deploy to GitHub Pages

1. Create a repository (e.g. `fnews`) under your account `mimohivi4`.
2. Upload these files to the repo:
   - `index.html`
   - `style.css`
   - `app.js`
   - `404.html`
   - `README.md`
3. Make sure the files are in a folder named `fnews` (or the repo itself is named `fnews` and you want it at the root — adjust `BASE_PATH` in `app.js` if needed).
4. In the repository, go to **Settings → Pages**.
5. Under **Build and deployment → Source**, select **Deploy from a branch**.
6. Choose branch `main` (or `master`) and folder `/ (root)`.
7. Click **Save**.
8. Your site will be live at: `https://mimohivi4.github.io/fnews/`

> If your repo is named `fnews` and GitHub Pages serves it from the root, set `BASE_PATH = '/'` in `app.js`. If it's served at `/fnews/` (e.g. a user/org page with a subfolder), keep `BASE_PATH = '/fnews/'`.

## How to use

1. Open `https://mimohivi4.github.io/fnews/`
2. Paste your links into the textarea (one per line).
3. Click **Add Links**.
4. Click **Generate Site Resource Map** to view the map.
5. Click any link in the map to open that link's individual page.
6. Click **Download Map HTML** to save `sitemap.html` and commit it to your repo if you want a real static sitemap file.

## File structure

```
fnews/
├── index.html    # App entry point (SPA shell)
├── style.css     # Styles
├── app.js        # Router, state, link parsing, rendering
├── 404.html      # GitHub Pages fallback redirect
└── README.md     # This file
```

## Notes

- Links are stored in your browser's `localStorage`, so they persist across reloads on the same device/browser.
- Because GitHub Pages is static, individual "pages" use hash-based routing (`#/page/0`, `#/page/1`, …). These are not separate files on the server — they are rendered by the app in the browser.
- If you need actual `.html` files for each link, use the **Download Map HTML** option and generate additional pages manually, or use a static-site generator/build step before deploying.
