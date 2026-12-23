import { useEffect, useState } from "react";
import { SITE } from "./config";
import { Q35Mark, LogoLockup } from "./components/Logo";
import { AppViewer } from "./components/AppViewer";

const HASH = "11bf84153d9db6356621e5c1f5c65aac91891d59090bf0850567cb8a5215647e";

function Nav() {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 32);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header className={solid ? "nav is-solid" : "nav"}>
      <div className="wrap nav-inner">
        <a className="nav-brand" href="#top" aria-label="Plasma Launcher — home">
          <LogoLockup compact />
        </a>
        <nav className="nav-links" aria-label="Sections">
          <a href="#room">The room</a>
          <a href="#stations">Stations</a>
          <a href="#app">Inside the app</a>
          <a href="#trailer">Trailer</a>
          <a href="#download">Download</a>
        </nav>
        <div className="nav-actions">
          <a className="nav-github" href={SITE.repoUrl} target="_blank" rel="noreferrer">GitHub</a>
          <a className="btn btn--primary btn--small" href="#download">Download</a>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section id="top" className="hero" aria-labelledby="hero-title">
      <div className="hero-bg" aria-hidden="true">
        <img src="./brand/hero-room.jpg" alt="" />
      </div>
      <div className="hero-shade" aria-hidden="true" />
      <div className="wrap hero-content">
        <div className="hero-copy" data-enter>
          <div className="hero-eyebrow"><Q35Mark width={96} alt="" /><span>Unofficial fan launcher · Windows 10 / 11</span></div>
          <h1 id="hero-title" className="hero-title">Plasma<br />Launcher</h1>
          <p className="hero-sub">A Steam catalog launcher set in a Fallout room.</p>
          <p className="hero-line">Walk the office. Search the store. Check how your PC would run it. Press <kbd>Tab</kbd> for the Pip-Boy.</p>
          <div className="hero-actions">
            <a className="btn btn--primary btn--big" href="#download">Download the launcher <span className="btn-arrow" aria-hidden="true">→</span></a>
            <a className="btn btn--ghost btn--big" href="#trailer">Watch the trailer</a>
          </div>
          <p className="hero-tag"><span>Free</span><span>No account</span><span>No telemetry</span><span>In-app updates</span></p>
        </div>
        <div className="hero-rail" aria-hidden="true">
          <span className="hero-rail__line" />
          <span className="hero-rail__label">v1.2.0 · 3D room · RobCo terminal · Pip-Boy 3000</span>
        </div>
      </div>
    </section>
  );
}

function Ticker() {
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker-track">
        {[0, 1].map((i) => (
          <div className="ticker-set" key={i}>
            <span>One room</span><i>◆</i><span>Seven stations</span><i>◆</i><span>Zero accounts</span><i>◆</i><span>Real recorded audio</span><i>◆</i><span>Signed in-app updates</span><i>◆</i><span>Any window shape</span><i>◆</i>
          </div>
        ))}
      </div>
    </div>
  );
}

function RoomSection() {
  return (
    <section id="room" className="section section--room" aria-labelledby="room-title">
      <div className="wrap room-grid">
        <div className="room-copy">
          <p className="kicker">The room is the launcher</p>
          <h2 id="room-title">Walk to what<br />you need.</h2>
          <p className="lede">Most launchers are lists. Plasma Launcher is a single, hand-built 3D room. The terminal is the store. The bookshelf is your library. The bench reads your PC. The tabletop radio plays New Vegas Radio.</p>
          <ul className="check-list">
            <li><b>No menu maze.</b> Walk up, look at it, press <kbd>E</kbd> or <kbd>A</kbd>.</li>
            <li><b>Real 3D, built in code.</b> A weathered RobCo office, not a flat dashboard.</li>
            <li><b>Pip-Boy anywhere.</b> <kbd>Tab</kbd> opens every station from any screen.</li>
          </ul>
          <a className="text-link" href="#stations">See every station <span aria-hidden="true">→</span></a>
        </div>
        <div className="room-visual">
          <div className="window-frame">
            <div className="window-bar"><span>ROBCO TERMLINK</span><span className="window-dots"><i /><i /><i /></span></div>
            <img src="./media/app/store.png" alt="RobCo store terminal listing Steam games with FPS estimates, review scores and prices." />
          </div>
          <div className="window-float">
            <span className="float-label">LIVE ROOM VIEW</span>
            <strong>Every station is an interface.</strong>
          </div>
        </div>
      </div>
    </section>
  );
}

