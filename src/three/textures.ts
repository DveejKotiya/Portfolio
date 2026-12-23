import * as THREE from 'three';
import { GitHubStatsSnapshot, PROJECTS_DATA } from '../data/portfolio';
import { ChatMessage } from '../data/jarvisChat';

export interface PBRMapSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  const compactTexture = typeof window !== 'undefined' &&
    (window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 760);
  const scale = compactTexture ? 0.5 : 1;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext('2d')!;
  if (scale !== 1) ctx.scale(scale, scale);
  return [canvas, ctx];
}

function toTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = typeof window !== 'undefined' &&
    (window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 760) ? 2 : 4;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export function createWoodFloorPBR(): PBRMapSet {
  const [cCanvas, cCtx] = makeCanvas(1024, 1024);
  const [bCanvas, bCtx] = makeCanvas(1024, 1024);
  const [rCanvas, rCtx] = makeCanvas(1024, 1024);

  cCtx.fillStyle = '#2d1e17';
  cCtx.fillRect(0, 0, 1024, 1024);
  bCtx.fillStyle = '#888888';
  bCtx.fillRect(0, 0, 1024, 1024);
  rCtx.fillStyle = '#9e9e9e';
  rCtx.fillRect(0, 0, 1024, 1024);

  const cols = 5;
  const rows = 10;
  const pw = 1024 / cols;
  const ph = 1024 / rows;

  for (let col = 0; col < cols; col++) {
    const offset = (col % 2) * (ph * 0.5);
    for (let row = -1; row <= rows; row++) {
      const x = col * pw;
      const y = row * ph + offset;
      const tone = ((col * 17 + row * 29) % 7) * 4;
      cCtx.fillStyle = `rgb(${54 + tone}, ${36 + Math.floor(tone * 0.7)}, ${26 + Math.floor(tone * 0.5)})`;
      cCtx.fillRect(x + 2, y + 2, pw - 4, ph - 4);

      // Groove seam in bump & higher roughness in seams
      bCtx.fillStyle = '#1d1d1d';
      bCtx.fillRect(x, y, pw, 3);
      bCtx.fillRect(x, y, 3, ph);
      rCtx.fillStyle = '#dcdcdc';
      rCtx.fillRect(x, y, pw, 3);
      rCtx.fillRect(x, y, 3, ph);

      // Organic plank grain streaks
      const grainRough = 128 + ((col * 13 + row * 7) % 35);
      rCtx.fillStyle = `rgb(${grainRough},${grainRough},${grainRough})`;
      rCtx.fillRect(x + 3, y + 3, pw - 6, ph - 6);

      for (let g = 0; g < 16; g++) {
        const gx = x + 8 + ((g * 19 + col * 11 + row * 5) % (pw - 16));
        cCtx.strokeStyle = g % 2 === 0 ? 'rgba(20,12,8,0.28)' : 'rgba(98,66,46,0.14)';
        cCtx.lineWidth = 1.2 + (g % 2) * 0.6;
        cCtx.beginPath();
        cCtx.moveTo(gx, y + 3);
        cCtx.bezierCurveTo(gx + 5, y + ph * 0.35, gx - 5, y + ph * 0.7, gx + 1, y + ph - 3);
        cCtx.stroke();

        bCtx.strokeStyle = 'rgba(95,95,95,0.45)';
        bCtx.lineWidth = 1;
        bCtx.beginPath();
        bCtx.moveTo(gx, y + 3);
        bCtx.lineTo(gx + 1, y + ph - 3);
        bCtx.stroke();
      }
    }
  }

  // Subtle baked ambient-occlusion gradient toward back & left cutaway walls
  const aoTop = cCtx.createLinearGradient(0, 0, 0, 260);
  aoTop.addColorStop(0, 'rgba(0,0,0,0.45)');
  aoTop.addColorStop(1, 'rgba(0,0,0,0)');
  cCtx.fillStyle = aoTop;
  cCtx.fillRect(0, 0, 1024, 260);

  const aoLeft = cCtx.createLinearGradient(0, 0, 260, 0);
  aoLeft.addColorStop(0, 'rgba(0,0,0,0.42)');
  aoLeft.addColorStop(1, 'rgba(0,0,0,0)');
  cCtx.fillStyle = aoLeft;
  cCtx.fillRect(0, 0, 260, 1024);

  return {
    map: toTexture(cCanvas, true),
    bumpMap: toTexture(bCanvas, false),
    roughnessMap: toTexture(rCanvas, false),
  };
}

export function createDeskWoodPBR(): PBRMapSet {
  const [cCanvas, cCtx] = makeCanvas(1024, 512);
  const [bCanvas, bCtx] = makeCanvas(1024, 512);
  const [rCanvas, rCtx] = makeCanvas(1024, 512);

  // Dark matte walnut-carbon gaming desk surface
  const grad = cCtx.createLinearGradient(0, 0, 1024, 512);
  grad.addColorStop(0, '#271b18');
  grad.addColorStop(0.5, '#32221e');
  grad.addColorStop(1, '#211715');
  cCtx.fillStyle = grad;
  cCtx.fillRect(0, 0, 1024, 512);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 1024, 512);
  rCtx.fillStyle = '#6c6c6c';
  rCtx.fillRect(0, 0, 1024, 512);

  for (let i = 0; i < 140; i++) {
    const y = (i / 140) * 512;
    cCtx.strokeStyle = i % 3 === 0 ? 'rgba(12, 8, 8, 0.42)' : 'rgba(95, 65, 52, 0.14)';
    cCtx.lineWidth = 1 + (i % 3);
    cCtx.beginPath();
    cCtx.moveTo(0, y);
    cCtx.bezierCurveTo(320, y + Math.sin(i * 0.4) * 8, 710, y - Math.cos(i * 0.4) * 8, 1024, y);
    cCtx.stroke();

    bCtx.strokeStyle = i % 2 === 0 ? 'rgba(105,105,105,0.45)' : 'rgba(155,155,155,0.45)';
    bCtx.lineWidth = 1.1;
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.lineTo(1024, y + Math.sin(i) * 2);
    bCtx.stroke();
  }

  return {
    map: toTexture(cCanvas, true),
    bumpMap: toTexture(bCanvas, false),
    roughnessMap: toTexture(rCanvas, false),
  };
}

