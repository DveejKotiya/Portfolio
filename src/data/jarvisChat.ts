import {
  ABOUT_DATA,
  AMBIENT_PLAYLIST,
  GitHubStatsSnapshot,
  MusicTrack,
  PORTFOLIO_PROFILE,
  PROJECTS_DATA,
  SKILLS_DATA,
  ZoneId,
} from './portfolio';
import {
  AiConfig,
  MemoryEntry,
  loadMemories,
  saveMemories,
} from './aiConfig';
import {
  CODE_SNIPPETS,
  CONCEPT_EXPLAINERS,
  DEBUG_PLAYBOOKS,
  buildArchitecturePlan,
} from './jarvisKnowledge';
import { ROOM_THEMES, RoomCustomization, RoomTheme, RoomThemeId } from './themes';
import type { FrameFocusId } from '../components/scene/InteractiveGroup';

export interface ChatMessage {
  id: number;
  role: 'user' | 'ai';
  text: string;
  timestamp?: string;
  source?: 'builtin' | 'ollama' | 'gemini' | 'openai' | 'fallback';
  actions?: string[];
}

export interface JarvisHQContext {
  theme: RoomTheme;
  customization: RoomCustomization;
  currentTrack: MusicTrack;
  trackIndex: number;
  isPlayingMusic: boolean;
  musicVolume: number;
  activeZone: ZoneId;
  stats: GitHubStatsSnapshot;
  statsSource: 'snapshot' | 'live-api' | 'fallback';
}

export interface JarvisHQActions {
  onSelectZone: (zone: ZoneId) => void;
  onFocusFrame: (frame: FrameFocusId) => void;
  onSelectProject: (index: number) => void;
  onSetLamp: (on: boolean) => void;
  onToggleLamp: () => void;
  onSetArcBoost: (on: boolean) => void;
  onToggleArc: () => void;
  onSetOrbit: (on: boolean) => void;
  onToggleOrbit: () => void;
  onSetTheme: (themeId: RoomThemeId) => void;
  onCycleTheme: () => void;
  onSetCustomAccent: (hex: string | null) => void;
  onSetFanProfile: (profile: 'silent' | 'gaming' | 'overclock') => void;
  onSetSuitFormation: (mode: 'cycle' | 'exploded' | 'assembled') => void;
  onSetMusicPlaying: (playing: boolean) => void;
  onToggleMusic: () => void;
  onSelectTrack: (index: number) => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onSetVolume: (volume: number) => void;
  onClearChat: () => void;
}

export interface JarvisResult {
  text: string;
  source: NonNullable<ChatMessage['source']>;
  actions: string[];
  clearChat?: boolean;
  memoryCount: number;
}

export const INITIAL_JARVIS_MESSAGES: ChatMessage[] = [
  {
    id: 1,
    role: 'ai',
    source: 'builtin',
    text: "Good evening. **J.A.R.V.I.S. Dev AI v5** is online — upgraded with coding snippets, architecture planning, debugging playbooks, safe math/JSON tools, long-term memory, and full 3D HQ control.\n\nTry `/help`, `/code pytorch`, `/arch rag assistant`, `play sunflower`, or connect **Ollama / Gemini / OpenAI** in Settings.",
  },
];

export const SUGGESTED_PROMPTS = [
  '/status',
  '/code pytorch',
  '/arch rag app',
  '/debug cors',
  'Play Sunflower',
  'Switch to Thor',
  'Overclock fans',
  '/help',
];

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function createTimestamp(): string {
  return nowTimeLabel();
}

// Safe recursive-descent arithmetic evaluator (zero eval / new Function).
function safeEvalMath(input: string): number | null {
  const cleaned = input
    .toLowerCase()
    .replace(/\bpi\b/g, String(Math.PI))
    .replace(/\be\b/g, String(Math.E))
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/,/g, '')
    .trim();

  if (!/^[0-9+\-*/%^().\s]+$/.test(cleaned) || !/[0-9]/.test(cleaned)) {
    return null;
  }

  let pos = 0;
  const skip = () => {
    while (pos < cleaned.length && cleaned[pos] === ' ') pos++;
  };

  const parseExpr = (): number => {
    let left = parseTerm();
    skip();
    while (cleaned[pos] === '+' || cleaned[pos] === '-') {
      const op = cleaned[pos++];
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
      skip();
    }
    return left;
  };

  const parseTerm = (): number => {
    let left = parsePower();
    skip();
    while (cleaned[pos] === '*' || cleaned[pos] === '/' || cleaned[pos] === '%') {
      const op = cleaned[pos++];
      const right = parsePower();
      if (op === '*') left *= right;
      else if (op === '/') {
        if (right === 0) return Number.NaN;
        left /= right;
      } else {
        if (right === 0) return Number.NaN;
        left %= right;
      }
      skip();
    }
    return left;
  };

  const parsePower = (): number => {
    const base = parseUnary();
    skip();
    if (cleaned[pos] === '^') {
      pos++;
      const exp = parsePower();
      return Math.pow(base, exp);
    }
    return base;
  };

  const parseUnary = (): number => {
    skip();
    if (cleaned[pos] === '+') {
      pos++;
      return parseUnary();
    }
    if (cleaned[pos] === '-') {
      pos++;
      return -parseUnary();
    }
    return parsePrimary();
  };

  const parsePrimary = (): number => {
    skip();
    if (cleaned[pos] === '(') {
      pos++;
      const val = parseExpr();
      skip();
      if (cleaned[pos] !== ')') throw new Error('Unmatched paren');
      pos++;
      return val;
    }
    const start = pos;
    let seenDot = false;
    while (pos < cleaned.length) {
      const ch = cleaned[pos];
      if (ch >= '0' && ch <= '9') pos++;
      else if (ch === '.' && !seenDot) {
        seenDot = true;
        pos++;
      } else break;
    }
    if (start === pos) throw new Error('Expected number');
    return Number(cleaned.slice(start, pos));
  };

  try {
    const result = parseExpr();
    skip();
    if (pos !== cleaned.length || !Number.isFinite(result)) return null;
    return Number(result.toPrecision(10));
  } catch {
    return null;
  }
}

