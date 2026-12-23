import { ZoneId } from '../data/portfolio';
import type { FrameFocusId } from '../components/scene/InteractiveGroup';

export interface CameraFraming {
  position: [number, number, number];
  target: [number, number, number];
}

// Cutaway Isometric Dveej Workshop Dimensions
// Standing walls: Back Wall (Z = -3.2) and Left Wall (X = -3.4)
// Open cutaway sides: Front (+Z) and Right (+X)
export const DIORAMA_WIDTH = 6.8;
export const DIORAMA_DEPTH = 6.4;
export const DIORAMA_HEIGHT = 3.15;
export const SLAB_THICKNESS = 0.22;

export const ZONE_CAMERA_FRAMINGS: Record<ZoneId, CameraFraming> = {
  overview: {
    position: [7.5, 5.0, 7.5],
    target: [-0.25, 1.0, -0.25],
  },
  projects: {
    position: [-1.25, 1.17, -1.74],
    target: [-1.25, 1.12, -2.84],
  },
  ai: {
    position: [-0.2, 1.02, -1.88],
    target: [0.0, 0.91, -2.44],
  },
  skills: {
    position: [2.18, 1.3, -1.96],
    target: [2.18, 1.255, -3.04],
  },
  activity: {
    // Keep the GitHub/activity display square to the camera when its zone opens.
    position: [0.28, 1.88, 0.15],
    target: [0.28, 1.88, -3.14],
  },
  about: {
    position: [0.45, 2.15, 2.55],
    target: [-1.55, 0.95, 0.45],
  },
  contact: {
    position: [0.1, 1.65, 2.6],
    target: [-1.6, 0.88, 0.35],
  },
  arcade: {
    position: [0.15, 1.55, 2.85],
    target: [1.75, 1.1, 0.45],
  },
};

export const FRAME_CAMERA_FRAMINGS: Record<FrameFocusId, CameraFraming> = {
  'mindset-frame': {
    position: [1.66, 2.58, -1.48],
    target: [1.66, 2.6, -3.16],
  },
  'focus-faith-frame': {
    position: [2.36, 2.58, -1.48],
    target: [2.36, 2.6, -3.16],
  },
  'about-frame': {
    position: [-2.58, 2.4, -1.48],
    target: [-2.74, 2.42, -3.16],
  },
  'robotics-screen': {
    position: [0.98, 1.32, 1.06],
    target: [1.33, 0.99, 0.12],
  },
};
