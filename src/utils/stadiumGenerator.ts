import type {
  BowlGeometryParams,
  SeatData,
  SectorId,
  StadiumConfig,
} from '../types/stadium';

export const PITCH_LENGTH = 105;
export const PITCH_WIDTH = 68;
export const HALF_PITCH_X = PITCH_LENGTH / 2; // 52.5m
export const HALF_PITCH_Z = PITCH_WIDTH / 2;  // 34.0m
export const STEP_DEPTH = 0.85;
export const TIER1_BASE_Y = 1.2;
export const SEAT_FRONT_MARGIN = 0.65;
export const RAILING_HEIGHT = 1.05;
export const MAX_INSTANCED_SEATS = 60000;
export const SERVICE_FEE_RATE = 0.08;

export function calculateTicketBilling(ticketPriceUsd: number): {
  base: number;
  serviceFee: number;
  total: number;
} {
  const base = Math.max(0, Math.round(ticketPriceUsd));
  const serviceFee = Math.round(base * SERVICE_FEE_RATE);
  return {
    base,
    serviceFee,
    total: base + serviceFee,
  };
}

export function formatUsd(amount: number): string {
  return `$${Math.round(amount).toLocaleString('en-US')}`;
}

export const SECTOR_ORDER: SectorId[] = ['NORTH', 'SOUTH', 'EAST', 'WEST'];
export const CLOCKWISE_SECTORS: SectorId[] = ['NORTH', 'EAST', 'SOUTH', 'WEST'];

export interface BowlSample {
  x: number;
  z: number;
  nx: number; // Outward unit normal X
  nz: number; // Outward unit normal Z
  sector: SectorId;
}

export function getSectorAisleCount(sector: SectorId, seatsPerRow: number): number {
  if (seatsPerRow < 28) return 1;
  if (sector === 'NORTH' || sector === 'SOUTH') return seatsPerRow >= 56 ? 3 : 2;
  return seatsPerRow >= 48 ? 2 : 1;
}

export function getSectorAisleFractions(
  sector: SectorId,
  seatsPerRow: number,
  aisleGapNorm: number
): number[] {
  const aisles = getSectorAisleCount(sector, seatsPerRow);
  const blocks = aisles + 1;
  const usable = Math.max(0.5, 1 - aisles * aisleGapNorm);
  const res: number[] = [];
  for (let i = 1; i <= aisles; i++) {
    res.push((i / blocks) * usable + (i - 0.5) * aisleGapNorm);
  }
  return res;
}

function computeSeatAlongNorm(
  seatNum: number,
  seatsPerRow: number,
  aisles: number,
  aisleGapNorm: number
): number {
  if (seatsPerRow <= 1) return 0.5;
  const blocks = aisles + 1;
  const totalGap = aisles * aisleGapNorm;
  const usable = Math.max(0.5, 1 - totalGap);
  const t = (seatNum - 1) / (seatsPerRow - 1);
  const blockIdx = Math.min(blocks - 1, Math.floor(((seatNum - 1) * blocks) / seatsPerRow));
  return blockIdx * aisleGapNorm + t * usable;
}

/**
 * Computes consistent dimensional parameters shared between the seat generator,
 * closed 3D architectural geometry (stands, railings, trusses, roof), and 2D map.
 */
