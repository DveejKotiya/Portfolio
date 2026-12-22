import { ArrowDown, ArrowRight, ArrowUpRight, Github, Mail } from 'lucide-react';
import { AIConsole } from './AIConsole';

const projects = [
  {
    title: 'AquaServe',
    category: 'Mobile application',
    description: 'A digital water delivery concept connecting customers, station owners, and drivers through subscriptions, orders, and wallet features.',
    tags: ['Flutter', 'Kotlin', 'MongoDB'],
    url: 'https://github.com/DveejKotiya/AquaServe-sem-6',
    art: 'water',
  },
  {
    title: 'MyPersonalAI',
    category: 'Local AI assistant',
    description: 'A privacy first personal assistant with voice interaction, long term memory, desktop tools, and a system tray interface.',
    tags: ['Python', 'Ollama', 'SQLite'],
    url: 'https://github.com/DveejKotiya/MyPersonalAI',
    art: 'ai',
  },
  {
    title: 'SmartBusFaceRecognition',
    category: 'Computer vision',
    description: 'A bus entry prototype combining live face recognition, liveness checks, and digital pass and route verification.',
    tags: ['Python', 'PyTorch', 'OpenCV', 'Streamlit'],
    url: 'https://github.com/DveejKotiya/SmartBusFaceRecognition',
    art: 'transit',
  },
] as const;

const skills = [
  { title: 'Languages', items: ['Python', 'Kotlin', 'Java', 'JavaScript', 'C++'] },
  { title: 'AI & development', items: ['PyTorch', 'Ollama', 'OpenCV', 'Streamlit', 'React', 'Flutter', 'HTML', 'CSS'] },
  { title: 'Tools & data', items: ['Git', 'GitHub', 'VS Code', 'Android Studio', 'MongoDB', 'SQLite'] },
];

function HeroArtwork() {
  return (
    <div className="hero-art" aria-hidden="true">
      <svg className="hero-lines" viewBox="0 0 480 420" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id="hero-grid" width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#e7bc78" strokeOpacity=".15" strokeWidth="1" />
          </pattern>
          <radialGradient id="core-glow"><stop stopColor="#fff" /><stop offset=".24" stopColor="#b5f5ff" /><stop offset=".55" stopColor="#39badc" stopOpacity=".7" /><stop offset="1" stopColor="#39badc" stopOpacity="0" /></radialGradient>
          <linearGradient id="core-metal" x2="1" y2="1"><stop stopColor="#ffe0a2" /><stop offset=".45" stopColor="#ad7035" /><stop offset="1" stopColor="#f3c37c" /></linearGradient>
        </defs>
        <rect width="480" height="420" fill="url(#hero-grid)" />
        <g transform="translate(240 210)">
          <circle r="138" fill="url(#core-glow)" opacity=".38" />
          {[103, 112, 126, 145, 164].map(r => <circle key={r} r={r} fill="none" stroke="#d9a665" strokeOpacity=".35" />)}
          {Array.from({ length: 48 }, (_, i) => <path key={i} d={`M 0 -${i % 4 === 0 ? 132 : 137} V -145`} transform={`rotate(${i * 7.5})`} stroke="#e5b570" strokeOpacity={i % 4 === 0 ? '.85' : '.4'} strokeWidth={i % 4 === 0 ? 2 : 1} />)}
          <circle r="98" fill="#160e10" stroke="url(#core-metal)" strokeWidth="7" />
          <circle r="88" fill="none" stroke="#65d9f0" strokeWidth="2" />
          {Array.from({ length: 12 }, (_, i) => <path key={i} d="M -11 -81 L 11 -81 L 8 -65 L -8 -65 Z" transform={`rotate(${i * 30})`} fill="#8beaff" stroke="#d1faff" strokeWidth="1" />)}
          <circle r="60" fill="#183b47" stroke="#baf5ff" strokeWidth="2" />
          <circle r="56" fill="url(#core-glow)" />
          <circle r="36" fill="none" stroke="#e2fcff" strokeWidth="1.5" />
          <circle r="21" fill="#d9fbff" />
        </g>
      </svg>
      <div className="art-top"><span>DK / PORTFOLIO</span><span>CORE 01</span></div>
      <div className="art-bottom"><span>CREATIVE SYSTEMS</span><span>ONLINE</span></div>
    </div>
  );
}

function ProjectArtwork({ type }: { type: typeof projects[number]['art'] }) {
  if (type === 'water') return (
    <svg viewBox="0 0 360 180" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <rect width="360" height="180" fill="#c6e3eb" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d={`M -20 ${55 + i * 12} C 65 ${-5 + i * 12}, 124 ${120 + i * 8}, 210 ${53 + i * 10} S 326 ${15 + i * 12}, 390 ${48 + i * 10}`}
          fill="none" stroke="#397e97" strokeWidth="1.5" opacity={0.35 + i * 0.045} />
      ))}
      <circle cx="272" cy="44" r="19" fill="#e8f4f4" />
    </svg>
  );
  if (type === 'ai') return (
    <svg viewBox="0 0 360 180" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <rect width="360" height="180" fill="#d9d7f0" />
      {Array.from({ length: 12 }, (_, i) => (
        <ellipse key={i} cx="180" cy="90" rx={30 + i * 5} ry="68" transform={`rotate(${i * 15} 180 90)`}
          fill="none" stroke="#6152a4" strokeWidth="1.2" opacity=".72" />
      ))}
      <circle cx="180" cy="90" r="5" fill="#6152a4" />
    </svg>
  );
  return (
    <svg viewBox="0 0 360 180" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <rect width="360" height="180" fill="#e5d8bd" />
      {Array.from({ length: 7 }, (_, i) => (
        <path key={i} d={`M ${35 + i * 26} 180 L ${125 + i * 15} 0`} stroke="#9b6c39" strokeWidth="1.5" fill="none" />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d={`M 68 ${18 + i * 21} H 300`} stroke="#9b6c39" strokeWidth="1" opacity=".5" />
      ))}
      <circle cx="208" cy="83" r="25" fill="#e5d8bd" stroke="#885a2f" strokeWidth="2" />
      <circle cx="208" cy="83" r="9" fill="#885a2f" />
    </svg>
  );
}