export function createWallPlasterPBR(baseHex = '#1d1924'): PBRMapSet {
  const [cCanvas, cCtx] = makeCanvas(512, 512);
  const [bCanvas, bCtx] = makeCanvas(512, 512);
  const [rCanvas, rCtx] = makeCanvas(512, 512);

  cCtx.fillStyle = baseHex;
  cCtx.fillRect(0, 0, 512, 512);

  // Soft baked vertical corner AO (darker near floor)
  const aoFloor = cCtx.createLinearGradient(0, 340, 0, 512);
  aoFloor.addColorStop(0, 'rgba(0,0,0,0)');
  aoFloor.addColorStop(1, 'rgba(0,0,0,0.42)');
  cCtx.fillStyle = aoFloor;
  cCtx.fillRect(0, 340, 512, 172);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 512, 512);
  rCtx.fillStyle = '#d4d4d4';
  rCtx.fillRect(0, 0, 512, 512);

  // Fine plaster stipple
  for (let i = 0; i < 2400; i++) {
    const x = (i * 173 + 19) % 512;
    const y = (i * 251 + 47) % 512;
    const shade = (i % 5) * 14 + 100;
    bCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
    bCtx.fillRect(x, y, 2, 2);
    if (i % 4 === 0) {
      cCtx.fillStyle = 'rgba(255,255,255,0.015)';
      cCtx.fillRect(x, y, 2, 2);
    }
  }

  return {
    map: toTexture(cCanvas, true),
    bumpMap: toTexture(bCanvas, false, 2, 2),
    roughnessMap: toTexture(rCanvas, false, 2, 2),
  };
}

export function createRugPBR(accent = '#ff6b4a', secondary = '#38bdf8'): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const [cCanvas, cCtx] = makeCanvas(1024, 768);
  const [bCanvas, bCtx] = makeCanvas(1024, 768);

  cCtx.fillStyle = '#201c28';
  cCtx.fillRect(0, 0, 1024, 768);
  bCtx.fillStyle = '#707070';
  bCtx.fillRect(0, 0, 1024, 768);

  // Woven knit loops
  for (let y = 0; y < 768; y += 5) {
    for (let x = 0; x < 1024; x += 10) {
      const alt = ((x + y) % 10 === 0);
      cCtx.fillStyle = alt ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.14)';
      cCtx.fillRect(x, y, 7, 3);
      bCtx.fillStyle = alt ? '#b8b8b8' : '#4a4a4a';
      bCtx.fillRect(x, y, 7, 3);
    }
  }

  // Sleek dark cyber-hex gamer rug lines
  cCtx.strokeStyle = '#2d293a';
  cCtx.lineWidth = 20;
  cCtx.strokeRect(28, 28, 968, 712);

  cCtx.strokeStyle = accent;
  cCtx.globalAlpha = 0.65;
  cCtx.lineWidth = 5;
  cCtx.strokeRect(58, 58, 908, 652);

  cCtx.strokeStyle = secondary;
  cCtx.globalAlpha = 0.38;
  cCtx.lineWidth = 2.5;
  cCtx.strokeRect(82, 82, 860, 604);

  // Subtle circuit / gamer hex grid lines in center
  cCtx.globalAlpha = 0.22;
  cCtx.strokeStyle = secondary;
  cCtx.lineWidth = 2;
  for (let gx = 160; gx <= 864; gx += 120) {
    cCtx.beginPath();
    cCtx.moveTo(gx, 120);
    cCtx.lineTo(gx, 648);
    cCtx.stroke();
  }
  cCtx.strokeStyle = accent;
  cCtx.lineWidth = 4;
  cCtx.beginPath();
  cCtx.moveTo(512, 130);
  cCtx.lineTo(830, 384);
  cCtx.lineTo(512, 638);
  cCtx.lineTo(194, 384);
  cCtx.closePath();
  cCtx.stroke();
  cCtx.globalAlpha = 1;

  return {
    map: toTexture(cCanvas, true),
    bumpMap: toTexture(bCanvas, false),
  };
}

export function createChairLeatherPBR(): PBRMapSet {
  const [colorCanvas, colorCtx] = makeCanvas(512, 512);
  const [bumpCanvas, bumpCtx] = makeCanvas(512, 512);
  const [roughCanvas, roughCtx] = makeCanvas(512, 512);
  colorCtx.fillStyle = '#25272c';
  colorCtx.fillRect(0, 0, 512, 512);
  bumpCtx.fillStyle = '#808080';
  bumpCtx.fillRect(0, 0, 512, 512);
  roughCtx.fillStyle = '#b0b0b0';
  roughCtx.fillRect(0, 0, 512, 512);

  // Fine, irregular leather grain with shallow staggered upholstery perforations.
  for (let y = 0; y < 512; y += 8) {
    for (let x = 0; x < 512; x += 8) {
      const seed = (x * 73 + y * 151 + x * y * 7) % 97;
      const tone = 31 + (seed % 11);
      colorCtx.fillStyle = `rgba(${tone},${tone + 1},${tone + 3},0.32)`;
      colorCtx.beginPath();
      colorCtx.ellipse(x + (seed % 5), y + ((seed * 3) % 5), 1.1 + (seed % 3) * 0.22, 0.7, seed * 0.09, 0, Math.PI * 2);
      colorCtx.fill();
      const bump = 112 + (seed % 35);
      bumpCtx.fillStyle = `rgb(${bump},${bump},${bump})`;
      bumpCtx.fillRect(x + (seed % 4), y + ((seed * 3) % 4), 2, 2);
      roughCtx.fillStyle = `rgb(${164 + seed % 35},${164 + seed % 35},${164 + seed % 35})`;
      roughCtx.fillRect(x, y, 8, 8);
    }
  }
  for (let y = 14; y < 512; y += 24) {
    for (let x = 14 + ((y / 24) % 2) * 12; x < 512; x += 24) {
      colorCtx.fillStyle = 'rgba(10,11,13,0.38)';
      colorCtx.beginPath();
      colorCtx.arc(x, y, 1.2, 0, Math.PI * 2);
      colorCtx.fill();
      bumpCtx.fillStyle = '#646464';
      bumpCtx.beginPath();
      bumpCtx.arc(x, y, 1.3, 0, Math.PI * 2);
      bumpCtx.fill();
    }
  }
  return {
    map: toTexture(colorCanvas, true, 2, 2),
    bumpMap: toTexture(bumpCanvas, false, 2, 2),
    roughnessMap: toTexture(roughCanvas, false, 2, 2),
  };
}

