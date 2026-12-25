export interface CodeSnippetEntry {
  key: string;
  aliases: string[];
  title: string;
  summary: string;
  lang: string;
  code: string;
}

export const CODE_SNIPPETS: CodeSnippetEntry[] = [
  {
    key: 'fastapi',
    aliases: ['api', 'backend', 'rest', 'endpoint', 'python api'],
    title: 'FastAPI Async AI Endpoint',
    summary: 'Typed REST endpoint with Pydantic validation and CORS ready for a Vite/React frontend.',
    lang: 'python',
    code: `from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="MyPersonalAI API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    prompt: str
    model: str = "qwen2.5-coder:latest"

@app.post("/api/chat")
async def chat(req: ChatRequest):
    return {"reply": f"Processed '{req.prompt}' with {req.model}"}`,
  },
  {
    key: 'ollama',
    aliases: ['llm', 'local llm', 'qwen', 'llama'],
    title: 'Ollama Local Streaming Client (Python)',
    summary: 'Privacy-first local LLM call matching the MyPersonalAI stack.',
    lang: 'python',
    code: `import requests

def ask_ollama(prompt: str, model: str = "qwen2.5-coder:latest") -> str:
    res = requests.post(
        "http://localhost:11434/api/chat",
        json={
            "model": model,
            "stream": False,
            "messages": [
                {"role": "system", "content": "You are a concise developer AI."},
                {"role": "user", "content": prompt},
            ],
        },
        timeout=60,
    )
    res.raise_for_status()
    return res.json()["message"]["content"]`,
  },
  {
    key: 'pytorch',
    aliases: ['torch', 'ml', 'train', 'neural', 'deep learning', 'model'],
    title: 'PyTorch Clean Training Step',
    summary: 'Minimal GPU-safe training loop with AdamW and gradient clipping.',
    lang: 'python',
    code: `import torch
from torch import nn

device = "cuda" if torch.cuda.is_available() else "cpu"
model = nn.Sequential(nn.Linear(128, 64), nn.GELU(), nn.Linear(64, 10)).to(device)
optimizer = torch.optim.AdamW(model.parameters(), lr=3e-4)
criterion = nn.CrossEntropyLoss()

for x, y in dataloader:
    x, y = x.to(device), y.to(device)
    optimizer.zero_grad(set_to_none=True)
    loss = criterion(model(x), y)
    loss.backward()
    torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
    optimizer.step()`,
  },
  {
    key: 'opencv',
    aliases: ['cv2', 'face', 'camera', 'webcam', 'vision', 'smartbus'],
    title: 'OpenCV Real-Time Frame Loop',
    summary: 'Webcam capture loop with FPS overlay and safe cleanup for CV prototypes.',
    lang: 'python',
    code: `import cv2, time

cap = cv2.VideoCapture(0)
prev = time.time()

while cap.isOpened():
    ok, frame = cap.read()
    if not ok:
        break
    now = time.time()
    fps = 1.0 / max(now - prev, 1e-6)
    prev = now
    cv2.putText(frame, f"FPS: {fps:.1f}", (16, 32),
                cv2.FONT_HERSHEY_SIMPLEX, 0.8, (56, 189, 248), 2)
    cv2.imshow("SmartBus Vision", frame)
    if cv2.waitKey(1) & 0xFF == ord("q"):
        break

cap.release()
cv2.destroyAllWindows()`,
  },
  {
    key: 'sqlite',
    aliases: ['db', 'database', 'memory', 'sql'],
    title: 'SQLite Persistent AI Memory',
    summary: 'Parameterized long-term conversation memory store for local AI agents.',
    lang: 'python',
    code: `import sqlite3

with sqlite3.connect("jarvis_memory.db") as conn:
    conn.execute("""
        CREATE TABLE IF NOT EXISTS memories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            content TEXT NOT NULL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)
    conn.execute("INSERT INTO memories (content) VALUES (?)", ("User prefers Python",))
    rows = conn.execute("SELECT content, created_at FROM memories ORDER BY id DESC LIMIT 5").fetchall()`,
  },
  {
    key: 'rag',
    aliases: ['vector', 'embedding', 'cosine', 'search'],
    title: 'Minimal Cosine Similarity RAG Retrieval',
    summary: 'Fast top-k semantic lookup helper in pure NumPy.',
    lang: 'python',
    code: `import numpy as np

def top_k_cosine(query_vec: np.ndarray, doc_matrix: np.ndarray, k: int = 3):
    q = query_vec / (np.linalg.norm(query_vec) + 1e-8)
    d = doc_matrix / (np.linalg.norm(doc_matrix, axis=1, keepdims=True) + 1e-8)
    scores = d @ q
    idx = np.argsort(scores)[::-1][:k]
    return [(int(i), float(scores[i])) for i in idx]`,
  },
  {
    key: 'react',
    aliases: ['hook', 'usefetch', 'frontend', 'tsx'],
    title: 'Typed React Abort-Safe Fetch Hook',
    summary: 'Prevents race conditions and memory leaks with AbortController.',
    lang: 'typescript',
    code: `import { useEffect, useState } from 'react';

export function useJson<T>(url: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const ac = new AbortController();
    fetch(url, { signal: ac.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(\`HTTP \${r.status}\`))))
      .then((json: T) => setData(json))
      .catch((err: unknown) => {
        if ((err as Error).name !== 'AbortError') setError((err as Error).message);
      });
    return () => ac.abort();
  }, [url]);

  return { data, error };
}`,
  },
  {
    key: 'threejs',
    aliases: ['r3f', '3d', 'webgl', 'canvas', 'shader'],
    title: 'React Three Fiber Animated Mesh',
    summary: 'Frame-rate-independent rotation using delta inside useFrame.',
    lang: 'tsx',
    code: `import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Mesh } from 'three';

export function ArcCore() {
  const ref = useRef<Mesh>(null);
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.8;
  });
  return (
    <mesh ref={ref} castShadow>
      <octahedronGeometry args={[0.45, 0]} />
      <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.6} />
    </mesh>
  );
}`,
  },
  {
    key: 'flutter',
    aliases: ['dart', 'mobile', 'android', 'aquaserve'],
    title: 'Flutter Async Card Widget',
    summary: 'Clean Material 3 status card with action callback.',
    lang: 'dart',
    code: `class OrderCard extends StatelessWidget {
  const OrderCard({super.key, required this.title, required this.onTrack});
  final String title;
  final VoidCallback onTrack;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: ListTile(
        leading: const Icon(Icons.water_drop_outlined),
        title: Text(title),
        trailing: FilledButton(onPressed: onTrack, child: const Text('Track')),
      ),
    );
  }
}`,
  },
  {
    key: 'git',
    aliases: ['github', 'commit', 'branch', 'undo', 'deploy'],
    title: 'Essential Git Safe Workflow',
    summary: 'Branch, verify diff, commit cleanly, and revert safely without force-pushing.',
    lang: 'bash',
    code: `git status -sb
git checkout -b feat/upgrade-ai
git diff --stat
git add -p
git commit -m "Upgrade developer AI assistant"
git push -u origin feat/upgrade-ai
# Safe undo for the last pushed commit:
git revert HEAD`,
  },
  {
    key: 'regex',
    aliases: ['pattern', 'email regex', 'url regex'],
    title: 'Common Developer Regex Patterns',
    summary: 'Handy validated patterns for email, semver, hex color, and HTTPS URLs.',
    lang: 'text',
    code: `Email:     ^[\\w.-]+@[\\w.-]+\\.[a-zA-Z]{2,}$
Hex Color: ^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$
SemVer:    ^\\d+\\.\\d+\\.\\d+(?:-[\\w.-]+)?$
HTTPS URL: ^https:\\/\\/[^\\s/$.?#].[^\\s]*$`,
  },
  {
    key: 'css',
    aliases: ['glass', 'glassmorphism', 'card', 'tailwind', 'style'],
    title: 'Neon Glassmorphism Panel CSS',
    summary: 'Crisp dark translucent card styling matching the Stark HQ HUD.',
    lang: 'css',
    code: `.hud-glass {
  background: rgba(10, 16, 30, 0.78);
  backdrop-filter: blur(18px);
  border: 1px solid rgba(56, 189, 248, 0.35);
  border-radius: 14px;
  box-shadow: inset 0 0 24px rgba(56, 189, 248, 0.12),
              0 12px 36px rgba(0, 0, 0, 0.45);
}`,
  },
  {
    key: 'python',
    aliases: ['py', 'dataclass', 'script', 'cli'],
    title: 'Python Dataclass + Pathlib Template',
    summary: 'Clean modern Python 3.11+ script structure with typed config.',
    lang: 'python',
    code: `from dataclasses import dataclass
from pathlib import Path
import json

@dataclass(slots=True)
class Config:
    model: str = "qwen2.5-coder:latest"
    temperature: float = 0.2

def load_json(path: str) -> dict:
    return json.loads(Path(path).read_text(encoding="utf-8"))`,
  },
];

