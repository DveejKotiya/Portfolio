import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { ZoneId } from '../../data/portfolio';
import { RoomTheme } from '../../data/themes';
import { InteractiveGroup, InteractiveTarget } from './InteractiveGroup';

interface IronManRobotBayProps {
  activeZone: ZoneId;
  theme: RoomTheme;
  arcReactorBoost: boolean;
  hoveredTarget: InteractiveTarget | null;
  onHoverChange: (target: InteractiveTarget | null) => void;
  onActivate: (target: InteractiveTarget) => void;
}

interface ArmorSurfaceMaps {
  color: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
}

function createArmorSurfaceMaps(): ArmorSurfaceMaps {
  const size = 256;
  const makeCanvas = () => {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    return canvas;
  };
  const colorCanvas = makeCanvas();
  const roughCanvas = makeCanvas();
  const bumpCanvas = makeCanvas();
  const colorContext = colorCanvas.getContext('2d');
  const roughContext = roughCanvas.getContext('2d');
  const bumpContext = bumpCanvas.getContext('2d');
  if (!colorContext || !roughContext || !bumpContext) {
    throw new Error('Could not create Iron Man armor textures.');
  }

  const colorPixels = colorContext.createImageData(size, size);
  const roughPixels = roughContext.createImageData(size, size);
  const bumpPixels = bumpContext.createImageData(size, size);
  let seed = 85085;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let pixel = 0; pixel < size * size; pixel += 1) {
    const grain = random();
    const colorValue = 248 + Math.floor(grain * 8);
    const roughValue = 170 + Math.floor(random() * 76);
    const bumpValue = 120 + Math.floor(random() * 17);
    const offset = pixel * 4;
    for (const data of [colorPixels.data, roughPixels.data, bumpPixels.data]) {
      data[offset + 3] = 255;
    }
    colorPixels.data[offset] = colorValue;
    colorPixels.data[offset + 1] = colorValue;
    colorPixels.data[offset + 2] = colorValue;
    roughPixels.data[offset] = roughValue;
    roughPixels.data[offset + 1] = roughValue;
    roughPixels.data[offset + 2] = roughValue;
    bumpPixels.data[offset] = bumpValue;
    bumpPixels.data[offset + 1] = bumpValue;
    bumpPixels.data[offset + 2] = bumpValue;
  }
  colorContext.putImageData(colorPixels, 0, 0);
  roughContext.putImageData(roughPixels, 0, 0);
  bumpContext.putImageData(bumpPixels, 0, 0);

  // Fine directional polish lines and a few restrained paint scuffs.
  colorContext.globalAlpha = 0.14;
  colorContext.strokeStyle = '#252a32';
  colorContext.lineWidth = 0.7;
  for (let line = 0; line < 210; line += 1) {
    const x = random() * size;
    const y = random() * size;
    colorContext.beginPath();
    colorContext.moveTo(x, y);
    colorContext.lineTo(x + (random() - 0.5) * 1.6, y + 1 + random() * 9);
    colorContext.stroke();
  }
  colorContext.globalAlpha = 1;

  const prepare = (canvas: HTMLCanvasElement, color = false) => {
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(1.5, 1.5);
    texture.anisotropy = 4;
    if (color) texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  };
  return {
    color: prepare(colorCanvas, true),
    roughness: prepare(roughCanvas),
    bump: prepare(bumpCanvas),
  };
}

function ArmorPanel({
  position,
  size,
  color,
  surface,
  radius = 0.012,
}: {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  surface: ArmorSurfaceMaps;
  radius?: number;
}) {
  return (
    <RoundedBox
      position={position}
      args={size}
      radius={radius}
      smoothness={3}
      bevelSegments={2}
      castShadow
      receiveShadow
    >
      <meshPhysicalMaterial color={color} map={surface.color} roughnessMap={surface.roughness} bumpMap={surface.bump} bumpScale={0.0012} metalness={0.82} roughness={0.28} clearcoat={0.82} clearcoatRoughness={0.18} />
    </RoundedBox>
  );
}

