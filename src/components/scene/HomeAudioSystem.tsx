import { useEffect, useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MusicTrack } from '../../data/portfolio';
import { RoomTheme } from '../../data/themes';

function MusicDisplay({ track, isPlaying, volume }: { track: MusicTrack; isPlaying: boolean; volume: number }) {
  const { texture, canvas, ctx } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 192;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not create audio display canvas');
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return { texture, canvas, ctx };
  }, []);
  const lastDrawRef = useRef(0);

  useEffect(() => () => texture.dispose(), [texture]);

  useFrame(({ clock }) => {
    const time = clock.getElapsedTime();
    if (time - lastDrawRef.current < 0.08) return;
    lastDrawRef.current = time;

    const accent = track.accentColor;
    const background = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    background.addColorStop(0, '#090d14');
    background.addColorStop(1, '#171d28');
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.9;
    ctx.fillRect(22, 22, 5, 22);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#aab5c2';
    ctx.font = '600 15px Arial, sans-serif';
    ctx.fillText(isPlaying ? 'NOW PLAYING' : 'DVEEJ AUDIO', 40, 38);
    ctx.fillStyle = '#f5f7fa';
    ctx.font = '600 29px Arial, sans-serif';
    const title = track.title.length > 24 ? `${track.title.slice(0, 22)}…` : track.title;
    ctx.fillText(title, 24, 83);
    ctx.fillStyle = '#aab5c2';
    ctx.font = '18px Arial, sans-serif';
    ctx.fillText(track.artist.length > 38 ? `${track.artist.slice(0, 36)}…` : track.artist, 25, 112);

    const barCount = 22;
    const barWidth = 5;
    const gap = 5;
    const left = 24;
    for (let i = 0; i < barCount; i++) {
      const envelope = 0.25 + 0.75 * Math.abs(Math.sin(i * 0.24 + time * (isPlaying ? 3.2 : 0.35)));
      const height = (isPlaying ? 27 : 4) * envelope;
      ctx.globalAlpha = isPlaying ? 0.75 : 0.25;
      ctx.fillStyle = accent;
      ctx.fillRect(left + i * (barWidth + gap), 143 - height / 2, barWidth, height);
    }
    ctx.globalAlpha = 1;
    // Large, high-contrast transport buttons on the receiver's touch display.
    [330, 426].forEach((x) => {
      ctx.beginPath();
      ctx.arc(x, 143, 22, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.34)';
      ctx.lineWidth = 2;
      ctx.stroke();
    });
    ctx.fillStyle = accent;
    if (isPlaying) {
      ctx.fillRect(323, 133, 6, 20);
      ctx.fillRect(333, 133, 6, 20);
    } else {
      ctx.beginPath();
      ctx.moveTo(324, 132);
      ctx.lineTo(340, 143);
      ctx.lineTo(324, 154);
      ctx.closePath();
      ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(418, 134);
    ctx.lineTo(430, 143);
    ctx.lineTo(418, 152);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(430, 134);
    ctx.lineTo(442, 143);
    ctx.lineTo(430, 152);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#aab5c2';
    ctx.font = '12px Arial, sans-serif';
    ctx.fillText('VOL', 24, 180);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(60, 176, 428, 4);
    ctx.fillStyle = accent;
    ctx.fillRect(60, 176, 428 * volume, 4);
    texture.needsUpdate = true;
  });

  return <meshBasicMaterial map={texture} toneMapped={false} />;
}

function SpeakerCabinet({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <RoundedBox args={[0.12, 0.26, 0.14]} radius={0.012} smoothness={4} castShadow receiveShadow>
        <meshStandardMaterial color="#202126" roughness={0.48} metalness={0.34} />
      </RoundedBox>
      <mesh position={[0, 0, 0.071]}>
        <boxGeometry args={[0.105, 0.244, 0.004]} />
        <meshStandardMaterial color="#101116" roughness={0.65} />
      </mesh>
      {[0.052, -0.035].map((y, index) => (
        <group key={y} position={[0, y, 0.076]}>
          <mesh>
            <torusGeometry args={[index === 0 ? 0.018 : 0.034, index === 0 ? 0.0025 : 0.004, 10, 32]} />
            <meshStandardMaterial color="#777d85" metalness={0.78} roughness={0.28} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[index === 0 ? 0.012 : 0.027, index === 0 ? 0.014 : 0.031, 0.007, 32]} />
            <meshStandardMaterial color={index === 0 ? '#343944' : '#20232a'} metalness={0.58} roughness={0.38} />
          </mesh>
          <mesh position={[0, 0, 0.006]}>
            <circleGeometry args={[index === 0 ? 0.004 : 0.009, 24]} />
            <meshStandardMaterial color="#747b83" metalness={0.72} roughness={0.3} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, -0.105, 0.076]}>
        <torusGeometry args={[0.009, 0.0016, 8, 20]} />
        <meshStandardMaterial color="#69717a" metalness={0.68} roughness={0.35} />
      </mesh>
      <mesh position={[0, -0.105, 0.077]}>
        <circleGeometry args={[0.006, 20]} />
        <meshStandardMaterial color="#15171d" roughness={0.72} />
      </mesh>
    </group>
  );
}

