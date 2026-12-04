import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { getTranslation } from '../i18n';
import type {
  CameraViewMode,
  GraphicsQualityMode,
  SeatData,
  SectorId,
  StadiumConfig,
  StanceMode,
  WeatherMode,
} from '../types/stadium';
import {
  generateStadiumSeats,
  MAX_INSTANCED_SEATS,
} from '../utils/stadiumGenerator';

export interface StadiumPreset {
  id: 'classic-english' | 'modern-european' | 'olympic';
  label: string;
  subtitle: string;
  archSummary: string;
  specs: {
    bowlType: string;
    distanceToPitch: string;
    rakeAngle: string;
  };
  config: StadiumConfig;
}

export const STADIUM_PRESETS: StadiumPreset[] = [
  {
    id: 'classic-english',
    label: 'Classic English Bowl',
    subtitle: 'Old Trafford / Anfield',
    archSummary:
      'Rectangular pitch-hugging football bowl, steep 34° rake, overhanging Tier 2, and deep canopy covering up to 70% of seats.',
    specs: {
      bowlType: 'Rect. · 2 tiers',
      distanceToPitch: '5.5/7.5m',
      rakeAngle: '34°',
    },
    config: {
      id: 'classic-english',
      name: 'Classic English Bowl',
      archStyle: 'classic-english',
      shape: 'rectangular',
      tiers: 2,
      rowsPerTier: 24,
      seatsPerRow: 96,
      tierAngleDeg: 34,
      hasRoof: true,
      roofCoverage: 0.75,
    },
  },
  {
    id: 'modern-european',
    label: 'Modern European Arena',
    subtitle: 'Allianz Arena / Bernabéu',
    archSummary:
      'Compact rounded-corner bowl with tall tiers, continuous VIP skybox band, and truss-supported canopy roof.',
    specs: {
      bowlType: 'Euro · 2 tiers',
      distanceToPitch: '6.0/8.0m',
      rakeAngle: '35°',
    },
    config: {
      id: 'modern-european',
      name: 'Modern European Arena',
      archStyle: 'modern-european',
      shape: 'rectangular',
      tiers: 2,
      rowsPerTier: 28,
      seatsPerRow: 108,
      tierAngleDeg: 35,
      hasRoof: true,
      roofCoverage: 0.68,
    },
  },
  {
    id: 'olympic',
    label: 'Olympic Stadium',
    subtitle: 'Olympiastadion / Stade de France',
    archSummary:
      'Wide oval bowl with 8-lane athletics tracks (+15m), shallow 26° rake, and canopy shelter above the upper tier.',
    specs: {
      bowlType: 'Oval · +15m track',
      distanceToPitch: '15/25.5m',
      rakeAngle: '26°',
    },
    config: {
      id: 'olympic',
      name: 'Olympic Stadium',
      archStyle: 'olympic',
      shape: 'oval',
      tiers: 2,
      rowsPerTier: 22,
      seatsPerRow: 96,
      tierAngleDeg: 26,
      hasRoof: true,
      roofCoverage: 0.42,
    },
  },
];

function buildSeatLookup(seats: SeatData[]): Map<string, SeatData> {
  const map = new Map<string, SeatData>();
  for (let i = 0; i < seats.length; i++) {
    map.set(seats[i].id, seats[i]);
  }
  return map;
}

function pickDefaultSeat(
  seats: SeatData[],
  preferredId: string | null,
  preferredSector: SectorId,
  preferredTier: number
): SeatData | null {
  if (preferredId) {
    const existing = seats.find((s) => s.id === preferredId && s.isAvailable);
    if (existing) return existing;
  }
  // Prefer Tier 1 or requested tier in preferred sector near middle row & center column
  const candidates = seats.filter(
    (s) => s.isAvailable && s.sector === preferredSector && s.tier === preferredTier
  );
  if (candidates.length > 0) {
    const mid = candidates[Math.floor(candidates.length * 0.4)];
    return mid;
  }
  const sectorFallback = seats.find(
    (s) => s.isAvailable && s.sector === preferredSector
  );
  if (sectorFallback) return sectorFallback;
  return seats.find((s) => s.isAvailable) ?? seats[0] ?? null;
}

