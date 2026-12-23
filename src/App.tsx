import { SITE } from "./config";
import { Q35Mark, LogoLockup } from "./components/Logo";
import { AppViewer } from "./components/AppViewer";

function Hero() {
  const move = (e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
    el.style.setProperty("--px", Math.max(-1, Math.min(1, nx)).toFixed(2));
    el.style.setProperty("--py", Math.max(-1, Math.min(1, ny)).toFixed(2));
  };
  const leave = (e: React.PointerEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty("--px", "0");
    e.currentTarget.style.setProperty("--py", "0");
  };
  return (
    <section className="hero" onPointerMove={move} onPointerLeave={leave} aria-labelledby="hero-title">
      <div className="hero-bg" aria-hidden="true">
        <img src="./brand/hero-fallout.jpg" alt="" />
        <span className="hero-crt" />
      </div>
      <div className="wrap hero-content">
        <Q35Mark width={168} className="hero-mark" alt="" />
        <h1 id="hero-title" className="hero-title">Plasma Launcher</h1>
        <p className="hero-sub">A Steam catalog launcher set in a Fallout environment.</p>
        <p className="hero-line">Search Steam, browse your own games, and see how your PC would run them.</p>
        <div className="hero-actions">
          <a className="btn btn--primary" href="#download">
            Download the launcher <span className="btn-arrow" aria-hidden="true">▸</span>
          </a>
          <a className="btn btn--ghost" href="#trailer">Watch the trailer</a>
        </div>
        <p className="hero-tag">Free · Windows 10 / 11 · updates from inside the app</p>
      </div>
    </section>
  );
}

function Nav() {
  return (
    <header className="nav">
      <div className="wrap nav-inner">
        <a className="nav-brand" href="#top" aria-label="Plasma Launcher — home">
          <LogoLockup compact />
        </a>
        <nav className="nav-links" aria-label="Sections">
          <a href="#trailer">Trailer</a>
          <a href="#app">Inside the app</a>
          <a href="#features">Features</a>
          <a href="#download">Download</a>
        </nav>
        <a className="btn btn--primary btn--small" href="#download">Download</a>
      </div>
    </header>
  );
}

function Trailer() {
  return (
    <section id="trailer" className="section section--trailer" aria-labelledby="trailer-title">
      <div className="wrap">
        <div className="app-head trailer-head">
          <div>
            <p className="kicker">22 seconds · real app capture</p>
            <h2 id="trailer-title">The room, in motion.</h2>
          </div>
          <p>Walk the office, search the store, open the Pip-Boy and tune the radio.</p>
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

const FEATURES = [
  { n: "01", title: "Walk the room", body: "A 3D Fallout-style office built in code. Every station is the interface." },
  { n: "02", title: "Store terminal", body: "Search the Steam catalog, sort deals and open a game file with real art." },
  { n: "03", title: "FPS forecast", body: "See how your PC would run a game before you buy it, tuned to your hardware." },
  { n: "04", title: "Pip-Boy 3000", body: "Tab opens store, library, bench, radio, settings and help from anywhere." },
  { n: "05", title: "Radio", body: "New Vegas Radio, The Ballroom, Cellar Jazz and more. 46 bundled tracks — or bring your own folder." },
  { n: "06", title: "Test bench", body: "Your parts in plain numbers, an owned-games bookshelf, controller support and in-app updates." },
];

function Features() {
  return (
    <section id="features" className="section section--features" aria-labelledby="features-title">
      <div className="wrap">
        <div className="app-head">
          <div>
            <p className="kicker">What is inside</p>
            <h2 id="features-title">Built for one PC. Yours.</h2>
          </div>
          <p>No account. No clutter. One room that does the job of a launcher.</p>
        </div>
        <div className="feature-grid">
          {FEATURES.map((f) => (
            <article className="feature-card" key={f.n}>
              <span className="feature-num">{f.n}</span>
              <h3>{f.title}</h3>
              <p>{f.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Download() {
  const ready = SITE.downloadUrl.length > 0;
  return (
    <section id="download" className="section section--download" aria-labelledby="download-title">
      <div className="wrap download-grid">
        <div className="download-copy">
          <p className="kicker">Free download</p>
          <h2 id="download-title">Install. Walk in.</h2>
          <p className="download-lede">Free for Windows 10 and 11. Optional pre-cached store data and soundtrack in the installer — and updates install from inside the app.</p>
          <ul className="release-notes">
            {SITE.releaseNotes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
          <p className="download-upgrade">Already on v1.0.0? Install this release once. Every later update arrives inside the app.</p>
          <div className="download-action">
            {ready ? (
              <a className="btn btn--primary btn--big" href={SITE.downloadUrl} target="_blank" rel="noreferrer">
                Download the launcher <span className="btn-arrow" aria-hidden="true">▸</span>
              </a>
            ) : (
              <span className="btn btn--primary btn--big is-pending" role="status" aria-disabled="true">
                Download the launcher <em className="btn-status">BUILD IN PROGRESS</em>
              </span>
            )}
            <span className="download-note">{ready ? SITE.buildStatus : "Installer in final build — the download opens here when ready."}</span>
          </div>
          <ul className="download-facts">
            <li>Windows 10 or 11 (64-bit)</li>
            <li>Free · no account · no telemetry</li>
            <li>Rust + Tauri desktop app · local library</li>
            <li>Controller, touchpad and keyboard</li>
          </ul>
        </div>
        <div className="download-emblem" aria-hidden="true">
          <Q35Mark width={310} alt="" />
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <LogoLockup compact />
        <p className="legal">Plasma Launcher is an unofficial, fan-made launcher. Not affiliated with, endorsed by, or sponsored by Bethesda Softworks, ZeniMax Media, Obsidian Entertainment, or Valve Corporation / Steam. Fallout and all related names and trademarks belong to their owners. This complete release bundles the owner-supplied soundtrack, public-domain radio recordings, and recorded CC0/public-domain sound effects credited in CREDITS.md. Trailer score generated with Lyria via soundza.com; trailer sound effects from soundza.com. Any third-party audio supplied by a user remains the user's responsibility.</p>
        <span>© 2026 Plasma Launcher · <a href={SITE.repoUrl}>GitHub</a></span>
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
        <Trailer />
        <section id="app" className="section section--app" aria-labelledby="app-title">
          <div className="wrap">
            <div className="app-head">
              <div>
                <p className="kicker">Real screens, no mockups</p>
                <h2 id="app-title">Inside the app</h2>
              </div>
              <p>Walk the room or press Tab for the Pip-Boy. Click any shot to open it full size.</p>
            </div>
            <AppViewer />
          </div>
        </section>
        <Features />
        <Download />
      </main>
      <Footer />
    </>
  );
}
