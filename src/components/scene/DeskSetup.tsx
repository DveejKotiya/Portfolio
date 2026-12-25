import { CSSProperties, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { AMBIENT_PLAYLIST, GitHubStatsSnapshot, MusicTrack, ZoneId } from '../../data/portfolio';
import { AiConfig } from '../../data/aiConfig';
import { ChatMessage } from '../../data/jarvisChat';
import { RoomTheme } from '../../data/themes';
import {
  createCockpitCenterTexture,
  createCockpitLeftTexture,
  createCockpitRightTexture,
  createDeskWoodPBR,
  createGitHubWallTexture,
  createChairLeatherPBR,
  createMacBookTexture,
} from '../../three/textures';
import { COFFEE_STEAM_FRAGMENT, COFFEE_STEAM_VERTEX } from '../../three/shaders';
import { InteractiveGroup, InteractiveTarget } from './InteractiveGroup';
import { DveejBenchRoboticArm } from './IronManRobot';
import { DveejAIView } from '../hud/DveejAIView';
import { ProjectsView } from '../hud/ProjectsView';
import { MusicWallView } from '../hud/MusicWallView';
import { RealisticKeyboard } from './RealisticKeyboard';
import { MjolnirDisplay } from './MjolnirDisplay';
import { HomeAudioSystem } from './HomeAudioSystem';

interface DeskSetupProps {
  theme: RoomTheme;
  lampOn: boolean;
  arcReactorBoost: boolean;
  fanProfile: 'silent' | 'gaming' | 'overclock';
  stats: GitHubStatsSnapshot;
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
  activeZone: ZoneId;
  selectedProjectIdx: number;
  onSelectProject: (idx: number) => void;
  onSelectZone: (zone: ZoneId) => void;
  jarvisMessages: ChatMessage[];
  aiConfig: AiConfig;
  aiBusy: boolean;
  memoryCount: number;
  onChangeAiConfig: (next: AiConfig) => void;
  onClearJarvisChat: () => void;
  onMemoryCleared: () => void;
  onSendJarvisMessage: (text: string) => void;
  onExpandAi: () => void;
  hoveredTarget: InteractiveTarget | null;
  onHoverChange: (target: InteractiveTarget | null) => void;
  onActivate: (target: InteractiveTarget) => void;
}

function isHovered(hovered: InteractiveTarget | null, kind: InteractiveTarget['kind'], id: string) {
  return hovered?.kind === kind && hovered.id === id;
}

function MonitorLightbar({ width, color, intensity }: { width: number; color: string; intensity: number }) {
  return (
    <group>
      <mesh position={[0, 0.015, 0.018]}>
        <boxGeometry args={[width, 0.018, 0.028]} />
        <meshStandardMaterial color="#181b26" metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.004, 0.024]}>
        <boxGeometry args={[width - 0.04, 0.008, 0.012]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={intensity} />
      </mesh>
    </group>
  );
}