function tryUnitConvert(q: string): string | null {
  const m = q.match(/(-?\d+(?:\.\d+)?)\s*(°?c|°?f|km|mi|kg|lb|lbs|gb|mb|kb|b)\s+(?:to|in)\s+(°?c|°?f|km|mi|kg|lb|lbs|gb|mb|kb|b)\b/i);
  if (!m) return null;
  const val = Number(m[1]);
  const from = m[2].toLowerCase().replace('°', '').replace('lbs', 'lb');
  const to = m[3].toLowerCase().replace('°', '').replace('lbs', 'lb');
  if (!Number.isFinite(val)) return null;

  if (from === 'c' && to === 'f') return `${val}°C = **${((val * 9) / 5 + 32).toFixed(2)}°F**`;
  if (from === 'f' && to === 'c') return `${val}°F = **${(((val - 32) * 5) / 9).toFixed(2)}°C**`;
  if (from === 'km' && to === 'mi') return `${val} km = **${(val * 0.621371).toFixed(3)} mi**`;
  if (from === 'mi' && to === 'km') return `${val} mi = **${(val / 0.621371).toFixed(3)} km**`;
  if (from === 'kg' && to === 'lb') return `${val} kg = **${(val * 2.20462).toFixed(3)} lb**`;
  if (from === 'lb' && to === 'kg') return `${val} lb = **${(val / 2.20462).toFixed(3)} kg**`;

  const byteScale: Record<string, number> = { b: 1, kb: 1024, mb: 1024 ** 2, gb: 1024 ** 3 };
  if (from in byteScale && to in byteScale) {
    const out = (val * byteScale[from]) / byteScale[to];
    return `${val} ${from.toUpperCase()} = **${Number(out.toPrecision(6))} ${to.toUpperCase()}**`;
  }
  return null;
}

function addMemory(text: string): MemoryEntry[] {
  const existing = loadMemories();
  const nextId = existing.length ? Math.max(...existing.map((e) => e.id)) + 1 : 1;
  const updated = [
    ...existing,
    { id: nextId, text: text.trim().slice(0, 180), createdAt: new Date().toLocaleDateString() },
  ].slice(-30);
  saveMemories(updated);
  return updated;
}

function formatStatusReport(ctx: JarvisHQContext, memories: MemoryEntry[]): string {
  const totalBytes = Object.values(ctx.stats.languages).reduce((s, b) => s + b, 0) || 1;
  const topLang = Object.entries(ctx.stats.languages).sort((a, b) => b[1] - a[1])[0];
  const topLangLine = topLang ? `${topLang[0]} (${((topLang[1] / totalBytes) * 100).toFixed(1)}%)` : 'N/A';

  return [
    '### HQ Live Telemetry',
    `- **Theme:** ${ctx.theme.name} (${ctx.customization.customAccent ?? ctx.theme.rgbPrimary})`,
    `- **Power & Lights:** Lamps **${ctx.customization.lampOn ? 'ON' : 'OFF'}** · Arc Boost **${ctx.customization.arcReactorBoost ? 'ON' : 'OFF'}** · Fans **${ctx.customization.fanProfile.toUpperCase()}**`,
    `- **Robotics & View:** Suit Mode **${ctx.customization.suitFormation.toUpperCase()}** · Zone **${ctx.activeZone}** · Auto-Orbit **${ctx.customization.autoOrbit ? 'ON' : 'OFF'}**`,
    `- **Audio Deck:** ${ctx.isPlayingMusic ? 'PLAYING' : 'PAUSED'} — **${ctx.currentTrack.title}** (${Math.round(ctx.musicVolume * 100)}%)`,
    `- **GitHub (${ctx.statsSource}):** ${ctx.stats.public_repos} repos · ${ctx.stats.stars} stars · ${ctx.stats.followers} followers · Top lang: **${topLangLine}**`,
    `- **Long-Term Memory:** ${memories.length} saved note${memories.length === 1 ? '' : 's'}`,
  ].join('\n');
}

