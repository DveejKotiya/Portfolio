import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  DIORAMA_DEPTH,
  DIORAMA_HEIGHT,
  DIORAMA_WIDTH,
  SLAB_THICKNESS,
} from '../../three/roomLayout';
import {
  createAboutPosterTexture,
  createFocusFaithPosterTexture,
  createMindsetPosterTexture,
  createRugPBR,
  createSignTexture,
  createVibraniumShieldTexture,
  createWallPlasterPBR,
  createWoodFloorPBR,
} from '../../three/textures';
import { RoomTheme } from '../../data/themes';
import { AMBIENT_PLAYLIST, MusicTrack } from '../../data/portfolio';
import { LabArchitecture } from './LabArchitecture';
import { InteractiveGroup, InteractiveTarget } from './InteractiveGroup';
import { MusicWallMonitor } from './MusicWallMonitor';

interface RoomShellProps {
  theme: RoomTheme;
  lampOn: boolean;
  arcReactorBoost: boolean;
  hoveredTarget: InteractiveTarget | null;
  onHoverChange: (target: InteractiveTarget | null) => void;
  onActivate: (target: InteractiveTarget) => void;
  currentTrack: MusicTrack;
  trackIndex: number;
  isPlayingMusic: boolean;
  musicVolume: number;
  isMusicWallFocused: boolean;
  showMusicWallHtml: boolean;
  onTogglePlayMusic: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onSelectTrack: (index: number) => void;
  onMusicVolumeChange: (volume: number) => void;
  onExitMusicFocus: () => void;
}

const SLAT_COUNT = 22;

const NANOLEAF_HEXES = [
  { x: 0.0, y: 0.0, colorIdx: 0 },
  { x: 0.26, y: 0.15, colorIdx: 1 },
  { x: 0.26, y: -0.15, colorIdx: 2 },
  { x: 0.52, y: 0.0, colorIdx: 0 },
  { x: 0.52, y: 0.3, colorIdx: 1 },
  { x: 0.78, y: 0.15, colorIdx: 2 },
  { x: -0.26, y: 0.15, colorIdx: 2 },
];

