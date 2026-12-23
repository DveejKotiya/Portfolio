import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { GitHubStatsSnapshot, MusicTrack, ZoneId } from '../../data/portfolio';
import { ChatMessage } from '../../data/jarvisChat';
import { RoomTheme } from '../../data/themes';
import { createHoloGlowTexture } from '../../three/textures';
import { RoomShell } from './RoomShell';
import { DeskSetup } from './DeskSetup';
import { InteractiveStations } from './InteractiveStations';
import { FrameFocusId, InteractiveTarget } from './InteractiveGroup';
import { RoomCameraController } from './RoomCameraController';

interface GamingRoomSceneProps {
  theme: RoomTheme;
  lampOn: boolean;
  arcReactorBoost: boolean;
  fanProfile: 'silent' | 'gaming' | 'overclock';
  suitFormation: 'cycle' | 'exploded' | 'assembled';
  onChangeSuitFormation: (mode: 'cycle' | 'exploded' | 'assembled') => void;
  autoOrbit: boolean;
  stats: GitHubStatsSnapshot;
  currentTrack: MusicTrack;
  isPlayingMusic: boolean;
  musicVolume: number;
  onTogglePlayMusic: () => void;
  onNextTrack: () => void;
  onMusicVolumeChange: (volume: number) => void;
  activeZone: ZoneId;
  focusedFrame: FrameFocusId | null;
  focusNonce: number;
  selectedProjectIdx: number;
  onSelectProject: (idx: number) => void;
  onSelectZone: (zone: ZoneId) => void;
  jarvisMessages: ChatMessage[];
  onSendJarvisMessage: (text: string) => void;
  hoveredTarget: InteractiveTarget | null;
  onHoverChange: (target: InteractiveTarget | null) => void;
  onActivate: (target: InteractiveTarget) => void;
}

