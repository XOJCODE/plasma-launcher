import { useRef, useState } from "react";
import { SITE } from "./config";
import { Q35Mark, LogoLockup } from "./components/Logo";
import { HeroShader } from "./components/HeroShader";
import { AppFrame } from "./components/AppFrame";
import { LookAroundDemo } from "./components/LookAroundDemo";
import { FpsPanel } from "./components/FpsPanel";

const NAV_LINKS = [
  { href: "#interface", label: "Interface" },
  { href: "#room", label: "Look around" },
  { href: "#capabilities", label: "What it does" },
  { href: "#forecast", label: "FPS forecast" },
];

function Skyline() {
  return (
    <svg className="hero-skyline" viewBox="0 0 1000 340" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
      {/* far ridge */}
      <path d="M0 300 Q140 270 260 292 Q380 262 520 296 Q640 274 760 298 Q880 284 1000 292 L1000 340 L0 340 Z" fill="#0a0705" />
      {/* Lucky 38–inspired tower */}
      <g>
        <path d="M736 300 L743 182 L777 182 L784 300 Z" fill="#0b0805" />
        <rect x="744" y="96" width="32" height="88" fill="#0b0805" />
        <rect x="736" y="80" width="48" height="18" rx="3" fill="#0b0805" />
        <ellipse cx="760" cy="68" rx="38" ry="9" fill="#0b0805" />
        <rect x="748" y="40" width="24" height="22" fill="#0b0805" />
        <path d="M760 40 L760 20" stroke="#e3a94a" strokeOpacity=".55" strokeWidth="1.6" />
        <path d="M700 300 L702 236 L736 236 L742 300 Z" fill="#0b0805" />
        <path d="M784 300 L788 226 L826 226 L830 300 Z" fill="#0b0805" />
        {/* rim light */}
        <path d="M736 262 L742 182" stroke="#f0b64c" strokeOpacity=".25" strokeWidth="1.2" />
        <ellipse cx="760" cy="68" rx="38" ry="9" fill="none" stroke="#f0b64c" strokeOpacity=".28" strokeWidth="1" />
        {/* sign strip */}
        <rect x="724" y="120" width="5" height="118" fill="#d8562f" opacity=".55" />
        <rect x="723" y="124" width="7" height="10" fill="#ffb347" opacity=".7" />
        <rect x="723" y="146" width="7" height="10" fill="#ffb347" opacity=".7" />
        <rect x="723" y="168" width="7" height="10" fill="#ffb347" opacity=".7" />
        {/* windows */}
        {Array.from({ length: 8 }).map((_, i) => (
          <rect key={i} x="754" y={108 + i * 9} width="3" height="4" fill={i % 3 === 0 ? "#b8ff6e" : "#f0b64c"} opacity=".55" />
        ))}
        {Array.from({ length: 4 }).map((_, i) => (
          <rect key={`s${i}`} x="716" y={212 + i * 14} width="4" height="5" fill="#f0b64c" opacity=".4" />
        ))}
        {Array.from({ length: 4 }).map((_, i) => (
          <rect key={`r${i}`} x="802" y={206 + i * 15} width="4" height="5" fill="#f0b64c" opacity=".35" />
        ))}
      </g>
      {/* low buildings and industrial skyline to the left */}
      <path d="M40 300 L40 272 L74 272 L74 258 L118 258 L118 300 Z" fill="#0b0805" />
      <path d="M150 300 L150 246 L186 246 L186 232 L222 232 L222 300 Z" fill="#0b0805" />
      <path d="M250 300 L250 268 L300 268 L300 284 L330 284 L330 300 Z" fill="#0b0805" />
      <rect x="270" y="208" width="4" height="40" fill="#0b0805" />
      <path d="M380 300 L380 252 L420 240 L460 252 L460 300 Z" fill="#0b0805" />
      <rect x="430" y="150" width="3" height="92" fill="#0b0805" />
      <path d="M520 300 L520 266 L588 266 L588 300 Z" fill="#0b0805" />
      {/* water tower */}
      <g stroke="#0b0805" strokeWidth="5" fill="none">
        <path d="M626 300 L636 236 M674 300 L666 236 M636 236 L666 236" />
      </g>
      <rect x="624" y="206" width="52" height="30" rx="8" fill="#0b0805" />
      {[150, 380, 520, 588].map((x, i) => (
        <rect key={`w${i}`} x={x + 12} y={i === 3 ? 274 : 280} width="4" height="5" fill="#f0b64c" opacity=".33" />
      ))}
      {/* foreground dune */}
      <path d="M0 322 Q200 306 420 318 Q640 326 820 312 Q920 306 1000 318 L1000 340 L0 340 Z" fill="#070504" />
    </svg>
  );
}

