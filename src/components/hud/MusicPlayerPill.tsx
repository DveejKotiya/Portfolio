import { useEffect, useRef } from 'react';
import { LampDesk, Orbit, Zap } from 'lucide-react';
import { MusicTrack } from '../../data/portfolio';
import { RoomCustomization } from '../../data/themes';

interface MusicPlayerPillProps {
  track: MusicTrack;
  isPlaying: boolean;
  volume: number;
  customization: RoomCustomization;
  onTogglePlay: () => void;
  onNextTrack: () => void;
  onVolumeChange: (vol: number) => void;
  onToggleLamp: () => void;
  onToggleArc: () => void;
  onToggleOrbit: () => void;
}

/**
 * Keeps the shared HTML5 audio engine active for the Main PC Audio Monitor,
 * J.A.R.V.I.S. voice/music commands, and desk receiver, while exposing only
 * the compact Lamp / Arc Boost / Auto-Orbit quick controls in the dock.
 */
export function MusicPlayerPill({
  track,
  isPlaying,
  volume,
  customization,
  onToggleLamp,
  onToggleArc,
  onToggleOrbit,
}: MusicPlayerPillProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = new Audio(track.audioUrl);
    audio.loop = true;
    audio.preload = 'auto';
    audioRef.current = audio;
    return () => {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      audioRef.current = null;
    };
  }, [track.audioUrl]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    if (isPlaying) void audio.play().catch(() => undefined);
    else audio.pause();
  }, [isPlaying, track.audioUrl, volume]);

  return (
    <div id="tv-music-player" className="tv-player-group">
      {/* Quick Reactor / Lamp / Orbit Widget Pod */}
      <div className="dveej-widget-pod dveej-quick-pod">
        <button
          type="button"
          className={`pod-icon-btn ${customization.lampOn ? 'active' : ''}`}
          onClick={onToggleLamp}
          title="Toggle Warm Lamps (L)"
          aria-label="Toggle warm lamps"
        >
          <LampDesk size={13} />
        </button>
        <button
          type="button"
          className={`pod-icon-btn ${customization.arcReactorBoost ? 'active' : ''}`}
          onClick={onToggleArc}
          title="Arc Reactor Boost (A)"
          aria-label="Toggle Arc Reactor Boost"
        >
          <Zap size={13} />
        </button>
        <button
          type="button"
          className={`pod-icon-btn ${customization.autoOrbit ? 'active' : ''}`}
          onClick={onToggleOrbit}
          title="Auto-Orbit Showcase"
          aria-label="Toggle Auto-Orbit"
        >
          <Orbit size={13} />
        </button>
      </div>
    </div>
  );
}
