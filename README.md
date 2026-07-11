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

## Publish with GitHub Pages

1. Create an empty GitHub repository and push this project to its `main` branch.
2. On GitHub, open **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Open the repository's **Actions** tab and wait for **Deploy to GitHub Pages** to finish.
5. The app URL appears in the completed deployment and in **Settings → Pages**.

The production build uses relative asset URLs, so it works from both a root Pages site and a repository subpath. Every push to `main` runs the tests and publishes a fresh build automatically.
