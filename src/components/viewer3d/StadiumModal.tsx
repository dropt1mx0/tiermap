import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const NightBloomComposer = lazy(() =>
  import('./NightBloomComposer').then((m) => ({
    default: m.NightBloomComposer,
  }))
);
import {
  CloudRain,
  Compass,
  CreditCard,
  Eye,
  Gauge,
  Globe,
  Moon,
  Sun,
  User,
  Users,
  X,
  ZoomIn,
} from 'lucide-react';
import { useI18n } from '../../i18n';
import { useStadiumStore } from '../../store/useStadiumStore';
import type {
  GraphicsQualityMode,
  StanceMode,
  WeatherMode,
} from '../../types/stadium';
import {
  calculateTicketBilling,
  formatUsd,
} from '../../utils/stadiumGenerator';
import { getDevicePerformanceHints, useIsMobile } from '../../utils/device';
import { subscribeSeatHover, type SeatHoverPayload } from '../../utils/hoverBus';
import { Stadium3DSkeleton } from './Stadium3DSkeleton';
import { StadiumScene } from './StadiumScene';

function HoveredSeatHint({
  cameraViewMode,
  isMobile,
}: {
  cameraViewMode: 'seat' | 'top';
  isMobile: boolean;
}) {
  const { t } = useI18n();
  const [hoverInfo, setHoverInfo] = useState<SeatHoverPayload>({
    seat: null,
    sectionNumber: null,
  });

  useEffect(() => {
    if (isMobile) {
      setHoverInfo({ seat: null, sectionNumber: null });
      return;
    }
    return subscribeSeatHover(setHoverInfo);
  }, [isMobile]);

  if (isMobile) return null;

  if (cameraViewMode === 'top' && hoverInfo.sectionNumber !== null) {
    return (
      <div className="mt-1.5 pt-1.5 border-t border-white/10 text-[11px] text-zinc-200 flex items-center gap-1.5 tabular-nums">
        <Compass className="w-3.5 h-3.5 text-zinc-400 shrink-0" strokeWidth={1.75} />
        <span>
          {hoverInfo.seat
            ? t.viewer3d.hoverTopSeat(
                hoverInfo.sectionNumber,
                hoverInfo.seat.row,
                hoverInfo.seat.seatNumber,
                formatUsd(hoverInfo.seat.price)
              )
            : t.viewer3d.hoverTopNoSeat(hoverInfo.sectionNumber)}
        </span>
      </div>
    );
  }

  if (cameraViewMode === 'seat' && hoverInfo.seat) {
    return (
      <div className="mt-1.5 pt-1.5 border-t border-white/10 text-[11px] text-zinc-200 flex items-center gap-1.5 tabular-nums">
        <Eye className="w-3.5 h-3.5 text-zinc-400 shrink-0" strokeWidth={1.75} />
        <span>
          {t.viewer3d.hoverMoveToSeat(
            hoverInfo.seat.sectionNumber,
            hoverInfo.seat.row,
            hoverInfo.seat.seatNumber,
            formatUsd(hoverInfo.seat.price)
          )}
        </span>
      </div>
    );
  }

  return null;
}

function SceneReadyNotifier({
  onReady,
  isLowQuality,
  dprKey,
}: {
  onReady: () => void;
  isLowQuality: boolean;
  dprKey: string;
}) {
  const { invalidate } = useThree();
  const firedRef = useRef(false);

  useEffect(() => {
    invalidate();
  }, [invalidate, isLowQuality, dprKey]);

  useFrame(() => {
    if (firedRef.current) return;
    firedRef.current = true;
    window.requestAnimationFrame(() => onReady());
  });
  return null;
}