export function createMainMonitorTexture(
  primary = '#ef4444',
  secondary = '#38bdf8'
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1600, 720);
  const bg = ctx.createLinearGradient(0, 0, 1600, 720);
  bg.addColorStop(0, '#070912');
  bg.addColorStop(0.55, '#11101d');
  bg.addColorStop(1, '#071320');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1600, 720);

  // Subtle IDE grid
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.05)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 1600; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 720);
    ctx.stroke();
  }

  // OS Header
  ctx.fillStyle = 'rgba(255,255,255,0.045)';
  ctx.fillRect(0, 0, 1600, 56);
  ctx.fillStyle = '#4ade80';
  ctx.beginPath();
  ctx.arc(40, 28, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 21px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('⚡ DVEEJ IDE // DVEEJ.DEV', 62, 35);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '15px "JetBrains Mono", monospace';
  ctx.fillText('mark85_agent.py — Python 3.12 · PyTorch · Ollama', 370, 34);
  ctx.fillStyle = secondary;
  ctx.fillText('J.A.R.V.I.S. COMPILER ONLINE', 1240, 34);

  // Left File Explorer Sidebar
  ctx.fillStyle = 'rgba(12, 13, 22, 0.92)';
  ctx.fillRect(28, 80, 250, 610);
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.strokeRect(28, 80, 250, 610);
  ctx.fillStyle = secondary;
  ctx.font = 'bold 14px "JetBrains Mono", monospace';
  ctx.fillText('DVEEJ_WORKSPACE', 48, 114);
  const files = [
    '> mark85_vision.py',
    '  jarvis_llm.py',
    '  arc_telemetry.ts',
    '  aquaserve_api.kt',
    '  mypersonalai.py',
    '  smartbus_cv.py',
    '  requirements.txt',
  ];
  ctx.font = '15px "JetBrains Mono", monospace';
  files.forEach((f, i) => {
    ctx.fillStyle = i === 0 ? primary : '#94a3b8';
    ctx.fillText(f, 44, 158 + i * 38);
  });

  // Center Code Editor Pane
  ctx.fillStyle = 'rgba(10, 12, 20, 0.92)';
  ctx.fillRect(298, 80, 740, 405);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
  ctx.strokeRect(298, 80, 740, 405);

  const codeRows: Array<[string, string, string, string]> = [
    ['import ', '#c084fc', 'torch, ollama, cv2', '#38bdf8'],
    ['class ', '#c084fc', 'DveejMarkAgent(nn.Module):', '#fbbf24'],
    ['    def ', '#38bdf8', '__init__(self, core="ARC-85"):', '#e2e8f0'],
    ['        self.builder = ', '#e2e8f0', '"Dveej Kotiya"', '#34d399'],
    ['        self.focus = ', '#e2e8f0', '["AI & ML", "Vision", "LLMs"]', '#f87171'],
    ['    def ', '#38bdf8', 'deploy_suit_diagnostics(self):', '#e2e8f0'],
    ['        return ', '#c084fc', 'self.jarvis.compile("GREAT CODE")', primary],
  ];
  ctx.font = '17px "JetBrains Mono", monospace';
  codeRows.forEach(([a, ac, b, bc], idx) => {
    const cy = 128 + idx * 44;
    ctx.fillStyle = '#475569';
    ctx.fillText(String(idx + 1).padStart(2, '0'), 316, cy);
    ctx.fillStyle = ac;
    ctx.fillText(a, 356, cy);
    const w = ctx.measureText(a).width;
    ctx.fillStyle = bc;
    ctx.fillText(b, 356 + w, cy);
  });

  // Bottom Terminal Output
  ctx.fillStyle = 'rgba(8, 10, 16, 0.95)';
  ctx.fillRect(298, 505, 740, 185);
  ctx.strokeStyle = 'rgba(255,255,255,0.1)';
  ctx.strokeRect(298, 505, 740, 185);
  ctx.fillStyle = secondary;
  ctx.font = '15px "JetBrains Mono", monospace';
  ctx.fillText('$ python mark85_vision.py --arc-core=online', 320, 545);
  ctx.fillStyle = '#4ade80';
  ctx.fillText('[OK] PyTorch CUDA initialized · Ollama Local LLM ready', 320, 582);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillText('[OK] Mark-85 Suit Telemetry synced @ 60 FPS', 320, 618);
  ctx.fillStyle = primary;
  ctx.fillText('Building the future, one line at a time. _', 320, 656);

  // Right Iron Man Suit Schematic & Arc HUD
  ctx.fillStyle = 'rgba(10, 12, 22, 0.9)';
  ctx.fillRect(1060, 80, 512, 610);
  ctx.strokeStyle = `${secondary}55`;
  ctx.strokeRect(1060, 80, 512, 610);

  const cx = 1316;
  const cy = 320;
  ctx.strokeStyle = `${primary}66`;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 145, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = `${secondary}88`;
  ctx.beginPath();
  ctx.arc(cx, cy, 102, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = secondary;
  ctx.font = 'bold 42px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('MK-85', cx, cy + 14);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '18px "JetBrains Mono", monospace';
  ctx.fillText('ARC POWER: 100%', cx, 535);
  ctx.fillStyle = '#34d399';
  ctx.fillText('STATUS: PROGRAMMING', cx, 572);
  ctx.textAlign = 'left';

  return toTexture(canvas, true);
}

export function createMacBookTexture(
  primary = '#ef4444',
  secondary = '#38bdf8',
  messages?: ChatMessage[]
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 666);
  const bg = ctx.createLinearGradient(0, 0, 1024, 666);
  bg.addColorStop(0, '#0a0b14');
  bg.addColorStop(1, '#121526');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 666);

  // Header
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  ctx.fillRect(0, 0, 1024, 62);
  ctx.fillStyle = primary;
  ctx.font = 'bold 20px "JetBrains Mono", monospace';
  ctx.fillText('J.A.R.V.I.S. // CODE AI', 28, 39);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('J.A.R.V.I.S. Programming AI', 340, 39);

  // Subtitle pill
  ctx.fillStyle = 'rgba(139, 92, 246, 0.14)';
  ctx.strokeStyle = 'rgba(167, 139, 250, 0.45)';
  ctx.lineWidth = 2;
  ctx.fillRect(36, 86, 952, 74);
  ctx.strokeRect(36, 86, 952, 74);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText("🤖  Local-first AI assistant modeled after Dveej's MyPersonalAI project.", 62, 130);

  // Prompt chips row
  const chips = ['Tell me about MyPersonalAI', 'What is Dveej studying?', 'Boost Arc Reactor'];
  let cx = 36;
  ctx.font = '17px "Plus Jakarta Sans", sans-serif';
  chips.forEach((chip) => {
    const w = ctx.measureText(chip).width + 38;
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(cx, 182, w, 46);
    ctx.strokeRect(cx, 182, w, 46);
    ctx.fillStyle = '#f1f5f9';
    ctx.fillText(chip, cx + 19, 211);
    cx += w + 14;
  });

  // Live latest chat bubbles
  const visibleMsgs = (messages && messages.length ? messages : [
    {
      id: 1,
      role: 'ai' as const,
      text: "Good evening. I'm J.A.R.V.I.S. (powered by Dveej's MyPersonalAI architecture). Ask me about missions, skills, or control the Dveej HQ lights.",
    },
  ]).slice(-2);

  let my = 256;
  visibleMsgs.forEach((m) => {
    const isUser = m.role === 'user';
    ctx.fillStyle = isUser ? `${primary}28` : 'rgba(255,255,255,0.04)';
    ctx.strokeStyle = isUser ? primary : 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 2;
    ctx.fillRect(36, my, 952, 134);
    ctx.strokeRect(36, my, 952, 134);

    ctx.fillStyle = isUser ? primary : secondary;
    ctx.font = 'bold 17px "JetBrains Mono", monospace';
    ctx.fillText(isUser ? 'YOU' : 'DVEEJ AI', 60, my + 34);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '21px "Plus Jakarta Sans", sans-serif';
    const words = m.text.split(' ');
    let line = '';
    let ly = my + 70;
    words.forEach((w) => {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > 895) {
        ctx.fillText(line, 60, ly);
        line = w;
        ly += 28;
      } else {
        line = test;
      }
    });
    if (line && ly <= my + 124) ctx.fillText(line, 60, ly);
    my += 150;
  });

  // Bottom Input Bar Preview
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(36, 574, 860, 62);
  ctx.strokeRect(36, 574, 860, 62);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText("Ask about projects, skills, or say 'rgb'...", 60, 612);

  ctx.fillStyle = primary;
  ctx.fillRect(912, 574, 76, 62);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('➤', 938, 613);

  return toTexture(canvas, true);
}

