import { useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

const red = '#9d1f29';
const gold = '#d5a450';
const dark = '#242b36';

function Shell({ at, scale, color }: { at: [number, number, number]; scale: [number, number, number]; color: string }) {
  return <mesh position={at} scale={scale} castShadow>
    <sphereGeometry args={[1, 24, 16]} /><meshStandardMaterial color={color} metalness={.65} roughness={.27} />
  </mesh>;
}

function FacePlate() {
  const shape = useMemo(() => {
    const p = new THREE.Shape();
    p.moveTo(-.145, .13); p.lineTo(-.1, .19); p.lineTo(.1, .19); p.lineTo(.145, .13);
    p.lineTo(.13, -.09); p.lineTo(.07, -.16); p.lineTo(-.07, -.16); p.lineTo(-.13, -.09); p.closePath();
    return p;
  }, []);
  return <mesh position={[0, 2.07, .145]}>
    <extrudeGeometry args={[shape, { depth: .025, bevelEnabled: true, bevelSize: .018, bevelThickness: .015, bevelSegments: 3 }]} />
    <meshStandardMaterial color={gold} metalness={.7} roughness={.24} />
  </mesh>;
}

export function ArmorDisplay() {
  return <group position={[2.12, .02, -1.47]} rotation={[0, -.18, 0]}>
    <mesh position={[0, .04, 0]} receiveShadow><cylinderGeometry args={[.52, .56, .12, 48]} /><meshStandardMaterial color="#293442" metalness={.7} roughness={.3} /></mesh>
    <mesh position={[0, .105, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[.47, .012, 8, 48]} /><meshStandardMaterial color="#71d8ff" emissive="#238cb9" emissiveIntensity={1.2} /></mesh>
    {[-1, 1].map(side => <group key={side}>
      <Shell at={[side * .18, .2, .09]} scale={[.14, .105, .26]} color={red} />
      <Shell at={[side * .17, .52, 0]} scale={[.125, .29, .15]} color={gold} />
      <Shell at={[side * .17, .8, .015]} scale={[.135, .13, .15]} color={red} />
      <Shell at={[side * .15, 1.03, 0]} scale={[.145, .24, .17]} color={gold} />
      <Shell at={[side * .34, 1.73, 0]} scale={[.19, .17, .19]} color={red} />
      <Shell at={[side * .39, 1.52, 0]} scale={[.115, .19, .12]} color={gold} />
      <Shell at={[side * .42, 1.35, 0]} scale={[.11, .1, .11]} color={dark} />
      <Shell at={[side * .44, 1.18, .015]} scale={[.12, .2, .14]} color={red} />
      <Shell at={[side * .44, .99, .025]} scale={[.09, .115, .1]} color={gold} />
    </group>)}
    <Shell at={[0, 1.22, 0]} scale={[.24, .2, .18]} color={red} />
    <Shell at={[0, 1.45, 0]} scale={[.23, .26, .17]} color={gold} />
    <Shell at={[0, 1.69, 0]} scale={[.34, .29, .2]} color={red} />
    <Shell at={[0, 1.7, .115]} scale={[.27, .2, .1]} color={gold} />
    <mesh position={[0, 1.71, .211]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[.084, .084, .025, 32]} /><meshStandardMaterial color="#91e9ff" emissive="#3bbce7" emissiveIntensity={1.8} /></mesh>
    <mesh position={[0, 1.71, .225]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[.09, .012, 10, 32]} /><meshStandardMaterial color={gold} metalness={.7} /></mesh>
    <Shell at={[0, 1.94, 0]} scale={[.105, .12, .105]} color={dark} />
    <Shell at={[0, 2.12, 0]} scale={[.19, .235, .18]} color={red} />
    <FacePlate />
    {[-1, 1].map(side => <RoundedBox key={side} position={[side * .076, 2.15, .19]} args={[.104, .025, .02]} radius={.008} smoothness={2}>
      <meshStandardMaterial color="#cbf5ff" emissive="#70d9ff" emissiveIntensity={1.7} />
    </RoundedBox>)}
  </group>;
}
