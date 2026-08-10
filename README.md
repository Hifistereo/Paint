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
repo's own code: the Quicksand and Nunito webfonts plus the shared colour, type,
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

The display font is now Quicksand rather than Fredoka: Fredoka's `latin-ext`
subset is missing most Latvian diacritics, and Baloo 2 — tried as a fix
elsewhere in the family — positions combining macrons (ā/ē/ī/ū) off the base
letter. Quicksand has full, correctly-positioned Latvian coverage. It ships
400/500/600/700 and nothing heavier, which is why the grown-up sheet's labels
are 600 rather than the 800 they used to be.

## Offline / PWA

The app installs and works fully offline. `scripts/generate-sw.mjs` runs as a
Vite plugin on every `npm run build`, after Vite (and its `public/` copy
step) has finished writing `dist/`: it scans the real output directory,
hashes every file's path and contents, and writes `dist/sw.js` with that hash
baked in as the cache name and the full file list baked in as the precache
list. Nothing here is hand-maintained — unlike KidlaTest/ENG-learning in this
org, whose precache lists are hand-edited because their build output has
stable filenames, this app's Vite output is content-hashed per build, so the
build itself is the only thing that reliably knows the current file list.

Because the cache name and precache list live inside `sw.js`'s own bytes,
every build that changes any output file also changes `sw.js` itself — which
is what makes the browser notice a new service worker is available. A
service worker with a separately-fetched manifest but static `sw.js` bytes
risks the browser never registering a new version at all.

Install (`caches.addAll`) is atomic: if any listed file 404s, the whole
install fails and the previous, fully-cached service worker keeps serving
until the next successful build. `activate` deletes every cache that isn't
the current version. Fetch handling is network-first for navigations
(cached `index.html` is only the offline fallback) and cache-first for
everything else, since hashed asset URLs never change content.

To change the caching *logic* (not the file list), edit
`scripts/generate-sw.mjs`'s template — `sw.js` itself is generated output,
never edited by hand.

## Getting back to the other games

The `.kmp-bar` sits at the top of the screen on every view, so swapping games is
one tap. The canvas and the floating toolbar both offset by `--kmp-bar-h`.

It leaves on a plain tap, which does mean a child can end up on the hub
mid-drawing. Nothing is lost when they do: the scene is written to IndexedDB on
a 300 ms debounce after every change, so coming back reopens the same picture.

## One painting per child

This app has no profiles of its own, so before the hub existed every child on a
tablet painted over the last one's picture. The IndexedDB record is now keyed
`current:<childId>` from the child chosen on kidmindpath.com
(`src/persistence.ts`). Without a hub it stays at the original `current` and
nothing changes.

On the first load after a device gains a hub child, an existing painting at the
old key is **copied** onto that child rather than moved — so a half-finished
drawing is not lost, and no drawing is ever destroyed if a second child is set
up later.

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