export function createProjectsMonitorTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(720, 1080);
  ctx.fillStyle = '#0c0b13';
  ctx.fillRect(0, 0, 720, 1080);

  ctx.fillStyle = '#151420';
  ctx.fillRect(0, 0, 720, 68);
  ctx.fillStyle = '#f87171';
  ctx.font = 'bold 20px "JetBrains Mono", monospace';
  ctx.fillText('02 // FEATURED MISSIONS.tsx', 28, 42);

  PROJECTS_DATA.forEach((proj, index) => {
    const y = 96 + index * 310;
    ctx.fillStyle = '#14141f';
    ctx.strokeStyle = proj.accentColor;
    ctx.lineWidth = 2.5;
    ctx.fillRect(32, y, 656, 278);
    ctx.strokeRect(32, y, 656, 278);

    ctx.fillStyle = proj.accentColor;
    ctx.font = 'bold 18px "JetBrains Mono", monospace';
    ctx.fillText(`${proj.code}   ${proj.symbol}`, 58, y + 42);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(proj.title, 58, y + 92);

    ctx.fillStyle = '#b4b4c2';
    ctx.font = '20px "Plus Jakarta Sans", sans-serif';
    const words = proj.description.split(' ');
    let line = '';
    let lineY = y + 134;
    words.forEach((word) => {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > 590) {
        ctx.fillText(line, 58, lineY);
        line = word;
        lineY += 28;
      } else {
        line = test;
      }
    });
    if (line) ctx.fillText(line, 58, lineY);

    let tx = 58;
    proj.tags.forEach((tag) => {
      const tw = ctx.measureText(tag).width + 30;
      ctx.fillStyle = 'rgba(255,255,255,0.07)';
      ctx.fillRect(tx, y + 216, tw, 36);
      ctx.fillStyle = proj.accentColor;
      ctx.font = '16px "JetBrains Mono", monospace';
      ctx.fillText(tag, tx + 15, y + 240);
      tx += tw + 12;
    });
  });

  return toTexture(canvas, true);
}

