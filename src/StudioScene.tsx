import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, OrbitControls, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsType } from 'three-stdlib';

export type Station = 'projects' | 'about' | 'skills' | 'contact';

type BoxProps = {
  at: [number, number, number];
  size: [number, number, number];
  color: string;
  metal?: number;
  rough?: number;
  radius?: number;
  glow?: string;
};

function Box({ at, size, color, metal = .25, rough = .45, radius = .035, glow }: BoxProps) {
  return <RoundedBox position={at} args={size} radius={Math.min(radius, ...size.map(v => v / 2.1))} smoothness={2} castShadow receiveShadow>
    <meshStandardMaterial color={color} metalness={metal} roughness={rough} emissive={glow || '#000000'} emissiveIntensity={glow ? .8 : 0} />
  </RoundedBox>;
}

function ScreenTexture() {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 560;
    const ctx = canvas.getContext('2d')!;
    const bg = ctx.createLinearGradient(0, 0, 1024, 560);
    bg.addColorStop(0, '#142a3e');
    bg.addColorStop(1, '#07101b');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1024, 560);
    ctx.strokeStyle = '#244054';
    ctx.lineWidth = 1;
    for (let x = 0; x < 1024; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 560); ctx.stroke(); }
    for (let y = 0; y < 560; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1024, y); ctx.stroke(); }
    ctx.fillStyle = '#8adff0';
    ctx.font = 'bold 24px monospace';
    ctx.fillText('DK / STUDIO', 36, 48);
    ctx.fillStyle = '#628da6';
    ctx.font = '18px monospace';
    ctx.fillText('PORTFOLIO WORKSPACE', 36, 84);
    ctx.strokeStyle = '#42647b';
    ctx.strokeRect(32, 112, 480, 400);
    ctx.fillStyle = '#c3eafa';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText('Dveej Kotiya', 60, 176);
    ctx.fillStyle = '#8cb4c9';
    ctx.font = '22px sans-serif';
    ctx.fillText('Developer & AI enthusiast', 60, 215);
    ['AquaServe', 'MyPersonalAI', 'SmartBus'].forEach((label, i) => {
      const y = 260 + i * 70;
      ctx.fillStyle = '#1c3548';
      ctx.fillRect(60, y, 420, 53);
      ctx.fillStyle = '#73d6e7';
      ctx.fillRect(60, y, 5, 53);
      ctx.font = '20px monospace';
      ctx.fillText(label, 83, y + 34);
    });
    const glow = ctx.createRadialGradient(758, 284, 12, 758, 284, 160);
    glow.addColorStop(0, '#86ecff');
    glow.addColorStop(.35, '#287d9c');
    glow.addColorStop(1, '#132b40');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(758, 284, 130, 0, Math.PI * 2); ctx.fill();
    [70, 88, 108, 140, 153].forEach(r => {
      ctx.strokeStyle = '#75d9ed'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(758, 284, r, 0, Math.PI * 2); ctx.stroke();
    });
    ctx.fillStyle = '#a8efff'; ctx.font = '18px monospace'; ctx.fillText('CORE ONLINE', 678, 480);
    const result = new THREE.CanvasTexture(canvas);
    result.colorSpace = THREE.SRGBColorSpace;
    return result;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

