import { useMemo, type RefObject } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

// MCU Mark LXXXV metallic palette matching reference concept artwork
const crimson = '#9e0d1e';
const brightRed = '#c6182d';
const darkRed = '#5a0712';
const gold = '#d4a346';
const brightGold = '#e5be6a';
const dark = '#1f232c';
const steel = '#95a0b2';

function Finish({ color, polished = true }: { color: string; polished?: boolean }) {
  return (
    <meshPhysicalMaterial
      color={color}
      metalness={polished ? 0.84 : 0.54}
      roughness={polished ? 0.23 : 0.48}
      clearcoat={polished ? 0.88 : 0.14}
      clearcoatRoughness={0.18}
    />
  );
}

// Bevelled custom vector armor panels for sculpted overlapping plating.
function Panel({
  points,
  position,
  color,
  depth = 0.012,
  rotation = [0, 0, 0],
  scale = [1, 1, 1],
  mirrorX = false,
}: {
  points: [number, number][];
  position: [number, number, number];
  color: string;
  depth?: number;
  rotation?: [number, number, number];
  scale?: [number, number, number];
  mirrorX?: boolean;
}) {
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    const pts = mirrorX
      ? [...points].reverse().map(([x, y]) => [-x, y] as [number, number])
      : points;
    pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    s.closePath();
    return s;
  }, [mirrorX, points]);

  return (
    <mesh position={position} rotation={rotation} scale={scale} castShadow receiveShadow>
      <extrudeGeometry
        args={[
          shape,
          {
            depth,
            bevelEnabled: true,
            bevelSize: 0.0055,
            bevelThickness: 0.0045,
            bevelSegments: 3,
            steps: 1,
          },
        ]}
      />
      <Finish color={color} />
    </mesh>
  );
}

function Oval({
  position,
  scale,
  color,
  rotation = [0, 0, 0],
  polished = true,
}: {
  position: [number, number, number];
  scale: [number, number, number];
  color: string;
  rotation?: [number, number, number];
  polished?: boolean;
}) {
  return (
    <mesh position={position} rotation={rotation} scale={scale} castShadow receiveShadow>
      <sphereGeometry args={[1, 24, 18]} />
      <Finish color={color} polished={polished} />
    </mesh>
  );
}

// Rounded inverted-triangle shape for the Mark 85 chest Arc Reactor housing & core.
function buildRoundedTriangleShape(halfW: number, topY: number, bottomY: number, cornerR: number) {
  const s = new THREE.Shape();
  s.moveTo(-halfW + cornerR, topY);
  s.lineTo(halfW - cornerR, topY);
  s.quadraticCurveTo(halfW, topY, halfW - cornerR * 0.45, topY - cornerR * 1.15);
  s.lineTo(cornerR * 0.6, bottomY + cornerR * 0.75);
  s.quadraticCurveTo(0, bottomY, -cornerR * 0.6, bottomY + cornerR * 0.75);
  s.lineTo(-halfW + cornerR * 0.45, topY - cornerR * 1.15);
  s.quadraticCurveTo(-halfW, topY, -halfW + cornerR, topY);
  s.closePath();
  return s;
}

// Sculpted Mark 85 armor panel silhouettes
const CHEST_BASE: [number, number][] = [
  [-0.215, 0.125],
  [-0.125, 0.165],
  [0.125, 0.165],
  [0.215, 0.125],
  [0.185, -0.045],
  [0.105, -0.135],
  [0.0, -0.148],
  [-0.105, -0.135],
  [-0.185, -0.045],
];

const PEC_PLATE: [number, number][] = [
  [0.014, 0.085],
  [0.11, 0.12],
  [0.178, 0.082],
  [0.155, -0.045],
  [0.075, -0.102],
  [0.012, -0.095],
];

const RIB_SLAT: [number, number][] = [
  [-0.105, 0.022],
  [0.105, 0.022],
  [0.09, -0.02],
  [0.0, -0.036],
  [-0.09, -0.02],
];