export function createGitHubWallTexture(
  stats: GitHubStatsSnapshot,
  primary = '#ef4444',
  secondary = '#38bdf8'
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1280, 720);
  ctx.fillStyle = '#0d0c15';
  ctx.fillRect(0, 0, 1280, 720);

  ctx.fillStyle = '#151422';
  ctx.fillRect(0, 0, 1280, 76);
  ctx.fillStyle = primary;
  ctx.font = 'bold 22px "JetBrains Mono", monospace';
  ctx.fillText('GITHUB TELEMETRY · @DVEEJKOTIYA', 42, 46);

  ctx.fillStyle = '#4ade80';
  ctx.beginPath();
  ctx.arc(1105, 38, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d4d4d8';
  ctx.font = '18px "JetBrains Mono", monospace';
  ctx.fillText('LIVE', 1125, 45);

  const cards = [
    { label: 'PUBLIC REPOS', val: String(stats.public_repos) },
    { label: 'TOTAL STARS', val: String(stats.stars) },
    { label: 'FOLLOWERS', val: String(stats.followers) },
    { label: 'TOTAL FORKS', val: String(stats.forks) },
  ];

  cards.forEach((card, i) => {
    const cx = 42 + i * 304;
    ctx.fillStyle = '#151523';
    ctx.strokeStyle = '#2d2d3d';
    ctx.lineWidth = 2;
    ctx.fillRect(cx, 108, 282, 180);
    ctx.strokeRect(cx, 108, 282, 180);

    ctx.fillStyle = secondary;
    ctx.font = '17px "JetBrains Mono", monospace';
    ctx.fillText(card.label, cx + 26, 152);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 68px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(card.val, cx + 26, 244);
  });

  ctx.fillStyle = '#151523';
  ctx.fillRect(42, 322, 1196, 356);
  ctx.fillStyle = '#e4e4e7';
  ctx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Most Used Languages across Repositories', 78, 376);

  const entries = Object.entries(stats.languages)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);
  const total = entries.reduce((sum, [, b]) => sum + b, 0) || 1;
  const palette = [primary, secondary, '#a78bfa', '#f59e0b'];

  entries.forEach(([lang, bytes], idx) => {
    const pct = (bytes / total) * 100;
    const ly = 425 + idx * 60;
    ctx.fillStyle = '#e4e4e7';
    ctx.font = '20px "JetBrains Mono", monospace';
    ctx.fillText(lang, 78, ly);
    ctx.fillStyle = palette[idx % palette.length];
    ctx.fillText(`${pct.toFixed(1)}%`, 1120, ly);

    ctx.fillStyle = '#252534';
    ctx.fillRect(260, ly - 18, 820, 22);
    ctx.fillStyle = palette[idx % palette.length];
    ctx.fillRect(260, ly - 18, Math.max(20, (820 * pct) / 100), 22);
  });

  return toTexture(canvas, true);
}

export function createAboutPosterTexture(accent = '#ef4444', secondary = '#38bdf8'): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(768, 960);
  ctx.fillStyle = '#13111a';
  ctx.fillRect(0, 0, 768, 960);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, 720, 912);

  const cx = 384;
  const cy = 225;
  ctx.strokeStyle = `${accent}66`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 120, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = `${secondary}66`;
  ctx.beginPath();
  ctx.arc(cx, cy, 85, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.font = 'bold 88px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('A', cx, cy + 30);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('DVEEJ KOTIYA', cx, 412);

  ctx.fillStyle = secondary;
  ctx.font = '20px "JetBrains Mono", monospace';
  ctx.fillText('AVENGERS INITIATIVE · AI & ML', cx, 454);

  ctx.textAlign = 'left';
  const pillars = [
    ['01', 'LEARN', 'Understand the fundamentals.'],
    ['02', 'BUILD', 'Turn concepts into working projects.'],
    ['03', 'IMPROVE', 'Iterate, collaborate, and grow.'],
  ];

  pillars.forEach(([num, title, desc], idx) => {
    const py = 520 + idx * 124;
    ctx.fillStyle = '#1b1826';
    ctx.fillRect(66, py, 636, 98);
    ctx.fillStyle = accent;
    ctx.font = 'bold 22px "JetBrains Mono", monospace';
    ctx.fillText(num, 92, py + 44);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(title, 150, py + 44);
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(desc, 150, py + 76);
  });

  return toTexture(canvas, true);
}

export function createMindsetPosterTexture(accent = '#ff6b4a', secondary = '#38bdf8'): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(768, 960);
  const grad = ctx.createLinearGradient(0, 0, 768, 960);
  grad.addColorStop(0, '#16111c');
  grad.addColorStop(1, '#0d1422');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 768, 960);

  ctx.strokeStyle = secondary;
  ctx.lineWidth = 4;
  ctx.strokeRect(26, 26, 716, 908);

  // Geometric spider-web radial art
  ctx.strokeStyle = `${accent}44`;
  ctx.lineWidth = 2;
  for (let r = 80; r <= 280; r += 50) {
    ctx.beginPath();
    ctx.arc(384, 340, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let a = 0; a < 12; a++) {
    const ang = (a / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(384, 340);
    ctx.lineTo(384 + Math.cos(ang) * 280, 340 + Math.sin(ang) * 280);
    ctx.stroke();
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 44px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('GREAT CODE,', 384, 725);
  ctx.fillStyle = accent;
  ctx.fillText('GREAT RESPONSIBILITY', 384, 785);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '20px "JetBrains Mono", monospace';
  ctx.fillText('DVEEJ LABS · MULTIVERSE HQ', 384, 845);
  ctx.textAlign = 'left';

  return toTexture(canvas, true);
}

export function createFocusFaithPosterTexture(
  accent = '#ef4444',
  secondary = '#38bdf8'
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(768, 960);
  const grad = ctx.createLinearGradient(0, 0, 768, 960);
  grad.addColorStop(0, '#100f18');
  grad.addColorStop(1, '#141724');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 768, 960);

  // Outer gallery border & inner mat frame
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(26, 26, 716, 908);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 56, 656, 848);

  // Minimalist glowing focus reticle emblem
  const cx = 384;
  const cy = 240;
  ctx.strokeStyle = `${secondary}66`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 86, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = `${accent}aa`;
  ctx.beginPath();
  ctx.arc(cx, cy, 48, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = secondary;
  ctx.beginPath();
  ctx.arc(cx, cy, 8, 0, Math.PI * 2);
  ctx.fill();

  // Crosshair ticks
  [
    [cx - 106, cy, cx - 64, cy],
    [cx + 64, cy, cx + 106, cy],
    [cx, cy - 106, cx, cy - 64],
    [cx, cy + 64, cx, cy + 106],
  ].forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  });

  // Main Quote: "Focus and Faith"
  ctx.textAlign = 'center';
  ctx.fillStyle = accent;
  ctx.font = 'bold 58px Georgia, serif';
  ctx.fillText('“', cx, 420);

  ctx.shadowColor = `${secondary}55`;
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 84px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Focus', cx, 505);

  ctx.shadowBlur = 0;
  ctx.fillStyle = secondary;
  ctx.font = 'italic 600 42px Georgia, serif';
  ctx.fillText('and', cx, 578);

  ctx.shadowColor = `${accent}55`;
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 84px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Faith', cx, 668);
  ctx.shadowBlur = 0;

  // Accent rule & footer
  ctx.fillStyle = accent;
  ctx.fillRect(cx - 72, 728, 144, 4);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '20px "JetBrains Mono", monospace';
  ctx.fillText('STAY GROUNDED · KEEP BUILDING', cx, 800);
  ctx.textAlign = 'left';

  return toTexture(canvas, true);
}