const STATIONS = [
  { key: "store", title: "Store terminal", body: "Search the Steam catalog, sort deals, read reviews and see a per-game FPS forecast for this PC.", img: "./media/app/store.png", wide: true },
  { key: "pipboy", title: "Pip-Boy 3000", body: "Tab opens store, library, bench, radio, settings, uplink and help from anywhere.", img: "./media/app/pipboy.png" },
  { key: "game", title: "Game file", body: "Cover art, screenshots and trailers with sound. Trailers duck the radio without pausing it.", img: "./media/app/game.png" },
  { key: "library", title: "Bookshelf library", body: "Your installed games on wooden shelves, read from the local Steam library.", img: "./media/app/library.png" },
  { key: "radio", title: "Tabletop radio", body: "New Vegas Radio, The Ballroom, Cellar Jazz and Dust Road Radio. 46 bundled tracks, or your own folder.", img: "./media/app/radio.png" },
  { key: "bench", title: "Test bench", body: "CPU, graphics and memory in plain numbers, plus FPS bench counts on the real machine.", img: "./media/app/bench.png", wide: true },
];

function Stations() {
  return (
    <section id="stations" className="section section--stations" aria-labelledby="stations-title">
      <div className="wrap">
        <div className="section-head">
          <div>
            <p className="kicker">Every station does a job</p>
            <h2 id="stations-title">Seven stations.<br />One room.</h2>
          </div>
          <p>Keyboard, mouse, touchpad or controller. Every screen is built for the 3D room and the Pip-Boy.</p>
        </div>
        <div className="station-grid">
          {STATIONS.map((s) => (
            <article key={s.key} className={`station-card${s.wide ? " station-card--wide" : ""}`}>
              <div className="station-media"><img src={s.img} alt={`${s.title} in Plasma Launcher`} loading="lazy" /></div>
              <div className="station-text">
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function AppSection() {
  return (
    <section id="app" className="section section--app" aria-labelledby="app-title">
      <div className="wrap">
        <div className="section-head">
          <div>
            <p className="kicker">Real screens · no mockups</p>
            <h2 id="app-title">Inside the app.</h2>
          </div>
          <p>Ten real captures from the installed build. Pick a screen, or click it to open full size.</p>
        </div>
        <AppViewer />
      </div>
    </section>
  );
}

function TrailerSection() {
  return (
    <section id="trailer" className="section section--trailer" aria-labelledby="trailer-title">
      <div className="wrap trailer-grid">
        <div className="trailer-copy">
          <p className="kicker">22 seconds · real app capture</p>
          <h2 id="trailer-title">The room,<br />in motion.</h2>
          <p>Walk the office, search the store, open the Pip-Boy and tune the radio. Score and recorded sound effects included.</p>
          <a className="text-link" href="./media/trailer.mp4">Open trailer MP4 <span aria-hidden="true">→</span></a>
        </div>
        <div className="trailer-frame">
          <video controls playsInline preload="metadata" poster="./media/trailer-poster.jpg" aria-label="Plasma Launcher short trailer">
            <source src="./media/trailer.mp4" type="video/mp4" />
            <a href="./media/trailer.mp4">Download the trailer (MP4)</a>
          </video>
        </div>
      </div>
    </section>
  );
}

const STATS = [
  { value: "60", unit: "fps", label: "Walking and store scroll on the Vega 6" },
  { value: "2.1", unit: "s", label: "Room ready on a warm start" },
  { value: "592", unit: "ms", label: "Key press to store list" },
  { value: "641", unit: "MB", label: "Working set while idle in the room" },
];

function Performance() {
  return (
    <section id="performance" className="section section--performance" aria-labelledby="perf-title">
      <div className="wrap">
        <div className="section-head">
          <div>
            <p className="kicker">Built for real hardware</p>
            <h2 id="perf-title">Fast where it counts.</h2>
          </div>
          <p>Measured on the HP laptop: Ryzen 3 3300U, Radeon Vega 6, 8 GB RAM, 1366×768. High quality, natively optimized.</p>
        </div>
        <div className="stats-grid">
          {STATS.map((s) => (
            <div className="stat-card" key={s.label}>
              <p className="stat-value">{s.value}<span>{s.unit}</span></p>
              <p className="stat-label">{s.label}</p>
            </div>
          ))}
        </div>
        <ul className="pill-row">
          <li>Any window shape</li><li>Ultrawide to small windows</li><li>Keyboard + mouse + touchpad</li><li>Full controller support</li><li>Signed in-app updates</li><li>No account · no telemetry</li>
        </ul>
      </div>
    </section>
  );
}

function Download() {
  const [copied, setCopied] = useState(false);
  const copyHash = async () => {
    try {
      await navigator.clipboard.writeText(HASH);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };
  const ready = SITE.downloadUrl.length > 0;
  return (
    <section id="download" className="section section--download" aria-labelledby="download-title">
      <div className="wrap download-card">
        <div className="download-copy">
          <p className="kicker">Free download · v1.2.0</p>
          <h2 id="download-title">Install.<br />Walk in.</h2>
          <p className="download-lede">Windows 10 and 11, 64-bit. The installer can include pre-cached store data and the soundtrack — and every later update arrives inside the app.</p>
          <ul className="release-notes">
            {SITE.releaseNotes.map((note) => <li key={note}>{note}</li>)}
          </ul>
          <p className="download-upgrade">Already on v1.0.0? Install v1.2.0 once. Later updates arrive inside the app.</p>
          <div className="download-action">
            {ready ? (
              <a className="btn btn--primary btn--big" href={SITE.downloadUrl} target="_blank" rel="noreferrer">Download the launcher <span className="btn-arrow" aria-hidden="true">→</span></a>
            ) : (
              <span className="btn btn--primary btn--big is-pending" role="status" aria-disabled="true">Download the launcher <em className="btn-status">BUILD IN PROGRESS</em></span>
            )}
            <a className="btn btn--ghost btn--big" href={`${SITE.repoUrl}/releases/latest`} target="_blank" rel="noreferrer">Release notes</a>
          </div>
          <div className="hash-row">
            <span>SHA-256</span>
            <code>{HASH.slice(0, 12)}…{HASH.slice(-8)}</code>
            <button type="button" onClick={copyHash}>{copied ? "Copied" : "Copy full hash"}</button>
          </div>
        </div>
        <aside className="download-side">
          <div className="download-emblem"><Q35Mark width={260} alt="" /></div>
          <dl className="download-facts">
            <div><dt>Platform</dt><dd>Windows 10 / 11 (64-bit)</dd></div>
            <div><dt>Version</dt><dd>v1.2.0</dd></div>
            <div><dt>Installer</dt><dd>323.6 MB · NSIS</dd></div>
            <div><dt>Price</dt><dd>Free · no account</dd></div>
            <div><dt>Runtime</dt><dd>Rust + Tauri 2 · local library</dd></div>
          </dl>
        </aside>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <LogoLockup />
          <p>An unofficial, fan-made launcher. Not affiliated with or endorsed by Bethesda Softworks, ZeniMax Media, Obsidian Entertainment, or Valve Corporation / Steam. Fallout and all related names and trademarks belong to their owners.</p>
        </div>
        <nav className="footer-links" aria-label="Footer">
          <a href="#room">The room</a>
          <a href="#stations">Stations</a>
          <a href="#app">Inside the app</a>
          <a href="#download">Download</a>
          <a href={SITE.repoUrl} target="_blank" rel="noreferrer">GitHub</a>
        </nav>
      </div>
      <div className="wrap footer-bottom">
        <span>© 2026 Plasma Launcher</span>
        <span>Trailer score generated with Lyria via soundza.com · sound effects from soundza.com · full credits in CREDITS.md</span>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Nav />
      <main id="main">
        <Hero />
        <Ticker />
        <RoomSection />
        <Stations />
        <AppSection />
        <TrailerSection />
        <Performance />
        <Download />
      </main>
      <Footer />
    </>
  );
}
