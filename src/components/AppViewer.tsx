import { useRef, useState } from "react";
import { Q35Mark } from "./Logo";

/* ------------------------------------------------------------------
   Interactive reconstruction of the Plasma Launcher app.
   Mirrors the current app source in C:\AI-WORKSPACE\Projects\SteamPulse:
   - world/layout.ts  : stations (RobCo Terminal, Bookshelf, Test Bench, Radio, Fuse Box, Way out)
   - parts/Crt.tsx    : "RobCo Industries Unified Operating System" glass, tube, plinth, [Esc] Step back
   - views/StoreView  : lists (Best match, Popular, Highest FPS, Smooth deals, On sale, Free, New,
                        Most played, Upcoming, Saved) + Title / FPS here / Reviews / Released / Price rows
   - views/GameView   : File <appid>: <name> dossier with the visual record inside the terminal
   - views/LibraryView: bookshelf of owned games (covers on wooden planks + list mode)
   - views/MachineView: Test bench — This PC profile + forecast gauge
   - world/Room.tsx   : room view with [E] prompt and station keys
   Catalog rows are sample data for the preview.
   ------------------------------------------------------------------ */

type Station = "room" | "store" | "game" | "library" | "machine" | "uplink" | "settings";

interface GameRow {
  appid: number;
  title: string;
  meta: string;
  fps: number | null;
  range?: string;
  confidence?: string;
  limit?: string;
  factors?: [number, number, number];
  reviews: string;
  released: string;
  price: string;
  free?: boolean;
  sale?: number;
  owned?: boolean;
  saved?: boolean;
  popularity: number;
  tags: string[];
  desc: string;
  media?: string[];
  len: string;
}

const GAMES: GameRow[] = [
  {
    appid: 730, title: "Counter-Strike 2", meta: "Shooter · Free to play · Windows",
    fps: 66, range: "52 – 78", confidence: "Medium confidence", limit: "GPU", factors: [78, 42, 22],
    reviews: "Very positive", released: "Sep 2023", price: "Free", free: true, owned: true, popularity: 100,
    tags: ["FPS", "Multiplayer", "Competitive"], len: "40 GB",
    desc: "Counter-Strike 2 is the next chapter of the classic tactical shooter: two teams, short rounds, one bomb site at a time.",
    media: ["./media/cs2-3.jpg", "./media/cs2-4.jpg"],
  },
  {
    appid: 1091500, title: "Cyberpunk 2077", meta: "RPG · Single-player · Windows",
    fps: 15, range: "10 – 22", confidence: "Low confidence", limit: "GPU", factors: [92, 58, 44],
    reviews: "Very positive", released: "Dec 2020", price: "$59.99", owned: true, popularity: 95,
    tags: ["RPG", "Open World", "Story Rich"], len: "85 GB",
    desc: "An open-world role-playing game set in Night City: build a mercenary, take contracts, and decide who you trust.",
  },
  {
    appid: 22380, title: "Fallout: New Vegas", meta: "RPG · Single-player · Windows",
    fps: null, reviews: "Very positive", released: "Oct 2010", price: "$9.99", saved: true, owned: true, popularity: 88,
    tags: ["RPG", "Open World", "Post-apocalyptic"], len: "10 GB",
    desc: "A first-person role-playing game set in the Mojave Wasteland: find who shot you, choose a side, and settle the Strip.",
  },
  {
    appid: 1145360, title: "Hades", meta: "Action · Roguelike · Windows",
    fps: null, reviews: "Overwhelmingly positive", released: "Sep 2020", price: "$24.99", saved: true, owned: true, popularity: 82,
    tags: ["Action", "Roguelike", "Story Rich"], len: "15 GB",
    desc: "An action roguelike about escaping the underworld, one run and one conversation at a time.",
  },
  {
    appid: 413150, title: "Stardew Valley", meta: "Simulation · Co-op · Windows",
    fps: null, reviews: "Overwhelmingly positive", released: "Feb 2016", price: "$14.99", owned: true, popularity: 78,
    tags: ["Farming", "Simulation", "Co-op"], len: "1 GB",
    desc: "A farming simulation in a valley by the sea: plant crops, keep animals, and befriend the town.",
  },
  {
    appid: 440, title: "Team Fortress 2", meta: "Shooter · Free to play · Windows",
    fps: null, reviews: "Very positive", released: "Oct 2007", price: "Free", free: true, popularity: 74,
    tags: ["FPS", "Multiplayer", "Class-based"], len: "24 GB",
    desc: "A class-based multiplayer shooter: nine roles, cart and control-point maps, hats optional.",
  },
  {
    appid: 570, title: "Dota 2", meta: "MOBA · Free to play · Windows",
    fps: null, reviews: "Very positive", released: "Jul 2013", price: "Free", free: true, popularity: 86,
    tags: ["MOBA", "Multiplayer", "Strategy"], len: "50 GB",
    desc: "A five-a-side online battle arena: pick a hero, push lanes, take the ancient.",
  },
  {
    appid: 550, title: "Left 4 Dead 2", meta: "Shooter · Co-op · Windows",
    fps: null, reviews: "Overwhelmingly positive", released: "Nov 2009", price: "$19.99", sale: 80, popularity: 58,
    tags: ["FPS", "Co-op", "Zombies"], len: "13 GB",
    desc: "Four survivors, a zombie outbreak, and a run from safe room to safe room.",
  },
  {
    appid: 1250, title: "Killing Floor", meta: "Shooter · Co-op · Windows",
    fps: null, reviews: "Very positive", released: "May 2009", price: "$19.99", sale: 50, popularity: 48,
    tags: ["FPS", "Co-op", "Survival"], len: "5 GB",
    desc: "A co-op survival shooter against waves of specimen in a quarantined zone.",
  },
  {
    appid: 55230, title: "Saints Row: The Third", meta: "Action · Open world · Windows",
    fps: null, reviews: "Very positive", released: "Nov 2011", price: "$9.99", sale: 75, popularity: 41,
    tags: ["Action", "Open World", "Co-op"], len: "10 GB",
    desc: "An open-world action comedy about a street gang that takes over a city.",
  },
  {
    appid: 606800, title: "Star Wars Battlefront II", meta: "Shooter · Multiplayer · Windows",
    fps: null, reviews: "Mixed", released: "Nov 2017", price: "$39.99", sale: 80, popularity: 36,
    tags: ["FPS", "Multiplayer", "Sci-fi"], len: "85 GB",
    desc: "Large-scale multiplayer battles across the Star Wars eras, with heroes and starfighters.",
  },
];