function matchAndExecuteHQCommands(raw: string, ctx: JarvisHQContext, actions: JarvisHQActions): string[] {
  const q = raw.toLowerCase();
  const executed: string[] = [];

  // Explicit lamp controls
  if (/\b(turn off|disable|dim|kill|shut off)\b.*\b(lamp|light|lights)\b|\b(lamp|lights?)\s+off\b/.test(q)) {
    actions.onSetLamp(false);
    executed.push('Lamp → OFF');
  } else if (/\b(turn on|enable|restore)\b.*\b(lamp|light|lights)\b|\b(lamp|lights?)\s+on\b/.test(q)) {
    actions.onSetLamp(true);
    executed.push('Lamp → ON');
  } else if (/\b(toggle|switch|flip)\b.*\b(lamp|light|lights)\b|\blamp\b/.test(q)) {
    actions.onToggleLamp();
    executed.push(`Lamp → ${ctx.customization.lampOn ? 'OFF' : 'ON'}`);
  }

  // Arc Reactor boost
  if (/\b(disable|turn off|stop|normal)\b.*\barc\b|\barc\b.*\boff\b/.test(q)) {
    actions.onSetArcBoost(false);
    executed.push('Arc Boost → OFF');
  } else if (/\b(boost|overdrive|enable|turn on|max|charge)\b.*\barc\b|\barc reactor\b/.test(q)) {
    actions.onSetArcBoost(true);
    executed.push('Arc Boost → ON');
  }

  // Named Hero themes
  if (/\b(thor|mjolnir|storm)\b/.test(q)) {
    actions.onSetTheme('thor-storm');
    actions.onSetCustomAccent(null);
    executed.push('Theme → Mjolnir');
  } else if (/\b(captain|cap|america|vibranium|shield)\b/.test(q) && /\b(theme|switch|set|mode|color|make|change|activate)\b/.test(q)) {
    actions.onSetTheme('captain-america');
    actions.onSetCustomAccent(null);
    executed.push('Theme → Vibranium');
  } else if (/\b(spider|iron spider|spiderman|spider-man)\b/.test(q) && !/sunflower|barsaat/.test(q)) {
    actions.onSetTheme('iron-spider');
    actions.onSetCustomAccent(null);
    executed.push('Theme → Iron Spider');
  } else if (/\b(mark 85|iron man|mk-85|mk85)\b/.test(q) && /\b(theme|switch|set|mode|color|make|change|activate)\b/.test(q)) {
    actions.onSetTheme('iron-man');
    actions.onSetCustomAccent(null);
    executed.push('Theme → Mark 85');
  } else if (/\b(rgb|theme|avenger|hero)\b/.test(q) && !/\b(explain|what is|how)\b/.test(q)) {
    actions.onCycleTheme();
    executed.push('Theme → Cycled');
  }

  // Custom hex / named accent color
  const hexMatch = q.match(/#([0-9a-f]{6})\b/i);
  if (hexMatch) {
    const hex = `#${hexMatch[1]}`;
    actions.onSetCustomAccent(hex);
    executed.push(`Accent → ${hex}`);
  } else if (/\b(accent|color|glow)\b/.test(q)) {
    const named: [RegExp, string, string][] = [
      [/\bcyan|blue\b/, '#38bdf8', 'Cyan'],
      [/\bred|crimson\b/, '#ef4444', 'Red'],
      [/\bgold|amber|yellow\b/, '#f59e0b', 'Gold'],
      [/\bpurple|violet\b/, '#a78bfa', 'Violet'],
      [/\bgreen|emerald\b/, '#10b981', 'Emerald'],
    ];
    for (const [re, hex, label] of named) {
      if (re.test(q)) {
        actions.onSetCustomAccent(hex);
        executed.push(`Accent → ${label}`);
        break;
      }
    }
  }

  // Fan profile
  if (/\boverclock\b|\bmax fans?\b|\bturbo fans?\b/.test(q)) {
    actions.onSetFanProfile('overclock');
    executed.push('Fans → Overclock');
  } else if (/\bsilent\b.*\bfans?\b|\bquiet fans?\b/.test(q)) {
    actions.onSetFanProfile('silent');
    executed.push('Fans → Silent');
  } else if (/\bgaming\b.*\bfans?\b|\bnormal fans?\b/.test(q)) {
    actions.onSetFanProfile('gaming');
    executed.push('Fans → Gaming');
  }

  // Suit formation mode
  if (/\bexplode|exploded|disassemble|blueprint mode\b/.test(q)) {
    actions.onSetSuitFormation('exploded');
    executed.push('Suit → Exploded CAD');
  } else if (/\bassemble|assembled|build up suit\b/.test(q)) {
    actions.onSetSuitFormation('assembled');
    executed.push('Suit → Assembled');
  } else if (/\bauto loop|cycle suit\b/.test(q)) {
    actions.onSetSuitFormation('cycle');
    executed.push('Suit → Auto Loop');
  }

  // Auto-orbit
  if (/\b(stop|disable|pause)\b.*\borbit\b|\borbit off\b/.test(q)) {
    actions.onSetOrbit(false);
    executed.push('Orbit → OFF');
  } else if (/\b(start|enable|turn on)\b.*\borbit\b|\bspin room\b|\borbit on\b/.test(q)) {
    actions.onSetOrbit(true);
    executed.push('Orbit → ON');
  }

  // Music & Playlist controls
  const trackIdx =
    q.includes('sunflower') ? 0 :
    q.includes('gone') ? 1 :
    q.includes('barsaat') ? 2 : -1;

  if (trackIdx >= 0 && /\b(play|switch|put on|load|song|music|listen|change)\b/.test(q)) {
    actions.onSelectTrack(trackIdx);
    executed.push(`Music → ${AMBIENT_PLAYLIST[trackIdx].title}`);
  } else if (trackIdx >= 0 && q.trim() === AMBIENT_PLAYLIST[trackIdx].title.toLowerCase()) {
    actions.onSelectTrack(trackIdx);
    executed.push(`Music → ${AMBIENT_PLAYLIST[trackIdx].title}`);
  } else if (/\b(next|skip)\b.*\b(song|track|music)\b|^next$/.test(q)) {
    actions.onNextTrack();
    executed.push('Music → Next Track');
  } else if (/\b(prev|previous|back)\b.*\b(song|track|music)\b/.test(q)) {
    actions.onPrevTrack();
    executed.push('Music → Prev Track');
  } else if (/\b(pause|stop)\b.*\b(song|track|music|audio)\b/.test(q)) {
    actions.onSetMusicPlaying(false);
    executed.push('Music → PAUSED');
  } else if (/\b(play|resume|start)\b.*\b(song|track|music|audio)\b/.test(q)) {
    actions.onSetMusicPlaying(true);
    executed.push('Music → PLAYING');
  }

  const volMatch = q.match(/\bvolume\s*(?:to\s*)?(\d{1,3})\s*%?/);
  if (volMatch) {
    const pct = Math.max(0, Math.min(100, Number(volMatch[1])));
    actions.onSetVolume(pct / 100);
    executed.push(`Volume → ${pct}%`);
  } else if (/\bmute\b/.test(q)) {
    actions.onSetVolume(0);
    executed.push('Volume → Muted');
  } else if (/\bunmute\b/.test(q)) {
    actions.onSetVolume(0.6);
    executed.push('Volume → 60%');
  } else if (/\blouder|volume up\b/.test(q)) {
    const next = Math.min(1, Number((ctx.musicVolume + 0.15).toFixed(2)));
    actions.onSetVolume(next);
    executed.push(`Volume → ${Math.round(next * 100)}%`);
  } else if (/\bquieter|volume down|softer\b/.test(q)) {
    const next = Math.max(0, Number((ctx.musicVolume - 0.15).toFixed(2)));
    actions.onSetVolume(next);
    executed.push(`Volume → ${Math.round(next * 100)}%`);
  }

  // Camera navigation to wall frames & stations
  if (/\b(music monitor|wall screen|wall monitor|sounddeck|playlist screen)\b/.test(q)) {
    actions.onFocusFrame('music-wall');
    executed.push('View → Music Wall');
  } else if (/\bfocus and faith|quote frame\b/.test(q)) {
    actions.onFocusFrame('focus-faith-frame');
    executed.push('View → Focus & Faith');
  } else if (/\bmindset frame|great code\b/.test(q)) {
    actions.onFocusFrame('mindset-frame');
    executed.push('View → Mindset Frame');
  } else if (/\borigin frame|about frame\b/.test(q)) {
    actions.onFocusFrame('about-frame');
    executed.push('View → Origin Frame');
  } else if (/\brobotics screen|holo display|mark-85 bay\b/.test(q)) {
    actions.onFocusFrame('robotics-screen');
    executed.push('View → Robotics Screen');
  } else if (/\b(open|show|go to|focus|take me|view|visit|launch)\b/.test(q)) {
    if (/\b(suit bay|arcade|game|snake|robot)\b/.test(q)) {
      actions.onSelectZone('arcade');
      executed.push('Zone → Suit Bay');
    } else if (/\b(overview|lab view|home|room)\b/.test(q)) {
      actions.onSelectZone('overview');
      executed.push('Zone → Lab View');
    } else if (/\b(github|activity|stats)\b/.test(q)) {
      actions.onSelectZone('activity');
      executed.push('Zone → GitHub');
    } else if (/\b(skills?|stack|armory)\b/.test(q)) {
      actions.onSelectZone('skills');
      executed.push('Zone → Tech Stack');
    } else if (/\b(contact|email|tablet)\b/.test(q)) {
      actions.onSelectZone('contact');
      executed.push('Zone → Contact');
    } else if (/\b(about|drafting)\b/.test(q)) {
      actions.onSelectZone('about');
      executed.push('Zone → About');
    } else if (/\baquaserve\b/.test(q)) {
      actions.onSelectProject(0);
      actions.onSelectZone('projects');
      executed.push('Project → AquaServe');
    } else if (/\bmypersonalai\b/.test(q)) {
      actions.onSelectProject(1);
      actions.onSelectZone('projects');
      executed.push('Project → MyPersonalAI');
    } else if (/\bsmartbus\b/.test(q)) {
      actions.onSelectProject(2);
      actions.onSelectZone('projects');
      executed.push('Project → SmartBus AI');
    } else if (/\bprojects?\b/.test(q)) {
      actions.onSelectZone('projects');
      executed.push('Zone → Projects');
    }
  }

  return executed;
}

function findSnippet(query: string) {
  const q = query.toLowerCase().trim();
  if (!q) return null;
  return (
    CODE_SNIPPETS.find((s) => s.key === q || s.aliases.some((a) => a === q)) ??
    CODE_SNIPPETS.find((s) => q.includes(s.key) || s.aliases.some((a) => q.includes(a))) ??
    null
  );
}

function runBuiltinEngine(
  rawQuery: string,
  ctx: JarvisHQContext,
  actions: JarvisHQActions
): JarvisResult {
  const trimmed = rawQuery.trim();
  const q = trimmed.toLowerCase();
  let memories = loadMemories();

  // Explicit slash commands first
  if (q === '/clear') {
    actions.onClearChat();
    return { text: 'Chat history cleared.', source: 'builtin', actions: ['Chat → Cleared'], clearChat: true, memoryCount: memories.length };
  }

  if (q === '/help' || q === 'help' || q === 'commands') {
    return {
      source: 'builtin',
      actions: [],
      memoryCount: memories.length,
      text: [
        '### J.A.R.V.I.S. Developer AI Commands',
        '- `/status` — Live HQ telemetry, audio, theme & GitHub stats',
        '- `/code <topic>` — `python`, `fastapi`, `ollama`, `pytorch`, `opencv`, `sqlite`, `rag`, `react`, `threejs`, `flutter`, `git`, `regex`, `css`',
        '- `/debug <error>` — Playbooks for `cors`, `ollama`, `webgl`, `typescript`, `git`, `mongodb`, `vercel`',
        '- `/explain <concept>` — `rag`, `transformer`, `lora`, `embedding`, `agent`, `mcp`, `docker`, `jwt`, `rest`, `big-o`, `sql`, `cicd`',
        '- `/arch <idea>` — Full system blueprint & folder structure',
        '- `/math <expr>` — Safe calculator (e.g. `/math (25*4)^2`) & unit conversion (`100 c to f`)',
        '- `/json <raw>` — Format & validate JSON payloads',
        '- `/remember <note>` · `/memory` · `/forget` — Persistent browser memory',
        '- **3D HQ Control:** *"play sunflower, switch to thor, overclock fans, turn off lamp"*, *"explode suit"*, *"open music monitor"*, *"volume 70%"*',
      ].join('\n'),
    };
  }

  if (q === '/status' || /\b(status|telemetry|report|diagnostics)\b/.test(q)) {
    return { text: formatStatusReport(ctx, memories), source: 'builtin', actions: ['Telemetry → Read'], memoryCount: memories.length };
  }

  if (q.startsWith('/remember ') || /^remember (?:that )?/i.test(trimmed)) {
    const note = trimmed.replace(/^\/remember\s+|^remember\s+(?:that\s+)?/i, '').trim();
    if (!note) return { text: 'Give me a note to save, e.g. `/remember I prefer FastAPI + SQLite`.', source: 'builtin', actions: [], memoryCount: memories.length };
    memories = addMemory(note);
    return { text: `Saved to long-term memory (**#${memories.length}**): *"${note}"*`, source: 'builtin', actions: ['Memory → Saved'], memoryCount: memories.length };
  }

  const nameMatch = trimmed.match(/^my name is\s+([a-zA-Z0-9 .'-]{2,40})$/i);
  if (nameMatch) {
    const name = nameMatch[1].trim();
    memories = addMemory(`User name: ${name}`);
    return { text: `Nice to meet you, **${name}**. I saved that in persistent memory so I remember you next visit.`, source: 'builtin', actions: [`Memory → ${name}`], memoryCount: memories.length };
  }

  if (q === '/memory' || q === '/memories' || /\b(what do you remember|show memory|my memories|who am i)\b/.test(q)) {
    if (!memories.length) {
      return { text: 'No saved memories yet. Try `/remember I am building a RAG app with Ollama`.', source: 'builtin', actions: [], memoryCount: 0 };
    }
    const list = memories.map((m, idx) => `${idx + 1}. ${m.text} *(${m.createdAt})*`).join('\n');
    return { text: `### Long-Term Memory (${memories.length})\n${list}\n\nRun \`/forget\` to clear all saved notes.`, source: 'builtin', actions: [], memoryCount: memories.length };
  }

  if (q === '/forget' || q === '/clearmemory') {
    saveMemories([]);
    return { text: 'Cleared all saved long-term memories from browser storage.', source: 'builtin', actions: ['Memory → Cleared'], memoryCount: 0 };
  }

  if (q.startsWith('/json ')) {
    const body = trimmed.slice(6).trim();
    try {
      const parsed = JSON.parse(body);
      return {
        source: 'builtin',
        actions: ['JSON → Valid'],
        memoryCount: memories.length,
        text: `Valid JSON formatted:\n\`\`\`json\n${JSON.stringify(parsed, null, 2)}\n\`\`\``,
      };
    } catch (err) {
      return {
        source: 'builtin',
        actions: [],
        memoryCount: memories.length,
        text: `Invalid JSON: \`${(err as Error).message}\`\nCheck quotes, trailing commas, and matching brackets.`,
      };
    }
  }

  if (q.startsWith('/math ') || q.startsWith('/calc ')) {
    const expr = trimmed.replace(/^\/(?:math|calc)\s+/i, '');
    const conv = tryUnitConvert(expr);
    if (conv) return { text: conv, source: 'builtin', actions: ['Unit → Converted'], memoryCount: memories.length };
    const val = safeEvalMath(expr);
    if (val !== null) return { text: `\`${expr}\` = **${val}**`, source: 'builtin', actions: ['Math → Computed'], memoryCount: memories.length };
    return { text: `Couldn't parse math expression \`${expr}\`. Supports \`+ - * / % ^ ( )\`, \`pi\`, and \`e\`.`, source: 'builtin', actions: [], memoryCount: memories.length };
  }

  if (q.startsWith('/code') || /\b(write|generate|give|show|snippet|template|example)\b.*\b(code|script|snippet|hook|loop|api|query|regex)\b/.test(q)) {
    const arg = trimmed.replace(/^\/code\s*/i, '');
    const snippet = findSnippet(arg);
    if (snippet) {
      return {
        source: 'builtin',
        actions: [`Code → ${snippet.key}`],
        memoryCount: memories.length,
        text: `### ${snippet.title}\n${snippet.summary}\n\`\`\`${snippet.lang}\n${snippet.code}\n\`\`\``,
      };
    }
    return {
      source: 'builtin',
      actions: [],
      memoryCount: memories.length,
      text: `Available \`/code\` templates: ${CODE_SNIPPETS.map((s) => `\`${s.key}\``).join(', ')}.\nExample: \`/code pytorch\` or \`/code fastapi\`.`,
    };
  }

  if (q.startsWith('/arch') || q.startsWith('/design ') || /\b(architecture|architect|blueprint|system design)\b/.test(q)) {
    const idea = trimmed.replace(/^\/(?:arch|design)\s*/i, '').replace(/^(?:for|of)\s+/i, '');
    return {
      source: 'builtin',
      actions: ['Architect → Plan'],
      memoryCount: memories.length,
      text: buildArchitecturePlan(idea),
    };
  }

  if (q.startsWith('/debug') || /\b(error|bug|fix|debug|cors|crash|blank screen|not working|conflict)\b/.test(q)) {
    const arg = trimmed.replace(/^\/debug\s*/i, '').toLowerCase();
    const hit = DEBUG_PLAYBOOKS.find((p) => p.keys.some((k) => arg.includes(k) || q.includes(k)));
    if (hit) {
      return {
        source: 'builtin',
        actions: [`Debug → ${hit.keys[0].toUpperCase()}`],
        memoryCount: memories.length,
        text: `### ${hit.title}\n${hit.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}`,
      };
    }
    return {
      source: 'builtin',
      actions: [],
      memoryCount: memories.length,
      text: 'Try `/debug cors`, `/debug ollama`, `/debug webgl`, `/debug typescript`, `/debug modulenotfound`, `/debug git`, `/debug mongodb`, or `/debug vercel`.',
    };
  }

  if (q.startsWith('/explain') || /\b(explain|what is|how does|difference between)\b/.test(q)) {
    const arg = trimmed.replace(/^\/explain\s*/i, '').toLowerCase();
    const hit = CONCEPT_EXPLAINERS.find((e) => e.keys.some((k) => arg.includes(k) || q.includes(k)));
    if (hit) {
      return {
        source: 'builtin',
        actions: [`Explain → ${hit.keys[0].toUpperCase()}`],
        memoryCount: memories.length,
        text: `### ${hit.title}\n${hit.body}`,
      };
    }
  }

  // Natural unit conversion or inline arithmetic check
  const unitResult = tryUnitConvert(trimmed);
  if (unitResult) {
    return { text: unitResult, source: 'builtin', actions: ['Unit → Converted'], memoryCount: memories.length };
  }
  if (/^[0-9+\-*/%^().\s]+$/.test(trimmed) && /[+\-*/%^]/.test(trimmed)) {
    const val = safeEvalMath(trimmed);
    if (val !== null) {
      return { text: `\`${trimmed}\` = **${val}**`, source: 'builtin', actions: ['Math → Computed'], memoryCount: memories.length };
    }
  }

  // Multi-intent HQ control execution
  const executed = matchAndExecuteHQCommands(trimmed, ctx, actions);

  // Portfolio & GitHub knowledge responses
  const infoParts: string[] = [];
  if (/\b(github|stats|repo|stars|followers|languages?)\b/.test(q)) {
    const totalBytes = Object.values(ctx.stats.languages).reduce((s, b) => s + b, 0) || 1;
    const langs = Object.entries(ctx.stats.languages)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([k, v]) => `\`${k}\` ${((v / totalBytes) * 100).toFixed(1)}%`)
      .join(' · ');
    infoParts.push(
      `### GitHub Telemetry (${ctx.statsSource === 'live-api' ? 'Live API' : 'Synced'})\n- **Repos:** ${ctx.stats.public_repos} · **Stars:** ${ctx.stats.stars} · **Followers:** ${ctx.stats.followers} · **Forks:** ${ctx.stats.forks}\n- **Top Languages:** ${langs}\n- Profile: ${PORTFOLIO_PROFILE.githubUrl}`
    );
  }
  if (q.includes('mypersonalai') || (q.includes('ollama') && !q.includes('debug')) || q.includes('assistant')) {
    const p = PROJECTS_DATA[1];
    infoParts.push(`### ${p.title}\n${p.description}\n- **Stack:** ${p.tags.map((t) => `\`${t}\``).join(' ')}\n- **Highlights:** ${p.highlights.join(' · ')}\n- Repo: ${p.repoUrl}`);
  } else if (q.includes('aquaserve') || q.includes('water') || q.includes('flutter')) {
    const p = PROJECTS_DATA[0];
    infoParts.push(`### ${p.title}\n${p.description}\n- **Stack:** ${p.tags.map((t) => `\`${t}\``).join(' ')}\n- Repo: ${p.repoUrl}`);
  } else if (q.includes('smartbus') || q.includes('bus') || q.includes('face') || q.includes('pytorch')) {
    const p = PROJECTS_DATA[2];
    infoParts.push(`### ${p.title}\n${p.description}\n- **Stack:** ${p.tags.map((t) => `\`${t}\``).join(' ')}\n- Repo: ${p.repoUrl}`);
  } else if (/\bprojects?\b/.test(q) && executed.length === 0) {
    infoParts.push(
      '### Featured Projects\n' +
        PROJECTS_DATA.map((p, i) => `${i + 1}. **${p.title}** (${p.tags.join(', ')}) — ${p.repoUrl}`).join('\n')
    );
  }

  if (/\b(skill|stack|tech|tools)\b/.test(q)) {
    infoParts.push(
      `### Tech Armory\n- **Languages:** ${SKILLS_DATA.groups[0].items.join(', ')}\n- **AI & Web:** ${SKILLS_DATA.groups[1].items.join(', ')}\n- **Tools:** ${SKILLS_DATA.groups[2].items.join(', ')}`
    );
  }
  if (/\b(study|msc|who is|about dveej|bio|who are you)\b/.test(q)) {
    infoParts.push(`**${PORTFOLIO_PROFILE.fullName}** is an MSc student in ${PORTFOLIO_PROFILE.location} focused on **AI & Machine Learning**. ${ABOUT_DATA.paragraphs[0]}`);
  }
  if (/\b(contact|email|reach|hire)\b/.test(q)) {
    infoParts.push(`Reach Dveej at **${PORTFOLIO_PROFILE.email}** or GitHub: ${PORTFOLIO_PROFILE.githubUrl}`);
  }

  if (executed.length > 0 && infoParts.length > 0) {
    return {
      text: `Executed **${executed.length}** HQ command${executed.length > 1 ? 's' : ''}.\n\n${infoParts.join('\n\n')}`,
      source: 'builtin',
      actions: executed,
      memoryCount: memories.length,
    };
  }
  if (executed.length > 0) {
    return {
      text: `Done — applied: **${executed.join('**, **')}**.`,
      source: 'builtin',
      actions: executed,
      memoryCount: memories.length,
    };
  }
  if (infoParts.length > 0) {
    return {
      text: infoParts.join('\n\n'),
      source: 'builtin',
      actions: [],
      memoryCount: memories.length,
    };
  }

  // Fallback check if user typed a bare concept or snippet word
  const conceptHit = CONCEPT_EXPLAINERS.find((e) => e.keys.some((k) => q.includes(k)));
  if (conceptHit) {
    return {
      text: `### ${conceptHit.title}\n${conceptHit.body}`,
      source: 'builtin',
      actions: [`Explain → ${conceptHit.keys[0].toUpperCase()}`],
      memoryCount: memories.length,
    };
  }
  const snippetHit = findSnippet(trimmed);
  if (snippetHit) {
    return {
      text: `### ${snippetHit.title}\n${snippetHit.summary}\n\`\`\`${snippetHit.lang}\n${snippetHit.code}\n\`\`\``,
      source: 'builtin',
      actions: [`Code → ${snippetHit.key}`],
      memoryCount: memories.length,
    };
  }

  const memNote = memories.length ? `\n*(Active memory: ${memories.length} note${memories.length > 1 ? 's' : ''} — \`/memory\`)*` : '';
  return {
    source: 'builtin',
    actions: [],
    memoryCount: memories.length,
    text: `I'm ready to help! Try:\n- **Dev AI:** \`/code fastapi\`, \`/arch voice assistant\`, \`/debug cors\`, \`/explain rag\`\n- **HQ Control:** *"play sunflower, switch to thor, overclock fans, turn off lamp"*\n- **Utilities:** \`/math 2^10\`, \`100 c to f\`, \`/json {"ok":true}\`, \`/remember ...\`\n- **Live LLM:** Open **Settings** to connect **Ollama**, **Gemini**, or **OpenAI**.${memNote}`,
  };
}