export function createPhoneContactTexture(accent = '#ff6b4a', secondary = '#38bdf8'): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 896);
  ctx.fillStyle = '#0d0c15';
  ctx.fillRect(0, 0, 512, 896);

  ctx.fillStyle = accent;
  ctx.font = 'bold 24px "JetBrains Mono", monospace';
  ctx.fillText('DIRECT UPLINK', 42, 86);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 42px "Plus Jakarta Sans", sans-serif';
  ctx.fillText("Let's Build", 42, 160);
  ctx.fillText('Together.', 42, 210);

  const items = [
    ['EMAIL', 'dveej.professional@gmail.com', accent],
    ['GITHUB', 'github.com/DveejKotiya', secondary],
    ['PROFILE README', 'DveejKotiya/DveejKotiya', '#a78bfa'],
  ];

  items.forEach(([label, val, col], idx) => {
    const iy = 285 + idx * 155;
    ctx.fillStyle = '#171724';
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.5;
    ctx.fillRect(36, iy, 440, 122);
    ctx.strokeRect(36, iy, 440, 122);

    ctx.fillStyle = col;
    ctx.font = 'bold 18px "JetBrains Mono", monospace';
    ctx.fillText(label, 58, iy + 42);

    ctx.fillStyle = '#f4f4f5';
    ctx.font = '21px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(val, 58, iy + 86);
  });

  return toTexture(canvas, true);
}

export function createArcadeScreenTexture(
  primary = '#ef4444',
  secondary = '#38bdf8'
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(640, 520);
  ctx.fillStyle = '#07080e';
  ctx.fillRect(0, 0, 640, 520);

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 640; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 520);
    ctx.stroke();
  }
  for (let y = 0; y < 520; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(640, y);
    ctx.stroke();
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = primary;
  ctx.font = 'bold 46px "JetBrains Mono", monospace';
  ctx.fillText('WEB-RUNNER', 320, 126);

  ctx.fillStyle = secondary;
  ctx.font = '20px "JetBrains Mono", monospace';
  ctx.fillText('SPIDER-SNAKE ARCADE EDITION', 320, 170);

  const cells = [
    [6, 8],
    [7, 8],
    [8, 8],
    [9, 8],
    [9, 9],
    [9, 10],
    [10, 10],
    [11, 10],
  ];
  cells.forEach(([cx, cy], i) => {
    ctx.fillStyle = i === cells.length - 1 ? '#ffffff' : primary;
    ctx.fillRect(cx * 32 + 4, cy * 32 + 4, 24, 24);
  });
  ctx.fillStyle = secondary;
  ctx.fillRect(14 * 32 + 4, 10 * 32 + 4, 24, 24);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px "JetBrains Mono", monospace';
  ctx.fillText('CLICK TO PLAY', 320, 445);
  ctx.textAlign = 'left';

  return toTexture(canvas, true);
}

export function createSignTexture(signColor = '#38bdf8'): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 256);
  ctx.clearRect(0, 0, 1024, 256);

  ctx.shadowColor = signColor;
  ctx.shadowBlur = 28;
  ctx.fillStyle = signColor;
  ctx.font = 'bold 112px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Dveej.dev', 512, 128);

  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Dveej.dev', 512, 128);

  return toTexture(canvas, true);
}

/**
 * Left cockpit monitor: Circular Iron Man Arc Gauge + Python Computer Vision Code
 */
export function createCockpitLeftTexture(
  primary = '#ef4444',
  secondary = '#38bdf8'
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(960, 600);
  ctx.fillStyle = '#050811';
  ctx.fillRect(0, 0, 960, 600);

  // Subtle radar grid
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 960; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 600);
    ctx.stroke();
  }

  // Left Circular Iron Man HUD Radar
  const cx = 250;
  const cy = 290;
  [165, 125, 84, 42].forEach((r, i) => {
    ctx.strokeStyle = i % 2 === 0 ? secondary : primary;
    ctx.lineWidth = i === 0 ? 3 : 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, i * 0.4, Math.PI * 1.7 + i * 0.4);
    ctx.stroke();
  });

  ctx.fillStyle = secondary;
  ctx.font = 'bold 20px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('MK-85 CV', cx, cy + 8);
  ctx.textAlign = 'left';

  // Right Programming Panel (PyTorch / OpenCV)
  ctx.fillStyle = 'rgba(10, 14, 26, 0.9)';
  ctx.fillRect(460, 36, 470, 528);
  ctx.strokeStyle = `${secondary}55`;
  ctx.lineWidth = 2;
  ctx.strokeRect(460, 36, 470, 528);

  ctx.fillStyle = secondary;
  ctx.font = 'bold 16px "JetBrains Mono", monospace';
  ctx.fillText('smartbus_cv.py // VISION PIPELINE', 482, 74);

  const lines = [
    ['import torch, cv2', '#c084fc'],
    ['model = FaceNet(pretrained=True)', '#e2e8f0'],
    ['def verify_liveness(frame):', '#38bdf8'],
    ['    tensor = preprocess(frame)', '#94a3b8'],
    ['    emb = model(tensor)', '#fde68a'],
    ['    return cosine_sim(emb) > 0.85', '#34d399'],
    ['# Status: Inference @ 60 FPS', primary],
  ];
  ctx.font = '16px "JetBrains Mono", monospace';
  lines.forEach(([txt, col], idx) => {
    ctx.fillStyle = col;
    ctx.fillText(txt, 482, 130 + idx * 44);
  });

  // Telemetry Bars at Bottom Right
  ['CUDA UTIL', 'OPTICS', 'LIVENESS'].forEach((lbl, idx) => {
    const by = 455 + idx * 34;
    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px "JetBrains Mono", monospace';
    ctx.fillText(lbl, 482, by);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(585, by - 12, 310, 12);
    ctx.fillStyle = idx === 1 ? primary : secondary;
    ctx.fillRect(585, by - 12, 220 + idx * 28, 12);
  });

  return toTexture(canvas, true);
}

