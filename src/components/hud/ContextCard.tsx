import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, Info, X } from 'lucide-react';
import {
  ABOUT_DATA,
  GitHubStatsSnapshot,
  PORTFOLIO_PROFILE,
  ZONES,
  ZoneId,
} from '../../data/portfolio';
import { AiConfig } from '../../data/aiConfig';
import { ChatMessage } from '../../data/jarvisChat';
import { RoomTheme } from '../../data/themes';
import { DveejAIView } from './DveejAIView';
import { ProjectsView } from './ProjectsView';
import { SkillsView } from './SkillsView';

interface ContextCardProps {
  activeZone: ZoneId;
  isOpen: boolean;
  stats: GitHubStatsSnapshot;
  statsSource: 'snapshot' | 'live-api' | 'fallback';
  theme: RoomTheme;
  selectedProjectIdx: number;
  onSelectProject: (idx: number) => void;
  jarvisMessages: ChatMessage[];
  aiConfig: AiConfig;
  aiBusy: boolean;
  memoryCount: number;
  onChangeAiConfig: (next: AiConfig) => void;
  onClearJarvisChat: () => void;
  onMemoryCleared: () => void;
  onSendJarvisMessage: (text: string) => void;
  onClose: () => void;
  onReopen: () => void;
  onSelectZone: (zone: ZoneId) => void;
}