function buildSystemPrompt(ctx: JarvisHQContext, memories: MemoryEntry[]): string {
  const memBlock = memories.length
    ? memories.map((m) => `- ${m.text}`).join('\n')
    : '- (none saved)';

  return [
    `You are J.A.R.V.I.S. (Dveej Kotiya's MyPersonalAI developer assistant inside his interactive 3D Stark Lab portfolio).`,
    `Be sharp, practical, concise, and helpful for coding, AI/ML, debugging, architecture, and portfolio Q&A. Format code with fenced markdown blocks.`,
    ``,
    `PORTFOLIO CONTEXT:`,
    `- Owner: ${PORTFOLIO_PROFILE.fullName} (MSc AI & ML student, ${PORTFOLIO_PROFILE.location}), Email: ${PORTFOLIO_PROFILE.email}, GitHub: ${PORTFOLIO_PROFILE.githubUrl}`,
    `- Projects: ${PROJECTS_DATA.map((p) => `${p.title} [${p.tags.join(', ')}] (${p.description})`).join(' | ')}`,
    `- Skills: ${SKILLS_DATA.groups.map((g) => `${g.title}: ${g.items.join(', ')}`).join(' | ')}`,
    `- GitHub: ${ctx.stats.public_repos} repos, ${ctx.stats.stars} stars, ${ctx.stats.followers} followers`,
    `- Current HQ: theme=${ctx.customization.themeId} (${ctx.theme.name}), lamp=${ctx.customization.lampOn}, arcBoost=${ctx.customization.arcReactorBoost}, fans=${ctx.customization.fanProfile}, suit=${ctx.customization.suitFormation}, music=${ctx.isPlayingMusic ? 'playing' : 'paused'} "${ctx.currentTrack.title}" vol=${Math.round(ctx.musicVolume * 100)}%, zone=${ctx.activeZone}`,
    `- Saved User Memories:\n${memBlock}`,
    ``,
    `OPTIONAL 3D HQ TOOL TAGS (emit on their own line ONLY when the user wants to control the room):`,
    `[[ACTION:set_lamp:on|off]]  [[ACTION:set_arc:on|off]]  [[ACTION:set_theme:iron-man|captain-america|thor-storm|iron-spider]]`,
    `[[ACTION:set_accent:#rrggbb]]  [[ACTION:set_fan:silent|gaming|overclock]]  [[ACTION:set_suit:cycle|exploded|assembled]]`,
    `[[ACTION:set_orbit:on|off]]  [[ACTION:play_track:0|1|2]] (0=Sunflower,1=Gone Gone Gone,2=Barsaat)  [[ACTION:set_music:play|pause]]`,
    `[[ACTION:set_volume:0-100]]  [[ACTION:set_zone:overview|projects|ai|skills|activity|about|contact|arcade]]  [[ACTION:focus_frame:music-wall|robotics-screen|focus-faith-frame|mindset-frame|about-frame]]`,
    `[[ACTION:remember:<short note>]]`,
  ].join('\n');
}

