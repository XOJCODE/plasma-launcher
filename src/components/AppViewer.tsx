import { useEffect, useState } from "react";

/**
 * Inside the app — real 1366×768 captures from the installed Plasma Launcher
 * (C:\AI-WORKSPACE\Projects\SteamPulse\design\after, 22 Dec 2026).
 * No reconstruction, no filters: each tab shows the app's actual screen.
 */
const SHOTS = [
  { key: "room", label: "Room", src: "./media/app/room.png", alt: "Plasma Launcher room: a Fallout-style reception office with a CRT terminal, desk radio, bookshelf, Help stand and test bench." },
  { key: "intro", label: "First launch", src: "./media/app/intro.png", alt: "Typed welcome screen explaining the stations and controls before entering the room." },
  { key: "store", label: "Store", src: "./media/app/store.png", alt: "RobCo store terminal listing Steam games with FPS estimates, review scores and prices." },
  { key: "game", label: "Game file", src: "./media/app/game.png", alt: "Half-Life 2 game file with a screenshot viewer and an FPS forecast for this PC." },
  { key: "pipboy", label: "Pip-Boy", src: "./media/app/pipboy.png", alt: "Pip-Boy 3000 overlay with Store, Library, Test Bench, Radio, Settings, Uplink and Help tabs." },
  { key: "library", label: "Library", src: "./media/app/library.png", alt: "Library screen listing installed games with cover art and play buttons." },
  { key: "bench", label: "Test bench", src: "./media/app/bench.png", alt: "Test bench showing the detected CPU, graphics, memory and FPS bench counts." },
  { key: "radio", label: "Radio", src: "./media/app/radio.png", alt: "New Vegas Radio playing with station tuner, playlist, volume and soundtrack pack status." },
  { key: "lightbox", label: "Media viewer", src: "./media/app/lightbox.png", alt: "Full-screen image viewer with previous, next, zoom and close controls." },
  { key: "audio", label: "Audio", src: "./media/app/audio.png", alt: "Audio settings with five labelled channels, test and mute buttons, and soundtrack controls." },
];

const STRIP = [
  { key: "controller", src: "./media/app/controller.png", label: "Controller prompts", alt: "Room view with controller button prompts active." },
  { key: "music", src: "./media/app/music.png", label: "Soundtrack install", alt: "Installing music through the app shows progress and a ready pack." },
  { key: "trailer", src: "./media/app/trailer.png", label: "Trailers with sound", alt: "A trailer playing inside the terminal with its sound bar and music ducking." },
  { key: "help", src: "./media/app/help.png", label: "Extended Help", alt: "Extended Help page in the Pip-Boy explaining controls and stations." },
];

export function AppViewer() {
  const [view, setView] = useState("room");
  const [zoom, setZoom] = useState<null | { src: string; alt: string; label: string }>(null);
  const active = SHOTS.find((s) => s.key === view) ?? SHOTS[0];

  useEffect(() => {
    if (!zoom) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoom(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoom]);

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
        <button
          type="button"
          className="feat-zoom"
          onClick={() => setZoom({ src: active.src, alt: active.alt, label: active.label })}
          aria-label={`Enlarge screenshot: ${active.label}`}
        >
          <img key={active.key} src={active.src} alt={active.alt} width={1366} height={768} />
          <span className="feat-zoom__hint" aria-hidden="true">Click to enlarge</span>
        </button>
      </div>
      <div className="shots-strip">
        {STRIP.map((s) => (
          <button
            key={s.key}
            type="button"
            className="shot-thumb"
            onClick={() => setZoom({ src: s.src, alt: s.alt, label: s.label })}
          >
            <img src={s.src} alt={s.alt} width={1366} height={768} loading="lazy" />
            <span>{s.label}</span>
          </button>
        ))}
      </div>
      {zoom && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={zoom.label} onClick={() => setZoom(null)}>
          <button type="button" className="lightbox__close" onClick={() => setZoom(null)} aria-label="Close enlarged image">✕ Close</button>
          <img src={zoom.src} alt={zoom.alt} onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </div>
  );
}
