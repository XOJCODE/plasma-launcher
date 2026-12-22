import { useState } from "react";

/* ------------------------------------------------------------------
   Inside the app — a clean interactive look at Plasma Launcher's screens.
   - Room image: rendered by the app's own room stage (SteamPulse/src/world/stage.ts) at 1920×1080.
   - Store / game file: follow the current app source (RobCo terminal shell, store tables,
     file dossiers, FPS forecast). Real Steam cover art is shown with NO filter or tint,
     and screenshots inside the game file are shown clean.
   - Library: owned games as real Steam library covers on wooden planks.
   - Test bench: hardware profile + forecast gauge.
   Sample catalog rows are data for this preview only.
   ------------------------------------------------------------------ */

type View = "room" | "store" | "game" | "library" | "machine";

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
}

const HEADER = (id: number) => `./media/covers/${id}-header.jpg`;
const LIBCOVER = (id: number) => `./media/covers/${id}-library.jpg`;

const GAMES: GameRow[] = [
  {
    appid: 730, title: "Counter-Strike 2", meta: "Shooter · Free to play · Windows",
    fps: 66, range: "52 – 78", confidence: "Medium confidence", limit: "GPU", factors: [78, 42, 22],
    reviews: "Very positive", released: "Sep 2023", price: "Free", free: true, owned: true, popularity: 100,
    tags: ["FPS", "Multiplayer", "Competitive"],
    desc: "Counter-Strike 2 is the next chapter of the classic tactical shooter: two teams, short rounds, one bomb site at a time.",
    media: ["./media/cs2-3.jpg", "./media/cs2-4.jpg"],
  },
  {
    appid: 1091500, title: "Cyberpunk 2077", meta: "RPG · Single-player · Windows",
    fps: 15, range: "10 – 22", confidence: "Low confidence", limit: "GPU", factors: [92, 58, 44],
    reviews: "Very positive", released: "Dec 2020", price: "$59.99", owned: true, popularity: 95,
    tags: ["RPG", "Open World", "Story Rich"],
    desc: "An open-world role-playing game set in Night City: build a mercenary, take contracts, and decide who you trust.",
  },
  {
    appid: 22380, title: "Fallout: New Vegas", meta: "RPG · Single-player · Windows",
    fps: null, reviews: "Very positive", released: "Oct 2010", price: "$9.99", saved: true, owned: true, popularity: 88,
    tags: ["RPG", "Open World", "Post-apocalyptic"],
    desc: "A first-person role-playing game set in the Mojave Wasteland: find who shot you, choose a side, and settle the Strip.",
  },
  {
    appid: 1145360, title: "Hades", meta: "Action · Roguelike · Windows",
    fps: null, reviews: "Overwhelmingly positive", released: "Sep 2020", price: "$24.99", saved: true, owned: true, popularity: 82,
    tags: ["Action", "Roguelike", "Story Rich"],
    desc: "An action roguelike about escaping the underworld, one run and one conversation at a time.",
  },
  {
    appid: 413150, title: "Stardew Valley", meta: "Simulation · Co-op · Windows",
    fps: null, reviews: "Overwhelmingly positive", released: "Feb 2016", price: "$14.99", owned: true, popularity: 78,
    tags: ["Farming", "Simulation", "Co-op"],
    desc: "A farming simulation in a valley by the sea: plant crops, keep animals, and befriend the town.",
  },
  {
    appid: 440, title: "Team Fortress 2", meta: "Shooter · Free to play · Windows",
    fps: null, reviews: "Very positive", released: "Oct 2007", price: "Free", free: true, popularity: 74,
    tags: ["FPS", "Multiplayer", "Class-based"],
    desc: "A class-based multiplayer shooter: nine roles, cart and control-point maps, hats optional.",
  },
  {
    appid: 570, title: "Dota 2", meta: "MOBA · Free to play · Windows",
    fps: null, reviews: "Very positive", released: "Jul 2013", price: "Free", free: true, popularity: 86,
    tags: ["MOBA", "Multiplayer", "Strategy"],
    desc: "A five-a-side online battle arena: pick a hero, push lanes, take the ancient.",
  },
  {
    appid: 550, title: "Left 4 Dead 2", meta: "Shooter · Co-op · Windows",
    fps: null, reviews: "Overwhelmingly positive", released: "Nov 2009", price: "$19.99", sale: 80, popularity: 58,
    tags: ["FPS", "Co-op", "Zombies"],
    desc: "Four survivors, a zombie outbreak, and a run from safe room to safe room.",
  },
  {
    appid: 1250, title: "Killing Floor", meta: "Shooter · Co-op · Windows",
    fps: null, reviews: "Very positive", released: "May 2009", price: "$19.99", sale: 50, popularity: 48,
    tags: ["FPS", "Co-op", "Survival"],
    desc: "A co-op survival shooter against waves of specimen in a quarantined zone.",
  },
  {
    appid: 55230, title: "Saints Row: The Third", meta: "Action · Open world · Windows",
    fps: null, reviews: "Very positive", released: "Nov 2011", price: "$9.99", sale: 75, popularity: 41,
    tags: ["Action", "Open World", "Co-op"],
    desc: "An open-world action comedy about a street gang that takes over a city.",
  },
  {
    appid: 620, title: "Portal 2", meta: "Puzzle · Co-op · Windows",
    fps: null, reviews: "Overwhelmingly positive", released: "Apr 2011", price: "$9.99", sale: 80, popularity: 44,
    tags: ["Puzzle", "Co-op", "Sci-fi"],
    desc: "A first-person puzzle game with a portal gun, two test chambers and a co-op campaign.",
  },
];

