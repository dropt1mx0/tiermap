import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Minus, Plus, RotateCcw } from 'lucide-react';
import { useI18n } from '../../i18n';
import type {
  BowlGeometryParams,
  SeatData,
  SectorId,
  StadiumConfig,
} from '../../types/stadium';
import { getDevicePerformanceHints } from '../../utils/device';
import {
  buildBowlPerimeterPoints,
  formatUsd,
  getClosedBowlAisleSamples,
  HALF_PITCH_X,
  HALF_PITCH_Z,
  PITCH_LENGTH,
  PITCH_WIDTH,
} from '../../utils/stadiumGenerator';

interface StadiumMap2DProps {
  config: StadiumConfig;
  bowlParams: BowlGeometryParams;
  activeTierSeats: SeatData[];
  selectedSector: SectorId;
  selectedSeat: SeatData | null;
  focusRequest: { sector: SectorId; nonce: number } | null;
  onSelectSeat: (seatId: string) => void;
  onDoubleClickSeat: (seatId: string) => void;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 7.5;
const CELL_SIZE = 2;

function getSeatColor(seat: SeatData, isSectorActive: boolean): string {
  if (!seat.isAvailable) {
    return isSectorActive ? 'rgba(82, 82, 91, 0.55)' : 'rgba(63, 63, 70, 0.35)';
  }
  if (seat.price >= 220) {
    return isSectorActive ? '#d97706' : 'rgba(217, 119, 6, 0.68)';
  }
  if (seat.price >= 130) {
    return isSectorActive ? '#10b981' : 'rgba(16, 185, 129, 0.68)';
  }
  if (seat.price >= 75) {
    return isSectorActive ? '#2563eb' : 'rgba(37, 99, 235, 0.68)';
  }
  return isSectorActive ? '#6366f1' : 'rgba(99, 102, 241, 0.68)';
}

function formatPrice(price: number): string {
  return formatUsd(price);
}

export function StadiumMap2D({
  config,
  bowlParams,
  activeTierSeats,
  selectedSector,
  selectedSeat,
  focusRequest,
  onSelectSeat,
  onDoubleClickSeat,
}: StadiumMap2DProps) {
  const { dir, t } = useI18n();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [size, setSize] = useState({ width: 800, height: 500 });
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [hoveredSeat, setHoveredSeat] = useState<SeatData | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);

  const zoomRef = useRef(zoom);
  const panRef = useRef(pan);
  const lastFocusNonceRef = useRef<number>(0);
  zoomRef.current = zoom;
  panRef.current = pan;