export const DEBUG_PLAYBOOKS: { keys: string[]; title: string; steps: string[] }[] = [
  {
    keys: ['cors', 'origin', 'blocked by cors'],
    title: 'CORS Error Fix Checklist',
    steps: [
      'Confirm the backend returns `Access-Control-Allow-Origin` matching your exact origin (scheme + host + port).',
      'Handle `OPTIONS` preflight requests with `Access-Control-Allow-Headers` (e.g. `Content-Type`, `Authorization`).',
      'For **Ollama** from a browser site, set `OLLAMA_ORIGINS=*` (or your Vercel URL) and restart Ollama.',
      'For local Vite dev, prefer `server.proxy` in `vite.config.ts` so requests stay same-origin.',
    ],
  },
  {
    keys: ['modulenotfound', 'importerror', 'cannot find module', 'no module named'],
    title: 'Missing Module / Import Resolution',
    steps: [
      'Python: verify your active virtualenv (`which python` / `python -m pip list`), then install in that exact interpreter (`python -m pip install <pkg>`).',
      'Node/TS: verify the package is listed in `package.json`, then run `npm install` inside the repo root.',
      'Check exact **case sensitivity** of file paths — Linux/Vercel builds are case-sensitive even when Windows succeeds!',
    ],
  },
  {
    keys: ['ollama', '11434', 'connection refused'],
    title: 'Ollama Connection Troubleshooting',
    steps: [
      'Ensure Ollama is running (`ollama serve` or check system tray icon).',
      'Verify the model is pulled locally (`ollama list`, then `ollama pull qwen2.5-coder:latest`).',
      'When connecting from HTTPS Vercel -> HTTP `localhost:11434`, allow mixed/local access in browser and set `OLLAMA_ORIGINS` to your domain.',
    ],
  },
  {
    keys: ['webgl', 'three', 'blank canvas', 'white screen', 'context lost'],
    title: 'WebGL / React Three Fiber Blank Screen Fix',
    steps: [
      'Check DevTools Console for shader compile errors or uncaught exceptions inside `useFrame`.',
      'Wrap `<Canvas>` in a React `ErrorBoundary` and `<Suspense>` fallback (already active in Dveej HQ).',
      'Verify container parent has non-zero `width`/`height` (`100vw`/`100vh`) and dispose manual textures/geometries on unmount.',
    ],
  },
  {
    keys: ['typescript', 'ts(', 'typeerror', 'undefined is not'],
    title: 'TypeScript / Runtime Null-Safety Fix',
    steps: [
      'Run `npx tsc -b --noEmit` to inspect the first root error before fixing cascading messages.',
      'Guard nullable values with optional chaining (`obj?.prop`) and nullish coalescing (`?? fallback`).',
      'For `useRef<T>(null)`, check `if (!ref.current) return;` before reading properties.',
    ],
  },
  {
    keys: ['git', 'merge conflict', 'non-fast-forward', 'detached'],
    title: 'Git Conflict / Sync Recovery',
    steps: [
      'Check `git status -sb` first to inspect conflicting files without losing local edits.',
      'Resolve `<<<<<<<` / `=======` / `>>>>>>>` markers, run the build, then `git add` + `git commit`.',
      'For diverged history you intentionally want to keep, use `git pull --rebase origin main`; avoid blind `--force`.',
    ],
  },
  {
    keys: ['mongo', 'mongodb', 'sqlite', 'database'],
    title: 'Database Connection & Query Fix',
    steps: [
      'Confirm DB service/URI is reachable and credentials are read from environment variables (never hardcoded).',
      'Use **parameterized queries** (`?` in SQLite) to avoid syntax errors and SQL injection.',
      'Add indexes on frequently filtered foreign keys or timestamps to avoid full collection/table scans.',
    ],
  },
  {
    keys: ['404', 'not found', 'vercel', 'build failed'],
    title: 'Vercel Build / 404 Checklist',
    steps: [
      'Verify `outputDirectory` in `vercel.json` matches Vite (`dist`) and `npm run build` exits `0` locally.',
      'Check case-sensitive imports and ensure all static assets sit inside `public/` or are ES-imported from `src/`.',
      'Inspect Vercel deployment build logs via the Vercel plugin (`list_deployment_events`) for the exact failing line.',
    ],
  },
];

