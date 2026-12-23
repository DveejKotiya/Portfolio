import { useEffect, useRef, useState } from 'react';
import { Music2, Pause, Play, SkipBack, SkipForward, Volume2 } from 'lucide-react';

const files = import.meta.glob('../Songs/*.mp3', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const tracks = Object.entries(files).map(([path, url]) => ({
  url,
  title: path.includes('Sunflower') ? 'Sunflower' : path.includes('Gone, Gone, Gone') ? 'Gone, Gone, Gone' : 'Banjaare Barsaat × Spider-Man',
  artist: path.includes('Sunflower') ? 'Post Malone, Swae Lee' : path.includes('Gone, Gone, Gone') ? 'Phillip Phillips' : 'Sony Music India',
}));

function time(seconds: number) {
  if (!Number.isFinite(seconds)) return '0:00';
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}

export function MusicPlayer() {
  const audio = useRef<HTMLAudioElement>(null);
  const resume = useRef(false);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(.65);
  const [error, setError] = useState('');

  function play() {
    setError('');
    audio.current?.play().catch(() => { setPlaying(false); setError('Playback unavailable. Try again.'); });
  }
  useEffect(() => {
    if (audio.current) audio.current.volume = volume;
  }, [volume]);
  useEffect(() => {
    if (resume.current) {
      resume.current = false;
      setError('');
      audio.current?.play().catch(() => { setPlaying(false); setError('Playback unavailable. Try again.'); });
    }
  }, [index]);

  function changeTrack(direction: number, autoplay = playing) {
    if (tracks.length < 2) return;
    resume.current = autoplay;
    setPosition(0);
    setDuration(0);
    setError('');
    setIndex(current => (current + direction + tracks.length) % tracks.length);
  }
  if (!tracks.length) return null;
  return <section className="music-player" aria-label="Studio music player">
    <audio ref={audio} src={tracks[index].url} preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
      onLoadedMetadata={() => setDuration(audio.current?.duration || 0)} onTimeUpdate={() => setPosition(audio.current?.currentTime || 0)}
      onEnded={() => changeTrack(1, true)} onError={() => setError('Track could not be loaded.')} />
    <div className="music-title"><span className="music-icon"><Music2 size={20} /></span><div><small>Studio audio</small><strong>{tracks[index].title}</strong><span>{tracks[index].artist}</span></div></div>
    <div className="music-controls">
      <button type="button" onClick={() => changeTrack(-1)} aria-label="Previous track"><SkipBack size={18} /></button>
      <button className="music-play" type="button" onClick={() => playing ? audio.current?.pause() : play()} aria-label={playing ? 'Pause music' : 'Play music'}>{playing ? <Pause size={19} /> : <Play size={19} />}</button>
      <button type="button" onClick={() => changeTrack(1)} aria-label="Next track"><SkipForward size={18} /></button>
    </div>
    <div className="music-progress"><input type="range" aria-label="Track position" min={0} max={duration || 1} step="any" value={Math.min(position, duration || 1)} onChange={event => {
      const next = Number(event.target.value); if (audio.current) audio.current.currentTime = next; setPosition(next);
    }} /><span>{time(position)} / {time(duration)}</span></div>
    <label className="music-volume"><Volume2 size={18} /><input type="range" min={0} max={1} step={.01} value={volume} onChange={event => setVolume(Number(event.target.value))} aria-label="Volume" /></label>
    {error && <p className="music-error" role="status">{error}</p>}
  </section>;
}
