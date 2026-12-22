import { useState, type FormEvent } from 'react';
import { ArrowRight, AudioLines, Cpu, Send } from 'lucide-react';
import './ai-console.css';

type Assistant = 'jarvis' | 'ultron';

const assistants = {
  jarvis: {
    name: 'J.A.R.V.I.S.',
    role: 'Portfolio guide',
    greeting: 'Welcome to Dveej’s portfolio. I can introduce his projects, skills, and background. What would you like to explore?',
    prompts: ['Show projects', 'List skills', 'About Dveej'],
  },
  ultron: {
    name: 'Ultron',
    role: 'Alternative perspective',
    greeting: 'Ultron online. Let’s examine the portfolio through a different lens. Ask me about the projects or Dveej’s technology stack.',
    prompts: ['Analyze projects', 'Technology stack', 'Contact Dveej'],
  },
} as const;

function AssistantPortrait({ assistant }: { assistant: Assistant }) {
  return (
    <svg className="assistant-portrait" viewBox="0 0 240 240" aria-hidden="true">
      <g className="portrait-rings" fill="none" stroke="currentColor">
        {[81, 96, 109].map(radius => <circle key={radius} cx="120" cy="120" r={radius} strokeOpacity=".4" />)}
        {Array.from({ length: 36 }, (_, i) => <path key={i} d="M120 12 V20" transform={`rotate(${i * 10} 120 120)`} strokeWidth={i % 3 === 0 ? 2.5 : 1} />)}
      </g>
      {assistant === 'jarvis' ? <g className="portrait-core">
        <circle cx="120" cy="120" r="69" fill="#123542" stroke="currentColor" strokeWidth="2" />
        {Array.from({ length: 12 }, (_, i) => <path key={i} d="M111 58 H129 L126 75 H114 Z" transform={`rotate(${i * 30} 120 120)`} fill="currentColor" />)}
        <circle cx="120" cy="120" r="39" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="120" cy="120" r="25" fill="#a7f0ff" />
        <circle cx="120" cy="120" r="13" fill="#e5fcff" />
      </g> : <g className="portrait-core" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
        <path d="M73 82 L91 57 L120 48 L149 57 L167 82 L157 139 L139 168 L120 179 L101 168 L83 139 Z" fill="#391b22" />
        <path d="M91 57 L105 91 L120 105 L135 91 L149 57 M73 82 L92 105 L101 142 L120 163 L139 142 L148 105 L167 82 M120 105 V163" fill="none" />
        <path d="M86 105 L111 114 L106 122 L91 117 Z M154 105 L129 114 L134 122 L149 117 Z" fill="#ff6a58" />
        <path d="M104 143 L120 150 L136 143 L130 160 L110 160 Z" fill="#6a2930" />
      </g>}
    </svg>
  );
}

function replyTo(input: string, assistant: Assistant) {
  const query = input.toLowerCase();
  if (/project|work|portfolio|aqua|bus/.test(query)) return assistant === 'jarvis'
    ? 'Dveej’s selected projects are AquaServe, MyPersonalAI, and SmartBusFaceRecognition. Visit Selected projects below to explore their repositories.'
    : 'Three projects stand out. AquaServe explores mobile services, MyPersonalAI focuses on a local assistant, and SmartBusFaceRecognition applies computer vision. Their repositories are in Selected projects.';
  if (/skill|tech|stack|language|tool/.test(query)) return 'Dveej works with Python, Kotlin, Java, JavaScript, and C++. His toolkit also includes PyTorch, React, Flutter, OpenCV, and databases. See Skills & technology below for the full list.';
  if (/contact|email|hire|connect/.test(query)) return 'You can reach Dveej at dveej.professional@gmail.com or use the contact links at the bottom of the portfolio.';
  if (/about|dveej|background|study/.test(query)) return 'Dveej Kotiya is an MSc student based in India, focused on AI and machine learning and practical web and mobile projects.';
  return 'I can help with this portfolio’s projects, skills, background, or contact details. Try one of the suggested questions.';
}

export function AIConsole() {
  const [assistant, setAssistant] = useState<Assistant>('jarvis');
  const [message, setMessage] = useState<string>(assistants.jarvis.greeting);
  const [question, setQuestion] = useState('');
  const current = assistants[assistant];

  function selectAssistant(next: Assistant) {
    setAssistant(next);
    setMessage(assistants[next].greeting);
    setQuestion('');
  }

  function ask(text: string) {
    if (!text.trim()) return;
    setMessage(replyTo(text, assistant));
    setQuestion('');
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    ask(question);
  }

  return (
    <section id="ai-lab" className={`section ai-section ${assistant}`}>
      <div className="wrap">
        <div className="section-heading"><div><p className="eyebrow">AI console</p><h2>Choose your assistant</h2></div></div>
        <div className="ai-console">
          <div className="ai-visual">
            <div className="ai-visual-label"><span className="ai-status-dot" /> SYSTEM ONLINE</div>
            <AssistantPortrait assistant={assistant} />
            <div className="ai-identity"><h3>{current.name}</h3><p>{current.role}</p></div>
          </div>
          <div className="ai-interaction">
            <div className="ai-switch" aria-label="Select assistant">
              <button type="button" aria-pressed={assistant === 'jarvis'} onClick={() => selectAssistant('jarvis')}><AudioLines size={17} /> J.A.R.V.I.S.</button>
              <button type="button" aria-pressed={assistant === 'ultron'} onClick={() => selectAssistant('ultron')}><Cpu size={17} /> Ultron</button>
            </div>
            <div className="ai-response" role="status" aria-live="polite"><p className="ai-response-label">{current.name} / RESPONSE</p><p>{message}</p></div>
            <div className="ai-prompts" aria-label="Suggested questions">
              {current.prompts.map(prompt => <button type="button" key={prompt} onClick={() => ask(prompt)}>{prompt} <ArrowRight size={14} /></button>)}
            </div>
            <form className="ai-form" onSubmit={submit}>
              <label className="sr-only" htmlFor="ai-question">Ask about the portfolio</label>
              <input id="ai-question" value={question} onChange={event => setQuestion(event.target.value)} placeholder="Ask about the portfolio…" maxLength={200} />
              <button type="submit" disabled={!question.trim()} aria-label="Send question"><Send size={18} /></button>
            </form>
            <p className="ai-note">Interactive portfolio guide with preset responses.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
