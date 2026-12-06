import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Sky as ThreeSky } from 'three/examples/jsm/objects/Sky.js';
import { useStadiumStore } from '../../store/useStadiumStore';
import type { BowlGeometryParams, StadiumConfig } from '../../types/stadium';
import {
  getBowlGeometryParams,
  HALF_PITCH_X,
  HALF_PITCH_Z,
} from '../../utils/stadiumGenerator';

function getBowlRadialDistanceXZ(
  x: number,
  z: number,
  config: StadiumConfig,
  params: BowlGeometryParams
): number {
  const ax = Math.abs(x);
  const az = Math.abs(z);

  if (config.shape === 'rectangular') {
    const R = params.rectCornerRadius;
    const sx = params.rectEndOffset - R;
    const sz = params.rectSideOffset - R;
    const dx = Math.max(0, ax - sx);
    const dz = Math.max(0, az - sz);
    if (dx > 0 && dz > 0) {
      return Math.hypot(dx, dz) - R;
    }
    if (ax / params.rectEndOffset > az / params.rectSideOffset) {
      return ax - params.rectEndOffset;
    }
    return az - params.rectSideOffset;
  }

  if (ax <= params.ovalStraightHalf) {
    return az - params.ovalSideRadiusZ;
  }
  const dx = ax - params.ovalStraightHalf;
  const normR = Math.hypot(
    dx / params.ovalEndRadiusX,
    az / params.ovalSideRadiusZ
  );
  if (normR < 0.001) return -Infinity;
  const bx = dx / normR;
  const bz = az / normR;
  const sign = normR >= 1 ? 1 : -1;
  return sign * Math.hypot(dx - bx, az - bz);
}

/**
 * Returns the vertical shelter ceiling height (main roof or overhanging Tier 2 deck)
 * above a world XZ coordinate, or null if open sky.
 */
function getPointRainCeilingY(
  x: number,
  z: number,
  config: StadiumConfig,
  params: BowlGeometryParams
): number | null {
  const dist = getBowlRadialDistanceXZ(x, z, config, params);
  if (
    config.hasRoof &&
    dist >= params.roofInnerOffset &&
    dist <= params.roofOuterOffset
  ) {
    return params.roofY + 0.3;
  }
  if (
    config.tiers === 2 &&
    dist >= params.tier2StartOffset &&
    dist <= params.maxOffset
  ) {
    return params.tier2BaseY - 0.35;
  }
  return null;
}

const NOOP_RAYCAST = () => null;
const RAIN_COUNT = 2200;
const RAIN_COUNT_MOBILE = 480;
const RAIN_COUNT_LOW_QUALITY = 320;
const RAIN_SPREAD_X = 210;
const RAIN_SPREAD_Z = 170;
const RAIN_TOP_Y = 56;

// Pre-allocated scratch targets for zero-GC smooth lighting transitions
const TARGET_BG_COLOR = new THREE.Color();
const TARGET_FOG_COLOR = new THREE.Color();
const TARGET_HEMI_SKY = new THREE.Color();
const TARGET_HEMI_GROUND = new THREE.Color();
const TARGET_AMBIENT_COLOR = new THREE.Color();
const TARGET_SUN_COLOR = new THREE.Color();

function seedRainBuffer(
  arr: Float32Array,
  count: number,
  config: StadiumConfig,
  params: BowlGeometryParams
) {
  for (let i = 0; i < count; i++) {
    const rx = (Math.random() - 0.5) * RAIN_SPREAD_X;
    const rz = (Math.random() - 0.5) * RAIN_SPREAD_Z;
    let ry = Math.random() * RAIN_TOP_Y;
    const ceilingY = getPointRainCeilingY(rx, rz, config, params);
    if (ceilingY !== null && ry < ceilingY + 0.2) {
      ry = ceilingY + 1 + Math.random() * 14;
    }
    const idx = i * 3;
    arr[idx] = rx;
    arr[idx + 1] = ry;
    arr[idx + 2] = rz;
  }
}

