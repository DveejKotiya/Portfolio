import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { DIORAMA_DEPTH, DIORAMA_HEIGHT, DIORAMA_WIDTH } from '../../three/roomLayout';
import { RoomTheme } from '../../data/themes';

type Bar = { at: [number, number, number]; size: [number, number, number]; color: string };

// Batch repeated architectural details into a small number of draw calls.
function Bars({ bars, emissive = false }: { bars: Bar[]; emissive?: boolean }) {
  const data = useMemo(() => {
    const matrices = new Float32Array(bars.length * 16);
    const colors = new Float32Array(bars.length * 3);
    const obj = new THREE.Object3D();
    bars.forEach(({ at, size, color }, i) => {
      obj.position.set(...at);
      obj.scale.set(...size);
      obj.updateMatrix();
      obj.matrix.toArray(matrices, i * 16);
      new THREE.Color(color).toArray(colors, i * 3);
    });
    return { matrices, colors };
  }, [bars]);
  return <instancedMesh args={[undefined, undefined, bars.length]} frustumCulled={false}
    ref={mesh => {
      if (!mesh) return;
      mesh.instanceMatrix.array.set(data.matrices);
      mesh.instanceMatrix.needsUpdate = true;
      if (!mesh.instanceColor) mesh.instanceColor = new THREE.InstancedBufferAttribute(data.colors, 3);
      else { mesh.instanceColor.array.set(data.colors); mesh.instanceColor.needsUpdate = true; }
    }}>
    <boxGeometry args={[1, 1, 1]} />
    <meshStandardMaterial color="white" metalness={emissive ? 0.25 : 0.68} roughness={emissive ? 0.4 : 0.45}
      emissive={emissive ? '#659fba' : '#000000'} emissiveIntensity={emissive ? 0.65 : 0} />
  </instancedMesh>;
}

