<div align="center">
  <a href="https://xojcode.github.io/plasma-launcher/">
    <img src="docs/media/banner.png" alt="Plasma Launcher — a Steam catalog launcher set in a Fallout room" width="100%">
  </a>
</div>

<h1 align="center">Plasma Launcher: a Steam catalog launcher in a Fallout room</h1>

<p align="center">
  <strong>Plasma Launcher is a free Steam catalog launcher for Windows 10 and 11, set inside a Fallout room.</strong><br>
  Walk the office. Search the store. Check how your PC would run a game. Press <kbd>Tab</kbd> for the Pip-Boy.<br>
  <a href="https://xojcode.github.io/plasma-launcher/">Visit the Plasma Launcher website</a> · <a href="https://github.com/XOJCODE/plasma-launcher/releases/latest">Download it from GitHub releases</a>
</p>

<p align="center">
  <a href="https://xojcode.github.io/plasma-launcher/"><img alt="Website" src="https://img.shields.io/badge/website-live-F0B64C?style=flat-square&labelColor=0B0907"></a>
  <a href="https://github.com/XOJCODE/plasma-launcher/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/XOJCODE/plasma-launcher?style=flat-square&label=download&color=F0B64C&labelColor=0B0907"></a>
  <img alt="Windows 10 / 11" src="https://img.shields.io/badge/Windows-10%20%7C%2011-0B0907?style=flat-square&logo=windows&logoColor=F0B64C">
  <img alt="Tauri 2" src="https://img.shields.io/badge/Tauri-2-0B0907?style=flat-square&logo=tauri&logoColor=F0B64C">
  <img alt="Unofficial fan project" src="https://img.shields.io/badge/fan%20project-unofficial-0B0907?style=flat-square">
</p>

<div align="center">
  <a href="docs/media/trailer.mp4">
    <img src="docs/media/trailer.gif" alt="22-second Plasma Launcher trailer: the room, the store terminal, the game file and the Pip-Boy" width="820">
  </a>
  <br>
  <sub><a href="docs/media/trailer.mp4"><b>▶ Watch the 22-second trailer with sound (MP4)</b></a> · the GIF above is a silent preview</sub>
</div>

---

## One room instead of a menu bar

Most launchers are lists. Plasma Launcher puts the store, your library, your PC's FPS forecast, the radio and the Pip-Boy inside one hand-built 3D room. Every station is an interface; the Pip-Boy opens the same things from anywhere.

| | |
|---|---|
| **Store terminal** | Search the Steam catalog, sort deals, read reviews and see a per-game FPS forecast for this PC. |
| **Game file** | Real cover art, screenshots and trailers with sound. Trailers fade the radio out without pausing it. |
| **Bookshelf library** | Your installed games on wooden shelves, read from the local Steam library. |
| **Test bench** | CPU, graphics and memory in plain numbers, plus FPS bench counts on real hardware. |
| **Tabletop radio** | New Vegas Radio, The Ballroom, Cellar Jazz and Dust Road Radio. 46 bundled tracks, or bring your own folder. |
| **Pip-Boy 3000** | <kbd>Tab</kbd> opens store, library, bench, radio, settings, uplink and help with keyboard, mouse or controller. |
| **Audio** | Five labelled channels, per-channel tests, and a sound pack built from real recorded CC0/public-domain effects. |
| **Signed updates** | Check, download, install and restart from inside the app through the Fuse Box or Settings. |
| **Any window shape** | Fits small windows, 16:9, ultrawide and narrow layouts without clipping. |

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/media/shot-room.png" alt="The 3D room with the store terminal, radio, bookshelf, Help stand and test bench"></td>
    <td width="50%"><img src="docs/media/shot-store.png" alt="RobCo store terminal listing Steam games with FPS estimates"></td>
  </tr>
  <tr>
    <td><img src="docs/media/shot-pipboy.png" alt="Pip-Boy 3000 overlay with Store, Library, Test Bench, Radio, Settings, Help and Uplink"></td>
    <td><img src="docs/media/shot-game.png" alt="Game file with cover art, screenshots and an FPS forecast"></td>
  </tr>
  <tr>
    <td><img src="docs/media/shot-radio.png" alt="New Vegas Radio playing with station tuner and playlist"></td>
    <td><img src="docs/media/shot-bench.png" alt="Test bench showing the detected CPU, graphics, memory and FPS bench counts"></td>
  </tr>
</table>

More screens — first-launch intro, media viewer, audio mixer, controller prompts and the Help stand — are on the [website](https://xojcode.github.io/plasma-launcher/#pipboy).

## Performance

Measured on the HP laptop: AMD Ryzen 3 3300U, Radeon Vega 6, 8 GB RAM, 1366×768. High quality, natively optimized — not a low-quality preset.

| Metric | Result |
|---|---|
| Walking and store scroll | **60 fps** |
| Room ready, warm start | **2.1 s** |
| Key press to store list | **592 ms** |
| Working set while idle in the room | **~641 MB** |

## Download

**Windows 10 / 11 (64-bit)** · free · no account · no telemetry · **v1.2.1**

- **[Download the latest release](https://github.com/XOJCODE/plasma-launcher/releases/latest)**
- `PlasmaLauncher-Setup.exe` (324 MB) is the full installer. `PlasmaLauncher-Update.exe` (18 MB) is the update the app fetches for itself.
- Optional installer components: pre-cached store data and the soundtrack pack.
- Music can also be installed later from **Settings → Soundtrack pack**.
- Later updates install from inside the app: **Settings → Updates** or the Fuse Box badge.
- Already on v1.0.0? Install v1.2.1 once; every later update arrives inside the app.

> The installer is not code-signed yet, so Windows SmartScreen may ask you to confirm. The app verifies every update against its own signature before installing.

## Under the hood

- **Rust + Tauri 2** desktop shell, SQLite local library, signed updater plugin.
- **React 19 + TypeScript + Vite** frontend.
- **three.js** room, props, lighting and post-processing — modeled and textured procedurally in code, no Blender files.
- **GitHub Pages** website in this same repository (`src/` → `dist/` → `gh-pages`).
- Fits any window shape from small windows to ultrawide; optimized for low-end integrated graphics.

<details>
<summary><b>Run the website locally</b></summary>

```sh
npm install
npm run dev        # local dev server
npm run build      # tsc + vite build -> dist/
python scripts/make_trailer.py     # rebuild trailer MP4/GIF/poster from app screenshots
node scripts/make_banner.mjs       # rebuild README banner + share card
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\deploy-gh-pages.ps1
```

</details>

## Credits & disclaimer

Plasma Launcher is an unofficial, fan-made project. Not affiliated with, endorsed by, or sponsored by Bethesda Softworks, ZeniMax Media, Obsidian Entertainment, or Valve Corporation / Steam. Fallout and all related names and trademarks belong to their owners.

The complete release bundles the owner-supplied soundtrack, public-domain radio recordings and recorded CC0/public-domain sound effects. See `CREDITS.md` / `SOUND-CREDITS` inside the release for sources and licences. Any third-party audio supplied by a user remains the user's responsibility. Trailer audio: score generated with Lyria via soundza.com; sound effects from soundza.com.
