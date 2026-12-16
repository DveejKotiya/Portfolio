import { SKILLS_DATA } from '../../data/portfolio';

interface SkillsViewProps {
  compact?: boolean;
}

export function SkillsView({ compact = false }: SkillsViewProps) {
  return (
    <div className={compact ? 'skills-shelf-wrap' : ''}>
      {compact && (
        <div className="monitor-top-bar">
          <span className="zone-badge">TECH ARMORY / STACK</span>
          <strong>Programming Stack &amp; Rig</strong>
        </div>
      )}

      <div className={compact ? 'skills-shelf-grid' : ''}>
        {SKILLS_DATA.groups.map((grp) => (
          <div key={grp.title} className="skill-category-box">
            <div className="skill-cat-title">{grp.title}</div>
            {!compact && <div className="skill-cat-desc">{grp.subtitle}</div>}
            <div className="skill-cat-chips">
              {grp.items.map((item) => (
                <span key={item} className="chip-item">
                  {item}
                </span>
              ))}
            </div>
          </div>
        ))}

        <div className="skill-category-box">
          <div className="skill-cat-title">Workstation Loadout</div>
          {!compact && (
            <div className="skill-cat-desc">Hardware inside the 3D Dveej setup</div>
          )}
          <div className="rig-mini-list">
            {SKILLS_DATA.rigSpecs.map((spec) => (
              <div key={spec.label} className="rig-mini-row">
                <span>{spec.label}</span>
                <strong>{spec.value}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