function Hero() {
  const ref = useRef<HTMLElement>(null);
  const [lookingUp, setLookingUp] = useState(false);

  const handleMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const nearTop = e.clientY - r.top < r.height * 0.24;
    setLookingUp((prev) => (prev === nearTop ? prev : nearTop));
  };

  return (
    <section
      ref={ref}
      className={`hero${lookingUp ? " is-looking-up" : ""}`}
      onPointerMove={handleMove}
      onPointerLeave={() => setLookingUp(false)}
      aria-labelledby="hero-title"
    >
      <HeroShader />
      <Skyline />
      <div className="hero-vignette" aria-hidden="true" />

      <div className="hero-lookup" aria-hidden="true">
        <span className="hero-lookup__label">↑ LOOK UP · SEARCH TERMINAL</span>
        <div className="hero-lookup__bar">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="M15.5 15.5 L21 21" strokeLinecap="round" />
          </svg>
          <span>search the Steam catalog…</span>
          <i />
        </div>
      </div>

      <div className="wrap hero-content">
        <div className="hero-topline">
          <Q35Mark width={168} className="hero-emblem" />
          <span className="tagline">ROBCO-STYLE TERMINAL · WINDOWS 10 / 11</span>
        </div>
        <h1 id="hero-title" className="hero-title">
          <span className="hero-title__brand">Plasma Launcher</span>
          <span className="hero-title__sub">A 3D Steam catalog launcher for Windows</span>
        </h1>
        <p className="hero-lede">
          Search Steam’s public catalog, open screenshots and trailers, and forecast FPS for your own laptop —
          inside a Fallout: New Vegas–inspired room you look around in.
        </p>
        <div className="hero-actions">
          <a className="btn btn--primary" href="#download">
            Download the launcher
            <span className="btn-arrow" aria-hidden="true">▸</span>
          </a>
          <a className="btn btn--ghost" href="#interface">See the interface</a>
        </div>
        <dl className="hero-facts">
          <div><dt>Price</dt><dd>Free</dd></div>
          <div><dt>Platform</dt><dd>Windows 10 / 11</dd></div>
          <div><dt>Library</dt><dd>Local SQLite</dd></div>
          <div><dt>Forecast</dt><dd>Your exact specs</dd></div>
        </dl>
      </div>
      <div className="hero-scrollcue" aria-hidden="true">
        <span />
        SCROLL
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
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href}>{l.label}</a>
          ))}
        </nav>
        <a className="btn btn--primary btn--small" href="#download">Download the launcher</a>
      </div>
    </header>
  );
}

