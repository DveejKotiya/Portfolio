import { DOCK_ZONES, MusicTrack, ZONES, ZoneId } from '../../data/portfolio';
import { RoomCustomization } from '../../data/themes';
import { InteractiveTarget } from '../scene/InteractiveGroup';
import { MusicPlayerPill } from './MusicPlayerPill';

interface BottomDockBarProps {
  activeZone: ZoneId;
  hasInteracted: boolean;
  hoveredTarget: InteractiveTarget | null;
  currentTrack: MusicTrack;
  isPlayingMusic: boolean;
  musicVolume: number;
  customization: RoomCustomization;
  onSelectZone: (zone: ZoneId) => void;
  onTogglePlayMusic: () => void;
  onNextTrack: () => void;
  onVolumeChange: (v: number) => void;
  onToggleLamp: () => void;
  onToggleArc: () => void;
  onToggleOrbit: () => void;
}

function getHoverLabel(target: InteractiveTarget | null, customization: RoomCustomization): string | null {
  if (!target) return null;
  if (target.kind === 'zone') {
    const z = ZONES[target.id];
    return `${z.objectName} — Click to open ${z.label}`;
  }
  if (target.kind === 'frame') {
    if (target.id === 'focus-faith-frame') {
      return '"Focus and Faith" Quote Frame — Click to view frame';
    }
    if (target.id === 'mindset-frame') {
      return '"Great Code, Great Responsibility" Frame — Click to view frame';
    }
    if (target.id === 'robotics-screen') {
      return 'MARK-85 Robotics Holo Display — Click to focus screen';
    }
    if (target.id === 'music-wall') {
      return 'Desk Audio Monitor — Click to focus song player';
    }
    return 'Dveej Kotiya Origin Frame — Click to view frame';
  }
  if (target.id === 'toggle-lamp') {
    return `Warm Key Lamp — Click to turn ${customization.lampOn ? 'off' : 'on'}`;
  }
  if (target.id === 'cycle-rgb') {
    return 'Dveej Holo Puck — Click to switch Avenger Hero Theme';
  }
  if (target.id === 'toggle-music') {
    return 'Dveej Audio Core — Click to play/pause music';
  }
  if (target.id === 'toggle-arc') {
    return `Wall Arc Reactor — Click for ${customization.arcReactorBoost ? 'Eco' : 'Overdrive Boost'}`;
  }
  return null;
}

export function BottomDockBar({
  activeZone,
  hasInteracted,
  hoveredTarget,
  currentTrack,
  isPlayingMusic,
  musicVolume,
  customization,
  onSelectZone,
  onTogglePlayMusic,
  onNextTrack,
  onVolumeChange,
  onToggleLamp,
  onToggleArc,
  onToggleOrbit,
}: BottomDockBarProps) {
  const hoverLabel = getHoverLabel(hoveredTarget, customization);

  return (
    <>
      <div className={`room-hint ${hasInteracted && !hoverLabel ? 'fade-out' : ''}`}>
        <span className="hint-dot" />
        <span className="hint-text">
          {hoverLabel ?? 'Drag to orbit 360° • right-drag or WASD to move • keys 1–8 • C to customize HQ'}
        </span>
      </div>

      <div className="bottom-bar-container">
        <nav id="hud-dock" className="hud-dock dveej-hud-dock" aria-label="Avengers HQ Navigation Dock">
          {DOCK_ZONES.map((zoneId) => {
            const z = ZONES[zoneId];
            return (
              <button
                key={zoneId}
                type="button"
                className={`dock-item ${activeZone === zoneId ? 'active' : ''}`}
                onClick={() => onSelectZone(zoneId)}
                title={`${z.objectName} (Press ${z.shortcut})`}
              >
                <span className="dock-icon">{z.icon}</span>
                <span className="dock-label">{z.label}</span>
              </button>
            );
          })}
        </nav>

        <MusicPlayerPill
          track={currentTrack}
          isPlaying={isPlayingMusic}
          volume={musicVolume}
          customization={customization}
          onTogglePlay={onTogglePlayMusic}
          onNextTrack={onNextTrack}
          onVolumeChange={onVolumeChange}
          onToggleLamp={onToggleLamp}
          onToggleArc={onToggleArc}
          onToggleOrbit={onToggleOrbit}
        />
      </div>
    </>
  );
}
