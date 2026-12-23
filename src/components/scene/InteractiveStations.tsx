import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { ZoneId } from '../../data/portfolio';
import { RoomTheme } from '../../data/themes';
import { createDeskWoodPBR, createPegboardTexture } from '../../three/textures';
import { InteractiveGroup, InteractiveTarget } from './InteractiveGroup';
import { IronManRobotBay } from './IronManRobot';
import { NeuralMatrixBay } from './NeuralMatrixBay';
import { StarkDraftingTable } from './StarkDraftingTable';
import { SkillsView } from '../hud/SkillsView';

interface InteractiveStationsProps {
  theme: RoomTheme;
  lampOn: boolean;
  arcReactorBoost: boolean;
  suitFormation: 'cycle' | 'exploded' | 'assembled';
  showRoboticsHolo: boolean;
  isRoboticsFocused: boolean;
  onChangeSuitFormation: (mode: 'cycle' | 'exploded' | 'assembled') => void;
  onSelectZone: (zone: ZoneId) => void;
  activeZone: ZoneId;
  hoveredTarget: InteractiveTarget | null;
  onHoverChange: (target: InteractiveTarget | null) => void;
  onActivate: (target: InteractiveTarget) => void;
}

function isZoneHovered(hovered: InteractiveTarget | null, id: string) {
  return hovered?.kind === 'zone' && hovered.id === id;
}

function CircuitModuleMesh({
  position,
  rotation = [0, 0, 0],
  ledColor,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  ledColor: string;
}) {
  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow>
        <boxGeometry args={[0.16, 0.024, 0.1]} />
        <meshStandardMaterial color="#0b3b2e" roughness={0.45} metalness={0.38} />
      </mesh>
      <mesh position={[0, 0.016, 0]}>
        <boxGeometry args={[0.048, 0.01, 0.048]} />
        <meshStandardMaterial color="#181924" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[-0.05, 0.015, 0.025]}>
        <boxGeometry args={[0.022, 0.008, 0.014]} />
        <meshStandardMaterial color={ledColor} emissive={ledColor} emissiveIntensity={1.9} />
      </mesh>
    </group>
  );
}