function parseAndExecuteTags(rawText: string, actions: JarvisHQActions): { cleanText: string; executed: string[]; memoryCount: number } {
  const executed: string[] = [];
  const tagRe = /\[\[ACTION:([a-z_]+):([^\]]+)\]\]/gi;
  let memoryCount = loadMemories().length;

  const cleanText = rawText.replace(tagRe, (_match, rawCmd: string, rawVal: string) => {
    const cmd = rawCmd.toLowerCase();
    const val = rawVal.trim();
    if (cmd === 'set_lamp') {
      const on = val === 'on' || val === 'true';
      actions.onSetLamp(on);
      executed.push(`Lamp → ${on ? 'ON' : 'OFF'}`);
    } else if (cmd === 'set_arc') {
      const on = val === 'on' || val === 'true';
      actions.onSetArcBoost(on);
      executed.push(`Arc Boost → ${on ? 'ON' : 'OFF'}`);
    } else if (cmd === 'set_theme' && val in ROOM_THEMES) {
      actions.onSetTheme(val as RoomThemeId);
      actions.onSetCustomAccent(null);
      executed.push(`Theme → ${ROOM_THEMES[val as RoomThemeId].name}`);
    } else if (cmd === 'set_accent' && /^#[0-9a-f]{6}$/i.test(val)) {
      actions.onSetCustomAccent(val);
      executed.push(`Accent → ${val}`);
    } else if (cmd === 'set_fan' && (val === 'silent' || val === 'gaming' || val === 'overclock')) {
      actions.onSetFanProfile(val);
      executed.push(`Fans → ${val}`);
    } else if (cmd === 'set_suit' && (val === 'cycle' || val === 'exploded' || val === 'assembled')) {
      actions.onSetSuitFormation(val);
      executed.push(`Suit → ${val}`);
    } else if (cmd === 'set_orbit') {
      const on = val === 'on' || val === 'true';
      actions.onSetOrbit(on);
      executed.push(`Orbit → ${on ? 'ON' : 'OFF'}`);
    } else if (cmd === 'play_track') {
      const idx = Number(val);
      if (idx >= 0 && idx < AMBIENT_PLAYLIST.length) {
        actions.onSelectTrack(idx);
        executed.push(`Music → ${AMBIENT_PLAYLIST[idx].title}`);
      }
    } else if (cmd === 'set_music') {
      const playing = val === 'play' || val === 'on';
      actions.onSetMusicPlaying(playing);
      executed.push(`Music → ${playing ? 'PLAYING' : 'PAUSED'}`);
    } else if (cmd === 'set_volume') {
      const pct = Math.max(0, Math.min(100, Number(val)));
      if (Number.isFinite(pct)) {
        actions.onSetVolume(pct / 100);
        executed.push(`Volume → ${Math.round(pct)}%`);
      }
    } else if (cmd === 'set_zone' && ['overview', 'projects', 'ai', 'skills', 'activity', 'about', 'contact', 'arcade'].includes(val)) {
      actions.onSelectZone(val as ZoneId);
      executed.push(`Zone → ${val}`);
    } else if (cmd === 'focus_frame' && ['music-wall', 'robotics-screen', 'focus-faith-frame', 'mindset-frame', 'about-frame'].includes(val)) {
      actions.onFocusFrame(val as FrameFocusId);
      executed.push(`View → ${val}`);
    } else if (cmd === 'remember' && val) {
      memoryCount = addMemory(val).length;
      executed.push('Memory → Saved');
    }
    return '';
  }).trim();

  return { cleanText, executed, memoryCount };
}