export const CONCEPT_EXPLAINERS: { keys: string[]; title: string; body: string }[] = [
  {
    keys: ['rag', 'retrieval augmented'],
    title: 'RAG (Retrieval-Augmented Generation)',
    body: '**How it works:** Split docs into chunks -> generate vector embeddings -> store in a vector index -> retrieve top-k relevant chunks per query -> inject into the LLM prompt.\n- **Why it matters:** Reduces hallucinations and lets small/local models answer over fresh private docs without retraining.\n- **Fast stack:** Python + `sentence-transformers` + SQLite/Chroma/pgvector + Ollama or Gemini.',
  },
  {
    keys: ['transformer', 'attention', 'self-attention'],
    title: 'Transformers & Self-Attention',
    body: '**Core idea:** Every token computes **Query (Q), Key (K), and Value (V)** vectors to weigh relevance against every other token in parallel: `softmax(QK^T / sqrt(d_k)) V`.\n- Replaces sequential RNN bottlenecks so GPUs train massively in parallel.\n- Modern LLMs stack decoder-only blocks with RMSNorm, SwiGLU MLPs, and RoPE positional encoding.',
  },
  {
    keys: ['lora', 'qlora', 'fine-tune', 'finetune'],
    title: 'LoRA / QLoRA Fine-Tuning',
    body: '**Why use it:** Freezing base weights and training tiny low-rank adapter matrices (`ΔW = B·A`) cuts VRAM drastically.\n- **QLoRA** quantizes the base model to 4-bit NF4 so you can fine-tune 7B–8B coding models on consumer GPUs.\n- Prefer **RAG** for changing facts; prefer **LoRA** for style, format, or tool-calling behavior.',
  },
  {
    keys: ['embedding', 'vector db', 'vectordb', 'semantic'],
    title: 'Embeddings & Vector Databases',
    body: 'Embeddings map text, code, or images into dense float vectors where **semantic similarity ≈ cosine similarity**.\n- Small sets (<20k chunks): exact NumPy / SQLite dot-product search is instant.\n- Larger sets: HNSW / IVF indexes (pgvector, Qdrant, Chroma, FAISS) give sub-10ms approximate lookup.',
  },
  {
    keys: ['agent', 'tool calling', 'mcp', 'function calling'],
    title: 'AI Agents & Tool Calling (MCP)',
    body: 'An **agent** pairs an LLM reasoning loop with real tools (files, APIs, shell, browser, 3D scene commands):\n1. Observe prompt + system context\n2. Decide whether to reply or call a structured tool\n3. Execute tool, observe result, repeat until done.\n- **MCP (Model Context Protocol)** standardizes how tools expose typed JSON schemas to agents.',
  },
  {
    keys: ['docker', 'container'],
    title: 'Docker Containers',
    body: 'Packages your app, runtime, and system deps into an immutable layered image.\n- Use multi-stage builds to shrink images (build in `node:22`, serve static `dist/` from `nginx:alpine`).\n- Pin versions and never bake `.env` secrets into image layers.',
  },
  {
    keys: ['jwt', 'oauth', 'auth'],
    title: 'JWT vs Session Auth',
    body: '**JWT:** Signed stateless token (`header.payload.signature`). Keep access tokens short-lived (`15m`) and store tokens in `HttpOnly; Secure; SameSite` cookies rather than `localStorage` for web apps.\n- **Sessions:** Server-side store (Redis/DB) — simpler instant revocation when needed.',
  },
  {
    keys: ['rest', 'graphql'],
    title: 'REST vs GraphQL',
    body: '**REST:** Resource URLs + HTTP verbs (`GET/POST/PATCH/DELETE`), effortless HTTP caching, best default for most APIs.\n- **GraphQL:** Single endpoint where clients request exact field shapes — great when many clients need nested relational graphs without over-fetching.',
  },
  {
    keys: ['big-o', 'complexity', 'bigo', 'algorithm'],
    title: 'Big-O Complexity Cheat Sheet',
    body: '- `O(1)` — hash map lookup, array index\n- `O(log n)` — binary search, balanced BST\n- `O(n)` — single pass, two pointers\n- `O(n log n)` — mergesort / quicksort avg / timsort\n- `O(n²)` — nested loops (watch out above `n ≈ 10^4`)',
  },
  {
    keys: ['sql', 'nosql', 'mongodb', 'postgres'],
    title: 'SQL vs NoSQL Selection',
    body: '**SQL (Postgres/SQLite):** Strong relational integrity, joins, ACID transactions — default for ledgers, users, orders (like AquaServe wallets!).\n- **NoSQL (MongoDB):** Flexible nested JSON documents — great for catalogs, logs, or evolving schemas.',
  },
  {
    keys: ['event loop', 'async', 'await', 'promise'],
    title: 'Async/Await & JS Event Loop',
    body: 'JavaScript executes synchronous code on the call stack, drains **microtasks** (`Promise.then`, `await` continuations) completely, then runs the next **macrotask** (`setTimeout`, I/O).\n- Use `Promise.all([...])` to run independent API calls in parallel instead of slow sequential `await` waterfalls!',
  },
  {
    keys: ['ci/cd', 'cicd', 'pipeline'],
    title: 'CI/CD Pipeline',
    body: 'Every push to `main` runs: **lint -> typecheck (`tsc -b`) -> build (`vite build`) -> tests -> deploy**.\n- This portfolio uses GitHub -> Vercel auto-deploy so pushing `main` publishes straight to `https://dveejkotiya-vercel-deploy.vercel.app/`.',
  },
];

