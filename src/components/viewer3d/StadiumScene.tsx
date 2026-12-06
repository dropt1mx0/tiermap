import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { getVenueDisplayName, useI18n } from '../../i18n';
import { useStadiumStore } from '../../store/useStadiumStore';
import type { BowlGeometryParams, SeatData, StadiumConfig } from '../../types/stadium';
import {
  buildBowlPerimeterPoints,
  getBowlGeometryParams,
  getClosedBowlAisleSamples,
  HALF_PITCH_X,
  HALF_PITCH_Z,
  PITCH_LENGTH,
  PITCH_WIDTH,
  RAILING_HEIGHT,
  STEP_DEPTH,
} from '../../utils/stadiumGenerator';
import { FirstPersonCamera } from './FirstPersonCamera';
import { WeatherEnvironment } from './WeatherEnvironment';
import { clearSeatHover, emitSeatHover } from '../../utils/hoverBus';

const COLOR_FREE = new THREE.Color('#1d4ed8');
const COLOR_OCCUPIED = new THREE.Color('#475569');
const COLOR_SELECTED = new THREE.Color('#eab308');
const COLOR_HOVERED = new THREE.Color('#fde047');
const COLOR_SECTION_HIGHLIGHT = new THREE.Color('#38bdf8');

const JUMP_RADIUS_METERS = 15;
const NOOP_RAYCAST = () => null;
const MAX_SECTION_BATCH_SEATS = 2500;
const SEAT_MATRIX_DUMMY = new THREE.Object3D();

function createTileNoisePattern(
  targetCtx: CanvasRenderingContext2D,
  size = 128
): CanvasPattern | null {
  const tile = document.createElement('canvas');
  tile.width = size;
  tile.height = size;
  const tctx = tile.getContext('2d');
  if (!tctx) return null;

  const img = tctx.createImageData(size, size);
  const data = img.data;
  let seed = 133791;
  for (let p = 0; p < data.length; p += 4) {
    seed = (seed * 1664525 + 1013904223) | 0;
    const bright = ((seed >>> 24) & 0xff) > 127;
    data[p] = bright ? 255 : 0;
    data[p + 1] = bright ? 255 : 0;
    data[p + 2] = bright ? 255 : 0;
    data[p + 3] = ((seed >>> 20) & 0x0f) + 4;
  }
  tctx.putImageData(img, 0, 0);
  return targetCtx.createPattern(tile, 'repeat');
}

function createPitchTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 682;
  const ctx = canvas.getContext('2d')!;

  const worldW = PITCH_LENGTH;
  const worldH = PITCH_WIDTH;
  const pxPerMeterX = canvas.width / worldW;
  const pxPerMeterY = canvas.height / worldH;

  const toX = (mx: number) => (mx + worldW / 2) * pxPerMeterX;
  const toY = (mz: number) => (mz + worldH / 2) * pxPerMeterY;

  ctx.fillStyle = '#174f29';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Soft natural mowing stripes with subtle contrast
  const stripeCount = 18;
  const stripeW = PITCH_LENGTH / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    const x0 = toX(-HALF_PITCH_X + i * stripeW);
    const x1 = toX(-HALF_PITCH_X + (i + 1) * stripeW);
    ctx.fillStyle = i % 2 === 0 ? '#1b5d31' : '#1f6737';
    ctx.fillRect(x0, 0, x1 - x0 + 1, canvas.height);
  }

  ctx.fillStyle = 'rgba(255, 255, 255, 0.012)';
  for (let r = 0; r < 12; r += 2) {
    const y0 = toY(-HALF_PITCH_Z + r * (PITCH_WIDTH / 12));
    ctx.fillRect(0, y0, canvas.width, (PITCH_WIDTH / 12) * pxPerMeterY);
  }

  // Fast tiled micro-noise pattern (~42x faster CPU startup vs full-canvas per-pixel loop)
  const grassNoisePattern = createTileNoisePattern(ctx, 128);
  if (grassNoisePattern) {
    ctx.fillStyle = grassNoisePattern;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  ctx.strokeStyle = 'rgba(241, 245, 249, 0.88)';
  ctx.fillStyle = 'rgba(241, 245, 249, 0.88)';
  const lw = Math.max(2, 0.14 * pxPerMeterX);
  ctx.lineWidth = lw;

  ctx.strokeRect(
    lw * 0.5,
    lw * 0.5,
    canvas.width - lw,
    canvas.height - lw
  );

  ctx.beginPath();
  ctx.moveTo(toX(0), toY(-HALF_PITCH_Z));
  ctx.lineTo(toX(0), toY(HALF_PITCH_Z));
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(toX(0), toY(0), 9.15 * pxPerMeterX, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(toX(0), toY(0), 0.35 * pxPerMeterX, 0, Math.PI * 2);
  ctx.fill();

  for (const dir of [-1, 1]) {
    const goalLineX = dir * HALF_PITCH_X;
    const penBoxX = dir === -1 ? goalLineX : goalLineX - 16.5;
    ctx.strokeRect(
      toX(penBoxX),
      toY(-20.16),
      16.5 * pxPerMeterX,
      40.32 * pxPerMeterY
    );

    const sixBoxX = dir === -1 ? goalLineX : goalLineX - 5.5;
    ctx.strokeRect(
      toX(sixBoxX),
      toY(-9.16),
      5.5 * pxPerMeterX,
      18.32 * pxPerMeterY
    );

    const spotX = goalLineX - dir * 11;
    ctx.beginPath();
    ctx.arc(toX(spotX), toY(0), 0.25 * pxPerMeterX, 0, Math.PI * 2);
    ctx.fill();

    const arcRadius = 9.15 * pxPerMeterX;
    const halfAngle = Math.acos(5.5 / 9.15);
    ctx.beginPath();
    if (dir === -1) {
      ctx.arc(toX(spotX), toY(0), arcRadius, -halfAngle, halfAngle);
    } else {
      ctx.arc(
        toX(spotX),
        toY(0),
        arcRadius,
        Math.PI - halfAngle,
        Math.PI + halfAngle
      );
    }
    ctx.stroke();
  }

  const cornerR = 1.0 * pxPerMeterX;
  const corners: [number, number, number, number][] = [
    [-HALF_PITCH_X, -HALF_PITCH_Z, 0, Math.PI / 2],
    [HALF_PITCH_X, -HALF_PITCH_Z, Math.PI / 2, Math.PI],
    [HALF_PITCH_X, HALF_PITCH_Z, Math.PI, Math.PI * 1.5],
    [-HALF_PITCH_X, HALF_PITCH_Z, Math.PI * 1.5, Math.PI * 2],
  ];
  for (const [cx, cz, a0, a1] of corners) {
    ctx.beginPath();
    ctx.arc(toX(cx), toY(cz), cornerR, a0, a1);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Neutral, repeatable concrete grain/joint mask under the graphite PBR material.
 */
function createConcreteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 0, 512, 512);

  let seed = 24681357;
  for (let i = 0; i < 6500; i++) {
    seed = (seed * 1664525 + 1013904223) | 0;
    const x = ((seed >>> 0) / 0x100000000) * 512;
    seed = (seed * 1664525 + 1013904223) | 0;
    const y = ((seed >>> 0) / 0x100000000) * 512;
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.16)';
    ctx.fillRect(x, y, 2, 2);
  }

  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = 2;
  for (let y = 0; y < 512; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createOutZoneTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#164d28';
  ctx.fillRect(0, 0, 256, 256);

  const imgData = ctx.getImageData(0, 0, 256, 256);
  const data = imgData.data;
  let seed = 918273;
  for (let p = 0; p < data.length; p += 4) {
    seed = (seed * 1664525 + 1013904223) | 0;
    const jitter = ((seed >>> 24) & 0xff) / 255 - 0.5;
    const dG = Math.round(jitter * 14);
    const dRB = Math.round(jitter * 8);
    data[p] = Math.max(0, Math.min(255, data[p] + dRB));
    data[p + 1] = Math.max(0, Math.min(255, data[p + 1] + dG));
    data[p + 2] = Math.max(0, Math.min(255, data[p + 2] + dRB));
  }
  ctx.putImageData(imgData, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createLedBoardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#09090b';
  ctx.fillRect(0, 0, 1024, 128);

  const panels = [
    { bg: '#111113', accent: '#2563eb', text: 'TIERMAP' },
    { bg: '#09090b', accent: '#3b82f6', text: 'VENUE ENGINE' },
    { bg: '#111113', accent: '#2563eb', text: 'SECTOR PREVIEW' },
    { bg: '#09090b', accent: '#52525b', text: '3D ARENA VIEW' },
  ];

  const pw = 1024 / panels.length;
  panels.forEach((p, idx) => {
    const x0 = idx * pw;
    ctx.fillStyle = p.bg;
    ctx.fillRect(x0 + 2, 6, pw - 4, 116);

    ctx.fillStyle = p.accent;
    ctx.fillRect(x0 + 2, 6, 8, 116);
    ctx.fillRect(x0 + 2, 116, pw - 4, 6);

    ctx.fillStyle = '#f4f4f5';
    ctx.font = 'bold 21px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.text, x0 + pw / 2 + 4, 62);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(3, 1);
  tex.needsUpdate = true;
  return tex;
}

function createVipWindowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 128);

  const bays = 4;
  const bw = 512 / bays;
  for (let i = 0; i < bays; i++) {
    const x0 = i * bw;
    const grad = ctx.createLinearGradient(0, 12, 0, 116);
    grad.addColorStop(0, '#fef08a');
    grad.addColorStop(0.35, '#fb923c');
    grad.addColorStop(0.85, '#b45309');
    grad.addColorStop(1, '#451a03');
    ctx.fillStyle = grad;
    ctx.fillRect(x0 + 6, 12, bw - 12, 104);

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x0 + bw * 0.5 - 2, 12, 4, 104);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createScoreboardTexture(
  venueName: string,
  homeLabel: string,
  awayLabel: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 256);
  grad.addColorStop(0, '#070d1c');
  grad.addColorStop(1, '#111c36');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = '#2563eb';
  ctx.lineWidth = 4;
  ctx.strokeRect(7, 7, 498, 242);

  ctx.fillStyle = '#a1a1aa';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`TIERMAP • ${venueName.toUpperCase()}`, 256, 36, 460);

  ctx.fillStyle = '#18181b';
  ctx.fillRect(35, 65, 145, 115);
  ctx.strokeStyle = '#3f3f46';
  ctx.lineWidth = 2;
  ctx.strokeRect(35, 65, 145, 115);
  ctx.fillStyle = '#f4f4f5';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(homeLabel, 107, 100, 130);
  ctx.font = 'bold 54px sans-serif';
  ctx.fillText('2', 107, 157);

  ctx.fillStyle = '#09090b';
  ctx.fillRect(195, 78, 122, 90);
  ctx.strokeStyle = '#2563eb';
  ctx.lineWidth = 2;
  ctx.strokeRect(195, 78, 122, 90);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 32px monospace';
  ctx.fillText('64:18', 256, 122);
  ctx.fillStyle = '#a1a1aa';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText('SECTOR PREVIEW', 256, 152, 110);

  ctx.fillStyle = '#18181b';
  ctx.fillRect(332, 65, 145, 115);
  ctx.strokeStyle = '#3f3f46';
  ctx.lineWidth = 2;
  ctx.strokeRect(332, 65, 145, 115);
  ctx.fillStyle = '#f4f4f5';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(awayLabel, 404, 100, 130);
  ctx.font = 'bold 54px sans-serif';
  ctx.fillText('1', 404, 157);

  ctx.fillStyle = '#a1a1aa';
  ctx.font = '12px sans-serif';
  ctx.fillText('TIERMAP • VENUE ENGINE • SECTOR PREVIEW', 256, 222);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createGoalNetTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 64, 64);
  ctx.strokeStyle = 'rgba(241, 245, 249, 0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(64, 64);
  ctx.moveTo(64, 0);
  ctx.lineTo(0, 64);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 6);
  tex.needsUpdate = true;
  return tex;
}

function createRunningTrackTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#9a3412';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle tartan rubber grain without harsh pattern artifacts
  const imgData = ctx.getImageData(0, 0, 512, 512);
  const data = imgData.data;
  let seed = 445566;
  for (let p = 0; p < data.length; p += 4) {
    seed = (seed * 1664525 + 1013904223) | 0;
    const j = Math.round((((seed >>> 24) & 0xff) / 255 - 0.5) * 14);
    data[p] = Math.max(0, Math.min(255, data[p] + j));
    data[p + 1] = Math.max(0, Math.min(255, data[p + 1] + Math.round(j * 0.6)));
    data[p + 2] = Math.max(0, Math.min(255, data[p + 2] + Math.round(j * 0.4)));
  }
  ctx.putImageData(imgData, 0, 0);

  // 8 running lanes (9 crisp lane lines from inner curb y=4 to outer curb y=508)
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.82)';
  ctx.lineWidth = 3;
  const laneCount = 8;
  const pad = 6;
  const span = 512 - pad * 2;
  for (let i = 0; i <= laneCount; i++) {
    const y = pad + (i / laneCount) * span;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

interface BoxFaceMask {
  top?: boolean;
  front?: boolean;
  back?: boolean;
  left?: boolean;
  right?: boolean;
}

function createSelectiveBoxGeometry(
  width: number,
  height: number,
  depth: number,
  faces: BoxFaceMask
): THREE.BufferGeometry {
  const hw = width * 0.5;
  const hh = height * 0.5;
  const hd = depth * 0.5;
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];

  const pushFace = (
    p0: [number, number, number],
    p1: [number, number, number],
    p2: [number, number, number],
    p3: [number, number, number],
    n: [number, number, number]
  ) => {
    positions.push(...p0, ...p1, ...p2, ...p0, ...p2, ...p3);
    for (let k = 0; k < 6; k++) normals.push(...n);
    uvs.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1);
  };

  if (faces.top) {
    pushFace([-hw, hh, hd], [hw, hh, hd], [hw, hh, -hd], [-hw, hh, -hd], [0, 1, 0]);
  }
  if (faces.front) {
    pushFace([-hw, -hh, hd], [hw, -hh, hd], [hw, hh, hd], [-hw, hh, hd], [0, 0, 1]);
  }
  if (faces.back) {
    pushFace([hw, -hh, -hd], [-hw, -hh, -hd], [-hw, hh, -hd], [hw, hh, -hd], [0, 0, -1]);
  }
  if (faces.left) {
    pushFace([-hw, -hh, -hd], [-hw, -hh, hd], [-hw, hh, hd], [-hw, hh, -hd], [-1, 0, 0]);
  }
  if (faces.right) {
    pushFace([hw, -hh, hd], [hw, -hh, -hd], [hw, hh, -hd], [hw, hh, hd], [1, 0, 0]);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  return geo;
}

/**
 * Ultra-light composite seat geometry: exactly 24 triangles total
 * (6-tri 3-sided pedestal + 8-tri seat pan + 10-tri backrest) via mergeGeometries.
 */
function createSeatGeometry(): THREE.BufferGeometry {
  const indexedLeg = new THREE.CylinderGeometry(0.075, 0.095, 0.35, 3, 1, true);
  const leg = indexedLeg.toNonIndexed();
  indexedLeg.dispose();
  leg.translate(0, 0.165, -0.02);

  const pan = createSelectiveBoxGeometry(0.42, 0.08, 0.36, {
    top: true,
    front: true,
    left: true,
    right: true,
  });
  pan.rotateX(-0.04);
  pan.translate(0, 0.36, 0.05);

  const backrest = createSelectiveBoxGeometry(0.42, 0.46, 0.075, {
    front: true,
    back: true,
    top: true,
    left: true,
    right: true,
  });
  backrest.rotateX(-0.18);
  backrest.translate(0, 0.57, -0.14);

  const merged = mergeGeometries([leg, pan, backrest], false);
  leg.dispose();
  pan.dispose();
  backrest.dispose();

  if (!merged) {
    const fallback = new THREE.BoxGeometry(0.42, 0.72, 0.42);
    fallback.translate(0, 0.36, 0);
    return fallback;
  }
  return merged;
}

function buildTierProfile(
  rows: number,
  startOffset: number,
  baseY: number,
  stepHeight: number,
  isUpperTier: boolean
): [number, number][] {
  const pts: [number, number][] = [];
  const bottomFrontY = isUpperTier ? baseY - 0.65 : 0;
  pts.push([startOffset, bottomFrontY]);
  pts.push([startOffset, baseY]);

  for (let r = 0; r < rows; r++) {
    const o0 = startOffset + r * STEP_DEPTH;
    const o1 = o0 + STEP_DEPTH;
    const y = baseY + r * stepHeight;
    if (r > 0) {
      pts.push([o0, y]);
    }
    pts.push([o1, y]);
  }

  const endOffset = startOffset + rows * STEP_DEPTH;
  const topY = baseY + rows * stepHeight;
  pts.push([endOffset, topY]);
  pts.push([endOffset, isUpperTier ? baseY - 0.65 : 0]);
  return pts;
}

function appendQuad(
  out: number[],
  p0: [number, number, number],
  p1: [number, number, number],
  p2: [number, number, number],
  p3: [number, number, number],
  uvOut?: number[],
  uvScaleU = 1,
  uvScaleV = 1
) {
  out.push(
    p0[0], p0[1], p0[2],
    p1[0], p1[1], p1[2],
    p2[0], p2[1], p2[2],
    p0[0], p0[1], p0[2],
    p2[0], p2[1], p2[2],
    p3[0], p3[1], p3[2]
  );
  if (uvOut) {
    uvOut.push(
      0, 0,
      uvScaleU, 0,
      uvScaleU, uvScaleV,
      0, 0,
      uvScaleU, uvScaleV,
      0, uvScaleV
    );
  }
}

function appendBeam(
  out: number[],
  a: [number, number, number],
  b: [number, number, number],
  halfThickness: number
) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const dz = b[2] - a[2];
  const len = Math.hypot(dx, dy, dz);
  if (len < 0.001) return;

  const ax = dx / len;
  const ay = dy / len;
  const az = dz / len;
  const up: [number, number, number] = Math.abs(ay) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  let ux = ay * up[2] - az * up[1];
  let uy = az * up[0] - ax * up[2];
  let uz = ax * up[1] - ay * up[0];
  const uLen = Math.hypot(ux, uy, uz) || 1;
  ux = (ux / uLen) * halfThickness;
  uy = (uy / uLen) * halfThickness;
  uz = (uz / uLen) * halfThickness;

  const vx = ay * uz - az * uy;
  const vy = az * ux - ax * uz;
  const vz = ax * uy - ay * ux;

  const p00: [number, number, number] = [a[0] - ux - vx, a[1] - uy - vy, a[2] - uz - vz];
  const p10: [number, number, number] = [a[0] + ux - vx, a[1] + uy - vy, a[2] + uz - vz];
  const p11: [number, number, number] = [a[0] + ux + vx, a[1] + uy + vy, a[2] + uz + vz];
  const p01: [number, number, number] = [a[0] - ux + vx, a[1] - uy + vy, a[2] - uz + vz];

  const q00: [number, number, number] = [b[0] - ux - vx, b[1] - uy - vy, b[2] - uz - vz];
  const q10: [number, number, number] = [b[0] + ux - vx, b[1] + uy - vy, b[2] + uz - vz];
  const q11: [number, number, number] = [b[0] + ux + vx, b[1] + uy + vy, b[2] + uz + vz];
  const q01: [number, number, number] = [b[0] - ux + vx, b[1] - uy + vy, b[2] - uz + vz];

  appendQuad(out, p00, q00, q10, p10);
  appendQuad(out, p10, q10, q11, p11);
  appendQuad(out, p11, q11, q01, p01);
  appendQuad(out, p01, q01, q00, p00);
}