  // Multi-pointer tracking for 1-finger pan + 2-finger pinch zoom on mobile
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartDistRef = useRef<number | null>(null);
  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    startPanX: number;
    startPanY: number;
    movedPx: number;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    startPanX: 0,
    startPanY: 0,
    movedPx: 0,
  });

  const worldBounds = useMemo(() => {
    const outerReach = config.hasRoof
      ? bowlParams.roofOuterOffset
      : bowlParams.maxOffset;
    const halfX =
      config.shape === 'rectangular'
        ? bowlParams.rectEndOffset + outerReach
        : bowlParams.ovalStraightHalf + bowlParams.ovalEndRadiusX + outerReach;
    const halfZ =
      config.shape === 'rectangular'
        ? bowlParams.rectSideOffset + outerReach
        : bowlParams.ovalSideRadiusZ + outerReach;
    const pad = 7;
    return {
      width: (halfX + pad) * 2,
      height: (halfZ + pad) * 2,
      halfX: halfX + pad,
      halfZ: halfZ + pad,
    };
  }, [bowlParams, config.hasRoof, config.shape]);

  const baseScale = useMemo(() => {
    if (size.width <= 0 || size.height <= 0) return 4;
    return Math.min(
      size.width / worldBounds.width,
      size.height / worldBounds.height
    );
  }, [size, worldBounds]);

  const { spatialGrid, aisleLines, seatVisualSize, sectorCenters, bowlPolygon } =
    useMemo(() => {
      const grid = new Map<string, SeatData[]>();
      const sectorFirstLast = new Map<
        SectorId,
        { firstRow: SeatData[]; lastRow: SeatData[] }
      >();
      const sectorSum: Record<SectorId, { x: number; z: number; count: number }> = {
        NORTH: { x: 0, z: 0, count: 0 },
        SOUTH: { x: 0, z: 0, count: 0 },
        EAST: { x: 0, z: 0, count: 0 },
        WEST: { x: 0, z: 0, count: 0 },
      };

      for (let i = 0; i < activeTierSeats.length; i++) {
        const s = activeTierSeats[i];
        const cx = Math.floor(s.position[0] / CELL_SIZE);
        const cz = Math.floor(s.position[2] / CELL_SIZE);
        const key = `${cx},${cz}`;
        let bucket = grid.get(key);
        if (!bucket) {
          bucket = [];
          grid.set(key, bucket);
        }
        bucket.push(s);

        sectorSum[s.sector].x += s.position[0];
        sectorSum[s.sector].z += s.position[2];
        sectorSum[s.sector].count++;

        let pair = sectorFirstLast.get(s.sector);
        if (!pair) {
          pair = { firstRow: [], lastRow: [] };
          sectorFirstLast.set(s.sector, pair);
        }
        if (s.row === 1) pair.firstRow.push(s);
        if (s.row === config.rowsPerTier) pair.lastRow.push(s);
      }

      const centers: Record<SectorId, { x: number; z: number }> = {
        NORTH: { x: 0, z: -50 },
        SOUTH: { x: 0, z: 50 },
        EAST: { x: 68, z: 0 },
        WEST: { x: -68, z: 0 },
      };
      (Object.keys(sectorSum) as SectorId[]).forEach((sec) => {
        const st = sectorSum[sec];
        if (st.count > 0) {
          centers[sec] = { x: st.x / st.count, z: st.z / st.count };
        }
      });

      let minSeatStep = 0.85;
      sectorFirstLast.forEach(({ firstRow }) => {
        if (firstRow.length < 4) return;
        let localMin = Infinity;
        for (let i = 0; i < firstRow.length - 1; i++) {
          const d = Math.hypot(
            firstRow[i + 1].position[0] - firstRow[i].position[0],
            firstRow[i + 1].position[2] - firstRow[i].position[2]
          );
          if (d > 0.05 && d < localMin) localMin = d;
        }
        if (localMin < minSeatStep) minSeatStep = localMin;
      });

      const activeTierNum = activeTierSeats[0]?.tier ?? 1;
      const tierStartOffset =
        activeTierNum === 2 ? bowlParams.tier2StartOffset : 0;
      const tierEndOffset =
        tierStartOffset +
        Math.max(1, config.rowsPerTier) * bowlParams.stepDepth +
        0.3;

      const aisleSamples = getClosedBowlAisleSamples(config, bowlParams);
      const aisles = aisleSamples.map((a) => ({
        x1: a.x + a.nx * Math.max(0, tierStartOffset - 0.3),
        z1: a.z + a.nz * Math.max(0, tierStartOffset - 0.3),
        x2: a.x + a.nx * tierEndOffset,
        z2: a.z + a.nz * tierEndOffset,
      }));

      const visualSize = Math.min(0.56, Math.max(0.32, minSeatStep * 0.72));
      const closedPts = buildBowlPerimeterPoints(config.shape, bowlParams, 56);

      return {
        spatialGrid: grid,
        aisleLines: aisles,
        seatVisualSize: visualSize,
        sectorCenters: centers,
        bowlPolygon: closedPts,
      };
    }, [activeTierSeats, bowlParams, config]);

  const drawStaticBowlLayer = useCallback(
    (ctx: CanvasRenderingContext2D, includeSeats: boolean, viewMinX?: number, viewMaxX?: number, viewMinZ?: number, viewMaxZ?: number) => {
      const activeTierNum = activeTierSeats[0]?.tier ?? 1;
      const tierStartOffset =
        activeTierNum === 2 ? bowlParams.tier2StartOffset : 0;
      const tierEndOffset =
        tierStartOffset + config.rowsPerTier * bowlParams.stepDepth + 0.6;

      // 1. Closed Concrete Stadium Bowl Backdrop (unified closed loop for rect & oval)
      if (bowlPolygon && bowlPolygon.length > 0) {
        ctx.fillStyle = '#18181b';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
        ctx.lineWidth = 0.4;
        ctx.beginPath();
        bowlPolygon.forEach((p, idx) => {
          const px = p.x + p.nx * tierEndOffset;
          const pz = p.z + p.nz * tierEndOffset;
          if (idx === 0) ctx.moveTo(px, pz);
          else ctx.lineTo(px, pz);
        });
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#09090b';
        ctx.beginPath();
        bowlPolygon.forEach((p, idx) => {
          const px = p.x + p.nx * tierStartOffset;
          const pz = p.z + p.nz * tierStartOffset;
          if (idx === 0) ctx.moveTo(px, pz);
          else ctx.lineTo(px, pz);
        });
        ctx.closePath();
        ctx.fill();
      }

      // 2. Non-overlapping Track (#9a3412, 8 lanes) & Bounded Grass Out-Zone
      const trackWidth = bowlParams.trackWidth > 0 ? bowlParams.trackWidth : 9.76;
      if (config.shape === 'oval' && bowlPolygon && bowlPolygon.length > 0) {
        ctx.fillStyle = '#9a3412';
        ctx.beginPath();
        bowlPolygon.forEach((p, idx) => {
          if (idx === 0) ctx.moveTo(p.x, p.z);
          else ctx.lineTo(p.x, p.z);
        });
        ctx.closePath();
        ctx.fill();

        // 8 lane markings inside track width
        ctx.strokeStyle = 'rgba(248, 250, 252, 0.22)';
        ctx.lineWidth = 0.18;
        for (let lane = 1; lane < 8; lane++) {
          const d = (lane / 8) * trackWidth;
          ctx.beginPath();
          bowlPolygon.forEach((p, idx) => {
            const px = p.x - p.nx * d;
            const pz = p.z - p.nz * d;
            if (idx === 0) ctx.moveTo(px, pz);
            else ctx.lineTo(px, pz);
          });
          ctx.closePath();
          ctx.stroke();
        }

        // Green infield out-zone clipped strictly to inner track boundary
        ctx.fillStyle = '#0e4425';
        ctx.beginPath();
        bowlPolygon.forEach((p, idx) => {
          const px = p.x - p.nx * trackWidth;
          const pz = p.z - p.nz * trackWidth;
          if (idx === 0) ctx.moveTo(px, pz);
          else ctx.lineTo(px, pz);
        });
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(248, 250, 252, 0.55)';
        ctx.lineWidth = 0.28;
        ctx.stroke();
      } else {
        // Rectangular bowl: rounded 113 x 76m out-zone strictly inside stands
        const halfOutX = Math.min(56.5, bowlParams.rectEndOffset - 0.35);
        const halfOutZ = Math.min(38.0, bowlParams.rectSideOffset - 0.35);
        ctx.fillStyle = '#0e4425';
        ctx.beginPath();
        ctx.roundRect(-halfOutX, -halfOutZ, halfOutX * 2, halfOutZ * 2, 4);
        ctx.fill();
      }

      // 3. Strict 105 x 68m Regulation Football Pitch
      const stripeCount = 12;
      const stripeW = PITCH_LENGTH / stripeCount;
      for (let i = 0; i < stripeCount; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#145a32' : '#186a3b';
        ctx.fillRect(
          -HALF_PITCH_X + i * stripeW,
          -HALF_PITCH_Z,
          stripeW + 0.05,
          PITCH_WIDTH
        );
      }

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 0.32;
      ctx.strokeRect(-HALF_PITCH_X, -HALF_PITCH_Z, PITCH_LENGTH, PITCH_WIDTH);
      ctx.beginPath();
      ctx.moveTo(0, -HALF_PITCH_Z);
      ctx.lineTo(0, HALF_PITCH_Z);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 9.15, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 0.45, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeRect(-HALF_PITCH_X, -20.16, 16.5, 40.32);
      ctx.strokeRect(HALF_PITCH_X - 16.5, -20.16, 16.5, 40.32);
      ctx.strokeRect(-HALF_PITCH_X, -9.16, 5.5, 18.32);
      ctx.strokeRect(HALF_PITCH_X - 5.5, -9.16, 5.5, 18.32);
      ctx.strokeStyle = '#cbd5e1';
      ctx.strokeRect(-HALF_PITCH_X - 2.2, -3.66, 2.2, 7.32);
      ctx.strokeRect(HALF_PITCH_X, -3.66, 2.2, 7.32);

      // 4. Concrete Stair Aisles
      ctx.strokeStyle = 'rgba(241, 245, 249, 0.52)';
      ctx.lineWidth = 0.55;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i < aisleLines.length; i++) {
        const a = aisleLines[i];
        ctx.moveTo(a.x1, a.z1);
        ctx.lineTo(a.x2, a.z2);
      }
      ctx.stroke();

      // 5. Individual Seats (all when building cache, or viewport-culled when zoomed in!)
      const halfS = seatVisualSize * 0.5;
      if (includeSeats) {
        if (
          viewMinX !== undefined &&
          viewMaxX !== undefined &&
          viewMinZ !== undefined &&
          viewMaxZ !== undefined
        ) {
          // Fast viewport-culled rotated vector chairs via spatialGrid
          const cMinX = Math.floor((viewMinX - 1) / CELL_SIZE);
          const cMaxX = Math.floor((viewMaxX + 1) / CELL_SIZE);
          const cMinZ = Math.floor((viewMinZ - 1) / CELL_SIZE);
          const cMaxZ = Math.floor((viewMaxZ + 1) / CELL_SIZE);

          for (let cx = cMinX; cx <= cMaxX; cx++) {
            for (let cz = cMinZ; cz <= cMaxZ; cz++) {
              const bucket = spatialGrid.get(`${cx},${cz}`);
              if (!bucket) continue;
              for (let i = 0; i < bucket.length; i++) {
                const s = bucket[i];
                const [sx, , sz] = s.position;
                ctx.fillStyle = getSeatColor(s, s.sector === selectedSector);
                ctx.save();
                ctx.translate(sx, sz);
                ctx.rotate(-s.rotationY);
                ctx.fillRect(
                  -halfS,
                  -halfS * 0.9,
                  seatVisualSize,
                  seatVisualSize * 0.95
                );
                ctx.fillStyle = 'rgba(15, 23, 42, 0.38)';
                ctx.fillRect(
                  -halfS,
                  -halfS * 0.95,
                  seatVisualSize,
                  seatVisualSize * 0.25
                );
                ctx.restore();
              }
            }
          }
        } else {
          // Full-bowl batch pass into offscreen cache
          for (let i = 0; i < activeTierSeats.length; i++) {
            const s = activeTierSeats[i];
            const [sx, , sz] = s.position;
            ctx.fillStyle = getSeatColor(s, s.sector === selectedSector);
            ctx.fillRect(sx - halfS, sz - halfS, seatVisualSize, seatVisualSize);
          }
        }
      }

      // 6. Closed Roof Canopy Projection Overlay
      if (config.hasRoof && bowlPolygon && bowlPolygon.length > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.lineWidth = 0.45;
        ctx.beginPath();
        bowlPolygon.forEach((p, idx) => {
          const px = p.x + p.nx * bowlParams.roofOuterOffset;
          const pz = p.z + p.nz * bowlParams.roofOuterOffset;
          if (idx === 0) ctx.moveTo(px, pz);
          else ctx.lineTo(px, pz);
        });
        ctx.closePath();
        ctx.stroke();

        ctx.strokeStyle = 'rgba(56, 189, 248, 0.78)';
        ctx.setLineDash([1.6, 1.2]);
        ctx.beginPath();
        bowlPolygon.forEach((p, idx) => {
          const px = p.x + p.nx * bowlParams.roofInnerOffset;
          const pz = p.z + p.nz * bowlParams.roofInnerOffset;
          if (idx === 0) ctx.moveTo(px, pz);
          else ctx.lineTo(px, pz);
        });
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }
    },
    [
      activeTierSeats,
      aisleLines,
      bowlParams,
      bowlPolygon,
      config.hasRoof,
      config.rowsPerTier,
      seatVisualSize,
      selectedSector,
      spatialGrid,
    ]
  );

  // Pre-render full stadium + all seats into a device-sized canvas cache for smooth pan/zoom
  const offscreenMaxDimension = getDevicePerformanceHints().offscreenCanvasSize;
  const cachedBowlCanvas = useMemo(() => {
    const maxDimension = offscreenMaxDimension;
    const aspect = worldBounds.width / worldBounds.height;
    const cw = aspect >= 1 ? maxDimension : Math.round(maxDimension * aspect);
    const ch = aspect >= 1 ? Math.round(maxDimension / aspect) : maxDimension;
    const offCanvas = document.createElement('canvas');
    offCanvas.width = cw;
    offCanvas.height = ch;
    const octx = offCanvas.getContext('2d');
    if (octx) {
      const s = Math.min(cw / worldBounds.width, ch / worldBounds.height);
      octx.save();
      octx.translate(cw / 2, ch / 2);
      octx.scale(s, s);
      drawStaticBowlLayer(octx, true);
      octx.restore();
    }
    return { canvas: offCanvas, worldWidth: worldBounds.width, worldHeight: worldBounds.height };
  }, [drawStaticBowlLayer, offscreenMaxDimension, worldBounds]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const cr = entry.contentRect;
        if (cr.width > 0 && cr.height > 0) {
          setSize({ width: Math.round(cr.width), height: Math.round(cr.height) });
        }
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [config.shape, config.tiers, config.id]);

  useEffect(() => {
    if (!focusRequest || focusRequest.nonce === lastFocusNonceRef.current) return;
    lastFocusNonceRef.current = focusRequest.nonce;
    const center = sectorCenters[focusRequest.sector];
    setZoom(2.55);
    setPan({ x: center.x * 0.8, y: center.z * 0.8 });
  }, [focusRequest, sectorCenters]);

  const clampPan = useCallback(
    (px: number, py: number, z: number) => {
      if (z <= 1.01) return { x: 0, y: 0 };
      const maxPanX = worldBounds.halfX * 0.85;
      const maxPanY = worldBounds.halfZ * 0.85;
      return {
        x: Math.max(-maxPanX, Math.min(maxPanX, px)),
        y: Math.max(-maxPanY, Math.min(maxPanY, py)),
      };
    },
    [worldBounds]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;

      const curZoom = zoomRef.current;
      const curPan = panRef.current;
      const curScale = baseScale * curZoom;

      const factor = e.deltaY < 0 ? 1.18 : 1 / 1.18;
      const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, curZoom * factor));
      const nextScale = baseScale * nextZoom;

      const wx = curPan.x + (sx - size.width / 2) / curScale;
      const wz = curPan.y + (sy - size.height / 2) / curScale;

      const nextPan = clampPan(
        wx - (sx - size.width / 2) / nextScale,
        wz - (sy - size.height / 2) / nextScale,
        nextZoom
      );
      setZoom(nextZoom);
      setPan(nextPan);
    };

    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onWheel);
  }, [baseScale, clampPan, size.height, size.width]);

  const findSeatAtScreenPoint = useCallback(
    (sx: number, sy: number): SeatData | null => {
      const scale = baseScale * zoomRef.current;
      const wx = panRef.current.x + (sx - size.width / 2) / scale;
      const wz = panRef.current.y + (sy - size.height / 2) / scale;

      const cx = Math.floor(wx / CELL_SIZE);
      const cz = Math.floor(wz / CELL_SIZE);
      const maxHitDist = Math.max(0.85, 7 / scale);
      let best: SeatData | null = null;
      let bestDistSq = maxHitDist * maxHitDist;

      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          const list = spatialGrid.get(`${cx + dx},${cz + dz}`);
          if (!list) continue;
          for (let i = 0; i < list.length; i++) {
            const s = list[i];
            const distSq =
              (s.position[0] - wx) * (s.position[0] - wx) +
              (s.position[2] - wz) * (s.position[2] - wz);
            if (distSq < bestDistSq) {
              bestDistSq = distSq;
              best = s;
            }
          }
        }
      }
      return best;
    },
    [baseScale, size.height, size.width, spatialGrid]
  );

  // Ultra-fast render loop: offscreen bitmap blit on overview, culled vector chairs on zoom
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(
      window.devicePixelRatio || 1,
      getDevicePerformanceHints().maxPixelRatio
    );
    const targetW = Math.round(size.width * dpr);
    const targetH = Math.round(size.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size.width, size.height);

    const bgGrad = ctx.createRadialGradient(
      size.width / 2,
      size.height / 2,
      10,
      size.width / 2,
      size.height / 2,
      Math.max(size.width, size.height) * 0.56
    );
    bgGrad.addColorStop(0, 'rgba(37, 99, 235, 0.20)');
    bgGrad.addColorStop(0.55, 'rgba(15, 23, 42, 0.42)');
    bgGrad.addColorStop(1, '#060a11');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, size.width, size.height);

    const scale = baseScale * zoom;
    ctx.save();
    ctx.translate(size.width / 2, size.height / 2);
    ctx.scale(scale, scale);
    ctx.translate(-pan.x, -pan.y);

    if (zoom <= 2.3) {
      // Single drawImage blit of pre-rendered 2048px bowl+seats bitmap (< 0.5ms)
      ctx.drawImage(
        cachedBowlCanvas.canvas,
        -cachedBowlCanvas.worldWidth / 2,
        -cachedBowlCanvas.worldHeight / 2,
        cachedBowlCanvas.worldWidth,
        cachedBowlCanvas.worldHeight
      );
    } else {
      // Viewport-culled crisp rotated vector chairs on close zoom
      const halfVisW = size.width / (2 * scale);
      const halfVisH = size.height / (2 * scale);
      drawStaticBowlLayer(
        ctx,
        true,
        pan.x - halfVisW,
        pan.x + halfVisW,
        pan.y - halfVisH,
        pan.y + halfVisH
      );
    }

    // Hovered Seat Highlight
    const halfS = seatVisualSize * 0.5;
    if (hoveredSeat) {
      const [hx, , hz] = hoveredSeat.position;
      ctx.fillStyle = hoveredSeat.isAvailable ? '#38bdf8' : '#64748b';
      const r = Math.max(halfS * 1.45, 0.48);
      ctx.beginPath();
      ctx.arc(hx, hz, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(0.14, 1.2 / scale);
      ctx.stroke();
    }

    // Selected Seat Sightline + Target Reticle
    if (selectedSeat && selectedSeat.tier === (activeTierSeats[0]?.tier ?? 1)) {
      const [sx, , sz] = selectedSeat.position;
      ctx.save();
      ctx.strokeStyle = 'rgba(234, 179, 8, 0.55)';
      ctx.lineWidth = Math.max(0.25, 1.4 / scale);
      ctx.setLineDash([1.5, 1.5]);
      ctx.beginPath();
      ctx.moveTo(sx, sz);
      ctx.lineTo(0, 0);
      ctx.stroke();
      ctx.restore();

      const outerR = Math.max(1.2, 8 / scale);
      const innerR = Math.max(0.55, 3.8 / scale);
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = Math.max(0.25, 2 / scale);
      ctx.beginPath();
      ctx.arc(sx, sz, outerR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#eab308';
      ctx.beginPath();
      ctx.arc(sx, sz, innerR, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(0.15, 1.2 / scale);
      ctx.stroke();
    }

    // Pitch-Side Sector Labels
    ctx.font = '700 3.6px "Chakra Petch", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const drawLabel = (text: string, lx: number, lz: number, sec: SectorId) => {
      ctx.fillStyle = selectedSector === sec ? '#fbbf24' : '#94a3b8';
      ctx.fillText(text, lx, lz);
    };
    drawLabel(t.sectors.canvas.NORTH, 0, -HALF_PITCH_Z - 4.2, 'NORTH');
    drawLabel(t.sectors.canvas.SOUTH, 0, HALF_PITCH_Z + 4.5, 'SOUTH');
    drawLabel(t.sectors.canvas.EAST, HALF_PITCH_X + 6.4, 0, 'EAST');
    drawLabel(t.sectors.canvas.WEST, -HALF_PITCH_X - 6.4, 0, 'WEST');

    ctx.restore();
  }, [
    activeTierSeats,
    baseScale,
    cachedBowlCanvas,
    drawStaticBowlLayer,
    hoveredSeat,
    pan,
    seatVisualSize,
    selectedSeat,
    selectedSector,
    size,
    t,
    zoom,
  ]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    pointersRef.current.set(e.pointerId, { x: sx, y: sy });
    e.currentTarget.setPointerCapture(e.pointerId);

    if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      pinchStartDistRef.current = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      dragRef.current.active = false;
      return;
    }

    dragRef.current = {
      active: true,
      startX: sx,
      startY: sy,
      startPanX: pan.x,
      startPanY: pan.y,
      movedPx: 0,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;

    if (pointersRef.current.has(e.pointerId)) {
      pointersRef.current.set(e.pointerId, { x: sx, y: sy });
    }

    // Two-finger pinch zoom for touch devices
    if (pointersRef.current.size === 2 && pinchStartDistRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      if (dist > 10 && pinchStartDistRef.current > 10) {
        const ratio = dist / pinchStartDistRef.current;
        pinchStartDistRef.current = dist;

        const mx = (pts[0].x + pts[1].x) * 0.5;
        const my = (pts[0].y + pts[1].y) * 0.5;
        const curZoom = zoomRef.current;
        const curPan = panRef.current;
        const curScale = baseScale * curZoom;
        const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, curZoom * ratio));
        const nextScale = baseScale * nextZoom;

        const wx = curPan.x + (mx - size.width / 2) / curScale;
        const wz = curPan.y + (my - size.height / 2) / curScale;
        const nextPan = clampPan(
          wx - (mx - size.width / 2) / nextScale,
          wz - (my - size.height / 2) / nextScale,
          nextZoom
        );
        setZoom(nextZoom);
        setPan(nextPan);
      }
      return;
    }

    if (dragRef.current.active) {
      const dx = sx - dragRef.current.startX;
      const dy = sy - dragRef.current.startY;
      dragRef.current.movedPx = Math.hypot(dx, dy);

      if (dragRef.current.movedPx > 3) {
        const scale = baseScale * zoomRef.current;
        const nextPan = clampPan(
          dragRef.current.startPanX - dx / scale,
          dragRef.current.startPanY - dy / scale,
          zoomRef.current
        );
        setPan(nextPan);
        setHoveredSeat(null);
        return;
      }
    }

    if (e.pointerType === 'mouse') {
      const found = findSeatAtScreenPoint(sx, sy);
      setHoveredSeat(found);
      setTooltipPos(found ? { x: sx, y: sy } : null);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchStartDistRef.current = null;
    }
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const moved = dragRef.current.movedPx;
    const wasActive = dragRef.current.active;
    dragRef.current.active = false;

    if (wasActive && moved < 6) {
      const rect = e.currentTarget.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const found = findSeatAtScreenPoint(sx, sy);
      if (found && found.isAvailable) {
        onSelectSeat(found.id);
      }
    }
  };

  const handleDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const found = findSeatAtScreenPoint(
      e.clientX - rect.left,
      e.clientY - rect.top
    );
    if (found && found.isAvailable) {
      onDoubleClickSeat(found.id);
    }
  };

  const handleZoomButton = (mult: number) => {
    const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoom * mult));
    setZoom(nextZoom);
    setPan((p) => clampPan(p.x, p.y, nextZoom));
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  return (
    <div
      dir="ltr"
      ref={containerRef}
      className="relative w-full h-[330px] sm:h-auto sm:aspect-[16/10] sm:min-h-[390px] rounded-lg bg-[#09090b] border border-white/[0.08] overflow-hidden select-none"
    >
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={() => {
          dragRef.current.active = false;
          pointersRef.current.clear();
          pinchStartDistRef.current = null;
          setHoveredSeat(null);
        }}
        onDoubleClick={handleDoubleClick}
        style={{ touchAction: 'none' }}
        className={`w-full h-full block touch-none ${
          hoveredSeat?.isAvailable
            ? 'cursor-pointer'
            : zoom > 1.05
              ? 'cursor-grab active:cursor-grabbing'
              : 'cursor-crosshair'
        }`}
      />

      {/* Top-Right Interactive Zoom & Reset Controls */}
      <div className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 flex items-center gap-0.5 bg-zinc-950/85 border border-white/10 backdrop-blur-md rounded-lg p-1 shadow-lg">
        <button
          type="button"
          onClick={() => handleZoomButton(1.4)}
          title={t.map2d.zoomIn}
          aria-label={t.map2d.zoomInAria}
          className="w-7 h-7 rounded-md hover:bg-zinc-800 text-zinc-200 flex items-center justify-center transition-colors"
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={1.75} />
        </button>
        <span className="font-mono text-[11px] text-zinc-300 px-1.5 tabular-nums min-w-[40px] text-center">
          {zoom.toFixed(1)}x
        </span>
        <button
          type="button"
          onClick={() => handleZoomButton(1 / 1.4)}
          disabled={zoom <= 1.01}
          title={t.map2d.zoomOut}
          aria-label={t.map2d.zoomOutAria}
          className="w-7 h-7 rounded-md hover:bg-zinc-800 disabled:opacity-40 text-zinc-200 flex items-center justify-center transition-colors"
        >
          <Minus className="w-3.5 h-3.5" strokeWidth={1.75} />
        </button>
        {zoom > 1.05 && (
          <button
            type="button"
            onClick={handleResetView}
            title={t.map2d.showFullBowl}
            className="inline-flex items-center gap-1 px-2 h-7 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-white/15 text-[11px] font-medium text-zinc-200 transition-colors"
          >
            <RotateCcw className="w-3 h-3" strokeWidth={1.75} />
            {t.map2d.reset}
          </button>
        )}
      </div>

      {/* Bottom-Left Quick Hint */}
      <div
        dir={dir}
        className="pointer-events-none absolute bottom-2.5 left-3 hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-zinc-950/80 border border-white/10 text-[11px] text-zinc-400 backdrop-blur-md"
      >
        <Maximize2 className="w-3 h-3 text-zinc-400" strokeWidth={1.75} />
        {t.map2d.quickHint}
      </div>

      {/* Floating Seat Hover Tooltip */}
      {hoveredSeat && tooltipPos && (
        <div
          dir={dir}
          className="pointer-events-none absolute z-10 bg-zinc-950/90 border border-white/10 rounded-lg px-3 py-2 text-xs shadow-xl backdrop-blur-md whitespace-nowrap"
          style={{
            left: Math.min(size.width - 230, Math.max(12, tooltipPos.x + 14)),
            top: Math.max(12, tooltipPos.y - 68),
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <span className="font-semibold text-white">
              {t.portal.sectionTitle(hoveredSeat.sectionNumber)}
            </span>
            <span className="font-mono text-[10px] text-zinc-400">
              {hoveredSeat.id}
            </span>
          </div>
          <div className="text-zinc-300 mt-0.5 tabular-nums">
            {t.map2d.tooltipRowSeatPrice(
              hoveredSeat.row,
              hoveredSeat.seatNumber,
              hoveredSeat.isAvailable ? formatPrice(hoveredSeat.price) : t.map2d.taken
            )}
          </div>
          <div className="text-[10px] text-zinc-400 mt-0.5">
            {t.map2d.tooltipDoubleClick3D(hoveredSeat.isCoveredByRoof)}
          </div>
        </div>
      )}
    </div>
  );
}