const LISTS: { key: string; label: string; about: string }[] = [
  { key: "match", label: "Best match", about: "Well reviewed, close to what you play, smooth on this PC." },
  { key: "popular", label: "Popular", about: "In Steam's own order." },
  { key: "fps", label: "Highest FPS", about: "Fastest on this PC, among games with 500 or more reviews." },
  { key: "smooth", label: "Smooth deals", about: "Discounted, well reviewed and 60 fps or better here." },
  { key: "sale", label: "On sale", about: "Every discount right now, most popular first." },
  { key: "free", label: "Free", about: "Costs nothing on Steam." },
  { key: "new", label: "New", about: "Newest first, once 50 people have reviewed it." },
  { key: "charts", label: "Most played", about: "What the world is playing on Steam today." },
  { key: "upcoming", label: "Upcoming", about: "Not out yet, most awaited first." },
  { key: "saved", label: "Saved", about: "Games you put aside here." },
];

const STATIONS: { id: Exclude<Station, "room" | "game">; key: string; name: string }[] = [
  { id: "store", key: "1", name: "RobCo Terminal" },
  { id: "library", key: "2", name: "Bookshelf" },
  { id: "machine", key: "3", name: "Test Bench" },
  { id: "uplink", key: "4", name: "Radio" },
  { id: "settings", key: "5", name: "Fuse Box" },
];

const TITLES: Record<Exclude<Station, "room" | "game">, string> = {
  store: "Server 1: Store catalog",
  library: "Server 2: Your games",
  machine: "Test bench: This PC",
  uplink: "Radio: Store signal",
  settings: "Fuse box: Settings",
};

const PRESETS: Record<string, { fps: number; range: string; conf: string; factors: [number, number, number] }> = {
  Low: { fps: 78, range: "62 – 92", conf: "Medium confidence", factors: [66, 38, 20] },
  Medium: { fps: 66, range: "52 – 78", conf: "Medium confidence", factors: [78, 42, 22] },
  High: { fps: 52, range: "40 – 66", conf: "Low confidence", factors: [88, 52, 28] },
  Ultra: { fps: 36, range: "26 – 48", conf: "Low confidence", factors: [95, 66, 36] },
};