const PELVIS_SHIELD: [number, number][] = [
  [-0.095, 0.046],
  [0.095, 0.046],
  [0.072, -0.04],
  [0.0, -0.084],
  [-0.072, -0.04],
];

const GOLD_THIGH_FRONT: [number, number][] = [
  [-0.058, 0.142],
  [0.048, 0.152],
  [0.068, 0.05],
  [0.048, -0.135],
  [-0.046, -0.142],
  [-0.064, -0.03],
];

const GOLD_KNEE_SHIELD: [number, number][] = [
  [-0.042, 0.046],
  [0.0, 0.062],
  [0.042, 0.046],
  [0.036, -0.038],
  [0.0, -0.054],
  [-0.036, -0.038],
];

const CRIMSON_SHIN: [number, number][] = [
  [-0.054, 0.155],
  [0.054, 0.155],
  [0.048, -0.075],
  [0.026, -0.165],
  [-0.026, -0.165],
  [-0.048, -0.075],
];

const FOREARM_PLATE: [number, number][] = [
  [-0.046, 0.108],
  [0.046, 0.108],
  [0.051, 0.018],
  [0.031, -0.104],
  [-0.031, -0.104],
  [-0.051, 0.018],
];

const FOREARM_GOLD_CHEVRON: [number, number][] = [
  [-0.022, 0.048],
  [0.026, 0.028],
  [0.018, -0.048],
  [-0.02, -0.015],
];

// Smooth classic Mark 85 gold faceplate arch (no V-notch dent)
const FACEPLATE_GOLD: [number, number][] = [
  [-0.068, 0.064],
  [-0.042, 0.086],
  [0.0, 0.092],
  [0.042, 0.086],
  [0.068, 0.064],
  [0.063, -0.016],
  [0.041, -0.079],
  [0.018, -0.092],
  [-0.018, -0.092],
  [-0.041, -0.079],
  [-0.063, -0.016],
];