/**
 * Center cockpit monitor: Iron Man Suit HUD Chest Blueprint + Core Python Architecture
 */
export function createCockpitCenterTexture(
  primary = '#ef4444',
  secondary = '#38bdf8'
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1280, 720);
  const bg = ctx.createRadialGradient(640, 360, 60, 640, 360, 640);
  bg.addColorStop(0, '#0a1829');
  bg.addColorStop(1, '#04070f');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1280, 720);

  // Header
  ctx.fillStyle = 'rgba(56, 189, 248, 0.1)';
  ctx.fillRect(0, 0, 1280, 54);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px "JetBrains Mono", monospace';
  ctx.fillText('J.A.R.V.I.S. // MARK-85 SUIT ASSEMBLY & CODE HUD', 32, 34);
  ctx.fillStyle = primary;
  ctx.fillText('DVEEJ.DEV', 1120, 34);

  // Center Glowing Suit Chest Silhouette & Concentric HUD
  const cx = 640;
  const cy = 365;
  [240, 190, 135, 78].forEach((r, idx) => {
    ctx.strokeStyle = idx % 2 === 0 ? secondary : `${primary}aa`;
    ctx.lineWidth = idx === 0 ? 2 : 3;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Glowing triangular chest reactor graphic
  ctx.strokeStyle = '#e0f2fe';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 44);
  ctx.lineTo(cx - 42, cy - 26);
  ctx.lineTo(cx + 42, cy - 26);
  ctx.closePath();
  ctx.stroke();

  // Suit armor schematic frame lines
  ctx.strokeStyle = `${secondary}77`;
  ctx.lineWidth = 2;
  ctx.strokeRect(490, 195, 300, 340);

  // Left Code Column (Python / Ollama)
  ctx.fillStyle = 'rgba(7, 11, 20, 0.85)';
  ctx.fillRect(28, 86, 330, 595);
  ctx.strokeStyle = `${secondary}44`;
  ctx.strokeRect(28, 86, 330, 595);
  ctx.fillStyle = secondary;
  ctx.font = 'bold 15px "JetBrains Mono", monospace';
  ctx.fillText('jarvis_core.py', 48, 122);
  const leftCode = [
    'class JarvisOrchestrator:',
    '  def __init__(self):',
    '    self.llm = Ollama()',
    '    self.db = SQLite()',
    '  def build_suit(self):',
    '    return deploy("MK85")',
    '',
    '> ARC OUTPUT: 3.2 GJ/s',
    '> NANOTECH: READY',
    '> MEMORY: LONG-TERM',
  ];
  ctx.font = '14px "JetBrains Mono", monospace';
  leftCode.forEach((l, i) => {
    ctx.fillStyle = l.startsWith('>') ? '#34d399' : '#cbd5e1';
    ctx.fillText(l, 48, 166 + i * 40);
  });

  // Right Telemetry & Diagnostics Column
  ctx.fillStyle = 'rgba(7, 11, 20, 0.85)';
  ctx.fillRect(922, 86, 330, 595);
  ctx.strokeStyle = `${primary}44`;
  ctx.strokeRect(922, 86, 330, 595);
  ctx.fillStyle = primary;
  ctx.font = 'bold 15px "JetBrains Mono", monospace';
  ctx.fillText('SUIT_FORMATION_LOG', 942, 122);
  const rightTelemetry = [
    'HELMET_OPTICS .... [OK]',
    'CHEST_REACTOR .... [100%]',
    'LEFT_GAUNTLET .... [SYNC]',
    'RIGHT_GAUNTLET ... [SYNC]',
    'FLIGHT_THRUST .... [ARMED]',
    'PYTHON_RUNTIME ... [3.12]',
    'PYTORCH_CUDA ..... [ACTIVE]',
    'OLLAMA_DAEMON .... [READY]',
  ];
  ctx.font = '14px "JetBrains Mono", monospace';
  rightTelemetry.forEach((l, i) => {
    ctx.fillStyle = i % 2 === 0 ? secondary : '#e2e8f0';
    ctx.fillText(l, 942, 170 + i * 48);
  });

  return toTexture(canvas, true);
}

/**
 * Right cockpit monitor: Exploded Repulsor / Gauntlet Diagram + Git/Kotlin Build Stream
 */
export function createCockpitRightTexture(
  primary = '#ef4444',
  secondary = '#38bdf8'
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(960, 600);
  ctx.fillStyle = '#060811';
  ctx.fillRect(0, 0, 960, 600);

  ctx.fillStyle = 'rgba(239, 68, 68, 0.1)';
  ctx.fillRect(0, 0, 960, 50);
  ctx.fillStyle = primary;
  ctx.font = 'bold 18px "JetBrains Mono", monospace';
  ctx.fillText('REPULSOR TELEMETRY & CODE COMPILER', 28, 32);

  // Exploded Gauntlet & Core Rings on Left
  const cx = 240;
  const cy = 320;
  ctx.strokeStyle = primary;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 130, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = secondary;
  ctx.beginPath();
  ctx.arc(cx, cy, 85, 0, Math.PI * 2);
  ctx.stroke();

  // Radial tick lines
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 95, cy + Math.sin(a) * 95);
    ctx.lineTo(cx + Math.cos(a) * 124, cy + Math.sin(a) * 124);
    ctx.stroke();
  }

  // Programming Matrix on Right
  ctx.fillStyle = '#0c101d';
  ctx.fillRect(430, 82, 495, 480);
  ctx.strokeStyle = `${secondary}44`;
  ctx.strokeRect(430, 82, 495, 480);

  const snippets = [
    '$ git status -> branch main clean',
    '$ python train_vision.py --epochs 50',
    '[Epoch 50/50] loss: 0.0142  acc: 99.4%',
    '$ ollama run mypersonalai "Status?"',
    '> All Dveej Lab subsystems nominal.',
    '$ flutter build apk --release',
    '[OK] AquaServe delivery build ready.',
  ];
  ctx.font = '15px "JetBrains Mono", monospace';
  snippets.forEach((s, idx) => {
    ctx.fillStyle = s.startsWith('$') ? secondary : s.startsWith('>') ? '#fbbf24' : '#34d399';
    ctx.fillText(s, 454, 134 + idx * 54);
  });

  return toTexture(canvas, true);
}