function ChestArmorPlate({ side, color, surface }: { side: -1 | 1; color: string; surface: ArmorSurfaceMaps }) {
  const shape = useMemo(() => {
    const plate = new THREE.Shape();
    plate.moveTo(-0.018, 0.084);
    plate.quadraticCurveTo(0.024, 0.096, 0.052, 0.073);
    plate.quadraticCurveTo(0.074, 0.055, 0.071, 0.022);
    plate.quadraticCurveTo(0.066, -0.025, 0.043, -0.066);
    plate.quadraticCurveTo(0.026, -0.087, 0.004, -0.082);
    plate.quadraticCurveTo(-0.035, -0.075, -0.045, -0.038);
    plate.quadraticCurveTo(-0.052, 0.004, -0.043, 0.045);
    plate.quadraticCurveTo(-0.039, 0.074, -0.018, 0.084);
    return plate;
  }, []);

  return (
    <group position={[side * 0.115, 1.29, 0.13]} scale={[side, 1, 1]}>
      <mesh castShadow receiveShadow>
        <extrudeGeometry args={[shape, { depth: 0.018, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.004, bevelSegments: 3, curveSegments: 4 }]} />
        <meshPhysicalMaterial
          color={color}
          map={surface.color}
          roughnessMap={surface.roughness}
          bumpMap={surface.bump}
          bumpScale={0.001}
          metalness={0.84}
          roughness={0.27}
          clearcoat={0.84}
          clearcoatRoughness={0.18}
        />
      </mesh>
      <mesh position={[0.017, 0.048, 0.02]}>
        <boxGeometry args={[0.014, 0.003, 0.001]} />
        <meshStandardMaterial color="#e5bc6d" metalness={0.82} roughness={0.28} />
      </mesh>
    </group>
  );
}