export function getBowlGeometryParams(config: StadiumConfig): BowlGeometryParams {
  const clampedAngle = Math.min(45, Math.max(20, config.tierAngleDeg));
  const stepHeight = STEP_DEPTH * Math.tan((clampedAngle * Math.PI) / 180);
  const rows = Math.max(1, config.rowsPerTier);
  const tiers = config.tiers === 2 ? 2 : 1;

  const isOval = config.shape === 'oval';
  const isModernEuropean =
    !isOval &&
    (config.archStyle === 'modern-european' || config.id === 'modern-european');

  // Authentic stadium typology dimensions
  const sidelineOffsetM = isOval ? 15.0 : isModernEuropean ? 6.0 : 5.5;
  const endlineOffsetM = isOval ? 25.5 : isModernEuropean ? 8.0 : 7.5;
  const rectCornerRadius = isModernEuropean ? 18.5 : 9.0;
  const vipRibbonHeight = isModernEuropean ? 2.5 : 1.4;

  const tier1TopRowY = TIER1_BASE_Y + (rows - 1) * stepHeight;
  const tier2StartOffset = Math.max(0, rows - 4) * STEP_DEPTH;
  const tier2BaseY =
    tier1TopRowY + (isModernEuropean ? vipRibbonHeight + 1.5 : 3.5);

  const maxOffset =
    tiers === 2
      ? tier2StartOffset + rows * STEP_DEPTH
      : rows * STEP_DEPTH;

  const bowlDepth = maxOffset;

  const topY =
    tiers === 2
      ? tier2BaseY + rows * stepHeight
      : TIER1_BASE_Y + rows * stepHeight;

  const roofOuterOffset = maxOffset + 1.6;
  const roofInnerOffset = config.hasRoof
    ? roofOuterOffset - bowlDepth * Math.min(0.85, Math.max(0.15, config.roofCoverage))
    : roofOuterOffset + 100;
  const roofY = topY + (isModernEuropean ? 5.4 : 4.8);

  const seatsPerRow = Math.max(1, config.seatsPerRow);
  const rectLongSpan = Math.min(106, Math.max(46, (seatsPerRow - 1) * 1.15 + 4));
  const rectShortSpan = Math.min(70, Math.max(36, (seatsPerRow - 1) * 1.15 + 4));

  return {
    pitchLength: PITCH_LENGTH,
    pitchWidth: PITCH_WIDTH,
    stepDepth: STEP_DEPTH,
    stepHeight,
    tier1BaseY: TIER1_BASE_Y,
    tier2StartOffset,
    tier2BaseY,
    maxOffset,
    bowlDepth,
    roofInnerOffset,
    roofOuterOffset,
    roofY,
    vipRibbonHeight,
    sidelineOffsetM,
    endlineOffsetM,
    rectSideOffset: HALF_PITCH_Z + sidelineOffsetM,
    rectEndOffset: HALF_PITCH_X + endlineOffsetM,
    rectCornerRadius,
    rectLongSpan,
    rectShortSpan,
    // Oval Olympic track (+15m sideline clearance, 8 lanes x 1.22m = 9.76m track width)
    ovalStraightHalf: 43.0,
    ovalEndRadiusX: 37.5,               // 43 + 37.5 = 80.5m (clears 52.5m + track + D-zone)
    ovalSideRadiusZ: HALF_PITCH_Z + 15, // 49.0m (inner curb at 39.24m -> 5.24m clear of 34m touchline)
    trackWidth: isOval ? 9.76 : 0,
  };
}

function resampleUniformLoop(
  raw: BowlSample[],
  totalSamples: number
): BowlSample[] {
  const n = raw.length;
  const cumLen = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) {
    const a = raw[i];
    const b = raw[(i + 1) % n];
    cumLen[i + 1] = cumLen[i] + Math.hypot(b.x - a.x, b.z - a.z);
  }
  const totalLen = cumLen[n];
  const resampled: BowlSample[] = [];
  let cursor = 0;

  for (let i = 0; i < totalSamples; i++) {
    const target = (i / totalSamples) * totalLen;
    while (cursor < n - 1 && cumLen[cursor + 1] < target) {
      cursor++;
    }
    const segLen = cumLen[cursor + 1] - cumLen[cursor] || 1;
    const alpha = (target - cumLen[cursor]) / segLen;
    const a = raw[cursor];
    const b = raw[(cursor + 1) % n];
    const nx = a.nx + (b.nx - a.nx) * alpha;
    const nz = a.nz + (b.nz - a.nz) * alpha;
    const nLen = Math.hypot(nx, nz) || 1;
    resampled.push({
      x: a.x + (b.x - a.x) * alpha,
      z: a.z + (b.z - a.z) * alpha,
      nx: nx / nLen,
      nz: nz / nLen,
      sector: alpha < 0.5 ? a.sector : b.sector,
    });
  }
  return resampled;
}

/**
 * Generates an arc-length-uniform lookup table around the closed C1-continuous bowl
 * (works seamlessly for both rounded-rectangular and oval stadium shapes).
 */
