import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowUpRight, Bot, BriefcaseBusiness, CircleHelp, Cpu, Github, GraduationCap, Mail, Maximize, MousePointer2, RotateCcw, UserRound, X } from 'lucide-react';
import type { Station } from './StudioScene';
import { AssistantConsole } from './AssistantConsole';
import { MusicPlayer } from './MusicPlayer';

const StudioScene = lazy(() => import('./StudioScene').then(module => ({ default: module.StudioScene })));

const stations = [
  { id: 'projects', title: 'Projects', icon: BriefcaseBusiness, hint: 'Monitor' },
  { id: 'about', title: 'About', icon: UserRound, hint: 'Chair' },
  { id: 'skills', title: 'Skills', icon: GraduationCap, hint: 'Desk' },
  { id: 'contact', title: 'Contact', icon: Mail, hint: 'Hologram' },
  { id: 'jarvis', title: 'J.A.R.V.I.S.', icon: Bot, hint: 'Assistant' },
  { id: 'ultron', title: 'Ultron', icon: Cpu, hint: 'Assistant' },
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

function MonitorDisplay({ station, title, onClose }: { station: Station; title: string; onClose: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const screen = useRef<HTMLElement>(null);
  useEffect(() => {
    if (screen.current) screen.current.scrollTop = 0;
    heading.current?.focus({ preventScroll: true });
  }, [station]);
  return <section ref={screen} className="monitor-display" aria-labelledby="station-title" onPointerDown={event => event.stopPropagation()} onClick={event => event.stopPropagation()}>
    <div className="screen-toolbar"><span><i /> Studio monitor</span><button type="button" onClick={onClose}><X size={16} /> 3D view</button></div>
    <div className="station-panel">
      <div className="panel-header"><div><p className="studio-kicker"><span /> Studio station</p><h2 ref={heading} tabIndex={-1} id="station-title">{title}</h2></div></div>
      <StationContent station={station} />
    </div>
  </section>;
}

function StationContent({ station }: { station: Station }) {
  if (station === 'jarvis' || station === 'ultron') return <AssistantConsole key={station} mode={station} />;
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
  const display = selected && <MonitorDisplay station={selected.id} title={selected.title} onClose={() => setStation(null)} />;

  return <main className="studio-app">
    <header className="studio-header">
      <a className="studio-brand" href="#studio" aria-label="Dveej Kotiya studio"><span>DK</span><strong>Dveej Kotiya</strong></a>
      <div className="studio-online"><i /> Avengers lab online</div>
    </header>

    <section id="studio" className="studio-stage" aria-label="Interactive 3D portfolio studio">
      <div className="studio-intro">
        <p className="studio-kicker"><span /> Avengers inspired portfolio</p>
        <h1>Avengers<br /><em>lab.</em></h1>
        <p className="studio-description">Explore my 3D command studio, armor display, music, and AI guides. Select a station to discover my work.</p>
        <blockquote>“Focus &amp; Faith” <cite>— Dveej Kotiya</cite></blockquote>
      </div>
      <div className="studio-canvas">
        <SceneBoundary fallback={display ? <div className="monitor-fallback">{display}</div> : <div className="scene-fallback"><CircleHelp size={34} /><h2>3D view unavailable</h2><p>Use the portfolio buttons below to explore.</p></div>}>
          <Suspense fallback={<div className="scene-fallback" role="status">Loading 3D studio…</div>}><StudioScene onSelect={openStation} resetKey={resetKey} station={station} display={display} /></Suspense>
        </SceneBoundary>
      </div>
      {station ? <div className="scene-tools">
        <button className="return-studio" type="button" onClick={() => setStation(null)}><RotateCcw size={16} /> Return to 3D view</button>
      </div> : <div className="scene-tools">
        <span><MousePointer2 size={15} /> Drag to rotate · Scroll to zoom</span>
        <button type="button" onClick={() => setResetKey(key => key + 1)} aria-label="Reset camera view" title="Reset camera view"><RotateCcw size={17} /></button>
      </div>}
    </section>

    <MusicPlayer />
    <nav ref={dock} className="studio-dock" aria-label="Portfolio stations">
      {stations.map(({ id, title, icon: Icon, hint }) => <button key={id} type="button" data-station={id} aria-pressed={station === id} onClick={() => openStation(id)}>
        <Icon size={19} /><span><strong>{title}</strong><small>{hint}</small></span><ArrowUpRight className="dock-arrow" size={14} />
      </button>)}
    </nav>
    <footer className="studio-footer"><span><Maximize size={13} /> 360° workspace</span><span>© {new Date().getFullYear()} Dveej Kotiya</span></footer>

  </main>;
}

export default App;
