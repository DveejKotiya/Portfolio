import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AMBIENT_PLAYLIST, DOCK_ZONES, ZoneId } from './data/portfolio';
import {
  ChatMessage,
  INITIAL_JARVIS_MESSAGES,
  generateJarvisReply,
} from './data/jarvisChat';
import {
  ROOM_THEMES,
  RoomCustomization,
  RoomTheme,
  THEME_ORDER,
} from './data/themes';
import { useGitHubStats } from './hooks/useGitHubStats';
import { GamingRoomScene } from './components/scene/GamingRoomScene';
import { FrameFocusId, InteractiveTarget } from './components/scene/InteractiveGroup';
import { SceneErrorBoundary } from './components/scene/SceneErrorBoundary';
import { ContextCard } from './components/hud/ContextCard';
import { BottomDockBar } from './components/hud/BottomDockBar';
import { StarkCustomizer } from './components/hud/StarkCustomizer';

const DEFAULT_CUSTOMIZATION: RoomCustomization = {
  themeId: 'iron-man',
  customAccent: null,
  lampOn: true,
  arcReactorBoost: true,
  fanProfile: 'gaming',
  suitFormation: 'cycle',
  autoOrbit: false,
};

export function App() {
  const [customization, setCustomization] = useState<RoomCustomization>(DEFAULT_CUSTOMIZATION);
  const [customizerOpen, setCustomizerOpen] = useState(false);

  const [activeZone, setActiveZone] = useState<ZoneId>('overview');
  const [focusedFrame, setFocusedFrame] = useState<FrameFocusId | null>(null);
  const [cardOpen, setCardOpen] = useState(false);
  const [focusNonce, setFocusNonce] = useState(0);
  const [hoveredTarget, setHoveredTarget] = useState<InteractiveTarget | null>(null);
  const [hasInteracted, setHasInteracted] = useState(false);

  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [musicVolume, setMusicVolume] = useState(0.6);
  const [selectedProjectIdx, setSelectedProjectIdx] = useState(0);
  const [jarvisMessages, setJarvisMessages] = useState<ChatMessage[]>(INITIAL_JARVIS_MESSAGES);
  const nextMsgIdRef = useRef(2);

  const { stats, source: statsSource } = useGitHubStats();
  const baseTheme = ROOM_THEMES[customization.themeId];
  const currentTrack = AMBIENT_PLAYLIST[trackIndex];

  const effectiveTheme: RoomTheme = useMemo(() => {
    if (!customization.customAccent) return baseTheme;
    const accent = customization.customAccent;
    return {
      ...baseTheme,
      rgbPrimary: accent,
      signColor: accent,
      pcFanColor: accent,
      hexColors: [accent, baseTheme.rgbSecondary, baseTheme.rgbTertiary],
    };
  }, [baseTheme, customization.customAccent]);

  const uiAccent = customization.customAccent ?? effectiveTheme.rgbPrimary;
  const uiGlow = `${uiAccent}73`;

  const handleToggleLamp = useCallback(() => {
    setCustomization((prev) => ({ ...prev, lampOn: !prev.lampOn }));
  }, []);

  const handleToggleArc = useCallback(() => {
    setCustomization((prev) => ({ ...prev, arcReactorBoost: !prev.arcReactorBoost }));
  }, []);

  const handleToggleOrbit = useCallback(() => {
    setCustomization((prev) => ({ ...prev, autoOrbit: !prev.autoOrbit }));
  }, []);

  const handleCycleTheme = useCallback(() => {
    setCustomization((prev) => {
      const idx = THEME_ORDER.indexOf(prev.themeId);
      return { ...prev, themeId: THEME_ORDER[(idx + 1) % THEME_ORDER.length] };
    });
  }, []);

  const handleSelectZone = useCallback((zone: ZoneId) => {
    setHasInteracted(true);
    setFocusedFrame(null);
    setActiveZone(zone);
    setFocusNonce((n) => n + 1);
    setCardOpen(zone === 'activity' || zone === 'about' || zone === 'contact');
  }, []);

  const handleTogglePlayMusic = useCallback(() => {
    setIsPlayingMusic((p) => !p);
  }, []);

  const handlePrevTrack = useCallback(() => {
    setTrackIndex((i) => (i - 1 + AMBIENT_PLAYLIST.length) % AMBIENT_PLAYLIST.length);
  }, []);

  const handleNextTrack = useCallback(() => {
    setTrackIndex((i) => (i + 1) % AMBIENT_PLAYLIST.length);
  }, []);

  const handleSelectTrack = useCallback((idx: number) => {
    setTrackIndex(idx);
    setIsPlayingMusic(true);
  }, []);

  const handleSendJarvisMessage = useCallback(
    (rawText: string) => {
      const clean = rawText.trim();
      if (!clean) return;
      const reply = generateJarvisReply(clean, {
        onSelectZone: handleSelectZone,
        onToggleLamp: handleToggleLamp,
        onCycleTheme: handleCycleTheme,
      });
      setJarvisMessages((prev) => [
        ...prev,
        { id: nextMsgIdRef.current++, role: 'user', text: clean },
        { id: nextMsgIdRef.current++, role: 'ai', text: reply },
      ]);
    },
    [handleCycleTheme, handleSelectZone, handleToggleLamp]
  );

  const handleActivateTarget = useCallback(
    (target: InteractiveTarget) => {
      setHasInteracted(true);
      if (target.kind === 'zone') {
        handleSelectZone(target.id);
      } else if (target.kind === 'frame') {
        setFocusedFrame(target.id);
        setActiveZone(
          target.id === 'robotics-screen'
            ? 'arcade'
            : target.id === 'music-wall'
              ? 'overview'
              : 'about'
        );
        setFocusNonce((n) => n + 1);
        setCardOpen(false);
      } else if (target.id === 'toggle-lamp') {
        handleToggleLamp();
      } else if (target.id === 'cycle-rgb') {
        handleCycleTheme();
      } else if (target.id === 'toggle-music') {
        handleTogglePlayMusic();
      } else if (target.id === 'toggle-arc') {
        handleToggleArc();
      }
    },
    [handleCycleTheme, handleSelectZone, handleToggleArc, handleToggleLamp, handleTogglePlayMusic]
  );

  // Hotkeys: 1-8 zones, L = lamp, R = Hero theme, A = Arc Reactor boost, C = Customizer
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      const num = Number(e.key);
      if (num >= 1 && num <= DOCK_ZONES.length) {
        handleSelectZone(DOCK_ZONES[num - 1]);
        return;
      }
      if (e.code === 'KeyL') {
        handleToggleLamp();
      } else if (e.code === 'KeyR') {
        handleCycleTheme();
      } else if (e.code === 'KeyA') {
        handleToggleArc();
      } else if (e.code === 'KeyC') {
        setCustomizerOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleCycleTheme, handleSelectZone, handleToggleArc, handleToggleLamp]);

  return (
    <main
      className="room-fullscreen"
      aria-label="Avengers HQ 3D Interactive Gaming Workspace"
      onPointerDown={() => {
        if (!hasInteracted) setHasInteracted(true);
      }}
      style={
        {
          '--ui-accent': uiAccent,
          '--ui-accent-glow': uiGlow,
          '--theme-primary': effectiveTheme.rgbPrimary,
          '--theme-secondary': effectiveTheme.rgbSecondary,
        } as React.CSSProperties
      }
    >
      <SceneErrorBoundary>
        <Suspense
          fallback={
            <div className="room-fallback-poster">
              <div className="fallback-spinner" />
              <span className="fallback-text">Initializing Dveej 3D HQ...</span>
            </div>
          }
        >
          <div className="experience ready">
            <GamingRoomScene
              theme={effectiveTheme}
              lampOn={customization.lampOn}
              arcReactorBoost={customization.arcReactorBoost}
              fanProfile={customization.fanProfile}
              suitFormation={customization.suitFormation}
              onChangeSuitFormation={(mode) =>
                setCustomization((prev) => ({ ...prev, suitFormation: mode }))
              }
              autoOrbit={customization.autoOrbit}
              stats={stats}
              currentTrack={currentTrack}
              trackIndex={trackIndex}
              isPlayingMusic={isPlayingMusic}
              musicVolume={musicVolume}
              onTogglePlayMusic={handleTogglePlayMusic}
              onPrevTrack={handlePrevTrack}
              onNextTrack={handleNextTrack}
              onSelectTrack={handleSelectTrack}
              onMusicVolumeChange={setMusicVolume}
              activeZone={activeZone}
              focusedFrame={focusedFrame}
              focusNonce={focusNonce}
              selectedProjectIdx={selectedProjectIdx}
              onSelectProject={setSelectedProjectIdx}
              onSelectZone={handleSelectZone}
              jarvisMessages={jarvisMessages}
              onSendJarvisMessage={handleSendJarvisMessage}
              hoveredTarget={hoveredTarget}
              onHoverChange={setHoveredTarget}
              onActivate={handleActivateTarget}
            />
          </div>
        </Suspense>
      </SceneErrorBoundary>

      <StarkCustomizer
        open={customizerOpen}
        customization={customization}
        effectiveTheme={effectiveTheme}
        onToggleOpen={() => setCustomizerOpen((v) => !v)}
        onChange={setCustomization}
        onReset={() => setCustomization(DEFAULT_CUSTOMIZATION)}
      />

      <ContextCard
        activeZone={activeZone}
        isOpen={cardOpen}
        stats={stats}
        statsSource={statsSource}
        theme={effectiveTheme}
        selectedProjectIdx={selectedProjectIdx}
        onSelectProject={setSelectedProjectIdx}
        jarvisMessages={jarvisMessages}
        onSendJarvisMessage={handleSendJarvisMessage}
        onClose={() => setCardOpen(false)}
        onReopen={() => setCardOpen(true)}
        onSelectZone={handleSelectZone}
      />

      <BottomDockBar
        activeZone={activeZone}
        hasInteracted={hasInteracted}
        hoveredTarget={hoveredTarget}
        currentTrack={currentTrack}
        isPlayingMusic={isPlayingMusic}
        musicVolume={musicVolume}
        customization={customization}
        onSelectZone={handleSelectZone}
        onTogglePlayMusic={handleTogglePlayMusic}
        onNextTrack={handleNextTrack}
        onVolumeChange={setMusicVolume}
        onToggleLamp={handleToggleLamp}
        onToggleArc={handleToggleArc}
        onToggleOrbit={handleToggleOrbit}
      />
    </main>
  );
}

export default App;