export function buildBowlPerimeterPoints(
  shape: StadiumConfig['shape'],
  params: BowlGeometryParams,
  samplesPerSegment = 96
): BowlSample[] {
  const raw: BowlSample[] = [];

  if (shape === 'rectangular') {
    const R = params.rectCornerRadius;
    const sx = params.rectEndOffset - R; // 49.5m
    const sz = params.rectSideOffset - R; // 29.0m

    // 1. North Straight (-sx -> +sx)
    for (let i = 0; i < samplesPerSegment; i++) {
      const t = i / samplesPerSegment;
      raw.push({
        x: -sx + t * (2 * sx),
        z: -params.rectSideOffset,
        nx: 0,
        nz: -1,
        sector: 'NORTH',
      });
    }
    // 2. North-East Corner (-PI/2 -> 0)
    const cornerSamples = Math.max(24, Math.floor(samplesPerSegment * 0.5));
    for (let i = 0; i < cornerSamples; i++) {
      const a = -Math.PI / 2 + (i / cornerSamples) * (Math.PI / 2);
      const c = Math.cos(a);
      const s = Math.sin(a);
      raw.push({
        x: sx + R * c,
        z: -sz + R * s,
        nx: c,
        nz: s,
        sector: a < -Math.PI / 4 ? 'NORTH' : 'EAST',
      });
    }
    // 3. East Straight (-sz -> +sz)
    for (let i = 0; i < samplesPerSegment; i++) {
      const t = i / samplesPerSegment;
      raw.push({
        x: params.rectEndOffset,
        z: -sz + t * (2 * sz),
        nx: 1,
        nz: 0,
        sector: 'EAST',
      });
    }
    // 4. South-East Corner (0 -> PI/2)
    for (let i = 0; i < cornerSamples; i++) {
      const a = (i / cornerSamples) * (Math.PI / 2);
      const c = Math.cos(a);
      const s = Math.sin(a);
      raw.push({
        x: sx + R * c,
        z: sz + R * s,
        nx: c,
        nz: s,
        sector: a < Math.PI / 4 ? 'EAST' : 'SOUTH',
      });
    }
    // 5. South Straight (+sx -> -sx)
    for (let i = 0; i < samplesPerSegment; i++) {
      const t = i / samplesPerSegment;
      raw.push({
        x: sx - t * (2 * sx),
        z: params.rectSideOffset,
        nx: 0,
        nz: 1,
        sector: 'SOUTH',
      });
    }
    // 6. South-West Corner (PI/2 -> PI)
    for (let i = 0; i < cornerSamples; i++) {
      const a = Math.PI / 2 + (i / cornerSamples) * (Math.PI / 2);
      const c = Math.cos(a);
      const s = Math.sin(a);
      raw.push({
        x: -sx + R * c,
        z: sz + R * s,
        nx: c,
        nz: s,
        sector: a < (3 * Math.PI) / 4 ? 'SOUTH' : 'WEST',
      });
    }
    // 7. West Straight (+sz -> -sz)
    for (let i = 0; i < samplesPerSegment; i++) {
      const t = i / samplesPerSegment;
      raw.push({
        x: -params.rectEndOffset,
        z: sz - t * (2 * sz),
        nx: -1,
        nz: 0,
        sector: 'WEST',
      });
    }
    // 8. North-West Corner (PI -> 3*PI/2)
    for (let i = 0; i < cornerSamples; i++) {
      const a = Math.PI + (i / cornerSamples) * (Math.PI / 2);
      const c = Math.cos(a);
      const s = Math.sin(a);
      raw.push({
        x: -sx + R * c,
        z: -sz + R * s,
        nx: c,
        nz: s,
        sector: a < (5 * Math.PI) / 4 ? 'WEST' : 'NORTH',
      });
    }

    return resampleUniformLoop(raw, samplesPerSegment * 4);
  }

  // Oval perimeter: North straight -> East elliptical arc -> South straight -> West elliptical arc
  const { ovalStraightHalf: S, ovalEndRadiusX: rx, ovalSideRadiusZ: rz } = params;
  for (let i = 0; i < samplesPerSegment; i++) {
    const t = i / samplesPerSegment;
    raw.push({ x: -S + t * (2 * S), z: -rz, nx: 0, nz: -1, sector: 'NORTH' });
  }
  for (let i = 0; i < samplesPerSegment; i++) {
    const a = -Math.PI / 2 + (i / samplesPerSegment) * Math.PI;
    const rawNx = rz * Math.cos(a);
    const rawNz = rx * Math.sin(a);
    const len = Math.hypot(rawNx, rawNz) || 1;
    raw.push({
      x: S + rx * Math.cos(a),
      z: rz * Math.sin(a),
      nx: rawNx / len,
      nz: rawNz / len,
      sector: a < -Math.PI / 4 ? 'NORTH' : a > Math.PI / 4 ? 'SOUTH' : 'EAST',
    });
  }
  for (let i = 0; i < samplesPerSegment; i++) {
    const t = i / samplesPerSegment;
    raw.push({ x: S - t * (2 * S), z: rz, nx: 0, nz: 1, sector: 'SOUTH' });
  }
  for (let i = 0; i < samplesPerSegment; i++) {
    const a = Math.PI / 2 + (i / samplesPerSegment) * Math.PI;
    const rawNx = rz * Math.cos(a);
    const rawNz = rx * Math.sin(a);
    const len = Math.hypot(rawNx, rawNz) || 1;
    raw.push({
      x: -S + rx * Math.cos(a),
      z: rz * Math.sin(a),
      nx: rawNx / len,
      nz: rawNz / len,
      sector:
        a < (3 * Math.PI) / 4
          ? 'SOUTH'
          : a > (5 * Math.PI) / 4
            ? 'NORTH'
            : 'WEST',
    });
  }

  return resampleUniformLoop(raw, samplesPerSegment * 4);
}