const TABS: { key: string; label: string; about: string }[] = [
  { key: "match", label: "Best match", about: "Well reviewed, close to what you play, smooth on this PC." },
  { key: "fps", label: "Highest FPS", about: "Fastest on this PC, among games with 500 or more reviews." },
  { key: "sale", label: "On sale", about: "Every discount right now, most popular first." },
  { key: "free", label: "Free", about: "Costs nothing on Steam." },
  { key: "saved", label: "Saved", about: "Games you put aside here." },
];

const VIEWS: { id: View; label: string }[] = [
  { id: "room", label: "Room" },
  { id: "store", label: "Store terminal" },
  { id: "game", label: "Game file" },
  { id: "library", label: "Library" },
  { id: "machine", label: "Test bench" },
];

const OWNED = [730, 1091500, 22380, 1145360, 413150];

function rowsFor(list: string, query: string): GameRow[] {
  const q = query.trim().toLowerCase();
  let rows = GAMES.filter((g) => !q || g.title.toLowerCase().includes(q));
  if (list === "free") rows = rows.filter((g) => g.free);
  else if (list === "sale") rows = rows.filter((g) => (g.sale ?? 0) > 0);
  else if (list === "saved") rows = rows.filter((g) => g.saved);
  if (list === "fps") rows = [...rows].sort((a, b) => (b.fps ?? -1) - (a.fps ?? -1));
  else rows = [...rows].sort((a, b) => b.popularity - a.popularity);
  return rows;
}

function FpsBars({ fps }: { fps: number }) {
  const on = Math.min(9, Math.max(0, Math.round(fps / 11)));
  return (
    <span className="fps-inline" aria-hidden="true">
      <i>{Array.from({ length: 9 }).map((_, n) => <b key={n} className={n < on ? "on" : ""} />)}</i>
      <em>{fps}</em>
    </span>
  );
}

function Shell({ title, children, plain = false }: { title: string; children: React.ReactNode; plain?: boolean }) {
  return (
    <div className={`crt${plain ? " crt--library" : ""}`}>
      <div className={`glass${plain ? " shelf-glass" : ""}`}>
        <header className="crt-head">
          <p>RobCo Industries Unified Operating System</p>
          <h1>-{title}-</h1>
        </header>
        <div className="crt-body">{children}</div>
      </div>
    </div>
  );
}

