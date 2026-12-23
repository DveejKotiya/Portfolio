import { useEffect, useRef } from 'react';
import {
  LampDesk,
  Orbit,
  Pause,
  Play,
  SkipForward,
  Volume2,
  Zap,
} from 'lucide-react';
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

export function MusicPlayerPill({
  track,
  isPlaying,
  volume,
  customization,
  onTogglePlay,
  onNextTrack,
  onVolumeChange,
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

  const handlePlayButtonClick = () => {
    const audio = audioRef.current;
    if (audio) {
      audio.volume = volume;
      if (isPlaying) audio.pause();
      else void audio.play().catch(() => undefined);
    }
    onTogglePlay();
  };

  return (
    <div id="tv-music-player" className="tv-player-group">
      {/* Dveej Tactical Audio Pod */}
      <div className="dveej-widget-pod">
        <button
          type="button"
          className="tv-btn tv-btn-play"
          onClick={handlePlayButtonClick}
          title={isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
          aria-label={isPlaying ? 'Pause music' : 'Play music'}
        >
          {isPlaying ? <Pause size={12} /> : <Play size={12} />}
        </button>

        <div className={`widget-eq ${isPlaying ? 'playing' : ''}`} aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </div>

        <div className="tv-player-info" onClick={onNextTrack} title="Click to cycle track">
          <span className="tv-title">{track.title}</span>
          <span className="tv-artist">{track.artist}</span>
        </div>

        <button
          type="button"
          className="tv-btn"
          onClick={onNextTrack}
          title="Next Track"
          aria-label="Next track"
        >
          <SkipForward size={12} />
        </button>

        <div className="tv-player-vol">
          <Volume2 size={12} className="vol-icon" />
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => onVolumeChange(Number(e.target.value))}
            aria-label="Music volume"
          />
        </div>
      </div>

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
