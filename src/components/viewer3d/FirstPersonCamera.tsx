import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useStadiumStore } from '../../store/useStadiumStore';

const SITTING_EYE_Y = 1.15;
const STANDING_EYE_Y = 1.65;
const TOP_VIEW_FOV = 48;

function normalizeAngleDelta(delta: number): number {
  let d = delta;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function FirstPersonCamera() {
  const { camera, gl, invalidate } = useThree();
  const is3DModalOpen = useStadiumStore((s) => s.is3DModalOpen);
  const selectedSeatId = useStadiumStore((s) => s.selectedSeatId);
  const seatMap = useStadiumStore((s) => s.seatMap);
  const stance = useStadiumStore((s) => s.stance);
  const fov = useStadiumStore((s) => s.fov);
  const cameraViewMode = useStadiumStore((s) => s.cameraViewMode);
  const setFov = useStadiumStore((s) => s.setFov);

  const selectedSeat = selectedSeatId ? seatMap.get(selectedSeatId) ?? null : null;

  const currentPosRef = useRef(new THREE.Vector3(0, 5, -45));
  const targetPosRef = useRef(new THREE.Vector3(0, 5, -45));
  const initializedRef = useRef(false);
  const lastSeatIdRef = useRef<string | null>(null);
  const lastModeRef = useRef(cameraViewMode);
  const wasModalOpenRef = useRef(is3DModalOpen);
  const isDivingRef = useRef(false);

  // First-person look angles
  const yawRef = useRef(0);
  const pitchRef = useRef(-0.12);
  const targetYawRef = useRef(0);
  const targetPitchRef = useRef(-0.12);
  const isAutoOrientingRef = useRef(false);

  // Isometric Top View orbit coordinates around [0, 0, 0]
  const orbitAzimuthRef = useRef(0.35);
  const orbitElevationRef = useRef(0.84); // ~48° isometric angle
  const orbitDistanceRef = useRef(176);

  const isDraggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0, time: 0 });
  const yawVelocityRef = useRef(0);
  const pitchVelocityRef = useRef(0);
  const orbitAzVelRef = useRef(0);
  const orbitElVelRef = useRef(0);
  const lookTargetVec = useRef(new THREE.Vector3());

  // Sync camera targets on modal open, seat change, stance change, or 'seat' <-> 'top' mode switch
  useEffect(() => {
    const justOpened = !wasModalOpenRef.current && is3DModalOpen;
    wasModalOpenRef.current = is3DModalOpen;

    if (!is3DModalOpen) {
      isDraggingRef.current = false;
      yawVelocityRef.current = 0;
      pitchVelocityRef.current = 0;
      orbitAzVelRef.current = 0;
      orbitElVelRef.current = 0;
    }

    if (!selectedSeat) return;

    const modeChanged = lastModeRef.current !== cameraViewMode;
    lastModeRef.current = cameraViewMode;

    if (cameraViewMode === 'top') {
      yawVelocityRef.current = 0;
      pitchVelocityRef.current = 0;
      isAutoOrientingRef.current = false;
      if (modeChanged || justOpened || !initializedRef.current) {
        // Align isometric orbit azimuth on the side of the currently selected seat
        const [sx, , sz] = selectedSeat.position;
        orbitAzimuthRef.current = Math.atan2(sx, sz);
        orbitElevationRef.current = 0.84;
        orbitDistanceRef.current = 176;
      }
      if (justOpened || !initializedRef.current) {
        const d = orbitDistanceRef.current;
        const el = orbitElevationRef.current;
        const az = orbitAzimuthRef.current;
        const tx = d * Math.cos(el) * Math.sin(az);
        const ty = d * Math.sin(el);
        const tz = d * Math.cos(el) * Math.cos(az);
        currentPosRef.current.set(tx, ty, tz);
        targetPosRef.current.set(tx, ty, tz);
        camera.position.set(tx, ty, tz);
        yawRef.current = Math.atan2(-tx, -tz);
        pitchRef.current = Math.atan2(-ty, Math.hypot(tx, tz));
        camera.lookAt(0, 0, 0);
        initializedRef.current = true;
      }
      isDivingRef.current = false;
      lastSeatIdRef.current = selectedSeat.id;
      invalidate();
      return;
    }

    // First-Person Seat View target
    const eyeOffsetY = stance === 'standing' ? STANDING_EYE_Y : SITTING_EYE_Y;
    const tx = selectedSeat.position[0];
    const ty = selectedSeat.position[1] + eyeOffsetY;
    const tz = selectedSeat.position[2];

    targetPosRef.current.set(tx, ty, tz);

    const dx = 0 - tx;
    const dy = 1 - ty;
    const dz = 0 - tz;
    const horizDist = Math.hypot(dx, dz) || 1;
    const desiredYaw = Math.atan2(dx, dz);
    const desiredPitch = Math.atan2(dy, horizDist);

    if (justOpened || !initializedRef.current) {
      currentPosRef.current.set(tx, ty, tz);
      camera.position.set(tx, ty, tz);
      yawRef.current = desiredYaw;
      pitchRef.current = desiredPitch;
      targetYawRef.current = desiredYaw;
      targetPitchRef.current = desiredPitch;
      yawVelocityRef.current = 0;
      pitchVelocityRef.current = 0;
      isAutoOrientingRef.current = false;
      isDivingRef.current = false;
      isDraggingRef.current = false;
      camera.lookAt(0, 1, 0);
      initializedRef.current = true;
      lastSeatIdRef.current = selectedSeat.id;
      invalidate();
      return;
    }

    if (modeChanged) {
      // Smooth dive from Top View to seat position, while strictly resetting yaw/pitch
      // so the camera faces pitch center [0, 1, 0] regardless of sector or prior orbit angle
      isDivingRef.current = true;
      yawRef.current = desiredYaw;
      pitchRef.current = desiredPitch;
      targetYawRef.current = desiredYaw;
      targetPitchRef.current = desiredPitch;
      yawVelocityRef.current = 0;
      pitchVelocityRef.current = 0;
      orbitAzVelRef.current = 0;
      orbitElVelRef.current = 0;
      isDraggingRef.current = false;
      isAutoOrientingRef.current = false;
      lastSeatIdRef.current = selectedSeat.id;
    } else if (lastSeatIdRef.current !== selectedSeat.id) {
      isDivingRef.current = false;
      targetYawRef.current = desiredYaw;
      targetPitchRef.current = desiredPitch;
      isAutoOrientingRef.current = true;
      lastSeatIdRef.current = selectedSeat.id;
    }
    invalidate();
  }, [selectedSeat, stance, cameraViewMode, is3DModalOpen, camera, invalidate]);

  // Attach pointer drag (look in Seat View, orbit in Top View), wheel zoom, and 2-finger pinch
  useEffect(() => {
    const dom = gl.domElement;
    dom.style.touchAction = 'none';
    const activeTouches = new Map<number, { x: number; y: number }>();
    let pinchPrevDist: number | null = null;

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      yawVelocityRef.current = 0;
      pitchVelocityRef.current = 0;
      orbitAzVelRef.current = 0;
      orbitElVelRef.current = 0;

      activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activeTouches.size === 2) {
        const pts = Array.from(activeTouches.values());
        pinchPrevDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        isDraggingRef.current = false;
        return;
      }
      isDraggingRef.current = true;
      lastPointerRef.current = { x: e.clientX, y: e.clientY, time: performance.now() };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (activeTouches.has(e.pointerId)) {
        activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }
      const mode = useStadiumStore.getState().cameraViewMode;

      if (activeTouches.size === 2 && pinchPrevDist !== null) {
        const pts = Array.from(activeTouches.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        const deltaDist = dist - pinchPrevDist;
        pinchPrevDist = dist;
        if (mode === 'top') {
          orbitDistanceRef.current = THREE.MathUtils.clamp(
            orbitDistanceRef.current - deltaDist * 0.35,
            75,
            260
          );
        } else {
          const currentFov = useStadiumStore.getState().fov;
          setFov(currentFov - deltaDist * 0.16);
        }
        invalidate();
        return;
      }

      if (!isDraggingRef.current) return;
      const now = performance.now();
      const dtSec = Math.max(0.008, Math.min(0.05, (now - lastPointerRef.current.time) / 1000));
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY, time: now };

      const isTouch = e.pointerType === 'touch';

      if (mode === 'top') {
        const orbitScale = isTouch ? 0.0062 : 0.005;
        const elScale = isTouch ? 0.0054 : 0.0045;
        const dAz = -dx * orbitScale;
        const dEl = dy * elScale;
        orbitAzimuthRef.current += dAz;
        orbitElevationRef.current = THREE.MathUtils.clamp(
          orbitElevationRef.current + dEl,
          0.42,
          1.44
        );
        orbitAzVelRef.current = THREE.MathUtils.clamp(dAz / dtSec, -3.0, 3.0);
        orbitElVelRef.current = THREE.MathUtils.clamp(dEl / dtSec, -2.0, 2.0);
        invalidate();
        return;
      }

      if (Math.hypot(dx, dy) >= 2) {
        isAutoOrientingRef.current = false;
      }

      if (isDivingRef.current) return;

      const fovScale = useStadiumStore.getState().fov / 75;
      const sensitivity = (isTouch ? 0.0046 : 0.0034) * fovScale;
      const dYaw = dx * sensitivity;
      const dPitch = dy * sensitivity;
      yawRef.current += dYaw;
      pitchRef.current = THREE.MathUtils.clamp(
        pitchRef.current + dPitch,
        -1.22,
        1.22
      );
      yawVelocityRef.current = THREE.MathUtils.clamp(dYaw / dtSec, -3.2, 3.2);
      pitchVelocityRef.current = THREE.MathUtils.clamp(dPitch / dtSec, -2.2, 2.2);
      invalidate();
    };

    const stopDrag = (e: PointerEvent) => {
      activeTouches.delete(e.pointerId);
      if (activeTouches.size < 2) pinchPrevDist = null;
      if (activeTouches.size === 1) {
        const [remaining] = activeTouches.values();
        lastPointerRef.current = {
          x: remaining.x,
          y: remaining.y,
          time: performance.now(),
        };
        isDraggingRef.current = true;
        return;
      }
      isDraggingRef.current = false;
      if (
        Math.abs(yawVelocityRef.current) > 0.002 ||
        Math.abs(pitchVelocityRef.current) > 0.002 ||
        Math.abs(orbitAzVelRef.current) > 0.002 ||
        Math.abs(orbitElVelRef.current) > 0.002
      ) {
        invalidate();
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const mode = useStadiumStore.getState().cameraViewMode;
      if (mode === 'top') {
        orbitDistanceRef.current = THREE.MathUtils.clamp(
          orbitDistanceRef.current + e.deltaY * 0.08,
          75,
          260
        );
      } else {
        const currentFov = useStadiumStore.getState().fov;
        setFov(currentFov + e.deltaY * 0.035);
      }
      invalidate();
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', stopDrag);
    window.addEventListener('pointercancel', stopDrag);
    dom.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', stopDrag);
      window.removeEventListener('pointercancel', stopDrag);
      dom.removeEventListener('wheel', onWheel);
    };
  }, [gl.domElement, invalidate, setFov]);

  useFrame((_, rawDelta) => {
    const state = useStadiumStore.getState();
    if (!state.is3DModalOpen) return;

    const delta = Math.min(rawDelta, 0.1);
    const mode = state.cameraViewMode;
    let keepAnimating = false;

    if (mode === 'top') {
      if (!isDraggingRef.current) {
        const damp = Math.exp(-delta * 7.5);
        if (Math.abs(orbitAzVelRef.current) > 0.002) {
          orbitAzimuthRef.current += orbitAzVelRef.current * delta;
          orbitAzVelRef.current *= damp;
          keepAnimating = true;
        } else {
          orbitAzVelRef.current = 0;
        }
        if (Math.abs(orbitElVelRef.current) > 0.002) {
          orbitElevationRef.current = THREE.MathUtils.clamp(
            orbitElevationRef.current + orbitElVelRef.current * delta,
            0.42,
            1.44
          );
          orbitElVelRef.current *= damp;
          keepAnimating = true;
        } else {
          orbitElVelRef.current = 0;
        }
      }

      const d = orbitDistanceRef.current;
      const el = orbitElevationRef.current;
      const az = orbitAzimuthRef.current;
      targetPosRef.current.set(
        d * Math.cos(el) * Math.sin(az),
        d * Math.sin(el),
        d * Math.cos(el) * Math.cos(az)
      );

      if (currentPosRef.current.distanceToSquared(targetPosRef.current) > 0.002) {
        const alphaTop = 1 - Math.exp(-delta * 6.5);
        currentPosRef.current.lerp(targetPosRef.current, alphaTop);
        keepAnimating = true;
      } else {
        currentPosRef.current.copy(targetPosRef.current);
      }
      camera.position.copy(currentPosRef.current);

      // Always keep camera orientation smoothly synced to yaw/pitch pointing at [0, 0, 0]
      const dx = -currentPosRef.current.x;
      const dy = -currentPosRef.current.y;
      const dz = -currentPosRef.current.z;
      yawRef.current = Math.atan2(dx, dz);
      pitchRef.current = Math.atan2(dy, Math.hypot(dx, dz));
      camera.lookAt(0, 0, 0);

      if (camera instanceof THREE.PerspectiveCamera) {
        if (Math.abs(camera.fov - TOP_VIEW_FOV) > 0.05) {
          camera.fov = THREE.MathUtils.lerp(
            camera.fov,
            TOP_VIEW_FOV,
            Math.min(1, delta * 8)
          );
          camera.updateProjectionMatrix();
          keepAnimating = true;
        } else if (camera.fov !== TOP_VIEW_FOV) {
          camera.fov = TOP_VIEW_FOV;
          camera.updateProjectionMatrix();
        }
      }

      if (keepAnimating) invalidate();
      return;
    }

    // First-Person Seat View (including Seat Dive transition)
    const speed = isDivingRef.current ? 5.6 : 9.5;
    const alpha = 1 - Math.exp(-delta * speed);

    if (currentPosRef.current.distanceToSquared(targetPosRef.current) > 0.0004) {
      currentPosRef.current.lerp(targetPosRef.current, alpha);
      keepAnimating = true;
    } else {
      currentPosRef.current.copy(targetPosRef.current);
    }
    camera.position.copy(currentPosRef.current);

    if (isDivingRef.current) {
      if (currentPosRef.current.distanceTo(targetPosRef.current) < 0.25) {
        isDivingRef.current = false;
      } else {
        keepAnimating = true;
      }
    }

    if (isAutoOrientingRef.current) {
      const yawDelta = normalizeAngleDelta(targetYawRef.current - yawRef.current);
      const pitchDelta = targetPitchRef.current - pitchRef.current;
      yawRef.current += yawDelta * alpha;
      pitchRef.current += pitchDelta * alpha;

      if (Math.abs(yawDelta) < 0.002 && Math.abs(pitchDelta) < 0.002) {
        yawRef.current = targetYawRef.current;
        pitchRef.current = targetPitchRef.current;
        isAutoOrientingRef.current = false;
      } else {
        keepAnimating = true;
      }
    } else if (!isDraggingRef.current) {
      const damp = Math.exp(-delta * 8.5);
      if (Math.abs(yawVelocityRef.current) > 0.002) {
        yawRef.current += yawVelocityRef.current * delta;
        yawVelocityRef.current *= damp;
        keepAnimating = true;
      } else {
        yawVelocityRef.current = 0;
      }
      if (Math.abs(pitchVelocityRef.current) > 0.002) {
        pitchRef.current = THREE.MathUtils.clamp(
          pitchRef.current + pitchVelocityRef.current * delta,
          -1.22,
          1.22
        );
        pitchVelocityRef.current *= damp;
        keepAnimating = true;
      } else {
        pitchVelocityRef.current = 0;
      }
    }

    const cosP = Math.cos(pitchRef.current);
    const dirX = cosP * Math.sin(yawRef.current);
    const dirY = Math.sin(pitchRef.current);
    const dirZ = cosP * Math.cos(yawRef.current);

    lookTargetVec.current.set(
      camera.position.x + dirX,
      camera.position.y + dirY,
      camera.position.z + dirZ
    );
    camera.lookAt(lookTargetVec.current);

    if (camera instanceof THREE.PerspectiveCamera) {
      if (Math.abs(camera.fov - fov) > 0.05) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, fov, Math.min(1, delta * 10));
        camera.updateProjectionMatrix();
        keepAnimating = true;
      } else if (camera.fov !== fov) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
    }

    if (keepAnimating) invalidate();
  });

  return null;
}