export function App() {
  return (
    <>
      <header className="site-header">
        <div className="header-inner wrap">
          <a className="brand" href="#home" aria-label="Dveej Kotiya, home">
            <span className="brand-mark">DK</span><span>Dveej Kotiya</span>
          </a>
          <nav aria-label="Main navigation">
            <a href="#ai-lab">AI lab</a>
            <a href="#work">Work</a>
            <a href="#about">About</a>
            <a href="#skills">Skills</a>
            <a className="nav-contact" href="#contact">Contact <ArrowUpRight size={15} /></a>
          </nav>
        </div>
      </header>

      <main id="home">
        <section className="hero wrap">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-line" /> Developer portfolio</p>
            <h1>Dveej Kotiya<span className="name-dot">.</span></h1>
            <p className="hero-subtitle">Developer & AI enthusiast</p>
            <p className="hero-description">I’m an MSc student exploring AI and machine learning. I build practical digital experiences across web, mobile, and local AI.</p>
            <div className="hero-actions">
              <a className="button button-dark" href="#work">Explore my work <ArrowDown size={17} /></a>
              <a className="button button-light" href="mailto:dveej.professional@gmail.com">Get in touch <ArrowUpRight size={17} /></a>
            </div>
            <p className="hero-location"><span className="location-dot" /> Based in India</p>
            <blockquote className="hero-quote">“I am Iron Man.” <cite>— Tony Stark</cite></blockquote>
          </div>
          <HeroArtwork />
        </section>

        <AIConsole />

        <section id="work" className="section work-section">
          <div className="wrap">
            <div className="section-heading">
              <div><p className="eyebrow">01 / Portfolio</p><h2>Selected projects</h2></div>
              <a className="text-link" href="https://github.com/DveejKotiya" target="_blank" rel="noreferrer">GitHub profile <ArrowUpRight size={16} /></a>
            </div>
            <div className="project-grid">
              {projects.map((project, index) => (
                <article className="project-card" key={project.title}>
                  <div className="project-art"><ProjectArtwork type={project.art} /></div>
                  <div className="project-content">
                    <p className="project-meta"><span>0{index + 1}</span> / {project.category}</p>
                    <h3>{project.title}</h3>
                    <p className="project-description">{project.description}</p>
                    <div className="tags">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
                    <a className="text-link project-link" href={project.url} target="_blank" rel="noreferrer">View repository <ArrowUpRight size={16} /></a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="about" className="section wrap about-section">
          <div className="section-heading"><div><p className="eyebrow">02 / Background</p><h2>About me</h2></div></div>
          <div className="about-grid">
            <div><p className="about-lead">Curious mind.<br />Builder mindset.</p><blockquote className="about-quote">“Sometimes you gotta run before you can walk.” <cite>— Tony Stark</cite></blockquote></div>
            <div className="about-copy">
              <p>I’m an MSc student focused on AI and machine learning. I like learning technologies by applying them to practical projects, from mobile applications to data driven tools.</p>
              <p>My goal is to keep improving as a developer and build things that are genuinely useful.</p>
            </div>
          </div>
        </section>

        <section id="skills" className="section skills-section">
          <div className="wrap">
            <div className="section-heading"><div><p className="eyebrow">03 / Toolkit</p><h2>Skills & technology</h2></div></div>
            <div className="skill-grid">
              {skills.map(group => <div className="skill-group" key={group.title}>
                <h3>{group.title}</h3>
                <div className="tags">{group.items.map(item => <span key={item}>{item}</span>)}</div>
              </div>)}
            </div>
          </div>
        </section>

        <section id="contact" className="section wrap contact-section">
          <div className="contact-panel">
            <p className="eyebrow">04 / Contact</p>
            <h2>Let’s connect.</h2>
            <p>Have a project or opportunity in mind? Send me an email.</p>
            <div className="contact-actions">
              <a className="button button-white" href="mailto:dveej.professional@gmail.com"><Mail size={17} /> Email me <ArrowRight size={17} /></a>
              <a className="contact-github" href="https://github.com/DveejKotiya" target="_blank" rel="noreferrer"><Github size={17} /> GitHub <ArrowUpRight size={15} /></a>
            </div>
          </div>
        </section>
      </main>
      <footer className="site-footer wrap"><span>© {new Date().getFullYear()} Dveej Kotiya</span><a href="#home">Back to top <ArrowUpRight size={14} /></a></footer>
    </>
  );
}

export default App;
