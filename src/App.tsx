import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowUpRight, BriefcaseBusiness, CircleHelp, Github, GraduationCap, Mail, Maximize, MousePointer2, RotateCcw, UserRound, X } from 'lucide-react';
import type { Station } from './StudioScene';

const StudioScene = lazy(() => import('./StudioScene').then(module => ({ default: module.StudioScene })));

const stations = [
  { id: 'projects', title: 'Projects', icon: BriefcaseBusiness, hint: 'Monitor' },
  { id: 'about', title: 'About', icon: UserRound, hint: 'Chair' },
  { id: 'skills', title: 'Skills', icon: GraduationCap, hint: 'Desk' },
  { id: 'contact', title: 'Contact', icon: Mail, hint: 'Hologram' },
] as const;

const projects = [
  { title: 'AquaServe', description: 'A water delivery concept connecting customers, station owners, and drivers.', tags: 'Flutter · Kotlin · MongoDB', url: 'https://github.com/DveejKotiya/AquaServe-sem-6' },
  { title: 'MyPersonalAI', description: 'A local personal assistant with voice interaction, memory, and desktop tools.', tags: 'Python · Ollama · SQLite', url: 'https://github.com/DveejKotiya/MyPersonalAI' },
  { title: 'SmartBusFaceRecognition', description: 'A computer vision prototype for bus entry and digital pass verification.', tags: 'Python · PyTorch · OpenCV', url: 'https://github.com/DveejKotiya/SmartBusFaceRecognition' },
];

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function MonitorDisplay({ station, title, onClose, onSelect }: { station: Station; title: string; onClose: () => void; onSelect: (station: Station) => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (screen.current) screen.current.scrollTop = 0;
    heading.current?.focus({ preventScroll: true });
  }, [station]);
  return <section className="monitor-frame" aria-label="Studio monitor">
    <div className="monitor-display">
      <div className="screen-toolbar"><span><i /> Studio monitor</span><button type="button" onClick={onClose}><X size={16} /> 3D view</button></div>
      <nav className="monitor-nav" aria-label="Monitor sections">
        {stations.map(({ id, title, icon: Icon }) => <button key={id} type="button" aria-pressed={station === id} onClick={() => onSelect(id)}><Icon size={17} /> {title}</button>)}
      </nav>
      <div ref={screen} className="monitor-content" tabIndex={0} aria-labelledby="station-title">
        <div className="station-panel">
      <div className="panel-header"><div><p className="studio-kicker"><span /> Studio station</p><h2 ref={heading} tabIndex={-1} id="station-title">{title}</h2></div></div>
      <StationContent station={station} />
        </div>
      </div>
    </div>
  </section>;
}

function StationContent({ station }: { station: Station }) {
  if (station === 'projects') return <div className="panel-list">{projects.map(project => <article className="panel-item" key={project.title}>
    <p className="panel-tag">{project.tags}</p><h3>{project.title}</h3><p>{project.description}</p>
    <a href={project.url} target="_blank" rel="noreferrer">View repository <ArrowUpRight size={15} /></a>
  </article>)}</div>;
  if (station === 'about') return <div className="panel-copy"><h3>Dveej Kotiya</h3><p>I’m an MSc student based in India, exploring AI and machine learning. I build practical experiences across web, mobile, and local AI.</p><p>I enjoy learning new technologies through hands-on projects.</p></div>;
  if (station === 'skills') return <div className="panel-list">{[
    ['Languages', 'Python, Kotlin, Java, JavaScript, C++'],
    ['AI & development', 'PyTorch, Ollama, OpenCV, Streamlit, React, Flutter, HTML, CSS'],
    ['Tools & data', 'Git, GitHub, VS Code, Android Studio, MongoDB, SQLite'],
  ].map(([title, items]) => <article className="panel-item" key={title}><h3>{title}</h3><p>{items}</p></article>)}</div>;
  return <div className="panel-copy"><h3>Let’s connect</h3><p>Have a project or opportunity in mind? Get in touch.</p>
    <a href="mailto:dveej.professional@gmail.com"><Mail size={16} /> Email Dveej</a>
    <a href="https://github.com/DveejKotiya" target="_blank" rel="noreferrer"><Github size={16} /> GitHub profile <ArrowUpRight size={15} /></a>
  </div>;
}

export function App() {
  const [station, setStation] = useState<Station | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const dock = useRef<HTMLElement>(null);
  const previousStation = useRef<Station | null>(null);

  useEffect(() => {
    if (!station && previousStation.current) {
      dock.current?.querySelector<HTMLButtonElement>(`[data-station="${previousStation.current}"]`)?.focus();
    }
    previousStation.current = station;
  }, [station]);

  function openStation(next: Station) {
    if (next === station) {
      return;
    }
    setStation(next);
  }

  const selected = stations.find(item => item.id === station);
  return <main className={`studio-app${station ? ' monitor-open' : ''}`}>
    {selected && <MonitorDisplay station={selected.id} title={selected.title} onClose={() => setStation(null)} onSelect={openStation} />}
    <header className="studio-header">
      <a className="studio-brand" href="#studio" aria-label="Dveej Kotiya studio"><span>DK</span><strong>Dveej Kotiya</strong></a>
      <div className="studio-online"><i /> Studio online</div>
    </header>

    <section id="studio" className="studio-stage" aria-label="Interactive 3D portfolio studio">
      <div className="studio-intro">
        <p className="studio-kicker"><span /> Interactive portfolio</p>
        <h1>Enter the<br /><em>studio.</em></h1>
        <p className="studio-description">Explore my workspace in 3D. Select an object or use the controls below to discover my projects, background, and skills.</p>
        <blockquote>“Focus &amp; Faith” <cite>— Dveej Kotiya</cite></blockquote>
      </div>
      <div className="studio-canvas">
        <SceneBoundary fallback={<div className="scene-fallback"><CircleHelp size={34} /><h2>3D view unavailable</h2><p>Use the portfolio buttons below to explore.</p></div>}>
          <Suspense fallback={<div className="scene-fallback" role="status">Loading 3D studio…</div>}><StudioScene onSelect={openStation} resetKey={resetKey} active={!station} /></Suspense>
        </SceneBoundary>
      </div>
      {station ? <div className="scene-tools">
        <button className="return-studio" type="button" onClick={() => setStation(null)}><RotateCcw size={16} /> Return to 3D view</button>
      </div> : <div className="scene-tools">
        <span><MousePointer2 size={15} /> Drag to rotate · Scroll to zoom</span>
        <button type="button" onClick={() => setResetKey(key => key + 1)} aria-label="Reset camera view" title="Reset camera view"><RotateCcw size={17} /></button>
      </div>}
    </section>

    <nav ref={dock} className="studio-dock" aria-label="Portfolio stations">
      {stations.map(({ id, title, icon: Icon, hint }) => <button key={id} type="button" data-station={id} aria-pressed={station === id} onClick={() => openStation(id)}>
        <Icon size={19} /><span><strong>{title}</strong><small>{hint}</small></span><ArrowUpRight className="dock-arrow" size={14} />
      </button>)}
    </nav>
    <footer className="studio-footer"><span><Maximize size={13} /> 360° workspace</span><span>© {new Date().getFullYear()} Dveej Kotiya</span></footer>

  </main>;
}

export default App;