function Monitor({ onSelect, display }: { onSelect: () => void; display: ReactNode }) {
  const texture = ScreenTexture();
  return <group onClick={event => { event.stopPropagation(); onSelect(); }}>
    <Box at={[0, 1.11, -.38]} size={[.8, .05, .43]} color="#282c36" metal={.7} />
    <Box at={[0, 1.42, -.43]} size={[.13, .62, .12]} color="#333943" metal={.8} />
    <Box at={[0, 1.94, -.44]} size={[1.88, 1.06, .13]} color="#171e29" metal={.7} radius={.06} />
    <mesh position={[0, 1.95, -.367]}>
      <planeGeometry args={[1.76, .94]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
    {display && <Html transform distanceFactor={1} position={[0, 1.95, -.36]} pointerEvents="auto">
      <div className="monitor-surface">{display}</div>
    </Html>}
    <Box at={[.79, 1.445, -.36]} size={[.045, .012, .012]} color="#78eaff" glow="#38bfe5" />
  </group>;
}

function Keyboard() {
  return <group position={[0, 1.11, .32]}>
    <Box at={[0, 0, 0]} size={[1.25, .055, .39]} color="#20242c" metal={.55} />
    {Array.from({ length: 4 }, (_, row) => Array.from({ length: 12 }, (_, col) =>
      <mesh key={`${row}-${col}`} position={[-.55 + col * .1, .045, -.14 + row * .085]}>
        <boxGeometry args={[.078, .026, .062]} />
        <meshStandardMaterial color={col % 4 === 0 ? '#a54035' : '#39414c'} emissive={col % 4 === 0 ? '#6d2119' : '#102c35'} emissiveIntensity={.45} />
      </mesh>
    ))}
  </group>;
}

function Speaker({ x }: { x: number }) {
  return <group position={[x, 1.39, -.42]}>
    <Box at={[0, 0, 0]} size={[.28, .56, .28]} color="#252731" radius={.045} />
    {[.12, -.12].map(y => <group key={y} position={[0, y, .145]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[.09, .09, .018, 24]} /><meshStandardMaterial color="#111821" metalness={.5} /></mesh>
      <mesh><torusGeometry args={[.073, .009, 8, 24]} /><meshStandardMaterial color="#e39450" emissive="#a34b22" emissiveIntensity={.3} /></mesh>
    </group>)}
  </group>;
}

function Chair({ onSelect }: { onSelect: () => void }) {
  return <group position={[0, 0, 1.55]} onClick={event => { event.stopPropagation(); onSelect(); }}>
    <mesh position={[0, .35, 0]} castShadow><cylinderGeometry args={[.07, .09, .48, 16]} /><meshStandardMaterial color="#60646c" metalness={.8} roughness={.3} /></mesh>
    {Array.from({ length: 5 }, (_, i) => <group key={i} rotation={[0, i * Math.PI * 2 / 5, 0]}>
      <Box at={[0, .15, .25]} size={[.075, .07, .52]} color="#292d35" metal={.7} />
      <mesh position={[0, .08, .48]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[.075, .075, .07, 16]} /><meshStandardMaterial color="#161a21" /></mesh>
    </group>)}
    <Box at={[0, .62, 0]} size={[.73, .15, .68]} color="#242932" radius={.07} />
    <Box at={[0, .7, 0]} size={[.64, .045, .58]} color="#71332d" radius={.02} />
    <group position={[0, 1.06, .31]} rotation={[.12, 0, 0]}>
      <Box at={[0, 0, 0]} size={[.68, .86, .12]} color="#252a34" radius={.06} />
      <Box at={[0, .01, -.07]} size={[.53, .71, .055]} color="#78362f" radius={.025} />
      <Box at={[0, .48, 0]} size={[.45, .19, .14]} color="#30343d" radius={.06} />
    </group>
    {[-.43, .43].map(x => <group key={x}>
      <Box at={[x, .77, .08]} size={[.055, .3, .055]} color="#3b4049" />
      <Box at={[x, .93, .01]} size={[.12, .06, .4]} color="#20252d" />
    </group>)}
  </group>;
}

function AvengersHologram({ onSelect }: { onSelect: () => void }) {
  const ring = useRef<THREE.Group>(null);
  const emblem = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-.4, -.46); shape.lineTo(-.12, .48); shape.lineTo(.12, .48);
    shape.lineTo(.4, -.46); shape.lineTo(.19, -.46); shape.lineTo(.11, -.17);
    shape.lineTo(-.12, -.17); shape.lineTo(-.2, -.46); shape.closePath();
    const hole = new THREE.Path();
    hole.moveTo(-.07, .02); hole.lineTo(.06, .02); hole.lineTo(0, .27); hole.closePath();
    shape.holes.push(hole);
    return shape;
  }, []);
  const reducedMotion = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  useFrame((_, delta) => { if (ring.current && !reducedMotion) ring.current.rotation.z += delta * .12; });
  return <group position={[-2.15, .05, -.9]} onClick={event => { event.stopPropagation(); onSelect(); }}>
    <mesh position={[0, .11, 0]} castShadow><cylinderGeometry args={[.3, .34, .2, 32]} /><meshStandardMaterial color="#36313a" metalness={.7} /></mesh>
    <mesh position={[0, .22, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[.23, .018, 8, 40]} /><meshStandardMaterial color="#8ceaff" emissive="#39a8cc" emissiveIntensity={1.5} /></mesh>
    <group position={[0, 1.38, 0]} rotation={[0, .5, 0]}>
      <group ref={ring}>
        {[.51, .56].map(radius => <mesh key={radius}><torusGeometry args={[radius, .009, 8, 64]} /><meshStandardMaterial color="#69d7ff" emissive="#2189c5" emissiveIntensity={1.7} /></mesh>)}
        {Array.from({ length: 24 }, (_, i) => <group key={i} rotation={[0, 0, i * Math.PI / 12]}>
          <mesh position={[0, .54, 0]}><boxGeometry args={[.012, i % 3 === 0 ? .06 : .025, .015]} /><meshStandardMaterial color="#a7ecff" emissive="#3ba5e0" emissiveIntensity={1.2} /></mesh>
        </group>)}
      </group>
      <mesh><extrudeGeometry args={[emblem, { depth: .035, bevelEnabled: true, bevelSize: .012, bevelThickness: .01, bevelSegments: 2 }]} /><meshStandardMaterial color="#d1efff" metalness={.65} roughness={.22} emissive="#247bb4" emissiveIntensity={.8} /></mesh>
      <mesh position={[.18, -.12, .04]}><boxGeometry args={[.58, .045, .035]} /><meshStandardMaterial color="#9be9ff" emissive="#248ac0" emissiveIntensity={1} /></mesh>
    </group>
  </group>;
}

