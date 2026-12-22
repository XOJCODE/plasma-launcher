import { useState } from "react";

/**
 * Inside the app — real 1366×768 screenshots taken from the installed Plasma Launcher
 * (src\design\after in C:\AI-WORKSPACE\Projects\SteamPulse, captured 22 Dec 2026).
 * No reconstruction, no filters: each tab shows the app's actual screen.
 */
const SHOTS = [
  { key: "room", label: "Room", src: "./media/app/room.jpg", alt: "Plasma Launcher room: a Fallout-style reception desk with a CRT terminal, bookshelf, vending machines, test bench and orange chairs." },
  { key: "store", label: "Store terminal", src: "./media/app/store.jpg", alt: "RobCo store terminal showing the Steam catalog list with FPS estimates, prices and a selected game panel." },
  { key: "game", label: "Game page", src: "./media/app/game.jpg", alt: "Game file page for Half-Life 2 with screenshots, trailer selector and the FPS forecast for this PC." },
  { key: "library", label: "Library", src: "./media/app/library.jpg", alt: "Bookshelf library screen with owned game covers on wooden shelves and the library index panel." },
  { key: "bench", label: "Test bench", src: "./media/app/bench.jpg", alt: "Test bench screen with this PC's hardware profile and FPS forecast." },
  { key: "radio", label: "Radio", src: "./media/app/radio.jpg", alt: "Radio screen showing the Steam store signal and catalog sync status." },
  { key: "settings", label: "Fuse box", src: "./media/app/settings.jpg", alt: "Fuse box settings screen." },
];

export function AppViewer() {
  const [view, setView] = useState("room");
  const active = SHOTS.find((s) => s.key === view) ?? SHOTS[0];

  return (
    <div className="feat">
      <div className="feat-tabs" role="tablist" aria-label="App screens">
        {SHOTS.map((s) => (
          <button
            key={s.key}
            role="tab"
            aria-selected={view === s.key}
            className={view === s.key ? "is-on" : ""}
            onClick={() => setView(s.key)}
          >
            {s.label}
          </button>
        ))}
      </div>
      <div className="feat-frame" role="tabpanel" aria-label={active.label}>
        <img key={active.key} src={active.src} alt={active.alt} width={1366} height={767} />
      </div>
    </div>
  );
}
