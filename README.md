# Plasma Launcher — downloader site

The public download home for **Plasma Launcher**, the Steam catalog launcher set in a Fallout environment.

- Stack: **React 19 + TypeScript + Vite 6** (static build), plain CSS, no runtime 3D libraries.
- Pages: one lean route — reactive Fallout key-art hero, **Inside the app** interactive viewer, Download.
- Hosting: GitHub Pages (free, public) → https://xojcode.github.io/plasma-launcher/

## Structure

- `src/App.tsx` — Hero (reactive image), Inside the app section (`AppViewer`), Download, footer.
- `src/components/AppViewer.tsx` — **real screenshots of the installed Plasma Launcher** (from
  `C:\AI-WORKSPACE\Projects\SteamPulse\design\after`, captured 22 Dec 2026 at 1366×767), shown via
  seven tabs: Room, Store terminal, Game page, Library, Test bench, Radio, Fuse box. Images are stored
  in `public/media/app/` and displayed unfiltered. No reconstruction; every button is a tab that works.
- `src/config.ts` — installer link (`SITE.downloadUrl`), live now: GitHub Release v1.0.0 asset
  `PlasmaLauncher-Setup.exe` (12,381,868 bytes, SHA-256 c22fc5f5dbf1020477f745444d349141ec18770566c6638454c36fc24309cd7d).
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