function sanitizeConfig(raw: StadiumConfig): StadiumConfig {
  const tiers = raw.tiers === 2 ? 2 : 1;
  const rowsPerTier = Math.max(10, Math.min(40, Math.round(raw.rowsPerTier)));
  // Keep total seat count <= MAX_INSTANCED_SEATS (60,000)
  const maxSeatsPerRow = Math.floor(MAX_INSTANCED_SEATS / (tiers * 4 * rowsPerTier));
  const seatsPerRow = Math.max(
    20,
    Math.min(maxSeatsPerRow, Math.round(raw.seatsPerRow))
  );
  return {
    ...raw,
    tiers,
    rowsPerTier,
    seatsPerRow,
    tierAngleDeg: Math.max(22, Math.min(42, Math.round(raw.tierAngleDeg))),
    roofCoverage: Math.max(0.2, Math.min(0.8, Number(raw.roofCoverage.toFixed(2)))),
  };
}

export interface StadiumState {
  config: StadiumConfig;
  seats: SeatData[];
  seatMap: Map<string, SeatData>;
  selectedSector: SectorId;
  selectedTier: number;
  selectedSeatId: string | null;
  hoveredSeatId: string | null;
  hoveredSectionNumber: number | null;
  cameraViewMode: CameraViewMode;
  is3DModalOpen: boolean;
  isAdminMode: boolean;
  weather: WeatherMode;
  stance: StanceMode;
  fov: number;
  qualityMode: GraphicsQualityMode;
  autoDegraded: boolean;
  bookedSeatId: string | null;
}

export interface StadiumActions {
  updateConfig: (patch: Partial<StadiumConfig>) => void;
  applyPreset: (presetId: string) => void;
  importConfigJson: (jsonText: string) => { ok: boolean; error?: string };
  selectSeat: (seatId: string | null) => void;
  setHoveredSeat: (seatId: string | null) => void;
  setHoveredSectionNumber: (sectionNumber: number | null) => void;
  setCameraViewMode: (mode: CameraViewMode) => void;
  diveToSeat: (seatId: string) => void;
  setSelectedSector: (sector: SectorId) => void;
  setSelectedTier: (tier: number) => void;
  open3DModal: (seatId?: string, initialViewMode?: CameraViewMode) => void;
  close3DModal: () => void;
  toggleAdminMode: (force?: boolean) => void;
  setWeather: (weather: WeatherMode) => void;
  setStance: (stance: StanceMode) => void;
  setFov: (fov: number) => void;
  setQualityMode: (mode: GraphicsQualityMode) => void;
  setAutoDegraded: (degraded: boolean) => void;
  confirmBooking: (seatId: string) => void;
  clearBookingConfirmation: () => void;
}

export type StadiumStore = StadiumState & StadiumActions;

const initialConfig = STADIUM_PRESETS[0].config;
const initialSeats = generateStadiumSeats(initialConfig);
const initialSeatMap = buildSeatLookup(initialSeats);
const initialSeat = pickDefaultSeat(initialSeats, null, 'NORTH', 1);