export function IronManRobotBay({
  activeZone,
  theme,
  arcReactorBoost,
  hoveredTarget,
  onHoverChange,
  onActivate,
}: IronManRobotBayProps) {
  const hovered = hoveredTarget?.kind === 'zone' && hoveredTarget.id === 'arcade';

  const bodyRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const scanRingRef = useRef<THREE.Mesh>(null);
  const chestCoreRef = useRef<THREE.MeshStandardMaterial>(null);
  const armorSurface = useMemo(createArmorSurfaceMaps, []);
  const reactorFrameShape = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.05);
    shape.lineTo(0.046, -0.035);
    shape.lineTo(-0.046, -0.035);
    shape.closePath();
    return shape;
  }, []);
  const reactorCoreShape = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.032);
    shape.lineTo(0.03, -0.023);
    shape.lineTo(-0.03, -0.023);
    shape.closePath();
    return shape;
  }, []);
  const faceplateShape = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.073, 0.037);
    shape.lineTo(-0.062, 0.071);
    shape.lineTo(-0.032, 0.087);
    shape.lineTo(0.032, 0.087);
    shape.lineTo(0.062, 0.071);
    shape.lineTo(0.073, 0.037);
    shape.lineTo(0.057, -0.041);
    shape.lineTo(0.035, -0.074);
    shape.lineTo(0, -0.089);
    shape.lineTo(-0.035, -0.074);
    shape.lineTo(-0.057, -0.041);
    shape.closePath();
    return shape;
  }, []);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();

    // Subtle heroic idle breathing & micro-stabilizer float
    if (bodyRef.current) {
      bodyRef.current.position.y = 0.14 + Math.sin(t * 1.6) * 0.012;
      // Turn the chest toward the overview camera, then toward the suit-bay camera on focus.
      const facing = activeZone === 'arcade' ? -1.04 : 0.72;
      bodyRef.current.rotation.y = THREE.MathUtils.damp(bodyRef.current.rotation.y, facing, 2.8, delta);
    }

    // Autonomous helmet sensor scan
    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(t * 0.65) * 0.24;
      headRef.current.rotation.x = Math.sin(t * 1.1) * 0.04;
    }

    // Articulated arm repulsor idle poise
    if (leftArmRef.current) {
      // Keep the left arm relaxed at the suit's side.
      leftArmRef.current.rotation.z = 0.14 + Math.sin(t * 1.1) * 0.018;
      leftArmRef.current.rotation.x = -0.12 + Math.cos(t * 0.9) * 0.025;
    }
    if (rightArmRef.current) {
      rightArmRef.current.rotation.z = -0.14 - Math.sin(t * 1.4) * 0.03;
      rightArmRef.current.rotation.x = -0.1 + Math.sin(t * 1.1) * 0.04;
    }

    // Suit-up gantry scanner ring sweep
    if (scanRingRef.current) {
      scanRingRef.current.position.y = 0.92 + Math.sin(t * 1.2) * 0.72;
      scanRingRef.current.rotation.z = t * 0.8;
    }

    // Chest Arc Reactor pulse
    if (chestCoreRef.current) {
      const base = arcReactorBoost ? 2.8 : 1.5;
      chestCoreRef.current.emissiveIntensity = base + Math.sin(t * 3.0) * 0.45;
    }
  });

  // Attachment-inspired Mark suit colorway: gold structural shells with crimson plate accents.
  const armorRed = '#bd8b3c';
  const armorGold = '#95151b';
  const innerAlloy = '#171a20';
  const arcColor = theme.rgbSecondary;

  return (
    <InteractiveGroup
      target={{ kind: 'zone', id: 'arcade' }}
      position={[2.32, 0, 1.58]}
      onHoverChange={onHoverChange}
      onActivate={onActivate}
    >
      {/* Suit-Up Circular Titanium Plinth */}
      <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.58, 0.64, 0.08, 36]} />
        <meshStandardMaterial
          color={hovered ? '#252938' : '#141620'}
          metalness={0.78}
          roughness={0.3}
        />
      </mesh>
      <mesh position={[0, 0.095, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.45, 0.5, 0.04, 36]} />
        <meshStandardMaterial color="#1b1e2b" metalness={0.82} roughness={0.25} />
      </mesh>

      {/* Glowing Base Arc Ring */}
      <mesh position={[0, 0.118, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.36, 0.42, 36]} />
        <meshStandardMaterial
          color={arcColor}
          emissive={arcColor}
          emissiveIntensity={hovered ? 3.2 : 2.1}
        />
      </mesh>

      {/* Suit Gantry Vertical Pillars & Top Halo */}
      {[-0.52, 0.52].map((gx, idx) => (
        <group key={idx} position={[gx, 1.06, -0.05]}>
          <mesh castShadow>
            <boxGeometry args={[0.06, 2.02, 0.09]} />
            <meshStandardMaterial color="#191c28" metalness={0.8} roughness={0.32} />
          </mesh>
          <mesh position={[idx === 0 ? 0.034 : -0.034, 0, 0]}>
            <boxGeometry args={[0.008, 1.84, 0.015]} />
            <meshStandardMaterial
              color={arcColor}
              emissive={arcColor}
              emissiveIntensity={arcReactorBoost ? 2.0 : 0.9}
            />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 2.07, -0.05]} castShadow>
        <boxGeometry args={[1.12, 0.08, 0.24]} />
        <meshStandardMaterial color="#151824" metalness={0.82} roughness={0.28} />
      </mesh>
      <mesh position={[0, 2.02, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.38, 0.014, 10, 32]} />
        <meshStandardMaterial
          color={arcColor}
          emissive={arcColor}
          emissiveIntensity={arcReactorBoost ? 2.4 : 1.1}
        />
      </mesh>

      {/* Moving Laser Scanner Ring */}
      <mesh ref={scanRingRef} position={[0, 1.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.42, 0.005, 8, 36]} />
        <meshBasicMaterial color={arcColor} transparent opacity={hovered ? 0.85 : 0.42} />
      </mesh>

      {/* Articulated Iron Man Mark-85 Armor Robot */}
      <group ref={bodyRef} position={[0, 0.14, 0]}>
        {/* Left & Right Armored Legs */}
        {[-0.125, 0.125].map((lx, idx) => (
          <group key={idx} position={[lx, 0, 0]}>
            {/* Armored Boot */}
            <mesh position={[0, 0.045, 0.03]} castShadow>
              <boxGeometry args={[0.12, 0.09, 0.22]} />
              <meshPhysicalMaterial color={armorRed} map={armorSurface.color} roughnessMap={armorSurface.roughness} bumpMap={armorSurface.bump} bumpScale={0.001} metalness={0.82} roughness={0.29} clearcoat={0.72} clearcoatRoughness={0.2} />
            </mesh>
            <ArmorPanel position={[0, 0.056, 0.133]} size={[0.094, 0.055, 0.025]} color="#a71920" surface={armorSurface} radius={0.018} />
            <mesh position={[0, 0.012, 0.03]} castShadow>
              <boxGeometry args={[0.125, 0.025, 0.225]} />
              <meshStandardMaterial color="#20232b" metalness={0.62} roughness={0.48} />
            </mesh>
            {/* Red armored shin */}
            <mesh position={[0, 0.26, 0]} castShadow>
              <cylinderGeometry args={[0.068, 0.056, 0.36, 14]} />
              <meshPhysicalMaterial color={armorRed} map={armorSurface.color} roughnessMap={armorSurface.roughness} bumpMap={armorSurface.bump} bumpScale={0.001} metalness={0.82} roughness={0.29} clearcoat={0.65} clearcoatRoughness={0.2} />
            </mesh>
            <mesh position={[idx === 0 ? -0.035 : 0.035, 0.26, 0.046]} castShadow>
              <boxGeometry args={[0.018, 0.25, 0.012]} />
              <meshPhysicalMaterial color={armorGold} map={armorSurface.color} roughnessMap={armorSurface.roughness} metalness={0.86} roughness={0.27} clearcoat={0.72} clearcoatRoughness={0.2} />
            </mesh>
            <ArmorPanel position={[idx === 0 ? 0.012 : -0.012, 0.26, 0.056]} size={[0.082, 0.27, 0.026]} color={idx === 0 ? '#a5161d' : '#891219'} surface={armorSurface} radius={0.026} />
            {/* Knee Joint */}
            <mesh position={[0, 0.46, 0.015]} castShadow>
              <sphereGeometry args={[0.064, 14, 14]} />
              <meshStandardMaterial color={innerAlloy} metalness={0.75} roughness={0.32} />
            </mesh>
            <ArmorPanel position={[0, 0.46, 0.057]} size={[0.092, 0.084, 0.028]} color="#b01820" surface={armorSurface} radius={0.03} />
            {/* Sculpted crimson thigh armor with gold side inlays */}
            <mesh position={[0, 0.65, 0]} castShadow>
              <cylinderGeometry args={[0.08, 0.066, 0.34, 14]} />
              <meshPhysicalMaterial color={armorRed} map={armorSurface.color} roughnessMap={armorSurface.roughness} bumpMap={armorSurface.bump} bumpScale={0.001} metalness={0.82} roughness={0.29} clearcoat={0.65} clearcoatRoughness={0.2} />
            </mesh>
            <mesh position={[idx === 0 ? -0.04 : 0.04, 0.65, 0]} castShadow>
              <boxGeometry args={[0.02, 0.25, 0.13]} />
              <meshPhysicalMaterial color={armorGold} map={armorSurface.color} roughnessMap={armorSurface.roughness} metalness={0.86} roughness={0.27} clearcoat={0.72} clearcoatRoughness={0.2} />
            </mesh>
            <ArmorPanel position={[0, 0.65, 0.067]} size={[0.07, 0.26, 0.03]} color={idx === 0 ? '#a71920' : '#92121a'} surface={armorSurface} radius={0.024} />
          </group>
        ))}

        {/* Pelvis / Hip Assembly */}
        <mesh position={[0, 0.84, 0]} castShadow>
          <boxGeometry args={[0.34, 0.12, 0.19]} />
          <meshStandardMaterial color={armorRed} metalness={0.84} roughness={0.22} />
        </mesh>
        {[-1, 1].map((side) => (
          <ArmorPanel key={`hip-${side}`} position={[side * 0.105, 0.85, 0.106]} size={[0.13, 0.105, 0.035]} color={side < 0 ? '#a71920' : '#851018'} surface={armorSurface} radius={0.028} />
        ))}

        {/* Waist / Ab Rib Segments */}
        <mesh position={[0, 0.99, 0]} castShadow>
          <cylinderGeometry args={[0.165, 0.14, 0.22, 16]} />
          <meshStandardMaterial color={innerAlloy} metalness={0.76} roughness={0.34} />
        </mesh>
        {[-1, 0, 1].flatMap((column) =>
          [0, 1, 2].map((row) => (
            <ArmorPanel
              key={`ab-plate-${column}-${row}`}
              position={[column * 0.075, 0.94 + row * 0.052, 0.151 + (1 - Math.abs(column)) * 0.016]}
              size={[0.068, 0.043, 0.022]}
              color={column === 0 ? '#bd8b3c' : '#95151b'}
              surface={armorSurface}
              radius={0.013}
            />
          ))
        )}

        {/* Tapered, layered chest shell */}
        <mesh position={[0, 1.24, 0]} scale={[1, 1, 0.55]} castShadow>
          <cylinderGeometry args={[0.22, 0.15, 0.34, 12, 1]} />
          <meshPhysicalMaterial color={armorRed} map={armorSurface.color} roughnessMap={armorSurface.roughness} bumpMap={armorSurface.bump} bumpScale={0.001} metalness={0.82} roughness={0.3} clearcoat={0.72} clearcoatRoughness={0.18} />
        </mesh>
        <mesh position={[0, 1.31, 0.045]} scale={[1.02, 0.82, 0.42]} castShadow>
          <sphereGeometry args={[0.2, 24, 16]} />
          <meshPhysicalMaterial color={armorRed} map={armorSurface.color} roughnessMap={armorSurface.roughness} bumpMap={armorSurface.bump} bumpScale={0.001} metalness={0.82} roughness={0.3} clearcoat={0.76} clearcoatRoughness={0.17} />
        </mesh>
        {/* Formed pectoral plates follow the chest taper and leave the reactor clear. */}
        <ChestArmorPlate side={-1} color="#a9141c" surface={armorSurface} />
        <ChestArmorPlate side={1} color="#8d1018" surface={armorSurface} />
        <ArmorPanel position={[0, 1.105, 0.133]} size={[0.25, 0.055, 0.04]} color="#781018" surface={armorSurface} radius={0.02} />
        {/* Small recessed fasteners ground the chest plates as assembled hardware. */}
        {[-1, 1].map((side) => (
          <group key={`chest-fastener-${side}`} position={[side * 0.19, 1.34, 0.145]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh>
              <cylinderGeometry args={[0.009, 0.009, 0.006, 8]} />
              <meshStandardMaterial color="#343842" metalness={0.85} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0, 0.004]}>
              <circleGeometry args={[0.003, 6]} />
              <meshStandardMaterial color="#d9b66f" metalness={0.82} roughness={0.26} />
            </mesh>
          </group>
        ))}
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.105, 1.31, 0.09]} scale={[1, 0.78, 0.38]} rotation={[0, 0, side * -0.12]} castShadow>
            <sphereGeometry args={[0.105, 18, 12]} />
            <meshPhysicalMaterial color={side < 0 ? '#b41c20' : '#8d1219'} map={armorSurface.color} roughnessMap={armorSurface.roughness} bumpMap={armorSurface.bump} bumpScale={0.001} metalness={0.84} roughness={0.3} clearcoat={0.78} clearcoatRoughness={0.18} />
          </mesh>
        ))}
        {/* Crimson collar / clavicle trim */}
        <mesh position={[0, 1.405, 0.04]} castShadow>
          <boxGeometry args={[0.28, 0.045, 0.16]} />
          <meshPhysicalMaterial color={armorGold} map={armorSurface.color} roughnessMap={armorSurface.roughness} metalness={0.88} roughness={0.25} clearcoat={0.72} clearcoatRoughness={0.2} />
        </mesh>

        {/* Glowing Chest Arc Reactor */}
        <group position={[0, 1.24, 0.126]}>
          <mesh position={[0, 0, 0.002]} castShadow>
            <extrudeGeometry args={[reactorFrameShape, { depth: 0.018, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2 }]} />
            <meshPhysicalMaterial color="#d8dce2" metalness={0.94} roughness={0.2} clearcoat={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.021]}>
            <shapeGeometry args={[reactorCoreShape]} />
            <meshStandardMaterial
              ref={chestCoreRef}
              color="#f5fbff"
              emissive={arcColor}
              emissiveIntensity={2.8}
            />
          </mesh>
          <mesh position={[0, 0, 0.022]}>
            <shapeGeometry args={[reactorCoreShape]} />
            <meshBasicMaterial
              color={arcColor}
              transparent
              opacity={arcReactorBoost ? 0.36 : 0.2}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </group>

        {/* Articulated Left Arm + Palm Repulsor */}
        <group ref={leftArmRef} position={[-0.27, 1.35, 0]} rotation={[0, 0, 0.14]}>
          {/* Shoulder Pauldron */}
          <mesh position={[-0.005, 0.015, 0]} scale={[1.2, 0.82, 0.62]} castShadow>
            <sphereGeometry args={[0.095, 20, 16]} />
            <meshPhysicalMaterial color={armorRed} map={armorSurface.color} roughnessMap={armorSurface.roughness} bumpMap={armorSurface.bump} bumpScale={0.001} metalness={0.84} roughness={0.28} clearcoat={0.82} clearcoatRoughness={0.18} />
          </mesh>
          <ArmorPanel position={[-0.005, 0.015, 0.043]} size={[0.155, 0.09, 0.05]} color="#a4171e" surface={armorSurface} radius={0.038} />
          {/* Segmented upper-arm shell */}
          <mesh position={[0, -0.16, 0]} castShadow>
            <cylinderGeometry args={[0.065, 0.052, 0.25, 14]} />
            <meshPhysicalMaterial color={armorRed} map={armorSurface.color} roughnessMap={armorSurface.roughness} bumpMap={armorSurface.bump} bumpScale={0.001} metalness={0.84} roughness={0.29} clearcoat={0.8} clearcoatRoughness={0.2} />
          </mesh>
          <ArmorPanel position={[0, -0.16, 0.052]} size={[0.082, 0.205, 0.034]} color="#91131a" surface={armorSurface} radius={0.022} />
          <mesh position={[0, -0.16, 0.047]} castShadow>
            <boxGeometry args={[0.045, 0.19, 0.014]} />
            <meshStandardMaterial color={armorGold} metalness={0.86} roughness={0.25} />
          </mesh>
          <mesh position={[0, -0.295, 0.015]} castShadow>
            <sphereGeometry args={[0.058, 18, 14]} />
            <meshStandardMaterial color={innerAlloy} metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[0, -0.295, 0.015]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.052, 0.007, 8, 20]} />
            <meshStandardMaterial color="#8d929b" metalness={0.88} roughness={0.24} />
          </mesh>
          {/* Crimson Gauntlet Forearm */}
          <mesh position={[0, -0.4, 0.02]} rotation={[-0.12, 0, 0]} castShadow>
            <cylinderGeometry args={[0.058, 0.046, 0.26, 14]} />
            <meshPhysicalMaterial color="#8f1118" map={armorSurface.color} roughnessMap={armorSurface.roughness} bumpMap={armorSurface.bump} bumpScale={0.001} metalness={0.84} roughness={0.29} clearcoat={0.8} clearcoatRoughness={0.2} />
          </mesh>
          <ArmorPanel position={[0, -0.405, 0.063]} size={[0.078, 0.19, 0.025]} color="#a5161d" surface={armorSurface} radius={0.026} />
          <mesh position={[0, -0.41, 0.066]} rotation={[0.12, 0, 0]} castShadow>
            <boxGeometry args={[0.07, 0.18, 0.012]} />
            <meshPhysicalMaterial color={armorRed} map={armorSurface.color} roughnessMap={armorSurface.roughness} metalness={0.86} roughness={0.28} clearcoat={0.8} clearcoatRoughness={0.19} />
          </mesh>
          {/* Raised open palm and individually plated fingers */}
          <mesh position={[0, -0.55, 0.035]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.071, 0.066, 0.036, 20]} />
            <meshPhysicalMaterial color={armorRed} map={armorSurface.color} roughnessMap={armorSurface.roughness} metalness={0.86} roughness={0.28} clearcoat={0.8} clearcoatRoughness={0.19} />
          </mesh>
          {[-0.048, -0.016, 0.016, 0.048].map((x, finger) => (
            <group key={finger} position={[x, -0.63, 0.025]} rotation={[0, 0, (finger - 1.5) * 0.07]}>
              <mesh position={[0, -0.035, 0]} castShadow>
                <capsuleGeometry args={[0.012, 0.075, 4, 8]} />
                <meshStandardMaterial color={finger % 2 === 0 ? armorGold : armorRed} metalness={0.86} roughness={0.25} />
              </mesh>
              <mesh position={[0, -0.074, 0.002]} castShadow>
                <sphereGeometry args={[0.013, 10, 8]} />
                <meshStandardMaterial color={armorRed} metalness={0.86} roughness={0.24} />
              </mesh>
            </group>
          ))}
          <mesh position={[0.075, -0.56, 0.03]} rotation={[0, 0, -0.8]} castShadow>
            <capsuleGeometry args={[0.014, 0.07, 4, 8]} />
            <meshStandardMaterial color={armorGold} metalness={0.86} roughness={0.24} />
          </mesh>
          <mesh position={[0, -0.55, 0.057]}>
            <circleGeometry args={[0.025, 20]} />
            <meshBasicMaterial
              color={arcColor}
              transparent
              opacity={arcReactorBoost ? 0.68 : 0.48}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, -0.55, 0.061]}>
            <circleGeometry args={[0.016, 20]} />
            <meshStandardMaterial color="#f8fdff" emissive="#b9edff" emissiveIntensity={3.6} />
          </mesh>
        </group>

        {/* Articulated Right Arm + Palm Repulsor */}
        <group ref={rightArmRef} position={[0.27, 1.33, 0]} rotation={[0, 0, -0.14]}>
          <mesh position={[0, 0.02, 0]} scale={[1, 1, 0.68]} castShadow>
            <sphereGeometry args={[0.092, 16, 16]} />
            <meshPhysicalMaterial color={armorRed} map={armorSurface.color} roughnessMap={armorSurface.roughness} bumpMap={armorSurface.bump} bumpScale={0.001} metalness={0.84} roughness={0.28} clearcoat={0.82} clearcoatRoughness={0.18} />
          </mesh>
          <ArmorPanel position={[0, 0.02, 0.04]} size={[0.15, 0.09, 0.048]} color="#a4171e" surface={armorSurface} radius={0.036} />
          <mesh position={[0, -0.16, 0]} castShadow>
            <cylinderGeometry args={[0.056, 0.05, 0.26, 12]} />
            <meshPhysicalMaterial color={armorGold} map={armorSurface.color} roughnessMap={armorSurface.roughness} metalness={0.86} roughness={0.27} clearcoat={0.72} clearcoatRoughness={0.2} />
          </mesh>
          <mesh position={[0, -0.4, 0.02]} rotation={[-0.12, 0, 0]} castShadow>
            <cylinderGeometry args={[0.054, 0.044, 0.26, 12]} />
            <meshPhysicalMaterial color={armorRed} map={armorSurface.color} roughnessMap={armorSurface.roughness} bumpMap={armorSurface.bump} bumpScale={0.001} metalness={0.84} roughness={0.29} clearcoat={0.82} clearcoatRoughness={0.18} />
          </mesh>
          <ArmorPanel position={[0, -0.4, 0.059]} size={[0.071, 0.19, 0.024]} color="#901119" surface={armorSurface} radius={0.022} />
          <mesh position={[0, -0.55, 0.035]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.058, 0.052, 0.04, 18]} />
            <meshPhysicalMaterial color={armorRed} map={armorSurface.color} roughnessMap={armorSurface.roughness} metalness={0.86} roughness={0.28} clearcoat={0.78} clearcoatRoughness={0.2} />
          </mesh>
          <mesh position={[0, -0.55, 0.059]}>
            <circleGeometry args={[0.018, 18]} />
            <meshStandardMaterial color="#f8fdff" emissive="#b9edff" emissiveIntensity={3.2} />
          </mesh>
          <mesh position={[0, -0.55, 0.056]}>
            <circleGeometry args={[0.039, 20]} />
            <meshBasicMaterial
              color={arcColor}
              transparent
              opacity={arcReactorBoost ? 0.42 : 0.24}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </group>

        {/* Neck & sculpted red-and-gold Iron Man helmet */}
        <mesh position={[0, 1.43, 0]}>
          <cylinderGeometry args={[0.065, 0.075, 0.08, 14]} />
          <meshStandardMaterial color={innerAlloy} metalness={0.75} roughness={0.35} />
        </mesh>
        <group ref={headRef} position={[0, 1.56, 0]}>
        <mesh scale={[0.94, 1.08, 0.92]} castShadow>
            <sphereGeometry args={[0.105, 24, 18]} />
            <meshPhysicalMaterial color={armorGold} map={armorSurface.color} roughnessMap={armorSurface.roughness} bumpMap={armorSurface.bump} bumpScale={0.0008} metalness={0.88} roughness={0.27} clearcoat={0.82} clearcoatRoughness={0.18} />
          </mesh>
          {/* Angular faceplate with a real raised edge and cheek/jaw silhouette. */}
          <mesh position={[0, -0.003, 0.073]} castShadow>
            <extrudeGeometry args={[faceplateShape, { depth: 0.019, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2, curveSegments: 2 }]} />
            <meshPhysicalMaterial color={armorRed} map={armorSurface.color} roughnessMap={armorSurface.roughness} bumpMap={armorSurface.bump} bumpScale={0.0008} metalness={0.86} roughness={0.27} clearcoat={0.78} clearcoatRoughness={0.19} />
          </mesh>
          <mesh position={[0, -0.073, 0.098]} castShadow>
            <boxGeometry args={[0.055, 0.018, 0.014]} />
            <meshPhysicalMaterial color="#9f1019" metalness={0.84} roughness={0.26} clearcoat={0.7} />
          </mesh>
          {[-1, 1].map((side) => (
            <group key={`helmet-audio-module-${side}`} position={[side * 0.088, -0.004, 0.012]}>
              <mesh rotation={[0, Math.PI / 2, 0]}>
                <cylinderGeometry args={[0.029, 0.029, 0.018, 20]} />
                <meshStandardMaterial color="#252830" metalness={0.84} roughness={0.3} />
              </mesh>
              <mesh position={[side * 0.01, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                <cylinderGeometry args={[0.019, 0.019, 0.006, 20]} />
                <meshPhysicalMaterial color={armorGold} map={armorSurface.color} roughnessMap={armorSurface.roughness} metalness={0.88} roughness={0.25} clearcoat={0.78} />
              </mesh>
            </group>
          ))}
          {/* Recessed dark eye sockets make the luminous lenses read as glass. */}
          <mesh position={[-0.034, 0.021, 0.101]} rotation={[0, 0, 0.12]}>
            <boxGeometry args={[0.049, 0.018, 0.004]} />
            <meshStandardMaterial color="#301619" metalness={0.5} roughness={0.28} />
          </mesh>
          <mesh position={[0.034, 0.021, 0.101]} rotation={[0, 0, -0.12]}>
            <boxGeometry args={[0.049, 0.018, 0.004]} />
            <meshStandardMaterial color="#301619" metalness={0.5} roughness={0.28} />
          </mesh>
          {/* Glowing glass eye lenses */}
          <mesh position={[-0.034, 0.021, 0.104]} rotation={[0, 0, 0.12]}>
            <boxGeometry args={[0.039, 0.006, 0.003]} />
            <meshStandardMaterial color="#f4fbff" emissive="#a9e8ff" emissiveIntensity={3.3} />
          </mesh>
          <mesh position={[0.034, 0.021, 0.104]} rotation={[0, 0, -0.12]}>
            <boxGeometry args={[0.039, 0.006, 0.003]} />
            <meshStandardMaterial color="#f4fbff" emissive="#a9e8ff" emissiveIntensity={3.3} />
          </mesh>
        </group>
      </group>

      {/* Bay Spotlights */}
      <pointLight
        position={[0, 1.3, 0.65]}
        color={arcColor}
        intensity={arcReactorBoost ? 1.8 : 0.9}
        distance={3.2}
      />
      <pointLight position={[0, 2.0, 0.15]} color="#ffeedd" intensity={1.1} distance={2.8} />
    </InteractiveGroup>
  );
}

