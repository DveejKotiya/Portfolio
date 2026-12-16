import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomTheme } from '../../data/themes';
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

    // Autonomous helmet sensor scan
    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(t * 0.65) * 0.24;
      headRef.current.rotation.x = Math.sin(t * 1.1) * 0.04;
    }

    // Articulated arm repulsor idle poise
    if (leftArmRef.current) {
      leftArmRef.current.rotation.z = 0.14 + Math.sin(t * 1.4) * 0.03;
      leftArmRef.current.rotation.x = -0.08 + Math.cos(t * 1.1) * 0.04;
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

  const armorRed = '#a91b22';
  const armorGold = '#e0a422';
  const innerAlloy = '#1f232e';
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

      {/* Articulated Iron Man Mark-85 Armor Robot */}
      <group ref={bodyRef} position={[0, 0.14, 0]}>
        {/* Left & Right Armored Legs */}
        {[-0.125, 0.125].map((lx, idx) => (
          <group key={idx} position={[lx, 0, 0]}>
            {/* Armored Boot */}
            <mesh position={[0, 0.045, 0.03]} castShadow>
              <boxGeometry args={[0.12, 0.09, 0.22]} />
              <meshStandardMaterial color={armorRed} metalness={0.84} roughness={0.22} />
            </mesh>
            {/* Shin Plate */}
            <mesh position={[0, 0.26, 0]} castShadow>
              <cylinderGeometry args={[0.068, 0.056, 0.36, 14]} />
              <meshStandardMaterial color={armorRed} metalness={0.84} roughness={0.22} />
            </mesh>
            {/* Knee Joint */}
            <mesh position={[0, 0.46, 0.015]} castShadow>
              <sphereGeometry args={[0.064, 14, 14]} />
              <meshStandardMaterial color={innerAlloy} metalness={0.75} roughness={0.32} />
            </mesh>
            {/* Gold & Crimson Thigh Armor */}
            <mesh position={[0, 0.65, 0]} castShadow>
              <cylinderGeometry args={[0.08, 0.066, 0.34, 14]} />
              <meshStandardMaterial color={armorGold} metalness={0.86} roughness={0.2} />
            </mesh>
            <mesh position={[idx === 0 ? -0.04 : 0.04, 0.65, 0]} castShadow>
              <boxGeometry args={[0.045, 0.28, 0.12]} />
              <meshStandardMaterial color={armorRed} metalness={0.84} roughness={0.22} />
            </mesh>
          </group>
        ))}

        {/* Pelvis / Hip Assembly */}
        <mesh position={[0, 0.84, 0]} castShadow>
          <boxGeometry args={[0.34, 0.12, 0.19]} />
          <meshStandardMaterial color={armorRed} metalness={0.84} roughness={0.22} />
        </mesh>

        {/* Waist / Ab Rib Segments */}
        <mesh position={[0, 0.99, 0]} castShadow>
          <cylinderGeometry args={[0.165, 0.14, 0.22, 16]} />
          <meshStandardMaterial color={innerAlloy} metalness={0.76} roughness={0.34} />
        </mesh>
        {[-0.08, 0, 0.08].map((ax, idx) => (
          <mesh key={idx} position={[ax, 0.99, 0.115]} castShadow>
            <boxGeometry args={[0.055, 0.16, 0.035]} />
            <meshStandardMaterial color={armorRed} metalness={0.84} roughness={0.22} />
          </mesh>
        ))}

        {/* Chest Armor Plate */}
        <mesh position={[0, 1.24, 0]} castShadow>
          <boxGeometry args={[0.42, 0.32, 0.24]} />
          <meshStandardMaterial color={armorRed} metalness={0.86} roughness={0.2} />
        </mesh>
        {/* Gold Collar / Clavicle Trim */}
        <mesh position={[0, 1.37, 0.04]} castShadow>
          <boxGeometry args={[0.3, 0.06, 0.19]} />
          <meshStandardMaterial color={armorGold} metalness={0.88} roughness={0.2} />
        </mesh>

        {/* Glowing Chest Arc Reactor */}
        <group position={[0, 1.24, 0.126]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.065, 0.068, 0.018, 24]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0, 0.011]}>
            <circleGeometry args={[0.048, 20]} />
            <meshStandardMaterial
              ref={chestCoreRef}
              color="#e0f2fe"
              emissive={arcColor}
              emissiveIntensity={2.8}
            />
          </mesh>
          <mesh position={[0, 0, 0.014]}>
            <circleGeometry args={[0.11, 24]} />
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
        <group ref={leftArmRef} position={[-0.27, 1.33, 0]} rotation={[0, 0, 0.14]}>
          {/* Shoulder Pauldron */}
          <mesh position={[0, 0.02, 0]} castShadow>
            <sphereGeometry args={[0.092, 16, 16]} />
            <meshStandardMaterial color={armorRed} metalness={0.85} roughness={0.2} />
          </mesh>
          {/* Gold Bicep */}
          <mesh position={[0, -0.16, 0]} castShadow>
            <cylinderGeometry args={[0.056, 0.05, 0.26, 12]} />
            <meshStandardMaterial color={armorGold} metalness={0.86} roughness={0.22} />
          </mesh>
          {/* Crimson Gauntlet Forearm */}
          <mesh position={[0, -0.4, 0.02]} rotation={[-0.12, 0, 0]} castShadow>
            <cylinderGeometry args={[0.054, 0.044, 0.26, 12]} />
            <meshStandardMaterial color={armorRed} metalness={0.85} roughness={0.2} />
          </mesh>
          {/* Glowing Hand Repulsor */}
          <mesh position={[0, -0.55, 0.035]} castShadow>
            <boxGeometry args={[0.075, 0.09, 0.06]} />
            <meshStandardMaterial color={armorGold} metalness={0.86} roughness={0.22} />
          </mesh>
          <mesh position={[0.04, -0.55, 0.035]} rotation={[0, Math.PI / 2, 0]}>
            <circleGeometry args={[0.022, 16]} />
            <meshStandardMaterial color="#e0f2fe" emissive={arcColor} emissiveIntensity={2.2} />
          </mesh>
          <mesh position={[0.044, -0.55, 0.035]} rotation={[0, Math.PI / 2, 0]}>
            <circleGeometry args={[0.055, 20]} />
            <meshBasicMaterial
              color={arcColor}
              transparent
              opacity={arcReactorBoost ? 0.42 : 0.24}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </group>

        {/* Articulated Right Arm + Palm Repulsor */}
        <group ref={rightArmRef} position={[0.27, 1.33, 0]} rotation={[0, 0, -0.14]}>
          <mesh position={[0, 0.02, 0]} castShadow>
            <sphereGeometry args={[0.092, 16, 16]} />
            <meshStandardMaterial color={armorRed} metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[0, -0.16, 0]} castShadow>
            <cylinderGeometry args={[0.056, 0.05, 0.26, 12]} />
            <meshStandardMaterial color={armorGold} metalness={0.86} roughness={0.22} />
          </mesh>
          <mesh position={[0, -0.4, 0.02]} rotation={[-0.12, 0, 0]} castShadow>
            <cylinderGeometry args={[0.054, 0.044, 0.26, 12]} />
            <meshStandardMaterial color={armorRed} metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[0, -0.55, 0.035]} castShadow>
            <boxGeometry args={[0.075, 0.09, 0.06]} />
            <meshStandardMaterial color={armorGold} metalness={0.86} roughness={0.22} />
          </mesh>
          <mesh position={[-0.04, -0.55, 0.035]} rotation={[0, -Math.PI / 2, 0]}>
            <circleGeometry args={[0.022, 16]} />
            <meshStandardMaterial color="#e0f2fe" emissive={arcColor} emissiveIntensity={2.2} />
          </mesh>
          <mesh position={[-0.044, -0.55, 0.035]} rotation={[0, -Math.PI / 2, 0]}>
            <circleGeometry args={[0.055, 20]} />
            <meshBasicMaterial
              color={arcColor}
              transparent
              opacity={arcReactorBoost ? 0.42 : 0.24}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </group>

        {/* Neck & Sculpted Iron Man Helmet */}
        <mesh position={[0, 1.43, 0]}>
          <cylinderGeometry args={[0.065, 0.075, 0.08, 14]} />
          <meshStandardMaterial color={innerAlloy} metalness={0.75} roughness={0.35} />
        </mesh>
        <group ref={headRef} position={[0, 1.56, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.17, 0.21, 0.19]} />
            <meshStandardMaterial color={armorRed} metalness={0.86} roughness={0.2} />
          </mesh>
          <mesh position={[0, -0.005, 0.098]}>
            <boxGeometry args={[0.13, 0.165, 0.015]} />
            <meshStandardMaterial color={armorGold} metalness={0.88} roughness={0.18} />
          </mesh>
          {/* Glowing Eyes */}
          <mesh position={[-0.032, 0.022, 0.108]}>
            <boxGeometry args={[0.034, 0.013, 0.006]} />
            <meshStandardMaterial color="#e0f2fe" emissive={arcColor} emissiveIntensity={2.9} />
          </mesh>
          <mesh position={[0.032, 0.022, 0.108]}>
            <boxGeometry args={[0.034, 0.013, 0.006]} />
            <meshStandardMaterial color="#e0f2fe" emissive={arcColor} emissiveIntensity={2.9} />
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
