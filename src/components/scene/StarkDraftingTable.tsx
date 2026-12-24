import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomTheme } from '../../data/themes';
import { createHoloBlueprintTexture, createPhoneContactTexture } from '../../three/textures';
import { InteractiveGroup, InteractiveTarget } from './InteractiveGroup';

interface StarkDraftingTableProps {
  theme: RoomTheme;
  arcReactorBoost: boolean;
  suitFormation: 'cycle' | 'exploded' | 'assembled';
  hoveredTarget: InteractiveTarget | null;
  onHoverChange: (target: InteractiveTarget | null) => void;
  onActivate: (target: InteractiveTarget) => void;
}

interface SuitPartDef {
  id: string;
  size: [number, number, number];
  assembled: [number, number, number];
  exploded: [number, number, number];
  isCore?: boolean;
}

const SUIT_PARTS: SuitPartDef[] = [
  // Helmet
  { id: 'helmet', size: [0.15, 0.17, 0.16], assembled: [0, 0.92, 0], exploded: [0, 1.24, 0] },
  // Chest Plate + Core
  { id: 'chest', size: [0.34, 0.25, 0.19], assembled: [0, 0.68, 0], exploded: [0, 0.72, -0.05], isCore: true },
  // Waist / Abs
  { id: 'waist', size: [0.24, 0.16, 0.15], assembled: [0, 0.47, 0], exploded: [0, 0.43, 0.08] },
  // Left & Right Shoulder Pauldrons
  { id: 'l-shoulder', size: [0.13, 0.14, 0.14], assembled: [-0.24, 0.76, 0], exploded: [-0.46, 0.92, 0.1] },
  { id: 'r-shoulder', size: [0.13, 0.14, 0.14], assembled: [0.24, 0.76, 0], exploded: [0.46, 0.92, 0.1] },
  // Left & Right Forearm Gauntlets
  { id: 'l-arm', size: [0.1, 0.28, 0.1], assembled: [-0.27, 0.52, 0.03], exploded: [-0.55, 0.56, 0.22] },
  { id: 'r-arm', size: [0.1, 0.28, 0.1], assembled: [0.27, 0.52, 0.03], exploded: [0.55, 0.56, 0.22] },
  // Left & Right Leg Armor Assemblies
  { id: 'l-leg', size: [0.13, 0.38, 0.14], assembled: [-0.1, 0.21, 0], exploded: [-0.26, 0.22, -0.14] },
  { id: 'r-leg', size: [0.13, 0.38, 0.14], assembled: [0.1, 0.21, 0], exploded: [0.26, 0.22, -0.14] },
];