/**
 * Legacy-compatible alias for oval callers.
 */
export function buildOvalPerimeterPoints(
  params: BowlGeometryParams,
  samplesPerSegment = 96
): BowlSample[] {
  return buildBowlPerimeterPoints('oval', params, samplesPerSegment);
}

/**
 * Partitions uniform perimeter samples into 4 contiguous sector buckets in clockwise order.
 */
export function partitionBowlSamplesBySector(
  samples: BowlSample[]
): Record<SectorId, BowlSample[]> {
  const buckets: Record<SectorId, BowlSample[]> = {
    NORTH: [],
    EAST: [],
    SOUTH: [],
    WEST: [],
  };
  const northStartIdx = samples.findIndex(
    (s, idx) =>
      s.sector === 'NORTH' &&
      samples[(idx - 1 + samples.length) % samples.length].sector === 'WEST'
  );
  const startIdx = northStartIdx >= 0 ? northStartIdx : 0;
  for (let i = 0; i < samples.length; i++) {
    const sample = samples[(startIdx + i) % samples.length];
    buckets[sample.sector].push(sample);
  }
  return buckets;
}

/**
 * Returns exact perimeter positions for ALL stairway aisles (both internal block dividers
 * and the 4 sector-to-sector boundary aisles) around the closed bowl.
 */
export function getClosedBowlAisleSamples(
  config: StadiumConfig,
  params: BowlGeometryParams
): BowlSample[] {
  const samples = buildBowlPerimeterPoints(config.shape, params, 100);
  const buckets = partitionBowlSamplesBySector(samples);
  const result: BowlSample[] = [];
  const aisleGapNorm = 0.022;

  for (const sector of CLOCKWISE_SECTORS) {
    const bucket = buckets[sector];
    if (bucket.length < 2) continue;
    // Boundary aisle at start of this sector (separating from previous sector)
    result.push(bucket[0]);

    // Internal block divider aisles inside this sector
    const fracs = getSectorAisleFractions(sector, config.seatsPerRow, aisleGapNorm);
    for (const f of fracs) {
      const frac = 0.022 + f * 0.956;
      const idx = Math.min(
        bucket.length - 1,
        Math.round(frac * (bucket.length - 1))
      );
      result.push(bucket[idx]);
    }
  }
  return result;
}

function computeSeatAvailability(
  tier: number,
  sectorIdx: number,
  row: number,
  seatNumber: number
): boolean {
  if (tier === 1 && sectorIdx === 0 && row === 8 && seatNumber >= 12 && seatNumber <= 18) {
    return true;
  }
  const group = Math.floor((seatNumber - 1) / 3);
  let h = (tier * 374761393 + sectorIdx * 668265263 + row * 1274126177 + group * 2246822519) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  const val = ((h ^ (h >>> 16)) >>> 0) % 100;
  return val >= 25;
}

function computeSeatPrice(
  sector: SectorId,
  tier: number,
  row: number,
  rowsPerTier: number,
  x: number
): number {
  const rowProgress = rowsPerTier > 1 ? (row - 1) / (rowsPerTier - 1) : 0.5;
  const isSideline = sector === 'NORTH' || sector === 'SOUTH';

  if (!isSideline) {
    // Behind-goal sectors: $45 (upper tier back) .. $85 (lower bowl sweet spot)
    const tierBase = tier === 1 ? 78 : 60;
    const raw = tierBase - rowProgress * 16;
    return Math.max(45, Math.round(raw / 5) * 5);
  }

  // Sideline sectors: $85 (wings/upper) .. $140 (Premium) .. $290 (VIP midfield box/lower-mid)
  const centerFactor = Math.max(0, 1 - Math.abs(x) / HALF_PITCH_X);
  let raw: number;
  if (tier === 1) {
    const rowSweetSpot = Math.max(0, 1 - Math.abs(rowProgress - 0.36) * 2.1);
    const vipBonus = centerFactor > 0.5 ? 40 * rowSweetSpot * ((centerFactor - 0.5) / 0.5) : 0;
    raw = 85 + centerFactor * 165 + vipBonus;
  } else {
    raw = 65 + centerFactor * 75 + (1 - rowProgress) * 25;
  }
  return Math.max(45, Math.min(290, Math.round(raw / 5) * 5));
}

