import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { ZoneId } from '../../data/portfolio';
import { DIORAMA_DEPTH, DIORAMA_HEIGHT, DIORAMA_WIDTH, FRAME_CAMERA_FRAMINGS, ZONE_CAMERA_FRAMINGS } from '../../three/roomLayout';
import type { FrameFocusId } from './InteractiveGroup';

interface RoomCameraControllerProps {
  activeZone: ZoneId;
  focusedFrame: FrameFocusId | null;
  focusNonce: number;
  autoOrbit: boolean;
}

export function RoomCameraController({
  activeZone,
  focusedFrame,
  focusNonce,
  autoOrbit,
}: RoomCameraControllerProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();

  const transitioningRef = useRef(true);
  const goalPosRef = useRef(new THREE.Vector3(...ZONE_CAMERA_FRAMINGS.overview.position));
  const goalTargetRef = useRef(new THREE.Vector3(...ZONE_CAMERA_FRAMINGS.overview.target));
  const keysRef = useRef<Set<string>>(new Set());

  // Set initial isometric hero camera framing
  useEffect(() => {
    const hero = ZONE_CAMERA_FRAMINGS.overview;
    camera.position.set(...hero.position);
    if (controlsRef.current) {
      controlsRef.current.target.set(...hero.target);
      controlsRef.current.update();
    }
  }, [camera]);

  // Trigger smooth glide whenever zone, focused frame, or explicit focus changes
  useEffect(() => {
    const framing = focusedFrame
      ? FRAME_CAMERA_FRAMINGS[focusedFrame]
      : ZONE_CAMERA_FRAMINGS[activeZone];
    goalPosRef.current.set(...framing.position);
    goalTargetRef.current.set(...framing.target);
    transitioningRef.current = true;
  }, [activeZone, focusedFrame, focusNonce]);

  // Optional subtle WASD / Arrow pan in Orbit view
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      keysRef.current.add(e.code);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };
    const onBlur = () => keysRef.current.clear();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  const forwardVec = useRef(new THREE.Vector3());
  const rightVec = useRef(new THREE.Vector3());
  const orbitDirection = useRef(new THREE.Vector3());
  const boundedTarget = useRef(new THREE.Vector3());

  useFrame((_, rawDelta) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const delta = Math.min(rawDelta, 0.06);

    if (transitioningRef.current) {
      const alpha = 1 - Math.exp(-5.4 * delta);
      camera.position.lerp(goalPosRef.current, alpha);
      controls.target.lerp(goalTargetRef.current, alpha);

      if (
        camera.position.distanceTo(goalPosRef.current) < 0.015 &&
        controls.target.distanceTo(goalTargetRef.current) < 0.015
      ) {
        camera.position.copy(goalPosRef.current);
        controls.target.copy(goalTargetRef.current);
        transitioningRef.current = false;
      }
    } else if (activeZone !== 'arcade') {
      // Allow gentle keyboard panning when user isn't playing Arcade
      const keys = keysRef.current;
      let f = 0;
      let r = 0;
      if (keys.has('KeyW') || keys.has('ArrowUp')) f += 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) f -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) r += 1;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) r -= 1;

      if (f !== 0 || r !== 0) {
        camera.getWorldDirection(forwardVec.current);
        forwardVec.current.y = 0;
        forwardVec.current.normalize();
        rightVec.current.set(-forwardVec.current.z, 0, forwardVec.current.x);

        const pan = new THREE.Vector3()
          .addScaledVector(forwardVec.current, f)
          .addScaledVector(rightVec.current, r)
          .normalize()
          .multiplyScalar(2.8 * delta);

        const nextTargetX = THREE.MathUtils.clamp(controls.target.x + pan.x, -2.8, 2.8);
        const nextTargetZ = THREE.MathUtils.clamp(controls.target.z + pan.z, -2.8, 2.6);
        const dx = nextTargetX - controls.target.x;
        const dz = nextTargetZ - controls.target.z;

        controls.target.x += dx;
        controls.target.z += dz;
        camera.position.x += dx;
        camera.position.z += dz;
      }
    }

    // Keep both the orbit pivot and camera inside the room at every azimuth.
    const minX = -DIORAMA_WIDTH / 2 + 0.12;
    const maxX = DIORAMA_WIDTH / 2 - 0.12;
    const minZ = -DIORAMA_DEPTH / 2 + 0.12;
    const maxZ = DIORAMA_DEPTH / 2 - 0.12;
    const minY = 0.12;
    const maxY = DIORAMA_HEIGHT - 0.12;
    boundedTarget.current.copy(controls.target);
    boundedTarget.current.x = THREE.MathUtils.clamp(boundedTarget.current.x, minX, maxX);
    boundedTarget.current.y = THREE.MathUtils.clamp(boundedTarget.current.y, minY, maxY);
    boundedTarget.current.z = THREE.MathUtils.clamp(boundedTarget.current.z, minZ, maxZ);
    camera.position.add(orbitDirection.current.copy(boundedTarget.current).sub(controls.target));
    controls.target.copy(boundedTarget.current);

    const direction = orbitDirection.current.copy(camera.position).sub(controls.target).normalize();
    let limit = 15.5;
    if (direction.x > 0.0001) limit = Math.min(limit, (maxX - controls.target.x) / direction.x);
    if (direction.x < -0.0001) limit = Math.min(limit, (minX - controls.target.x) / direction.x);
    if (direction.y > 0.0001) limit = Math.min(limit, (maxY - controls.target.y) / direction.y);
    if (direction.y < -0.0001) limit = Math.min(limit, (minY - controls.target.y) / direction.y);
    if (direction.z > 0.0001) limit = Math.min(limit, (maxZ - controls.target.z) / direction.z);
    if (direction.z < -0.0001) limit = Math.min(limit, (minZ - controls.target.z) / direction.z);
    const preferredMin = focusedFrame ? 0.85 : activeZone === 'ai' ? 0.42
      : activeZone === 'projects' || activeZone === 'skills' || activeZone === 'arcade' ? 0.72 : 1.9;
    controls.maxDistance = Math.max(0.05, limit);
    controls.minDistance = Math.min(preferredMin, controls.maxDistance * 0.9);
    controls.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.065}
      rotateSpeed={0.68}
      panSpeed={0.7}
      zoomSpeed={0.85}
      minDistance={
        focusedFrame
          ? 0.85
          : activeZone === 'ai'
          ? 0.42
          : activeZone === 'projects' || activeZone === 'skills' || activeZone === 'arcade'
          ? 0.72
          : 1.9
      }
      maxDistance={15.5}
      // Leave azimuth unrestricted so every station can be inspected from a
      // complete 360° orbit, including while a zone or frame is focused.
      minPolarAngle={0.12}
      maxPolarAngle={focusedFrame ? Math.PI * 0.54 : Math.PI * 0.49}
      minAzimuthAngle={-Infinity}
      maxAzimuthAngle={Infinity}
      autoRotate={autoOrbit && activeZone === 'overview' && !focusedFrame}
      autoRotateSpeed={0.65}
      onStart={() => {
        transitioningRef.current = false;
      }}
    />
  );
}