function makeDisplay(index: number, accent: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#08131d';
  ctx.fillRect(0, 0, 512, 320);
  ctx.strokeStyle = '#162d3a';
  ctx.lineWidth = 1;
  for (let x = 12; x < 510; x += 18) { ctx.beginPath(); ctx.moveTo(x, 44); ctx.lineTo(x, 305); ctx.stroke(); }
  for (let y = 44; y < 306; y += 18) { ctx.beginPath(); ctx.moveTo(12, y); ctx.lineTo(500, y); ctx.stroke(); }
  ctx.fillStyle = '#102936';
  ctx.fillRect(12, 10, 488, 27);
  ctx.fillStyle = accent;
  ctx.font = 'bold 15px monospace';
  ctx.fillText(['LAB / SYSTEM MAP', 'MATERIALS / ANALYSIS', 'ENERGY / MONITOR'][index % 3], 22, 29);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  if (index % 3 === 0) {
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.arc(169, 172, 22 + i * 22, 0, Math.PI * 2); ctx.stroke();
    }
    for (let i = 0; i < 20; i++) {
      const a = i * Math.PI / 10;
      ctx.beginPath(); ctx.moveTo(169 + 110 * Math.cos(a), 172 + 110 * Math.sin(a));
      ctx.lineTo(169 + 120 * Math.cos(a), 172 + 120 * Math.sin(a)); ctx.stroke();
    }
  } else if (index % 3 === 1) {
    for (let row = 0; row < 4; row++) {
      ctx.beginPath();
      for (let i = 0; i < 100; i++) {
        const x = 28 + i * 2.8;
        const y = 87 + row * 52 + Math.sin(i * .17 + row) * 15 + Math.cos(i * .07) * 7;
        if (!i) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  } else {
    for (let i = 0; i < 16; i++) {
      const h = 35 + (Math.sin(i * 1.7) + 1) * 58 + i * 3;
      ctx.fillStyle = accent;
      ctx.fillRect(24 + i * 18, 280 - h, 10, h);
    }
  }
  ctx.fillStyle = '#9dc7db';
  ctx.font = '12px monospace';
  ['STATUS  /  ON', 'LINK    /  OK', 'ARRAY   /  04', 'SYNC    /  98%'].forEach((s, i) => {
    ctx.fillText(s, 340, 90 + i * 42);
    ctx.fillStyle = accent; ctx.fillRect(340, 97 + i * 42, 112 - i * 13, 3);
    ctx.fillStyle = '#9dc7db';
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function WallModule({ width, position, rotation, displays, theme }: {
  width: number;
  position: [number, number, number];
  rotation: number;
  displays: boolean;
  theme: RoomTheme;
}) {
  const count = Math.round(width / 1.05);
  const step = width / count;
  const { structure, lights } = useMemo(() => {
    const structure: Bar[] = [];
    const lights: Bar[] = [];
    const bar = (list: Bar[], at: Bar['at'], size: Bar['size'], color: string) => list.push({ at, size, color });
    for (let i = 0; i < count; i++) {
      const x = -width / 2 + step * (i + .5);
      bar(structure, [x, 1.55, .006], [step - .018, 2.94, .012], i % 2 ? '#23242e' : '#292a34');
      bar(structure, [x - step / 2 + .016, 1.55, .021], [.024, 2.98, .025], '#353641');
      // Lower ventilation grilles and removable panel handles.
      for (let j = 0; j < 7; j++) {
        bar(structure, [x, .19 + j * .047, .023], [step * .72, .013, .018], '#11141d');
      }
      bar(lights, [x, 2.96, .026], [step * .78, .018, .018], i % 3 ? theme.rgbSecondary : theme.rgbTertiary);
      bar(structure, [x, .58, .026], [.18, .024, .024], '#4b4b55');
      if (displays) {
        bar(structure, [x, 1.92, .055], [step * .89, .77, .075], '#11141d');
        bar(lights, [x, 1.52, .064], [step * .67, .01, .018], theme.rgbSecondary);
        bar(structure, [x, 1.08, .04], [step * .83, .47, .045], '#191c26');
        for (let k = 0; k < 4; k++) {
          bar(lights, [x - step * .28 + k * step * .18, 1.2, .071], [.07, .018, .014], k === 3 ? theme.rgbTertiary : theme.rgbSecondary);
        }
        for (let k = 0; k < 3; k++) {
          bar(structure, [x, .95 + k * .046, .068], [step * .62, .012, .015], '#42434e');
        }
      }
    }
    [0.08, 3.08].forEach(y => bar(structure, [0, y, .028], [width, .055, .05], '#34343f'));
    return { structure, lights };
  }, [count, step, width, displays, theme.rgbSecondary, theme.rgbTertiary]);
  const screens = useMemo(() => [0, 1, 2].map(i => makeDisplay(i, theme.rgbSecondary)), [theme.rgbSecondary]);
  useEffect(() => () => screens.forEach(t => t.dispose()), [screens]);
  return <group position={position} rotation={[0, rotation, 0]}>
    <Bars bars={structure} />
    <Bars bars={lights} emissive />
    {displays && Array.from({ length: count }, (_, i) => <mesh key={i} position={[-width / 2 + step * (i + .5), 1.92, .095]}>
      <planeGeometry args={[step * .8, .65]} />
      <meshBasicMaterial map={screens[i % 3]} toneMapped={false} />
    </mesh>)}
  </group>;
}

export function LabArchitecture({ theme }: { theme: RoomTheme }) {
  const ceiling = useMemo(() => {
    const bars: Bar[] = [];
    for (let x = -3; x <= 3; x += 1) {
      bars.push({ at: [x, DIORAMA_HEIGHT - .025, 0], size: [.065, .05, DIORAMA_DEPTH], color: '#30313a' });
      bars.push({ at: [x + .08, DIORAMA_HEIGHT - .045, 0], size: [.018, .018, DIORAMA_DEPTH - .15], color: '#6d707c' });
    }
    for (const z of [-2.1, 0, 2.1]) {
      bars.push({ at: [0, DIORAMA_HEIGHT - .07, z], size: [DIORAMA_WIDTH, .08, .055], color: '#252631' });
    }
    return bars;
  }, []);
  return <>
    <WallModule width={DIORAMA_WIDTH} position={[0, 0, -DIORAMA_DEPTH / 2 + .002]} rotation={0} displays={false} theme={theme} />
    <WallModule width={DIORAMA_DEPTH} position={[-DIORAMA_WIDTH / 2 + .002, 0, 0]} rotation={Math.PI / 2} displays={false} theme={theme} />
    <WallModule width={DIORAMA_WIDTH} position={[0, 0, DIORAMA_DEPTH / 2 - .002]} rotation={Math.PI} displays theme={theme} />
    <WallModule width={DIORAMA_DEPTH} position={[DIORAMA_WIDTH / 2 - .002, 0, 0]} rotation={-Math.PI / 2} displays theme={theme} />
    <Bars bars={ceiling} />
  </>;
}
