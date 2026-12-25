export type AiProviderMode = 'builtin' | 'ollama' | 'gemini' | 'openai';

export interface AiConfig {
  mode: AiProviderMode;
  ollamaUrl: string;
  ollamaModel: string;
  geminiKey: string;
  geminiModel: string;
  openaiBaseUrl: string;
  openaiKey: string;
  openaiModel: string;
  voiceEnabled: boolean;
}

export interface MemoryEntry {
  id: number;
  text: string;
  createdAt: string;
}

const AI_CONFIG_KEY = 'dveej_ai_config_v1';
const AI_MEMORY_KEY = 'dveej_ai_memory_v1';

export const DEFAULT_AI_CONFIG: AiConfig = {
  mode: 'builtin',
  ollamaUrl: 'http://localhost:11434',
  ollamaModel: 'qwen2.5-coder:latest',
  geminiKey: '',
  geminiModel: 'gemini-2.5-flash',
  openaiBaseUrl: 'https://api.openai.com/v1',
  openaiKey: '',
  openaiModel: 'gpt-4o-mini',
  voiceEnabled: false,
};

export const AI_PROVIDER_LABELS: Record<AiProviderMode, { badge: string; label: string; hint: string }> = {
  builtin: {
    badge: 'DEV AI v5',
    label: 'Built-in Dev AI (Instant)',
    hint: 'Zero-config local coding, architecture, debug, math, memory & full HQ control.',
  },
  ollama: {
    badge: 'OLLAMA',
    label: 'Local Ollama (MyPersonalAI)',
    hint: 'Connect to your own Ollama server (requires OLLAMA_ORIGINS allowed for this site).',
  },
  gemini: {
    badge: 'GEMINI LIVE',
    label: 'Google Gemini API (BYOK)',
    hint: 'Key stays in your browser localStorage only — sent via x-goog-api-key header.',
  },
  openai: {
    badge: 'LLM API',
    label: 'OpenAI-Compatible (BYOK)',
    hint: 'Works with OpenAI, OpenRouter, Groq, or LM Studio endpoints (stored locally).',
  },
};

export function loadAiConfig(): AiConfig {
  try {
    const raw = window.localStorage.getItem(AI_CONFIG_KEY);
    if (!raw) return DEFAULT_AI_CONFIG;
    const parsed = JSON.parse(raw) as Partial<AiConfig>;
    return {
      mode:
        parsed.mode === 'ollama' || parsed.mode === 'gemini' || parsed.mode === 'openai'
          ? parsed.mode
          : 'builtin',
      ollamaUrl: typeof parsed.ollamaUrl === 'string' && parsed.ollamaUrl.trim() ? parsed.ollamaUrl.trim() : DEFAULT_AI_CONFIG.ollamaUrl,
      ollamaModel: typeof parsed.ollamaModel === 'string' && parsed.ollamaModel.trim() ? parsed.ollamaModel.trim() : DEFAULT_AI_CONFIG.ollamaModel,
      geminiKey: typeof parsed.geminiKey === 'string' ? parsed.geminiKey : '',
      geminiModel: typeof parsed.geminiModel === 'string' && parsed.geminiModel.trim() ? parsed.geminiModel.trim() : DEFAULT_AI_CONFIG.geminiModel,
      openaiBaseUrl: typeof parsed.openaiBaseUrl === 'string' && parsed.openaiBaseUrl.trim() ? parsed.openaiBaseUrl.trim() : DEFAULT_AI_CONFIG.openaiBaseUrl,
      openaiKey: typeof parsed.openaiKey === 'string' ? parsed.openaiKey : '',
      openaiModel: typeof parsed.openaiModel === 'string' && parsed.openaiModel.trim() ? parsed.openaiModel.trim() : DEFAULT_AI_CONFIG.openaiModel,
      voiceEnabled: Boolean(parsed.voiceEnabled),
    };
  } catch {
    return DEFAULT_AI_CONFIG;
  }
}

export function saveAiConfig(config: AiConfig): void {
  try {
    window.localStorage.setItem(AI_CONFIG_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota/privacy mode failures
  }
}

export function loadMemories(): MemoryEntry[] {
  try {
    const raw = window.localStorage.getItem(AI_MEMORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is MemoryEntry =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.id === 'number' &&
        typeof item.text === 'string' &&
        typeof item.createdAt === 'string'
    );
  } catch {
    return [];
  }
}

export function saveMemories(entries: MemoryEntry[]): void {
  try {
    window.localStorage.setItem(AI_MEMORY_KEY, JSON.stringify(entries.slice(-30)));
  } catch {
    // Ignore storage quota/privacy mode failures
  }
}
