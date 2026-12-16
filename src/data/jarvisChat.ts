import {
  ABOUT_DATA,
  PORTFOLIO_PROFILE,
  PROJECTS_DATA,
  SKILLS_DATA,
  ZoneId,
} from './portfolio';

export interface ChatMessage {
  id: number;
  role: 'user' | 'ai';
  text: string;
}

export const INITIAL_JARVIS_MESSAGES: ChatMessage[] = [
  {
    id: 1,
    role: 'ai',
    text: "Good evening. I'm J.A.R.V.I.S. (powered by Dveej's MyPersonalAI architecture). Ask me about missions, skills, or control the Dveej HQ lights.",
  },
];

export const SUGGESTED_PROMPTS = [
  'Tell me about MyPersonalAI',
  'What is Dveej studying?',
  'Boost Arc Reactor',
  'Switch Avenger theme',
];

export function generateJarvisReply(
  query: string,
  actions: {
    onSelectZone: (zone: ZoneId) => void;
    onToggleLamp: () => void;
    onCycleTheme: () => void;
  }
): string {
  const q = query.toLowerCase();

  if (q.includes('lamp') || q.includes('light')) {
    actions.onToggleLamp();
    return 'J.A.R.V.I.S.: Toggled the warm Dveej desk & floor lamps.';
  }
  if (
    q.includes('rgb') ||
    q.includes('theme') ||
    q.includes('avenger') ||
    q.includes('hero') ||
    q.includes('arc')
  ) {
    actions.onCycleTheme();
    return 'J.A.R.V.I.S.: Switched the Avenger Hero lighting protocol across the HQ.';
  }
  if (q.includes('mypersonalai') || q.includes('assistant') || q.includes('ollama')) {
    const p = PROJECTS_DATA[1];
    return `${p.title}: ${p.description} Stack: ${p.tags.join(', ')}.`;
  }
  if (q.includes('aquaserve') || q.includes('water') || q.includes('flutter')) {
    const p = PROJECTS_DATA[0];
    return `${p.title}: ${p.description} Stack: ${p.tags.join(', ')}.`;
  }
  if (q.includes('smartbus') || q.includes('bus') || q.includes('face') || q.includes('pytorch')) {
    const p = PROJECTS_DATA[2];
    return `${p.title}: ${p.description} Stack: ${p.tags.join(', ')}.`;
  }
  if (q.includes('project')) {
    return `Dveej has 3 featured builds: 1) AquaServe (Flutter/Kotlin/MongoDB), 2) MyPersonalAI (Python/Ollama/SQLite), and 3) SmartBusFaceRecognition (PyTorch/OpenCV/Streamlit).`;
  }
  if (q.includes('skill') || q.includes('stack') || q.includes('tech')) {
    return `Core stack — Languages: ${SKILLS_DATA.groups[0].items.join(', ')}. AI & Web: ${SKILLS_DATA.groups[1].items.join(', ')}. Tools: ${SKILLS_DATA.groups[2].items.join(', ')}.`;
  }
  if (q.includes('study') || q.includes('msc') || q.includes('who') || q.includes('about')) {
    return `${PORTFOLIO_PROFILE.fullName} is an MSc student based in ${PORTFOLIO_PROFILE.location} focused on AI & Machine Learning. ${ABOUT_DATA.paragraphs[0]}`;
  }
  if (q.includes('contact') || q.includes('email') || q.includes('github') || q.includes('reach')) {
    return `You can reach Dveej at ${PORTFOLIO_PROFILE.email} or explore his code at ${PORTFOLIO_PROFILE.githubUrl}.`;
  }
  if (q.includes('suit') || q.includes('arcade') || q.includes('iron man')) {
    actions.onSelectZone('arcade');
    return 'J.A.R.V.I.S.: Routing telemetry to the Mark-85 Robotics Suit Bay!';
  }

  return `I'm J.A.R.V.I.S. — ask about Dveej's MSc AI & ML work, MyPersonalAI, AquaServe, SmartBusFaceRecognition, his tech stack, or say "toggle lamp" / "switch theme".`;
}