function storeRows(list: string, query: string): GameRow[] {
  const q = query.trim().toLowerCase();
  let rows = GAMES.filter((g) => (!q ? true : g.title.toLowerCase().includes(q)));
  if (list === "free") rows = rows.filter((g) => g.free);
  else if (list === "sale") rows = rows.filter((g) => (g.sale ?? 0) > 0);
  else if (list === "smooth") rows = rows.filter((g) => (g.sale ?? 0) > 0 && (g.fps ?? 0) >= 60);
  else if (list === "saved") rows = rows.filter((g) => g.saved);
  else if (list === "upcoming") rows = [];
  else if (list === "new") rows = rows.filter((g) => !/195|196|197/.test(g.released));
  if (list === "fps") rows = [...rows].sort((a, b) => (b.fps ?? -1) - (a.fps ?? -1));
  else if (list === "new") rows = [...rows].reverse();
  else if (list !== "match") rows = [...rows].sort((a, b) => b.popularity - a.popularity);
  return rows;
}

function FpsBars({ fps }: { fps: number }) {
  const pct = Math.min(100, Math.round((fps / 100) * 100));
  return (
    <span className="fps-inline" aria-hidden="true">
      <i>
        {Array.from({ length: 9 }).map((_, n) => (
          <b key={n} className={n < Math.round(pct / 11) ? "on" : ""} />
        ))}
      </i>
      <em>{fps}</em>
    </span>
  );
}

function Tube() {
  return (
    <div className="tube" aria-hidden="true">
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="none">
        <path
          fillRule="evenodd"
          d="M-10-10H1010V1010H-10ZM14 22Q500-6 986 22Q1004 500 986 978Q500 1006 14 978Q-4 500 14 22Z"
        />
      </svg>
    </div>
  );
}

function Plinth({ onPower }: { onPower: () => void }) {
  return (
    <div className="plinth">
      <i className="vents" />
      <span>RobCo Termlink</span>
      <i className="vents" />
      <button className="power" onClick={onPower} title="Step back into the room"><i /> Power</button>
    </div>
  );
}

function Foot({ at, onGo, onBack }: { at: Station; onGo: (s: Station) => void; onBack: () => void }) {
  return (
    <footer className="crt-foot">
      <button onClick={onBack}><kbd>Esc</kbd> Step back</button>
      <nav aria-label="Stations">
        {STATIONS.map((s) => (
          <button key={s.id} aria-current={s.id === at} onClick={() => onGo(s.id)} title={`Key ${s.key}`}>
            {s.name}
          </button>
        ))}
      </nav>
      <span className="crt-stamp">Sample data · app preview</span>
    </footer>
  );
}

function CrtShell({
  title,
  at,
  onGo,
  onBack,
  children,
}: {
  title: string;
  at: Station;
  onGo: (s: Station) => void;
  onBack: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="crt">
      <div className="glass">
        <header className="crt-head">
          <p>RobCo Industries Unified Operating System</p>
          <p>Copyright 2075-2077 RobCo Industries</p>
          <h1>-{title}-</h1>
        </header>
        <div className="crt-body">{children}</div>
        <Foot at={at} onGo={onGo} onBack={onBack} />
      </div>
      <Tube />
      <Plinth onPower={onBack} />
    </div>
  );
}

