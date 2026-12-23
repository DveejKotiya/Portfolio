import { useState } from 'react';
import { ZoneId } from '../../data/portfolio';
import { RoomTheme } from '../../data/themes';
import { ArcadeGame } from './ArcadeGame';

interface RoboticsBayViewProps {
  theme: RoomTheme;
  suitFormation: 'cycle' | 'exploded' | 'assembled';
  onChangeSuitFormation: (mode: 'cycle' | 'exploded' | 'assembled') => void;
  onSelectZone: (zone: ZoneId) => void;
  compact?: boolean;
  isFocused?: boolean;
  onExitFocus?: () => void;
}

export function RoboticsBayView({
  theme,
  suitFormation,
  onChangeSuitFormation,
  onSelectZone,
  compact = false,
  isFocused = false,
  onExitFocus,
}: RoboticsBayViewProps) {
  const [suitTab, setSuitTab] = useState<'diagnostics' | 'sim'>('diagnostics');

  if (compact) {
    return (
      <div className="robotics-holo-wrap">
        <header className="robotics-holo-head">
          <div className="robotics-holo-title-group">
            <span className="robotics-holo-kicker">
              <i className="robotics-live-dot" />
              MARK-85 ROBOTICS BAY
            </span>
            <h3>Iron Man Robot &amp; Sim</h3>
          </div>

          <div className="robotics-holo-tabs">
            <button
              type="button"
              className={`project-tab-pill ${suitTab === 'diagnostics' ? 'active' : ''}`}
              onClick={() => setSuitTab('diagnostics')}
            >
              <span className="tab-dot" />
              <span>Mark-85 Robotics</span>
            </button>
            <button
              type="button"
              className={`project-tab-pill ${suitTab === 'sim' ? 'active' : ''}`}
              onClick={() => setSuitTab('sim')}
            >
              <span className="tab-dot" />
              <span>J.A.R.V.I.S. Sim</span>
            </button>
            {isFocused && onExitFocus && (
              <button
                type="button"
                className="robotics-exit-btn"
                onClick={onExitFocus}
                title="Back to Lab View"
              >
                ← Lab View
              </button>
            )}
          </div>
        </header>

        {suitTab === 'diagnostics' ? (
          <div className="robotics-holo-grid">
            <div className="robotics-holo-col">
              <div className="pane-hint-box robotics-compact-hint">
                <span className="pane-hint-icon">🤖</span>
                <span>Mark LXXXV Armor + Neural Matrix active in Dveej Bay.</span>
              </div>

              <div className="stats-mini-grid robotics-compact-stats">
                <div className="stat-mini-card">
                  <span>CHASSIS</span>
                  <strong>MARK-85</strong>
                </div>
                <div className="stat-mini-card">
                  <span>ARC CORE</span>
                  <strong>100%</strong>
                </div>
                <div className="stat-mini-card">
                  <span>VISION AI</span>
                  <strong>PyTorch</strong>
                </div>
                <div className="stat-mini-card">
                  <span>COPILOT</span>
                  <strong>Ollama</strong>
                </div>
              </div>

              <div className="card-actions-row robotics-compact-actions">
                <button
                  type="button"
                  className="btn-inspect-3d"
                  onClick={() => setSuitTab('sim')}
                >
                  Launch Training Sim →
                </button>
                <button
                  type="button"
                  className="btn-external-link"
                  onClick={() => onSelectZone('projects')}
                >
                  View AI Projects
                </button>
              </div>
            </div>

            <div className="robotics-holo-col skill-category-box robotics-compact-box">
              <div className="skill-cat-title">Holo-Table Suit Build-Up Mode</div>
              <div className="segmented-row" style={{ marginBottom: 8 }}>
                {(['cycle', 'exploded', 'assembled'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    className={`seg-btn ${suitFormation === mode ? 'active' : ''}`}
                    onClick={() => onChangeSuitFormation(mode)}
                  >
                    {mode === 'cycle'
                      ? 'Auto Loop'
                      : mode === 'exploded'
                      ? 'Exploded CAD'
                      : 'Assembled'}
                  </button>
                ))}
              </div>

              <div className="skill-cat-title">Suit Telemetry &amp; Control Script</div>
              <pre className="suit-code-preview robotics-compact-code">{`agent = DveejMarkAgent(core="ARC-85")
agent.vision.load("yolov8_cv2.pt")
agent.llm.connect("ollama://mypersonalai")
agent.repulsors.calibrate(stabilizer=True)`}</pre>
            </div>
          </div>
        ) : (
          <div className="robotics-holo-sim">
            <ArcadeGame theme={theme} />
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="projects-tabs-bar">
        <button
          type="button"
          className={`project-tab-pill ${suitTab === 'diagnostics' ? 'active' : ''}`}
          onClick={() => setSuitTab('diagnostics')}
        >
          <span className="tab-dot" />
          <span>Mark-85 Robotics</span>
        </button>
        <button
          type="button"
          className={`project-tab-pill ${suitTab === 'sim' ? 'active' : ''}`}
          onClick={() => setSuitTab('sim')}
        >
          <span className="tab-dot" />
          <span>J.A.R.V.I.S. Training Sim</span>
        </button>
      </div>

      {suitTab === 'diagnostics' ? (
        <div>
          <div className="pane-hint-box">
            <span className="pane-hint-icon">🤖</span>
            <span>Mark LXXXV Armor + Bench Dum-E Arm active in Dveej Lab Bay.</span>
          </div>

          <div className="stats-mini-grid">
            <div className="stat-mini-card">
              <span>CHASSIS</span>
              <strong style={{ fontSize: 17 }}>MARK-85</strong>
            </div>
            <div className="stat-mini-card">
              <span>ARC CORE</span>
              <strong style={{ fontSize: 17 }}>100%</strong>
            </div>
            <div className="stat-mini-card">
              <span>VISION AI</span>
              <strong style={{ fontSize: 17 }}>PyTorch</strong>
            </div>
            <div className="stat-mini-card">
              <span>COPILOT</span>
              <strong style={{ fontSize: 17 }}>Ollama</strong>
            </div>
          </div>

          <div className="skill-category-box">
            <div className="skill-cat-title">Holo-Table Suit Build-Up Mode</div>
            <div className="skill-cat-desc">
              Control the Iron Man armor hologram floating above the drafting table
            </div>
            <div className="segmented-row" style={{ marginBottom: 12 }}>
              {(['cycle', 'exploded', 'assembled'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  className={`seg-btn ${suitFormation === mode ? 'active' : ''}`}
                  onClick={() => onChangeSuitFormation(mode)}
                >
                  {mode === 'cycle'
                    ? 'Auto Loop'
                    : mode === 'exploded'
                    ? 'Exploded CAD'
                    : 'Assembled'}
                </button>
              ))}
            </div>
            <div className="skill-cat-title">Suit Telemetry &amp; Control Script</div>
            <div className="skill-cat-desc">
              Live Python robotics stack running inside Dveej IDE
            </div>
            <pre className="suit-code-preview">{`agent = DveejMarkAgent(core="ARC-85")
agent.vision.load("yolov8_cv2.pt")
agent.llm.connect("ollama://mypersonalai")
agent.repulsors.calibrate(stabilizer=True)`}</pre>
          </div>

          <div className="card-actions-row">
            <button
              type="button"
              className="btn-inspect-3d"
              onClick={() => setSuitTab('sim')}
            >
              Launch Training Sim →
            </button>
            <button
              type="button"
              className="btn-external-link"
              onClick={() => onSelectZone('projects')}
            >
              View AI Projects
            </button>
          </div>
        </div>
      ) : (
        <ArcadeGame theme={theme} />
      )}
    </div>
  );
}
