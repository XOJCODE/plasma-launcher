import { useRef } from "react";
import { SITE } from "./config";
import { Q35Mark, LogoLockup } from "./components/Logo";
import { AppViewer } from "./components/AppViewer";

function Hero() {
  const ref = useRef<HTMLElement>(null);
  const move = (e: React.PointerEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
    el.style.setProperty("--px", Math.max(-1, Math.min(1, nx)).toFixed(2));
    el.style.setProperty("--py", Math.max(-1, Math.min(1, ny)).toFixed(2));
  };
  const leave = () => {
    ref.current?.style.setProperty("--px", "0");
    ref.current?.style.setProperty("--py", "0");
  };
  return (
    <section ref={ref} className="hero" onPointerMove={move} onPointerLeave={leave} aria-labelledby="hero-title">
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
          <a className="btn btn--ghost" href="#app">Open the app preview</a>
        </div>
        <p className="hero-tag">Free · Windows 10 / 11</p>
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
          <a href="#app">Inside the app</a>
          <a href="#download">Download</a>
        </nav>
        <a className="btn btn--primary btn--small" href="#download">Download the launcher</a>
      </div>
    </header>
  );
}

function Download() {
  const ready = SITE.downloadUrl.length > 0;
  return (
    <section id="download" className="section section--download" aria-labelledby="download-title">
      <div className="wrap download-grid">
        <div className="download-copy">
          <h2 id="download-title">Download Plasma Launcher</h2>
          <p className="download-lede">Free for Windows 10 and 11.</p>
          <div className="download-action">
            {ready ? (
              <a className="btn btn--primary btn--big" href={SITE.downloadUrl} download>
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
        <p>Not affiliated with Valve, Bethesda Game Studios, Obsidian Entertainment or Microsoft.</p>
        <span>© 2026 Plasma Launcher</span>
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

        <section id="app" className="section section--app" aria-labelledby="app-title">
          <div className="wrap">
            <div className="app-head">
              <h2 id="app-title">Inside the app</h2>
              <p>Walk the room. Use the terminal, the bookshelf, the test bench, the radio and the fuse box.</p>
            </div>
            <AppViewer />
          </div>
        </section>

        <Download />
      </main>
      <Footer />
    </>
  );
}
