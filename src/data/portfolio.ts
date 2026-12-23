import barsaatAudio from '../../Songs/Banjaare  Barsaat x Spider-Man (Brand New Day Edition) - Sony Music India.mp3';
import goneAudio from '../../Songs/Phillip Phillips - Gone, Gone, Gone (Official Music Video) - PhilPhillipsVEVO.mp3';
import sunflowerAudio from '../../Songs/Post Malone, Swae Lee - Sunflower (Spider-Man Into the Spider-Verse) - PostMaloneVEVO.mp3';

export type ZoneId =
  | 'overview'
  | 'projects'
  | 'ai'
  | 'skills'
  | 'activity'
  | 'about'
  | 'contact'
  | 'arcade';

export interface ProjectItem {
  id: string;
  code: string;
  symbol: string;
  title: string;
  shortLabel: string;
  description: string;
  tags: string[];
  repoUrl: string;
  accentColor: string;
  glowColor: string;
  highlights: string[];
}

export interface SkillGroup {
  title: string;
  subtitle: string;
  items: string[];
}

export interface GitHubStatsSnapshot {
  updated_at?: string;
  public_repos: number;
  followers: number;
  stars: number;
  forks: number;
  languages: Record<string, number>;
}

export const PORTFOLIO_PROFILE = {
  brandPrefix: 'DVE',
  brandAccent: 'EJ',
  brandSuffix: '.DEV',
  fullName: 'Dveej Kotiya',
  eyebrow: 'TRANSMISSION RECEIVED · DEVELOPER ONLINE',
  overline: 'WELCOME TO MY MULTIVERSE',
  headlineTop: 'Building the future,',
  headlineGradient: 'one line at a time.',
  typingPhrases: [
    'an MSc student',
    'a Python developer',
    'a curious problem solver',
    'building intelligent projects',
  ],
  heroDescription:
    "I'm Dveej Kotiya — an MSc student interested in AI & ML who enjoys turning ideas into useful digital experiences. Exploring code, creating projects, and learning something new with every build.",
  location: 'India',
  focusArea: 'AI · ML · DEVELOPMENT',
  motto: 'GREAT CODE, GREAT RESPONSIBILITY',
  email: 'dveej.professional@gmail.com',
  githubUrl: 'https://github.com/DveejKotiya',
  profileReadmeUrl: 'https://github.com/DveejKotiya/DveejKotiya',
  footerNote: 'Designed with curiosity and a little bit of web-slinging energy.',
};

export const ABOUT_DATA = {
  eyebrow: '01 / THE PERSON BEHIND THE CODE',
  heading: 'About me.',
  subtitle: 'Curious mind. Builder mindset.',
  paragraphs: [
    "I'm an MSc student focused on AI and Machine Learning. I like learning technologies by applying them to practical projects — from mobile applications to web experiences and data-driven tools.",
    'My goal is to keep improving as a developer and build things that are genuinely useful.',
  ],
  pillars: [
    {
      index: '01',
      title: 'Learn',
      description: 'Understand the fundamentals.',
    },
    {
      index: '02',
      title: 'Build',
      description: 'Turn concepts into working projects.',
    },
    {
      index: '03',
      title: 'Improve',
      description: 'Iterate, collaborate, and grow.',
    },
  ],
};

export const PROJECTS_DATA: ProjectItem[] = [
  {
    id: 'aquaserve',
    code: 'PROJECT_01',
    symbol: '◈',
    title: 'AquaServe',
    shortLabel: 'AQUA SERVE',
    description:
      'A digital water delivery system concept connecting customers, owners, and delivery drivers through subscriptions, orders, and wallet features.',
    tags: ['Flutter', 'Kotlin', 'MongoDB'],
    repoUrl: 'https://github.com/DveejKotiya/AquaServe-sem-6',
    accentColor: '#38bdf8',
    glowColor: '#0284c7',
    highlights: [
      'Multi-role workflow for customers, station owners, and drivers',
      'Subscription scheduling, order tracking, and in-app wallet ledger',
    ],
  },
  {
    id: 'mypersonalai',
    code: 'PROJECT_02',
    symbol: '✧',
    title: 'MyPersonalAI',
    shortLabel: 'MY PERSONAL AI',
    description:
      'A local, privacy-first personal AI assistant with voice interaction, long-term memory, desktop tools, and a system tray experience.',
    tags: ['Python', 'Ollama', 'SQLite'],
    repoUrl: 'https://github.com/DveejKotiya/MyPersonalAI',
    accentColor: '#ef4444',
    glowColor: '#b91c1c',
    highlights: [
      '100% local LLM inference powered by Ollama with SQLite memory',
      'Voice command pipeline, desktop automation tools, and tray control',
    ],
  },
  {
    id: 'smartbus',
    code: 'PROJECT_03',
    symbol: '▥',
    title: 'SmartBusFaceRecognition',
    shortLabel: 'SMART BUS AI',
    description:
      'An AI-powered bus entry prototype that combines live face recognition, liveness checks, and digital bus-pass and route verification.',
    tags: ['Python', 'PyTorch', 'OpenCV', 'Streamlit'],
    repoUrl: 'https://github.com/DveejKotiya/SmartBusFaceRecognition',
    accentColor: '#a78bfa',
    glowColor: '#6d28d9',
    highlights: [
      'Real-time camera face matching with anti-spoof liveness validation',
      'Automated transit pass status & route verification dashboard',
    ],
  },
];