export function buildArchitecturePlan(rawIdea: string): string {
  const idea = rawIdea.trim() || 'AI Developer Assistant';
  const q = idea.toLowerCase();

  const isVision = /face|vision|camera|image|video|yolo|opencv|detect/.test(q);
  const isMobile = /mobile|android|flutter|kotlin|ios|app|delivery/.test(q);
  const is3D = /3d|three|webgl|game|room|vr|portfolio/.test(q);
  const isRag = /rag|pdf|doc|chat|assistant|ai|agent|llm|bot/.test(q);

  const client = isMobile
    ? 'Flutter / Kotlin (Material 3, offline cache)'
    : is3D
      ? 'React 18 + TypeScript + Vite + React Three Fiber'
      : 'React 18 + TypeScript + Vite (deployed on Vercel)';

  const backend = isVision
    ? 'Python FastAPI + PyTorch + OpenCV WebSocket frame stream'
    : 'Python FastAPI (async typed REST/SSE streaming) or Vercel Functions';

  const aiLayer = isVision
    ? 'PyTorch / YOLOv8 inference + anti-spoof liveness gate'
    : isRag
      ? 'Ollama (local) / Gemini API + vector chunking + tool-calling router'
      : 'Modular service layer ready to plug in Ollama or Gemini';

  const storage = isMobile
    ? 'MongoDB (flexible docs) + SQLite local offline queue'
    : 'SQLite / Postgres (+ pgvector if adding RAG memory)';

  return [
    `### Architecture Blueprint: ${idea}`,
    `- **Client:** ${client}`,
    `- **Backend / API:** ${backend}`,
    `- **AI Layer:** ${aiLayer}`,
    `- **Storage:** ${storage}`,
    `- **Deploy & Ops:** GitHub -> Vercel CI/CD + env secrets + health check`,
    '',
    '```text',
    'src/',
    '  components/   # UI screens & reusable cards',
    '  services/     # Typed API + AI tool router',
    '  hooks/        # Streaming state & persistence',
    '  data/         # Schemas, prompts & config',
    '```',
    '**MVP Build Order:** 1) Define data schema & core flow -> 2) Ship thin end-to-end slice -> 3) Add AI/tool layer + tests -> 4) Deploy & monitor.',
  ].join('\n');
}