function AdaptivePerformanceGuard({
  enabled,
  isDegraded,
  onDegrade,
  onRecover,
}: {
  enabled: boolean;
  isDegraded: boolean;
  onDegrade: () => void;
  onRecover: () => void;
}) {
  const lastFrameMsRef = useRef(0);
  const windowStartMsRef = useRef(0);
  const windowFramesRef = useRef(0);
  const samplesRef = useRef<number[]>([]);
  const flipflopsRef = useRef(0);

  useEffect(() => {
    if (!enabled) {
      samplesRef.current = [];
      windowFramesRef.current = 0;
      windowStartMsRef.current = 0;
      lastFrameMsRef.current = 0;
    }
  }, [enabled]);

  useFrame(() => {
    if (!enabled || flipflopsRef.current >= 2) return;
    const now = performance.now();
    const gap = lastFrameMsRef.current > 0 ? now - lastFrameMsRef.current : 0;
    lastFrameMsRef.current = now;

    // Ignore idle gaps in frameloop="demand" so static reading pauses never trigger false decline
    if (gap <= 0 || gap >= 160) {
      windowStartMsRef.current = now;
      windowFramesRef.current = 1;
      return;
    }

    if (windowStartMsRef.current === 0) {
      windowStartMsRef.current = now;
    }
    windowFramesRef.current += 1;

    const elapsed = now - windowStartMsRef.current;
    if (elapsed >= 250) {
      const fps = (windowFramesRef.current / elapsed) * 1000;
      const samples = samplesRef.current;
      samples.push(fps);
      windowStartMsRef.current = now;
      windowFramesRef.current = 0;

      if (samples.length >= 6) {
        const lowCount = samples.filter((v) => v < 34).length;
        const highCount = samples.filter((v) => v >= 54).length;
        samplesRef.current = [];

        if (!isDegraded && lowCount >= 4) {
          flipflopsRef.current += 1;
          onDegrade();
        } else if (isDegraded && highCount >= 5) {
          flipflopsRef.current += 1;
          onRecover();
        }
      }
    }
  });

  return null;
}