export function AppViewer() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [station, setStation] = useState<Station>("room");
  const [tube, setTube] = useState(true);
  const [list, setList] = useState("match");
  const [storeQuery, setStoreQuery] = useState("");
  const [libraryQuery, setLibraryQuery] = useState("");
  const [picked, setPicked] = useState(730);
  const [shot, setShot] = useState(0);
  const [preset, setPreset] = useState("Medium");
  const [libraryLook, setLibraryLook] = useState<"covers" | "list">("covers");
  const [libraryShow, setLibraryShow] = useState<"all" | "installed" | "favourites">("all");

  const game = GAMES.find((g) => g.appid === picked) ?? GAMES[0];

  const go = (next: Station) => {
    setStation(next);
    if (next !== "game") {
      rootRef.current?.focus({ preventScroll: true });
    }
  };

  const openGame = (g: GameRow) => {
    setPicked(g.appid);
    setShot(0);
    go("game");
  };

  const back = () => {
    if (station === "game") go("store");
    else if (station !== "room") go("room");
  };

  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const el = e.target as HTMLElement;
    if (el.matches("input, select, textarea")) {
      if (e.key === "Escape") (el as HTMLInputElement).blur();
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      back();
      return;
    }
    const idx = Number(e.key) - 1;
    if (idx >= 0 && idx < STATIONS.length) {
      e.preventDefault();
      go(STATIONS[idx].id);
      return;
    }
    if (e.key.toLowerCase() === "q") {
      e.preventDefault();
      go("room");
    }
  };

  const rows = storeRows(list, storeQuery);
  const listInfo = LISTS.find((l) => l.key === list)!;

  return (
    <div
      ref={rootRef}
      className={`viewer${tube ? "" : " viewer--flat"}`}
      data-station={station}
      tabIndex={0}
      onKeyDown={onKey}
      role="region"
      aria-label={`Plasma Launcher app preview, current view: ${station === "room" ? "Room" : station === "game" ? game.title : TITLES[station as Exclude<Station, "room" | "game">]}`}
    >
      <div className="viewer-chrome">
        <span className="viewer-chrome__brand"><Q35Mark width={44} alt="" /> PLASMA LAUNCHER</span>
        <span className="viewer-chrome__hint">Interactive app preview · sample catalog data</span>
      </div>

      {station === "room" && (
        <div className="room-view">
          <img className="room-view__img" src="./brand/app-room.jpg" alt="The Plasma Launcher room: a worn reception desk with a CRT terminal, a bookshelf, a test bench and chairs." />
          <div className="room-view__shade" aria-hidden="true" />
          <span className="room-view__cross" aria-hidden="true" />
          <button className="room-prompt" onClick={() => go("store")}>
            <kbd>E</kbd> Use store terminal <b>RobCo Terminal</b>
          </button>
          <nav className="room-nav" aria-label="Stations">
            {STATIONS.map((s) => (
              <button key={s.id} onClick={() => go(s.id)}>
                {s.name} <kbd>{s.key}</kbd>
              </button>
            ))}
            <button onClick={() => go("settings")}>Way out <kbd>Q</kbd></button>
          </nav>
          <p className="room-help">
            <span><kbd>W A S D</kbd> walk</span>
            <span><kbd>Mouse</kbd> look around</span>
            <span><kbd>E</kbd> use</span>
            <span><kbd>1–5</kbd> stations</span>
          </p>
        </div>
      )}

      {station === "store" && (
        <CrtShell title={TITLES.store} at={station} onGo={go} onBack={back}>
          <div className="store">
            <div className="store-search">
              <span>&gt; SEARCH:</span>
              <input
                value={storeQuery}
                onChange={(e) => setStoreQuery(e.target.value)}
                placeholder="type a game title…"
                aria-label="Search the store"
                spellCheck={false}
              />
              {storeQuery && <button className="plain-btn" onClick={() => setStoreQuery("")}>[ CLEAR ]</button>}
            </div>
            <nav className="store-tabs" aria-label="Store lists">
              {LISTS.map((l) => (
                <button key={l.key} className={list === l.key ? "is-on" : ""} onClick={() => setList(l.key)}>
                  {l.label}
                </button>
              ))}
            </nav>
            <div className="store-table" role="table" aria-label="Store catalog rows">
              <div className="store-row store-row--head" role="row">
                <span>Title</span><span>FPS here</span><span>Reviews</span><span>Released</span><span>Price</span>
              </div>
              {rows.length === 0 && <p className="nothing">No files match this list.<i className="caret" /></p>}
              {rows.map((g) => (
                <button key={g.appid} className="store-row store-row--item" role="row" onClick={() => openGame(g)}>
                  <span className="store-title">
                    <Art seat={g.appid} />
                    {g.title}{g.owned && <em> · owned</em>}
                  </span>
                  {g.fps !== null ? <FpsBars fps={g.fps} /> : <span className="dim">—</span>}
                  <span>{g.reviews}</span>
                  <span>{g.released}</span>
                  <span>{g.price}{g.sale ? <i className="deal"> -{g.sale}%</i> : null}</span>
                </button>
              ))}
            </div>
            <p className="store-about">&gt; {listInfo.about} {rows.length} titles.</p>
          </div>
        </CrtShell>
      )}

      {station === "game" && (
        <CrtShell title={`File ${game.appid}: ${game.title}`} at="store" onGo={go} onBack={back}>
          <div className="gamefile">
            <div className="game-bar">
              <div>
                <h2>{game.title}</h2>
                <p>{game.meta} · Released {game.released} · {game.reviews}</p>
              </div>
              <span className="game-price">{game.owned ? "In library" : game.price}</span>
            </div>
            <div className="game-cols">
              <div className="game-col">
                <h3><span>Visual record</span></h3>
                {game.media ? (
                  <>
                    <div className="gallery-stage">
                      <img src={game.media[shot]} alt={`${game.title} store screenshot ${shot + 1}`} />
                    </div>
                    <div className="gallery-strip">
                      {game.media.map((m, i) => (
                        <button key={m} className={i === shot ? "is-on" : ""} onClick={() => setShot(i)} aria-label={`Show screenshot ${i + 1}`}>
                          <img src={m} alt="" />
                        </button>
                      ))}
                      <span className="gallery-tag">Screenshots inside the terminal</span>
                    </div>
                  </>
                ) : (
                  <div className="gallery-stage gallery-stage--none">
                    <p>Steam screenshots and trailer load here, inside the terminal.</p>
                  </div>
                )}
                <p className="game-desc">{game.desc}</p>
                <div className="chips">
                  {game.tags.map((t) => <span key={t}>{t}</span>)}
                  <span>{game.len} on disk</span>
                </div>
              </div>
              <aside className="game-col game-col--side">
                <h3><span>FPS forecast · estimate</span></h3>
                {game.fps !== null ? (
                  <div className="forecast">
                    <div className="forecast-score">
                      <strong>{game.fps}</strong>
                      <div><span>FPS predicted</span><em>range {game.range} · {game.confidence}</em></div>
                    </div>
                    <div className="forecast-bars">
                      {(["GPU", "CPU", "RAM"] as const).map((k, i) => (
                        <div key={k}><span>{k}</span><i><b style={{ width: `${game.factors![i]}%` }} /></i><em>{i === 0 ? `limit: ${game.limit}` : "headroom"}</em></div>
                      ))}
                    </div>
                    <p className="forecast-note">1366×768 · medium preset. Transparent estimate from Steam requirements and your hardware profile; not a benchmark.</p>
                  </div>
                ) : (
                  <p className="nothing">No forecast computed for this title in the preview.</p>
                )}
                <div className="game-side-actions">
                  <button onClick={() => go("store")}>[ BACK TO STORE ]</button>
                  {game.owned && <button onClick={() => go("library")}>[ OPEN BOOKSHELF ]</button>}
                </div>
              </aside>
            </div>
          </div>
        </CrtShell>
      )}

      {station === "library" && (
        <div className="crt crt--library">
          <div className="glass shelf-glass">
            <header className="shelf-head">
              <div>
                <p>RobCo Industries Unified Operating System</p>
                <h1>-{TITLES.library}-</h1>
              </div>
              <div className="shelf-tools">
                <input
                  value={libraryQuery}
                  onChange={(e) => setLibraryQuery(e.target.value)}
                  placeholder="> find a game…"
                  aria-label="Find a game in your library"
                />
                <div className="shelf-toggles">
                  {(["all", "installed", "favourites"] as const).map((s) => (
                    <button key={s} className={libraryShow === s ? "is-on" : ""} onClick={() => setLibraryShow(s)}>{s}</button>
                  ))}
                  <button className={libraryLook === "covers" ? "is-on" : ""} onClick={() => setLibraryLook("covers")}>covers</button>
                  <button className={libraryLook === "list" ? "is-on" : ""} onClick={() => setLibraryLook("list")}>list</button>
                </div>
              </div>
            </header>
            <div className="crt-body">
              {libraryLook === "covers" ? (
                <div className="shelves">
                  {[0, 1].map((plank) => {
                    const books = booksFor(libraryShow, libraryQuery, plank);
                    return (
                      <div className="plank" key={plank}>
                        <div className="plank-row">
                          {books.map((g) => (
                            <button key={g.appid} className="book" onClick={() => openGame(g)} title={`${g.title} — open file`}>
                              <Art seat={g.appid} big />
                              <span className="book-title">{g.title}</span>
                              {g.fps !== null && <span className="book-fps">{g.fps} FPS here</span>}
                            </button>
                          ))}
                          {books.length === 0 && <span className="plank-empty">This shelf is empty.</span>}
                        </div>
                        <i className="plank-board" />
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="library-list">
                  <div className="store-row store-row--head">
                    <span>Title</span><span>FPS here</span><span>Last played</span><span>Size</span><span>Status</span>
                  </div>
                  {GAMES.filter((g) => g.owned && (!libraryQuery || g.title.toLowerCase().includes(libraryQuery.trim().toLowerCase()))).map((g) => (
                    <button key={g.appid} className="store-row store-row--item" onClick={() => openGame(g)}>
                      <span className="store-title"><Art seat={g.appid} />{g.title}</span>
                      {g.fps !== null ? <FpsBars fps={g.fps} /> : <span className="dim">—</span>}
                      <span>{g.title === "Counter-Strike 2" ? "Today" : "Last week"}</span>
                      <span>{g.len}</span>
                      <span>Installed</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <Foot at={station} onGo={go} onBack={back} />
          </div>
          <Tube />
          <Plinth onPower={back} />
        </div>
      )}

      {station === "machine" && (
        <CrtShell title={TITLES.machine} at={station} onGo={go} onBack={back}>
          <div className="machine">
            <div className="machine-cols">
              <div>
                <h3><span>Your hardware profile</span></h3>
                <ul className="term-list">
                  <li><b>CPU</b> AMD Ryzen 3 3300U · 4 cores</li>
                  <li><b>GPU</b> Radeon Vega 6 · integrated</li>
                  <li><b>RAM</b> 8 GB</li>
                  <li><b>Display</b> 1366×768</li>
                  <li><b>OS</b> Windows 11</li>
                </ul>
                <div className="preset-row">
                  {Object.keys(PRESETS).map((p) => (
                    <button key={p} className={preset === p ? "is-on" : ""} onClick={() => setPreset(p)}>{p}</button>
                  ))}
                </div>
              </div>
              <div className="forecast forecast--bench">
                <h3><span>Sample forecast — Counter-Strike 2</span></h3>
                <div className="forecast-score">
                  <strong>{PRESETS[preset].fps}</strong>
                  <div><span>FPS predicted</span><em>range {PRESETS[preset].range} · {PRESETS[preset].conf}</em></div>
                </div>
                <div className="forecast-bars">
                  {(["GPU", "CPU", "RAM"] as const).map((k, i) => (
                    <div key={k}><span>{k}</span><i><b style={{ width: `${PRESETS[preset].factors[i]}%` }} /></i><em>{i === 0 ? "limit: GPU" : "headroom"}</em></div>
                  ))}
                </div>
                <p className="forecast-note">1366×768 · {preset.toLowerCase()} preset. Estimate, not a benchmark.</p>
              </div>
            </div>
          </div>
        </CrtShell>
      )}

      {station === "uplink" && (
        <CrtShell title={TITLES.uplink} at={station} onGo={go} onBack={back}>
          <div className="uplink">
            <h3><span>Store signal</span></h3>
            <ul className="term-list">
              <li><b>Link</b> Steam public store catalog — connected</li>
              <li><b>Index</b> Local SQLite library — offline search ready</li>
              <li><b>Details</b> Art, screenshots, trailers and requirements — fetch on demand</li>
              <li><b>Sync</b> Resumable catalog pages and detail batches with visible progress</li>
            </ul>
            <div className="uplink-meter"><span>&gt; CATALOG SIGNAL</span><i><b style={{ width: "100%" }} /></i><em>READY</em></div>
          </div>
        </CrtShell>
      )}

      {station === "settings" && (
        <CrtShell title={TITLES.settings} at={station} onGo={go} onBack={back}>
          <div className="fuse">
            <h3><span>Settings</span></h3>
            <ul className="term-list term-list--settings">
              <li>
                <b>Tube curvature</b>
                <button className="plain-btn" onClick={() => setTube(!tube)}>[ {tube ? "ON" : "OFF"} ]</button>
              </li>
              <li><b>Fullscreen</b> F11</li>
              <li><b>Station keys</b> 1–5 in the room, Ctrl+1–5 inside a terminal</li>
              <li><b>Step back</b> Esc</li>
              <li><b>Find a game</b> Ctrl+K or /</li>
              <li><b>Sound &amp; motion</b> Obey Windows' reduced-motion setting</li>
            </ul>
            <p className="nothing">Left-hand fuse box in the room opens these. <i className="caret" /></p>
          </div>
        </CrtShell>
      )}
    </div>
  );
}

/** Little generated cover tile for a store row or a book spine (not game artwork). */
function Art({ seat, big = false }: { seat: number; big?: boolean }) {
  return <span className={`art art--${seat % 6}${big ? " art--big" : ""}`} aria-hidden="true"><i /></span>;
}

function booksFor(show: "all" | "installed" | "favourites", query: string, plank: number): GameRow[] {
  const q = query.trim().toLowerCase();
  let owned = GAMES.filter((g) => g.owned && (!q || g.title.toLowerCase().includes(q)));
  if (show === "installed") owned = owned.filter((g) => g.appid !== 1091500); // sample: Cyberpunk sits on the separate 85 GB shelf
  if (show === "favourites") owned = owned.filter((g) => g.saved);
  return owned.slice(plank * 4, plank * 4 + 4);
}
