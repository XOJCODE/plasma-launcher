import { useRef, useState } from "react";

type Focus = "SEARCH TERMINAL" | "CATALOG SHELVES" | "FPS BENCH" | "HARDWARE DRAWER" | "SYNC WALL" | "ROOM CENTER";

function focusFor(x: number, y: number): Focus {
  if (y < -0.42) return "SEARCH TERMINAL";
  if (y > 0.42) return "HARDWARE DRAWER";
  if (x < -0.42) return "CATALOG SHELVES";
  if (x > 0.42) return "FPS BENCH";
  return "ROOM CENTER";
}

/** Pointer-steered CSS 3D diorama of the Plasma Launcher room. No 3D engine needed. */
export function LookAroundDemo() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [focus, setFocus] = useState<Focus>("ROOM CENTER");
  const [engaged, setEngaged] = useState(false);

  const apply = (nx: number, ny: number) => {
    const el = stageRef.current;
    if (!el) return;
    // Look up when the pointer is near the top; sweep around horizontally.
    el.style.setProperty("--ry", `${(nx * 17).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${(ny * 11).toFixed(2)}deg`);
    el.style.setProperty("--tx", `${(-nx * 18).toFixed(1)}px`);
    el.style.setProperty("--ty", `${(-ny * 10).toFixed(1)}px`);
    const next = focusFor(nx, ny);
    setFocus((prev) => (prev === next ? prev : next));
  };

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    apply(nx, ny);
    if (!engaged) setEngaged(true);
  };

  const onLeave = () => {
    apply(0, 0);
    setEngaged(false);
  };

  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const steps: Record<string, [number, number]> = {
      ArrowUp: [0, -0.9],
      ArrowDown: [0, 0.9],
      ArrowLeft: [-0.9, 0],
      ArrowRight: [0.9, 0],
    };
    const step = steps[e.key];
    if (!step) return;
    e.preventDefault();
    apply(step[0], step[1]);
    setEngaged(true);
  };

  return (
    <div
      ref={stageRef}
      className={`look-stage${engaged ? " is-engaged" : ""}`}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onKeyDown={onKey}
      tabIndex={0}
      role="group"
      aria-label="Interactive preview of the 3D room. Move the mouse over it or use the arrow keys to look around: up reaches the search terminal, left the catalog shelves, right the FPS bench, down the hardware drawer."
    >
      <div className="look-hud" aria-live="polite">
        <span className="look-hud__label">VIEW</span>
        <span className="look-hud__value">{focus}</span>
      </div>
      <div className="look-hint">
        <span className="look-hint__arrow" aria-hidden="true">↑</span>
        Cursor up reaches the search terminal
      </div>

      <div className="room-clip">
        <div className="room">
          <div className="room-floor" aria-hidden="true" />
          <div className="room-horizon" aria-hidden="true" />

          {/* SEARCH — top */}
          <div className="room-panel panel--search" aria-hidden="true">
            <div className="rp-bar"><span>SEARCH // STORE INDEX</span><span className="rp-dot" /></div>
            <div className="rp-search"><span className="rp-caret" /> search the catalog…</div>
            <div className="rp-chips"><span>WINDOWS</span><span>RPG</span><span>&lt; $20</span><span>REVIEWED</span></div>
          </div>

          {/* CATALOG — left */}
          <div className="room-panel panel--catalog" aria-hidden="true">
            <div className="rp-bar"><span>CATALOG // SHELF 01</span><span className="rp-dot" /></div>
            <ul className="rp-list">
              <li><span className="rp-rank">01</span><span>Fallout: New Vegas</span><em>RPG</em></li>
              <li><span className="rp-rank">02</span><span>Counter-Strike 2</span><em>FPS</em></li>
              <li><span className="rp-rank">03</span><span>Cyberpunk 2077</span><em>RPG</em></li>
              <li><span className="rp-rank">04</span><span>Hades</span><em>ACTION</em></li>
            </ul>
          </div>

          {/* FPS BENCH — right */}
          <div className="room-panel panel--bench" aria-hidden="true">
            <div className="rp-bar"><span>FPS BENCH</span><span className="rp-dot" /></div>
            <div className="rp-fps"><strong>66</strong><span>FPS forecast</span></div>
            <div className="rp-meter"><i style={{ width: "66%" }} /></div>
            <div className="rp-meta">1366×768 · MEDIUM · ESTIMATE</div>
          </div>

          {/* SYNC — back right */}
          <div className="room-panel panel--sync" aria-hidden="true">
            <div className="rp-bar"><span>SYNC // STORE INDEX</span><span className="rp-dot" /></div>
            <div className="rp-meter rp-meter--thin"><i style={{ width: "72%" }} /></div>
            <div className="rp-meta">LOCAL SQLITE · RESUMABLE</div>
          </div>

          {/* MY PC — bottom */}
          <div className="room-panel panel--rig" aria-hidden="true">
            <div className="rp-bar"><span>MY PC // PROFILE</span><span className="rp-dot" /></div>
            <div className="rp-chips rp-chips--rig"><span>RYZEN 3 3300U</span><span>VEGA 6</span><span>8 GB</span><span>1366×768</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
