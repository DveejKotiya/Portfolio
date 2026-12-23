import { ExternalLink } from 'lucide-react';
import { PROJECTS_DATA, ZoneId } from '../../data/portfolio';

interface ProjectsViewProps {
  selectedIdx: number;
  onSelectProject: (idx: number) => void;
  onSelectZone: (zone: ZoneId) => void;
  compact?: boolean;
}

export function ProjectsView({
  selectedIdx,
  onSelectProject,
  onSelectZone,
  compact = false,
}: ProjectsViewProps) {
  const project = PROJECTS_DATA[selectedIdx] ?? PROJECTS_DATA[0];

  return (
    <div className={compact ? 'projects-monitor-wrap' : ''}>
      {compact && (
        <div className="monitor-top-bar">
          <span className="zone-badge">CODE WORKBENCH / 02</span>
          <strong>AI &amp; Software Projects</strong>
        </div>
      )}

      <div className="projects-tabs-bar">
        {PROJECTS_DATA.map((p, idx) => (
          <button
            key={p.id}
            type="button"
            className={`project-tab-pill ${selectedIdx === idx ? 'active' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onSelectProject(idx);
            }}
          >
            <span className="tab-dot" />
            <span>{p.title}</span>
          </button>
        ))}
      </div>

      <div className="project-header-row">
        <span className="project-tab-badge">
          {project.code} {project.symbol}
        </span>
        <span className="live-indicator">
          <span className="live-pulse" /> REPO ONLINE
        </span>
      </div>

      <h3 className="pane-project-title">{project.title}</h3>
      <p className="pane-project-desc">{project.description}</p>

      <ul className="project-bullets">
        {project.highlights.map((h, i) => (
          <li key={i}>{h}</li>
        ))}
      </ul>

      <div className="card-stack">
        {project.tags.map((tag) => (
          <span key={tag} className="stack-tag">
            {tag}
          </span>
        ))}
      </div>

      <div className="card-actions-row">
        <a
          className="btn-inspect-3d"
          href={project.repoUrl}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
        >
          Explore Repository <ExternalLink size={compact ? 11 : 13} />
        </a>
        <button
          type="button"
          className="btn-external-link"
          onClick={(e) => {
            e.stopPropagation();
            onSelectZone('ai');
          }}
        >
          Ask Dveej AI →
        </button>
      </div>
    </div>
  );
}