function Studio({ onSelect, display }: { onSelect: (station: Station) => void; display: ReactNode }) {
  return <>
    <ambientLight intensity={1.15} />
    <directionalLight position={[4, 8, 5]} intensity={2.1} castShadow shadow-mapSize={[1024, 1024]} />
    <pointLight position={[-2, 2.5, 1]} intensity={18} color="#df5640" distance={7} />
    <pointLight position={[1, 3, -2]} intensity={30} color="#42bce8" distance={7} />
    <Box at={[0, -.17, 0]} size={[5.8, .28, 4.8]} color="#24252d" metal={.55} radius={.13} />
    <Box at={[0, -.31, 0]} size={[5.6, .07, 4.6]} color="#823a30" metal={.7} radius={.03} />
    <gridHelper args={[4.6, 18, '#376277', '#303b48']} position={[0, -.022, 0]} />
    {[-2.32, 2.32].map(z => <Box key={z} at={[0, -.018, z]} size={[5.3, .018, .026]} color="#76d6f4" glow="#2288b5" radius={.008} />)}
    {[-2.65, 2.65].map(x => <Box key={x} at={[x, -.018, 0]} size={[.026, .018, 4.6]} color="#eab875" glow="#9e5a27" radius={.008} />)}
    <Box at={[0, 1.02, 0]} size={[3.45, .13, 1.34]} color="#623b2c" metal={.25} rough={.38} radius={.07} />
    <Box at={[0, .94, 0]} size={[3.4, .045, 1.3]} color="#ae5537" metal={.65} />
    {[-1.45, 1.45].map(x => <group key={x}>
      <Box at={[x, .49, 0]} size={[.13, .9, 1.03]} color="#292b34" metal={.7} />
      <Box at={[x, .08, 0]} size={[.32, .09, 1.13]} color="#33343c" metal={.7} />
    </group>)}
    <Monitor onSelect={() => onSelect('projects')} display={display} />
    <Speaker x={-1.27} /><Speaker x={1.27} />
    <group onClick={event => { event.stopPropagation(); onSelect('skills'); }}><Keyboard /></group>
    <group position={[1.04, 1.12, .34]} onClick={event => { event.stopPropagation(); onSelect('skills'); }}>
      <mesh scale={[.105, .065, .17]} castShadow><sphereGeometry args={[1, 20, 16]} /><meshStandardMaterial color="#272d37" metalness={.6} roughness={.3} /></mesh>
      <Box at={[0, .061, -.035]} size={[.018, .012, .05]} color="#73d9eb" glow="#3b9ebc" />
    </group>
    <Chair onSelect={() => onSelect('about')} />
    <AvengersHologram onSelect={() => onSelect('contact')} />
  </>;
}

function CameraControls({ resetKey, focused }: { resetKey: number; focused: boolean }) {
  const controls = useRef<OrbitControlsType>(null);
  const saved = useRef<{ position: THREE.Vector3; target: THREE.Vector3 } | null>(null);
  const { camera, size } = useThree();
  useEffect(() => { if (resetKey > 0 && !focused) controls.current?.reset(); }, [resetKey, focused]);
  useEffect(() => {
    const control = controls.current;
    if (!control) return;
    if (focused) {
      if (!saved.current) saved.current = { position: camera.position.clone(), target: control.target.clone() };
      const aspect = Math.max(size.width, 1) / Math.max(size.height, 1);
      const halfFov = Math.tan(39 * Math.PI / 360);
      const distance = Math.max(.94 / (2 * halfFov), 1.76 / (2 * halfFov * aspect)) * 1.16;
      control.target.set(0, 1.95, -.36);
      camera.position.set(0, 1.95, -.36 + distance);
      camera.lookAt(control.target);
    } else if (saved.current) {
      camera.position.copy(saved.current.position);
      control.target.copy(saved.current.target);
      saved.current = null;
      control.update();
    }
  }, [camera, focused, size.width, size.height]);
  return <OrbitControls ref={controls} makeDefault enabled={!focused} target={[0, .95, 0]} enableDamping dampingFactor={.08} minDistance={4.2} maxDistance={14} maxPolarAngle={Math.PI / 2.05} />;
}

export function StudioScene({ onSelect, resetKey, station, display }: { onSelect: (station: Station) => void; resetKey: number; station: Station | null; display: ReactNode }) {
  return <Canvas shadows dpr={[1, 1.5]} camera={{ position: [6.3, 4.5, 7.5], fov: 39 }} gl={{ antialias: true, alpha: true }}>
    <Studio onSelect={onSelect} display={display} />
    <CameraControls resetKey={resetKey} focused={!!station} />
  </Canvas>;
}
