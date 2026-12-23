import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { ZoneId } from '../../data/portfolio';
import { RoomTheme } from '../../data/themes';
import { createHoloGlowTexture } from '../../three/textures';
import { InteractiveGroup, InteractiveTarget } from './InteractiveGroup';
import { RoboticsBayView } from '../hud/RoboticsBayView';

interface NeuralMatrixBayProps {
  theme: RoomTheme;
  arcReactorBoost: boolean;
  suitFormation: 'cycle' | 'exploded' | 'assembled';
  showHoloDisplay: boolean;
  isRoboticsFocused: boolean;
  onChangeSuitFormation: (mode: 'cycle' | 'exploded' | 'assembled') => void;
  onSelectZone: (zone: ZoneId) => void;
  hoveredTarget: InteractiveTarget | null;
  onHoverChange: (target: InteractiveTarget | null) => void;
  onActivate: (target: InteractiveTarget) => void;
}

// Deterministic pseudo-random helper so Three.js neural web renders identically without Math.random instability
function seeded(i: number, salt: number): number {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function createSphericalPointCloud(
  count: number,
  radius: number,
  colorsHex: string[],
  salt: number
): THREE.BufferGeometry {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const palette = colorsHex.map((c) => new THREE.Color(c));

  for (let i = 0; i < count; i++) {
    const u = seeded(i, salt + 1);
    const v = seeded(i, salt + 2);
    const theta = u * Math.PI * 2;
    const phi = Math.acos(2 * v - 1);
    // Bias distribution slightly into concentric inner/outer neural cortex shells
    const shell = i % 3 === 0 ? 0.35 + seeded(i, salt + 3) * 0.35 : 0.72 + seeded(i, salt + 4) * 0.34;
    const r = radius * shell;

    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi) * 0.92;
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    const col = palette[i % palette.length];
    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geo;
}

function createSynapticWebGeometry(nodeCount: number, radius: number): THREE.BufferGeometry {
  const nodes: THREE.Vector3[] = [];
  for (let i = 0; i < nodeCount; i++) {
    const theta = seeded(i, 19) * Math.PI * 2;
    const phi = Math.acos(2 * seeded(i, 31) - 1);
    const r = radius * (0.45 + seeded(i, 47) * 0.55);
    nodes.push(
      new THREE.Vector3(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi) * 0.9,
        r * Math.sin(phi) * Math.sin(theta)
      )
    );
  }

  const segCoords: number[] = [];
  const segColors: number[] = [];
  const cCore = new THREE.Color('#e0f2fe');
  const cMid = new THREE.Color('#38bdf8');
  const cDeep = new THREE.Color('#0284c7');

  const threshold = radius * 0.44;
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const dist = nodes[i].distanceTo(nodes[j]);
      if (dist < threshold) {
        segCoords.push(
          nodes[i].x,
          nodes[i].y,
          nodes[i].z,
          nodes[j].x,
          nodes[j].y,
          nodes[j].z
        );
        const mix = dist < threshold * 0.58 ? cCore : dist < threshold * 0.8 ? cMid : cDeep;
        segColors.push(mix.r, mix.g, mix.b, mix.r, mix.g, mix.b);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(segCoords, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(segColors, 3));
  return geo;
}

function createNeuralBridgeGeometry(): THREE.BufferGeometry {
  const coords: number[] = [];
  const colors: number[] = [];
  const cAmber = new THREE.Color('#fb923c');
  const cCyan = new THREE.Color('#38bdf8');

  const strands = 7;
  const segments = 16;
  for (let s = 0; s < strands; s++) {
    const arcY = (s - (strands - 1) / 2) * 0.045;
    const arcZ = Math.sin(s * 1.4) * 0.06;
    for (let k = 0; k < segments; k++) {
      const t0 = k / segments;
      const t1 = (k + 1) / segments;
      const x0 = THREE.MathUtils.lerp(-0.44, 0.22, t0);
      const x1 = THREE.MathUtils.lerp(-0.44, 0.22, t1);
      const y0 = 1.4 + Math.sin(t0 * Math.PI) * arcY;
      const y1 = 1.4 + Math.sin(t1 * Math.PI) * arcY;
      const z0 = 0.02 + Math.sin(t0 * Math.PI) * arcZ;
      const z1 = 0.04 + Math.sin(t1 * Math.PI) * arcZ;

      coords.push(x0, y0, z0, x1, y1, z1);
      const m0 = cAmber.clone().lerp(cCyan, t0);
      const m1 = cAmber.clone().lerp(cCyan, t1);
      colors.push(m0.r, m0.g, m0.b, m1.r, m1.g, m1.b);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(coords, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  return geo;
}

export function NeuralMatrixBay({
  theme,
  arcReactorBoost,
  suitFormation,
  showHoloDisplay,
  isRoboticsFocused,
  onChangeSuitFormation,
  onSelectZone,
  hoveredTarget,
  onHoverChange,
  onActivate,
}: NeuralMatrixBayProps) {
  const glowTex = useMemo(() => createHoloGlowTexture(), []);
  const jarvisCloudGeo = useMemo(
    () =>
      createSphericalPointCloud(420, 0.44, ['#ffffff', '#bae6fd', '#38bdf8', '#0ea5e9'], 11),
    []
  );
  const jarvisWebGeo = useMemo(() => createSynapticWebGeometry(86, 0.43), []);
  const ultronCloudGeo = useMemo(
    () =>
      createSphericalPointCloud(280, 0.31, ['#fef08a', '#fbbf24', '#f59e0b', '#ea580c'], 73),
    []
  );
  const bridgeGeo = useMemo(() => createNeuralBridgeGeometry(), []);

  useEffect(() => {
    return () => {
      glowTex.dispose();
      jarvisCloudGeo.dispose();
      jarvisWebGeo.dispose();
      ultronCloudGeo.dispose();
      bridgeGeo.dispose();
    };
  }, [glowTex, jarvisCloudGeo, jarvisWebGeo, ultronCloudGeo, bridgeGeo]);

  const ultronGroupRef = useRef<THREE.Group>(null);
  const ultronRing1Ref = useRef<THREE.Mesh>(null);
  const ultronRing2Ref = useRef<THREE.Mesh>(null);
  const ultronRing3Ref = useRef<THREE.Mesh>(null);
  const jarvisGroupRef = useRef<THREE.Group>(null);
  const jarvisWebRef = useRef<THREE.LineSegments>(null);
  const jarvisRing1Ref = useRef<THREE.Mesh>(null);
  const jarvisRing2Ref = useRef<THREE.Mesh>(null);
  const scanPlaneRef = useRef<THREE.Mesh>(null);
  const pulseA = useRef<THREE.Mesh>(null);
  const pulseB = useRef<THREE.Mesh>(null);
  const cyanLightRef = useRef<THREE.PointLight>(null);
  const amberLightRef = useRef<THREE.PointLight>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const boost = arcReactorBoost ? 1.45 : 1.0;

    // Ultron orange-gold sphere rotation & harmonic float
    if (ultronGroupRef.current) {
      ultronGroupRef.current.position.y = 1.38 + Math.sin(t * 1.45) * 0.025;
      ultronGroupRef.current.rotation.y = -t * 0.36 * boost;
    }
    if (ultronRing1Ref.current) {
      ultronRing1Ref.current.rotation.x = t * 0.72;
      ultronRing1Ref.current.rotation.y = t * 0.45;
    }
    if (ultronRing2Ref.current) {
      ultronRing2Ref.current.rotation.y = -t * 0.85;
      ultronRing2Ref.current.rotation.z = t * 0.38;
    }
    if (ultronRing3Ref.current) {
      ultronRing3Ref.current.rotation.z = -t * 0.64;
      ultronRing3Ref.current.rotation.x = 0.9 + Math.sin(t * 0.7) * 0.35;
    }

    // J.A.R.V.I.S. cyan neural brain cloud & synaptic web animation
    if (jarvisGroupRef.current) {
      jarvisGroupRef.current.position.y = 1.42 + Math.cos(t * 1.25) * 0.028;
      jarvisGroupRef.current.rotation.y = t * 0.24 * boost;
      const pulseScale = 1 + Math.sin(t * 2.2) * 0.032;
      jarvisGroupRef.current.scale.setScalar(pulseScale);
    }
    if (jarvisWebRef.current) {
      jarvisWebRef.current.rotation.z = Math.sin(t * 0.5) * 0.14;
    }
    if (jarvisRing1Ref.current) {
      jarvisRing1Ref.current.rotation.x = 1.15 + Math.sin(t * 0.8) * 0.22;
      jarvisRing1Ref.current.rotation.z = t * 0.55;
    }
    if (jarvisRing2Ref.current) {
      jarvisRing2Ref.current.rotation.y = -t * 0.65;
      jarvisRing2Ref.current.rotation.x = 0.52;
    }

    // Sweeping vertical laser scanner ring through the neural matrices
    if (scanPlaneRef.current) {
      scanPlaneRef.current.position.y = 1.38 + Math.sin(t * 1.35) * 0.38;
    }

    // Energy packets streaking back & forth across the bridge
    if (pulseA.current) {
      const p1 = (t * 0.78) % 1;
      pulseA.current.position.set(
        THREE.MathUtils.lerp(-0.44, 0.22, p1),
        1.4 + Math.sin(p1 * Math.PI) * 0.05,
        0.03
      );
    }
    if (pulseB.current) {
      const p2 = (t * 0.78 + 0.5) % 1;
      pulseB.current.position.set(
        THREE.MathUtils.lerp(0.22, -0.44, p2),
        1.4 - Math.sin(p2 * Math.PI) * 0.05,
        0.04
      );
    }

    if (cyanLightRef.current) {
      cyanLightRef.current.intensity = (arcReactorBoost ? 2.8 : 1.75) + Math.sin(t * 4.2) * 0.25;
    }
    if (amberLightRef.current) {
      amberLightRef.current.intensity = (arcReactorBoost ? 2.2 : 1.4) + Math.cos(t * 3.8) * 0.22;
    }
  });

  const hovered = hoveredTarget?.kind === 'zone' && hoveredTarget.id === 'ai';

  return (
    <InteractiveGroup
      target={{ kind: 'zone', id: 'ai' }}
      position={[1.55, 0, -0.32]}
      rotation={[0, -0.35, 0]}
      onHoverChange={onHoverChange}
      onActivate={onActivate}
    >
      {/* Glass & Brushed Titanium Dveej Bio-Tech Neural Lab Table */}
      <group position={[0, 0, 0]}>
        {/* Angled Titanium Lab Bench Legs */}
        {[
          [-0.68, 0.34, -0.32],
          [0.68, 0.34, -0.32],
          [-0.68, 0.34, 0.32],
          [0.68, 0.34, 0.32],
        ].map(([lx, ly, lz], i) => (
          <mesh key={i} position={[lx, ly, lz]} castShadow>
            <boxGeometry args={[0.048, 0.68, 0.048]} />
            <meshStandardMaterial color="#1b1f2c" metalness={0.85} roughness={0.22} />
          </mesh>
        ))}

        {/* Under-Deck Glowing Light Slats (matching movie floor/table slats) */}
        <group position={[0, 0.02, 0]}>
          {[-0.22, -0.11, 0, 0.11, 0.22].map((sz, i) => (
            <mesh key={i} position={[0, 0.01, sz]}>
              <boxGeometry args={[1.28, 0.014, 0.036]} />
              <meshStandardMaterial
                color="#bae6fd"
                emissive="#38bdf8"
                emissiveIntensity={arcReactorBoost ? 2.1 : 1.2}
              />
            </mesh>
          ))}
        </group>

        {/* Brushed Steel Frame Rim */}
        <mesh position={[0, 0.69, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.56, 0.045, 0.86]} />
          <meshStandardMaterial
            color={hovered ? '#283044' : '#161925'}
            metalness={0.86}
            roughness={0.22}
          />
        </mesh>

        {/* Illuminated Smoked Glass Holo-Deck Top */}
        <mesh position={[0, 0.72, 0]} receiveShadow>
          <boxGeometry args={[1.44, 0.012, 0.76]} />
          <meshStandardMaterial
            color="#0b1828"
            emissive="#0c4a6e"
            emissiveIntensity={0.45}
            transparent
            opacity={0.78}
            metalness={0.35}
            roughness={0.1}
          />
        </mesh>

        {/* Chrome Holo-Projector Emitter Pads */}
        <group position={[-0.46, 0.735, 0.02]}>
          <mesh>
            <cylinderGeometry args={[0.19, 0.22, 0.022, 28]} />
            <meshStandardMaterial color="#1e2230" metalness={0.85} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.013, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.11, 0.16, 28]} />
            <meshBasicMaterial color="#fb923c" transparent opacity={0.88} />
          </mesh>
        </group>

        <group position={[0.24, 0.735, 0.06]}>
          <mesh>
            <cylinderGeometry args={[0.24, 0.28, 0.024, 32]} />
            <meshStandardMaterial color="#1e2230" metalness={0.85} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.14, 0.2, 32]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.92} />
          </mesh>
        </group>

        {/* Synthetic Regeneration Bio-Tech Glass Pod (Right edge from reference photo) */}
        <group position={[0.64, 0.73, -0.2]}>
          <mesh position={[0, 0.03, 0]} castShadow>
            <cylinderGeometry args={[0.125, 0.135, 0.06, 24]} />
            <meshStandardMaterial color="#1b202e" metalness={0.88} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.31, 0]}>
            <cylinderGeometry args={[0.108, 0.108, 0.5, 24, 1, true]} />
            <meshStandardMaterial
              color="#7dd3fc"
              emissive="#0284c7"
              emissiveIntensity={0.45}
              transparent
              opacity={0.32}
              roughness={0.08}
              metalness={0.2}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[0, 0.31, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 0.44, 16]} />
            <meshBasicMaterial color="#7dd3fc" transparent opacity={0.55} />
          </mesh>
          {[0.16, 0.26, 0.36, 0.46].map((ry, idx) => (
            <mesh key={idx} position={[0, ry, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.112, 0.005, 8, 24]} />
              <meshStandardMaterial
                color="#38bdf8"
                emissive="#38bdf8"
                emissiveIntensity={1.6}
              />
            </mesh>
          ))}
          <mesh position={[0, 0.58, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.125, 0.05, 24]} />
            <meshStandardMaterial color="#1b202e" metalness={0.88} roughness={0.22} />
          </mesh>
        </group>

        {/* Chrome Workshop Stool tucked left-back */}
        <group position={[-0.92, 0, -0.22]}>
          <mesh position={[0, 0.015, 0]} castShadow>
            <cylinderGeometry args={[0.15, 0.17, 0.03, 18]} />
            <meshStandardMaterial color="#64748b" metalness={0.88} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.25, 0]} castShadow>
            <cylinderGeometry args={[0.02, 0.022, 0.46, 12]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0.49, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.15, 0.045, 20]} />
            <meshStandardMaterial color="#14161f" roughness={0.58} metalness={0.25} />
          </mesh>
        </group>
      </group>

      {/* Volumetric Upward Holographic Projector Cones */}
      <mesh position={[-0.46, 1.06, 0.02]} rotation={[Math.PI, 0, 0]}>
        <cylinderGeometry args={[0.31, 0.14, 0.62, 24, 1, true]} />
        <meshBasicMaterial
          color="#f59e0b"
          transparent
          opacity={0.075}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0.24, 1.08, 0.06]} rotation={[Math.PI, 0, 0]}>
        <cylinderGeometry args={[0.45, 0.18, 0.66, 28, 1, true]} />
        <meshBasicMaterial
          color="#38bdf8"
          transparent
          opacity={0.085}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* LEFT HERO: ULTRON ORANGE-GOLD SWIRLING MATRIX SPHERE */}
      <group ref={ultronGroupRef} position={[-0.46, 1.38, 0.02]}>
        {/* Fiery Molten Gold Core */}
        <mesh>
          <sphereGeometry args={[0.095, 20, 20]} />
          <meshBasicMaterial color="#fef08a" transparent opacity={0.92} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.25, 22, 22]} />
          <meshBasicMaterial
            color="#f59e0b"
            transparent
            opacity={0.16}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[0.22, 1]} />
          <meshBasicMaterial
            color="#fb923c"
            wireframe
            transparent
            opacity={0.55}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* Counter-Rotating Golden Gyroscope Matrix Rings */}
        <mesh ref={ultronRing1Ref}>
          <torusGeometry args={[0.31, 0.008, 8, 48]} />
          <meshBasicMaterial
            color="#fde047"
            transparent
            opacity={0.85}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <mesh ref={ultronRing2Ref}>
          <torusGeometry args={[0.35, 0.006, 8, 48]} />
          <meshBasicMaterial
            color="#fb923c"
            transparent
            opacity={0.75}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <mesh ref={ultronRing3Ref}>
          <torusGeometry args={[0.27, 0.006, 8, 44]} />
          <meshBasicMaterial
            color="#f59e0b"
            transparent
            opacity={0.75}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* Orange-Gold Swirling Synapse Particle Cloud */}
        <points geometry={ultronCloudGeo}>
          <pointsMaterial
            map={glowTex}
            size={0.068}
            vertexColors
            transparent
            opacity={0.92}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            sizeAttenuation
          />
        </points>

        <pointLight ref={amberLightRef} color="#f59e0b" intensity={1.45} distance={3.2} />
      </group>

      {/* RIGHT/CENTER HERO: J.A.R.V.I.S. ELECTRIC-CYAN SYNAPTIC NEURAL MATRIX */}
      <group ref={jarvisGroupRef} position={[0.24, 1.42, 0.06]}>
        {/* Bright Neural Nucleus */}
        <mesh>
          <sphereGeometry args={[0.085, 20, 20]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.96} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.34, 24, 24]} />
          <meshBasicMaterial
            color="#0ea5e9"
            transparent
            opacity={0.14}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* Glowing Interconnected Synaptic Neural Web */}
        <lineSegments ref={jarvisWebRef} geometry={jarvisWebGeo}>
          <lineBasicMaterial
            vertexColors
            transparent
            opacity={arcReactorBoost ? 0.78 : 0.56}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </lineSegments>

        {/* 420-Particle Volumetric Cyan Neural Cloud */}
        <points geometry={jarvisCloudGeo}>
          <pointsMaterial
            map={glowTex}
            size={0.072}
            vertexColors
            transparent
            opacity={0.94}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            sizeAttenuation
          />
        </points>

        {/* Concentric Cyan HUD Matrix Halos */}
        <mesh ref={jarvisRing1Ref}>
          <torusGeometry args={[0.47, 0.006, 8, 56]} />
          <meshBasicMaterial
            color="#7dd3fc"
            transparent
            opacity={0.62}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <mesh ref={jarvisRing2Ref}>
          <torusGeometry args={[0.42, 0.005, 8, 52]} />
          <meshBasicMaterial
            color="#38bdf8"
            transparent
            opacity={0.48}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        <pointLight ref={cyanLightRef} color="#38bdf8" intensity={1.85} distance={3.8} />
      </group>

      {/* Synaptic Neural Filaments & Traveling Data Packets Bridging Both Matrices */}
      <lineSegments geometry={bridgeGeo}>
        <lineBasicMaterial
          vertexColors
          transparent
          opacity={0.62}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </lineSegments>
      <mesh ref={pulseA}>
        <sphereGeometry args={[0.022, 10, 10]} />
        <meshBasicMaterial color="#fef08a" blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh ref={pulseB}>
        <sphereGeometry args={[0.022, 10, 10]} />
        <meshBasicMaterial color="#e0f2fe" blending={THREE.AdditiveBlending} />
      </mesh>

      {/* Vertical Holographic Telemetry Scanner Sweep Ring */}
      <mesh ref={scanPlaneRef} position={[0.24, 1.4, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.49, 0.004, 8, 48]} />
        <meshBasicMaterial
          color={theme.rgbSecondary}
          transparent
          opacity={0.68}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Stylized Illuminated MARK-85 Robotics Holographic Display Console */}
      {showHoloDisplay && (
        <group>
          {/* Brushed Titanium Support Arms bolted to front table edge */}
          {[-0.36, 0.22].map((sx, idx) => (
            <mesh key={idx} position={[sx, 0.78, 0.43]} rotation={[-0.28, 0, 0]} castShadow>
              <boxGeometry args={[0.032, 0.16, 0.028]} />
              <meshStandardMaterial color="#1f2433" metalness={0.86} roughness={0.22} />
            </mesh>
          ))}

          {/* Tilted Translucent Glass Frame + Glowing Dveej Display */}
          <InteractiveGroup
            target={{ kind: 'frame', id: 'robotics-screen' }}
            position={[-0.06, 0.99, 0.49]}
            rotation={[-0.32, 0, 0]}
            onHoverChange={onHoverChange}
            onActivate={onActivate}
          >
            {/* Smoked Translucent Holo-Glass Backing */}
            <mesh position={[0, 0, -0.008]}>
              <boxGeometry args={[1.04, 0.56, 0.012]} />
              <meshStandardMaterial
                color="#091526"
                emissive="#0284c7"
                emissiveIntensity={
                  isRoboticsFocused ||
                  (hoveredTarget?.kind === 'frame' && hoveredTarget.id === 'robotics-screen')
                    ? 0.48
                    : 0.32
                }
                transparent
                opacity={0.82}
                metalness={0.4}
                roughness={0.12}
              />
            </mesh>

            {/* Top Arc-Cyan Projector Bar */}
            <mesh position={[0, 0.285, 0]}>
              <boxGeometry args={[1.05, 0.014, 0.022]} />
              <meshStandardMaterial
                color="#bae6fd"
                emissive="#38bdf8"
                emissiveIntensity={arcReactorBoost || isRoboticsFocused ? 2.6 : 1.7}
              />
            </mesh>

            {/* Bottom Crimson Iron Man Projector Bar */}
            <mesh position={[0, -0.285, 0]}>
              <boxGeometry args={[1.05, 0.014, 0.022]} />
              <meshStandardMaterial
                color="#fecaca"
                emissive="#ef4444"
                emissiveIntensity={arcReactorBoost || isRoboticsFocused ? 2.2 : 1.4}
              />
            </mesh>

            {/* Left & Right Illuminated Side Rails */}
            {[-0.525, 0.525].map((rx, idx) => (
              <mesh key={idx} position={[rx, 0, 0]}>
                <boxGeometry args={[0.012, 0.57, 0.02]} />
                <meshStandardMaterial
                  color="#7dd3fc"
                  emissive="#38bdf8"
                  emissiveIntensity={isRoboticsFocused ? 2.1 : 1.5}
                />
              </mesh>
            ))}

            {/* Glowing Gold Mark-85 Corner Clamps */}
            {[
              [-0.52, 0.28],
              [0.52, 0.28],
              [-0.52, -0.28],
              [0.52, -0.28],
            ].map(([cx, cy], idx) => (
              <mesh key={idx} position={[cx, cy, 0.008]}>
                <boxGeometry args={[0.038, 0.024, 0.016]} />
                <meshStandardMaterial
                  color="#fbbf24"
                  emissive="#f59e0b"
                  emissiveIntensity={1.35}
                  metalness={0.75}
                />
              </mesh>
            ))}

            {/* Display Console Wash Light onto Table */}
            <pointLight
              position={[0, 0.04, 0.22]}
              color="#38bdf8"
              intensity={arcReactorBoost ? 1.55 : 0.95}
              distance={2.2}
            />

            {/* Interactive MARK-85 Robotics Bay Display rendered crisp in 3D */}
            <Html transform distanceFactor={0.435} position={[0, 0, 0.014]} zIndexRange={[24, 0]}>
              <div
                className={`holo-robotics-screen ${isRoboticsFocused ? 'is-accessible' : ''}`}
                onMouseEnter={(e) => {
                  onHoverChange({ kind: 'frame', id: 'robotics-screen' });
                  if (e.buttons === 0 && !isRoboticsFocused) {
                    onActivate({ kind: 'frame', id: 'robotics-screen' });
                  }
                }}
                onMouseLeave={() => onHoverChange(null)}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!isRoboticsFocused) {
                    onActivate({ kind: 'frame', id: 'robotics-screen' });
                  }
                }}
              >
                <RoboticsBayView
                  theme={theme}
                  suitFormation={suitFormation}
                  onChangeSuitFormation={onChangeSuitFormation}
                  onSelectZone={onSelectZone}
                  compact
                  isFocused={isRoboticsFocused}
                  onExitFocus={() => onSelectZone('overview')}
                />
              </div>
            </Html>
          </InteractiveGroup>
        </group>
      )}
    </InteractiveGroup>
  );
}