export function InteractiveStations({
  theme,
  lampOn,
  arcReactorBoost,
  suitFormation,
  showRoboticsHolo,
  isRoboticsFocused,
  onChangeSuitFormation,
  onSelectZone,
  activeZone,
  hoveredTarget,
  onHoverChange,
  onActivate,
}: InteractiveStationsProps) {
  const woodPBR = useMemo(() => createDeskWoodPBR(), []);
  const pegboardTex = useMemo(
    () => createPegboardTexture(theme.rgbPrimary, theme.rgbSecondary),
    [theme.rgbPrimary, theme.rgbSecondary]
  );

  useEffect(() => {
    return () => {
      woodPBR.map.dispose();
      woodPBR.bumpMap.dispose();
      woodPBR.roughnessMap.dispose();
    };
  }, [woodPBR]);

  useEffect(() => () => pegboardTex.dispose(), [pegboardTex]);

  const crystalRef = useRef<THREE.Mesh>(null);
  const serverLedRefs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (crystalRef.current) {
      crystalRef.current.rotation.y = t * 0.75;
      crystalRef.current.rotation.x = t * 0.35;
      crystalRef.current.position.y = 1.15 + Math.sin(t * 1.8) * 0.015;
    }

    serverLedRefs.current.forEach((mat, i) => {
      if (!mat) return;
      mat.emissiveIntensity = 0.8 + Math.max(0, Math.sin(t * 4.5 + i * 1.2)) * 2.0;
    });
  });

  const skillsHovered = isZoneHovered(hoveredTarget, 'skills');

  const armoryBooks = useMemo(
    () => [
      { x: -0.46, y: 0.62, h: 0.25, c: '#991b1b' },
      { x: -0.4, y: 0.62, h: 0.22, c: '#1e3a8a' },
      { x: -0.34, y: 0.62, h: 0.26, c: '#0f172a' },
      { x: -0.28, y: 0.62, h: 0.24, c: '#334155' },
      { x: 0.28, y: 0.62, h: 0.24, c: '#312e81' },
      { x: 0.34, y: 0.62, h: 0.26, c: '#be123c' },
      { x: 0.4, y: 0.62, h: 0.21, c: '#1f2937' },
      { x: -0.44, y: 1.07, h: 0.24, c: '#065f46' },
      { x: -0.38, y: 1.07, h: 0.26, c: '#1e293b' },
      { x: -0.32, y: 1.07, h: 0.21, c: '#b45309' },
      { x: -0.42, y: 1.52, h: 0.24, c: '#374151' },
      { x: -0.36, y: 1.52, h: 0.22, c: '#7f1d1d' },
      { x: -0.3, y: 1.52, h: 0.25, c: '#1e3a8a' },
    ],
    []
  );

  // Dark Workshop Engineering Binders for Left Wall Bookcases (Image 2 Reference)
  const workshopBinders = useMemo(() => {
    const items: Array<{ z: number; y: number; h: number; c: string }> = [];
    const palette = ['#1e293b', '#7f1d1d', '#0f172a', '#334155', '#1e3a8a', '#3f3f46', '#064e3b'];
    [0.52, 1.02, 1.52, 2.0].forEach((shelfY, row) => {
      for (let i = 0; i < 18; i++) {
        if ((i + row) % 6 === 4) continue; // natural gaps
        items.push({
          z: -1.1 + i * 0.145,
          y: shelfY,
          h: 0.23 + ((i * 7 + row * 3) % 5) * 0.018,
          c: palette[(i + row * 2) % palette.length],
        });
      }
    });
    return items;
  }, []);

  return (
    <group>
      {/* 1. TONY DVEEJ HOLOGRAPHIC DRAFTING TABLE + IRON MAN SUIT BUILD-UP FORMATION (Center-Left) */}
      <StarkDraftingTable
        theme={theme}
        arcReactorBoost={arcReactorBoost}
        suitFormation={suitFormation}
        hoveredTarget={hoveredTarget}
        onHoverChange={onHoverChange}
        onActivate={onActivate}
      />

      {/* 2. FLOOR-TO-CEILING DARK WORKSHOP ENGINEERING BOOKCASES (Image 2 Reference, Left Wall) */}
      <InteractiveGroup
        target={{ kind: 'zone', id: 'skills' }}
        position={[-3.12, 0, 0.35]}
        onHoverChange={onHoverChange}
        onActivate={onActivate}
      >
        {/* Solid Dark Mahogany / Gunmetal Shelving Frame */}
        <mesh position={[-0.2, 1.24, 0]} receiveShadow>
          <boxGeometry args={[0.04, 2.48, 3.0]} />
          <meshStandardMaterial color="#0e0f17" roughness={0.78} />
        </mesh>
        {[-1.48, -0.02, 1.48].map((vz, idx) => (
          <mesh key={idx} position={[0, 1.24, vz]} castShadow receiveShadow>
            <boxGeometry args={[0.42, 2.48, 0.05]} />
            <meshStandardMaterial
              map={woodPBR.map}
              bumpMap={woodPBR.bumpMap}
              bumpScale={0.01}
              roughness={0.58}
            />
          </mesh>
        ))}

        {/* 5 Long Engineering Shelves with Subtle Amber/Cyan Backlighting */}
        {[0.12, 0.5, 1.0, 1.5, 1.98, 2.44].map((sy, idx) => (
          <group key={idx} position={[0, sy, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.42, 0.04, 2.98]} />
              <meshStandardMaterial
                map={woodPBR.map}
                bumpMap={woodPBR.bumpMap}
                bumpScale={0.01}
                roughness={0.54}
              />
            </mesh>
            {idx > 0 && idx < 5 && (
              <mesh position={[-0.14, -0.024, 0]}>
                <boxGeometry args={[0.012, 0.008, 2.82]} />
                <meshStandardMaterial
                  color={theme.lampColor}
                  emissive={theme.lampColor}
                  emissiveIntensity={lampOn ? 1.1 : 0.3}
                />
              </mesh>
            )}
          </group>
        ))}

        {/* Engineering Volumes, Blueprint Binders & Lab Hardware */}
        {workshopBinders.map((b, idx) => (
          <mesh key={idx} position={[0.02, b.y + b.h / 2 + 0.02, b.z]} castShadow>
            <boxGeometry args={[0.24, b.h, 0.055]} />
            <meshStandardMaterial color={b.c} roughness={0.7} />
          </mesh>
        ))}

        {/* Local AI Inference Server Nodes nestled in Lower Shelf */}
        {[0, 1, 2].map((idx) => (
          <group key={idx} position={[0.04, 0.26, -0.8 + idx * 0.42]}>
            <mesh castShadow>
              <boxGeometry args={[0.26, 0.24, 0.34]} />
              <meshStandardMaterial color="#12141f" metalness={0.68} roughness={0.35} />
            </mesh>
            <mesh position={[0.135, 0.04, 0]}>
              <sphereGeometry args={[0.01, 8, 8]} />
              <meshStandardMaterial
                ref={(el) => {
                  serverLedRefs.current[idx] = el;
                }}
                color={idx === 1 ? theme.rgbPrimary : theme.rgbSecondary}
                emissive={idx === 1 ? theme.rgbPrimary : theme.rgbSecondary}
                emissiveIntensity={1.9}
              />
            </mesh>
          </group>
        ))}
      </InteractiveGroup>

      {/* Warm Standing Workshop Corner Lamp behind Bookcases (Image 2 Top-Left Warm Lamp) */}
      <group position={[-2.96, 0, -1.62]}>
        <mesh position={[0, 0.02, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.18, 0.04, 20]} />
          <meshStandardMaterial color="#1d1816" metalness={0.7} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.85, 0]} castShadow>
          <cylinderGeometry args={[0.018, 0.022, 1.66, 14]} />
          <meshStandardMaterial color="#27201e" roughness={0.55} />
        </mesh>
        <mesh position={[0, 1.72, 0]} castShadow>
          <cylinderGeometry args={[0.2, 0.25, 0.34, 24, 1, true]} />
          <meshStandardMaterial
            color="#dfcab4"
            emissive={theme.lampColor}
            emissiveIntensity={lampOn ? 0.82 : 0.12}
            roughness={0.85}
            side={THREE.DoubleSide}
          />
        </mesh>
        <pointLight
          position={[0.25, 1.68, 0.2]}
          color={theme.lampColor}
          intensity={lampOn ? 2.6 : 0.3}
          distance={4.8}
          decay={1.8}
        />
      </group>

      {/* 3. RIGHT-BACK DVEEJ ARMORY & TECH STACK RACK -> SKILLS ZONE */}
      <InteractiveGroup
        target={{ kind: 'zone', id: 'skills' }}
        position={[2.02, 0, -2.9]}
        onHoverChange={onHoverChange}
        onActivate={onActivate}
      >
        <mesh position={[-0.64, 1.06, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.045, 2.12, 0.38]} />
          <meshStandardMaterial color="#171620" roughness={0.5} metalness={0.45} />
        </mesh>
        <mesh position={[0.64, 1.06, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.045, 2.12, 0.38]} />
          <meshStandardMaterial color="#171620" roughness={0.5} metalness={0.45} />
        </mesh>
        <mesh position={[0, 1.06, -0.175]} receiveShadow>
          <boxGeometry args={[1.28, 2.12, 0.03]} />
          <meshStandardMaterial color={skillsHovered ? '#252336' : '#12111a'} roughness={0.78} />
        </mesh>

        {[0.12, 0.58, 1.03, 1.48, 2.08].map((sy, idx) => (
          <group key={idx} position={[0, sy, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[1.28, 0.04, 0.38]} />
              <meshStandardMaterial
                map={woodPBR.map}
                bumpMap={woodPBR.bumpMap}
                bumpScale={0.01}
                roughness={0.52}
              />
            </mesh>
            {idx > 0 && idx < 4 && (
              <mesh position={[0, -0.024, -0.1]}>
                <boxGeometry args={[1.18, 0.008, 0.014]} />
                <meshStandardMaterial
                  color={idx % 2 === 0 ? theme.rgbSecondary : theme.rgbPrimary}
                  emissive={idx % 2 === 0 ? theme.rgbSecondary : theme.rgbPrimary}
                  emissiveIntensity={lampOn ? 1.8 : 0.7}
                />
              </mesh>
            )}
          </group>
        ))}

        {/* Tech Stack Pegboard & Embedded Live Shelf Popup */}
        <mesh position={[0.16, 1.255, -0.15]}>
          <planeGeometry args={[0.8, 0.4]} />
          <meshBasicMaterial map={pegboardTex} />
        </mesh>
        {activeZone === 'skills' && (
          <Html
            transform
            distanceFactor={0.64}
            position={[0.16, 1.255, -0.135]}
            zIndexRange={[20, 0]}
          >
            <div
              className="shelf-live-screen"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
            >
              <SkillsView compact />
            </div>
          </Html>
        )}

        {/* Robotics Circuit Modules */}
        <CircuitModuleMesh
          position={[0.45, 1.07, 0.08]}
          rotation={[0, -0.2, 0]}
          ledColor={theme.rgbSecondary}
        />
        <CircuitModuleMesh
          position={[-0.04, 0.62, 0.04]}
          rotation={[0, 0.18, 0]}
          ledColor={theme.rgbPrimary}
        />

        {armoryBooks.map((b, idx) => (
          <mesh key={idx} position={[b.x, b.y + b.h / 2, 0.02]} castShadow>
            <boxGeometry args={[0.046, b.h, 0.22]} />
            <meshStandardMaterial color={b.c} roughness={0.72} />
          </mesh>
        ))}

        {/* Iron Man Mark Helmet Display Bust */}
        <group position={[0.3, 1.56, 0.04]} rotation={[0, -0.3, 0]}>
          <mesh position={[0, 0.01, 0]}>
            <cylinderGeometry args={[0.075, 0.085, 0.024, 18]} />
            <meshStandardMaterial color="#161620" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.135, 0]} castShadow>
            <boxGeometry args={[0.145, 0.175, 0.16]} />
            <meshStandardMaterial color="#b91c1c" metalness={0.78} roughness={0.24} />
          </mesh>
          <mesh position={[0, 0.13, 0.082]}>
            <boxGeometry args={[0.11, 0.135, 0.012]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.85} roughness={0.22} />
          </mesh>
          <mesh position={[-0.026, 0.148, 0.09]}>
            <boxGeometry args={[0.028, 0.011, 0.006]} />
            <meshStandardMaterial
              color="#e0f2fe"
              emissive={theme.rgbSecondary}
              emissiveIntensity={2.6}
            />
          </mesh>
          <mesh position={[0.026, 0.148, 0.09]}>
            <boxGeometry args={[0.028, 0.011, 0.006]} />
            <meshStandardMaterial
              color="#e0f2fe"
              emissive={theme.rgbSecondary}
              emissiveIntensity={2.6}
            />
          </mesh>
        </group>

        {/* Rotating Holographic Tesseract Cube */}
        <mesh ref={crystalRef} position={[-0.36, 1.15, 0.05]} castShadow>
          <boxGeometry args={[0.11, 0.11, 0.11]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#38bdf8"
            emissiveIntensity={skillsHovered ? 2.6 : 1.5}
            transparent
            opacity={0.82}
            metalness={0.2}
            roughness={0.15}
          />
        </mesh>

        <mesh position={[-0.2, 0.25, 0.02]} castShadow>
          <boxGeometry args={[0.42, 0.22, 0.26]} />
          <meshStandardMaterial color="#1f2937" roughness={0.65} />
        </mesh>
        <mesh position={[0.3, 0.24, 0.02]} castShadow>
          <boxGeometry args={[0.34, 0.2, 0.24]} />
          <meshStandardMaterial color="#7f1d1d" roughness={0.62} />
        </mesh>
      </InteractiveGroup>

      {/* 4. FULL-HEIGHT IRON MAN MARK-85 ROBOT & SUIT-UP BAY -> SUIT BAY ZONE */}
      <IronManRobotBay
        activeZone={activeZone}
        theme={theme}
        arcReactorBoost={arcReactorBoost}
        hoveredTarget={hoveredTarget}
        onHoverChange={onHoverChange}
        onActivate={onActivate}
      />

      {/* 5. AVENGERS LAB HOLOGRAPHIC NEURAL MATRIX BAY (J.A.R.V.I.S. / ULTRON DUAL MATRICES) */}
      <NeuralMatrixBay
        theme={theme}
        arcReactorBoost={arcReactorBoost}
        suitFormation={suitFormation}
        showHoloDisplay={showRoboticsHolo}
        isRoboticsFocused={isRoboticsFocused}
        onChangeSuitFormation={onChangeSuitFormation}
        onSelectZone={onSelectZone}
        hoveredTarget={hoveredTarget}
        onHoverChange={onHoverChange}
        onActivate={onActivate}
      />
    </group>
  );
}