export function HomeAudioSystem({
  track,
  isPlaying,
  volume,
  onTogglePlay,
  onNextTrack,
  onVolumeChange,
  theme,
}: {
  track: MusicTrack;
  isPlaying: boolean;
  volume: number;
  onTogglePlay: () => void;
  onNextTrack: () => void;
  onVolumeChange: (volume: number) => void;
  theme: RoomTheme;
}) {
  const subwooferRef = useRef<THREE.Group>(null);
  const handleDisplayClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (!event.uv) return;
    const x = event.uv.x * 512;
    const y = (1 - event.uv.y) * 192;
    if (y >= 118 && y <= 164 && x >= 286 && x < 378) {
      onTogglePlay();
    } else if (y >= 118 && y <= 164 && x >= 378) {
      onNextTrack();
    } else if (y >= 166) {
      onVolumeChange(THREE.MathUtils.clamp((x - 60) / 428, 0, 1));
    }
  };

  useFrame(({ clock }) => {
    if (subwooferRef.current) {
      const pulse = isPlaying ? 1 + Math.sin(clock.getElapsedTime() * 8) * 0.008 : 1;
      subwooferRef.current.scale.set(1, 1, pulse);
    }
  });

  return (
    <group>
      {/* Compact left/right monitors sit beside the laptop and face the chair */}
      <SpeakerCabinet position={[0.18, 0.89, -2.81]} />
      <SpeakerCabinet position={[0.98, 0.89, -2.81]} />

      {/* AV receiver with a live track display */}
      <group position={[0.58, 0.87, -2.79]}>
        <RoundedBox args={[0.58, 0.22, 0.16]} radius={0.018} smoothness={4} castShadow receiveShadow>
          <meshStandardMaterial color="#25282f" metalness={0.68} roughness={0.32} />
        </RoundedBox>
        <mesh
          position={[0, 0, 0.082]}
          onClick={handleDisplayClick}
          onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
          onPointerOut={() => { document.body.style.cursor = 'auto'; }}
        >
          <planeGeometry args={[0.48, 0.17]} />
          <MusicDisplay track={track} isPlaying={isPlaying} volume={volume} />
        </mesh>
        <mesh position={[0.265, -0.094, 0.083]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.007, 0.007, 0.004, 20]} />
          <meshStandardMaterial color={theme.rgbSecondary} emissive={theme.rgbSecondary} emissiveIntensity={0.32} metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[-0.265, -0.094, 0.083]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.007, 0.007, 0.004, 20]} />
          <meshStandardMaterial color="#777d85" metalness={0.8} roughness={0.3} />
        </mesh>
      </group>

      {/* Floor subwoofer completes the 2.1 home-theatre set */}
      <group position={[1.43, 0.28, -2.56]}>
        <RoundedBox args={[0.38, 0.56, 0.42]} radius={0.025} smoothness={5} castShadow receiveShadow>
          <meshStandardMaterial color="#17191e" roughness={0.56} metalness={0.28} />
        </RoundedBox>
        <mesh position={[0, 0, 0.214]}>
          <torusGeometry args={[0.126, 0.009, 12, 48]} />
          <meshStandardMaterial color="#777d85" metalness={0.78} roughness={0.28} />
        </mesh>
        <group ref={subwooferRef} position={[0, 0, 0.216]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.105, 0.12, 0.018, 48]} />
            <meshStandardMaterial color="#292d35" metalness={0.42} roughness={0.46} />
          </mesh>
          <mesh position={[0, 0, 0.011]}>
            <circleGeometry args={[0.032, 32]} />
            <meshStandardMaterial color={theme.rgbSecondary} emissive={theme.rgbSecondary} emissiveIntensity={0.18} metalness={0.52} roughness={0.32} />
          </mesh>
        </group>
        <mesh position={[0.11, -0.18, 0.214]}>
          <circleGeometry args={[0.025, 28]} />
          <meshStandardMaterial color="#090a0d" roughness={0.9} />
        </mesh>
      </group>
    </group>
  );
}