export function DeskSetup({
  theme,
  lampOn,
  arcReactorBoost,
  fanProfile,
  stats,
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
  activeZone,
  selectedProjectIdx,
  onSelectProject,
  onSelectZone,
  jarvisMessages,
  aiConfig,
  aiBusy,
  memoryCount,
  onChangeAiConfig,
  onClearJarvisChat,
  onMemoryCleared,
  onSendJarvisMessage,
  onExpandAi,
  hoveredTarget,
  onHoverChange,
  onActivate,
}: DeskSetupProps) {
  const deskPBR = useMemo(() => createDeskWoodPBR(), []);
  const chairLeather = useMemo(() => createChairLeatherPBR(), []);

  const leftTex = useMemo(
    () => createCockpitLeftTexture(theme.rgbPrimary, theme.rgbSecondary),
    [theme.rgbPrimary, theme.rgbSecondary]
  );
  const centerTex = useMemo(
    () => createCockpitCenterTexture(theme.rgbPrimary, theme.rgbSecondary),
    [theme.rgbPrimary, theme.rgbSecondary]
  );
  const rightTex = useMemo(
    () => createCockpitRightTexture(theme.rgbPrimary, theme.rgbSecondary),
    [theme.rgbPrimary, theme.rgbSecondary]
  );
  const githubTex = useMemo(
    () => createGitHubWallTexture(stats, theme.rgbPrimary, theme.rgbSecondary),
    [stats, theme.rgbPrimary, theme.rgbSecondary]
  );
  const macTex = useMemo(
    () => createMacBookTexture(theme.rgbPrimary, theme.rgbSecondary, jarvisMessages),
    [theme.rgbPrimary, theme.rgbSecondary, jarvisMessages]
  );

  useEffect(() => {
    return () => {
      deskPBR.map.dispose();
      deskPBR.bumpMap.dispose();
      deskPBR.roughnessMap.dispose();
      chairLeather.map.dispose();
      chairLeather.bumpMap.dispose();
      chairLeather.roughnessMap.dispose();
    };
  }, [deskPBR, chairLeather]);

  useEffect(() => () => leftTex.dispose(), [leftTex]);
  useEffect(() => () => centerTex.dispose(), [centerTex]);
  useEffect(() => () => rightTex.dispose(), [rightTex]);
  useEffect(() => () => githubTex.dispose(), [githubTex]);
  useEffect(() => () => macTex.dispose(), [macTex]);

  const fan1Ref = useRef<THREE.Group>(null);
  const fan2Ref = useRef<THREE.Group>(null);
  const fan3Ref = useRef<THREE.Group>(null);
  const chairTopRef = useRef<THREE.Group>(null);
  const deskArcRef = useRef<THREE.Mesh>(null);
  const steamMatRef = useRef<THREE.ShaderMaterial>(null);

  const steamUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color('#dbeafe') },
    }),
    []
  );

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const rpmSpeed = fanProfile === 'overclock' ? 16 : fanProfile === 'gaming' ? 8.5 : 3.2;
    const spin = delta * rpmSpeed;
    if (fan1Ref.current) fan1Ref.current.rotation.z += spin;
    if (fan2Ref.current) fan2Ref.current.rotation.z += spin;
    if (fan3Ref.current) fan3Ref.current.rotation.z += spin;

    if (steamMatRef.current) {
      steamMatRef.current.uniforms.uTime.value = t;
    }

    if (deskArcRef.current) {
      deskArcRef.current.rotation.z = t * (arcReactorBoost ? 1.2 : 0.4);
    }

    if (chairTopRef.current) {
      // Slow, continuous turn lets the full chair silhouette read from every side.
      chairTopRef.current.rotation.y += delta * (Math.PI * 2 / 30);
    }
  });

  const projectsHovered = isHovered(hoveredTarget, 'zone', 'projects');
  const aiHovered = isHovered(hoveredTarget, 'zone', 'ai');
  const skillsHovered = isHovered(hoveredTarget, 'zone', 'skills');
  const activityHovered = isHovered(hoveredTarget, 'zone', 'activity');
  const lampHovered = isHovered(hoveredTarget, 'action', 'toggle-lamp');
  const rgbHovered = isHovered(hoveredTarget, 'action', 'cycle-rgb');

  const deskZ = -2.55;

  return (
    <group>
      {/* Wide Dveej Command L-Desk Surface (centered x = -0.7, z = -2.55) */}
      <group position={[-0.7, 0, deskZ]}>
        {/* Brushed Carbon-Walnut Tabletop */}
        <mesh position={[0, 0.735, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.55, 0.05, 1.02]} />
          <meshStandardMaterial
            map={deskPBR.map}
            bumpMap={deskPBR.bumpMap}
            bumpScale={0.01}
            roughnessMap={deskPBR.roughnessMap}
            roughness={0.48}
            metalness={0.14}
          />
        </mesh>

        {/* Left Drawer Pedestal */}
        <group position={[-1.48, 0.355, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.48, 0.71, 0.84]} />
            <meshStandardMaterial color="#14151e" roughness={0.58} metalness={0.25} />
          </mesh>
          {[0.18, -0.02, -0.22].map((dy, i) => (
            <group key={i} position={[0, dy, 0.425]}>
              <mesh>
                <boxGeometry args={[0.44, 0.16, 0.018]} />
                <meshStandardMaterial color="#1e202c" roughness={0.5} />
              </mesh>
              <mesh position={[0, 0, 0.015]}>
                <boxGeometry args={[0.14, 0.012, 0.014]} />
                <meshStandardMaterial color={theme.rgbSecondary} metalness={0.7} roughness={0.3} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Sleek Steel A-Frame Desk Legs on Right */}
        <mesh position={[1.66, 0.355, -0.4]} rotation={[0.08, 0, 0]} castShadow>
          <boxGeometry args={[0.055, 0.72, 0.055]} />
          <meshStandardMaterial color="#1a1c28" roughness={0.35} metalness={0.78} />
        </mesh>
        <mesh position={[1.66, 0.355, 0.4]} rotation={[-0.08, 0, 0]} castShadow>
          <boxGeometry args={[0.055, 0.72, 0.055]} />
          <meshStandardMaterial color="#1a1c28" roughness={0.35} metalness={0.78} />
        </mesh>

        {/* Rear & Front Cyan/Crimson Dveej Edge Lighting */}
        <mesh position={[0, 0.715, -0.515]}>
          <boxGeometry args={[3.45, 0.022, 0.016]} />
          <meshStandardMaterial
            color={theme.rgbPrimary}
            emissive={theme.rgbPrimary}
            emissiveIntensity={2.2}
          />
        </mesh>
        <mesh position={[0, 0.718, 0.512]}>
          <boxGeometry args={[3.5, 0.012, 0.01]} />
          <meshStandardMaterial
            color={theme.rgbSecondary}
            emissive={theme.rgbSecondary}
            emissiveIntensity={1.4}
          />
        </mesh>
        <pointLight
          position={[-0.4, 0.85, -0.58]}
          color={theme.rgbPrimary}
          intensity={1.35}
          distance={3.2}
          decay={2}
        />

        {/* Extended Programming Mat */}
        <mesh position={[-0.48, 0.763, 0.14]} receiveShadow>
          <boxGeometry args={[1.38, 0.006, 0.5]} />
          <meshStandardMaterial color="#11131c" roughness={0.9} />
        </mesh>
      </group>

      <MjolnirDisplay theme={theme} />
      <HomeAudioSystem
        track={currentTrack}
        isPlaying={isPlayingMusic}
        volume={musicVolume}
        onTogglePlay={onTogglePlayMusic}
        onNextTrack={onNextTrack}
        onVolumeChange={onMusicVolumeChange}
        theme={theme}
      />

      {/* Mechanical Programming Keyboard & Wireless Mouse */}
      <group position={[-1.22, 0.778, -2.38]} rotation={[0.06, 0, 0]}>
        <RealisticKeyboard accent={theme.rgbSecondary} />
      </group>
      <group position={[-0.84, 0.78, -2.37]}>
        <mesh castShadow>
          <boxGeometry args={[0.065, 0.032, 0.11]} />
          <meshStandardMaterial color="#1b1d28" roughness={0.35} metalness={0.35} />
        </mesh>
        <mesh position={[0, 0.017, -0.024]}>
          <boxGeometry args={[0.01, 0.006, 0.024]} />
          <meshStandardMaterial
            color={theme.rgbSecondary}
            emissive={theme.rgbSecondary}
            emissiveIntensity={2.0}
          />
        </mesh>
      </group>

      {/* WRAPAROUND 3-MONITOR DVEEJ COCKPIT ARRAY (Image 1 Reference) -> PROJECTS ZONE */}
      <InteractiveGroup
        target={{ kind: 'zone', id: 'projects' }}
        position={[-1.25, 0.76, -2.84]}
        onHoverChange={onHoverChange}
        onActivate={onActivate}
      >
        {/* Heavy Monitor Riser Bar */}
        <mesh position={[0, 0.035, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.65, 0.06, 0.22]} />
          <meshStandardMaterial color="#161822" metalness={0.65} roughness={0.35} />
        </mesh>

        {/* Center Main Iron Man HUD Monitor */}
        <group position={[0, 0.36, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.78, 0.46, 0.032]} />
            <meshStandardMaterial
              color={projectsHovered ? '#2a2d3d' : '#12131c'}
              metalness={0.55}
              roughness={0.38}
            />
          </mesh>
          <mesh position={[0, 0, 0.018]}>
            <planeGeometry args={[0.74, 0.42]} />
            <meshBasicMaterial map={centerTex} />
          </mesh>
          {activeZone === 'projects' && (
            <Html
              transform
              distanceFactor={0.5692}
              position={[0, 0, 0.02]}
              zIndexRange={[20, 0]}
            >
              <div
                className="monitor-live-screen"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => e.stopPropagation()}
              >
                <ProjectsView
                  compact
                  selectedIdx={selectedProjectIdx}
                  onSelectProject={onSelectProject}
                  onSelectZone={onSelectZone}
                />
              </div>
            </Html>
          )}
          <group position={[0, 0.235, 0]}>
            <MonitorLightbar width={0.44} color="#e0f2fe" intensity={1.7} />
          </group>
        </group>

        {/* Left Wing Monitor (Angled Inward) */}
        <group position={[-0.64, 0.36, 0.14]} rotation={[0, 0.42, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.58, 0.44, 0.03]} />
            <meshStandardMaterial
              color={projectsHovered ? '#2a2d3d' : '#12131c'}
              metalness={0.55}
              roughness={0.38}
            />
          </mesh>
          <mesh position={[0, 0, 0.017]}>
            <planeGeometry args={[0.54, 0.4]} />
            <meshBasicMaterial map={leftTex} />
          </mesh>
          <group position={[0, 0.225, 0]}>
            <MonitorLightbar width={0.36} color="#bae6fd" intensity={1.6} />
          </group>
        </group>

        {/* Right Wing Monitor (Angled Inward) */}
        <group position={[0.64, 0.36, 0.14]} rotation={[0, -0.42, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.58, 0.44, 0.03]} />
            <meshStandardMaterial
              color={projectsHovered ? '#2a2d3d' : '#12131c'}
              metalness={0.55}
              roughness={0.38}
            />
          </mesh>
          <mesh position={[0, 0, 0.017]}>
            <planeGeometry args={[0.54, 0.4]} />
            <meshBasicMaterial map={rightTex} />
          </mesh>
          <group position={[0, 0.225, 0]}>
            <MonitorLightbar width={0.36} color="#bae6fd" intensity={1.6} />
          </group>
        </group>
      </InteractiveGroup>

      {/* DUAL-MOUNT UPPER MONITOR CONNECTED TO MAIN MONITOR PC -> AUDIO PLAYER */}
      <group position={[-1.48, 0, -2.96]}>
        {/* Vertical brushed-steel monitor riser pole connecting straight down to desk */}
        <mesh position={[0, 1.18, -0.025]} castShadow>
          <cylinderGeometry args={[0.024, 0.028, 0.84, 16]} />
          <meshStandardMaterial color="#1a1e2a" metalness={0.82} roughness={0.3} />
        </mesh>
        {/* Clamp arm mounting monitor chassis to pole */}
        <mesh position={[0, 1.6, 0.01]} castShadow>
          <boxGeometry args={[0.14, 0.08, 0.06]} />
          <meshStandardMaterial color="#161a26" metalness={0.8} roughness={0.32} />
        </mesh>
      </group>

      <InteractiveGroup
        target={{ kind: 'frame', id: 'music-wall' }}
        position={[-1.48, 1.6, -2.92]}
        rotation={[0.06, 0.1, 0]}
        onHoverChange={onHoverChange}
        onActivate={onActivate}
      >
        {/* Sleek Monitor Chassis (0.72m x 0.43m) */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.72, 0.43, 0.032]} />
          <meshStandardMaterial
            color={isHovered(hoveredTarget, 'frame', 'music-wall') || isMusicWallFocused ? '#2a3144' : '#121520'}
            metalness={0.68}
            roughness={0.32}
          />
        </mesh>
        {/* Glowing Top & Bottom Rim Trim Bars */}
        <mesh position={[0, 0.204, 0.018]}>
          <boxGeometry args={[0.68, 0.005, 0.005]} />
          <meshStandardMaterial
            color={currentTrack.accentColor}
            emissive={currentTrack.accentColor}
            emissiveIntensity={isMusicWallFocused || isPlayingMusic ? 1.5 : 0.7}
          />
        </mesh>
        <mesh position={[0, -0.204, 0.018]}>
          <boxGeometry args={[0.68, 0.005, 0.005]} />
          <meshStandardMaterial
            color={currentTrack.accentColor}
            emissive={currentTrack.accentColor}
            emissiveIntensity={isMusicWallFocused || isPlayingMusic ? 1.5 : 0.7}
          />
        </mesh>
        {/* Obsidian Screen Glass Backing */}
        <mesh position={[0, 0, 0.017]}>
          <planeGeometry args={[0.68, 0.39]} />
          <meshStandardMaterial
            color="#060b16"
            emissive={currentTrack.accentColor}
            emissiveIntensity={isPlayingMusic ? 0.08 : 0.02}
            metalness={0.35}
            roughness={0.22}
          />
        </mesh>
        <pointLight
          position={[0, -0.02, 0.2]}
          color={currentTrack.accentColor}
          intensity={isPlayingMusic ? 0.65 : 0.28}
          distance={1.6}
        />
        {showMusicWallHtml && (
          <Html transform distanceFactor={0.347} position={[0, 0, 0.022]} zIndexRange={[22, 0]}>
            <div
              className={`wall-music-screen ${isMusicWallFocused ? 'is-focused' : ''} ${
                isHovered(hoveredTarget, 'frame', 'music-wall') ? 'is-hovered' : ''
              }`}
              style={
                {
                  '--wall-track-accent': currentTrack.accentColor,
                  '--wall-track-glow': currentTrack.glowColor,
                } as CSSProperties
              }
              onMouseEnter={() => onHoverChange({ kind: 'frame', id: 'music-wall' })}
              onMouseLeave={() => onHoverChange(null)}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                if (!isMusicWallFocused) {
                  onActivate({ kind: 'frame', id: 'music-wall' });
                }
              }}
            >
              <MusicWallView
                tracks={AMBIENT_PLAYLIST}
                trackIndex={trackIndex}
                isPlaying={isPlayingMusic}
                volume={musicVolume}
                isFocused={isMusicWallFocused}
                onTogglePlay={onTogglePlayMusic}
                onPrevTrack={onPrevTrack}
                onNextTrack={onNextTrack}
                onSelectTrack={onSelectTrack}
                onVolumeChange={onMusicVolumeChange}
                onExitFocus={onExitMusicFocus}
              />
            </div>
          </Html>
        )}
      </InteractiveGroup>

      {/* LARGE UPPER-RIGHT TELEMETRY WALL SCREEN + TOWER SPEAKERS (Image 1 Reference) -> ACTIVITY ZONE */}
      <InteractiveGroup
        target={{ kind: 'zone', id: 'activity' }}
        position={[0.28, 1.88, -3.14]}
        onHoverChange={onHoverChange}
        onActivate={onActivate}
      >
        {/* Main Large Display */}
        <mesh castShadow>
          <boxGeometry args={[1.48, 0.86, 0.045]} />
          <meshStandardMaterial
            color={activityHovered ? '#2c3042' : '#11121b'}
            metalness={0.62}
            roughness={0.32}
          />
        </mesh>
        <mesh position={[0, 0, 0.025]}>
          <planeGeometry args={[1.4, 0.78]} />
          <meshBasicMaterial map={githubTex} />
        </mesh>
        {/* Dual flanking vertical tower speakers (Image 1) */}
        {[-0.84, 0.84].map((sx, idx) => (
          <group key={idx} position={[sx, -0.02, 0.03]}>
            <mesh castShadow>
              <boxGeometry args={[0.12, 0.76, 0.14]} />
              <meshStandardMaterial color="#14151e" roughness={0.45} metalness={0.5} />
            </mesh>
            {[0.22, 0.04, -0.14].map((wy, wIdx) => (
              <mesh key={wIdx} position={[0, wy, 0.072]}>
                <torusGeometry args={[0.034, 0.004, 8, 18]} />
                <meshStandardMaterial
                  color={theme.rgbSecondary}
                  emissive={theme.rgbSecondary}
                  emissiveIntensity={1.2}
                />
              </mesh>
            ))}
          </group>
        ))}
      </InteractiveGroup>

      {/* GLOWING DESKTOP ARC REACTOR ORB under monitors (Image 1 Reference) -> CYCLE HERO THEME */}
      <InteractiveGroup
        target={{ kind: 'action', id: 'cycle-rgb' }}
        position={[-0.68, 0.88, -2.62]}
        onHoverChange={onHoverChange}
        onActivate={onActivate}
      >
        <mesh position={[0, -0.06, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.055, 0.04, 18]} />
          <meshStandardMaterial color="#1b1d28" metalness={0.75} roughness={0.3} />
        </mesh>
        <mesh ref={deskArcRef}>
          <torusGeometry args={[0.055, 0.011, 10, 24]} />
          <meshStandardMaterial
            color="#e0f2fe"
            emissive={theme.rgbSecondary}
            emissiveIntensity={rgbHovered ? 3.4 : 2.3}
          />
        </mesh>
        <mesh>
          <circleGeometry args={[0.038, 20]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive={theme.rgbSecondary}
            emissiveIntensity={2.8}
            side={THREE.DoubleSide}
          />
        </mesh>
        <pointLight
          position={[0, 0.04, 0.12]}
          color={theme.rgbSecondary}
          intensity={arcReactorBoost ? 1.15 : 0.55}
          distance={1.8}
        />
      </InteractiveGroup>

      {/* Open Tactical MacBook Pro ("J.A.R.V.I.S.") -> AI ZONE */}
      <InteractiveGroup
        target={{ kind: 'zone', id: 'ai' }}
        position={[0.02, 0.76, -2.35]}
        rotation={[0, -0.35, 0]}
        onHoverChange={onHoverChange}
        onActivate={onActivate}
      >
        <mesh position={[0, 0.022, 0]} rotation={[0.14, 0, 0]} castShadow>
          <boxGeometry args={[0.3, 0.014, 0.22]} />
          <meshStandardMaterial color="#64748b" roughness={0.35} metalness={0.85} />
        </mesh>
        <group position={[0, 0.036, 0]} rotation={[0.14, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.34, 0.014, 0.23]} />
            <meshStandardMaterial
              color={aiHovered ? '#94a3b8' : '#6b7280'}
              roughness={0.28}
              metalness={0.85}
            />
          </mesh>
          <mesh position={[0, 0.008, 0.058]}>
            <boxGeometry args={[0.16, 0.003, 0.075]} />
            <meshStandardMaterial color="#18181f" roughness={0.6} />
          </mesh>
          <group position={[0, 0.0086, -0.04]}>
            <RealisticKeyboard
              accent={theme.rgbSecondary}
              width={0.25}
              depth={0.105}
              formFactor="laptop"
            />
          </group>
          <group position={[0, 0.008, -0.112]} rotation={[-0.36, 0, 0]}>
            <mesh position={[0, 0.115, 0]} castShadow>
              <boxGeometry args={[0.34, 0.23, 0.008]} />
              <meshStandardMaterial
                color={aiHovered ? '#94a3b8' : '#6b7280'}
                roughness={0.28}
                metalness={0.85}
              />
            </mesh>
            <mesh position={[0, 0.115, 0.006]}>
              <planeGeometry args={[0.315, 0.205]} />
              <meshBasicMaterial map={macTex} />
            </mesh>
            {activeZone === 'ai' && (
              <Html
                transform
                distanceFactor={0.33158}
                position={[0, 0.115, 0.008]}
                zIndexRange={[20, 0]}
              >
                <div
                  className="laptop-live-screen"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => e.stopPropagation()}
                >
                  <DveejAIView
                    compact
                    messages={jarvisMessages}
                    aiConfig={aiConfig}
                    aiBusy={aiBusy}
                    memoryCount={memoryCount}
                    onChangeAiConfig={onChangeAiConfig}
                    onClearChat={onClearJarvisChat}
                    onMemoryCleared={onMemoryCleared}
                    onSendMessage={onSendJarvisMessage}
                    onExpandDrawer={onExpandAi}
                  />
                </div>
              </Html>
            )}
          </group>
        </group>
      </InteractiveGroup>

      {/* Dveej Lab Bench Robotic Arm ("DUM-E" Style) */}
      <DveejBenchRoboticArm position={[-0.22, 0.76, -2.74]} theme={theme} />

      {/* Ceramic Dveej Mug with Animated GLSL Perlin Steam */}
      <group position={[-0.44, 0.76, -2.22]}>
        <mesh position={[0, 0.004, 0]}>
          <cylinderGeometry args={[0.054, 0.054, 0.008, 20]} />
          <meshStandardMaterial color="#1e2230" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.05, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.036, 0.088, 22]} />
          <meshStandardMaterial color="#b91c1c" metalness={0.35} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.088, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.034, 18]} />
          <meshStandardMaterial color="#24130c" roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.26, 0]}>
          <planeGeometry args={[0.13, 0.34, 6, 18]} />
          <shaderMaterial
            ref={steamMatRef}
            vertexShader={COFFEE_STEAM_VERTEX}
            fragmentShader={COFFEE_STEAM_FRAGMENT}
            uniforms={steamUniforms}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Cozy Warm Mushroom Desk Lamp -> TOGGLE LAMP */}
      <InteractiveGroup
        target={{ kind: 'action', id: 'toggle-lamp' }}
        position={[-2.24, 0.76, -2.26]}
        onHoverChange={onHoverChange}
        onActivate={onActivate}
      >
        <mesh position={[0, 0.015, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.105, 0.03, 24]} />
          <meshStandardMaterial color="#2a1f1a" roughness={0.35} metalness={0.75} />
        </mesh>
        <mesh position={[0, 0.15, 0]} castShadow>
          <cylinderGeometry args={[0.015, 0.02, 0.26, 16]} />
          <meshStandardMaterial color="#c49a6c" roughness={0.28} metalness={0.85} />
        </mesh>
        <mesh position={[0, 0.27, 0]}>
          <sphereGeometry args={[0.072, 20, 16]} />
          <meshStandardMaterial
            color={lampOn ? '#fff2de' : '#3a3430'}
            emissive={theme.lampColor}
            emissiveIntensity={lampOn ? (lampHovered ? 3.2 : 2.3) : 0.05}
          />
        </mesh>
        <mesh position={[0, 0.3, 0]} castShadow>
          <sphereGeometry args={[0.16, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
          <meshStandardMaterial
            color={lampHovered ? '#df8d52' : '#bc6a3b'}
            roughness={0.35}
            metalness={0.45}
            side={THREE.DoubleSide}
          />
        </mesh>
        <pointLight
          position={[0.08, 0.26, 0.08]}
          color={theme.lampColor}
          intensity={lampOn ? theme.lampIntensity : 0}
          distance={5.4}
          decay={1.7}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0004}
        />
      </InteractiveGroup>

      {/* Arc-Core Glass AI Workstation Tower (Image 1 Right Circular Glow PC) -> SKILLS ZONE */}
      <InteractiveGroup
        target={{ kind: 'zone', id: 'skills' }}
        position={[0.72, 0.76, -2.56]}
        rotation={[0, -0.25, 0]}
        onHoverChange={onHoverChange}
        onActivate={onActivate}
      >
        <mesh position={[0, 0.26, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.25, 0.52, 0.48]} />
          <meshStandardMaterial
            color={skillsHovered ? '#2a2d3e' : '#12131c'}
            roughness={0.38}
            metalness={0.62}
          />
        </mesh>
        <mesh position={[-0.127, 0.26, 0]}>
          <boxGeometry args={[0.006, 0.46, 0.42]} />
          <meshStandardMaterial
            color="#0b1018"
            transparent
            opacity={0.44}
            roughness={0.08}
            metalness={0.85}
          />
        </mesh>
        {/* Glowing Side Arc Reactor Window Ring (Image 1 Right PC Reference) */}
        <mesh position={[-0.132, 0.26, 0.02]} rotation={[0, -Math.PI / 2, 0]}>
          <torusGeometry args={[0.11, 0.012, 12, 28]} />
          <meshStandardMaterial
            color={theme.pcFanColor}
            emissive={theme.pcFanColor}
            emissiveIntensity={2.6}
          />
        </mesh>
        <mesh position={[-0.132, 0.26, 0.02]} rotation={[0, -Math.PI / 2, 0]}>
          <circleGeometry args={[0.055, 20]} />
          <meshStandardMaterial
            color="#e0f2fe"
            emissive={theme.rgbSecondary}
            emissiveIntensity={2.2}
          />
        </mesh>
        {/* 3 Spinning Front RGB Fans */}
        {[0.39, 0.26, 0.13].map((fy, idx) => {
          const ref = idx === 0 ? fan1Ref : idx === 1 ? fan2Ref : fan3Ref;
          return (
            <group key={idx} position={[0, fy, 0.242]}>
              <mesh>
                <torusGeometry args={[0.055, 0.007, 10, 24]} />
                <meshStandardMaterial
                  color={theme.pcFanColor}
                  emissive={theme.pcFanColor}
                  emissiveIntensity={skillsHovered ? 3.2 : 2.1}
                />
              </mesh>
              <group ref={ref}>
                {[0, 1, 2, 3].map((b) => (
                  <mesh key={b} rotation={[0, 0, (b * Math.PI) / 4]}>
                    <boxGeometry args={[0.09, 0.014, 0.006]} />
                    <meshStandardMaterial color="#2c2b38" roughness={0.5} />
                  </mesh>
                ))}
              </group>
            </group>
          );
        })}
        <pointLight
          position={[-0.22, 0.26, 0.04]}
          color={theme.pcFanColor}
          intensity={0.75}
          distance={2.0}
        />
      </InteractiveGroup>

      {/* Executive Dveej Workshop Chair */}
      <group position={[-1.02, 0, -1.55]}>
        {[0, 1, 2, 3, 4].map((i) => {
          const ang = (i * Math.PI * 2) / 5;
          return (
            <group key={i} rotation={[0, ang, 0]}>
              <RoundedBox args={[0.3, 0.032, 0.04]} radius={0.012} smoothness={3} position={[0.15, 0.055, 0]} rotation={[0, 0, -0.1]} castShadow>
                <meshStandardMaterial color="#252932" roughness={0.38} metalness={0.72} />
              </RoundedBox>
              <group position={[0.31, 0.04, 0]}>
                <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
                  <cylinderGeometry args={[0.033, 0.033, 0.022, 20]} />
                  <meshStandardMaterial color="#11141a" roughness={0.76} />
                </mesh>
                <mesh rotation={[0, 0, Math.PI / 2]}>
                  <torusGeometry args={[0.025, 0.003, 8, 20]} />
                  <meshStandardMaterial color="#50545c" metalness={0.66} roughness={0.35} />
                </mesh>
              </group>
            </group>
          );
        })}
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.03, 0.034, 0.38, 16]} />
          <meshStandardMaterial color="#20232a" metalness={0.78} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.445, 0]} castShadow>
          <cylinderGeometry args={[0.075, 0.09, 0.045, 24]} />
          <meshStandardMaterial color="#181b22" metalness={0.72} roughness={0.32} />
        </mesh>
        <group ref={chairTopRef}>
          <RoundedBox args={[0.5, 0.105, 0.5]} radius={0.055} smoothness={5} position={[0, 0.46, 0]} castShadow receiveShadow>
            <meshStandardMaterial
              color="#ffffff"
              map={chairLeather.map}
              bumpMap={chairLeather.bumpMap}
              bumpScale={0.004}
              roughnessMap={chairLeather.roughnessMap}
              roughness={0.82}
              metalness={0.02}
            />
          </RoundedBox>
          {[-0.235, 0.235].map((ax, idx) => (
            <mesh key={idx} position={[ax, 0.477, 0]}>
              <boxGeometry args={[0.008, 0.012, 0.4]} />
              <meshStandardMaterial color={theme.rgbPrimary} emissive={theme.rgbPrimary} emissiveIntensity={0.12} roughness={0.62} />
            </mesh>
          ))}
          {[-0.28, 0.28].map((ax, idx) => (
            <group key={idx} position={[ax, 0.56, 0.02]}>
              <RoundedBox args={[0.035, 0.16, 0.04]} radius={0.012} smoothness={3} position={[0, -0.05, 0]} castShadow>
                <meshStandardMaterial color="#20242c" metalness={0.66} roughness={0.4} />
              </RoundedBox>
              <RoundedBox args={[0.07, 0.042, 0.24]} radius={0.018} smoothness={4} position={[0, 0.04, 0.02]} castShadow receiveShadow>
                <meshStandardMaterial color="#ffffff" map={chairLeather.map} bumpMap={chairLeather.bumpMap} bumpScale={0.003} roughnessMap={chairLeather.roughnessMap} roughness={0.82} />
              </RoundedBox>
            </group>
          ))}
          <group position={[0, 0.87, 0.22]} rotation={[0.1, 0, 0]}>
            <RoundedBox args={[0.48, 0.78, 0.095]} radius={0.065} smoothness={5} castShadow receiveShadow>
              <meshStandardMaterial
                color="#ffffff"
                map={chairLeather.map}
                bumpMap={chairLeather.bumpMap}
                bumpScale={0.004}
                roughnessMap={chairLeather.roughnessMap}
                roughness={0.82}
                metalness={0.02}
              />
            </RoundedBox>
            <RoundedBox args={[0.424, 0.69, 0.035]} radius={0.045} smoothness={5} position={[0, 0, -0.052]} castShadow receiveShadow>
              <meshStandardMaterial color="#ffffff" map={chairLeather.map} bumpMap={chairLeather.bumpMap} bumpScale={0.0035} roughnessMap={chairLeather.roughnessMap} roughness={0.84} />
            </RoundedBox>
            {[-0.18, 0.18].map((x) => (
              <mesh key={x} position={[x, 0, -0.071]}>
                <boxGeometry args={[0.0018, 0.57, 0.001]} />
                <meshStandardMaterial color="#55565a" roughness={0.9} />
              </mesh>
            ))}
            <mesh position={[0, 0.23, 0.048]}>
              <circleGeometry args={[0.038, 32]} />
              <meshStandardMaterial color="#252a32" metalness={0.62} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.23, 0.049]}>
              <torusGeometry args={[0.026, 0.0025, 8, 32]} />
              <meshStandardMaterial color={theme.rgbSecondary} emissive={theme.rgbSecondary} emissiveIntensity={0.38} metalness={0.68} roughness={0.3} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