export function StarkDraftingTable({
  theme,
  arcReactorBoost,
  suitFormation,
  hoveredTarget,
  onHoverChange,
  onActivate,
}: StarkDraftingTableProps) {
  const blueprintTex = useMemo(
    () => createHoloBlueprintTexture(theme.rgbPrimary, theme.rgbSecondary),
    [theme.rgbPrimary, theme.rgbSecondary]
  );
  const commsTex = useMemo(
    () => createPhoneContactTexture(theme.rgbPrimary, theme.rgbSecondary),
    [theme.rgbPrimary, theme.rgbSecondary]
  );

  useEffect(() => () => blueprintTex.dispose(), [blueprintTex]);
  useEffect(() => () => commsTex.dispose(), [commsTex]);

  const holoGroupRef = useRef<THREE.Group>(null);
  const partRefs = useRef<(THREE.Group | null)[]>([]);
  const scanRingRef = useRef<THREE.Mesh>(null);
  const verticalScanRef = useRef<THREE.Mesh>(null);
  const expandFactorRef = useRef(0.5);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();

    if (holoGroupRef.current) {
      holoGroupRef.current.rotation.y = t * 0.38;
      holoGroupRef.current.position.y = Math.sin(t * 1.4) * 0.022;
    }

    if (scanRingRef.current) {
      scanRingRef.current.rotation.z = -t * 0.65;
    }

    if (verticalScanRef.current) {
      verticalScanRef.current.position.y = 0.52 + Math.sin(t * 1.45) * 0.42;
      verticalScanRef.current.rotation.z = t * 0.9;
    }

    let targetFactor = 0.5;
    if (suitFormation === 'exploded') {
      targetFactor = 1.0;
    } else if (suitFormation === 'assembled') {
      targetFactor = 0.0;
    } else {
      // Smooth continuous build-up & disassembly formation cycle
      const wave = (Math.sin(t * 0.72) + 1) * 0.5;
      targetFactor = wave * wave * (3 - 2 * wave);
    }

    expandFactorRef.current += (targetFactor - expandFactorRef.current) * Math.min(1, delta * 4.5);
    const f = expandFactorRef.current;

    SUIT_PARTS.forEach((part, idx) => {
      const grp = partRefs.current[idx];
      if (!grp) return;
      grp.position.set(
        THREE.MathUtils.lerp(part.assembled[0], part.exploded[0], f),
        THREE.MathUtils.lerp(part.assembled[1], part.exploded[1], f),
        THREE.MathUtils.lerp(part.assembled[2], part.exploded[2], f)
      );
      grp.rotation.y = f * (idx % 2 === 0 ? 0.25 : -0.25);
    });
  });

  const aboutHovered = hoveredTarget?.kind === 'zone' && hoveredTarget.id === 'about';
  const contactHovered = hoveredTarget?.kind === 'zone' && hoveredTarget.id === 'contact';
  const holoColor = '#7dd3fc';

  return (
    <group position={[-1.42, 0, 0.85]} rotation={[0, 0.12, 0]}>
      {/* Sleek Dark Dveej Drafting Table Chassis (Image 2 Reference) */}
      <mesh position={[0, 0.76, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.12, 0.055, 1.32]} />
        <meshStandardMaterial color="#14161f" metalness={0.62} roughness={0.35} />
      </mesh>

      {/* Angled Brushed Steel Drafting Table Legs */}
      {[
        [-0.92, 0.37, -0.52, 0.14],
        [0.92, 0.37, -0.52, -0.14],
        [-0.92, 0.37, 0.52, 0.14],
        [0.92, 0.37, 0.52, -0.14],
      ].map(([lx, ly, lz, rz], idx) => (
        <mesh key={idx} position={[lx, ly, lz]} rotation={[0, 0, rz]} castShadow>
          <boxGeometry args={[0.06, 0.76, 0.06]} />
          <meshStandardMaterial color="#1f2230" metalness={0.78} roughness={0.28} />
        </mesh>
      ))}
      <mesh position={[0, 0.26, 0]}>
        <boxGeometry args={[1.65, 0.035, 0.04]} />
        <meshStandardMaterial color="#191b26" metalness={0.75} roughness={0.3} />
      </mesh>

      {/* Illuminated Glowing Blueprint Light-Table Surface -> ABOUT / ORIGIN ZONE */}
      <InteractiveGroup
        target={{ kind: 'zone', id: 'about' }}
        position={[0, 0.79, 0]}
        onHoverChange={onHoverChange}
        onActivate={onActivate}
      >
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.56, 0.96]} />
          <meshStandardMaterial
            map={blueprintTex}
            emissive="#bae6fd"
            emissiveMap={blueprintTex}
            emissiveIntensity={aboutHovered ? 1.55 : 1.05}
            roughness={0.18}
          />
        </mesh>
        {/* Glowing Edge Frame */}
        <mesh position={[0, -0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.78, 0.8, 4]} />
          <meshBasicMaterial color={holoColor} transparent opacity={0.35} />
        </mesh>
      </InteractiveGroup>

      {/* Subtle Uplight from Blueprint Surface onto Iron Man Suit Formation */}
      <pointLight
        position={[0, 0.92, 0]}
        color="#7dd3fc"
        intensity={arcReactorBoost ? 2.1 : 1.15}
        distance={3.2}
      />

      {/* Floating 3D Iron Man Suit Build-Up Formation Hologram -> SUIT BAY ZONE */}
      <InteractiveGroup
        target={{ kind: 'zone', id: 'arcade' }}
        position={[0, 0.86, 0]}
        onHoverChange={onHoverChange}
        onActivate={onActivate}
      >
        {/* Base Hologram Emitter Ring */}
        <mesh ref={scanRingRef} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.36, 0.42, 36]} />
          <meshBasicMaterial color="#e0f2fe" transparent opacity={0.78} side={THREE.DoubleSide} />
        </mesh>

        {/* Upward Volumetric Holographic Projection Shroud */}
        <mesh position={[0, 0.52, 0]}>
          <cylinderGeometry args={[0.48, 0.24, 1.04, 28, 1, true]} />
          <meshBasicMaterial
            color="#38bdf8"
            transparent
            opacity={arcReactorBoost ? 0.11 : 0.065}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Vertically Sweeping Calibration Laser Ring */}
        <mesh ref={verticalScanRef} position={[0, 0.52, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.38, 0.004, 8, 36]} />
          <meshBasicMaterial
            color="#bae6fd"
            transparent
            opacity={0.75}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* Exploded / Assembling Mark-85 Suit Hologram */}
        <group ref={holoGroupRef}>
          {SUIT_PARTS.map((part, idx) => (
            <group
              key={part.id}
              ref={(el) => {
                partRefs.current[idx] = el;
              }}
              position={part.assembled}
            >
              {/* Translucent Holographic Armor Shell */}
              <mesh>
                <boxGeometry args={part.size} />
                <meshBasicMaterial
                  color={part.isCore ? '#bae6fd' : holoColor}
                  transparent
                  opacity={part.isCore ? 0.36 : 0.24}
                  depthWrite={false}
                />
              </mesh>
              {/* Crisp Holographic Wireframe CAD Edges */}
              <mesh>
                <boxGeometry args={part.size} />
                <meshBasicMaterial
                  color="#e0f2fe"
                  wireframe
                  transparent
                  opacity={0.78}
                />
              </mesh>
              {part.isCore && (
                <mesh position={[0, 0.01, 0.1]} rotation={[0, 0, -Math.PI / 2]}>
                  <circleGeometry args={[0.048, 3]} />
                  <meshBasicMaterial color="#ffffff" transparent opacity={0.95} />
                </mesh>
              )}
            </group>
          ))}
        </group>
      </InteractiveGroup>

      {/* Lab Glass Reagent Vials & Tool Props on Corner of Table (Image 2 Detail) */}
      <group position={[-0.86, 0.79, 0.42]}>
        <mesh position={[0, 0.055, 0]}>
          <cylinderGeometry args={[0.028, 0.03, 0.11, 14]} />
          <meshStandardMaterial color="#d97706" transparent opacity={0.75} roughness={0.15} />
        </mesh>
        <mesh position={[0.08, 0.035, 0.04]}>
          <cylinderGeometry args={[0.022, 0.024, 0.07, 14]} />
          <meshStandardMaterial color="#e2e8f0" transparent opacity={0.65} roughness={0.15} />
        </mesh>
      </group>

      {/* Dveej Comms & Telemetry Tablet Docked on Corner of Drafting Table -> CONTACT ZONE */}
      <InteractiveGroup
        target={{ kind: 'zone', id: 'contact' }}
        position={[0.84, 0.85, 0.36]}
        rotation={[-0.25, -0.45, 0]}
        onHoverChange={onHoverChange}
        onActivate={onActivate}
      >
        <mesh castShadow>
          <boxGeometry args={[0.17, 0.25, 0.015]} />
          <meshStandardMaterial
            color={contactHovered ? '#334155' : '#161822'}
            metalness={0.65}
            roughness={0.35}
          />
        </mesh>
        <mesh position={[0, 0, 0.009]}>
          <planeGeometry args={[0.155, 0.23]} />
          <meshBasicMaterial map={commsTex} />
        </mesh>
      </InteractiveGroup>
    </group>
  );
}
