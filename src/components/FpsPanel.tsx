/** Standalone forecast readout for the FPS section (illustrative interface preview). */
export function FpsPanel() {
  return (
    <div className="fps-panel" role="img" aria-label="Forecast panel preview: Counter-Strike 2 estimated at 66 FPS, range 52 to 78, medium confidence, limited by GPU, on a Ryzen 3 3300U, Radeon Vega 6, 8 GB RAM, 1366 by 768 profile.">
      <div className="fps-panel__head">
        <span className="fps-panel__label">FPS FORECAST</span>
        <span className="fps-panel__tag">ESTIMATE · NOT A BENCHMARK</span>
      </div>

      <div className="fps-panel__game">
        <span className="fps-panel__thumb" aria-hidden="true" />
        <div>
          <strong>Counter-Strike 2</strong>
          <em>Windows · 1366×768 · Medium preset</em>
        </div>
      </div>

      <div className="fps-panel__score">
        <div className="fps-panel__num">
          <strong>66</strong>
          <span>FPS<br />predicted</span>
        </div>
        <div className="fps-panel__range">
          <span>LIKELY RANGE</span>
          <strong>52 – 78</strong>
          <em>Medium confidence</em>
        </div>
      </div>

      <div className="fps-panel__bars">
        <div className="fps-bar">
          <span>GPU</span>
          <i><b style={{ width: "78%" }} /></i>
          <em>limiting</em>
        </div>
        <div className="fps-bar">
          <span>CPU</span>
          <i><b style={{ width: "42%" }} /></i>
          <em>headroom</em>
        </div>
        <div className="fps-bar">
          <span>RAM</span>
          <i><b style={{ width: "22%" }} /></i>
          <em>headroom</em>
        </div>
      </div>

      <div className="fps-panel__rig">
        <span>RYZEN 3 3300U</span>
        <span>RADEON VEGA 6</span>
        <span>8 GB</span>
        <span>1366×768</span>
      </div>
      <p className="fps-panel__note">
        Built from Steam’s minimum and recommended requirements, your hardware profile, resolution and preset.
      </p>
    </div>
  );
}