export function ContextCard({
  activeZone,
  isOpen,
  stats,
  statsSource,
  theme,
  selectedProjectIdx,
  onSelectProject,
  jarvisMessages,
  aiConfig,
  aiBusy,
  memoryCount,
  onChangeAiConfig,
  onClearJarvisChat,
  onMemoryCleared,
  onSendJarvisMessage,
  onClose,
  onReopen,
  onSelectZone,
}: ContextCardProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (activeZone === 'overview' || activeZone === 'arcade') {
    return null;
  }

  const meta = ZONES[activeZone];

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_PROFILE.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      window.location.href = `mailto:${PORTFOLIO_PROFILE.email}`;
    }
  };

  const languageEntries = Object.entries(stats.languages)
    .filter(([, bytes]) => bytes > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
  const totalBytes = languageEntries.reduce((sum, [, b]) => sum + b, 0) || 1;
  const langColors = [theme.rgbPrimary, theme.rgbSecondary, '#c084fc', '#f59e0b', '#10b981', '#94a3b8'];

  return (
    <>
      <aside
        id="context-card"
        className={`context-card ${activeZone === 'ai' ? 'context-card-ai' : ''} ${isOpen ? '' : 'hidden'}`}
        aria-label="Zone Details"
        aria-hidden={!isOpen}
      >
        <div className="card-glass-header">
          <div className="card-badge-wrap">
            <span className="zone-badge">{meta.badge}</span>
            <span className="zone-status-dot" />
          </div>
          <h2 className="card-zone-title">{meta.title}</h2>
          <button
            type="button"
            className="btn-card-close"
            onClick={onClose}
            title="Close details card (Esc)"
            aria-label="Close details card"
          >
            <X size={15} />
          </button>
        </div>

        <div className="card-glass-body">
          {activeZone === 'projects' && (
            <ProjectsView
              selectedIdx={selectedProjectIdx}
              onSelectProject={onSelectProject}
              onSelectZone={onSelectZone}
            />
          )}

          {activeZone === 'ai' && (
            <DveejAIView
              messages={jarvisMessages}
              aiConfig={aiConfig}
              aiBusy={aiBusy}
              memoryCount={memoryCount}
              onChangeAiConfig={onChangeAiConfig}
              onClearChat={onClearJarvisChat}
              onMemoryCleared={onMemoryCleared}
              onSendMessage={onSendJarvisMessage}
            />
          )}

          {activeZone === 'skills' && <SkillsView />}

          {activeZone === 'activity' && (
            <div>
              <div className="stats-mini-grid">
                <div className="stat-mini-card">
                  <span>PUBLIC REPOS</span>
                  <strong>{stats.public_repos}</strong>
                </div>
                <div className="stat-mini-card">
                  <span>TOTAL STARS</span>
                  <strong>{stats.stars}</strong>
                </div>
                <div className="stat-mini-card">
                  <span>FOLLOWERS</span>
                  <strong>{stats.followers}</strong>
                </div>
                <div className="stat-mini-card">
                  <span>TOTAL FORKS</span>
                  <strong>{stats.forks}</strong>
                </div>
              </div>

              <div className="skill-category-box">
                <div className="project-header-row">
                  <span className="skill-cat-title" style={{ marginBottom: 0 }}>
                    Language Distribution
                  </span>
                  <span className="live-indicator">
                    <span className="live-pulse" />
                    {statsSource === 'live-api' ? 'LIVE API' : 'SYNCED'}
                  </span>
                </div>
                <div className="lang-bars-list">
                  {languageEntries.map(([lang, bytes], idx) => {
                    const pct = (bytes / totalBytes) * 100;
                    const color = langColors[idx % langColors.length];
                    return (
                      <div key={lang} className="lang-bar-item">
                        <div className="lang-bar-meta">
                          <span>{lang}</span>
                          <strong>{pct.toFixed(1)}%</strong>
                        </div>
                        <div className="lang-bar-track">
                          <span style={{ width: `${Math.max(pct, 2)}%`, background: color }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <a
                className="btn-inspect-3d"
                href={PORTFOLIO_PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
              >
                Follow @DveejKotiya <ExternalLink size={13} />
              </a>
            </div>
          )}

          {activeZone === 'about' && (
            <div>
              <p className="about-p">
                <strong>{ABOUT_DATA.subtitle}</strong> — {PORTFOLIO_PROFILE.headlineTop}{' '}
                {PORTFOLIO_PROFILE.headlineGradient}
              </p>
              {ABOUT_DATA.paragraphs.map((p, idx) => (
                <p key={idx} className="about-p">
                  {p}
                </p>
              ))}
              <div className="principles-box">
                <span className="principles-title">BUILDER ETHOS · {PORTFOLIO_PROFILE.motto}</span>
                {ABOUT_DATA.pillars.map((p) => (
                  <div key={p.index} className="principle-item">
                    <span className="p-num">{p.index}</span>
                    <div>
                      <span className="p-title">{p.title}</span>
                      <span className="p-desc">{p.description}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeZone === 'contact' && (
            <div>
              <p className="contact-desc">
                I&apos;m {PORTFOLIO_PROFILE.fullName} — an MSc AI &amp; ML student in{' '}
                {PORTFOLIO_PROFILE.location}. Open to AI/ML projects, Python tooling, and creative builds.
              </p>

              <div className="contact-cards-column">
                <a className="contact-row-card" href={`mailto:${PORTFOLIO_PROFILE.email}`}>
                  <span className="contact-row-icon">✉️</span>
                  <div className="contact-row-info">
                    <span className="contact-row-label">DIRECT EMAIL</span>
                    <span className="contact-row-val">{PORTFOLIO_PROFILE.email}</span>
                  </div>
                  <span className="contact-row-arrow">↗</span>
                </a>

                <button type="button" className="contact-row-card" onClick={handleCopyEmail}>
                  <span className="contact-row-icon">
                    {copiedEmail ? <Check size={16} /> : <Copy size={16} />}
                  </span>
                  <div className="contact-row-info" style={{ textAlign: 'left' }}>
                    <span className="contact-row-label">CLIPBOARD</span>
                    <span className="contact-row-val">
                      {copiedEmail ? 'Copied email address!' : 'Copy email to clipboard'}
                    </span>
                  </div>
                  <span className="contact-row-arrow">⌘</span>
                </button>

                <a
                  className="contact-row-card"
                  href={PORTFOLIO_PROFILE.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="contact-row-icon">💻</span>
                  <div className="contact-row-info">
                    <span className="contact-row-label">GITHUB</span>
                    <span className="contact-row-val">github.com/DveejKotiya</span>
                  </div>
                  <span className="contact-row-arrow">↗</span>
                </a>

                <a
                  className="contact-row-card"
                  href={PORTFOLIO_PROFILE.profileReadmeUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="contact-row-icon">📄</span>
                  <div className="contact-row-info">
                    <span className="contact-row-label">PROFILE README</span>
                    <span className="contact-row-val">DveejKotiya / DveejKotiya</span>
                  </div>
                  <span className="contact-row-arrow">↗</span>
                </a>
              </div>

              <p className="contact-footer-note">{PORTFOLIO_PROFILE.footerNote}</p>
            </div>
          )}
        </div>
      </aside>

      <button
        type="button"
        id="btn-reopen-card"
        className={`btn-reopen-card ${isOpen ? 'hidden' : ''}`}
        onClick={onReopen}
        title="Show zone information"
      >
        <Info size={15} />
        <span>View {meta.label}</span>
      </button>
    </>
  );
}