export function StadiumModal() {
  const { dir, t } = useI18n();
  const isMobile = useIsMobile();
  const is3DModalOpen = useStadiumStore((s) => s.is3DModalOpen);
  const selectedSeatId = useStadiumStore((s) => s.selectedSeatId);
  const cameraViewMode = useStadiumStore((s) => s.cameraViewMode);
  const seatMap = useStadiumStore((s) => s.seatMap);
  const weather = useStadiumStore((s) => s.weather);
  const stance = useStadiumStore((s) => s.stance);
  const fov = useStadiumStore((s) => s.fov);
  const qualityMode = useStadiumStore((s) => s.qualityMode);
  const autoDegraded = useStadiumStore((s) => s.autoDegraded);

  const close3DModal = useStadiumStore((s) => s.close3DModal);
  const setWeather = useStadiumStore((s) => s.setWeather);
  const setStance = useStadiumStore((s) => s.setStance);
  const setFov = useStadiumStore((s) => s.setFov);
  const setQualityMode = useStadiumStore((s) => s.setQualityMode);
  const setAutoDegraded = useStadiumStore((s) => s.setAutoDegraded);
  const setCameraViewMode = useStadiumStore((s) => s.setCameraViewMode);
  const confirmBooking = useStadiumStore((s) => s.confirmBooking);

  const [distanceHint, setDistanceHint] = useState<string | null>(null);
  const [checkoutDone, setCheckoutDone] = useState(false);
  const [isSceneReady, setIsSceneReady] = useState(false);

  const deviceHints = getDevicePerformanceHints(isMobile);
  const autoLowQuality =
    qualityMode === 'auto' && (autoDegraded || deviceHints.isLowPower);
  const isLowQuality = qualityMode === 'low' || autoLowQuality;
  const effectiveDpr: number | [number, number] =
    qualityMode === 'low'
      ? 0.75
      : autoLowQuality
        ? 0.82
        : qualityMode === 'high'
          ? isMobile
            ? [0.9, 1.25]
            : [1, 1.5]
          : isMobile
            ? [0.75, 1.05]
            : [0.9, 1.35];

  const selectedSeat = selectedSeatId ? seatMap.get(selectedSeatId) ?? null : null;
  const billing = selectedSeat ? calculateTicketBilling(selectedSeat.price) : null;

  const zoomMultiplier = Number((75 / fov).toFixed(2));

  useEffect(() => {
    if (!is3DModalOpen) {
      setCheckoutDone(false);
      setDistanceHint(null);
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        close3DModal();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [is3DModalOpen, close3DModal]);

  const handleDistanceBlocked = (dist: number) => {
    setDistanceHint(t.viewer3d.distanceBlocked(Math.round(dist)));
    window.setTimeout(() => setDistanceHint(null), 3000);
  };

  const handleCheckout = () => {
    if (!selectedSeat) return;
    confirmBooking(selectedSeat.id);
    setCheckoutDone(true);
  };

  return (
    <div
      role="dialog"
      aria-modal={is3DModalOpen || undefined}
      aria-hidden={!is3DModalOpen}
      aria-label={t.viewer3d.dialogAria}
      className={`fixed inset-0 w-full h-[100dvh] z-50 bg-[#09090b] overflow-hidden transition-opacity duration-150 ${
        is3DModalOpen
          ? 'opacity-100 visible pointer-events-auto'
          : 'opacity-0 invisible pointer-events-none'
      }`}
    >
      {/* 3D WebGL Viewport (persistently mounted to avoid black screen / shader recompilation) */}
      <div className="relative w-full h-full touch-none" style={{ touchAction: 'none' }}>
        <Canvas
          className="touch-none"
          style={{ touchAction: 'none' }}
          frameloop="demand"
          shadows={isLowQuality ? false : { type: THREE.PCFSoftShadowMap }}
          dpr={effectiveDpr}
          camera={{ fov: 75, near: 0.15, far: 750, position: [0, 5, -45] }}
          onCreated={({ invalidate }) => {
            invalidate();
          }}
          gl={{
            antialias: !isMobile,
            powerPreference:
              deviceHints.isLowPower || isLowQuality ? 'low-power' : 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 0.9,
          }}
        >
          <Suspense fallback={null}>
            <AdaptivePerformanceGuard
              enabled={is3DModalOpen && qualityMode === 'auto'}
              isDegraded={autoDegraded}
              onDegrade={() => setAutoDegraded(true)}
              onRecover={() => setAutoDegraded(false)}
            />
            <StadiumScene
              onDistanceBlocked={handleDistanceBlocked}
              isMobile={isMobile}
              isLowQuality={isLowQuality}
            />
            <SceneReadyNotifier
              onReady={() => setIsSceneReady(true)}
              isLowQuality={isLowQuality}
              dprKey={String(effectiveDpr)}
            />
            {!isMobile &&
              !isLowQuality &&
              cameraViewMode === 'seat' &&
              (weather === 'night' || weather === 'rain') && (
                <Suspense fallback={null}>
                  <NightBloomComposer />
                </Suspense>
              )}
          </Suspense>
        </Canvas>

        {/* Initial First-Load Skeleton Overlay over Canvas */}
        {!isSceneReady && <Stadium3DSkeleton overlay />}

        {/* Minimalist Top HUD */}
        {selectedSeat && billing && (
          <>
            <div className="pointer-events-none absolute top-0 left-0 right-0 p-2.5 sm:p-4 flex items-start justify-between gap-2 sm:gap-3">
          <div className="pointer-events-auto bg-zinc-950/80 border border-white/10 backdrop-blur-md rounded-lg px-3 py-2 sm:px-3.5 sm:py-2.5 shadow-xl max-w-[calc(100%-64px)] sm:max-w-xl">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <div className="text-xs sm:text-sm font-semibold text-white tracking-tight tabular-nums">
                {t.viewer3d.topHudLocation(
                  selectedSeat.sectionNumber,
                  selectedSeat.row,
                  selectedSeat.seatNumber
                )}
              </div>
              <span className="font-mono font-semibold text-white text-xs sm:text-sm tabular-nums">
                {formatUsd(selectedSeat.price)}
              </span>
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-zinc-400">
              <span className="font-mono text-[10px] text-zinc-500">
                {selectedSeat.id}
              </span>
              <span className="hidden sm:inline">·</span>
              <span className="hidden sm:inline">
                {t.viewer3d.topHudSectorTier(
                  t.sectors.full[selectedSeat.sector],
                  selectedSeat.tier
                )}
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1.5 text-zinc-300">
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    selectedSeat.isCoveredByRoof ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}
                />
                {selectedSeat.isCoveredByRoof
                  ? t.portal.coveredByRoof
                  : t.portal.openSky}
              </span>
            </div>

            <HoveredSeatHint cameraViewMode={cameraViewMode} isMobile={isMobile} />
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                setCameraViewMode(cameraViewMode === 'top' ? 'seat' : 'top')
              }
              className={`min-h-[40px] px-3 rounded-lg border backdrop-blur-md shadow-lg inline-flex items-center gap-1.5 text-xs font-medium transition-colors ${
                cameraViewMode === 'top'
                  ? 'bg-zinc-800 border-white/20 text-zinc-100'
                  : 'bg-zinc-950/80 hover:bg-zinc-900 border-white/10 text-zinc-200'
              }`}
            >
              {cameraViewMode === 'top' ? (
                <>
                  <Eye className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span className="hidden sm:inline">{t.viewer3d.toSeatFirstPerson}</span>
                  <span className="sm:hidden">{t.viewer3d.firstPersonShort}</span>
                </>
              ) : (
                <>
                  <Globe className="w-3.5 h-3.5 text-zinc-400" strokeWidth={1.75} />
                  <span className="hidden sm:inline">{t.viewer3d.topViewFull}</span>
                  <span className="sm:hidden">{t.viewer3d.topViewShort}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={close3DModal}
              aria-label={t.viewer3d.closeAria}
              className="min-w-[40px] min-h-[40px] w-10 h-10 rounded-lg bg-zinc-950/80 hover:bg-zinc-900 border border-white/10 text-zinc-300 hover:text-white flex items-center justify-center shadow-lg backdrop-blur-md transition-colors shrink-0"
            >
              <X className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {/* Distance Jump Toast */}
        {distanceHint && (
          <div className="pointer-events-none absolute top-20 left-1/2 -translate-x-1/2 bg-zinc-950/85 border border-white/10 text-zinc-200 text-xs font-medium px-3.5 py-1.5 rounded-lg shadow-lg backdrop-blur-md text-center max-w-[90vw]">
            {distanceHint}
          </div>
        )}

        {/* Minimalist Bottom Dock */}
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] md:p-4 md:pb-[calc(1rem+env(safe-area-inset-bottom))] flex flex-col items-center gap-1.5">
          <div className="hidden md:inline-flex items-center px-3 py-1 rounded-md bg-zinc-950/80 border border-white/10 backdrop-blur-md text-[11px] text-zinc-400">
            <span>
              {cameraViewMode === 'top'
                ? t.viewer3d.dockHintTop
                : t.viewer3d.dockHintSeat}
            </span>
          </div>

          <div className="pointer-events-auto w-full max-w-[1260px] bg-zinc-950/85 border border-white/10 backdrop-blur-md rounded-lg p-1.5 md:px-3 md:py-2 shadow-xl flex flex-col md:flex-row md:items-center md:justify-between gap-1.5 md:gap-2">
            <div className="flex items-center justify-between md:justify-start gap-1.5 w-full md:w-auto">
              {/* Stance Toggle */}
              <div className="inline-flex p-0.5 rounded-md bg-[#09090b] border border-white/[0.08]">
                {(
                  [
                    { id: 'sitting', label: t.viewer3d.sitting, icon: User },
                    { id: 'standing', label: t.viewer3d.standing, icon: Users },
                  ] as { id: StanceMode; label: string; icon: typeof User }[]
                ).map((item) => {
                  const Icon = item.icon;
                  const active = stance === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setStance(item.id)}
                      className={`min-h-[40px] md:min-h-0 inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 md:py-1 rounded text-[11px] sm:text-xs font-medium transition-colors ${
                        active
                          ? 'bg-zinc-800 text-zinc-100'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" strokeWidth={1.75} />
                      {item.label}
                    </button>
                  );
                })}
              </div>

              {/* Weather Toggle */}
              <div className="inline-flex p-0.5 rounded-md bg-[#09090b] border border-white/[0.08]">
                {(
                  [
                    { id: 'day', label: t.viewer3d.day, icon: Sun },
                    { id: 'night', label: t.viewer3d.night, icon: Moon },
                    { id: 'rain', label: t.viewer3d.rain, icon: CloudRain },
                  ] as { id: WeatherMode; label: string; icon: typeof Sun }[]
                ).map((item) => {
                  const Icon = item.icon;
                  const active = weather === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setWeather(item.id)}
                      className={`min-h-[40px] md:min-h-0 inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 md:py-1 rounded text-[11px] sm:text-xs font-medium transition-colors ${
                        active
                          ? 'bg-zinc-800 text-zinc-100'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" strokeWidth={1.75} />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Graphics Quality Switcher */}
            <div
              className="inline-flex items-center justify-between md:justify-start p-0.5 rounded-md bg-[#09090b] border border-white/[0.08] w-full md:w-auto shrink-0"
              role="group"
              aria-label={t.viewer3d.qualityAria}
            >
              <span className="inline-flex items-center gap-1 px-2 text-[11px] text-zinc-400 shrink-0 md:hidden">
                <Gauge className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>{t.viewer3d.graphicsLabel}</span>
              </span>
              <div className="inline-flex items-center gap-0.5">
                {(
                  [
                    { id: 'auto', label: t.viewer3d.qualityAuto },
                    { id: 'low', label: t.viewer3d.qualityLow },
                    { id: 'high', label: t.viewer3d.qualityHigh },
                  ] as { id: GraphicsQualityMode; label: string }[]
                ).map((item) => {
                  const active = qualityMode === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setQualityMode(item.id)}
                      className={`min-h-[38px] md:min-h-0 px-2 sm:px-2.5 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap inline-flex items-center gap-1.5 ${
                        active
                          ? 'bg-zinc-800 text-zinc-100'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {active && item.id === 'auto' && autoLowQuality && (
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                      )}
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Center: Zoom Slider (Desktop; mobile uses 2-finger pinch-to-zoom) */}
            <div className="hidden md:flex items-center gap-2 px-1.5 min-w-[155px]">
              <ZoomIn className="w-3.5 h-3.5 text-zinc-400 shrink-0" strokeWidth={1.75} />
              <div className="flex-1 flex flex-col">
                <div className="flex justify-between text-[10px] text-zinc-400 mb-0.5 tabular-nums">
                  <span>{t.viewer3d.zoomLabel}</span>
                  <span className="font-mono text-zinc-200">
                    {zoomMultiplier.toFixed(1)}x ({Math.round(fov)}°)
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={2.5}
                  step={0.05}
                  value={zoomMultiplier}
                  onChange={(e) => setFov(75 / Number(e.target.value))}
                  aria-label={t.viewer3d.zoomAria}
                  className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            </div>

            {/* Right: USD Checkout CTA */}
            <button
              type="button"
              onClick={handleCheckout}
              className="w-full md:w-auto min-h-[42px] md:min-h-0 inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-md bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs transition-colors tabular-nums"
            >
              <CreditCard className="w-3.5 h-3.5" strokeWidth={1.75} />
              {t.viewer3d.selectSeatCta(formatUsd(billing.total))}
            </button>
          </div>
        </div>

        {/* USD Checkout Confirmation Modal */}
        {checkoutDone && (
          <div
            dir={dir}
            className="absolute inset-0 z-20 bg-[#09090b]/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div className="max-w-md w-full bg-[#111113] border border-white/10 rounded-lg p-5 shadow-2xl space-y-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                  <h3 className="text-sm font-semibold text-white">
                    {t.viewer3d.checkoutTitle}
                  </h3>
                </div>
                <p className="text-xs text-zinc-400 mt-1">
                  {t.viewer3d.checkoutSubtitle}
                </p>
              </div>

              <div className="p-3 rounded-lg bg-[#09090b] border border-white/[0.08] space-y-1.5 text-xs tabular-nums">
                <div className="flex justify-between gap-3">
                  <span className="text-zinc-500">{t.viewer3d.seatCode}</span>
                  <span className="font-mono text-zinc-200">{selectedSeat.id}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-zinc-500">{t.viewer3d.locationLabel}</span>
                  <span className="text-zinc-200 text-end">
                    {t.viewer3d.locationValue(
                      selectedSeat.sectionNumber,
                      selectedSeat.tier,
                      selectedSeat.row,
                      selectedSeat.seatNumber
                    )}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-zinc-500">{t.viewer3d.rainProtection}</span>
                  <span className="text-zinc-200">
                    {selectedSeat.isCoveredByRoof
                      ? t.portal.coveredByRoof
                      : t.portal.openSky}
                  </span>
                </div>
                <div className="flex justify-between gap-3 pt-2 border-t border-white/[0.08] text-zinc-400">
                  <span>{t.viewer3d.ticketLabel}</span>
                  <span className="font-mono text-zinc-200">
                    {formatUsd(billing.base)}
                  </span>
                </div>
                <div className="flex justify-between gap-3 text-zinc-400">
                  <span>{t.portal.serviceFee}</span>
                  <span className="font-mono text-zinc-300">
                    {formatUsd(billing.serviceFee)}
                  </span>
                </div>
                <div className="flex justify-between gap-3 pt-2 border-t border-white/[0.08] text-sm">
                  <span className="text-zinc-200 font-medium">
                    {t.viewer3d.totalDue}
                  </span>
                  <span className="font-mono font-semibold text-white">
                    {formatUsd(billing.total)}
                  </span>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setCheckoutDone(false)}
                  className="flex-1 py-2 px-3 rounded-lg bg-[#09090b] hover:bg-zinc-900 border border-white/[0.08] text-xs font-medium text-zinc-300 transition-colors"
                >
                  {t.viewer3d.continue3D}
                </button>
                <button
                  type="button"
                  onClick={close3DModal}
                  className="flex-1 py-2 px-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-medium text-white transition-colors"
                >
                  {t.viewer3d.backToMap}
                </button>
              </div>
            </div>
          </div>
        )}
          </>
        )}
      </div>
    </div>
  );
}