async function callOllama(
  config: AiConfig,
  systemPrompt: string,
  history: ChatMessage[],
  userText: string,
  signal: AbortSignal
): Promise<string> {
  const base = config.ollamaUrl.replace(/\/+$/, '');
  const res = await fetch(`${base}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({
      model: config.ollamaModel,
      stream: false,
      messages: [
        { role: 'system', content: systemPrompt },
        ...history.slice(-8).map((m) => ({
          role: m.role === 'user' ? 'user' : 'assistant',
          content: m.text,
        })),
        { role: 'user', content: userText },
      ],
    }),
  });
  if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`);
  const data = (await res.json()) as { message?: { content?: string } };
  const reply = data.message?.content?.trim();
  if (!reply) throw new Error('Empty Ollama response');
  return reply;
}

async function callGemini(
  config: AiConfig,
  systemPrompt: string,
  history: ChatMessage[],
  userText: string,
  signal: AbortSignal
): Promise<string> {
  const model = config.geminiModel.trim() || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': config.geminiKey.trim(),
    },
    signal,
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [
        ...history.slice(-8).map((m) => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.text }],
        })),
        { role: 'user', parts: [{ text: userText }] },
      ],
    }),
  });
  if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const reply = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('').trim();
  if (!reply) throw new Error('Empty Gemini response');
  return reply;
}

