import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Compass,
  Eye,
  Globe,
  Layers,
  Ticket,
  Wrench,
} from 'lucide-react';
import { getVenueDisplayName, useI18n, type TranslationDictionary } from '../../i18n';
import { useStadiumStore } from '../../store/useStadiumStore';
import type { SectorId } from '../../types/stadium';
import {
  calculateTicketBilling,
  formatUsd,
  getBowlGeometryParams,
  SECTOR_ORDER,
} from '../../utils/stadiumGenerator';
import { trigger3DWarmup } from '../../utils/preload3d';
import { TierMapLogo } from '../common/TierMapLogo';
import { AdminConfigurator } from './AdminConfigurator';
import { LanguageSwitcher } from './LanguageSwitcher';
import { StadiumMap2D } from './StadiumMap2D';

function getPriceCategoryLabel(price: number, t: TranslationDictionary): string {
  if (price >= 220) return t.portal.categoryVip;
  if (price >= 130) return t.portal.categoryPremium;
  if (price >= 75) return t.portal.categoryStandard;
  return t.portal.categoryEndline;
}

interface TicketPortalProps {
  onNavigateHome?: () => void;
}

export function TicketPortal({ onNavigateHome }: TicketPortalProps) {
  const { t } = useI18n();
  const config = useStadiumStore((s) => s.config);
  const seats = useStadiumStore((s) => s.seats);
  const seatMap = useStadiumStore((s) => s.seatMap);
  const selectedSector = useStadiumStore((s) => s.selectedSector);
  const selectedTier = useStadiumStore((s) => s.selectedTier);
  const selectedSeatId = useStadiumStore((s) => s.selectedSeatId);
  const isAdminMode = useStadiumStore((s) => s.isAdminMode);
  const bookedSeatId = useStadiumStore((s) => s.bookedSeatId);

  const selectSeat = useStadiumStore((s) => s.selectSeat);
  const setSelectedSector = useStadiumStore((s) => s.setSelectedSector);
  const setSelectedTier = useStadiumStore((s) => s.setSelectedTier);
  const open3DModal = useStadiumStore((s) => s.open3DModal);
  const toggleAdminMode = useStadiumStore((s) => s.toggleAdminMode);
  const clearBookingConfirmation = useStadiumStore(
    (s) => s.clearBookingConfirmation
  );

  const [focusRequest, setFocusRequest] = useState<{
    sector: SectorId;
    nonce: number;
  } | null>(null);

  const selectedSeat = selectedSeatId ? seatMap.get(selectedSeatId) ?? null : null;
  const bookedSeat = bookedSeatId ? seatMap.get(bookedSeatId) ?? null : null;
  const selectedBilling = selectedSeat
    ? calculateTicketBilling(selectedSeat.price)
    : null;
  const bookedBilling = bookedSeat
    ? calculateTicketBilling(bookedSeat.price)
    : null;

  const bowlParams = useMemo(() => getBowlGeometryParams(config), [config]);

  const activeTierSeats = useMemo(
    () => seats.filter((s) => s.tier === selectedTier),
    [seats, selectedTier]
  );

  const stats = useMemo(() => {
    let available = 0;
    const sectorMinPrice: Record<SectorId, number> = {
      NORTH: Infinity,
      SOUTH: Infinity,
      EAST: Infinity,
      WEST: Infinity,
    };

    for (let i = 0; i < seats.length; i++) {
      const s = seats[i];
      if (s.isAvailable) {
        available++;
        if (s.price < sectorMinPrice[s.sector]) {
          sectorMinPrice[s.sector] = s.price;
        }
      }
    }
    return { available, sectorMinPrice };
  }, [seats]);

  const handleSectorTabClick = (sec: SectorId) => {
    trigger3DWarmup();
    setSelectedSector(sec);
    setFocusRequest((prev) => ({
      sector: sec,
      nonce: (prev?.nonce ?? 0) + 1,
    }));
  };

  const handleJumpFrontRow = () => {
    const frontRowSeats = seats.filter(
      (s) =>
        s.tier === selectedTier &&
        s.sector === selectedSector &&
        s.row === 1 &&
        s.isAvailable
    );
    if (frontRowSeats.length > 0) {
      const mid = frontRowSeats[Math.floor(frontRowSeats.length / 2)];
      selectSeat(mid.id);
    }
  };

  const handleJumpBackRow = () => {
    const backRowSeats = seats.filter(
      (s) =>
        s.tier === config.tiers &&
        s.sector === selectedSector &&
        s.row === config.rowsPerTier &&
        s.isAvailable
    );
    if (backRowSeats.length > 0) {
      const mid = backRowSeats[Math.floor(backRowSeats.length / 2)];
      selectSeat(mid.id);
    }
  };

  const handleStepRow = (delta: number) => {
    if (!selectedSeat) return;
    const targetRow = Math.max(
      1,
      Math.min(config.rowsPerTier, selectedSeat.row + delta)
    );
    const match = seats.find(
      (s) =>
        s.tier === selectedSeat.tier &&
        s.sector === selectedSeat.sector &&
        s.row === targetRow &&
        s.seatNumber === selectedSeat.seatNumber &&
        s.isAvailable
    );
    if (match) {
      selectSeat(match.id);
      return;
    }
    const fallback = seats.find(
      (s) =>
        s.tier === selectedSeat.tier &&
        s.sector === selectedSeat.sector &&
        s.row === targetRow &&
        s.isAvailable
    );
    if (fallback) selectSeat(fallback.id);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#09090b] text-zinc-100">
      {/* Enterprise Header */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#09090b]/90 backdrop-blur-md">
        <div className="max-w-[1600px] mx-auto px-3 sm:px-6 h-12 md:h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={onNavigateHome}
              title={t.landing.nav.backToSiteTitle}
              aria-label={t.landing.nav.backToSiteTitle}
              className="inline-flex items-center gap-2.5 text-zinc-100 hover:text-white transition-colors shrink-0"
            >
              <TierMapLogo />
              <span className="text-sm font-semibold tracking-tight">TierMap</span>
            </button>
            <div className="min-w-0 flex items-center gap-3">
              <span className="hidden md:block h-5 w-px bg-white/[0.08]" />
              <div className="hidden md:flex items-center gap-2 text-xs text-zinc-400 truncate">
                <span className="font-medium text-zinc-200">
                  {getVenueDisplayName(config, t)}
                </span>
                <span>·</span>
                <span className="tabular-nums font-mono text-[11px]">
                  {stats.available.toLocaleString('en-US')} /{' '}
                  {seats.length.toLocaleString('en-US')} {t.header.seatsSuffix}
                </span>
              </div>
            </div>
          </div>

          {/* Header Actions */}
          <div className="flex items-center gap-2 shrink-0">
            {onNavigateHome && (
              <button
                type="button"
                onClick={onNavigateHome}
                className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#111113] hover:bg-zinc-900 border border-white/[0.08] text-xs font-medium text-zinc-300 hover:text-white transition-colors"
              >
                <ArrowLeft
                  className="w-3.5 h-3.5 text-zinc-400 rtl:rotate-180"
                  strokeWidth={1.75}
                />
                <span>{t.landing.nav.overviewLink}</span>
              </button>
            )}
            <button
              type="button"
              onPointerEnter={trigger3DWarmup}
              onTouchStart={trigger3DWarmup}
              onFocus={trigger3DWarmup}
              onClick={() => open3DModal(selectedSeatId ?? undefined, 'top')}
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#111113] hover:bg-zinc-900 border border-white/[0.08] text-xs font-medium text-zinc-200 transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-zinc-400" strokeWidth={1.75} />
              <span>{t.header.arenaTopView}</span>
            </button>
            <div className="inline-flex p-0.5 rounded-lg bg-[#111113] border border-white/[0.08]">
              <button
                type="button"
                onClick={() => toggleAdminMode(false)}
                className={`min-h-[34px] md:min-h-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                  !isAdminMode
                    ? 'bg-zinc-800 text-zinc-100'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Ticket className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span className="md:hidden">{t.header.buyerShort}</span>
                <span className="hidden md:inline">{t.header.buyerFull}</span>
              </button>
              <button
                type="button"
                onClick={() => toggleAdminMode(true)}
                className={`min-h-[34px] md:min-h-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                  isAdminMode
                    ? 'bg-zinc-800 text-zinc-100'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Wrench className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span className="md:hidden">{t.header.adminShort}</span>
                <span className="hidden md:inline">{t.header.adminFull}</span>
              </button>
            </div>
            <LanguageSwitcher />
          </div>
        </div>
      </header>

      {/* Booking Confirmation Banner */}
      {bookedSeat && bookedBilling && (
        <div className="bg-[#111113] border-b border-white/[0.08]">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-2 flex items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-2 text-zinc-300 tabular-nums">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
              <span>
                {t.bookingBanner.confirmed(
                  bookedSeat.sectionNumber,
                  bookedSeat.row,
                  bookedSeat.seatNumber,
                  bookedSeat.id,
                  formatUsd(bookedBilling.total)
                )}
              </span>
            </div>
            <button
              type="button"
              onClick={clearBookingConfirmation}
              className="text-xs text-zinc-400 hover:text-white transition-colors shrink-0"
            >
              {t.bookingBanner.dismiss}
            </button>
          </div>
        </div>
      )}

      {/* Main Content Grid */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-2.5 sm:px-6 pt-3 pb-28 md:py-4 flex flex-col lg:flex-row gap-3 md:gap-4 items-start">
        {/* Left Drawer (Desktop) / Bottom Sheet (Mobile): Admin Builder */}
        {isAdminMode && <AdminConfigurator />}

        {/* Center: Interactive 2D Venue Map */}
        <section className="flex-1 w-full bg-[#111113] border border-white/[0.08] rounded-lg p-2.5 sm:p-4 flex flex-col gap-3 min-w-0">
          {/* Map Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {SECTOR_ORDER.map((sec) => {
                const active = selectedSector === sec;
                const minP = stats.sectorMinPrice[sec];
                return (
                  <button
                    key={sec}
                    type="button"
                    onPointerEnter={trigger3DWarmup}
                    onTouchStart={trigger3DWarmup}
                    onClick={() => handleSectorTabClick(sec)}
                    className={`px-2.5 py-1.5 rounded-md border text-xs font-medium transition-colors flex items-center gap-2 ${
                      active
                        ? 'bg-zinc-900 border-white/25 text-zinc-100'
                        : 'bg-[#09090b] border-white/[0.08] text-zinc-400 hover:text-zinc-200 hover:border-white/15'
                    }`}
                  >
                    <span>{t.sectors.short[sec]}</span>
                    {Number.isFinite(minP) && (
                      <span className="text-[11px] font-mono text-zinc-400 tabular-nums">
                        {t.portal.fromPrice(formatUsd(minP))}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {config.tiers === 2 && (
              <div className="inline-flex p-0.5 rounded-md bg-[#09090b] border border-white/[0.08]">
                {[1, 2].map((tierNum) => (
                  <button
                    key={tierNum}
                    type="button"
                    onClick={() => setSelectedTier(tierNum)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                      selectedTier === tierNum
                        ? 'bg-zinc-800 text-zinc-100'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" strokeWidth={1.75} />
                    {t.portal.tierLabel(tierNum)}
                  </button>
                ))}
              </div>
            )}
          </div>

          <StadiumMap2D
            config={config}
            bowlParams={bowlParams}
            activeTierSeats={activeTierSeats}
            selectedSector={selectedSector}
            selectedSeat={selectedSeat}
            focusRequest={focusRequest}
            onSelectSeat={(id) => {
              trigger3DWarmup();
              selectSeat(id);
            }}
            onDoubleClickSeat={(id) => open3DModal(id)}
          />

          {/* Compact Map Legend */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px] text-zinc-400 tabular-nums">
            <div className="inline-flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-sm bg-amber-600" />
                {t.portal.legendVip}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-sm bg-emerald-500" />
                {t.portal.legendPremium}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-sm bg-blue-600" />
                {t.portal.legendStandard}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-sm bg-indigo-500" />
                {t.portal.legendEndline}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-sm bg-zinc-600" />
                {t.portal.legendOccupied}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                {t.portal.legendSelected}
              </span>
              {config.hasRoof && (
                <span className="inline-flex items-center gap-1.5 text-zinc-300">
                  <span className="w-3 border-t border-dashed border-sky-400" />
                  {t.portal.legendRoof}
                </span>
              )}
            </div>
            <div className="text-zinc-500">
              {t.portal.mapInteractionHint}
            </div>
          </div>
        </section>

        {/* Right Panel: Selected Seat Inspector & USD Checkout (Desktop / Tablet) */}
        <aside className="hidden md:flex w-full lg:w-[330px] shrink-0 bg-[#111113] border border-white/[0.08] rounded-lg p-4 flex-col gap-3.5">
          <div className="flex items-start justify-between border-b border-white/[0.08] pb-3">
            <div className="min-w-0">
              <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                {t.portal.selectedSeatHeading}
              </div>
              <h2 className="text-base font-semibold text-white mt-0.5 truncate">
                {selectedSeat
                  ? t.portal.sectionTitle(selectedSeat.sectionNumber)
                  : t.portal.selectSeatPrompt}
              </h2>
              {selectedSeat && (
                <div className="text-[11px] text-zinc-400 truncate mt-0.5">
                  {t.sectors.full[selectedSeat.sector]}
                </div>
              )}
            </div>
            <Compass
              className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5"
              strokeWidth={1.75}
            />
          </div>

          {selectedSeat && selectedBilling ? (
            <>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#09090b] border border-white/[0.08] text-zinc-300">
                  {selectedSeat.id}
                </span>
                <span className="text-[11px] font-medium text-zinc-200 px-2 py-0.5 rounded bg-zinc-900 border border-white/[0.08]">
                  {getPriceCategoryLabel(selectedSeat.price, t)}
                </span>
              </div>

              {/* Coordinates Grid */}
              <div className="grid grid-cols-3 gap-2">
                <div className="p-2 rounded-lg bg-[#09090b] border border-white/[0.08] text-center">
                  <div className="text-[10px] uppercase tracking-wider text-zinc-500">
                    {t.portal.tierWord}
                  </div>
                  <div className="text-base font-semibold text-white tabular-nums mt-0.5">
                    {selectedSeat.tier}
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-[#09090b] border border-white/[0.08] text-center">
                  <div className="text-[10px] uppercase tracking-wider text-zinc-500">
                    {t.portal.rowWord}
                  </div>
                  <div className="text-base font-semibold text-white tabular-nums mt-0.5">
                    {selectedSeat.row}
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-[#09090b] border border-white/[0.08] text-center">
                  <div className="text-[10px] uppercase tracking-wider text-zinc-500">
                    {t.portal.seatWord}
                  </div>
                  <div className="text-base font-semibold text-white tabular-nums mt-0.5">
                    {selectedSeat.seatNumber}
                  </div>
                </div>
              </div>

              {/* Row Navigation */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span>{t.portal.rowStep}</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleStepRow(-1)}
                      disabled={selectedSeat.row <= 1}
                      className="px-2 py-1 rounded bg-[#09090b] hover:bg-zinc-900 border border-white/[0.08] disabled:opacity-40 text-zinc-200 text-[11px] font-medium tabular-nums"
                    >
                      {t.portal.rowMinusOne}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStepRow(1)}
                      disabled={selectedSeat.row >= config.rowsPerTier}
                      className="px-2 py-1 rounded bg-[#09090b] hover:bg-zinc-900 border border-white/[0.08] disabled:opacity-40 text-zinc-200 text-[11px] font-medium tabular-nums"
                    >
                      {t.portal.rowPlusOne}
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={handleJumpFrontRow}
                    className="px-2.5 py-1.5 rounded-lg bg-[#09090b] hover:bg-zinc-900 border border-white/[0.08] text-[11px] text-zinc-300 transition-colors"
                  >
                    {t.portal.frontRowRail}
                  </button>
                  <button
                    type="button"
                    onClick={handleJumpBackRow}
                    className="px-2.5 py-1.5 rounded-lg bg-[#09090b] hover:bg-zinc-900 border border-white/[0.08] text-[11px] text-zinc-300 transition-colors"
                  >
                    {t.portal.topRow}
                  </button>
                </div>
              </div>

              {/* Roof Coverage */}
              <div className="flex items-center justify-between px-2.5 py-2 rounded-lg bg-[#09090b] border border-white/[0.08] text-xs">
                <span className="inline-flex items-center gap-2 text-zinc-300">
                  <span
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                      selectedSeat.isCoveredByRoof ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                  />
                  {selectedSeat.isCoveredByRoof
                    ? t.portal.coveredByRoof
                    : t.portal.openSky}
                </span>
                <span className="text-[11px] text-zinc-500">
                  {selectedSeat.row === 1
                    ? t.portal.barrierHeight
                    : t.portal.clearView}
                </span>
              </div>

              {/* Stripe-style USD Billing Breakdown */}
              <div className="pt-2.5 border-t border-white/[0.08] space-y-2.5">
                <div className="space-y-1 text-xs tabular-nums">
                  <div className="flex justify-between text-zinc-400">
                    <span>{t.portal.ticketFaceValue}</span>
                    <span className="text-zinc-200 font-mono">
                      {formatUsd(selectedBilling.base)}
                    </span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>{t.portal.serviceFee}</span>
                    <span className="text-zinc-300 font-mono">
                      {formatUsd(selectedBilling.serviceFee)}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline pt-1.5 border-t border-white/[0.08]">
                    <span className="text-zinc-200 font-medium">
                      {t.portal.totalUsd}
                    </span>
                    <span className="text-lg font-semibold text-white font-mono">
                      {formatUsd(selectedBilling.total)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onPointerEnter={trigger3DWarmup}
                  onTouchStart={trigger3DWarmup}
                  onFocus={trigger3DWarmup}
                  onClick={() => open3DModal(selectedSeat.id, 'seat')}
                  className="w-full py-2.5 px-3.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <Eye className="w-4 h-4" strokeWidth={1.75} />
                  {t.portal.viewSeat3D}
                </button>
                <button
                  type="button"
                  onPointerEnter={trigger3DWarmup}
                  onTouchStart={trigger3DWarmup}
                  onFocus={trigger3DWarmup}
                  onClick={() => open3DModal(selectedSeat.id, 'top')}
                  className="w-full py-2 px-3 rounded-lg bg-[#09090b] hover:bg-zinc-900 border border-white/[0.08] text-zinc-300 font-medium text-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <Globe className="w-3.5 h-3.5 text-zinc-400" strokeWidth={1.75} />
                  {t.portal.topViewBtn}
                </button>
              </div>
            </>
          ) : (
            <div className="text-xs text-zinc-500 py-8 text-center">
              {t.portal.emptyInspectorHint}
            </div>
          )}
        </aside>
      </main>

      {/* Mobile Sticky Bottom Bar (< 768px) */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#111113]/95 backdrop-blur-md border-t border-white/[0.1] px-3 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] shadow-2xl">
        <div className="flex items-center justify-between gap-2.5">
          {selectedSeat && selectedBilling ? (
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-white truncate tabular-nums">
                {t.portal.mobileRowSeat(
                  selectedSeat.sectionNumber,
                  selectedSeat.row,
                  selectedSeat.seatNumber
                )}
              </div>
              <div className="text-[11px] text-zinc-400 flex items-center gap-1.5 mt-0.5 tabular-nums truncate">
                <span className="font-mono font-semibold text-zinc-100">
                  {formatUsd(selectedBilling.total)}
                </span>
                <span>·</span>
                <span className="inline-flex items-center gap-1.5">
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
            </div>
          ) : (
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium text-white truncate">
                {t.portal.mobileSelectPrompt}
              </div>
              <div className="text-[11px] text-zinc-400 truncate mt-0.5">
                {t.portal.mobileTapSector}
              </div>
            </div>
          )}

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onPointerEnter={trigger3DWarmup}
              onTouchStart={trigger3DWarmup}
              onClick={() => open3DModal(selectedSeat?.id, 'top')}
              aria-label={t.header.arenaTopView}
              className="min-h-[42px] px-2.5 rounded-lg bg-[#09090b] border border-white/[0.1] text-zinc-200 hover:bg-zinc-900 inline-flex items-center justify-center gap-1 text-xs font-medium transition-colors"
            >
              <Globe className="w-4 h-4 text-zinc-400" strokeWidth={1.75} />
              <span>{t.portal.mobileBowlShort}</span>
            </button>
            <button
              type="button"
              disabled={!selectedSeat}
              onPointerEnter={trigger3DWarmup}
              onTouchStart={trigger3DWarmup}
              onClick={() => open3DModal(selectedSeat?.id, 'seat')}
              className="min-h-[42px] px-3.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-45 disabled:pointer-events-none text-white font-medium text-xs inline-flex items-center gap-1.5 transition-colors shrink-0"
            >
              <Eye className="w-4 h-4" strokeWidth={1.75} />
              <span>{t.portal.mobileOpen3D}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
