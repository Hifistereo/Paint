# Little Fingers Paint

A touch-first, offline finger-painting app designed for toddlers. It opens directly to the canvas and includes six textured brushes, large colour/tool controls, erasing, undo, colouring pictures, draggable stickers, IndexedDB autosave, and parent-gated PNG export.

Local builds show `build dev` at the bottom of the app. GitHub Pages deployments use the workflow run number so every pushed build has a distinct visible identifier.

## Run locally

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:5173`.

## Verify

```bash
npm test
npm run build
```

There is no backend and no network dependency at runtime.

## Design

`public/shared/` is **a copy of the KidMindPath design system**, not this
repo's own code: the Fredoka and Nunito webfonts plus the shared colour, type,
spacing and radius tokens that make all six kidmindpath.com sites look like one
family. The source of truth is `Hifistereo/Hifistereo.github.io` under
`shared/`, whose `shared/README.md` explains how to sync a change. Edit it
there — a local edit here is silently overwritten on the next sync.

Vite copies `public/` verbatim, so `dist/shared/` appears with no config. The
build prints a warning that `./shared/…` does not exist at build time; that is
expected for `public/` assets referenced from `index.html` and they resolve at
runtime.

Only the typeface changed. It used to be `"Trebuchet MS"`, which rendered as a
different face on every operating system. **The yellow paper and the purple
controls are untouched** — this app is a sheet of paper a child draws on, and
those colours are the product.

Fredoka ships 400/500/600/700 and nothing heavier, which is why the grown-up
sheet's labels are 600 rather than the 800 they used to be.

## Getting back to the other games

The link back to kidmindpath.com lives **inside the grown-up sheet**, behind
the three-second hold on the 🔒 button. That placement is deliberate: this app
opens straight onto the canvas with no menu, so a visible "leave" control would
sit directly under the hand of a toddler in the middle of a drawing.

## Security

The page sets a `Content-Security-Policy` with `default-src 'self'`, which the
app already satisfied — it makes no third-party requests at all. `blob:` is
allowed for images because the canvas exports a PNG that way.

`frame-ancestors` is deliberately absent: browsers ignore it in a `<meta>`
policy and log an error for it, and GitHub Pages cannot set response headers.

## Publish with GitHub Pages

1. Create an empty GitHub repository and push this project to its `main` branch.
2. On GitHub, open **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Open the repository's **Actions** tab and wait for **Deploy to GitHub Pages** to finish.
5. The app URL appears in the completed deployment and in **Settings → Pages**.

The production build uses relative asset URLs, so it works from both a root Pages site and a repository subpath. Every push to `main` runs the tests and publishes a fresh build automatically.