async function callOpenAI(
  config: AiConfig,
  systemPrompt: string,
  history: ChatMessage[],
  userText: string,
  signal: AbortSignal
): Promise<string> {
  const base = config.openaiBaseUrl.replace(/\/+$/, '');
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (config.openaiKey.trim()) {
    headers.Authorization = `Bearer ${config.openaiKey.trim()}`;
  }
  const res = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers,
    signal,
    body: JSON.stringify({
      model: config.openaiModel.trim() || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        ...history.slice(-8).map((m) => ({
          role: m.role === 'user' ? 'user' : 'assistant',
          content: m.text,
        })),
        { role: 'user', content: userText },
      ],
    }),
  });
  if (!res.ok) throw new Error(`API HTTP ${res.status}`);
  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const reply = data.choices?.[0]?.message?.content?.trim();
  if (!reply) throw new Error('Empty API response');
  return reply;
}

export async function runJarvisPrompt(
  rawQuery: string,
  history: ChatMessage[],
  config: AiConfig,
  ctx: JarvisHQContext,
  actions: JarvisHQActions
): Promise<JarvisResult> {
  const trimmed = rawQuery.trim();
  // Slash commands always execute instantaneously in the built-in engine.
  if (trimmed.startsWith('/') || config.mode === 'builtin') {
    return runBuiltinEngine(trimmed, ctx, actions);
  }

  const missingKey =
    (config.mode === 'gemini' && !config.geminiKey.trim()) ||
    (config.mode === 'openai' && !config.openaiKey.trim() && !config.openaiBaseUrl.includes('localhost'));

  if (missingKey) {
    const fallback = runBuiltinEngine(trimmed, ctx, actions);
    return {
      ...fallback,
      source: 'fallback',
      text: `*(No API key set for ${config.mode.toUpperCase()} — using Built-in Dev AI)*\n\n${fallback.text}`,
    };
  }

  const memories = loadMemories();
  const systemPrompt = buildSystemPrompt(ctx, memories);
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 30000);

  try {
    const rawReply =
      config.mode === 'ollama'
        ? await callOllama(config, systemPrompt, history, trimmed, controller.signal)
        : config.mode === 'gemini'
          ? await callGemini(config, systemPrompt, history, trimmed, controller.signal)
          : await callOpenAI(config, systemPrompt, history, trimmed, controller.signal);

    const parsed = parseAndExecuteTags(rawReply, actions);
    return {
      text: parsed.cleanText || 'Command executed.',
      source: config.mode,
      actions: parsed.executed,
      memoryCount: parsed.memoryCount,
    };
  } catch (err) {
    const reason = (err as Error).name === 'AbortError' ? 'timeout (30s)' : (err as Error).message;
    const fallback = runBuiltinEngine(trimmed, ctx, actions);
    return {
      ...fallback,
      source: 'fallback',
      text: `*(${config.mode.toUpperCase()} offline: ${reason} — switched to Built-in Dev AI)*\n\n${fallback.text}`,
    };
  } finally {
    window.clearTimeout(timer);
  }
}