/**
 * Dveej Lab Bench Robotic Assistant Arm ("DUM-E" style) mounted on the programming desk.
 */
export function DveejBenchRoboticArm({
  position,
  theme,
}: {
  position: [number, number, number];
  theme: RoomTheme;
}) {
  const basePivotRef = useRef<THREE.Group>(null);
  const upperPivotRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (basePivotRef.current) {
      basePivotRef.current.rotation.y = -0.35 + Math.sin(t * 0.55) * 0.42;
    }
    if (upperPivotRef.current) {
      upperPivotRef.current.rotation.x = 0.28 + Math.sin(t * 1.1) * 0.12;
    }
  });

  return (
    <group position={position}>
      {/* Heavy Robotic Base */}
      <mesh position={[0, 0.018, 0]} castShadow>
        <cylinderGeometry args={[0.075, 0.09, 0.036, 20]} />
        <meshStandardMaterial color="#1b1c24" metalness={0.8} roughness={0.3} />
      </mesh>
      <group ref={basePivotRef}>
        <mesh position={[0, 0.07, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.05, 0.08, 16]} />
          <meshStandardMaterial color="#e0a422" metalness={0.82} roughness={0.25} />
        </mesh>
        {/* Lower Arm */}
        <mesh position={[0, 0.18, -0.03]} rotation={[-0.25, 0, 0]} castShadow>
          <boxGeometry args={[0.032, 0.2, 0.032]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.25} />
        </mesh>
        {/* Elbow Joint & Scanner Claw */}
        <group ref={upperPivotRef} position={[0, 0.27, -0.055]}>
          <mesh castShadow>
            <sphereGeometry args={[0.028, 12, 12]} />
            <meshStandardMaterial color="#b91c1c" metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.08, 0.06]} rotation={[0.7, 0, 0]} castShadow>
            <boxGeometry args={[0.024, 0.16, 0.024]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.25} />
          </mesh>
          {/* Glowing Precision Scanner Head */}
          <mesh position={[0, 0.135, 0.125]}>
            <cylinderGeometry args={[0.018, 0.024, 0.035, 14]} />
            <meshStandardMaterial color="#1f2937" metalness={0.75} />
          </mesh>
          <mesh position={[0, 0.135, 0.146]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.012, 14]} />
            <meshStandardMaterial
              color="#e0f2fe"
              emissive={theme.rgbSecondary}
              emissiveIntensity={2.4}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}