export function RoomShell({
  theme,
  arcReactorBoost,
  hoveredTarget,
  onHoverChange,
  onActivate,
  currentTrack,
  trackIndex,
  isPlayingMusic,
  musicVolume,
  isMusicWallFocused,
  showMusicWallHtml,
  onTogglePlayMusic,
  onPrevTrack,
  onNextTrack,
  onSelectTrack,
  onMusicVolumeChange,
  onExitMusicFocus,
}: RoomShellProps) {
  const floorPBR = useMemo(() => createWoodFloorPBR(), []);
  const wallPBR = useMemo(() => createWallPlasterPBR('#15141e'), []);
  const rugPBR = useMemo(
    () => createRugPBR(theme.rgbPrimary, theme.rgbSecondary),
    [theme.rgbPrimary, theme.rgbSecondary]
  );
  const signTex = useMemo(() => createSignTexture(theme.signColor), [theme.signColor]);
  const shieldTex = useMemo(() => createVibraniumShieldTexture(), []);
  const aboutPosterTex = useMemo(
    () => createAboutPosterTexture(theme.rgbPrimary, theme.rgbSecondary),
    [theme.rgbPrimary, theme.rgbSecondary]
  );
  const mindsetPosterTex = useMemo(
    () => createMindsetPosterTexture(theme.rgbPrimary, theme.rgbSecondary),
    [theme.rgbPrimary, theme.rgbSecondary]
  );
  const focusFaithPosterTex = useMemo(
    () => createFocusFaithPosterTexture(theme.rgbPrimary, theme.rgbSecondary),
    [theme.rgbPrimary, theme.rgbSecondary]
  );

  useEffect(() => {
    return () => {
      floorPBR.map.dispose();
      floorPBR.bumpMap.dispose();
      floorPBR.roughnessMap.dispose();
      wallPBR.map.dispose();
      wallPBR.bumpMap.dispose();
      wallPBR.roughnessMap.dispose();
    };
  }, [floorPBR, wallPBR]);

  useEffect(() => {
    return () => {
      rugPBR.map.dispose();
      rugPBR.bumpMap.dispose();
    };
  }, [rugPBR]);

  useEffect(() => () => signTex.dispose(), [signTex]);
  useEffect(() => () => shieldTex.dispose(), [shieldTex]);
  useEffect(() => () => aboutPosterTex.dispose(), [aboutPosterTex]);
  useEffect(() => () => mindsetPosterTex.dispose(), [mindsetPosterTex]);
  useEffect(() => () => focusFaithPosterTex.dispose(), [focusFaithPosterTex]);

  const hexMatRefs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const arcRingRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    // Subtle Nanoleaf RGB breathing wave
    hexMatRefs.current.forEach((mat, i) => {
      if (!mat) return;
      mat.emissiveIntensity = 1.25 + Math.sin(t * 1.6 + i * 0.85) * 0.45;
    });

    if (arcRingRef.current) {
      arcRingRef.current.rotation.z = t * (arcReactorBoost ? 0.85 : 0.25);
    }
  });

  const slats = useMemo(() => {
    const arr: number[] = [];
    const span = 2.95;
    for (let i = 0; i < SLAT_COUNT; i++) {
      arr.push(-span / 2 + (i / (SLAT_COUNT - 1)) * span);
    }
    return arr;
  }, []);

  const wallThickness = 0.16;
  const backZ = -DIORAMA_DEPTH / 2;
  const leftX = -DIORAMA_WIDTH / 2;
  const aboutHovered = hoveredTarget?.kind === 'zone' && hoveredTarget.id === 'about';
  const hoveredFrame = hoveredTarget?.kind === 'frame' ? hoveredTarget.id : null;

  return (
    <group>
      {/* Architectural Cutaway Floor Slab with subtle RGB underglow rim */}
      <mesh position={[0, -SLAB_THICKNESS / 2, 0]} receiveShadow>
        <boxGeometry args={[DIORAMA_WIDTH + wallThickness, SLAB_THICKNESS, DIORAMA_DEPTH + wallThickness]} />
        <meshStandardMaterial color="#100f18" roughness={0.82} metalness={0.18} />
      </mesh>
      {/* Subtle RGB strip along exposed front/right cutaway floor edge */}
      <mesh position={[0, -0.02, DIORAMA_DEPTH / 2 + wallThickness / 2 + 0.004]}>
        <boxGeometry args={[DIORAMA_WIDTH + wallThickness, 0.018, 0.008]} />
        <meshStandardMaterial
          color={theme.rgbPrimary}
          emissive={theme.rgbPrimary}
          emissiveIntensity={1.2}
        />
      </mesh>
      <mesh position={[DIORAMA_WIDTH / 2 + wallThickness / 2 + 0.004, -0.02, 0]}>
        <boxGeometry args={[0.008, 0.018, DIORAMA_DEPTH + wallThickness]} />
        <meshStandardMaterial
          color={theme.rgbSecondary}
          emissive={theme.rgbSecondary}
          emissiveIntensity={1.2}
        />
      </mesh>

      {/* Realistic PBR Oak Plank Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]} receiveShadow>
        <planeGeometry args={[DIORAMA_WIDTH, DIORAMA_DEPTH]} />
        <meshStandardMaterial
          map={floorPBR.map}
          bumpMap={floorPBR.bumpMap}
          bumpScale={0.018}
          roughnessMap={floorPBR.roughnessMap}
          roughness={0.76}
          metalness={0.08}
        />
      </mesh>

      {/* Cyber-Grid Gamer Area Rug */}
      <mesh position={[-0.72, 0.014, 0.14]} castShadow receiveShadow>
        <boxGeometry args={[3.55, 0.018, 2.75]} />
        <meshStandardMaterial
          map={rugPBR.map}
          bumpMap={rugPBR.bumpMap}
          bumpScale={0.024}
          roughness={0.92}
          metalness={0.04}
        />
      </mesh>

      {/* Cutaway Back Wall (Solid Thick Plaster Wall at Z = -3.2) */}
      <mesh
        position={[-wallThickness / 2, DIORAMA_HEIGHT / 2, backZ - wallThickness / 2]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[DIORAMA_WIDTH + wallThickness, DIORAMA_HEIGHT, wallThickness]} />
        <meshStandardMaterial
          map={wallPBR.map}
          bumpMap={wallPBR.bumpMap}
          bumpScale={0.009}
          roughnessMap={wallPBR.roughnessMap}
          roughness={0.86}
        />
      </mesh>

      {/* Cutaway Left Wall (Solid Thick Plaster Wall at X = -3.4) */}
      <mesh position={[leftX - wallThickness / 2, DIORAMA_HEIGHT / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[wallThickness, DIORAMA_HEIGHT, DIORAMA_DEPTH]} />
        <meshStandardMaterial
          map={wallPBR.map}
          bumpMap={wallPBR.bumpMap}
          bumpScale={0.009}
          roughnessMap={wallPBR.roughnessMap}
          roughness={0.86}
        />
      </mesh>

      {/* Enclose the room so every viewing angle stays indoors. */}
      <mesh position={[0, DIORAMA_HEIGHT / 2, DIORAMA_DEPTH / 2 + wallThickness / 2]} receiveShadow>
        <boxGeometry args={[DIORAMA_WIDTH + wallThickness, DIORAMA_HEIGHT, wallThickness]} />
        <meshStandardMaterial map={wallPBR.map} bumpMap={wallPBR.bumpMap} bumpScale={0.009} roughness={0.86} />
      </mesh>
      <mesh position={[DIORAMA_WIDTH / 2 + wallThickness / 2, DIORAMA_HEIGHT / 2, 0]} receiveShadow>
        <boxGeometry args={[wallThickness, DIORAMA_HEIGHT, DIORAMA_DEPTH]} />
        <meshStandardMaterial map={wallPBR.map} bumpMap={wallPBR.bumpMap} bumpScale={0.009} roughness={0.86} />
      </mesh>
      <mesh position={[0, DIORAMA_HEIGHT + wallThickness / 2, 0]} receiveShadow>
        <boxGeometry args={[DIORAMA_WIDTH, wallThickness, DIORAMA_DEPTH]} />
        <meshStandardMaterial color="#181923" roughness={0.92} />
      </mesh>

      <LabArchitecture theme={theme} />

      {/* Baseboards & Top Trim */}
      <mesh position={[0, 0.065, backZ + 0.018]} receiveShadow>
        <boxGeometry args={[DIORAMA_WIDTH, 0.13, 0.036]} />
        <meshStandardMaterial color="#0e0d15" roughness={0.6} />
      </mesh>
      <mesh position={[leftX + 0.018, 0.065, 0]} receiveShadow>
        <boxGeometry args={[0.036, 0.13, DIORAMA_DEPTH]} />
        <meshStandardMaterial color="#0e0d15" roughness={0.6} />
      </mesh>
      <mesh position={[-wallThickness / 2, DIORAMA_HEIGHT + 0.02, backZ - wallThickness / 2]}>
        <boxGeometry args={[DIORAMA_WIDTH + wallThickness + 0.02, 0.04, wallThickness + 0.02]} />
        <meshStandardMaterial color="#0e0d15" roughness={0.7} />
      </mesh>
      <mesh position={[leftX - wallThickness / 2, DIORAMA_HEIGHT + 0.02, 0]}>
        <boxGeometry args={[wallThickness + 0.02, 0.04, DIORAMA_DEPTH + 0.02]} />
        <meshStandardMaterial color="#0e0d15" roughness={0.7} />
      </mesh>

      {/* Acoustic Walnut Slats Feature Wall behind Gaming Desk */}
      <group position={[-0.65, 0, backZ + 0.02]}>
        <mesh position={[0, 1.52, 0]} receiveShadow>
          <boxGeometry args={[3.16, 2.86, 0.02]} />
          <meshStandardMaterial color="#0c0b12" roughness={0.95} />
        </mesh>
        {slats.map((sx, idx) => (
          <mesh key={idx} position={[sx, 1.52, 0.022]} castShadow receiveShadow>
            <boxGeometry args={[0.052, 2.82, 0.03]} />
            <meshStandardMaterial color="#44291d" roughness={0.55} metalness={0.05} />
          </mesh>
        ))}
        <mesh position={[-1.59, 1.52, 0.02]}>
          <boxGeometry args={[0.022, 2.78, 0.02]} />
          <meshStandardMaterial
            color={theme.rgbPrimary}
            emissive={theme.rgbPrimary}
            emissiveIntensity={2.3}
          />
        </mesh>
        <mesh position={[1.59, 1.52, 0.02]}>
          <boxGeometry args={[0.022, 2.78, 0.02]} />
          <meshStandardMaterial
            color={theme.rgbSecondary}
            emissive={theme.rgbSecondary}
            emissiveIntensity={2.3}
          />
        </mesh>
      </group>

      {/* Soundproof Acoustic Foam Grid Tiles (Back-Left beside Slats) */}
      <group position={[-2.74, 1.48, backZ + 0.025]}>
        {[-0.24, 0, 0.24].map((fx, c) =>
          [-0.24, 0, 0.24].map((fy, r) => (
            <mesh key={`${c}-${r}`} position={[fx, fy, 0]} rotation={[0, 0, ((c + r) % 2) * (Math.PI / 2)]} castShadow>
              <boxGeometry args={[0.21, 0.21, 0.04]} />
              <meshStandardMaterial color="#191822" roughness={0.95} />
            </mesh>
          ))
        )}
      </group>

      {/* Glowing Hexagonal Dveej Power Cells on Left Wall (above Workshop Bookcases) */}
      <group position={[leftX + 0.03, 2.72, 0.35]} rotation={[0, Math.PI / 2, 0]}>
        {NANOLEAF_HEXES.map((hex, i) => {
          const col = theme.hexColors[hex.colorIdx % theme.hexColors.length];
          return (
            <group key={i} position={[hex.x, hex.y, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.135, 0.135, 0.024, 6]} />
                <meshStandardMaterial color="#15141d" roughness={0.45} />
              </mesh>
              <mesh position={[0, 0, 0.015]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.115, 0.115, 0.008, 6]} />
                <meshStandardMaterial
                  ref={(el) => {
                    hexMatRefs.current[i] = el;
                  }}
                  color={col}
                  emissive={col}
                  emissiveIntensity={1.5}
                />
              </mesh>
            </group>
          );
        })}
        <pointLight position={[0.25, 0, 0.35]} color={theme.rgbPrimary} intensity={0.95} distance={3.0} />
      </group>

      {/* Captain America Vibranium Shield Wall Mount (above acoustic foam) -> Origin Zone */}
      <InteractiveGroup
        target={{ kind: 'zone', id: 'about' }}
        position={[-2.74, 1.5, backZ + 0.065]}
        onHoverChange={onHoverChange}
        onActivate={onActivate}
      >
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.33, 0.35, 0.035, 36]} />
          <meshStandardMaterial
            map={shieldTex}
            metalness={0.78}
            roughness={0.22}
          />
        </mesh>
        <mesh position={[0, 0, -0.02]}>
          <ringGeometry args={[0.34, 0.365, 36]} />
          <meshStandardMaterial
            color={theme.rgbSecondary}
            emissive={theme.rgbSecondary}
            emissiveIntensity={aboutHovered ? 2.2 : 0.55}
          />
        </mesh>
      </InteractiveGroup>

      {/* 3D Arc Reactor Wall Core (Above Upper Cockpit Monitor) */}
      <InteractiveGroup
        target={{ kind: 'action', id: 'toggle-arc' }}
        position={[-1.48, 2.34, backZ + 0.068]}
        onHoverChange={onHoverChange}
        onActivate={onActivate}
      >
        {/* Outer Titanium Housing */}
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.25, 0.27, 0.045, 32]} />
          <meshStandardMaterial color="#1b1c26" metalness={0.8} roughness={0.28} />
        </mesh>
        {/* Rotating Arc Ring + 10 Glowing Coil Segments */}
        <group ref={arcRingRef} position={[0, 0, 0.022]}>
          <mesh>
            <torusGeometry args={[0.175, 0.018, 12, 32]} />
            <meshStandardMaterial
              color={theme.rgbSecondary}
              emissive={theme.rgbSecondary}
              emissiveIntensity={arcReactorBoost ? 2.8 : 1.1}
            />
          </mesh>
          {Array.from({ length: 10 }).map((_, idx) => {
            const ang = (idx / 10) * Math.PI * 2;
            return (
              <mesh
                key={idx}
                position={[Math.cos(ang) * 0.175, Math.sin(ang) * 0.175, 0.008]}
                rotation={[0, 0, ang]}
              >
                <boxGeometry args={[0.042, 0.022, 0.014]} />
                <meshStandardMaterial color="#b45309" metalness={0.85} roughness={0.25} />
              </mesh>
            );
          })}
        </group>
        {/* Inner Arc Core */}
        <mesh position={[0, 0, 0.026]}>
          <circleGeometry args={[0.088, 24]} />
          <meshStandardMaterial
            color="#e0f2fe"
            emissive={theme.rgbSecondary}
            emissiveIntensity={arcReactorBoost ? 3.2 : 1.3}
          />
        </mesh>
        <pointLight
          position={[0, 0, 0.25]}
          color={theme.rgbSecondary}
          intensity={arcReactorBoost ? 1.8 : 0.65}
          distance={3.4}
        />
      </InteractiveGroup>

      {/* Neon Wall Sign high above Command Array */}
      <group position={[0.28, 2.66, backZ + 0.065]}>
        <mesh position={[0, 0, -0.008]}>
          <boxGeometry args={[1.32, 0.26, 0.018]} />
          <meshStandardMaterial color="#100f18" roughness={0.42} metalness={0.35} />
        </mesh>
        <mesh position={[0, 0, 0.006]}>
          <planeGeometry args={[1.28, 0.25]} />
          <meshBasicMaterial map={signTex} transparent />
        </mesh>
      </group>

      {/* Framed Blueprint & Mindset Posters (Click/touch to inspect frame) */}
      <InteractiveGroup
        target={{ kind: 'frame', id: 'mindset-frame' }}
        position={[1.66, 2.6, backZ + 0.04]}
        onHoverChange={onHoverChange}
        onActivate={onActivate}
      >
        <mesh castShadow>
          <boxGeometry args={[0.62, 0.72, 0.03]} />
          <meshStandardMaterial
            color={hoveredFrame === 'mindset-frame' ? '#2c283b' : '#13121b'}
            emissive={hoveredFrame === 'mindset-frame' ? theme.rgbSecondary : '#000000'}
            emissiveIntensity={hoveredFrame === 'mindset-frame' ? 0.45 : 0}
            roughness={0.45}
            metalness={0.45}
          />
        </mesh>
        <mesh position={[0, 0, 0.018]}>
          <planeGeometry args={[0.54, 0.64]} />
          <meshBasicMaterial map={mindsetPosterTex} />
        </mesh>
      </InteractiveGroup>

      <InteractiveGroup
        target={{ kind: 'frame', id: 'about-frame' }}
        position={[-2.74, 2.42, backZ + 0.04]}
        onHoverChange={onHoverChange}
        onActivate={onActivate}
      >
        <mesh castShadow>
          <boxGeometry args={[0.62, 0.78, 0.03]} />
          <meshStandardMaterial
            color={hoveredFrame === 'about-frame' ? '#2c283b' : '#13121b'}
            emissive={hoveredFrame === 'about-frame' ? theme.rgbSecondary : '#000000'}
            emissiveIntensity={hoveredFrame === 'about-frame' ? 0.45 : 0}
            roughness={0.45}
            metalness={0.45}
          />
        </mesh>
        <mesh position={[0, 0, 0.018]}>
          <planeGeometry args={[0.54, 0.7]} />
          <meshBasicMaterial map={aboutPosterTex} />
        </mesh>
      </InteractiveGroup>

      {/* "Focus and Faith" Framed Quote Poster paired beside Mindset Poster above Armory */}
      <InteractiveGroup
        target={{ kind: 'frame', id: 'focus-faith-frame' }}
        position={[2.36, 2.6, backZ + 0.04]}
        onHoverChange={onHoverChange}
        onActivate={onActivate}
      >
        <mesh castShadow>
          <boxGeometry args={[0.58, 0.72, 0.03]} />
          <meshStandardMaterial
            color={hoveredFrame === 'focus-faith-frame' ? '#2c283b' : '#13121b'}
            emissive={hoveredFrame === 'focus-faith-frame' ? theme.rgbSecondary : '#000000'}
            emissiveIntensity={hoveredFrame === 'focus-faith-frame' ? 0.45 : 0}
            roughness={0.42}
            metalness={0.5}
          />
        </mesh>
        <mesh position={[0, 0, 0.018]}>
          <planeGeometry args={[0.5, 0.625]} />
          <meshBasicMaterial map={focusFaithPosterTex} />
        </mesh>
      </InteractiveGroup>

      {/* Interactive Wall-Mounted Music Monitor (Left Wall Back Section) */}
      <MusicWallMonitor
        theme={theme}
        tracks={AMBIENT_PLAYLIST}
        trackIndex={trackIndex}
        currentTrack={currentTrack}
        isPlaying={isPlayingMusic}
        volume={musicVolume}
        isFocused={isMusicWallFocused}
        showHtml={showMusicWallHtml}
        hoveredTarget={hoveredTarget}
        onHoverChange={onHoverChange}
        onActivate={onActivate}
        onTogglePlay={onTogglePlayMusic}
        onPrevTrack={onPrevTrack}
        onNextTrack={onNextTrack}
        onSelectTrack={onSelectTrack}
        onVolumeChange={onMusicVolumeChange}
        onExitFocus={onExitMusicFocus}
      />
    </group>
  );
}