export const useStadiumStore = create<StadiumStore>()(
  subscribeWithSelector((set, get) => ({
    config: initialConfig,
    seats: initialSeats,
    seatMap: initialSeatMap,
    selectedSector: initialSeat?.sector ?? 'NORTH',
    selectedTier: initialSeat?.tier ?? 1,
    selectedSeatId: initialSeat?.id ?? null,
    hoveredSeatId: null,
    hoveredSectionNumber: null,
    cameraViewMode: 'seat',
    is3DModalOpen: false,
    isAdminMode: false,
    weather: 'day',
    stance: 'sitting',
    fov: 75,
    qualityMode: 'auto',
    autoDegraded: false,
    bookedSeatId: null,

    updateConfig: (patch) => {
      const prev = get();
      const nextConfig = sanitizeConfig({ ...prev.config, ...patch });
      const nextSeats = generateStadiumSeats(nextConfig);
      const nextMap = buildSeatLookup(nextSeats);
      const nextTier = Math.min(prev.selectedTier, nextConfig.tiers);
      const preserved = prev.selectedSeatId ? nextMap.get(prev.selectedSeatId) : undefined;
      const nextSeat =
        preserved && preserved.isAvailable
          ? preserved
          : pickDefaultSeat(nextSeats, null, prev.selectedSector, nextTier);

      set({
        config: nextConfig,
        seats: nextSeats,
        seatMap: nextMap,
        selectedTier: nextSeat?.tier ?? nextTier,
        selectedSector: nextSeat?.sector ?? prev.selectedSector,
        selectedSeatId: nextSeat?.id ?? null,
        hoveredSeatId: null,
      });
    },

    applyPreset: (presetId) => {
      const preset = STADIUM_PRESETS.find((p) => p.id === presetId);
      if (!preset) return;
      const nextConfig = sanitizeConfig({ ...preset.config });
      const nextSeats = generateStadiumSeats(nextConfig);
      const nextMap = buildSeatLookup(nextSeats);
      const nextSeat = pickDefaultSeat(nextSeats, null, 'NORTH', 1);
      set({
        config: nextConfig,
        seats: nextSeats,
        seatMap: nextMap,
        selectedSector: nextSeat?.sector ?? 'NORTH',
        selectedTier: nextSeat?.tier ?? 1,
        selectedSeatId: nextSeat?.id ?? null,
        hoveredSeatId: null,
        bookedSeatId: null,
      });
    },

    importConfigJson: (jsonText) => {
      const tStore = getTranslation().store;
      try {
        const parsed = JSON.parse(jsonText) as Partial<StadiumConfig>;
        if (!parsed || typeof parsed !== 'object') {
          return { ok: false, error: tStore.invalidJsonObject };
        }
        if (parsed.shape !== 'rectangular' && parsed.shape !== 'oval') {
          return { ok: false, error: tStore.invalidShape };
        }
        if (
          typeof parsed.rowsPerTier !== 'number' ||
          typeof parsed.seatsPerRow !== 'number' ||
          typeof parsed.tierAngleDeg !== 'number'
        ) {
          return { ok: false, error: tStore.missingNumericParams };
        }

        const merged = sanitizeConfig({
          id: typeof parsed.id === 'string' && parsed.id ? parsed.id : 'imported-config',
          name:
            typeof parsed.name === 'string' && parsed.name
              ? parsed.name
              : tStore.importedVenue,
          archStyle: parsed.archStyle,
          shape: parsed.shape,
          tiers: parsed.tiers === 2 ? 2 : 1,
          rowsPerTier: parsed.rowsPerTier,
          seatsPerRow: parsed.seatsPerRow,
          tierAngleDeg: parsed.tierAngleDeg,
          hasRoof: Boolean(parsed.hasRoof),
          roofCoverage:
            typeof parsed.roofCoverage === 'number' ? parsed.roofCoverage : 0.5,
        });

        const nextSeats = generateStadiumSeats(merged);
        const nextMap = buildSeatLookup(nextSeats);
        const nextSeat = pickDefaultSeat(nextSeats, null, 'NORTH', 1);
        set({
          config: merged,
          seats: nextSeats,
          seatMap: nextMap,
          selectedSector: nextSeat?.sector ?? 'NORTH',
          selectedTier: nextSeat?.tier ?? 1,
          selectedSeatId: nextSeat?.id ?? null,
          hoveredSeatId: null,
          bookedSeatId: null,
        });
        return { ok: true };
      } catch {
        return { ok: false, error: tStore.jsonParseError };
      }
    },

    selectSeat: (seatId) => {
      if (!seatId) {
        set({ selectedSeatId: null });
        return;
      }
      const seat = get().seatMap.get(seatId);
      if (!seat || !seat.isAvailable) return;
      set({
        selectedSeatId: seat.id,
        selectedSector: seat.sector,
        selectedTier: seat.tier,
      });
    },

    setHoveredSeat: (seatId) => set({ hoveredSeatId: seatId }),

    setHoveredSectionNumber: (sectionNumber) =>
      set({ hoveredSectionNumber: sectionNumber }),

    setCameraViewMode: (mode) =>
      set({
        cameraViewMode: mode,
        hoveredSeatId: null,
        hoveredSectionNumber: null,
      }),

    diveToSeat: (seatId) => {
      const seat = get().seatMap.get(seatId);
      if (!seat || !seat.isAvailable) return;
      set({
        selectedSeatId: seat.id,
        selectedSector: seat.sector,
        selectedTier: seat.tier,
        cameraViewMode: 'seat',
        hoveredSeatId: null,
        hoveredSectionNumber: null,
      });
    },

    setSelectedSector: (sector) => {
      const prev = get();
      const currentSeat = prev.selectedSeatId
        ? prev.seatMap.get(prev.selectedSeatId)
        : undefined;
      if (currentSeat && currentSeat.sector === sector) {
        set({ selectedSector: sector });
        return;
      }
      const nextSeat = pickDefaultSeat(prev.seats, null, sector, prev.selectedTier);
      set({
        selectedSector: sector,
        selectedSeatId: nextSeat?.id ?? prev.selectedSeatId,
        selectedTier: nextSeat?.tier ?? prev.selectedTier,
      });
    },

    setSelectedTier: (tier) => {
      const prev = get();
      const clampedTier = Math.min(prev.config.tiers, Math.max(1, tier));
      const nextSeat = pickDefaultSeat(
        prev.seats,
        null,
        prev.selectedSector,
        clampedTier
      );
      set({
        selectedTier: clampedTier,
        selectedSeatId: nextSeat?.id ?? prev.selectedSeatId,
      });
    },

    open3DModal: (seatId, initialViewMode = 'seat') => {
      const prev = get();
      let targetSeatId = seatId ?? prev.selectedSeatId;
      if (targetSeatId) {
        const s = prev.seatMap.get(targetSeatId);
        if (!s || !s.isAvailable) {
          targetSeatId =
            pickDefaultSeat(prev.seats, null, prev.selectedSector, prev.selectedTier)?.id ??
            null;
        }
      } else {
        targetSeatId =
          pickDefaultSeat(prev.seats, null, prev.selectedSector, prev.selectedTier)?.id ??
          null;
      }
      const chosen = targetSeatId ? prev.seatMap.get(targetSeatId) : undefined;
      set({
        selectedSeatId: targetSeatId,
        selectedSector: chosen?.sector ?? prev.selectedSector,
        selectedTier: chosen?.tier ?? prev.selectedTier,
        cameraViewMode: initialViewMode,
        is3DModalOpen: true,
        bookedSeatId: null,
      });
    },

    close3DModal: () =>
      set({
        is3DModalOpen: false,
        hoveredSeatId: null,
        hoveredSectionNumber: null,
        cameraViewMode: 'seat',
      }),

    toggleAdminMode: (force) =>
      set((s) => ({
        isAdminMode: typeof force === 'boolean' ? force : !s.isAdminMode,
      })),

    setWeather: (weather) => set({ weather }),
    setStance: (stance) => set({ stance }),
    setFov: (fov) => set({ fov: Math.min(75, Math.max(30, fov)) }),
    setQualityMode: (qualityMode) =>
      set({
        qualityMode,
        autoDegraded: false,
      }),
    setAutoDegraded: (autoDegraded) =>
      set((s) => (s.autoDegraded === autoDegraded ? s : { autoDegraded })),

    confirmBooking: (seatId) => {
      const prev = get();
      const target = prev.seatMap.get(seatId);
      if (!target || !target.isAvailable) return;
      set({ bookedSeatId: seatId });
    },

    clearBookingConfirmation: () => set({ bookedSeatId: null }),
  }))
);