export const SKILLS_DATA: {
  eyebrow: string;
  heading: string;
  groups: SkillGroup[];
  note: string;
  rigSpecs: { label: string; value: string }[];
} = {
  eyebrow: '03 / DVEEJ PROGRAMMING ARMORY',
  heading: 'Skills & technology.',
  groups: [
    {
      title: 'Programming',
      subtitle: 'Core languages for AI, mobile & backend systems',
      items: ['Python', 'Kotlin', 'Java', 'JavaScript', 'C++'],
    },
    {
      title: 'AI, Robotics & Web Stack',
      subtitle: 'ML pipelines, computer vision & 3D interfaces',
      items: ['PyTorch', 'Ollama', 'OpenCV', 'Streamlit', 'HTML', 'CSS', 'Bootstrap', 'React', 'Three.js'],
    },
    {
      title: 'Tools & Platforms',
      subtitle: 'Engineering workbench & databases',
      items: ['Git', 'GitHub', 'VS Code', 'Android Studio', 'MongoDB', 'SQLite', 'Flutter'],
    },
  ],
  note: "This list reflects technologies I've worked with across AI assistants, computer vision, mobile apps, and 3D web labs.",
  rigSpecs: [
    { label: 'LAB OS', value: 'J.A.R.V.I.S. // DVEEJ DEV v4.2' },
    { label: 'PRIMARY FOCUS', value: 'AI / ML · Local LLMs · Vision' },
    { label: 'CODE ARRAY', value: '34" Curved IDE + MacBook + 27" Vertical' },
    { label: 'POWER CORE', value: 'Arc Reactor + Robotics Lab Bay' },
  ],
};

export const FALLBACK_GITHUB_STATS: GitHubStatsSnapshot = {
  updated_at: '2026-12-15T13:58:41.314Z',
  public_repos: 7,
  followers: 4,
  stars: 15,
  forks: 0,
  languages: {
    Python: 872825,
    JavaScript: 54919,
    HTML: 10748,
    'C++': 10060,
  },
};

export interface ZoneMeta {
  id: ZoneId;
  badge: string;
  label: string;
  icon: string;
  objectName: string;
  title: string;
  shortcut: string;
}

export const ZONES: Record<ZoneId, ZoneMeta> = {
  overview: {
    id: 'overview',
    badge: 'DVEEJ LAB / OVERVIEW',
    label: 'Lab View',
    icon: '⚛️',
    objectName: 'Dveej AI & Robotics Lab',
    title: 'Dveej Kotiya — Dveej Lab',
    shortcut: '1',
  },
  projects: {
    id: 'projects',
    badge: 'CODE WORKBENCH / 02',
    label: 'Projects',
    icon: '💻',
    objectName: 'Dveej IDE Monitor Array',
    title: 'AI & Software Projects',
    shortcut: '2',
  },
  ai: {
    id: 'ai',
    badge: 'J.A.R.V.I.S. // CODE AI',
    label: 'J.A.R.V.I.S.',
    icon: '🧠',
    objectName: 'MacBook & Holo Blueprint',
    title: 'J.A.R.V.I.S. Programming AI',
    shortcut: '3',
  },
  skills: {
    id: 'skills',
    badge: 'TECH ARMORY / STACK',
    label: 'Tech Stack',
    icon: '🔧',
    objectName: 'Dveej Armory & AI Rig',
    title: 'Programming Stack & Rig',
    shortcut: '4',
  },
  activity: {
    id: 'activity',
    badge: 'GITHUB TELEMETRY',
    label: 'GitHub',
    icon: '📡',
    objectName: 'Wall Telemetry Matrix',
    title: 'Live GitHub Activity',
    shortcut: '5',
  },
  about: {
    id: 'about',
    badge: 'ORIGIN DOSSIER / 01',
    label: 'About',
    icon: '🧬',
    objectName: 'Lab Wall & Shield',
    title: 'About Dveej Kotiya',
    shortcut: '6',
  },
  contact: {
    id: 'contact',
    badge: 'LAB COMMS / UPLINK',
    label: 'Contact',
    icon: '📲',
    objectName: 'Lab Diagnostic Table',
    title: 'Dveej Comms Uplink',
    shortcut: '7',
  },
  arcade: {
    id: 'arcade',
    badge: 'MARK-85 ROBOTICS BAY',
    label: 'Suit Bay',
    icon: '🤖',
    objectName: 'Iron Man Armor Bay',
    title: 'Iron Man Robot & Sim',
    shortcut: '8',
  },
};

export const DOCK_ZONES: ZoneId[] = [
  'overview',
  'projects',
  'ai',
  'skills',
  'activity',
  'about',
  'contact',
  'arcade',
];

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  accentColor: string;
  glowColor: string;
  audioUrl: string;
}

export const AMBIENT_PLAYLIST: MusicTrack[] = [
  {
    id: 'sunflower',
    title: 'Sunflower',
    artist: 'Post Malone & Swae Lee',
    accentColor: '#38bdf8',
    glowColor: 'rgba(56, 189, 248, 0.45)',
    audioUrl: sunflowerAudio,
  },
  {
    id: 'gone-gone-gone',
    title: 'Gone, Gone, Gone',
    artist: 'Phillip Phillips',
    accentColor: '#f59e0b',
    glowColor: 'rgba(245, 158, 11, 0.45)',
    audioUrl: goneAudio,
  },
  {
    id: 'barsaat',
    title: 'Barsaat',
    artist: 'Banjaare · Spider-Man: Brand New Day',
    accentColor: '#a78bfa',
    glowColor: 'rgba(167, 139, 250, 0.45)',
    audioUrl: barsaatAudio,
  },
];