function Capabilities() {
  return (
    <section id="capabilities" className="section section--caps" aria-labelledby="caps-title">
      <div className="wrap">
        <div className="section-head">
          <span className="eyebrow">03 · WHAT IT DOES</span>
          <h2 id="caps-title">A full catalog, kept on your machine</h2>
          <p className="section-lede">
            Plasma Launcher is a desktop app: Rust and Tauri underneath, a 3D Fallout room on top. These are the jobs it does,
            and the data stays on your PC.
          </p>
        </div>
        <div className="cap-grid">
          <article className="cap-card">
            <div className="cap-visual cap-visual--search" aria-hidden="true">
              <div className="cv-search">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <circle cx="10.5" cy="10.5" r="6.5" />
                  <path d="M15.5 15.5 L21 21" strokeLinecap="round" />
                </svg>
                <span>new vegas</span>
                <i className="cv-caret" />
              </div>
              <div className="cv-chips"><span>WINDOWS</span><span>RPG</span><span>SINGLE-PLAYER</span></div>
              <div className="cv-result"><i />Fallout: New Vegas</div>
              <div className="cv-result cv-result--muted"><i />Fallout 4</div>
            </div>
            <div className="cap-copy">
              <h3>Full catalog search</h3>
              <p>
                Indexes Steam’s public store catalog through its own search feed into a local SQLite database. Search by name,
                sort results, filter by platform, and page through matches offline.
              </p>
            </div>
          </article>

          <article className="cap-card">
            <div className="cap-visual cap-visual--media" aria-hidden="true">
              <div className="cv-shot cv-shot--one" />
              <div className="cv-shot cv-shot--two" />
              <div className="cv-trailer"><i className="tri" /><span>HLS trailer</span><em>00:41</em><b /></div>
            </div>
            <div className="cap-copy">
              <h3>Screenshots, trailers, requirements</h3>
              <p>
                Every game page pulls header art, screenshots, an HLS trailer player, the store description, price, genres,
                platforms and minimum and recommended requirements.
              </p>
            </div>
          </article>

          <article className="cap-card">
            <div className="cap-visual cap-visual--fps" aria-hidden="true">
              <div className="cv-fps">
                <span>FPS FORECAST</span>
                <strong>66</strong>
                <em>range 52–78</em>
              </div>
              <div className="cv-bars">
                <i><b style={{ width: "78%" }} /></i>
                <i><b style={{ width: "44%" }} /></i>
              </div>
            </div>
            <div className="cap-copy">
              <h3>FPS forecast for your laptop</h3>
              <p>
                Set your hardware profile once. Plasma Launcher estimates frame rates from Steam’s requirements, your
                resolution and preset — showing range, confidence and the part holding you back.
              </p>
            </div>
          </article>

          <article className="cap-card">
            <div className="cap-visual cap-visual--sync" aria-hidden="true">
              <div className="cv-sync">
                <span>SYNC · RESUMABLE</span>
                <div className="cv-meter"><i><b style={{ width: "72%" }} /></i><em>72%</em></div>
                <div className="cv-syncrow"><i />catalog pages<b>local SQLite</b></div>
                <div className="cv-syncrow"><i />detail batch<b>background</b></div>
              </div>
            </div>
            <div className="cap-copy">
              <h3>Local-first and resumable</h3>
              <p>
                Catalog indexing and detail fetching run as resumable batches with progress you can watch. No account, no
                telemetry; the database lives in your Windows profile.
              </p>
            </div>
          </article>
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
        <div className="download-emblem">
          <Q35Mark width={258} />
          <span className="download-emblem__ring" aria-hidden="true" />
        </div>
        <div className="download-copy">
          <span className="eyebrow">05 · DOWNLOAD</span>
          <h2 id="download-title">Download Plasma Launcher</h2>
          <p className="download-lede">
            One Windows installer. A 3D room for Steam’s catalog, game pages, your hardware profile and an FPS forecast —
            free, local-first, no sign-up.
          </p>
          <div className="download-action">
            {ready ? (
              <a className="btn btn--primary btn--big" href={SITE.downloadUrl} download>
                Download the launcher
                <span className="btn-arrow" aria-hidden="true">▸</span>
              </a>
            ) : (
              <span className="btn btn--primary btn--big is-pending" role="status" aria-disabled="true">
                Download the launcher
                <em className="btn-status">BUILD IN PROGRESS</em>
              </span>
            )}
            <span className="download-note">{SITE.buildStatus}</span>
          </div>
          <div className="download-meta">
            <div>
              <span className="eyebrow">SYSTEM</span>
              <ul>
                {SITE.requirements.map((r) => <li key={r}>{r}</li>)}
              </ul>
            </div>
            <div>
              <span className="eyebrow">STACK</span>
              <ul>
                <li>Rust + Tauri desktop shell</li>
                <li>React + TypeScript interface</li>
                <li>Code-built 3D, WebGL / CSS transforms</li>
              </ul>
            </div>
          </div>
          <p className="download-fine">
            The installer address is kept in one place in the site config; the button opens it the moment the verified build is
            uploaded. Until then, this page is the official home for the download.
          </p>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <div className="footer-brand">
          <LogoLockup />
          <p>An independent desktop launcher for Steam’s public catalog. Fallout: New Vegas and the Fallout show are the visual inspiration for its 3D room.</p>
        </div>
        <div className="footer-links">
          <div>
            <span className="eyebrow">SECTIONS</span>
            {NAV_LINKS.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
            <a href="#download">Download</a>
          </div>
          <div>
            <span className="eyebrow">NOTES</span>
            <span className="footer-note">Not affiliated with Valve, Bethesda Game Studios, Obsidian Entertainment or Microsoft.</span>
            <span className="footer-note">Type: Big Shoulders Display &amp; IBM Plex Mono (SIL OFL).</span>
          </div>
        </div>
        <div className="footer-legal">
          <span>© 2026 Plasma Launcher</span>
          <span>Static site · free hosting on GitHub Pages</span>
        </div>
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

        <section id="interface" className="section section--interface" aria-labelledby="interface-title">
          <div className="wrap split">
            <div className="split-copy">
              <span className="eyebrow">01 · THE INTERFACE</span>
              <h2 id="interface-title">The catalog lives in a room</h2>
              <p>
                Plasma Launcher does not open as a flat dashboard. You launch into a Fallout: New Vegas–inspired 3D room:
                amber terminals, worn steel and a Mojave skyline, with your catalog standing in it as real objects.
              </p>
              <p>
                Look around to move between stations. Search sits above you, catalog rows line the shelves, and your rig
                and FPS bench wait below. Every station is still ordinary software: text you can read, a search box you
                can type in, results you can click.
              </p>
              <ul className="ticklist">
                <li>Look-around navigation driven by your cursor</li>
                <li>Search, game pages, My PC and sync reachable in the room</li>
                <li>Every model built in code — procedural geometry, shaders and lighting</li>
              </ul>
            </div>
            <div className="split-visual">
              <AppFrame />
            </div>
          </div>
        </section>

        <section id="room" className="section section--room" aria-labelledby="room-title">
          <div className="wrap split split--reverse">
            <div className="split-visual">
              <LookAroundDemo />
            </div>
            <div className="split-copy">
              <span className="eyebrow">02 · LOOK AROUND</span>
              <h2 id="room-title">Move the cursor, move your view</h2>
              <p>
                The app uses your cursor as a camera. Push it toward the top of the window and the view lifts to the search
                terminal. Sweep left for the catalog shelves, right for the FPS bench, down for your hardware profile.
              </p>
              <p>
                Try the preview here: move your mouse over the room (or use the arrow keys). The readout tells you what
                your view is facing, just as the launcher keeps every station one look away.
              </p>
              <div className="room-legend">
                <span><i className="lg lg--up" /> Up · Search</span>
                <span><i className="lg lg--left" /> Left · Catalog</span>
                <span><i className="lg lg--right" /> Right · FPS bench</span>
                <span><i className="lg lg--down" /> Down · My PC</span>
              </div>
            </div>
          </div>
        </section>

        <Capabilities />

        <section id="forecast" className="section section--forecast" aria-labelledby="forecast-title">
          <div className="wrap split">
            <div className="split-copy">
              <span className="eyebrow">04 · FPS FORECAST</span>
              <h2 id="forecast-title">A forecast for your exact laptop</h2>
              <p>
                Most store pages list requirements and stop there. Plasma Launcher reads those requirements alongside your
                hardware profile — CPU, GPU, RAM, resolution and preset — and turns them into a frame-rate forecast.
              </p>
              <ul className="ticklist">
                <li>Predicted FPS with a likely range and a confidence level</li>
                <li>Factor bars for GPU, CPU and memory, plus the limiting part</li>
                <li>Assumptions listed in the open, not buried</li>
              </ul>
              <p className="fine">
                This is a transparent estimate, not a benchmark. Real frame rates vary with drivers, thermals, settings and the
                scene on screen.
              </p>
            </div>
            <div className="split-visual">
              <FpsPanel />
            </div>
          </div>
        </section>

        <Download />
      </main>
      <Footer />
    </>
  );
}
