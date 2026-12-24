import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomTheme } from '../../data/themes';
import { SuitAppearance } from './SuitAppearance';
import { InteractiveGroup, InteractiveTarget } from './InteractiveGroup';

interface IronManRobotBayProps {
  theme: RoomTheme;
  arcReactorBoost: boolean;
  hoveredTarget: InteractiveTarget | null;
  onHoverChange: (target: InteractiveTarget | null) => void;
  onActivate: (target: InteractiveTarget) => void;
}

export function IronManRobotBay({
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

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    // Subtle heroic idle breathing & micro-stabilizer float
    if (bodyRef.current) {
      bodyRef.current.position.y = 0.14 + Math.sin(t * 1.6) * 0.012;
    }

    // Autonomous helmet sensor scan (confident level hero poise)
    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(t * 0.55) * 0.16;
      headRef.current.rotation.x = -0.03 + Math.sin(t * 1.1) * 0.03;
    }

    // Articulated arm repulsor heroic A-stance poise
    if (leftArmRef.current) {
      leftArmRef.current.rotation.z = -0.16 - Math.sin(t * 1.4) * 0.025;
      leftArmRef.current.rotation.x = -0.05 + Math.cos(t * 1.1) * 0.03;
    }
    if (rightArmRef.current) {
      rightArmRef.current.rotation.z = 0.16 + Math.sin(t * 1.4) * 0.025;
      rightArmRef.current.rotation.x = -0.06 + Math.sin(t * 1.1) * 0.03;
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

  const arcColor = theme.rgbSecondary;

  return (
    <InteractiveGroup
      target={{ kind: 'zone', id: 'arcade' }}
      position={[2.32, 0, 1.58]}
      rotation={[0, -2.35, 0]}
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

      {/* Sculpted display armor */}
      <group ref={bodyRef} position={[0, 0.14, 0]}>
        <SuitAppearance
          headRef={headRef}
          leftArmRef={leftArmRef}
          rightArmRef={rightArmRef}
          chestCoreRef={chestCoreRef}
          glow={arcColor}
        />
      </group>

      {/* Bay Spotlights (accentuating crimson clearcoat & brushed gold armor plates) */}
      <pointLight
        position={[0, 1.35, 0.72]}
        color={arcColor}
        intensity={arcReactorBoost ? 1.85 : 0.95}
        distance={3.2}
      />
      <pointLight position={[0.2, 2.0, 0.45]} color="#ffeedd" intensity={1.45} distance={3.0} />
      <pointLight position={[-0.35, 1.15, 0.6]} color="#fff1dc" intensity={0.85} distance={2.5} />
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