export function AppViewer() {
  const [view, setView] = useState<View>("room");
  const [list, setList] = useState("match");
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState(730);
  const [shot, setShot] = useState(0);

  const game = GAMES.find((g) => g.appid === picked) ?? GAMES[0];
  const rows = rowsFor(list, query);

  const openGame = (g: GameRow) => {
    setPicked(g.appid);
    setShot(0);
    setView("game");
  };

  return (
    <div className="feat">
      <div className="feat-tabs" role="tablist" aria-label="App screens">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            role="tab"
            aria-selected={view === v.id}
            className={view === v.id ? "is-on" : ""}
            onClick={() => setView(v.id)}
          >
            {v.label}
          </button>
        ))}
      </div>

      <div className={`viewer viewer--${view}`} role="tabpanel" aria-label={VIEWS.find((v) => v.id === view)!.label}>
        {view === "room" && (
          <img
            className="room-shot"
            src="./brand/app-room.jpg"
            alt="The Plasma Launcher room rendered by the app: a worn reception desk with a CRT terminal, a bookshelf, a test bench, chairs and Fallout-style decor."
          />
        )}

        {view === "store" && (
          <Shell title="Server 1: Store catalog">
            <div className="store-search">
              <span>&gt; SEARCH:</span>
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="type a game title…" aria-label="Search the store" spellCheck={false} />
              {query && <button className="plain-btn" onClick={() => setQuery("")}>[ CLEAR ]</button>}
            </div>
            <nav className="store-tabs" aria-label="Store lists">
              {TABS.map((t) => (
                <button key={t.key} className={list === t.key ? "is-on" : ""} onClick={() => setList(t.key)}>{t.label}</button>
              ))}
            </nav>
            <div className="store-table" role="table" aria-label="Store catalog rows">
              <div className="store-row store-row--head" role="row">
                <span>Title</span><span>FPS here</span><span>Reviews</span><span>Released</span><span>Price</span>
              </div>
              {rows.length === 0 && <p className="nothing">No files match this list.</p>}
              {rows.map((g) => (
                <button key={g.appid} className="store-row store-row--item" role="row" onClick={() => openGame(g)}>
                  <span className="store-title">
                    <img className="row-art" src={HEADER(g.appid)} alt="" loading="lazy" />
                    {g.title}{g.owned && <em> · owned</em>}
                  </span>
                  {g.fps !== null ? <FpsBars fps={g.fps} /> : <span className="dim">—</span>}
                  <span>{g.reviews}</span>
                  <span>{g.released}</span>
                  <span>{g.price}{g.sale ? <i className="deal"> -{g.sale}%</i> : null}</span>
                </button>
              ))}
            </div>
            <p className="store-about">&gt; {TABS.find((t) => t.key === list)!.about} {rows.length} titles.</p>
          </Shell>
        )}

        {view === "game" && (
          <Shell title={`File ${game.appid}: ${game.title}`}>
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
                      <div className="gallery-stage gallery-stage--clean">
                        <img src={game.media[shot]} alt={`${game.title} store screenshot ${shot + 1}`} />
                      </div>
                      <div className="gallery-strip gallery-strip--clean">
                        {game.media.map((m, i) => (
                          <button key={m} className={i === shot ? "is-on" : ""} onClick={() => setShot(i)} aria-label={`Show screenshot ${i + 1}`}>
                            <img src={m} alt="" />
                          </button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="gallery-cover">
                      <img src={HEADER(game.appid)} alt={`${game.title} cover art`} />
                    </div>
                  )}
                  <p className="game-desc">{game.desc}</p>
                  <div className="chips">
                    {game.tags.map((t) => <span key={t}>{t}</span>)}
                    {game.owned && <span>In library</span>}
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
                    <p className="nothing">No forecast computed for this title.</p>
                  )}
                </aside>
              </div>
            </div>
          </Shell>
        )}

        {view === "library" && (
          <div className="crt crt--library">
            <div className="glass shelf-glass">
              <header className="crt-head">
                <p>RobCo Industries Unified Operating System</p>
                <h1>-Server 2: Your games-</h1>
              </header>
              <div className="crt-body">
                <div className="shelves">
                  <div className="plank">
                    <div className="plank-row">
                      {OWNED.map((id) => {
                        const g = GAMES.find((x) => x.appid === id)!;
                        return (
                          <button key={id} className="book" onClick={() => openGame(g)} title={`Open ${g.title}`}>
                            <img src={LIBCOVER(id)} alt={`${g.title} library cover`} loading="lazy" />
                            <span className="book-title">{g.title}</span>
                            {g.fps !== null && <span className="book-fps">{g.fps} FPS here</span>}
                          </button>
                        );
                      })}
                    </div>
                    <i className="plank-board" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {view === "machine" && (
          <Shell title="Test bench: This PC">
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
              </div>
              <div className="forecast forecast--bench">
                <h3><span>Sample forecast — Counter-Strike 2</span></h3>
                <div className="forecast-score">
                  <strong>66</strong>
                  <div><span>FPS predicted</span><em>range 52 – 78 · Medium confidence</em></div>
                </div>
                <div className="forecast-bars">
                  {(["GPU", "CPU", "RAM"] as const).map((k, i) => (
                    <div key={k}><span>{k}</span><i><b style={{ width: `${[78, 42, 22][i]}%` }} /></i><em>{i === 0 ? "limit: GPU" : "headroom"}</em></div>
                  ))}
                </div>
                <p className="forecast-note">1366×768 · medium preset. Estimate, not a benchmark.</p>
              </div>
            </div>
          </Shell>
        )}
      </div>
    </div>
  );
}