export function SuitAppearance({
  headRef,
  leftArmRef,
  rightArmRef,
  chestCoreRef,
  glow,
}: {
  headRef: RefObject<THREE.Group>;
  leftArmRef: RefObject<THREE.Group>;
  rightArmRef: RefObject<THREE.Group>;
  chestCoreRef: RefObject<THREE.MeshStandardMaterial>;
  glow: string;
}) {
  const reactorHousingShape = useMemo(() => buildRoundedTriangleShape(0.068, 0.048, -0.062, 0.014), []);
  const reactorCoreShape = useMemo(() => buildRoundedTriangleShape(0.046, 0.033, -0.042, 0.009), []);

  return (
    <>
      {/* Grounded A-Frame Heroic Legs (hip pivot splayed cleanly outward to boots) */}
      {([-1, 1] as const).map((side) => (
        <group
          key={side}
          position={[side * 0.105, 0.8, 0]}
          rotation={[0, side * 0.12, side * 0.085]}
        >
          {/* Gunmetal hip ball joint & inner crimson adductor muscle */}
          <Oval position={[0, -0.015, 0]} scale={[0.065, 0.062, 0.068]} color={dark} polished={false} />
          <Oval
            position={[-side * 0.025, -0.17, -0.005]}
            scale={[0.056, 0.155, 0.07]}
            color={darkRed}
          />

          {/* Sculpted GOLD Mark 85 Thigh Armor (Quads + Sweeping Outer Plates + Silver Hip Seam) */}
          <Oval position={[0, -0.18, -0.006]} scale={[0.072, 0.168, 0.076]} color={dark} polished={false} />
          <Oval
            position={[side * 0.012, -0.18, 0.012]}
            scale={[0.074, 0.162, 0.073]}
            color={gold}
          />
          <Panel
            points={GOLD_THIGH_FRONT}
            position={[side * 0.008, -0.185, 0.068]}
            color={brightGold}
            depth={0.014}
            mirrorX={side === -1}
          />
          <Oval
            position={[side * 0.054, -0.165, -0.006]}
            scale={[0.031, 0.145, 0.062]}
            color={gold}
          />
          <Oval
            position={[-side * 0.044, -0.185, 0.024]}
            scale={[0.026, 0.115, 0.046]}
            color={crimson}
          />
          {/* Crisp diagonal steel/silver hip border seam */}
          <mesh position={[side * 0.02, -0.055, 0.064]} rotation={[0, 0, -side * 0.36]} castShadow>
            <boxGeometry args={[0.125, 0.012, 0.014]} />
            <Finish color={steel} />
          </mesh>

          {/* Gunmetal Knee Hinge & GOLD Pentagonal Kneecap Shield */}
          <group position={[0, -0.355, 0]}>
            <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.05, 0.05, 0.098, 18]} />
              <Finish color={dark} polished={false} />
            </mesh>
            <Oval position={[0, 0, 0.018]} scale={[0.052, 0.052, 0.046]} color={dark} polished={false} />
            <Panel
              points={GOLD_KNEE_SHIELD}
              position={[0, 0.005, 0.054]}
              color={brightGold}
              depth={0.014}
            />
            <mesh position={[side * 0.052, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.022, 0.022, 0.01, 14]} />
              <Finish color={steel} />
            </mesh>
          </group>

          {/* Contoured Crimson Calf, Boot Cuff & Beveled Shin Greave */}
          <Oval position={[0, -0.535, 0]} scale={[0.058, 0.18, 0.066]} color={dark} polished={false} />
          <Oval position={[side * 0.006, -0.495, -0.024]} scale={[0.064, 0.125, 0.066]} color={darkRed} />
          <Oval position={[side * 0.014, -0.515, -0.008]} scale={[0.058, 0.145, 0.062]} color={crimson} />
          <Panel
            points={CRIMSON_SHIN}
            position={[0, -0.535, 0.052]}
            color={brightRed}
            depth={0.015}
          />
          {/* Ankle collar cuff */}
          <mesh position={[0, -0.69, 0.004]}>
            <cylinderGeometry args={[0.051, 0.056, 0.036, 18]} />
            <Finish color={crimson} />
          </mesh>

          {/* Grounded Armored Crimson Boot (counter-tilted flat to plinth floor) */}
          <group position={[0, -0.717, 0]} rotation={[0, 0, -side * 0.085]}>
            <RoundedBox
              args={[0.118, 0.074, 0.225]}
              radius={0.032}
              smoothness={4}
              position={[0, -0.038, 0.038]}
              castShadow
              receiveShadow
            >
              <Finish color={darkRed} />
            </RoundedBox>
            <Oval position={[0, -0.016, 0.088]} scale={[0.056, 0.044, 0.086]} color={crimson} />
            <Oval position={[0, -0.005, 0.038]} scale={[0.052, 0.034, 0.058]} color={brightRed} />
            <RoundedBox args={[0.106, 0.016, 0.212]} radius={0.006} smoothness={3} position={[0, -0.069, 0.036]}>
              <Finish color={dark} polished={false} />
            </RoundedBox>
          </group>
        </group>
      ))}

      {/* Sculpted Pelvis & V-Tapered Crimson/Gunmetal Abdominal Armor */}
      <Oval position={[0, 0.825, -0.006]} scale={[0.184, 0.112, 0.104]} color={darkRed} />
      <Panel points={PELVIS_SHIELD} position={[0, 0.835, 0.074]} color={crimson} depth={0.016} />
      <Oval position={[0, 1.015, -0.012]} scale={[0.152, 0.235, 0.098]} color={dark} polished={false} />
      {[0.905, 0.968, 1.032, 1.094].map((y, idx) => (
        <Panel
          key={y}
          points={RIB_SLAT}
          position={[0, y, 0.084 + idx * 0.005]}
          scale={[0.84 + idx * 0.065, 1, 1]}
          color={idx % 2 === 1 ? brightRed : crimson}
          depth={0.012}
        />
      ))}
      {/* Metallic oblique rib articulation & tiny side cyan vents */}
      {([-1, 1] as const).map((side) => (
        <group key={side}>
          <Oval
            position={[side * 0.125, 1.01, 0.018]}
            rotation={[0, 0, side * 0.18]}
            scale={[0.042, 0.115, 0.076]}
            color={dark}
            polished={false}
          />
          <mesh position={[side * 0.112, 1.025, 0.085]} rotation={[0, side * 0.45, side * 0.14]}>
            <boxGeometry args={[0.022, 0.01, 0.008]} />
            <Finish color={steel} />
          </mesh>
          <mesh position={[side * 0.112, 1.005, 0.092]} rotation={[0, side * 0.45, 0]}>
            <planeGeometry args={[0.016, 0.005]} />
            <meshStandardMaterial color="#e6fbff" emissive={glow} emissiveIntensity={2.1} />
          </mesh>
        </group>
      ))}

      {/* Broad Sculpted Mark 85 Crimson Chest, Collarbone Trim & Silver/Gold Accents */}
      <Oval position={[0, 1.255, -0.014]} scale={[0.228, 0.195, 0.12]} color={darkRed} />
      <Panel points={CHEST_BASE} position={[0, 1.255, 0.088]} color={crimson} depth={0.024} />
      {([-1, 1] as const).map((side) => (
        <group key={side}>
          <Panel
            points={PEC_PLATE}
            position={[0, 1.26, 0.105]}
            color={brightRed}
            depth={0.012}
            mirrorX={side === -1}
          />
          {/* Angled titanium/gold clavicle armor seam + signature glowing cyan shoulder micro-node */}
          <mesh
            position={[side * 0.125, 1.385, 0.056]}
            rotation={[0.18, side * 0.18, side * 0.24]}
            castShadow
          >
            <boxGeometry args={[0.14, 0.024, 0.034]} />
            <Finish color={steel} />
          </mesh>
          <Oval
            position={[side * 0.112, 1.388, 0.028]}
            rotation={[0, 0, side * 0.2]}
            scale={[0.084, 0.034, 0.076]}
            color={crimson}
          />
          <mesh position={[side * 0.145, 1.376, 0.082]}>
            <sphereGeometry args={[0.011, 14, 14]} />
            <meshStandardMaterial color="#e8fcff" emissive={glow} emissiveIntensity={2.6} />
          </mesh>
          {/* Rear dorsal wing flaps (for 360-degree room orbit) */}
          <Oval
            position={[side * 0.105, 1.28, -0.106]}
            rotation={[0.08, -side * 0.22, -side * 0.15]}
            scale={[0.088, 0.145, 0.034]}
            color={crimson}
          />
        </group>
      ))}
      {/* Rear titanium spine vertebrae */}
      <mesh position={[0, 1.13, -0.115]} castShadow>
        <boxGeometry args={[0.048, 0.42, 0.026]} />
        <Finish color={steel} />
      </mesh>
      <Oval position={[0, 1.415, 0]} scale={[0.086, 0.046, 0.084]} color={dark} polished={false} />

      {/* SIGNATURE MARK 85 INVERTED TRIANGLE / SHIELD CHEST ARC REACTOR */}
      <group position={[0, 1.268, 0.121]}>
        {/* Brushed Steel Outer Housing */}
        <mesh>
          <extrudeGeometry
            args={[
              reactorHousingShape,
              {
                depth: 0.01,
                bevelEnabled: true,
                bevelSize: 0.0035,
                bevelThickness: 0.003,
                bevelSegments: 2,
              },
            ]}
          />
          <Finish color={steel} />
        </mesh>
        {/* Recessed Dark Titanium Inner Frame */}
        <mesh position={[0, 0, 0.0136]} scale={[0.84, 0.84, 1]}>
          <shapeGeometry args={[reactorHousingShape]} />
          <Finish color={dark} polished={false} />
        </mesh>
        {/* Glowing Triangular Core */}
        <mesh position={[0, -0.001, 0.0145]}>
          <shapeGeometry args={[reactorCoreShape]} />
          <meshStandardMaterial
            ref={chestCoreRef}
            color="#e6fbff"
            emissive={glow}
            emissiveIntensity={2.6}
          />
        </mesh>
        {/* Inner Mark 85 Emitter Divider Crest */}
        {[0, 2.094, 4.188].map((ang) => (
          <mesh key={ang} position={[0, -0.002, 0.0155]} rotation={[0, 0, ang]}>
            <boxGeometry args={[0.004, 0.04, 0.002]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.85} />
          </mesh>
        ))}
      </group>

      {/* Muscular Heroic Arms (GOLD Shoulders & Biceps, CRIMSON Forearms w/ GOLD Chevron, CRIMSON Fists) */}
      {([-1, 1] as const).map((side) => (
        <group
          key={side}
          ref={side === -1 ? leftArmRef : rightArmRef}
          position={[side * 0.272, 1.345, 0]}
          rotation={[-0.05, 0, side * 0.16]}
        >
          {/* Dark titanium inner shoulder socket */}
          <Oval position={[0, 0, 0]} scale={[0.072, 0.072, 0.076]} color={dark} polished={false} />

          {/* Multi-layered Sculpted GOLD Shoulder Pauldrons */}
          <Oval
            position={[side * 0.012, 0.016, 0]}
            rotation={[0, 0, -side * 0.18]}
            scale={[0.095, 0.088, 0.096]}
            color={gold}
          />
          <Oval
            position={[side * 0.022, 0.042, 0.006]}
            rotation={[0, 0, -side * 0.2]}
            scale={[0.084, 0.064, 0.088]}
            color={brightGold}
          />
          <Oval
            position={[-side * 0.042, 0.045, 0.028]}
            rotation={[0, 0, -side * 0.25]}
            scale={[0.038, 0.058, 0.062]}
            color={crimson}
          />

          {/* Sculpted GOLD Bicep / Tricep Upper Arm */}
          <Oval position={[0, -0.148, 0]} scale={[0.05, 0.135, 0.056]} color={dark} polished={false} />
          <Oval
            position={[side * 0.006, -0.15, 0.007]}
            scale={[0.06, 0.132, 0.063]}
            color={gold}
          />
          <Oval
            position={[side * 0.014, -0.145, 0.014]}
            scale={[0.048, 0.108, 0.052]}
            color={brightGold}
          />

          {/* Gunmetal Elbow Articulation + Crimson Elbow Cup */}
          <group position={[0, -0.276, 0]} rotation={[-0.14, 0, -side * 0.04]}>
            <Oval position={[0, 0, 0]} scale={[0.05, 0.05, 0.052]} color={dark} polished={false} />
            <Oval position={[side * 0.01, 0, -0.025]} scale={[0.038, 0.042, 0.032]} color={crimson} />

            {/* Muscular CRIMSON Forearm Gauntlet with GOLD Upper Outer Chevron Accent */}
            <Oval position={[0, -0.125, 0.008]} scale={[0.059, 0.135, 0.066]} color={darkRed} />
            <Panel
              points={FOREARM_PLATE}
              position={[0, -0.125, 0.046]}
              color={crimson}
              depth={0.013}
            />
            <Panel
              points={FOREARM_GOLD_CHEVRON}
              position={[side * 0.044, -0.072, 0.038]}
              rotation={[0, side * 0.55, side * 0.12]}
              color={gold}
              depth={0.007}
              mirrorX={side === -1}
            />
            {/* Silver Wrist Cuff Ring */}
            <mesh position={[0, -0.238, 0.012]}>
              <cylinderGeometry args={[0.041, 0.039, 0.016, 16]} />
              <Finish color={steel} />
            </mesh>

            {/* Sculpted CRIMSON Closed Armored Fist + Back-Hand Gold Accent */}
            <group position={[0, -0.276, 0.016]} rotation={[0.06, -side * 0.18, 0]}>
              <RoundedBox args={[0.068, 0.072, 0.072]} radius={0.018} smoothness={3} castShadow>
                <Finish color={crimson} />
              </RoundedBox>
              {/* Back-hand subtle gold knuckle trim */}
              <RoundedBox
                args={[0.054, 0.018, 0.02]}
                radius={0.005}
                smoothness={2}
                position={[side * 0.016, 0.01, 0.031]}
              >
                <Finish color={gold} />
              </RoundedBox>
              {/* Curled armored finger blocks */}
              {[-0.018, 0, 0.018].map((fz) => (
                <Oval
                  key={fz}
                  position={[-side * 0.006, -0.042, fz + 0.008]}
                  scale={[0.019, 0.026, 0.014]}
                  color={darkRed}
                />
              ))}
              {/* Thumb plate wrapped cleanly inside fist */}
              <Oval
                position={[-side * 0.028, -0.018, 0.034]}
                rotation={[0.35, 0, -side * 0.25]}
                scale={[0.014, 0.028, 0.016]}
                color={crimson}
              />
            </group>
          </group>
        </group>
      ))}

      {/* Sculpted Mark 85 Helmet & Muscular Armored Neck */}
      <group position={[0, 1.44, 0]}>
        <Oval position={[0, 0, 0]} scale={[0.062, 0.07, 0.064]} color={dark} polished={false} />
        {([-1, 1] as const).map((side) => (
          <Oval
            key={side}
            position={[side * 0.04, 0.005, 0.012]}
            rotation={[0.1, 0, -side * 0.14]}
            scale={[0.025, 0.064, 0.034]}
            color={darkRed}
          />
        ))}
      </group>

      <group ref={headRef} position={[0, 1.568, 0.006]}>
        {/* Crimson helmet cranium seated behind the gold mask (prevents front bleed-through) */}
        <Oval position={[0, 0.004, -0.016]} scale={[0.088, 0.114, 0.088]} color={crimson} />
        <Oval position={[0, 0.082, 0.006]} scale={[0.052, 0.036, 0.074]} color={brightRed} />

        {/* Contoured GOLD Mark 85 Faceplate + Curved Cheek/Brow/Chin Sculpture */}
        <Oval position={[0, 0.002, 0.06]} scale={[0.064, 0.09, 0.028]} color={gold} />
        <Panel points={FACEPLATE_GOLD} position={[0, 0, 0.065]} color={gold} depth={0.017} />
        <Oval position={[0, -0.068, 0.062]} scale={[0.04, 0.028, 0.024]} color={brightGold} />

        {/* Sharp Angular Glowing Icy-Cyan Slit Eyes */}
        {([-1, 1] as const).map((side) => (
          <group
            key={side}
            position={[side * 0.033, 0.022, 0.089]}
            rotation={[0, side * 0.16, side * 0.15]}
          >
            <RoundedBox args={[0.048, 0.015, 0.01]} radius={0.004} smoothness={3}>
              <Finish color={dark} polished={false} />
            </RoundedBox>
            <mesh position={[0, 0, 0.006]}>
              <planeGeometry args={[0.038, 0.007]} />
              <meshStandardMaterial color="#e8fcff" emissive={glow} emissiveIntensity={2.8} />
            </mesh>
          </group>
        ))}

        {/* Dark Charcoal Mouth Slit & Jaw Trim */}
        <mesh position={[0, -0.058, 0.091]}>
          <boxGeometry args={[0.036, 0.0045, 0.005]} />
          <Finish color={dark} polished={false} />
        </mesh>

        {/* Temple Jaw Flaps & Ear Pods */}
        {([-1, 1] as const).map((side) => (
          <group key={side}>
            <Oval position={[side * 0.082, 0.002, -0.008]} scale={[0.018, 0.048, 0.046]} color={darkRed} />
            <mesh position={[side * 0.094, 0.002, -0.008]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.022, 0.022, 0.006, 16]} />
              <Finish color={steel} />
            </mesh>
          </group>
        ))}
      </group>
    </>
  );
}
