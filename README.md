# Plasma Launcher — downloader site

The public download home for **Plasma Launcher**, the Steam catalog launcher set in a Fallout environment.

- Stack: **React 19 + TypeScript + Vite 6** (static build), plain CSS, no runtime 3D libraries.
- Pages: one lean route — reactive Fallout key-art hero, **Inside the app** interactive viewer, Download.
- Hosting: GitHub Pages (free, public) → https://xojcode.github.io/plasma-launcher/

## Structure

- `src/App.tsx` — Hero (reactive image), Inside the app section (`AppViewer`), Download, footer.
- `src/components/AppViewer.tsx` — **interactive reconstruction of the current app** (source of truth:
  `C:\AI-WORKSPACE\Projects\SteamPulse\src`). Mirrors the app's actual stations and views:
  - Room: the app's rendered room (`public/brand/app-room.jpg`, captured from the app's own WebGL
    stage) with the `[E] Use store terminal` prompt, station keys 1–5, and `Way out`.
  - RobCo Terminal → `Server 1: Store catalog`: RobCo header, store lists (Best match, Popular,
    Highest FPS, Smooth deals, On sale, Free, New, Most played, Upcoming, Saved), live search,
    table columns Title / FPS here / Reviews / Released / Price, click a row to open its file.
  - Game file: `File <appid>: <title>` dossier with the visual record (real Steam screenshots)
    displayed **inside the terminal**, thumbnail strip, tags and the FPS forecast panel.
  - Bookshelf → `Server 2: Your games`: owned games as covers on wooden planks, or list mode,
    with find / All / Installed / Favourites / covers / list controls.
  - Test Bench → `This PC` profile + sample forecast with preset buttons.
  - Radio → store signal / local SQLite index / resumable sync.
  - Fuse Box → settings with a working Tube curvature toggle.
  - The CRT shell mirrors `SteamPulse/src/parts/Crt.tsx` (glass header, tube mask, plinth with
    RobCo Termlink vents + Power button, footer with `[Esc] Step back` + station nav).
  - Catalog rows are labelled sample data in the viewer chrome; media shown is real Steam store
    media for Counter-Strike 2 (`public/media/cs2-3.jpg`, `cs2-4.jpg`).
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
