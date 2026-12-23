import { FormEvent, useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import { ChatMessage, SUGGESTED_PROMPTS } from '../../data/jarvisChat';

interface DveejAIViewProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  compact?: boolean;
}

export function DveejAIView({ messages, onSendMessage, compact = false }: DveejAIViewProps) {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    onSendMessage(input);
    setInput('');
  };

  return (
    <div className={`ai-chat-wrap ${compact ? 'ai-chat-laptop' : ''}`}>
      {compact ? (
        <div className="laptop-chat-header">
          <span className="zone-badge">J.A.R.V.I.S. // CODE AI</span>
          <strong>J.A.R.V.I.S. Programming AI</strong>
        </div>
      ) : (
        <div className="pane-hint-box">
          <span className="pane-hint-icon">🤖</span>
          <span>Live synced directly with the 3D Dveej MacBook screen on the desk.</span>
        </div>
      )}

      <div className="ai-suggestions">
        {SUGGESTED_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            className="ai-chip"
            onClick={(e) => {
              e.stopPropagation();
              onSendMessage(prompt);
            }}
          >
            {prompt}
          </button>
        ))}
      </div>

      <div className="ai-messages" ref={scrollRef}>
        {messages.map((m) => (
          <div key={m.id} className={`ai-msg ai-msg-${m.role}`}>
            <span className="ai-msg-role">{m.role === 'user' ? 'YOU' : 'DVEEJ AI'}</span>
            <p>{m.text}</p>
          </div>
        ))}
      </div>

      <form
        className="ai-input-row"
        onSubmit={handleSubmit}
        onPointerDown={(e) => e.stopPropagation()}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about projects, skills, or say 'rgb'..."
          aria-label="Ask Dveej AI"
        />
        <button type="submit" aria-label="Send message">
          <Send size={compact ? 12 : 14} />
        </button>
      </form>
    </div>
  );
}
