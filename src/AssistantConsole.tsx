import { useState, type FormEvent } from 'react';
import { Send } from 'lucide-react';

export function AssistantConsole({ mode }: { mode: 'jarvis' | 'ultron' }) {
  const jarvis = mode === 'jarvis';
  const [question, setQuestion] = useState('');
  const [reply, setReply] = useState(jarvis ? 'Welcome to the lab. Ask me about Dveej’s projects, skills, or contact details.' : 'Ultron online. Choose a topic and I’ll analyze the portfolio.');

  function ask(text: string) {
    if (!text.trim()) return;
    const query = text.toLowerCase();
    if (/project|work|portfolio/.test(query)) setReply(jarvis ? 'Dveej’s projects include AquaServe, MyPersonalAI, and SmartBusFaceRecognition.' : 'Analysis complete. AquaServe covers mobile services, MyPersonalAI explores local AI, and SmartBusFaceRecognition uses computer vision.');
    else if (/skill|tech|stack|language/.test(query)) setReply('Dveej works with Python, Kotlin, Java, JavaScript, C++, React, Flutter, PyTorch, and OpenCV.');
    else if (/contact|email|hire/.test(query)) setReply('You can reach Dveej at dveej.professional@gmail.com.');
    else if (/about|dveej|background/.test(query)) setReply('Dveej is an MSc student in India focused on AI, machine learning, and practical software projects.');
    else setReply('I can answer questions about projects, skills, background, or contact. Try a topic below.');
    setQuestion('');
  }

  function submit(event: FormEvent) { event.preventDefault(); ask(question); }
  return <div className={`assistant-console ${mode}`}>
    <p className="assistant-status"><i /> {jarvis ? 'J.A.R.V.I.S.' : 'Ultron'} online</p>
    <div className="assistant-reply" role="status" aria-live="polite">{reply}</div>
    <div className="assistant-prompts">{['Projects', 'Skills', 'About Dveej', 'Contact'].map(topic => <button key={topic} type="button" onClick={() => ask(topic)}>{topic}</button>)}</div>
    <form onSubmit={submit}><label className="sr-only" htmlFor="assistant-question">Ask about the portfolio</label>
      <input id="assistant-question" value={question} onChange={event => setQuestion(event.target.value)} placeholder="Ask about the portfolio…" maxLength={200} />
      <button type="submit" disabled={!question.trim()} aria-label="Send question"><Send size={16} /></button>
    </form>
    <small>Local portfolio guide · preset responses</small>
  </div>;
}