function RainSystem({
  config,
  params,
  visible,
  isMobile,
  isLowQuality,
}: {
  config: StadiumConfig;
  params: BowlGeometryParams;
  visible: boolean;
  isMobile: boolean;
  isLowQuality: boolean;
}) {
  const { invalidate } = useThree();
  const activeCount = isLowQuality
    ? RAIN_COUNT_LOW_QUALITY
    : isMobile
      ? RAIN_COUNT_MOBILE
      : RAIN_COUNT;

  const rainTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createLinearGradient(0, 0, 0, 64);
      grad.addColorStop(0, 'rgba(200, 225, 255, 0)');
      grad.addColorStop(0.35, 'rgba(215, 235, 255, 0.7)');
      grad.addColorStop(0.8, 'rgba(235, 245, 255, 0.95)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(6, 0, 4, 64);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);

  // Pre-allocate Float32Array, BufferAttribute & BufferGeometry ONCE for zero-GC animation
  const { geometry, positionArray, positionAttr } = useMemo(() => {
    const arr = new Float32Array(RAIN_COUNT * 3);
    const attr = new THREE.BufferAttribute(arr, 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', attr);
    return { geometry: geo, positionArray: arr, positionAttr: attr };
  }, []);

  useEffect(() => {
    geometry.setDrawRange(0, activeCount);
    seedRainBuffer(positionArray, activeCount, config, params);
    positionAttr.needsUpdate = true;
  }, [activeCount, config, geometry, params, positionArray, positionAttr]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useEffect(() => {
    return () => {
      rainTexture.dispose();
    };
  }, [rainTexture]);

  useEffect(() => {
    if (visible) invalidate();
  }, [visible, invalidate]);

  useFrame((_, rawDelta) => {
    if (!visible) return;
    const delta = Math.min(rawDelta, 0.05);
    const fallSpeed = 30 * delta;
    const windX = 2.4 * delta;
    const halfSpreadX = RAIN_SPREAD_X * 0.5;

    for (let i = 0; i < activeCount; i++) {
      const idx = i * 3;
      let x = positionArray[idx] + windX;
      let y = positionArray[idx + 1] - fallSpeed;
      let z = positionArray[idx + 2];

      if (x > halfSpreadX) x -= RAIN_SPREAD_X;

      const ceilingY = getPointRainCeilingY(x, z, config, params);
      const blockedByCover = ceilingY !== null && y <= ceilingY;

      if (y < 0 || blockedByCover) {
        x = (Math.random() - 0.5) * RAIN_SPREAD_X;
        z = (Math.random() - 0.5) * RAIN_SPREAD_Z;
        y = RAIN_TOP_Y - Math.random() * 6;
      }

      positionArray[idx] = x;
      positionArray[idx + 1] = y;
      positionArray[idx + 2] = z;
    }
    positionAttr.needsUpdate = true;
    invalidate();
  });

  return (
    <points
      geometry={geometry}
      visible={visible}
      frustumCulled={false}
      raycast={NOOP_RAYCAST}
    >
      <pointsMaterial
        map={rainTexture}
        color="#cbd5e1"
        size={1.06}
        transparent
        opacity={0.7}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

/**
 * Radial dark-blue stadium glow backdrop visible during 3D Top View isometric mode.
 */
function TopViewRadialBackdrop({ visible }: { visible: boolean }) {
  const glowTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(256, 256, 20, 256, 256, 256);
    grad.addColorStop(0, '#173873');
    grad.addColorStop(0.48, '#0c1f45');
    grad.addColorStop(0.85, '#050c1e');
    grad.addColorStop(1, '#030712');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, []);

  useEffect(() => {
    return () => glowTexture.dispose();
  }, [glowTexture]);

  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, -0.15, 0]}
      visible={visible}
      raycast={NOOP_RAYCAST}
    >
      <planeGeometry args={[480, 480]} />
      <meshBasicMaterial map={glowTexture} />
    </mesh>
  );
}

/**
 * Native Three.js Preetham atmospheric sky dome (avoids pulling @react-three/drei / three-stdlib).
 */
function ProceduralSky() {
  const sky = useMemo(() => {
    const obj = new ThreeSky();
    obj.scale.setScalar(450000);
    obj.raycast = NOOP_RAYCAST;
    const uniforms = obj.material.uniforms;
    if (uniforms.turbidity) uniforms.turbidity.value = 5.5;
    if (uniforms.rayleigh) uniforms.rayleigh.value = 0.95;
    if (uniforms.mieCoefficient) uniforms.mieCoefficient.value = 0.005;
    if (uniforms.mieDirectionalG) uniforms.mieDirectionalG.value = 0.8;
    if (uniforms.sunPosition) {
      (uniforms.sunPosition.value as THREE.Vector3).set(105, 42, 72);
    }
    return obj;
  }, []);

  useEffect(() => {
    return () => {
      sky.geometry.dispose();
      sky.material.dispose();
    };
  }, [sky]);

  return <primitive object={sky} />;
}

export function WeatherEnvironment({
  config: propConfig,
  isMobile = false,
  isLowQuality = false,
}: {
  config?: StadiumConfig;
  isMobile?: boolean;
  isLowQuality?: boolean;
}) {
  const { gl, invalidate } = useThree();
  const weather = useStadiumStore((s) => s.weather);
  const cameraViewMode = useStadiumStore((s) => s.cameraViewMode);
  const is3DModalOpen = useStadiumStore((s) => s.is3DModalOpen);
  const storeConfig = useStadiumStore((s) => s.config);
  const config = propConfig ?? storeConfig;
  const params = useMemo(() => getBowlGeometryParams(config), [config]);
  const shadowMapSize = isMobile ? 512 : 1024;
  const wasModalOpenRef = useRef(is3DModalOpen);
  const lightingTransitionRef = useRef(false);

  const enableSpotLights =
    !isMobile &&
    !isLowQuality &&
    cameraViewMode === 'seat' &&
    (weather === 'night' || weather === 'rain');

  const bgRef = useRef<THREE.Color | null>(null);
  const fogRef = useRef<THREE.Fog | null>(null);
  const hemiRef = useRef<THREE.HemisphereLight | null>(null);
  const ambientRef = useRef<THREE.AmbientLight | null>(null);
  const sunRef = useRef<THREE.DirectionalLight | null>(null);
  const spotRefs = useRef<(THREE.SpotLight | null)[]>([null, null]);

  const floodlightPositions = useMemo((): [number, number, number][] => {
    const towerY = Math.max(36, params.roofY + 11);
    const cx =
      config.shape === 'rectangular'
        ? params.rectEndOffset + params.maxOffset + 2
        : params.ovalStraightHalf + params.ovalEndRadiusX + params.maxOffset + 2;
    const cz =
      config.shape === 'rectangular'
        ? params.rectSideOffset + params.maxOffset + 2
        : params.ovalSideRadiusZ + params.maxOffset + 2;
    const scale = 0.78;
    return [
      [-cx * scale, towerY, -cz * scale],
      [cx * scale, towerY, -cz * scale],
      [-cx * scale, towerY, cz * scale],
      [cx * scale, towerY, cz * scale],
    ];
  }, [config.shape, params]);

  const targetLighting = useMemo(() => {
    if (cameraViewMode === 'top') {
      return {
        bgHex: '#040918',
        fogHex: '#040918',
        fogNear: 220,
        fogFar: 460,
        hemiSky: '#bae6fd',
        hemiGround: '#0f172a',
        hemiIntensity: 0.65,
        ambientColor: '#93c5fd',
        ambientIntensity: 0.35,
        sunColor: '#f8fafc',
        sunIntensity: 1.45,
        sunPos: [75, 115, 65] as [number, number, number],
        spotIntensity: 0,
      };
    }

    if (weather === 'day') {
      return {
        bgHex: '#87ceeb',
        fogHex: '#bae6fd',
        fogNear: 180,
        fogFar: 420,
        hemiSky: '#dbeafe',
        hemiGround: '#1e293b',
        hemiIntensity: 0.6,
        ambientColor: '#ffffff',
        ambientIntensity: 0,
        sunColor: '#fff8eb',
        sunIntensity: 1.5,
        sunPos: [105, 58, 72] as [number, number, number],
        spotIntensity: 0,
      };
    }

    if (weather === 'night') {
      return {
        bgHex: '#050814',
        fogHex: '#050814',
        fogNear: 120,
        fogFar: 320,
        hemiSky: '#1e293b',
        hemiGround: '#090d16',
        hemiIntensity: enableSpotLights ? 0.35 : 0.72,
        ambientColor: '#1e3a8a',
        ambientIntensity: enableSpotLights ? 0.22 : 0.38,
        sunColor: '#cbd5e1',
        sunIntensity: enableSpotLights ? 0.55 : 0.92,
        sunPos: [65, 85, 45] as [number, number, number],
        spotIntensity: 2.15,
      };
    }

    // 'rain'
    return {
      bgHex: '#1e293b',
      fogHex: '#1e293b',
      fogNear: 45,
      fogFar: 220,
      hemiSky: '#94a3b8',
      hemiGround: '#0f172a',
      hemiIntensity: enableSpotLights ? 0.45 : 0.65,
      ambientColor: '#64748b',
      ambientIntensity: enableSpotLights ? 0.16 : 0.28,
      sunColor: '#cbd5e1',
      sunIntensity: enableSpotLights ? 0.5 : 0.75,
      sunPos: [75, 72, 48] as [number, number, number],
      spotIntensity: 0.8,
    };
  }, [cameraViewMode, weather, enableSpotLights]);

  // Snap lighting on warm-up / instant open, mark smooth transition on in-modal toggles, and update shadow map on demand
  useEffect(() => {
    const justOpened = !wasModalOpenRef.current && is3DModalOpen;
    wasModalOpenRef.current = is3DModalOpen;

    if (!is3DModalOpen || justOpened) {
      if (bgRef.current) bgRef.current.set(targetLighting.bgHex);
      if (fogRef.current) {
        fogRef.current.color.set(targetLighting.fogHex);
        fogRef.current.near = targetLighting.fogNear;
        fogRef.current.far = targetLighting.fogFar;
      }
      if (hemiRef.current) {
        hemiRef.current.color.set(targetLighting.hemiSky);
        hemiRef.current.groundColor.set(targetLighting.hemiGround);
        hemiRef.current.intensity = targetLighting.hemiIntensity;
      }
      if (ambientRef.current) {
        ambientRef.current.color.set(targetLighting.ambientColor);
        ambientRef.current.intensity = targetLighting.ambientIntensity;
      }
      if (sunRef.current) {
        sunRef.current.color.set(targetLighting.sunColor);
        sunRef.current.intensity = targetLighting.sunIntensity;
      }
      for (let i = 0; i < 2; i++) {
        const spot = spotRefs.current[i];
        if (spot) spot.intensity = targetLighting.spotIntensity;
      }
      lightingTransitionRef.current = false;
    } else {
      lightingTransitionRef.current = true;
    }

    gl.shadowMap.enabled = !isLowQuality;
    gl.shadowMap.autoUpdate = false;
    if (sunRef.current) {
      sunRef.current.position.set(...targetLighting.sunPos);
      sunRef.current.updateMatrixWorld();
    }
    if (!isLowQuality) {
      gl.shadowMap.needsUpdate = true;
    }
    invalidate();
    const rafId = window.requestAnimationFrame(() => {
      if (!isLowQuality) gl.shadowMap.needsUpdate = true;
      invalidate();
    });
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [
    gl,
    invalidate,
    is3DModalOpen,
    isLowQuality,
    enableSpotLights,
    config,
    weather,
    cameraViewMode,
    shadowMapSize,
    targetLighting,
  ]);

  useFrame((_, rawDelta) => {
    if (!is3DModalOpen || !lightingTransitionRef.current) return;
    const delta = Math.min(rawDelta, 0.1);
    const alpha = 1 - Math.exp(-delta * 6.5);

    if (bgRef.current) {
      TARGET_BG_COLOR.set(targetLighting.bgHex);
      bgRef.current.lerp(TARGET_BG_COLOR, alpha);
    }
    if (fogRef.current) {
      TARGET_FOG_COLOR.set(targetLighting.fogHex);
      fogRef.current.color.lerp(TARGET_FOG_COLOR, alpha);
      fogRef.current.near = THREE.MathUtils.lerp(
        fogRef.current.near,
        targetLighting.fogNear,
        alpha
      );
      fogRef.current.far = THREE.MathUtils.lerp(
        fogRef.current.far,
        targetLighting.fogFar,
        alpha
      );
    }
    if (hemiRef.current) {
      TARGET_HEMI_SKY.set(targetLighting.hemiSky);
      TARGET_HEMI_GROUND.set(targetLighting.hemiGround);
      hemiRef.current.color.lerp(TARGET_HEMI_SKY, alpha);
      hemiRef.current.groundColor.lerp(TARGET_HEMI_GROUND, alpha);
      hemiRef.current.intensity = THREE.MathUtils.lerp(
        hemiRef.current.intensity,
        targetLighting.hemiIntensity,
        alpha
      );
    }
    if (ambientRef.current) {
      TARGET_AMBIENT_COLOR.set(targetLighting.ambientColor);
      ambientRef.current.color.lerp(TARGET_AMBIENT_COLOR, alpha);
      ambientRef.current.intensity = THREE.MathUtils.lerp(
        ambientRef.current.intensity,
        targetLighting.ambientIntensity,
        alpha
      );
    }
    if (sunRef.current) {
      TARGET_SUN_COLOR.set(targetLighting.sunColor);
      sunRef.current.color.lerp(TARGET_SUN_COLOR, alpha);
      sunRef.current.intensity = THREE.MathUtils.lerp(
        sunRef.current.intensity,
        targetLighting.sunIntensity,
        alpha
      );
    }
    for (let i = 0; i < 2; i++) {
      const spot = spotRefs.current[i];
      if (spot) {
        spot.intensity = THREE.MathUtils.lerp(
          spot.intensity,
          targetLighting.spotIntensity,
          alpha
        );
      }
    }

    const sunDone =
      !sunRef.current ||
      Math.abs(sunRef.current.intensity - targetLighting.sunIntensity) < 0.005;
    const bgDone =
      !bgRef.current ||
      (Math.abs(bgRef.current.r - TARGET_BG_COLOR.r) < 0.004 &&
        Math.abs(bgRef.current.g - TARGET_BG_COLOR.g) < 0.004 &&
        Math.abs(bgRef.current.b - TARGET_BG_COLOR.b) < 0.004);
    if (sunDone && bgDone) {
      lightingTransitionRef.current = false;
    } else {
      invalidate();
    }
  });

  const showFloodlights =
    cameraViewMode === 'seat' && (weather === 'night' || weather === 'rain');
  const isNight = weather === 'night';

  void HALF_PITCH_X;
  void HALF_PITCH_Z;

  return (
    <>
      <color ref={bgRef} attach="background" args={[targetLighting.bgHex]} />
      <fog
        ref={fogRef}
        attach="fog"
        args={[targetLighting.fogHex, targetLighting.fogNear, targetLighting.fogFar]}
      />

      <ambientLight
        ref={ambientRef}
        intensity={targetLighting.ambientIntensity}
        color={targetLighting.ambientColor}
      />
      <hemisphereLight
        ref={hemiRef}
        args={[
          targetLighting.hemiSky,
          targetLighting.hemiGround,
          targetLighting.hemiIntensity,
        ]}
      />
      <directionalLight
        key={shadowMapSize}
        ref={sunRef}
        position={targetLighting.sunPos}
        intensity={targetLighting.sunIntensity}
        color={targetLighting.sunColor}
        castShadow={!isLowQuality}
        shadow-mapSize-width={shadowMapSize}
        shadow-mapSize-height={shadowMapSize}
        shadow-camera-near={10}
        shadow-camera-far={340}
        shadow-camera-left={-130}
        shadow-camera-right={130}
        shadow-camera-top={130}
        shadow-camera-bottom={-130}
        shadow-radius={3}
        shadow-bias={-0.0005}
      />

      <TopViewRadialBackdrop visible={cameraViewMode === 'top'} />

      {cameraViewMode === 'seat' && weather === 'day' && <ProceduralSky />}

      {/* 4 Floodlight Towers; only 2 diagonal spotLights mounted during desktop Night/Rain so day/mobile shaders skip local light loops */}
      {floodlightPositions.map(([x, y, z], idx) => {
        const yaw = Math.atan2(-x, -z);
        const pitch = Math.atan2(y, Math.hypot(x, z));
        const spotSlot = idx === 0 ? 0 : idx === 3 ? 1 : -1;
        return (
          <group key={idx} visible={showFloodlights}>
            <mesh position={[x, y / 2, z]} raycast={NOOP_RAYCAST}>
              <cylinderGeometry args={[0.35, 0.7, y, 8]} />
              <meshLambertMaterial color="#334155" />
            </mesh>
            <group position={[x, y, z]} rotation={[0, yaw, 0]}>
              <mesh rotation={[pitch, 0, 0]} raycast={NOOP_RAYCAST}>
                <boxGeometry args={[4.8, 2.2, 0.5]} />
                <meshBasicMaterial
                  color={isNight ? [2.1, 2.2, 2.5] : [1.18, 1.26, 1.42]}
                  toneMapped={false}
                />
              </mesh>
            </group>
            {enableSpotLights && spotSlot >= 0 && (
              <spotLight
                ref={(el) => {
                  spotRefs.current[spotSlot] = el;
                }}
                position={[x, y, z]}
                angle={0.82}
                penumbra={0.55}
                intensity={targetLighting.spotIntensity}
                distance={280}
                decay={0}
                color={isNight ? '#f8fafc' : '#cbd5e1'}
              />
            )}
          </group>
        );
      })}

      <RainSystem
        config={config}
        params={params}
        visible={is3DModalOpen && cameraViewMode === 'seat' && weather === 'rain'}
        isMobile={isMobile}
        isLowQuality={isLowQuality}
      />
    </>
  );
}