function appendStairAisleWithHandrail(
  aisleOut: number[],
  railOut: number[],
  cx: number,
  cz: number,
  nx: number,
  nz: number,
  rows: number,
  startOffset: number,
  baseY: number,
  stepHeight: number
) {
  const tx = -nz;
  const tz = nx;
  const hw = 0.44;

  for (let r = 0; r < rows; r++) {
    const o0 = startOffset + r * STEP_DEPTH;
    const o1 = o0 + STEP_DEPTH;
    const y = baseY + r * stepHeight + 0.025;
    const prevY = r === 0 ? baseY + 0.025 : baseY + (r - 1) * stepHeight + 0.025;

    if (r > 0) {
      appendQuad(
        aisleOut,
        [cx + nx * o0 - tx * hw, prevY, cz + nz * o0 - tz * hw],
        [cx + nx * o0 + tx * hw, prevY, cz + nz * o0 + tz * hw],
        [cx + nx * o0 + tx * hw, y, cz + nz * o0 + tz * hw],
        [cx + nx * o0 - tx * hw, y, cz + nz * o0 - tz * hw]
      );
    }
    appendQuad(
      aisleOut,
      [cx + nx * o0 - tx * hw, y, cz + nz * o0 - tz * hw],
      [cx + nx * o0 + tx * hw, y, cz + nz * o0 + tz * hw],
      [cx + nx * o1 + tx * hw, y, cz + nz * o1 + tz * hw],
      [cx + nx * o1 - tx * hw, y, cz + nz * o1 - tz * hw]
    );

    // Thin metallic stanchion posts every 4 rows along center of stairway
    if (r % 4 === 0 || r === rows - 1) {
      const px = cx + nx * (o0 + STEP_DEPTH * 0.5);
      const pz = cz + nz * (o0 + STEP_DEPTH * 0.5);
      appendBeam(railOut, [px, y, pz], [px, y + 0.85, pz], 0.02);
    }
  }

  // Sloped top metallic handrail running along the entire stairway
  const oStart = startOffset + STEP_DEPTH * 0.5;
  const oEnd = startOffset + (rows - 0.5) * STEP_DEPTH;
  const yStart = baseY + 0.88;
  const yEnd = baseY + (rows - 1) * stepHeight + 0.88;
  appendBeam(
    railOut,
    [cx + nx * oStart, yStart, cz + nz * oStart],
    [cx + nx * oEnd, yEnd, cz + nz * oEnd],
    0.024
  );
}

interface StadiumArchitectureMeshes {
  standsGeo: THREE.BufferGeometry;
  aislesGeo: THREE.BufferGeometry;
  aisleRailGeo: THREE.BufferGeometry;
  vipGlowGeo: THREE.BufferGeometry;
  roofGeo: THREE.BufferGeometry | null;
  roofTrussGeo: THREE.BufferGeometry | null;
  roofLightsGeo: THREE.BufferGeometry | null;
  railMetalGeo: THREE.BufferGeometry;
  railGlassGeo: THREE.BufferGeometry;
  outZoneGeo: THREE.BufferGeometry;
  trackGeo: THREE.BufferGeometry | null;
  cubeAnchors: [number, number, number][];
}

/**
 * Generates a single completely closed C1-continuous stadium bowl (zero corner gaps!)
 * for BOTH rounded-rectangular and oval modes.
 */
