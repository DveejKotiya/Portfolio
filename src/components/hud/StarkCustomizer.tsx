import { Fan, LampDesk, Orbit, RotateCcw, SlidersHorizontal, X, Zap } from 'lucide-react';
import {
  ACCENT_SWATCHES,
  ROOM_THEMES,
  RoomCustomization,
  RoomTheme,
  THEME_ORDER,
} from '../../data/themes';

interface StarkCustomizerProps {
  open: boolean;
  customization: RoomCustomization;
  effectiveTheme: RoomTheme;
  onToggleOpen: () => void;
  onChange: (updater: (prev: RoomCustomization) => RoomCustomization) => void;
  onReset: () => void;
}

export function StarkCustomizer({
  open,
  customization,
  effectiveTheme,
  onToggleOpen,
  onChange,
  onReset,
}: StarkCustomizerProps) {
  return (
    <div className="dveej-customizer-anchor">
      {/* Top-Right Tactical Pill */}
      <button
        type="button"
        className={`dveej-top-pill ${open ? 'is-open' : ''}`}
        onClick={onToggleOpen}
        title="Open Dveej HQ Room Customizer (C)"
      >
        <span className="arc-mini-badge">
          <i />
        </span>
        <span className="dveej-top-meta">
          <small>{effectiveTheme.heroTag}</small>
          <strong>Customize HQ</strong>
        </span>
        <SlidersHorizontal size={15} />
      </button>

      {/* Expandable Dveej Customizer Drawer */}
      {open && (
        <section className="dveej-customizer-panel" aria-label="Avengers HQ Room Customizer">
          <header className="customizer-head">
            <div>
              <span className="customizer-kicker">DVEEJ LABS // LIVE CONFIG</span>
              <h3>HQ Room Customization</h3>
            </div>
            <div className="customizer-head-actions">
              <button
                type="button"
                className="customizer-mini-btn"
                onClick={onReset}
                title="Reset defaults"
                aria-label="Reset room customization"
              >
                <RotateCcw size={13} />
              </button>
              <button
                type="button"
                className="customizer-mini-btn"
                onClick={onToggleOpen}
                aria-label="Close customizer"
              >
                <X size={14} />
              </button>
            </div>
          </header>

          {/* 1. Avenger Hero Presets */}
          <div className="customizer-group">
            <span className="customizer-label">AVENGER THEME PRESET</span>
            <div className="hero-preset-grid">
              {THEME_ORDER.map((id) => {
                const t = ROOM_THEMES[id];
                const active = customization.themeId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    className={`hero-preset-btn ${active ? 'active' : ''}`}
                    onClick={() =>
                      onChange((prev) => ({ ...prev, themeId: id }))
                    }
                  >
                    <span
                      className="hero-dot"
                      style={{
                        background: `linear-gradient(135deg, ${t.rgbPrimary}, ${t.rgbSecondary})`,
                      }}
                    />
                    <span>{t.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Custom Arc / RGB Override Swatches */}
          <div className="customizer-group">
            <span className="customizer-label">PRIMARY RGB / ARC OVERRIDE</span>
            <div className="swatch-row">
              {ACCENT_SWATCHES.map((swatch) => {
                const active = customization.customAccent === swatch.value;
                return (
                  <button
                    key={swatch.label}
                    type="button"
                    className={`swatch-btn ${active ? 'active' : ''}`}
                    style={{ background: swatch.preview }}
                    title={swatch.label}
                    aria-label={swatch.label}
                    onClick={() =>
                      onChange((prev) => ({ ...prev, customAccent: swatch.value }))
                    }
                  />
                );
              })}
            </div>
          </div>

          {/* 3. Suit Formation Mode */}
          <div className="customizer-group">
            <span className="customizer-label">IRON MAN SUIT FORMATION</span>
            <div className="segmented-row">
              {(['cycle', 'exploded', 'assembled'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  className={`seg-btn ${customization.suitFormation === mode ? 'active' : ''}`}
                  onClick={() =>
                    onChange((prev) => ({ ...prev, suitFormation: mode }))
                  }
                >
                  {mode === 'cycle' ? 'Auto Loop' : mode === 'exploded' ? 'Exploded' : 'Assembled'}
                </button>
              ))}
            </div>
          </div>

          {/* 4. PC Fan RPM Profile */}
          <div className="customizer-group">
            <span className="customizer-label">
              <Fan size={11} /> PC COOLING FAN RPM
            </span>
            <div className="segmented-row">
              {(['silent', 'gaming', 'overclock'] as const).map((rpm) => (
                <button
                  key={rpm}
                  type="button"
                  className={`seg-btn ${customization.fanProfile === rpm ? 'active' : ''}`}
                  onClick={() =>
                    onChange((prev) => ({ ...prev, fanProfile: rpm }))
                  }
                >
                  {rpm === 'silent' ? 'Silent' : rpm === 'gaming' ? 'Gaming' : 'Overclock'}
                </button>
              ))}
            </div>
          </div>

          {/* 4. System Toggles */}
          <div className="customizer-toggles">
            <button
              type="button"
              className={`toggle-tile ${customization.lampOn ? 'on' : ''}`}
              onClick={() => onChange((prev) => ({ ...prev, lampOn: !prev.lampOn }))}
            >
              <LampDesk size={14} />
              <span>Warm Lamps</span>
              <b>{customization.lampOn ? 'ON' : 'OFF'}</b>
            </button>

            <button
              type="button"
              className={`toggle-tile ${customization.arcReactorBoost ? 'on' : ''}`}
              onClick={() =>
                onChange((prev) => ({ ...prev, arcReactorBoost: !prev.arcReactorBoost }))
              }
            >
              <Zap size={14} />
              <span>Arc Core</span>
              <b>{customization.arcReactorBoost ? 'BOOST' : 'ECO'}</b>
            </button>

            <button
              type="button"
              className={`toggle-tile ${customization.autoOrbit ? 'on' : ''}`}
              onClick={() =>
                onChange((prev) => ({ ...prev, autoOrbit: !prev.autoOrbit }))
              }
            >
              <Orbit size={14} />
              <span>Auto-Orbit</span>
              <b>{customization.autoOrbit ? 'ON' : 'OFF'}</b>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
