import { ReactNode } from 'react';
import { ThreeEvent } from '@react-three/fiber';
import { ZoneId } from '../../data/portfolio';

export type FrameFocusId =
  | 'mindset-frame'
  | 'focus-faith-frame'
  | 'about-frame'
  | 'robotics-screen'
  | 'music-wall';

export type InteractiveTarget =
  | { kind: 'zone'; id: ZoneId }
  | { kind: 'frame'; id: FrameFocusId }
  | { kind: 'action'; id: 'toggle-lamp' | 'cycle-rgb' | 'toggle-music' | 'toggle-arc' };

interface InteractiveGroupProps {
  target: InteractiveTarget;
  position?: [number, number, number];
  rotation?: [number, number, number];
  onHoverChange?: (target: InteractiveTarget | null) => void;
  onActivate?: (target: InteractiveTarget) => void;
  children: ReactNode;
}

export function InteractiveGroup({
  target,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  onHoverChange,
  onActivate,
  children,
}: InteractiveGroupProps) {
  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = 'pointer';
    onHoverChange?.(target);
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = 'auto';
    onHoverChange?.(null);
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onActivate?.(target);
  };

  return (
    <group
      position={position}
      rotation={rotation}
      userData={{ interactiveTarget: target }}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      {children}
    </group>
  );
}