/**
 * Illuminated Holographic Blueprint Drafting Table Surface (Tony Dveej Desk Reference #2)
 */
export function createHoloBlueprintTexture(
  primary = '#ef4444',
  secondary = '#38bdf8'
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1400, 900);
  const grad = ctx.createRadialGradient(700, 450, 40, 700, 450, 760);
  grad.addColorStop(0, '#0f3a54');
  grad.addColorStop(0.55, '#092236');
  grad.addColorStop(1, '#04111d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1400, 900);

  // Crisp CAD Grid
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.22)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 1400; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 900);
    ctx.stroke();
  }
  for (let y = 0; y <= 900; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1400, y);
    ctx.stroke();
  }

  // Outer Blueprint Border
  ctx.strokeStyle = '#7dd3fc';
  ctx.lineWidth = 4;
  ctx.strokeRect(32, 32, 1336, 836);

  // Center Projection Circle & Radial Ticks
  const cx = 700;
  const cy = 450;
  [300, 220, 140, 70].forEach((r, idx) => {
    ctx.strokeStyle = idx % 2 === 0 ? '#7dd3fc' : secondary;
    ctx.lineWidth = idx === 0 ? 3 : 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 235, cy + Math.sin(a) * 235);
    ctx.lineTo(cx + Math.cos(a) * 295, cy + Math.sin(a) * 295);
    ctx.stroke();
  }

  // Blueprint Corner Titles & Python Coordinates
  ctx.fillStyle = '#e0f2fe';
  ctx.font = 'bold 26px "JetBrains Mono", monospace';
  ctx.fillText('DVEEJ INDUSTRIES // MARK-85 SUIT FORMATION SCHEMATIC', 64, 86);

  ctx.fillStyle = '#7dd3fc';
  ctx.font = '18px "JetBrains Mono", monospace';
  ctx.fillText('ARCHITECT: DVEEJ KOTIYA', 64, 124);
  ctx.fillText('DEF: suit_assemble(parts=12, sync=True)', 64, 830);

  ctx.fillStyle = primary;
  ctx.fillText('NANOTECH MATRIX: ACTIVE', 1030, 830);

  return toTexture(canvas, true);
}

/**
 * Upper Floating Monitor: Glowing Arc Core Waveform / Hologram Visualizer
 */
export function createUpperHoloMonitorTexture(secondary = '#38bdf8'): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(768, 512);
  const bg = ctx.createRadialGradient(384, 256, 20, 384, 256, 360);
  bg.addColorStop(0, '#0d4a6e');
  bg.addColorStop(0.55, '#071b2e');
  bg.addColorStop(1, '#040812');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 768, 512);

  [175, 130, 85, 42].forEach((r, idx) => {
    ctx.strokeStyle = idx % 2 === 0 ? '#bae6fd' : secondary;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(384, 256, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  ctx.fillStyle = '#e0f2fe';
  ctx.font = 'bold 24px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('ARC CORE // J.A.R.V.I.S.', 384, 462);
  ctx.textAlign = 'left';

  return toTexture(canvas, true);
}

export function createVibraniumShieldTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  const cx = 256;
  const cy = 256;

  ctx.fillStyle = '#111118';
  ctx.fillRect(0, 0, 512, 512);

  const rings: [number, string][] = [
    [250, '#b91c1c'], // Outer Crimson
    [205, '#cbd5e1'], // Brushed Silver
    [160, '#b91c1c'], // Inner Crimson
    [115, '#1d4ed8'], // Vibranium Cobalt
  ];

  rings.forEach(([r, col]) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  });

  // Radial brushed metal sheen
  for (let i = 0; i < 60; i++) {
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)';
    ctx.lineWidth = 2;
    const ang = (i / 60) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(ang) * 250, cy + Math.sin(ang) * 250);
    ctx.stroke();
  }

  // Center White Star
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 86 : 36;
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = cx + Math.cos(ang) * r;
    const y = cy + Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  return toTexture(canvas, true);
}

export function createPegboardTexture(accent = '#ff6b4a', secondary = '#38bdf8'): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(1024, 640);
  ctx.fillStyle = '#181721';
  ctx.fillRect(0, 0, 1024, 640);

  ctx.fillStyle = '#0c0b12';
  for (let y = 26; y < 620; y += 28) {
    for (let x = 26; x < 1000; x += 28) {
      ctx.beginPath();
      ctx.arc(x, y, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.fillStyle = accent;
  ctx.font = 'bold 24px "JetBrains Mono", monospace';
  ctx.fillText('03 / SKILLS & RIG LOADOUT', 48, 66);

  const badges = [
    ['PYTHON', 'AI & BACKEND', accent],
    ['PYTORCH', 'DEEP LEARNING', '#a78bfa'],
    ['OLLAMA', 'LOCAL LLMs', secondary],
    ['KOTLIN / FLUTTER', 'MOBILE APPS', '#34d399'],
    ['THREE.JS', '3D GRAPHICS', '#f59e0b'],
    ['MONGODB / SQL', 'DATABASES', '#fb7185'],
  ];

  badges.forEach(([title, sub, col], i) => {
    const colIdx = i % 3;
    const rowIdx = Math.floor(i / 3);
    const bx = 48 + colIdx * 316;
    const by = 112 + rowIdx * 235;
    ctx.fillStyle = '#111019';
    ctx.strokeStyle = col;
    ctx.lineWidth = 3;
    ctx.fillRect(bx, by, 288, 196);
    ctx.strokeRect(bx, by, 288, 196);

    ctx.fillStyle = col;
    ctx.font = 'bold 25px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(title, bx + 24, by + 84);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '18px "JetBrains Mono", monospace';
    ctx.fillText(sub, bx + 24, by + 128);
  });

  return toTexture(canvas, true);
}

/**
 * Soft radial gaussian glow sprite for volumetric hologram & neural clouds
 */
export function createHoloGlowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.22, 'rgba(255, 255, 255, 0.72)');
  grad.addColorStop(0.55, 'rgba(255, 255, 255, 0.22)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return toTexture(canvas, true);
}
