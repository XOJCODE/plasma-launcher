# Plasma Launcher — downloader site

The public download home for **Plasma Launcher**, the Steam catalog launcher set in a Fallout environment.

- Stack: **React 19 + TypeScript + Vite 6** (static build), plain CSS, no runtime 3D libraries.
- Pages: one lean route — reactive Fallout key-art hero, **Inside the app** interactive viewer, Download.
- Hosting: GitHub Pages (free, public) → https://xojcode.github.io/plasma-launcher/

## Structure

- `src/App.tsx` — Hero (reactive image), Inside the app section (`AppViewer`), Download, footer.
- `src/components/AppViewer.tsx` — **clean interactive view of the app's screens** (current app
  source: `C:\AI-WORKSPACE\Projects\SteamPulse\src`), five tabs above the frame: Room, Store terminal,
  Game file, Library, Test bench.
  - Room: the app's own room stage rendered at 1920×1080 (`public/brand/app-room.jpg`) — no overlays.
  - Store terminal: RobCo header, live search, five lists (Best match, Highest FPS, On sale, Free,
    Saved), rows with real Steam cover thumbnails (unfiltered) and click-through to a game file.
  - Game file: dossier with clean real Steam screenshots and thumbnail switch, tags, FPS forecast.
  - Library: owned games as real Steam library covers on wooden planks; clicking a book opens its file.
  - Test bench: hardware profile + sample forecast. No busy extra chrome, no tube/vignette/scanline
    filters over covers, screenshots or listings.
  - Catalog rows are sample data for the preview; cover art and screenshots are real Steam media
    (`public/media/covers/`, `public/media/cs2-*.jpg`).
- `src/config.ts` — **single place to set the installer link** (`SITE.downloadUrl`). Empty = button
  shows "BUILD IN PROGRESS". When the verified installer exists, set the URL, rebuild, redeploy.
- `src/styles.css` — layout, tokens, responsive rules, reduced-motion handling.
- `public/brand/` — `hero-fallout.jpg` (reactive hero key art), `app-room.jpg` (actual app room
  render), Q-35 weapon cut-out logo (`q35-weapon.png`), transparent icons 16–512 and
  `PlasmaLauncher.ico` (16/24/32/48/64/128/256). No boxes or plates.
- `public/media/` — real Counter-Strike 2 store screenshots shown inside the terminal preview.
- `design/references/` — reference material (Q-35 weapon, Josh's Fallout terminal/room images,
  Fallout key art candidates). Not part of the published build.
- `scripts/shot.mjs`, `scripts/check-viewer.mjs` — Playwright (Edge) screenshot and viewer
  interaction checks.
- `scripts/deploy-gh-pages.ps1` — builds and pushes `dist/` to the `gh-pages` branch.
- `scripts/shot-app-room.mjs` — captured the app's room render from the app's own `preview.html`
  dev server at 1366×768 into `public/brand/app-room.jpg`.

## Commands

```sh
npm install
npm run dev        # local dev server
npm run build      # tsc --noEmit + vite build -> dist/
node scripts/shot.mjs        # needs dist served at http://127.0.0.1:8765/
node scripts/check-viewer.mjs
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\deploy-gh-pages.ps1
```

## Download link

Edit `src/config.ts`:

```ts
downloadUrl: "https://github.com/XOJCODE/plasma-launcher/releases/latest/download/PlasmaLauncher-Setup.exe"
```

Then `npm run build` and run the deploy script.

## Notes

- Fallout: New Vegas and the Fallout show are visual inspiration only. Not affiliated with Valve,
  Bethesda Game Studios, Obsidian Entertainment or Microsoft. Steam is a trademark of Valve.
- Reference art in `design/references/` and the hero/room images are used as visual direction /
  app preview; the public build is a static site with no analytics, cookies or tracking scripts.
- Fonts: Big Shoulders Display + IBM Plex Mono (SIL OFL, served from Google Fonts).
