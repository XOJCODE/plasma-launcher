import { Q35Mark } from "./Logo";

/**
 * Illustrative live-HTML preview of Plasma Launcher's interface (Pip-Boy amber, CRT bezel).
 * Forecast figures shown here match the FPS estimator's sample outputs for this laptop.
 */
export function AppFrame() {
  return (
    <div className="app-frame" role="img" aria-label="Preview of the Plasma Launcher interface: an amber CRT screen showing a Steam catalog search with game rows and a forecast panel.">
      <div className="app-frame__bezel">
        <span className="screw screw--tl" aria-hidden="true" />
        <span className="screw screw--tr" aria-hidden="true" />
        <span className="screw screw--bl" aria-hidden="true" />
        <span className="screw screw--br" aria-hidden="true" />
        <div className="app-frame__screen" aria-hidden="true">
          <div className="ui-top">
            <div className="ui-brand">
              <Q35Mark width={46} alt="" />
              <span className="ui-brand__name">PLASMA LAUNCHER</span>
              <span className="ui-brand__tag">CATALOG</span>
            </div>
            <div className="ui-tabs">
              <span className="is-active">CATALOG</span>
              <span>MY PC</span>
              <span>SYNC</span>
            </div>
          </div>

          <div className="ui-searchrow">
            <span className="ui-search__label">SEARCH</span>
            <div className="ui-search">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <circle cx="10.5" cy="10.5" r="6.5" />
                <path d="M15.5 15.5 L21 21" strokeLinecap="round" />
              </svg>
              <span>search the catalog…</span>
              <i className="ui-caret" />
            </div>
            <div className="ui-filters">
              <b className="is-on">ALL</b>
              <b>WINDOWS</b>
              <b>RPG</b>
              <b>FPS</b>
            </div>
          </div>

          <div className="ui-body">
            <div className="ui-list">
              <div className="ui-list__head">
                <span>RESULTS</span>
                <span className="ui-list__sort">SORT: RELEVANCE ▾</span>
              </div>
              <div className="ui-row is-selected">
                <span className="ui-row__art ui-row__art--cs" />
                <div className="ui-row__main">
                  <strong>Counter-Strike 2</strong>
                  <em>Shooter · Free to play · Windows</em>
                </div>
                <span className="ui-badge">66 FPS</span>
              </div>
              <div className="ui-row">
                <span className="ui-row__art ui-row__art--cp" />
                <div className="ui-row__main">
                  <strong>Cyberpunk 2077</strong>
                  <em>RPG · Single-player · Windows</em>
                </div>
                <span className="ui-badge ui-badge--low">15 FPS</span>
              </div>
              <div className="ui-row">
                <span className="ui-row__art ui-row__art--fnv" />
                <div className="ui-row__main">
                  <strong>Fallout: New Vegas</strong>
                  <em>RPG · Single-player · Windows</em>
                </div>
                <span className="ui-badge ui-badge--none">—</span>
              </div>
              <div className="ui-row">
                <span className="ui-row__art ui-row__art--sv" />
                <div className="ui-row__main">
                  <strong>Stardew Valley</strong>
                  <em>Simulation · Co-op · Windows</em>
                </div>
                <span className="ui-badge ui-badge--none">—</span>
              </div>
              <div className="ui-rowfade" />
              <div className="ui-status">LOCAL LIBRARY · SQLITE · NO ACCOUNT</div>
            </div>

            <div className="ui-detail">
              <div className="ui-detail__top">
                <div>
                  <span className="ui-kicker">SELECTED</span>
                  <h3>Counter-Strike 2</h3>
                </div>
                <div className="ui-detail__media">
                  <span><i className="tri" /> TRAILER</span>
                  <span>SHOTS ×5</span>
                </div>
              </div>
              <div className="ui-detail__shot" />
              <div className="ui-forecast">
                <span className="ui-kicker">FPS FORECAST · ESTIMATE</span>
                <div className="ui-forecast__row">
                  <strong>66</strong>
                  <div>
                    <span>FPS predicted</span>
                    <em>range 52–78 · medium confidence</em>
                  </div>
                </div>
                <div className="ui-bars">
                  <div><span>GPU</span><i><b style={{ width: "78%" }} /></i></div>
                  <div><span>CPU</span><i><b style={{ width: "42%" }} /></i></div>
                  <div><span>RAM</span><i><b style={{ width: "22%" }} /></i></div>
                </div>
                <div className="ui-forecast__foot">1366×768 · MEDIUM · LIMIT: GPU</div>
              </div>
            </div>
          </div>
        </div>
        <div className="app-frame__label" aria-hidden="true">
          <span>PIP-BOY 3000-STYLE TERMINAL</span>
          <span>MODEL PL-01</span>
        </div>
      </div>
    </div>
  );
}