function AmbientDust({ primary, secondary }: { primary: string; secondary: string }) {
  const pointsRef = useRef<THREE.Points>(null);
  const glowTex = useMemo(() => createHoloGlowTexture(), []);

  useEffect(() => () => glowTex.dispose(), [glowTex]);

  const { positions, colors } = useMemo(() => {
    const lowPower = typeof window !== 'undefined' &&
      (window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 760);
    const count = lowPower ? 64 : 140;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const c1 = new THREE.Color(primary);
    const c2 = new THREE.Color(secondary);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = ((i * 37) % 64) / 10 - 3.2;
      pos[i * 3 + 1] = 0.25 + ((i * 53) % 25) / 10;
      pos[i * 3 + 2] = ((i * 71) % 58) / 10 - 2.9;
      const mix = i % 3 === 0 ? c1 : c2;
      col[i * 3] = mix.r;
      col[i * 3 + 1] = mix.g;
      col[i * 3 + 2] = mix.b;
    }
    return { positions: pos, colors: col };
  }, [primary, secondary]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (pointsRef.current) {
      pointsRef.current.rotation.y = t * 0.03;
      pointsRef.current.position.y = Math.sin(t * 0.55) * 0.045;
      pointsRef.current.position.x = Math.cos(t * 0.35) * 0.03;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={glowTex}
        size={0.045}
        vertexColors
        transparent
        opacity={0.52}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

export function GamingRoomScene({
  theme,
  lampOn,
  arcReactorBoost,
  fanProfile,
  suitFormation,
  onChangeSuitFormation,
  autoOrbit,
  stats,
  currentTrack,
  isPlayingMusic,
  musicVolume,
  onTogglePlayMusic,
  onNextTrack,
  onMusicVolumeChange,
  activeZone,
  focusedFrame,
  focusNonce,
  selectedProjectIdx,
  onSelectProject,
  onSelectZone,
  jarvisMessages,
  onSendJarvisMessage,
  hoveredTarget,
  onHoverChange,
  onActivate,
}: GamingRoomSceneProps) {
  const [mobileQuality, setMobileQuality] = useState(() =>
    typeof window !== 'undefined' &&
    (window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 760)
  );

  useEffect(() => {
    const coarsePointer = window.matchMedia('(pointer: coarse)');
    const updateQuality = () => setMobileQuality(coarsePointer.matches || window.innerWidth <= 760);
    coarsePointer.addEventListener('change', updateQuality);
    window.addEventListener('resize', updateQuality, { passive: true });
    window.addEventListener('orientationchange', updateQuality, { passive: true });
    updateQuality();
    return () => {
      coarsePointer.removeEventListener('change', updateQuality);
      window.removeEventListener('resize', updateQuality);
      window.removeEventListener('orientationchange', updateQuality);
    };
  }, []);

  return (
    <Canvas
      shadows={!mobileQuality}
      dpr={mobileQuality ? 1 : [1, 1.5]}
      camera={{ fov: 38, near: 0.1, far: 60, position: [7.6, 5.1, 7.6] }}
      gl={{
        antialias: !mobileQuality,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      className="room-canvas"
    >
      <color attach="background" args={[theme.floorOuter]} />
      <fog attach="fog" args={[theme.floorOuter, 12, 28]} />

      {/* Local Procedural Studio Reflections (zero external HDR fetches) */}
      <Environment resolution={mobileQuality ? 64 : 128} frames={1}>
        <Lightformer
          form="rect"
          intensity={1.35}
          color={theme.lampColor}
          position={[-2, 3.5, -2]}
          scale={[4, 2.5, 1]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.0}
          color={theme.sunColor}
          position={[4, 3.5, 4]}
          scale={[4, 3, 1]}
          rotation={[Math.PI / 3, -Math.PI / 4, 0]}
        />
        <Lightformer
          form="rect"
          intensity={0.85}
          color={theme.rgbSecondary}
          position={[-4, 2.2, 0]}
          scale={[3, 2, 1]}
          rotation={[0, Math.PI / 2, 0]}
        />
      </Environment>

      {/* Architectural Key & Fill Lighting */}
      <ambientLight intensity={theme.ambientIntensity} color={theme.ambientColor} />
      <hemisphereLight args={[theme.sunColor, '#2b1b15', theme.isDay ? 0.55 : 0.32]} />

      <directionalLight
        position={[5.5, 7.5, 5.5]}
        intensity={theme.sunIntensity}
        color={theme.sunColor}
        castShadow
        shadow-mapSize={mobileQuality ? [512, 512] : [1536, 1536]}
        shadow-camera-near={1}
        shadow-camera-far={24}
        shadow-camera-left={-5.5}
        shadow-camera-right={5.5}
        shadow-camera-top={5.5}
        shadow-camera-bottom={-5.5}
        shadow-bias={-0.0004}
      />

      <RoomShell
        theme={theme}
        lampOn={lampOn}
        arcReactorBoost={arcReactorBoost}
        hoveredTarget={hoveredTarget}
        onHoverChange={onHoverChange}
        onActivate={onActivate}
      />

      <DeskSetup
        theme={theme}
        lampOn={lampOn}
        arcReactorBoost={arcReactorBoost}
        fanProfile={fanProfile}
        stats={stats}
        currentTrack={currentTrack}
        isPlayingMusic={isPlayingMusic}
        musicVolume={musicVolume}
        onTogglePlayMusic={onTogglePlayMusic}
        onNextTrack={onNextTrack}
        onMusicVolumeChange={onMusicVolumeChange}
        activeZone={activeZone}
        selectedProjectIdx={selectedProjectIdx}
        onSelectProject={onSelectProject}
        onSelectZone={onSelectZone}
        jarvisMessages={jarvisMessages}
        onSendJarvisMessage={onSendJarvisMessage}
        hoveredTarget={hoveredTarget}
        onHoverChange={onHoverChange}
        onActivate={onActivate}
      />

      <InteractiveStations
        theme={theme}
        lampOn={lampOn}
        arcReactorBoost={arcReactorBoost}
        suitFormation={suitFormation}
        showRoboticsHolo={
          activeZone !== 'projects' &&
          activeZone !== 'skills' &&
          activeZone !== 'ai' &&
          (!focusedFrame || focusedFrame === 'robotics-screen')
        }
        isRoboticsFocused={focusedFrame === 'robotics-screen'}
        onChangeSuitFormation={onChangeSuitFormation}
        onSelectZone={onSelectZone}
        activeZone={activeZone}
        hoveredTarget={hoveredTarget}
        onHoverChange={onHoverChange}
        onActivate={onActivate}
      />

      <ContactShadows
        position={[0, 0.004, 0]}
        opacity={mobileQuality ? 0.28 : 0.46}
        scale={mobileQuality ? 7.2 : 8.8}
        blur={mobileQuality ? 1.6 : 2.1}
        far={2.4}
        frames={1}
        resolution={mobileQuality ? 192 : 384}
        color="#030308"
      />

      <AmbientDust primary={theme.lampColor} secondary={theme.rgbSecondary} />

      <RoomCameraController
        activeZone={activeZone}
        focusedFrame={focusedFrame}
        focusNonce={focusNonce}
        autoOrbit={autoOrbit}
      />
    </Canvas>
  );
}