function buildStadiumArchitecture(
  config: StadiumConfig,
  params: BowlGeometryParams
): StadiumArchitectureMeshes {
  const standPositions: number[] = [];
  const standUvs: number[] = [];
  const aislePositions: number[] = [];
  const aisleRailPositions: number[] = [];
  const vipPositions: number[] = [];
  const vipUvs: number[] = [];
  const roofPositions: number[] = [];
  const trussPositions: number[] = [];
  const roofLightPositions: number[] = [];
  const railMetalPositions: number[] = [];
  const railGlassPositions: number[] = [];

  const tiers = config.tiers === 2 ? 2 : 1;
  const rows = Math.max(1, config.rowsPerTier);

  const tier1Profile = buildTierProfile(
    rows,
    0,
    params.tier1BaseY,
    params.stepHeight,
    false
  );
  const tier2Profile =
    tiers === 2
      ? buildTierProfile(
          rows,
          params.tier2StartOffset,
          params.tier2BaseY,
          params.stepHeight,
          true
        )
      : null;

  const roofProfile: [number, number][] = [
    [params.roofInnerOffset, params.roofY + 1.4],
    [params.roofOuterOffset, params.roofY],
    [params.roofOuterOffset, params.roofY - 0.45],
    [params.roofInnerOffset, params.roofY + 0.95],
  ];

  // Warm VIP skybox window band between Tier 1 and Tier 2 (prominent Skybox level on Modern European)
  const tier1EndOffset = rows * STEP_DEPTH;
  const tier1TopY = params.tier1BaseY + rows * params.stepHeight;
  const vipWindowProfile: [number, number][] = [
    [tier1EndOffset - 0.04, tier1TopY + 0.35],
    [tier1EndOffset - 0.04, tier1TopY + 0.35 + params.vipRibbonHeight],
  ];

  const makeRailProfiles = (offset: number, baseY: number) => {
    const glass: [number, number][] = [
      [offset, baseY + 0.06],
      [offset, baseY + RAILING_HEIGHT - 0.06],
      [offset + 0.025, baseY + RAILING_HEIGHT - 0.06],
      [offset + 0.025, baseY + 0.06],
    ];
    const bar: [number, number][] = [
      [offset - 0.02, baseY + RAILING_HEIGHT - 0.05],
      [offset - 0.02, baseY + RAILING_HEIGHT],
      [offset + 0.045, baseY + RAILING_HEIGHT],
      [offset + 0.045, baseY + RAILING_HEIGHT - 0.05],
    ];
    const baseShoe: [number, number][] = [
      [offset - 0.03, baseY],
      [offset - 0.03, baseY + 0.07],
      [offset + 0.05, baseY + 0.07],
      [offset + 0.05, baseY],
    ];
    return { glass, bar, baseShoe };
  };

  const r1 = makeRailProfiles(0.08, params.tier1BaseY);
  const r2 =
    tiers === 2
      ? makeRailProfiles(params.tier2StartOffset + 0.08, params.tier2BaseY)
      : null;

  const addPost = (
    x: number,
    y: number,
    z: number,
    h: number,
    out: number[]
  ) => {
    const w = 0.035;
    const y0 = y;
    const y1 = y + h;
    appendQuad(out, [x - w, y0, z + w], [x + w, y0, z + w], [x + w, y1, z + w], [x - w, y1, z + w]);
    appendQuad(out, [x + w, y0, z - w], [x - w, y0, z - w], [x - w, y1, z - w], [x + w, y1, z - w]);
    appendQuad(out, [x - w, y0, z - w], [x - w, y0, z + w], [x - w, y1, z + w], [x - w, y1, z - w]);
    appendQuad(out, [x + w, y0, z + w], [x + w, y0, z - w], [x + w, y1, z - w], [x + w, y1, z + w]);
  };

  // Unified closed-bowl sweep for BOTH rounded-rectangular & oval stadiums
  const samples = buildBowlPerimeterPoints(config.shape, params, 56);
  const n = samples.length;
  const roofMidOffset = (params.roofInnerOffset + params.roofOuterOffset) * 0.5;

  for (let i = 0; i < n; i++) {
    const a = samples[i];
    const b = samples[(i + 1) % n];

    const pushRingSegment = (
      out: number[],
      uvOut: number[] | undefined,
      profile: [number, number][],
      closed = true
    ) => {
      const segLen = Math.hypot(b.x - a.x, b.z - a.z);
      const uSpan = Math.max(0.5, segLen * 0.25);
      const limit = closed ? profile.length : profile.length - 1;
      for (let j = 0; j < limit; j++) {
        const [o0, y0] = profile[j];
        const [o1, y1] = profile[(j + 1) % profile.length];
        appendQuad(
          out,
          [a.x + a.nx * o0, y0, a.z + a.nz * o0],
          [b.x + b.nx * o0, y0, b.z + b.nz * o0],
          [b.x + b.nx * o1, y1, b.z + b.nz * o1],
          [a.x + a.nx * o1, y1, a.z + a.nz * o1],
          uvOut,
          uSpan,
          0.5
        );
      }
    };

    pushRingSegment(standPositions, standUvs, tier1Profile);
    pushRingSegment(vipPositions, vipUvs, vipWindowProfile, false);
    if (tier2Profile) pushRingSegment(standPositions, standUvs, tier2Profile);

    if (config.hasRoof) {
      pushRingSegment(roofPositions, undefined, roofProfile);

      // Continuous steel circumferential ring girders (inner + middle)
      appendBeam(
        trussPositions,
        [
          a.x + a.nx * (params.roofInnerOffset + 0.3),
          params.roofY + 0.18,
          a.z + a.nz * (params.roofInnerOffset + 0.3),
        ],
        [
          b.x + b.nx * (params.roofInnerOffset + 0.3),
          params.roofY + 0.18,
          b.z + b.nz * (params.roofInnerOffset + 0.3),
        ],
        0.085
      );
      appendBeam(
        trussPositions,
        [
          a.x + a.nx * roofMidOffset,
          params.roofY - 0.15,
          a.z + a.nz * roofMidOffset,
        ],
        [
          b.x + b.nx * roofMidOffset,
          params.roofY - 0.15,
          b.z + b.nz * roofMidOffset,
        ],
        0.075
      );

      // Radial lattice truss ribs & glowing floodlight rows along the canopy
      if (i % 8 === 0) {
        const pOutTop: [number, number, number] = [
          a.x + a.nx * (params.roofOuterOffset - 0.5),
          params.roofY - 0.45,
          a.z + a.nz * (params.roofOuterOffset - 0.5),
        ];
        const pInTop: [number, number, number] = [
          a.x + a.nx * params.roofInnerOffset,
          params.roofY + 0.95,
          a.z + a.nz * params.roofInnerOffset,
        ];
        const pInBot: [number, number, number] = [
          pInTop[0],
          pInTop[1] - 0.78,
          pInTop[2],
        ];
        const pMidTop: [number, number, number] = [
          (pInTop[0] + pOutTop[0]) * 0.5,
          (pInTop[1] + pOutTop[1]) * 0.5,
          (pInTop[2] + pOutTop[2]) * 0.5,
        ];
        const pOutBot: [number, number, number] = [
          pOutTop[0],
          pOutTop[1] - 1.28,
          pOutTop[2],
        ];

        appendBeam(trussPositions, [pOutTop[0], 0, pOutTop[2]], pOutTop, 0.22);
        appendBeam(trussPositions, pInBot, pOutBot, 0.08);
        appendBeam(trussPositions, pInTop, pInBot, 0.07);
        appendBeam(trussPositions, pOutTop, pOutBot, 0.08);
        appendBeam(trussPositions, pInBot, pMidTop, 0.055);
        appendBeam(trussPositions, pMidTop, pOutBot, 0.055);

        // Two rows of bright floodlight pods along each truss beam
        for (const [lx, ly, lz] of [
          [pInBot[0], pInBot[1] - 0.16, pInBot[2]],
          [
            (pInBot[0] + pOutBot[0]) * 0.5,
            (pInBot[1] + pOutBot[1]) * 0.5 - 0.14,
            (pInBot[2] + pOutBot[2]) * 0.5,
          ],
        ]) {
          const tx = -a.nz * 0.5;
          const tz = a.nx * 0.5;
          appendQuad(
            roofLightPositions,
            [lx - tx, ly, lz - tz],
            [lx + tx, ly, lz + tz],
            [lx + tx, ly + 0.22, lz + tz],
            [lx - tx, ly + 0.22, lz - tz]
          );
        }
      }
    }

    pushRingSegment(railGlassPositions, undefined, r1.glass);
    pushRingSegment(railMetalPositions, undefined, r1.bar);
    pushRingSegment(railMetalPositions, undefined, r1.baseShoe);
    if (r2) {
      pushRingSegment(railGlassPositions, undefined, r2.glass);
      pushRingSegment(railMetalPositions, undefined, r2.bar);
      pushRingSegment(railMetalPositions, undefined, r2.baseShoe);
    }

    if (i % 2 === 0) {
      addPost(
        a.x + a.nx * 0.08,
        params.tier1BaseY,
        a.z + a.nz * 0.08,
        RAILING_HEIGHT,
        railMetalPositions
      );
      if (r2) {
        addPost(
          a.x + a.nx * (params.tier2StartOffset + 0.08),
          params.tier2BaseY,
          a.z + a.nz * (params.tier2StartOffset + 0.08),
          RAILING_HEIGHT,
          railMetalPositions
        );
      }
    }
  }

  // White stairway aisles + thin metallic handrails between EVERY numbered section (101..114)
  const aisleSamples = getClosedBowlAisleSamples(config, params);
  for (const pt of aisleSamples) {
    appendStairAisleWithHandrail(
      aislePositions,
      aisleRailPositions,
      pt.x,
      pt.z,
      pt.nx,
      pt.nz,
      rows,
      0,
      params.tier1BaseY,
      params.stepHeight
    );
    if (tiers === 2) {
      appendStairAisleWithHandrail(
        aislePositions,
        aisleRailPositions,
        pt.x,
        pt.z,
        pt.nx,
        pt.nz,
        rows,
        params.tier2StartOffset,
        params.tier2BaseY,
        params.stepHeight
      );
    }
  }

  const toGeo = (arr: number[], uvs?: number[]) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
    if (uvs && uvs.length === (arr.length / 3) * 2 && uvs.length > 0) {
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    }
    geo.computeVertexNormals();
    return geo;
  };

  let trackGeo: THREE.BufferGeometry | null = null;
  const outZoneVerts: number[] = [];
  const outZoneUvs: number[] = [];

  const pushFanLoop = (pts: { x: number; z: number }[], yLevel: number) => {
    const kMax = pts.length;
    for (let i = 0; i < kMax; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % kMax];
      // Clockwise (NORTH->EAST->SOUTH->WEST): triangle (Origin, b, a) yields upward +Y normal
      outZoneVerts.push(0, yLevel, 0, b.x, yLevel, b.z, a.x, yLevel, a.z);
      outZoneUvs.push(0, 0, b.x / 10, b.z / 10, a.x / 10, a.z / 10);
    }
  };

  if (config.shape === 'oval') {
    const trackSamples = buildBowlPerimeterPoints('oval', params, 64);
    const trackVerts: number[] = [];
    const trackUvs: number[] = [];
    const trackWidth = params.trackWidth > 0 ? params.trackWidth : 9.76;
    const m = trackSamples.length;
    const innerPts: { x: number; z: number }[] = [];

    for (let i = 0; i < m; i++) {
      const a = trackSamples[i];
      const b = trackSamples[(i + 1) % m];
      const axIn = a.x - a.nx * trackWidth;
      const azIn = a.z - a.nz * trackWidth;
      const bxIn = b.x - b.nx * trackWidth;
      const bzIn = b.z - b.nz * trackWidth;
      innerPts.push({ x: axIn, z: azIn });

      // Strictly outside infield out-zone at y = 0.01m (no XZ overlap with turf!)
      trackVerts.push(axIn, 0.01, azIn, bxIn, 0.01, bzIn, b.x, 0.01, b.z);
      trackVerts.push(axIn, 0.01, azIn, b.x, 0.01, b.z, a.x, 0.01, a.z);

      const u0 = i / m;
      const u1 = (i + 1) / m;
      trackUvs.push(u0 * 14, 0, u1 * 14, 0, u1 * 14, 1);
      trackUvs.push(u0 * 14, 0, u1 * 14, 1, u0 * 14, 1);
    }
    trackGeo = new THREE.BufferGeometry();
    trackGeo.setAttribute('position', new THREE.Float32BufferAttribute(trackVerts, 3));
    trackGeo.setAttribute('uv', new THREE.Float32BufferAttribute(trackUvs, 2));
    trackGeo.computeVertexNormals();

    // Trim green out-zone strictly to inner track boundary at y = 0.015m
    pushFanLoop(innerPts, 0.015);
  } else {
    // Rectangular stadium: rounded 113 x 76m green out-zone strictly inside stands perimeter at y = 0.015m
    const halfOutX = Math.min(56.5, params.rectEndOffset - 0.35);
    const halfOutZ = Math.min(38.0, params.rectSideOffset - 0.35);
    const rOut = 4.0;
    const cx = halfOutX - rOut;
    const cz = halfOutZ - rOut;
    const rectPts: { x: number; z: number }[] = [];
    const arcSegs = 8;

    rectPts.push({ x: -cx, z: -halfOutZ }, { x: cx, z: -halfOutZ });
    for (let s = 1; s < arcSegs; s++) {
      const a = -Math.PI / 2 + (s / arcSegs) * (Math.PI / 2);
      rectPts.push({ x: cx + rOut * Math.cos(a), z: -cz + rOut * Math.sin(a) });
    }
    rectPts.push({ x: halfOutX, z: -cz }, { x: halfOutX, z: cz });
    for (let s = 1; s < arcSegs; s++) {
      const a = (s / arcSegs) * (Math.PI / 2);
      rectPts.push({ x: cx + rOut * Math.cos(a), z: cz + rOut * Math.sin(a) });
    }
    rectPts.push({ x: cx, z: halfOutZ }, { x: -cx, z: halfOutZ });
    for (let s = 1; s < arcSegs; s++) {
      const a = Math.PI / 2 + (s / arcSegs) * (Math.PI / 2);
      rectPts.push({ x: -cx + rOut * Math.cos(a), z: cz + rOut * Math.sin(a) });
    }
    rectPts.push({ x: -halfOutX, z: cz }, { x: -halfOutX, z: -cz });
    for (let s = 1; s < arcSegs; s++) {
      const a = Math.PI + (s / arcSegs) * (Math.PI / 2);
      rectPts.push({ x: -cx + rOut * Math.cos(a), z: -cz + rOut * Math.sin(a) });
    }
    pushFanLoop(rectPts, 0.015);
  }

  const outZoneGeo = toGeo(outZoneVerts, outZoneUvs);

  const cornerDirs: [number, number][] = [
    [-0.82, -0.57],
    [0.82, -0.57],
    [-0.82, 0.57],
    [0.82, 0.57],
  ];
  const cubeAnchors = cornerDirs.map(([dx, dz]) => {
    let best = samples[0];
    let bestDot = -Infinity;
    for (let k = 0; k < samples.length; k++) {
      const s = samples[k];
      const len = Math.hypot(s.x, s.z) || 1;
      const dot = (s.x / len) * dx + (s.z / len) * dz;
      if (dot > bestDot) {
        bestDot = dot;
        best = s;
      }
    }
    const offset = params.roofInnerOffset + 0.3;
    return [
      best.x + best.nx * offset,
      params.roofY + 0.18,
      best.z + best.nz * offset,
    ] as [number, number, number];
  });

  return {
    standsGeo: toGeo(standPositions, standUvs),
    aislesGeo: toGeo(aislePositions),
    aisleRailGeo: toGeo(aisleRailPositions),
    vipGlowGeo: toGeo(vipPositions, vipUvs),
    roofGeo: config.hasRoof ? toGeo(roofPositions) : null,
    roofTrussGeo: config.hasRoof ? toGeo(trussPositions) : null,
    roofLightsGeo: config.hasRoof ? toGeo(roofLightPositions) : null,
    railMetalGeo: toGeo(railMetalPositions),
    railGlassGeo: toGeo(railGlassPositions),
    outZoneGeo,
    trackGeo,
    cubeAnchors,
  };
}

