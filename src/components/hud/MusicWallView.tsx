import { CSSProperties, useRef } from 'react';
import {
  ArrowLeft,
  Disc3,
  Pause,
  Play,
  Radio,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { MusicTrack } from '../../data/portfolio';

export interface MusicWallViewProps {
  tracks: MusicTrack[];
  trackIndex: number;
  isPlaying: boolean;
  volume: number;
  isFocused: boolean;
  onTogglePlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onSelectTrack: (index: number) => void;
  onVolumeChange: (volume: number) => void;
  onExitFocus: () => void;
}

export function MusicWallView({
  tracks,
  trackIndex,
  isPlaying,
  volume,
  isFocused,
  onTogglePlay,
  onPrevTrack,
  onNextTrack,
  onSelectTrack,
  onVolumeChange,
  onExitFocus,
}: MusicWallViewProps) {
  const activeTrack = tracks[trackIndex] ?? tracks[0];
  const lastNonZeroVolumeRef = useRef(0.6);

  if (volume > 0.02) {
    lastNonZeroVolumeRef.current = volume;
  }

  const accentStyle = {
    '--wall-track-accent': activeTrack.accentColor,
    '--wall-track-glow': activeTrack.glowColor,
  } as CSSProperties;

  const handleToggleMute = () => {
    if (volume > 0) {
      onVolumeChange(0);
    } else {
      onVolumeChange(lastNonZeroVolumeRef.current || 0.6);
    }
  };

  return (
    <div className="wall-music-wrap" style={accentStyle}>
      <header className="wall-music-head">
        <div className="wall-music-title-group">
          <div className="wall-music-kicker">
            <Radio size={13} />
            <span>STARK AUDIO CONSOLE // MAIN PC MONITOR</span>
            <span className={`wall-music-status-badge ${isPlaying ? 'is-live' : ''}`}>
              {isPlaying ? 'PLAYING' : 'PAUSED'}
            </span>
          </div>
          <h2 className="wall-music-heading">SoundDeck Playlist Controller</h2>
        </div>

        {isFocused ? (
          <button
            type="button"
            className="wall-music-back-btn"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onExitFocus();
            }}
          >
            <ArrowLeft size={14} />
            <span>Lab View</span>
          </button>
        ) : (
          <span className="wall-music-focus-hint">Click screen frame to zoom in</span>
        )}
      </header>

      <div className="wall-music-body">
        <section className="wall-music-deck">
          <div className="wall-music-art">
            <div className={`wall-music-disc ${isPlaying ? 'is-live' : ''}`}>
              <Disc3 size={34} />
            </div>
            <div className="wall-music-now-meta">
              <span className="wall-music-track-num">
                TRACK {String(trackIndex + 1).padStart(2, '0')} /{' '}
                {String(tracks.length).padStart(2, '0')}
              </span>
              <div className="wall-music-now-title">{activeTrack.title}</div>
              <div className="wall-music-now-artist">{activeTrack.artist}</div>
            </div>
          </div>

          <div className="wall-music-meter">
            <span className="wall-music-meter-label">
              {isPlaying ? 'OUTPUT STREAM ACTIVE · LOOP ENABLED' : 'READY · SELECT TRACK OR PRESS PLAY'}
            </span>
            <span className="wall-music-meter-bars" aria-hidden="true">
              {[0.45, 0.9, 0.65, 1, 0.55, 0.85, 0.4].map((h, i) => (
                <span
                  key={i}
                  className={`wall-music-meter-bar ${isPlaying ? 'is-live' : ''}`}
                  style={{ height: `${Math.round((isPlaying ? h : 0.25) * 18)}px` }}
                />
              ))}
            </span>
          </div>

          <div className="wall-music-transport">
            <button
              type="button"
              className="wall-music-ctrl-btn"
              aria-label="Previous song"
              title="Previous song"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onPrevTrack();
              }}
            >
              <SkipBack size={18} />
              <span>Prev</span>
            </button>

            <button
              type="button"
              className="wall-music-play-btn"
              aria-label={isPlaying ? 'Pause song' : 'Play song'}
              title={isPlaying ? 'Pause song' : 'Play song'}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onTogglePlay();
              }}
            >
              {isPlaying ? (
                <>
                  <Pause size={19} fill="currentColor" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play size={19} fill="currentColor" />
                  <span>Play</span>
                </>
              )}
            </button>

            <button
              type="button"
              className="wall-music-ctrl-btn"
              aria-label="Next song"
              title="Next song"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onNextTrack();
              }}
            >
              <span>Next</span>
              <SkipForward size={18} />
            </button>
          </div>

          <div className="wall-music-volume">
            <button
              type="button"
              className="wall-music-mute-btn"
              aria-label={volume === 0 ? 'Unmute audio' : 'Mute audio'}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                handleToggleMute();
              }}
            >
              {volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>

            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={volume}
              aria-label="Wall monitor volume"
              className="wall-music-slider"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => onVolumeChange(Number(e.target.value))}
            />

            <span className="wall-music-vol-pct">{Math.round(volume * 100)}%</span>
          </div>
        </section>

        <section className="wall-music-queue" aria-label="Playlist tracks">
          <div className="wall-music-queue-head">
            <span>WORKSHOP PLAYLIST</span>
            <span>{tracks.length} SONGS</span>
          </div>

          <div className="wall-music-list">
            {tracks.map((track, idx) => {
              const isSelected = idx === trackIndex;
              const isTrackPlaying = isSelected && isPlaying;
              return (
                <button
                  key={track.id}
                  type="button"
                  className={`wall-music-track-row ${isSelected ? 'is-selected' : ''}`}
                  style={
                    {
                      '--row-accent': track.accentColor,
                      '--row-glow': track.glowColor,
                    } as CSSProperties
                  }
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isTrackPlaying) {
                      onTogglePlay();
                    } else {
                      onSelectTrack(idx);
                    }
                  }}
                >
                  <span className="wall-music-row-index">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="wall-music-row-dot" aria-hidden="true" />
                  <span className="wall-music-row-info">
                    <span className="wall-music-row-title">{track.title}</span>
                    <span className="wall-music-row-artist">{track.artist}</span>
                  </span>
                  <span className="wall-music-row-state">
                    {isTrackPlaying ? 'PLAYING' : isSelected ? 'LOADED' : 'PLAY'}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
