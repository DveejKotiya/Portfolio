import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  Maximize2,
  Mic,
  MicOff,
  Send,
  Settings2,
  Trash2,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { AI_PROVIDER_LABELS, AiConfig, AiProviderMode, saveMemories } from '../../data/aiConfig';
import { ChatMessage, SUGGESTED_PROMPTS } from '../../data/jarvisChat';
import { AIMessageContent } from './AIMessageContent';

interface DveejAIViewProps {
  messages: ChatMessage[];
  aiConfig: AiConfig;
  aiBusy: boolean;
  memoryCount: number;
  onChangeAiConfig: (next: AiConfig) => void;
  onClearChat: () => void;
  onMemoryCleared: () => void;
  onSendMessage: (text: string) => void;
  onExpandDrawer?: () => void;
  compact?: boolean;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  onresult: ((event: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function DveejAIView({
  messages,
  aiConfig,
  aiBusy,
  memoryCount,
  onChangeAiConfig,
  onClearChat,
  onMemoryCleared,
  onSendMessage,
  onExpandDrawer,
  compact = false,
}: DveejAIViewProps) {
  const [input, setInput] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const voiceSupported = Boolean(getSpeechRecognitionCtor());

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, aiBusy, settingsOpen]);

  useEffect(() => {
    return () => {
      recRef.current?.stop();
      recRef.current = null;
    };
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || aiBusy) return;
    onSendMessage(input);
    setInput('');
  };

  const handleToggleMic = () => {
    if (listening) {
      recRef.current?.stop();
      setListening(false);
      return;
    }
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;
    try {
      const rec = new Ctor();
      rec.lang = 'en-US';
      rec.interimResults = false;
      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim();
        if (transcript) {
          setInput('');
          onSendMessage(transcript);
        }
      };
      rec.onerror = () => setListening(false);
      rec.onend = () => setListening(false);
      recRef.current = rec;
      setListening(true);
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const providerMeta = AI_PROVIDER_LABELS[aiConfig.mode];

  const handleModeChange = (mode: AiProviderMode) => {
    onChangeAiConfig({ ...aiConfig, mode });
  };

  return (
    <div className={`ai-chat-wrap ${compact ? 'ai-chat-laptop' : ''}`}>
      <div className={compact ? 'laptop-chat-header' : 'ai-toolbar'}>
        <div className="ai-toolbar-left">
          <span className="zone-badge">{providerMeta.badge}</span>
          {!compact && memoryCount > 0 && (
            <span className="ai-mem-pill" title="Saved persistent memories">
              {memoryCount} mem
            </span>
          )}
          {compact && <strong>J.A.R.V.I.S. Dev AI</strong>}
        </div>

        <div className="ai-toolbar-actions" onPointerDown={(e) => e.stopPropagation()}>
          <button
            type="button"
            className={`ai-icon-btn ${aiConfig.voiceEnabled ? 'is-active' : ''}`}
            title={aiConfig.voiceEnabled ? 'Mute voice replies' : 'Speak AI replies'}
            aria-label="Toggle voice replies"
            onClick={(e) => {
              e.stopPropagation();
              onChangeAiConfig({ ...aiConfig, voiceEnabled: !aiConfig.voiceEnabled });
            }}
          >
            {aiConfig.voiceEnabled ? <Volume2 size={compact ? 11 : 13} /> : <VolumeX size={compact ? 11 : 13} />}
          </button>

          <button
            type="button"
            className={`ai-icon-btn ${settingsOpen ? 'is-active' : ''}`}
            title="AI Engine Settings (Ollama / Gemini / OpenAI)"
            aria-label="Toggle AI settings"
            onClick={(e) => {
              e.stopPropagation();
              setSettingsOpen((v) => !v);
            }}
          >
            {settingsOpen ? <X size={compact ? 11 : 13} /> : <Settings2 size={compact ? 11 : 13} />}
          </button>

          <button
            type="button"
            className="ai-icon-btn"
            title="Clear chat"
            aria-label="Clear chat"
            onClick={(e) => {
              e.stopPropagation();
              onClearChat();
            }}
          >
            <Trash2 size={compact ? 11 : 13} />
          </button>

          {compact && onExpandDrawer && (
            <button
              type="button"
              className="ai-icon-btn"
              title="Expand full Developer AI console"
              aria-label="Expand AI console"
              onClick={(e) => {
                e.stopPropagation();
                onExpandDrawer();
              }}
            >
              <Maximize2 size={11} />
            </button>
          )}
        </div>
      </div>

      {settingsOpen && (
        <div className="ai-settings-panel" onPointerDown={(e) => e.stopPropagation()}>
          <div className="ai-settings-title">AI Engine &amp; Connectors</div>
          <div className="ai-mode-grid">
            {(['builtin', 'ollama', 'gemini', 'openai'] as AiProviderMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                className={`ai-mode-btn ${aiConfig.mode === mode ? 'is-selected' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  handleModeChange(mode);
                }}
              >
                {AI_PROVIDER_LABELS[mode].badge}
              </button>
            ))}
          </div>
          <p className="ai-settings-hint">{providerMeta.hint}</p>

          {aiConfig.mode === 'ollama' && (
            <div className="ai-settings-fields">
              <label>
                <span>Endpoint</span>
                <input
                  type="text"
                  value={aiConfig.ollamaUrl}
                  onChange={(e) => onChangeAiConfig({ ...aiConfig, ollamaUrl: e.target.value })}
                  placeholder="http://localhost:11434"
                />
              </label>
              <label>
                <span>Model</span>
                <input
                  type="text"
                  value={aiConfig.ollamaModel}
                  onChange={(e) => onChangeAiConfig({ ...aiConfig, ollamaModel: e.target.value })}
                  placeholder="qwen2.5-coder:latest"
                />
              </label>
            </div>
          )}

          {aiConfig.mode === 'gemini' && (
            <div className="ai-settings-fields">
              <label>
                <span>Gemini API Key (local only)</span>
                <input
                  type="password"
                  autoComplete="off"
                  value={aiConfig.geminiKey}
                  onChange={(e) => onChangeAiConfig({ ...aiConfig, geminiKey: e.target.value })}
                  placeholder="AIza..."
                />
              </label>
              <label>
                <span>Model</span>
                <input
                  type="text"
                  value={aiConfig.geminiModel}
                  onChange={(e) => onChangeAiConfig({ ...aiConfig, geminiModel: e.target.value })}
                  placeholder="gemini-2.5-flash"
                />
              </label>
            </div>
          )}

          {aiConfig.mode === 'openai' && (
            <div className="ai-settings-fields">
              <label>
                <span>Base URL</span>
                <input
                  type="text"
                  value={aiConfig.openaiBaseUrl}
                  onChange={(e) => onChangeAiConfig({ ...aiConfig, openaiBaseUrl: e.target.value })}
                  placeholder="https://api.openai.com/v1"
                />
              </label>
              <label>
                <span>API Key (local only)</span>
                <input
                  type="password"
                  autoComplete="off"
                  value={aiConfig.openaiKey}
                  onChange={(e) => onChangeAiConfig({ ...aiConfig, openaiKey: e.target.value })}
                  placeholder="sk-..."
                />
              </label>
              <label>
                <span>Model</span>
                <input
                  type="text"
                  value={aiConfig.openaiModel}
                  onChange={(e) => onChangeAiConfig({ ...aiConfig, openaiModel: e.target.value })}
                  placeholder="gpt-4o-mini"
                />
              </label>
            </div>
          )}

          <div className="ai-settings-footer">
            <span>Long-term memory: {memoryCount} note{memoryCount === 1 ? '' : 's'}</span>
            {memoryCount > 0 && (
              <button
                type="button"
                className="ai-mem-clear"
                onClick={(e) => {
                  e.stopPropagation();
                  saveMemories([]);
                  onMemoryCleared();
                }}
              >
                Clear memory
              </button>
            )}
          </div>
        </div>
      )}

      {!settingsOpen && (
        <>
          <div className="ai-suggestions">
            {(compact ? SUGGESTED_PROMPTS.slice(0, 5) : SUGGESTED_PROMPTS).map((prompt) => (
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
                <div className="ai-msg-meta">
                  <span className="ai-msg-role">
                    {m.role === 'user'
                      ? 'YOU'
                      : m.source && m.source !== 'builtin'
                        ? `J.A.R.V.I.S. · ${m.source.toUpperCase()}`
                        : 'J.A.R.V.I.S.'}
                  </span>
                  {m.timestamp && <span className="ai-msg-time">{m.timestamp}</span>}
                </div>
                <AIMessageContent text={m.text} />
                {m.actions && m.actions.length > 0 && (
                  <div className="ai-action-badges">
                    {m.actions.map((act, idx) => (
                      <span key={`${m.id}-${idx}`} className="ai-action-pill">
                        <Zap size={9} />
                        {act}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {aiBusy && (
              <div className="ai-msg ai-msg-ai">
                <div className="ai-msg-meta">
                  <span className="ai-msg-role">J.A.R.V.I.S. · THINKING</span>
                </div>
                <p>Synthesizing response via {providerMeta.badge}...</p>
              </div>
            )}
          </div>
        </>
      )}

      <form
        className="ai-input-row"
        onSubmit={handleSubmit}
        onPointerDown={(e) => e.stopPropagation()}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={compact ? "/code, /status, play sunflower..." : "Ask dev questions, /code, /arch, or control HQ..."}
          aria-label="Ask J.A.R.V.I.S. Developer AI"
        />
        {voiceSupported && (
          <button
            type="button"
            className={`ai-mic-btn ${listening ? 'is-listening' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              handleToggleMic();
            }}
            title={listening ? 'Stop listening' : 'Voice command'}
            aria-label="Voice input"
          >
            {listening ? <MicOff size={compact ? 11 : 13} /> : <Mic size={compact ? 11 : 13} />}
          </button>
        )}
        <button type="submit" aria-label="Send message" disabled={aiBusy}>
          <Send size={compact ? 12 : 14} />
        </button>
      </form>
    </div>
  );
}
