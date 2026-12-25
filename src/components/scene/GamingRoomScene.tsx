import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { GitHubStatsSnapshot, MusicTrack, ZoneId } from '../../data/portfolio';
import { AiConfig } from '../../data/aiConfig';
import { ChatMessage } from '../../data/jarvisChat';
import { RoomTheme } from '../../data/themes';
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
  trackIndex: number;
  isPlayingMusic: boolean;
  musicVolume: number;
  onTogglePlayMusic: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onSelectTrack: (index: number) => void;
  onMusicVolumeChange: (volume: number) => void;
  activeZone: ZoneId;
  focusedFrame: FrameFocusId | null;
  focusNonce: number;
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
  trackIndex,
  isPlayingMusic,
  musicVolume,
  onTogglePlayMusic,
  onPrevTrack,
  onNextTrack,
  onSelectTrack,
  onMusicVolumeChange,
  activeZone,
  focusedFrame,
  focusNonce,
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
}: GamingRoomSceneProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ fov: 55, near: 0.08, far: 25, position: [2.3, 2.05, 2.45] }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      className="room-canvas"
    >
      <color attach="background" args={["#181923"]} />

      {/* Local Procedural Studio Reflections (zero external HDR fetches) */}
      <Environment resolution={128} frames={1}>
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
        shadow-mapSize={[2048, 2048]}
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
        currentTrack={currentTrack}
        trackIndex={trackIndex}
        isPlayingMusic={isPlayingMusic}
        musicVolume={musicVolume}
        isMusicWallFocused={focusedFrame === 'music-wall'}
        showMusicWallHtml={!focusedFrame || focusedFrame === 'music-wall'}
        onTogglePlayMusic={onTogglePlayMusic}
        onPrevTrack={onPrevTrack}
        onNextTrack={onNextTrack}
        onSelectTrack={onSelectTrack}
        onMusicVolumeChange={onMusicVolumeChange}
        onExitMusicFocus={() => onSelectZone('overview')}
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
        aiConfig={aiConfig}
        aiBusy={aiBusy}
        memoryCount={memoryCount}
        onChangeAiConfig={onChangeAiConfig}
        onClearJarvisChat={onClearJarvisChat}
        onMemoryCleared={onMemoryCleared}
        onSendJarvisMessage={onSendJarvisMessage}
        onExpandAi={onExpandAi}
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
        opacity={0.46}
        scale={8.8}
        blur={2.1}
        far={2.4}
        frames={1}
        resolution={512}
        color="#030308"
      />

      <RoomCameraController
        activeZone={activeZone}
        focusedFrame={focusedFrame}
        focusNonce={focusNonce}
        autoOrbit={autoOrbit}
      />
    </Canvas>
  );
}
