import { useMemo, type RefObject } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

const crimson = '#a80820';
const brightRed = '#d51b32';
const darkRed = '#600b19';
const gold = '#c99a50';
const dark = '#252630';
const steel = '#717783';

function Finish({ color, polished = true }: { color: string; polished?: boolean }) {
  return <meshPhysicalMaterial color={color} metalness={polished ? 0.72 : 0.48} roughness={polished ? 0.28 : 0.52} clearcoat={polished ? 0.8 : 0.12} clearcoatRoughness={0.23} />;
}

// Bevelled, shaped surface panels give the armor a layered silhouette.
function Panel({ points, position, color, depth = 0.012, rotation = [0, 0, 0] }: {
  points: [number, number][];
  position: [number, number, number];
  color: string;
  depth?: number;
  rotation?: [number, number, number];
}) {
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    points.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y));
    s.closePath();
    return s;
  }, [points]);
  return <mesh position={position} rotation={rotation} castShadow>
    <extrudeGeometry args={[shape, { depth, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.005, bevelSegments: 3, steps: 1 }]} />
    <Finish color={color} />
  </mesh>;
}

function Oval({ position, scale, color }: { position: [number, number, number]; scale: [number, number, number]; color: string }) {
  return <mesh position={position} scale={scale} castShadow>
    <sphereGeometry args={[1, 24, 16]} />
    <Finish color={color} />
  </mesh>;
}

const chest: [number, number][] = [[-.2,.12],[-.12,.16],[.12,.16],[.2,.12],[.17,-.055],[.1,-.13],[-.1,-.13],[-.17,-.055]];
const rib: [number, number][] = [[-.11,.025],[.11,.025],[.095,-.025],[.045,-.04],[-.045,-.04],[-.095,-.025]];
const shin: [number, number][] = [[-.052,.15],[.052,.15],[.044,-.09],[.025,-.16],[-.025,-.16],[-.044,-.09]];
const thigh: [number, number][] = [[-.064,.15],[.045,.16],[.065,.07],[.048,-.14],[-.045,-.15],[-.066,-.04]];
const face: [number, number][] = [[-.069,.068],[-.04,.086],[.04,.086],[.069,.068],[.064,-.018],[.04,-.081],[.019,-.091],[-.019,-.091],[-.04,-.081],[-.064,-.018]];

export function SuitAppearance({ headRef, leftArmRef, rightArmRef, chestCoreRef, glow }: {
  headRef: RefObject<THREE.Group>;
  leftArmRef: RefObject<THREE.Group>;
  rightArmRef: RefObject<THREE.Group>;
  chestCoreRef: RefObject<THREE.MeshStandardMaterial>;
  glow: string;
}) {
  return <>
    {[-1, 1].map(side => <group key={side} position={[side * .125, 0, 0]}>
      <RoundedBox args={[.12,.075,.22]} radius={.033} smoothness={4} position={[0,.043,.035]} castShadow><Finish color={darkRed} /></RoundedBox>
      <Oval position={[0,.075,.092]} scale={[.056,.045,.083]} color={brightRed} />
      <Oval position={[0,.27,0]} scale={[.062,.19,.069]} color={dark} />
      <Panel points={shin} position={[0,.27,.052]} color={crimson} />
      <Oval position={[0,.46,0]} scale={[.061,.061,.065]} color={dark} />
      <Oval position={[0,.46,.05]} scale={[.055,.057,.039]} color={brightRed} />
      <Oval position={[0,.65,0]} scale={[.075,.18,.078]} color={darkRed} />
      <Panel points={thigh} position={[0,.65,.058]} color={crimson} />
      <Oval position={[side*.055,.69,0]} scale={[.026,.115,.059]} color={gold} />
    </group>)}
    <Oval position={[0,.83,0]} scale={[.18,.11,.105]} color={darkRed} />
    <Panel points={[[-.09,.04],[.09,.04],[.07,-.04],[0,-.075],[-.07,-.04]]} position={[0,.84,.073]} color={crimson} />
    <Oval position={[0,1.02,0]} scale={[.155,.23,.105]} color={dark} />
    {[.93,1.00,1.07].map((y, i) => <Panel key={y} points={rib} position={[0,y,.087 + i*.006]} color={i === 1 ? brightRed : crimson} />)}
    <Oval position={[0,1.25,0]} scale={[.216,.19,.119]} color={darkRed} />
    <Panel points={chest} position={[0,1.25,.09]} color={crimson} depth={.025} />
    <Oval position={[0,1.408,0]} scale={[.085,.045,.085]} color={dark} />
    {[-1,1].map(side => <Oval key={side} position={[side*.105,1.382,.035]} scale={[.082,.035,.08]} color={gold} />)}
    <group position={[0,1.27,.139]}>
      <mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.062,.062,.019,32]} /><Finish color={steel} /></mesh>
      <mesh position={[0,0,.012]}><torusGeometry args={[.047,.008,10,40]} /><Finish color={dark} /></mesh>
      <mesh position={[0,0,.015]}><circleGeometry args={[.038,32]} /><meshStandardMaterial ref={chestCoreRef} color="#d6f6ff" emissive={glow} emissiveIntensity={2} /></mesh>
      <mesh position={[0,0,.017]}><torusGeometry args={[.028,.002,8,32]} /><meshBasicMaterial color="#effcff" /></mesh>
    </group>
    {([-1,1] as const).map(side => <group key={side} ref={side === -1 ? leftArmRef : rightArmRef} position={[side*.255,1.33,0]} rotation={[0,0,-side*.14]}>
      <Oval position={[0,.018,0]} scale={[.09,.084,.092]} color={darkRed} />
      <Oval position={[side*.012,.037,.006]} scale={[.086,.065,.092]} color={brightRed} />
      <Oval position={[0,-.16,0]} scale={[.052,.145,.058]} color={gold} />
      <Oval position={[0,-.285,0]} scale={[.05,.05,.052]} color={dark} />
      <Oval position={[0,-.405,.012]} scale={[.058,.135,.065]} color={darkRed} />
      <Panel points={[[-.045,.105],[.045,.105],[.049,.02],[.028,-.105],[-.029,-.105],[-.05,.02]]} position={[0,-.4,.047]} color={crimson} />
      <Oval position={[0,-.55,.02]} scale={[.042,.062,.045]} color={gold} />
      {[-1,0,1].map(f => <Oval key={f} position={[f*.021,-.589,.025]} scale={[.012,.033,.023]} color={darkRed} />)}
    </group>)}
    <group ref={headRef} position={[0,1.56,0]}>
      <Oval position={[0,0,0]} scale={[.09,.115,.096]} color={crimson} />
      <Panel points={face} position={[0,0,.066]} color={gold} depth={.018} />
      {[-1,1].map(side => <group key={side} position={[side*.033,.025,.091]} rotation={[0,0,side*.12]}>
        <RoundedBox args={[.049,.015,.009]} radius={.004} smoothness={3}><Finish color={dark} /></RoundedBox>
        <mesh position={[0,0,.006]}><planeGeometry args={[.037,.007]} /><meshStandardMaterial color="#e4faff" emissive={glow} emissiveIntensity={2.5} /></mesh>
      </group>)}
      <mesh position={[0,-.061,.09]}><boxGeometry args={[.036,.004,.004]} /><Finish color={dark} /></mesh>
      {[-1,1].map(side => <Oval key={side} position={[side*.082,0,0]} scale={[.018,.047,.044]} color={darkRed} />)}
    </group>
  </>;
}