/**
 * Pure generator turning a StadiumConfig into a completely closed stadium bowl
 * (both rounded-rectangular and oval) with numbered sections (101..114, 201..214).
 */
export function generateStadiumSeats(config: StadiumConfig): SeatData[] {
  const params = getBowlGeometryParams(config);
  const tiers = config.tiers === 2 ? 2 : 1;
  const rowsPerTier = Math.max(1, config.rowsPerTier);
  const seatsPerRow = Math.max(1, config.seatsPerRow);

  const perimeter = buildBowlPerimeterPoints(config.shape, params, 100);
  const sectorBuckets = partitionBowlSamplesBySector(perimeter);
  const aisleGapNorm = 0.022;

  // Precompute starting section index per sector clockwise (101..114)
  const sectorBaseOffset: Record<SectorId, number> = {
    NORTH: 1,
    EAST: 1,
    SOUTH: 1,
    WEST: 1,
  };
  let running = 1;
  for (const sec of CLOCKWISE_SECTORS) {
    sectorBaseOffset[sec] = running;
    running += getSectorAisleCount(sec, seatsPerRow) + 1;
  }

  const seats: SeatData[] = [];

  for (let tier = 1; tier <= tiers; tier++) {
    const tierOffsetStart = tier === 1 ? 0 : params.tier2StartOffset;
    const tierBaseY = tier === 1 ? params.tier1BaseY : params.tier2BaseY;
    const tierSectionBase = tier * 100;

    for (let sectorIdx = 0; sectorIdx < SECTOR_ORDER.length; sectorIdx++) {
      const sector = SECTOR_ORDER[sectorIdx];
      const bucket = sectorBuckets[sector];
      if (bucket.length === 0) continue;

      const aisles = getSectorAisleCount(sector, seatsPerRow);
      const blocks = aisles + 1;
      const startSecNum = tierSectionBase + sectorBaseOffset[sector];

      for (let row = 1; row <= rowsPerTier; row++) {
        const rIdx = row - 1;
        const radialOffset = tierOffsetStart + SEAT_FRONT_MARGIN + rIdx * params.stepDepth;
        const y = tierBaseY + rIdx * params.stepHeight;
        const coveredByRoofCanopy =
          config.hasRoof &&
          radialOffset >= params.roofInnerOffset &&
          radialOffset <= params.roofOuterOffset;
        const coveredByUpperTier =
          tiers === 2 &&
          tier === 1 &&
          radialOffset >= params.tier2StartOffset;
        const isCoveredByRoof = coveredByRoofCanopy || coveredByUpperTier;

        for (let seatNum = 1; seatNum <= seatsPerRow; seatNum++) {
          // Leave clean margin (0.022..0.978) at sector boundary aisles
          const norm = computeSeatAlongNorm(seatNum, seatsPerRow, aisles, aisleGapNorm);
          const frac = 0.022 + norm * 0.956;
          const exactIdx = frac * (bucket.length - 1);
          const idx0 = Math.floor(exactIdx);
          const idx1 = Math.min(bucket.length - 1, idx0 + 1);
          const t = exactIdx - idx0;

          const s0 = bucket[idx0];
          const s1 = bucket[idx1];
          const bx = s0.x + (s1.x - s0.x) * t;
          const bz = s0.z + (s1.z - s0.z) * t;
          const bnx = s0.nx + (s1.nx - s0.nx) * t;
          const bnz = s0.nz + (s1.nz - s0.nz) * t;
          const nLen = Math.hypot(bnx, bnz) || 1;

          const x = bx + (bnx / nLen) * radialOffset;
          const z = bz + (bnz / nLen) * radialOffset;
          const rotationY = Math.atan2(-x, -z);

          const blockIdx = Math.min(
            blocks - 1,
            Math.floor(((seatNum - 1) * blocks) / seatsPerRow)
          );
          const sectionNumber = startSecNum + blockIdx;

          const rPad = String(row).padStart(2, '0');
          const cPad = String(seatNum).padStart(2, '0');

          seats.push({
            id: `T${tier}-S_${sector}-R${rPad}-C${cPad}`,
            tier,
            sector,
            sectionNumber,
            row,
            seatNumber: seatNum,
            position: [
              Number(x.toFixed(3)),
              Number(y.toFixed(3)),
              Number(z.toFixed(3)),
            ],
            rotationY,
            price: computeSeatPrice(sector, tier, row, rowsPerTier, x),
            isCoveredByRoof,
            isAvailable: computeSeatAvailability(tier, sectorIdx, row, seatNum),
          });
        }
      }
    }
  }

  return seats;
}