function GoalFrame({
  xPos,
  direction,
  netTexture,
  castShadow,
}: {
  xPos: number;
  direction: 1 | -1;
  netTexture: THREE.CanvasTexture;
  castShadow: boolean;
}) {
  const depth = 2.1;
  const height = 2.44;
  const halfWidth = 3.66;
  const backX = xPos + direction * depth;

  return (
    <group>
      <mesh position={[xPos, height / 2, -halfWidth]} castShadow={castShadow} raycast={NOOP_RAYCAST}>
        <cylinderGeometry args={[0.06, 0.06, height, 10]} />
        <meshLambertMaterial color="#f8fafc" />
      </mesh>
      <mesh position={[xPos, height / 2, halfWidth]} castShadow={castShadow} raycast={NOOP_RAYCAST}>
        <cylinderGeometry args={[0.06, 0.06, height, 10]} />
        <meshLambertMaterial color="#f8fafc" />
      </mesh>
      <mesh position={[xPos, height, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow={castShadow} raycast={NOOP_RAYCAST}>
        <cylinderGeometry args={[0.06, 0.06, halfWidth * 2 + 0.12, 10]} />
        <meshLambertMaterial color="#f8fafc" />
      </mesh>
      <mesh position={[backX, height / 2, -halfWidth]} raycast={NOOP_RAYCAST}>
        <cylinderGeometry args={[0.035, 0.035, height, 6]} />
        <meshLambertMaterial color="#cbd5e1" />
      </mesh>
      <mesh position={[backX, height / 2, halfWidth]} raycast={NOOP_RAYCAST}>
        <cylinderGeometry args={[0.035, 0.035, height, 6]} />
        <meshLambertMaterial color="#cbd5e1" />
      </mesh>
      <mesh position={[backX, height / 2, 0]} rotation={[0, Math.PI / 2, 0]} raycast={NOOP_RAYCAST}>
        <planeGeometry args={[halfWidth * 2, height]} />
        <meshBasicMaterial
          map={netTexture}
          transparent
          opacity={0.72}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[(xPos + backX) / 2, height / 2, -halfWidth]} raycast={NOOP_RAYCAST}>
        <planeGeometry args={[depth, height]} />
        <meshBasicMaterial
          map={netTexture}
          transparent
          opacity={0.72}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[(xPos + backX) / 2, height / 2, halfWidth]} raycast={NOOP_RAYCAST}>
        <planeGeometry args={[depth, height]} />
        <meshBasicMaterial
          map={netTexture}
          transparent
          opacity={0.72}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[(xPos + backX) / 2, height, 0]} rotation={[Math.PI / 2, 0, 0]} raycast={NOOP_RAYCAST}>
        <planeGeometry args={[depth, halfWidth * 2]} />
        <meshBasicMaterial
          map={netTexture}
          transparent
          opacity={0.68}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

const CABLE_UP = new THREE.Vector3(0, 1, 0);

/**
 * 4-sided suspended stadium media cube (scoreboard + live clock) hanging over center field.
 */
function CenterMediaCube({
  y,
  cubeAnchors,
  hasRoof,
  scoreboardTexture,
  visible,
}: {
  y: number;
  cubeAnchors: [number, number, number][];
  hasRoof: boolean;
  scoreboardTexture: THREE.CanvasTexture;
  visible: boolean;
}) {
  const w = 10.6;
  const h = 4.8;
  const offset = w / 2 + 0.06;

  const cables = useMemo(() => {
    const corners: [number, number][] = [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ];
    return corners.map(([sx, sz], idx) => {
      const start = new THREE.Vector3(
        sx * (w * 0.48),
        h / 2 + 0.12,
        sz * (w * 0.48)
      );
      const anchor = cubeAnchors[idx];
      const end = hasRoof && anchor
        ? new THREE.Vector3(anchor[0], anchor[1] - y, anchor[2])
        : new THREE.Vector3(sx * 1.4, h / 2 + 2.5, sz * 1.4);
      const mid = start.clone().add(end).multiplyScalar(0.5);
      const delta = end.clone().sub(start);
      const len = delta.length();
      const quat = new THREE.Quaternion().setFromUnitVectors(
        CABLE_UP,
        delta.normalize()
      );
      return {
        pos: [mid.x, mid.y, mid.z] as [number, number, number],
        quat,
        len,
      };
    });
  }, [cubeAnchors, h, hasRoof, w, y]);

  return (
    <group position={[0, y, 0]} visible={visible}>
      {/* Core dark steel housing */}
      <mesh raycast={NOOP_RAYCAST}>
        <boxGeometry args={[w, h, w]} />
        <meshLambertMaterial color="#0f172a" />
      </mesh>

      {/* Top LED bezel ring */}
      <mesh position={[0, h / 2 + 0.14, 0]} raycast={NOOP_RAYCAST}>
        <boxGeometry args={[w + 0.45, 0.2, w + 0.45]} />
        <meshBasicMaterial color={[0.35, 1.35, 2.0]} toneMapped={false} />
      </mesh>

      {/* Dark acoustic underside fascia plate + subtle bottom perimeter amber trim bars */}
      <mesh position={[0, -h / 2 - 0.14, 0]} raycast={NOOP_RAYCAST}>
        <boxGeometry args={[w + 0.12, 0.26, w + 0.12]} />
        <meshLambertMaterial color="#090e17" />
      </mesh>
      {[
        { pos: [0, -h / 2 - 0.14, (w + 0.18) / 2] as [number, number, number], args: [w + 0.28, 0.12, 0.12] as [number, number, number] },
        { pos: [0, -h / 2 - 0.14, -(w + 0.18) / 2] as [number, number, number], args: [w + 0.28, 0.12, 0.12] as [number, number, number] },
        { pos: [(w + 0.18) / 2, -h / 2 - 0.14, 0] as [number, number, number], args: [0.12, 0.12, w + 0.28] as [number, number, number] },
        { pos: [-(w + 0.18) / 2, -h / 2 - 0.14, 0] as [number, number, number], args: [0.12, 0.12, w + 0.28] as [number, number, number] },
      ].map((bar, idx) => (
        <mesh key={idx} position={bar.pos} raycast={NOOP_RAYCAST}>
          <boxGeometry args={bar.args} />
          <meshBasicMaterial color={[1.45, 0.9, 0.2]} toneMapped={false} />
        </mesh>
      ))}

      {/* 4 outward-facing broadcast LED screens */}
      {[
        { pos: [0, 0, offset] as [number, number, number], rot: [0, 0, 0] as [number, number, number] },
        { pos: [0, 0, -offset] as [number, number, number], rot: [0, Math.PI, 0] as [number, number, number] },
        { pos: [offset, 0, 0] as [number, number, number], rot: [0, Math.PI / 2, 0] as [number, number, number] },
        { pos: [-offset, 0, 0] as [number, number, number], rot: [0, -Math.PI / 2, 0] as [number, number, number] },
      ].map((face, idx) => (
        <mesh key={idx} position={face.pos} rotation={face.rot} raycast={NOOP_RAYCAST}>
          <planeGeometry args={[w - 0.5, h - 0.4]} />
          <meshBasicMaterial map={scoreboardTexture} />
        </mesh>
      ))}

      {/* Top suspension spider collar */}
      <mesh position={[0, h / 2 + 0.45, 0]} raycast={NOOP_RAYCAST}>
        <cylinderGeometry args={[1.6, 2.2, 0.5, 10]} />
        <meshLambertMaterial color="#334155" />
      </mesh>

      {/* 4 tensioned steel rigging cables anchored to roof corner girders */}
      {cables.map((c, idx) => (
        <mesh key={idx} position={c.pos} quaternion={c.quat} raycast={NOOP_RAYCAST}>
          <cylinderGeometry args={[0.055, 0.055, c.len, 5]} />
          <meshLambertMaterial color="#334155" />
        </mesh>
      ))}
    </group>
  );
}

interface SeatSectionBatch {
  batchKey: string;
  sectionNumber: number;
  seats: SeatData[];
}

interface SeatLocation {
  batchKey: string;
  localIdx: number;
  seat: SeatData;
}

function SeatSectionInstancedMesh({
  batch,
  seatGeo,
  seatMat,
  selectedSeatIdRef,
  registerBatchMesh,
  onPointerDown,
  onPointerMove,
  onPointerOut,
  onClick,
}: {
  batch: SeatSectionBatch;
  seatGeo: THREE.BufferGeometry;
  seatMat: THREE.Material;
  selectedSeatIdRef: React.RefObject<string | null>;
  registerBatchMesh: (batchKey: string, mesh: THREE.InstancedMesh | null) => void;
  onPointerDown: (e: ThreeEvent<PointerEvent>) => void;
  onPointerMove: (e: ThreeEvent<PointerEvent>, batch: SeatSectionBatch) => void;
  onPointerOut: () => void;
  onClick: (e: ThreeEvent<MouseEvent>, batch: SeatSectionBatch) => void;
}) {
  const meshRef = useRef<THREE.InstancedMesh | null>(null);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const count = batch.seats.length;
    mesh.count = count;
    const activeSelId = selectedSeatIdRef.current;

    for (let i = 0; i < count; i++) {
      const seat = batch.seats[i];
      SEAT_MATRIX_DUMMY.position.set(seat.position[0], seat.position[1], seat.position[2]);
      SEAT_MATRIX_DUMMY.rotation.set(0, seat.rotationY, 0);
      SEAT_MATRIX_DUMMY.updateMatrix();
      mesh.setMatrixAt(i, SEAT_MATRIX_DUMMY.matrix);
      mesh.setColorAt(
        i,
        seat.id === activeSelId
          ? COLOR_SELECTED
          : seat.isAvailable
            ? COLOR_FREE
            : COLOR_OCCUPIED
      );
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingBox();
    mesh.computeBoundingSphere();
    mesh.frustumCulled = true;

    registerBatchMesh(batch.batchKey, mesh);
    return () => {
      registerBatchMesh(batch.batchKey, null);
    };
  }, [batch, registerBatchMesh, selectedSeatIdRef]);

  // Material is a prop, not a constructor arg, so switching quality never rebuilds the mesh
  return (
    <instancedMesh
      ref={meshRef}
      args={[seatGeo, undefined, Math.max(1, batch.seats.length)]}
      material={seatMat}
      frustumCulled={true}
      onPointerDown={onPointerDown}
      onPointerMove={(e) => onPointerMove(e, batch)}
      onPointerOut={onPointerOut}
      onClick={(e) => onClick(e, batch)}
    />
  );
}

