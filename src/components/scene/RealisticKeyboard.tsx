import { useEffect, useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const ATLAS_COLUMNS = 10;
const ATLAS_ROWS = 8;

type KeySpec = { label: string; units?: number; accent?: boolean };
const KEY_ROWS: KeySpec[][] = [
  ['esc','F1','F2','F3','F4','F5','F6','F7','F8','F9','F10','F11','F12','del'].map((label, i) => ({ label, accent: i === 0 })),
  [...'`1234567890-='.split('').map(label => ({ label })), { label: '⌫', units: 1.7 }],
  [{ label:'tab',units:1.5 }, ...'QWERTYUIOP'.split('').map(label => ({label})), {label:'['},{label:']'},{label:'\\',units:1.5}],
  [{ label:'caps',units:1.8 }, ...'ASDFGHJKL'.split('').map(label => ({label})), {label:';'},{label:"'"},{label:'enter',units:1.8,accent:true}],
  [{ label:'shift',units:2.25 }, ...'ZXCVBNM'.split('').map(label => ({label})), {label:','},{label:'.'},{label:'/'},{label:'shift',units:2.25}],
  [{label:'ctrl',units:1.35},{label:'fn',units:1.1},{label:'win',units:1.1},{label:'alt',units:1.1},{label:'space',units:5.4,accent:true},{label:'alt',units:1.1},{label:'←'},{label:'↓'},{label:'→'}],
];
const KEY_LABELS = KEY_ROWS.flat().map(key => key.label);
const KEY_INDEX = new Map(KEY_LABELS.map((label, index) => [label, index]));

function makeLegendAtlas() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not create keyboard legend canvas');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  KEY_LABELS.forEach((label, index) => {
    const col = index % ATLAS_COLUMNS;
    const row = Math.floor(index / ATLAS_COLUMNS);
    ctx.font = `600 ${Math.min(72, Math.floor(160 / label.length))}px Arial, sans-serif`;
    ctx.fillStyle = 'rgba(240,243,247,0.96)';
    ctx.fillText(label, (col + 0.5) * canvas.width / ATLAS_COLUMNS, (row + 0.5) * canvas.height / ATLAS_ROWS);
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function createLegendGeometry(width: number, keyDepth: number, label: string) {
  const geometry = new THREE.PlaneGeometry(width * 0.66, keyDepth * 0.62);
  const uv = geometry.attributes.uv;
  const index = KEY_INDEX.get(label) ?? 0;
  const col = index % ATLAS_COLUMNS;
  const row = Math.floor(index / ATLAS_COLUMNS);
  const tileWidth = 1 / ATLAS_COLUMNS;
  const tileHeight = 1 / ATLAS_ROWS;
  const inset = 0.13;
  const left = col * tileWidth + inset * tileWidth;
  const right = (col + 1) * tileWidth - inset * tileWidth;
  const bottom = 1 - (row + 1) * tileHeight + inset * tileHeight;
  const top = 1 - row * tileHeight - inset * tileHeight;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, left + uv.getX(i) * (right - left), bottom + uv.getY(i) * (top - bottom));
  }
  uv.needsUpdate = true;
  return geometry;
}

export function RealisticKeyboard({
  accent,
  width = 0.42,
  depth = 0.16,
  formFactor = 'desktop',
}: {
  accent: string;
  width?: number;
  depth?: number;
  formFactor?: 'desktop' | 'laptop';
}) {
  const laptop = formFactor === 'laptop';
  const boardHeight = laptop ? 0.0032 : 0.024;
  const keyHeight = laptop ? 0.0035 : 0.009;
  const unit = width / 16.15;
  const rowPitch = depth / (KEY_ROWS.length - 0.2);
  const keyDepth = rowPitch * 0.82;
  const keyCenterY = boardHeight / 2 + keyHeight / 2 + (laptop ? 0.00025 : 0.0015);
  const legendTexture = useMemo(makeLegendAtlas, []);
  const keyRefs = useRef<Array<THREE.Group | null>>([]);
  const timingRef = useRef<Array<{ next: number; started: number }>>([]);
  const keys = useMemo(() => KEY_ROWS.flatMap((row, rowIndex) => {
    const totalUnits = row.reduce((sum, key) => sum + (key.units ?? 1), 0);
    let cursor = -totalUnits / 2;
    return row.map(key => {
      const units = key.units ?? 1;
      const keyWidth = units * unit - unit * 0.095;
      const item = {
        ...key,
        width: keyWidth,
        x: (cursor + units / 2) * unit,
        z: (rowIndex - (KEY_ROWS.length - 1) / 2) * rowPitch,
        legendGeometry: createLegendGeometry(keyWidth, keyDepth, key.label),
      };
      cursor += units;
      return item;
    });
  }), [depth, keyDepth, unit, width]);

  useEffect(() => {
    timingRef.current = keys.map(() => ({ next: THREE.MathUtils.randFloat(0.2, 9), started: -10 }));
    return () => {
      legendTexture.dispose();
      keys.forEach(key => key.legendGeometry.dispose());
    };
  }, [keys, legendTexture]);

  useFrame(({ clock }) => {
    const time = clock.getElapsedTime();
    keys.forEach((_, index) => {
      const key = keyRefs.current[index];
      const timing = timingRef.current[index];
      if (!key || !timing) return;
      if (time >= timing.next) {
        timing.started = time;
        timing.next = time + THREE.MathUtils.randFloat(5, 12);
      }
      const elapsed = time - timing.started;
      const press = elapsed >= 0 && elapsed < 0.12 ? Math.sin((elapsed / 0.12) * Math.PI) : 0;
      key.position.y = keyCenterY - press * keyHeight * 0.45;
    });
  });

  return (
    <group>
      <RoundedBox args={[width, boardHeight, depth]} radius={laptop ? 0.0015 : 0.006} smoothness={3} castShadow receiveShadow>
        <meshStandardMaterial color="#20232a" metalness={0.66} roughness={0.34} />
      </RoundedBox>
      <mesh position={[0, laptop ? boardHeight / 2 - 0.0005 : 0.011, 0]} receiveShadow>
        <boxGeometry args={[width * 0.96, laptop ? 0.001 : 0.003, depth * 0.91]} />
        <meshStandardMaterial color="#11141a" metalness={0.18} roughness={0.82} />
      </mesh>
      {keys.map((key, index) => (
        <group key={`${key.label}-${index}`} ref={node => { keyRefs.current[index] = node; }} position={[key.x, keyCenterY, key.z]}>
          <RoundedBox args={[key.width, keyHeight, keyDepth]} radius={laptop ? 0.0007 : 0.002} smoothness={2} castShadow receiveShadow>
            <meshStandardMaterial color={key.accent ? '#33343a' : '#292b31'} metalness={0.04} roughness={0.58} />
          </RoundedBox>
          <mesh geometry={key.legendGeometry} position={[0, keyHeight / 2 + 0.00015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <meshBasicMaterial map={legendTexture} transparent toneMapped={false} />
          </mesh>
        </group>
      ))}
      {!laptop && (
        <>
          <mesh position={[0, 0.0135, 0]}>
            <boxGeometry args={[width * 0.93, 0.001, depth * 0.825]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.24} transparent opacity={0.28} />
          </mesh>
          <mesh position={[width * 0.448, 0.0135, -depth * 0.431]}>
            <boxGeometry args={[0.018, 0.002, 0.004]} />
            <meshStandardMaterial color="#b8c0cc" metalness={0.72} roughness={0.25} />
          </mesh>
        </>
      )}
    </group>
  );
}
