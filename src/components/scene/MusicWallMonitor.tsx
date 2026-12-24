import { CSSProperties, useRef } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MusicTrack } from '../../data/portfolio';
import { RoomTheme } from '../../data/themes';
import { InteractiveGroup, InteractiveTarget } from './InteractiveGroup';
import { MusicWallView } from '../hud/MusicWallView';

interface MusicWallMonitorProps {
  theme: RoomTheme;
  tracks: MusicTrack[];
  trackIndex: number;
  currentTrack: MusicTrack;
  isPlaying: boolean;
  volume: number;
  isFocused: boolean;
  showHtml: boolean;
  hoveredTarget: InteractiveTarget | null;
  onHoverChange: (target: InteractiveTarget | null) => void;
  onActivate: (target: InteractiveTarget) => void;
  onTogglePlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onSelectTrack: (index: number) => void;
  onVolumeChange: (volume: number) => void;
  onExitFocus: () => void;
}

const EQ_BAR_COUNT = 12;

export function MusicWallMonitor({
  theme,
  tracks,
  trackIndex,
  currentTrack,
  isPlaying,
  volume,
  isFocused,
  showHtml,
  hoveredTarget,
  onHoverChange,
  onActivate,
  onTogglePlay,
  onPrevTrack,
  onNextTrack,
  onSelectTrack,
  onVolumeChange,
  onExitFocus,
}: MusicWallMonitorProps) {
  const eqBarRefs = useRef<(THREE.Mesh | null)[]>([]);
  const isHovered = hoveredTarget?.kind === 'frame' && hoveredTarget.id === 'music-wall';
  const trimColor = isHovered || isFocused ? currentTrack.accentColor : theme.rgbPrimary;

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    for (let i = 0; i < EQ_BAR_COUNT; i++) {
      const bar = eqBarRefs.current[i];
      if (!bar) continue;
      if (isPlaying) {
        const wave = Math.sin(t * (3.8 + (i % 4) * 0.7) + i * 0.65) * 0.5 + 0.5;
        bar.scale.x = 0.45 + wave * 0.85;
      } else {
        bar.scale.x = THREE.MathUtils.lerp(bar.scale.x, 0.35, 0.12);
      }
    }
  });

  return (
    <InteractiveGroup
      target={{ kind: 'frame', id: 'music-wall' }}
      position={[-3.31, 1.96, -2.42]}
      rotation={[0, Math.PI / 2, 0]}
      onHoverChange={onHoverChange}
      onActivate={onActivate}
    >
      {/* Heavy-duty Wall Bracket Plate & Articulated Mount */}
      <mesh position={[0, 0, -0.049]} castShadow>
        <boxGeometry args={[0.36, 0.24, 0.014]} />
        <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.34} />
      </mesh>
      {[
        [-0.14, 0.085],
        [0.14, 0.085],
        [-0.14, -0.085],
        [0.14, -0.085],
      ].map(([bx, by], idx) => (
        <mesh key={idx} position={[bx, by, -0.04]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.008, 12]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.25} />
        </mesh>
      ))}
      <mesh position={[0, 0, -0.028]} castShadow>
        <boxGeometry args={[0.14, 0.11, 0.036]} />
        <meshStandardMaterial color="#161b26" metalness={0.78} roughness={0.32} />
      </mesh>

      {/* Main Wall Monitor Rear Chassis (1.04m x 0.62m) */}
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.04, 0.62, 0.034]} />
        <meshStandardMaterial color="#0f172a" metalness={0.68} roughness={0.34} />
      </mesh>

      {/* Top & Bottom Titanium Bezel Rails */}
      <mesh position={[0, 0.295, 0.018]} castShadow>
        <boxGeometry args={[1.04, 0.03, 0.012]} />
        <meshStandardMaterial color="#1e2636" metalness={0.82} roughness={0.28} />
      </mesh>
      <mesh position={[0, -0.295, 0.018]} castShadow>
        <boxGeometry args={[1.04, 0.03, 0.012]} />
        <meshStandardMaterial color="#1e2636" metalness={0.82} roughness={0.28} />
      </mesh>

      {/* Left & Right Titanium Bezel Rails */}
      <mesh position={[-0.505, 0, 0.018]} castShadow>
        <boxGeometry args={[0.03, 0.56, 0.012]} />
        <meshStandardMaterial color="#1e2636" metalness={0.82} roughness={0.28} />
      </mesh>
      <mesh position={[0.505, 0, 0.018]} castShadow>
        <boxGeometry args={[0.03, 0.56, 0.012]} />
        <meshStandardMaterial color="#1e2636" metalness={0.82} roughness={0.28} />
      </mesh>

      {/* Rim Accent Light Strips (top & bottom) */}
      <mesh position={[0, 0.279, 0.023]}>
        <boxGeometry args={[0.96, 0.005, 0.005]} />
        <meshStandardMaterial
          color={trimColor}
          emissive={trimColor}
          emissiveIntensity={isFocused || isPlaying ? 1.55 : 0.75}
        />
      </mesh>
      <mesh position={[0, -0.279, 0.023]}>
        <boxGeometry args={[0.96, 0.005, 0.005]} />
        <meshStandardMaterial
          color={trimColor}
          emissive={trimColor}
          emissiveIntensity={isFocused || isPlaying ? 1.55 : 0.75}
        />
      </mesh>

      {/* Hardware LED Equalizer Strip Integrated Along Lower Bezel */}
      {Array.from({ length: EQ_BAR_COUNT }, (_, idx) => {
        const xOffset = (idx - (EQ_BAR_COUNT - 1) / 2) * 0.048;
        return (
          <mesh
            key={idx}
            ref={(el) => {
              eqBarRefs.current[idx] = el;
            }}
            position={[xOffset, -0.295, 0.025]}
          >
            <boxGeometry args={[0.03, 0.008, 0.004]} />
            <meshStandardMaterial
              color={currentTrack.accentColor}
              emissive={currentTrack.accentColor}
              emissiveIntensity={isPlaying ? 1.75 : 0.35}
            />
          </mesh>
        );
      })}

      {/* Recessed Obsidian Screen Backing Glass (visible when <Html> is hidden during another frame focus) */}
      <mesh position={[0, 0, 0.019]}>
        <planeGeometry args={[0.98, 0.56]} />
        <meshStandardMaterial
          color="#060b16"
          emissive={currentTrack.accentColor}
          emissiveIntensity={isPlaying ? 0.08 : 0.02}
          metalness={0.35}
          roughness={0.22}
        />
      </mesh>

      {/* Subtle Ambient Screen Wash Light */}
      <pointLight
        position={[0, -0.04, 0.24]}
        color={currentTrack.accentColor}
        intensity={isPlaying ? 0.85 : 0.38}
        distance={2.1}
      />

      {/* Interactive 3D Screen Surface rendered sharp via CSS3D */}
      {showHtml && (
        <Html transform distanceFactor={0.5} position={[0, 0, 0.024]} zIndexRange={[22, 0]}>
          <div
            className={`wall-music-screen ${isFocused ? 'is-focused' : ''} ${
              isHovered ? 'is-hovered' : ''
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
              if (!isFocused) {
                onActivate({ kind: 'frame', id: 'music-wall' });
              }
            }}
          >
            <MusicWallView
              tracks={tracks}
              trackIndex={trackIndex}
              isPlaying={isPlaying}
              volume={volume}
              isFocused={isFocused}
              onTogglePlay={onTogglePlay}
              onPrevTrack={onPrevTrack}
              onNextTrack={onNextTrack}
              onSelectTrack={onSelectTrack}
              onVolumeChange={onVolumeChange}
              onExitFocus={onExitFocus}
            />
          </div>
        </Html>
      )}
    </InteractiveGroup>
  );
}