interface StadiumSceneProps {
  onDistanceBlocked?: (distanceMeters: number) => void;
  isMobile?: boolean;
  isLowQuality?: boolean;
}

export function StadiumScene({
  onDistanceBlocked,
  isMobile = false,
  isLowQuality = false,
}: StadiumSceneProps) {
  const { invalidate } = useThree();
  const { t } = useI18n();
  const storeConfig = useStadiumStore((s) => s.config);
  const storeSeats = useStadiumStore((s) => s.seats);
  const selectedSeatId = useStadiumStore((s) => s.selectedSeatId);
  const cameraViewMode = useStadiumStore((s) => s.cameraViewMode);
  const weather = useStadiumStore((s) => s.weather);
  const is3DModalOpen = useStadiumStore((s) => s.is3DModalOpen);

  // Sync 3D geometry & batches immediately upon opening, while staying frozen during background Admin slider edits
  const [committed3D, setCommitted3D] = useState(() => ({
    config: storeConfig,
    seats: storeSeats,
  }));

  if (
    is3DModalOpen &&
    (committed3D.config !== storeConfig || committed3D.seats !== storeSeats)
  ) {
    setCommitted3D({ config: storeConfig, seats: storeSeats });
  }

  const config = committed3D.config;
  const seats = committed3D.seats;

  const selectSeat = useStadiumStore((s) => s.selectSeat);
  const diveToSeat = useStadiumStore((s) => s.diveToSeat);

  useEffect(() => {
    if (!is3DModalOpen) {
      clearSeatHover();
      document.body.style.cursor = 'auto';
    }
  }, [is3DModalOpen]);

  const batchMeshesRef = useRef<Map<string, THREE.InstancedMesh>>(new Map());
  const selectedSeatIdRef = useRef<string | null>(selectedSeatId);
  selectedSeatIdRef.current = selectedSeatId;

  const pointerDownScreenRef = useRef<{ x: number; y: number } | null>(null);
  const prevSelectedLocRef = useRef<SeatLocation | null>(null);
  // Stored strictly in useRef so pointer hover updates GPU instanceColor without React re-renders
  const hoveredLocRef = useRef<SeatLocation | null>(null);
  const hoveredSectionRef = useRef<number | null>(null);

  const registerBatchMesh = useMemo(
    () => (batchKey: string, mesh: THREE.InstancedMesh | null) => {
      if (mesh) {
        batchMeshesRef.current.set(batchKey, mesh);
      } else {
        batchMeshesRef.current.delete(batchKey);
      }
    },
    []
  );

  const bowlParams = useMemo(() => getBowlGeometryParams(config), [config]);

  // Split seats into sector-level batches (~400..2500 seats each) for tight frustum culling
  const { sectionBatches, batchesBySectionMap, seatLocationMap } = useMemo(() => {
    const bySection = new Map<number, SeatData[]>();
    for (let i = 0; i < seats.length; i++) {
      const s = seats[i];
      let arr = bySection.get(s.sectionNumber);
      if (!arr) {
        arr = [];
        bySection.set(s.sectionNumber, arr);
      }
      arr.push(s);
    }

    const batches: SeatSectionBatch[] = [];
    const secBatchesMap = new Map<number, SeatSectionBatch[]>();
    const locMap = new Map<string, SeatLocation>();

    for (const [secNum, secSeats] of bySection.entries()) {
      const secList: SeatSectionBatch[] = [];
      for (let start = 0; start < secSeats.length; start += MAX_SECTION_BATCH_SEATS) {
        const chunk = secSeats.slice(start, start + MAX_SECTION_BATCH_SEATS);
        const batchKey = `${secNum}-${Math.floor(start / MAX_SECTION_BATCH_SEATS)}`;
        const batch: SeatSectionBatch = {
          batchKey,
          sectionNumber: secNum,
          seats: chunk,
        };
        batches.push(batch);
        secList.push(batch);
        for (let localIdx = 0; localIdx < chunk.length; localIdx++) {
          const seat = chunk[localIdx];
          locMap.set(seat.id, { batchKey, localIdx, seat });
        }
      }
      secBatchesMap.set(secNum, secList);
    }

    return {
      sectionBatches: batches,
      batchesBySectionMap: secBatchesMap,
      seatLocationMap: locMap,
    };
  }, [seats]);

  const pitchTexture = useMemo(() => createPitchTexture(), []);
  const outZoneTexture = useMemo(() => createOutZoneTexture(), []);
  const concreteTexture = useMemo(() => createConcreteTexture(), []);
  const ledTexture = useMemo(() => createLedBoardTexture(), []);
  const vipTexture = useMemo(() => createVipWindowTexture(), []);
  const venueDisplayName = getVenueDisplayName(config, t);
  const scoreboardTexture = useMemo(
    () =>
      createScoreboardTexture(
        venueDisplayName,
        t.viewer3d.scoreboardHome,
        t.viewer3d.scoreboardAway
      ),
    [venueDisplayName, t.viewer3d.scoreboardHome, t.viewer3d.scoreboardAway]
  );
  const netTexture = useMemo(() => createGoalNetTexture(), []);
  const trackTexture = useMemo(() => createRunningTrackTexture(), []);
  const seatGeo = useMemo(() => createSeatGeometry(), []);
  // PBR seats for normal quality; cheaper Lambert shading for 60k instances in low quality
  const seatMatHigh = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#ffffff',
        roughness: 0.68,
        metalness: 0.04,
      }),
    []
  );
  const seatMatLow = useMemo(
    () => new THREE.MeshLambertMaterial({ color: '#ffffff' }),
    []
  );
  const seatMat = isLowQuality ? seatMatLow : seatMatHigh;

  useEffect(() => {
    return () => {
      pitchTexture.dispose();
      outZoneTexture.dispose();
      concreteTexture.dispose();
      ledTexture.dispose();
      vipTexture.dispose();
      netTexture.dispose();
      trackTexture.dispose();
      seatGeo.dispose();
      seatMatHigh.dispose();
      seatMatLow.dispose();
      document.body.style.cursor = 'auto';
    };
  }, [
    pitchTexture,
    outZoneTexture,
    concreteTexture,
    ledTexture,
    vipTexture,
    netTexture,
    trackTexture,
    seatGeo,
    seatMatHigh,
    seatMatLow,
  ]);

  useEffect(() => {
    invalidate();
    return () => {
      scoreboardTexture.dispose();
    };
  }, [scoreboardTexture, invalidate]);

  const archMeshes = useMemo(
    () => buildStadiumArchitecture(config, bowlParams),
    [config, bowlParams]
  );

  useEffect(() => {
    return () => {
      archMeshes.standsGeo.dispose();
      archMeshes.aislesGeo.dispose();
      archMeshes.aisleRailGeo.dispose();
      archMeshes.vipGlowGeo.dispose();
      archMeshes.roofGeo?.dispose();
      archMeshes.roofTrussGeo?.dispose();
      archMeshes.roofLightsGeo?.dispose();
      archMeshes.railMetalGeo.dispose();
      archMeshes.railGlassGeo.dispose();
      archMeshes.outZoneGeo.dispose();
      archMeshes.trackGeo?.dispose();
    };
  }, [archMeshes]);

  // Synchronize selected seat highlight across sector batches without rebuilding matrices or React re-renders on hover
  useEffect(() => {
    const dirtyMeshes = new Set<THREE.InstancedMesh>();
    const selectedLoc = selectedSeatId
      ? seatLocationMap.get(selectedSeatId) ?? null
      : null;

    const restoreBatch = (sectionNum: number) => {
      const list = batchesBySectionMap.get(sectionNum);
      if (!list) return;
      for (const batch of list) {
        const mesh = batchMeshesRef.current.get(batch.batchKey);
        if (!mesh || !mesh.instanceColor) continue;
        for (let i = 0; i < batch.seats.length; i++) {
          const s = batch.seats[i];
          mesh.setColorAt(
            i,
            s.id === selectedSeatId
              ? COLOR_SELECTED
              : s.isAvailable
                ? COLOR_FREE
                : COLOR_OCCUPIED
          );
        }
        dirtyMeshes.add(mesh);
      }
    };

    if (hoveredSectionRef.current !== null) {
      restoreBatch(hoveredSectionRef.current);
      hoveredSectionRef.current = null;
    }

    const prevHover = hoveredLocRef.current;
    if (prevHover) {
      const mesh = batchMeshesRef.current.get(prevHover.batchKey);
      if (mesh && mesh.instanceColor) {
        mesh.setColorAt(
          prevHover.localIdx,
          prevHover.seat.id === selectedSeatId
            ? COLOR_SELECTED
            : prevHover.seat.isAvailable
              ? COLOR_FREE
              : COLOR_OCCUPIED
        );
        dirtyMeshes.add(mesh);
      }
      hoveredLocRef.current = null;
    }

    const prevSel = prevSelectedLocRef.current;
    if (prevSel && (!selectedLoc || prevSel.seat.id !== selectedLoc.seat.id)) {
      const mesh = batchMeshesRef.current.get(prevSel.batchKey);
      if (mesh && mesh.instanceColor) {
        mesh.setColorAt(
          prevSel.localIdx,
          prevSel.seat.isAvailable ? COLOR_FREE : COLOR_OCCUPIED
        );
        dirtyMeshes.add(mesh);
      }
    }

    if (selectedLoc) {
      const mesh = batchMeshesRef.current.get(selectedLoc.batchKey);
      if (mesh && mesh.instanceColor) {
        mesh.setColorAt(selectedLoc.localIdx, COLOR_SELECTED);
        dirtyMeshes.add(mesh);
      }
    }

    prevSelectedLocRef.current = selectedLoc;
    clearSeatHover();

    for (const m of dirtyMeshes) {
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
    invalidate();
  }, [cameraViewMode, sectionBatches, batchesBySectionMap, seatLocationMap, selectedSeatId, invalidate]);

  const applyHoverImperatively = (
    nextHoverLoc: SeatLocation | null,
    nextSectionNum: number | null
  ) => {
    const prevHover = hoveredLocRef.current;
    const prevSection = hoveredSectionRef.current;
    const sectionChanged = prevSection !== nextSectionNum;
    const hoverChanged =
      prevHover?.batchKey !== nextHoverLoc?.batchKey ||
      prevHover?.localIdx !== nextHoverLoc?.localIdx;

    if (!sectionChanged && !hoverChanged) return;

    const dirtyMeshes = new Set<THREE.InstancedMesh>();
    const selectedId = selectedSeatIdRef.current;

    const paintSection = (secNum: number, highlight: boolean) => {
      const list = batchesBySectionMap.get(secNum);
      if (!list) return;
      for (const batch of list) {
        const mesh = batchMeshesRef.current.get(batch.batchKey);
        if (!mesh || !mesh.instanceColor) continue;
        for (let i = 0; i < batch.seats.length; i++) {
          const s = batch.seats[i];
          if (s.id === selectedId) {
            mesh.setColorAt(i, COLOR_SELECTED);
          } else if (highlight && s.isAvailable) {
            mesh.setColorAt(i, COLOR_SECTION_HIGHLIGHT);
          } else {
            mesh.setColorAt(i, s.isAvailable ? COLOR_FREE : COLOR_OCCUPIED);
          }
        }
        dirtyMeshes.add(mesh);
      }
    };

    if (sectionChanged) {
      if (prevSection !== null) paintSection(prevSection, false);
      if (cameraViewMode === 'top' && nextSectionNum !== null) {
        paintSection(nextSectionNum, true);
      }
    } else if (prevHover && hoverChanged) {
      const mesh = batchMeshesRef.current.get(prevHover.batchKey);
      if (mesh && mesh.instanceColor) {
        if (prevHover.seat.id === selectedId) {
          mesh.setColorAt(prevHover.localIdx, COLOR_SELECTED);
        } else if (
          cameraViewMode === 'top' &&
          nextSectionNum !== null &&
          prevHover.seat.sectionNumber === nextSectionNum &&
          prevHover.seat.isAvailable
        ) {
          mesh.setColorAt(prevHover.localIdx, COLOR_SECTION_HIGHLIGHT);
        } else {
          mesh.setColorAt(
            prevHover.localIdx,
            prevHover.seat.isAvailable ? COLOR_FREE : COLOR_OCCUPIED
          );
        }
        dirtyMeshes.add(mesh);
      }
    }

    if (nextHoverLoc && nextHoverLoc.seat.id !== selectedId && nextHoverLoc.seat.isAvailable) {
      const mesh = batchMeshesRef.current.get(nextHoverLoc.batchKey);
      if (mesh && mesh.instanceColor) {
        mesh.setColorAt(nextHoverLoc.localIdx, COLOR_HOVERED);
        dirtyMeshes.add(mesh);
      }
    }

    hoveredLocRef.current = nextHoverLoc;
    hoveredSectionRef.current = nextSectionNum;

    for (const m of dirtyMeshes) {
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
    invalidate();
  };

  const computeSeatDistance = (a: SeatData, b: SeatData): number => {
    return Math.hypot(
      a.position[0] - b.position[0],
      a.position[1] - b.position[1],
      a.position[2] - b.position[2]
    );
  };

  const handleSeatPointerDown = (e: ThreeEvent<PointerEvent>) => {
    pointerDownScreenRef.current = {
      x: e.nativeEvent.clientX,
      y: e.nativeEvent.clientY,
    };
  };

  const handleSeatPointerMove = (
    e: ThreeEvent<PointerEvent>,
    batch: SeatSectionBatch
  ) => {
    // Disable hover highlight completely on touch/mobile screens
    if (isMobile || e.nativeEvent.pointerType === 'touch') return;
    e.stopPropagation();
    const id = e.instanceId;
    if (id === undefined || id < 0 || id >= batch.seats.length) return;
    const seat = batch.seats[id];
    const loc: SeatLocation = { batchKey: batch.batchKey, localIdx: id, seat };

    if (cameraViewMode === 'top') {
      applyHoverImperatively(seat.isAvailable ? loc : null, seat.sectionNumber);
      emitSeatHover({
        seat: seat.isAvailable ? seat : null,
        sectionNumber: seat.sectionNumber,
      });
      document.body.style.cursor = seat.isAvailable ? 'pointer' : 'grab';
      return;
    }

    // First-Person Seat View: highlight neighbors within 15m jump radius
    const currentLoc = selectedSeatId
      ? seatLocationMap.get(selectedSeatId) ?? null
      : null;

    if (!seat.isAvailable || seat.id === selectedSeatId) {
      applyHoverImperatively(null, null);
      clearSeatHover();
      document.body.style.cursor = 'grab';
      return;
    }

    const dist = currentLoc ? computeSeatDistance(seat, currentLoc.seat) : 0;
    if (dist <= JUMP_RADIUS_METERS) {
      applyHoverImperatively(loc, null);
      emitSeatHover({ seat, sectionNumber: null });
      document.body.style.cursor = 'pointer';
    } else {
      applyHoverImperatively(null, null);
      clearSeatHover();
      document.body.style.cursor = 'grab';
    }
  };

  const handleSeatPointerOut = () => {
    if (isMobile) return;
    applyHoverImperatively(null, null);
    clearSeatHover();
    document.body.style.cursor = 'auto';
  };

  const handleSeatClick = (
    e: ThreeEvent<MouseEvent>,
    batch: SeatSectionBatch
  ) => {
    e.stopPropagation();
    const down = pointerDownScreenRef.current;
    const movedPx = down
      ? Math.hypot(
          e.nativeEvent.clientX - down.x,
          e.nativeEvent.clientY - down.y
        )
      : e.delta;

    // 10px tap tolerance cleanly separates mobile taps from swipe camera look
    if (movedPx >= 10 || e.delta >= 10) return;

    const id = e.instanceId;
    if (id === undefined || id < 0 || id >= batch.seats.length) return;
    const clickedSeat = batch.seats[id];
    if (!clickedSeat.isAvailable) return;

    clearSeatHover();

    // Top View -> Dive smoothly into clicked seat!
    if (cameraViewMode === 'top') {
      diveToSeat(clickedSeat.id);
      return;
    }

    if (clickedSeat.id === selectedSeatId) return;

    const currentLoc = selectedSeatId
      ? seatLocationMap.get(selectedSeatId) ?? null
      : null;
    if (currentLoc) {
      const dist = computeSeatDistance(clickedSeat, currentLoc.seat);
      if (dist > JUMP_RADIUS_METERS) {
        onDistanceBlocked?.(dist);
        return;
      }
    }
    selectSeat(clickedSeat.id);
  };

  const ledZ = HALF_PITCH_Z + 3.2;
  const ledX = HALF_PITCH_X + 4.4;
  const mediaCubeY = Math.max(22, bowlParams.roofY - 3.5);
  const showRoof = cameraViewMode === 'seat';

  const shadowsEnabled = !isLowQuality;

  return (
    <>
      <WeatherEnvironment
        config={config}
        isMobile={isMobile}
        isLowQuality={isLowQuality}
      />
      <FirstPersonCamera />

      {/* Outer Stadium Concrete Apron (hidden in Top View so radial dark-blue aura shines) */}
      {cameraViewMode === 'seat' && (
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -0.04, 0]}
          receiveShadow={shadowsEnabled}
          raycast={NOOP_RAYCAST}
        >
          <planeGeometry args={[380, 380]} />
          <meshLambertMaterial color="#12161f" />
        </mesh>
      )}

      {/* Layer 1 (y = 0.01): 8-Lane Terracotta Olympic Running Track strictly outside out-zone */}
      {archMeshes.trackGeo && (
        <mesh geometry={archMeshes.trackGeo} receiveShadow={shadowsEnabled} raycast={NOOP_RAYCAST}>
          <meshLambertMaterial map={trackTexture} />
        </mesh>
      )}

      {/* Layer 2 (y = 0.015): Green Grass Out-Zone strictly inside track curb / 113x76m rounded apron */}
      <mesh geometry={archMeshes.outZoneGeo} receiveShadow={shadowsEnabled} raycast={NOOP_RAYCAST}>
        <meshLambertMaterial map={outZoneTexture} />
      </mesh>

      {/* Layer 3 (y = 0.02): Strict 105 x 68m Football Pitch with chalk markings */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.02, 0]}
        receiveShadow={shadowsEnabled}
        raycast={NOOP_RAYCAST}
      >
        <planeGeometry args={[PITCH_LENGTH, PITCH_WIDTH]} />
        <meshLambertMaterial map={pitchTexture} />
      </mesh>

      {/* Center Match Ball */}
      <mesh position={[0, 0.14, 0]} castShadow={shadowsEnabled} raycast={NOOP_RAYCAST}>
        <sphereGeometry args={[0.14, 12, 12]} />
        <meshLambertMaterial color="#f1f5f9" />
      </mesh>

      {/* Pitch-side Glowing LED Perimeter Advertising Boards */}
      <group>
        <mesh position={[0, 0.48, -ledZ]} raycast={NOOP_RAYCAST}>
          <boxGeometry args={[PITCH_LENGTH + 2, 0.9, 0.25]} />
          <meshLambertMaterial
            map={ledTexture}
            emissiveMap={ledTexture}
            emissive="#ffffff"
            emissiveIntensity={weather === 'day' ? 0.38 : weather === 'rain' ? 0.72 : 1.0}
          />
        </mesh>
        <mesh position={[0, 0.48, ledZ]} raycast={NOOP_RAYCAST}>
          <boxGeometry args={[PITCH_LENGTH + 2, 0.9, 0.25]} />
          <meshLambertMaterial
            map={ledTexture}
            emissiveMap={ledTexture}
            emissive="#ffffff"
            emissiveIntensity={weather === 'day' ? 0.38 : weather === 'rain' ? 0.72 : 1.0}
          />
        </mesh>
        {[-1, 1].map((sideX) =>
          [-1, 1].map((sideZ) => (
            <mesh
              key={`${sideX}-${sideZ}`}
              position={[sideX * ledX, 0.48, sideZ * 20.5]}
              rotation={[0, Math.PI / 2, 0]}
              raycast={NOOP_RAYCAST}
            >
              <boxGeometry args={[26, 0.9, 0.25]} />
              <meshLambertMaterial
                map={ledTexture}
                emissiveMap={ledTexture}
                emissive="#ffffff"
                emissiveIntensity={weather === 'day' ? 0.38 : weather === 'rain' ? 0.72 : 1.0}
              />
            </mesh>
          ))
        )}
      </group>

      {/* 3D Football Goals at X = ±52.5m */}
      <GoalFrame xPos={-HALF_PITCH_X} direction={-1} netTexture={netTexture} castShadow={shadowsEnabled} />
      <GoalFrame xPos={HALF_PITCH_X} direction={1} netTexture={netTexture} castShadow={shadowsEnabled} />

      {/* 4 Corner Flags */}
      {(
        [
          [-HALF_PITCH_X, -HALF_PITCH_Z],
          [HALF_PITCH_X, -HALF_PITCH_Z],
          [-HALF_PITCH_X, HALF_PITCH_Z],
          [HALF_PITCH_X, HALF_PITCH_Z],
        ] as [number, number][]
      ).map(([fx, fz], idx) => (
        <group key={idx} position={[fx, 0, fz]}>
          <mesh position={[0, 0.75, 0]} raycast={NOOP_RAYCAST}>
            <cylinderGeometry args={[0.025, 0.025, 1.5, 5]} />
            <meshLambertMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0.16, 1.36, 0]} raycast={NOOP_RAYCAST}>
            <boxGeometry args={[0.3, 0.2, 0.02]} />
            <meshLambertMaterial color="#ef4444" />
          </mesh>
        </group>
      ))}

      {/* 4-Sided Suspended Center Media Cube */}
      <CenterMediaCube
        y={mediaCubeY}
        cubeAnchors={archMeshes.cubeAnchors}
        hasRoof={config.hasRoof}
        scoreboardTexture={scoreboardTexture}
        visible={showRoof}
      />

      {/* Textured graphite concrete bowl with physically based surface response */}
      <mesh
        geometry={archMeshes.standsGeo}
        castShadow={shadowsEnabled}
        receiveShadow={shadowsEnabled}
        raycast={NOOP_RAYCAST}
      >
        <meshStandardMaterial
          color="#252b35"
          map={concreteTexture}
          roughness={0.88}
          metalness={0.04}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Bright White Stairway Aisles & Thin Metallic Handrails */}
      <mesh geometry={archMeshes.aislesGeo} receiveShadow={shadowsEnabled} raycast={NOOP_RAYCAST}>
        <meshLambertMaterial color="#e2e8f0" />
      </mesh>
      <mesh geometry={archMeshes.aisleRailGeo} castShadow={shadowsEnabled} raycast={NOOP_RAYCAST}>
        <meshStandardMaterial color="#aebdcb" roughness={0.4} metalness={0.35} />
      </mesh>

      {/* Warm Golden-Orange VIP Skybox Ribbon */}
      <mesh geometry={archMeshes.vipGlowGeo} raycast={NOOP_RAYCAST}>
        <meshLambertMaterial
          map={vipTexture}
          emissiveMap={vipTexture}
          emissive="#ff9500"
          emissiveIntensity={
            weather === 'day'
              ? isMobile
                ? 0.75
                : 0.45
              : isMobile
                ? 2.2
                : weather === 'rain'
                  ? 0.95
                  : 1.45
          }
          toneMapped={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Closed Roof Canopy + Lattice Trusses + Spotlight Rows (auto-cutaway in Top View) */}
      {archMeshes.roofGeo && (
        <mesh
          geometry={archMeshes.roofGeo}
          visible={showRoof}
          castShadow={shadowsEnabled}
          receiveShadow={shadowsEnabled}
          raycast={NOOP_RAYCAST}
        >
          <meshStandardMaterial
            color="#172334"
            roughness={0.6}
            metalness={0.2}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
      {archMeshes.roofTrussGeo && (
        <mesh
          geometry={archMeshes.roofTrussGeo}
          visible={showRoof}
          castShadow={shadowsEnabled}
          raycast={NOOP_RAYCAST}
        >
          <meshLambertMaterial color="#64748b" />
        </mesh>
      )}
      {archMeshes.roofLightsGeo && (
        <mesh
          geometry={archMeshes.roofLightsGeo}
          visible={showRoof}
          raycast={NOOP_RAYCAST}
        >
          <meshBasicMaterial
            color={
              weather === 'day'
                ? [0.88, 0.92, 1.0]
                : weather === 'rain'
                  ? [1.15, 1.24, 1.38]
                  : [2.05, 2.15, 2.45]
            }
            toneMapped={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Safety Railings (1.05m metal frame + lightweight translucent glass) */}
      <mesh geometry={archMeshes.railMetalGeo} castShadow={shadowsEnabled} raycast={NOOP_RAYCAST}>
        <meshLambertMaterial color="#94a3b8" />
      </mesh>
      <mesh geometry={archMeshes.railGlassGeo} raycast={NOOP_RAYCAST}>
        <meshLambertMaterial
          color="#bae6fd"
          transparent
          opacity={0.22}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Sector-Batched Frustum-Culled InstancedMeshes (24 tris/seat, Standard material, Lambert in low quality) */}
      {sectionBatches.map((batch) => (
        <SeatSectionInstancedMesh
          key={`${batch.batchKey}-${batch.seats.length}`}
          batch={batch}
          seatGeo={seatGeo}
          seatMat={seatMat}
          selectedSeatIdRef={selectedSeatIdRef}
          registerBatchMesh={registerBatchMesh}
          onPointerDown={handleSeatPointerDown}
          onPointerMove={handleSeatPointerMove}
          onPointerOut={handleSeatPointerOut}
          onClick={handleSeatClick}
        />
      ))}
    </>
  );
}
