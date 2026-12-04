import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Box,
  CloudSun,
  Code2,
  Compass,
  Eye,
  Globe,
  Layers,
  Map as MapIcon,
  Sliders,
} from 'lucide-react';
import { getVenueDisplayName, useI18n, type PresetId } from '../../i18n';
import { STADIUM_PRESETS, useStadiumStore } from '../../store/useStadiumStore';
import {
  calculateTicketBilling,
  formatUsd,
  getBowlGeometryParams,
} from '../../utils/stadiumGenerator';
import { trigger3DWarmup } from '../../utils/preload3d';
import { TierMapLogo } from '../common/TierMapLogo';
import { LanguageSwitcher } from '../portal/LanguageSwitcher';
import { StadiumMap2D } from '../portal/StadiumMap2D';

interface LandingPageProps {
  onLaunchApp: () => void;
  onOpenPresetInApp: (presetId: PresetId) => void;
  onOpen3DPreview: (seatId?: string, mode?: 'seat' | 'top') => void;
}

const CAPABILITY_ICONS = [
  Layers,
  Eye,
  Box,
  CloudSun,
  MapIcon,
  Code2,
] as const;

const TECH_STACK = [
  'TypeScript',
  'React 19',
  'Three.js',
  '@react-three/fiber',
  'Zustand',
  'Tailwind CSS',
  'Vite',
] as const;

export function LandingPage({
  onLaunchApp,
  onOpenPresetInApp,
  onOpen3DPreview,
}: LandingPageProps) {
  const { dir, t } = useI18n();
  const config = useStadiumStore((s) => s.config);
  const seats = useStadiumStore((s) => s.seats);
  const seatMap = useStadiumStore((s) => s.seatMap);
  const selectedSector = useStadiumStore((s) => s.selectedSector);
  const selectedTier = useStadiumStore((s) => s.selectedTier);
  const selectedSeatId = useStadiumStore((s) => s.selectedSeatId);
  const applyPreset = useStadiumStore((s) => s.applyPreset);
  const selectSeat = useStadiumStore((s) => s.selectSeat);

  const [focusRequest, setFocusRequest] = useState<{
    sector: 'NORTH' | 'SOUTH' | 'EAST' | 'WEST';
    nonce: number;
  } | null>(null);

  const selectedSeat = selectedSeatId ? seatMap.get(selectedSeatId) ?? null : null;
  const selectedBilling = selectedSeat
    ? calculateTicketBilling(selectedSeat.price)
    : null;

  const bowlParams = useMemo(() => getBowlGeometryParams(config), [config]);
  const activeTierSeats = useMemo(
    () => seats.filter((s) => s.tier === selectedTier),
    [seats, selectedTier]
  );

  const handlePresetPreview = (presetId: PresetId) => {
    applyPreset(presetId);
    setFocusRequest((prev) => ({
      sector: 'NORTH',
      nonce: (prev?.nonce ?? 0) + 1,
    }));
  };

  return (
    <div dir={dir} className="min-h-screen flex flex-col bg-[#09090b] text-zinc-100">
      {/* Site Header */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#09090b]/90 backdrop-blur-md">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 text-zinc-100 hover:text-white transition-colors shrink-0"
          >
            <TierMapLogo />
            <span className="text-sm font-semibold tracking-tight">TierMap</span>
          </a>

          <nav
            aria-label="TierMap navigation"
            className="hidden md:flex items-center gap-6 text-xs font-medium text-zinc-400"
          >
            <a href="#capabilities" className="hover:text-zinc-100 transition-colors">
              {t.landing.nav.capabilities}
            </a>
            <a href="#presets" className="hover:text-zinc-100 transition-colors">
              {t.landing.nav.presets}
            </a>
            <a href="#architecture" className="hover:text-zinc-100 transition-colors">
              {t.landing.nav.architecture}
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageSwitcher />
            <button
              type="button"
              onPointerEnter={trigger3DWarmup}
              onTouchStart={trigger3DWarmup}
              onFocus={trigger3DWarmup}
              onClick={onLaunchApp}
              className="min-h-[34px] md:min-h-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-500 text-xs font-medium text-white transition-colors"
            >
              <span>{t.landing.nav.openWorkspace}</span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section */}
        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-10 pb-12 sm:pt-14 sm:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.15fr] gap-8 lg:gap-10 items-start">
            <div className="space-y-5 lg:pt-2">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#111113] border border-white/[0.08] text-xs text-zinc-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                <span>{t.landing.hero.badge}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-zinc-100 leading-[1.1]">
                {t.landing.hero.title}
              </h1>

              <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-xl">
                {t.landing.hero.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onPointerEnter={trigger3DWarmup}
                  onTouchStart={trigger3DWarmup}
                  onFocus={trigger3DWarmup}
                  onClick={onLaunchApp}
                  className="min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-blue-600 hover:bg-blue-500 text-xs sm:text-sm font-medium text-white transition-colors"
                >
                  <Sliders className="w-4 h-4" strokeWidth={1.75} />
                  <span>{t.landing.hero.primaryCta}</span>
                </button>
                <button
                  type="button"
                  onPointerEnter={trigger3DWarmup}
                  onTouchStart={trigger3DWarmup}
                  onFocus={trigger3DWarmup}
                  onClick={() => onOpen3DPreview(selectedSeat?.id, 'top')}
                  className="min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#111113] hover:bg-zinc-900 border border-white/[0.08] text-xs sm:text-sm font-medium text-zinc-200 transition-colors"
                >
                  <Globe className="w-4 h-4 text-zinc-400" strokeWidth={1.75} />
                  <span>{t.landing.hero.secondaryCta}</span>
                </button>
              </div>
            </div>

            {/* Live Interactive Stadium Map Preview */}
            <div className="bg-[#111113] border border-white/[0.08] rounded-lg p-3 sm:p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/[0.08]">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    dir="ltr"
                    className="font-mono text-[11px] text-zinc-400 truncate"
                  >
                    tiermap.config.json
                  </span>
                  <span className="text-zinc-600">·</span>
                  <span className="text-xs font-medium text-zinc-200 truncate">
                    {getVenueDisplayName(config, t)}
                  </span>
                </div>
                <span className="font-mono text-[11px] text-zinc-400 tabular-nums shrink-0">
                  {seats.length.toLocaleString('en-US')} {t.header.seatsSuffix}
                </span>
              </div>

              {/* Preset Switcher Tabs */}
              <div className="flex flex-wrap gap-1.5">
                {STADIUM_PRESETS.map((preset) => {
                  const active = config.id === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handlePresetPreview(preset.id)}
                      className={`px-2.5 py-1 rounded-md border text-[11px] font-medium transition-colors ${
                        active
                          ? 'bg-zinc-900 border-white/25 text-zinc-100'
                          : 'bg-[#09090b] border-white/[0.08] text-zinc-400 hover:text-zinc-200 hover:border-white/15'
                      }`}
                    >
                      {t.presets[preset.id].label}
                    </button>
                  );
                })}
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
                onDoubleClickSeat={(id) => onOpen3DPreview(id, 'seat')}
              />

              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-xs">
                <span className="text-[11px] text-zinc-400 tabular-nums">
                  {selectedSeat && selectedBilling
                    ? t.landing.hero.previewSeatInfo(
                        selectedSeat.sectionNumber,
                        selectedSeat.row,
                        selectedSeat.seatNumber,
                        formatUsd(selectedBilling.total)
                      )
                    : t.landing.hero.previewCaption}
                </span>
                <button
                  type="button"
                  onPointerEnter={trigger3DWarmup}
                  onTouchStart={trigger3DWarmup}
                  onFocus={trigger3DWarmup}
                  onClick={() => onOpen3DPreview(selectedSeat?.id, 'seat')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-200 hover:text-white transition-colors"
                >
                  <Eye className="w-3.5 h-3.5 text-zinc-400" strokeWidth={1.75} />
                  <span>{t.landing.hero.inspectIn3D}</span>
                  <ArrowRight className="w-3 h-3 rtl:rotate-180" strokeWidth={1.75} />
                </button>
              </div>
            </div>
          </div>

          {/* Engineering Metrics Strip */}
          <div className="mt-8 sm:mt-10 grid grid-cols-2 lg:grid-cols-4 gap-3">
            {t.landing.metrics.map((metric) => (
              <div
                key={metric.label}
                className="p-4 rounded-lg bg-[#111113] border border-white/[0.08]"
              >
                <div
                  dir="ltr"
                  className="font-mono text-xl sm:text-2xl font-semibold text-zinc-100 tabular-nums text-start"
                >
                  {metric.value}
                </div>
                <p className="text-xs text-zinc-400 mt-1 leading-snug">
                  {metric.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Capabilities Section */}
        <section
          id="capabilities"
          className="border-t border-white/[0.08] py-12 sm:py-16"
        >
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-6">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-100">
                {t.landing.capabilities.heading}
              </h2>
              <p className="text-sm text-zinc-400 leading-relaxed">
                {t.landing.capabilities.lead}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {t.landing.capabilities.items.map((item, idx) => {
                const Icon = CAPABILITY_ICONS[idx % CAPABILITY_ICONS.length];
                return (
                  <div
                    key={item.title}
                    className="p-4 sm:p-5 rounded-lg bg-[#111113] border border-white/[0.08] flex flex-col gap-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon
                        className="w-4 h-4 text-zinc-400 shrink-0"
                        strokeWidth={1.75}
                      />
                      <h3 className="text-sm font-semibold text-zinc-100">
                        {item.title}
                      </h3>
                    </div>
                    <p className="text-xs sm:text-[13px] text-zinc-400 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Reference Presets Section */}
        <section
          id="presets"
          className="border-t border-white/[0.08] py-12 sm:py-16"
        >
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-6">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-100">
                {t.landing.presetsSection.heading}
              </h2>
              <p className="text-sm text-zinc-400 leading-relaxed">
                {t.landing.presetsSection.lead}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {STADIUM_PRESETS.map((preset) => {
                const pTrans = t.presets[preset.id];
                return (
                  <div
                    key={preset.id}
                    className="p-4 sm:p-5 rounded-lg bg-[#111113] border border-white/[0.08] flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-zinc-100 leading-snug">
                          {pTrans.label}
                        </h3>
                        <span className="text-[11px] text-zinc-500 text-end shrink-0">
                          {pTrans.subtitle}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 leading-relaxed">
                        {pTrans.archSummary}
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div className="pt-2.5 border-t border-white/[0.06] flex items-center justify-between gap-2 text-[11px] font-mono text-zinc-400 tabular-nums">
                        <span>{pTrans.bowlType}</span>
                        <span>
                          {t.admin.distanceShort} {pTrans.distanceToPitch}
                        </span>
                        <span>
                          {t.admin.rakeShort} {pTrans.rakeAngle}
                        </span>
                      </div>
                      <button
                        type="button"
                        onPointerEnter={trigger3DWarmup}
                        onTouchStart={trigger3DWarmup}
                        onFocus={trigger3DWarmup}
                        onClick={() => onOpenPresetInApp(preset.id)}
                        className="w-full py-2 px-3 rounded-md bg-[#09090b] hover:bg-zinc-900 border border-white/[0.08] text-xs font-medium text-zinc-200 inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <span>{t.landing.presetsSection.openPresetCta}</span>
                        <ArrowRight
                          className="w-3.5 h-3.5 text-zinc-400 rtl:rotate-180"
                          strokeWidth={1.75}
                        />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Workflow & Stack Section */}
        <section
          id="architecture"
          className="border-t border-white/[0.08] py-12 sm:py-16"
        >
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 space-y-6">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-100">
                {t.landing.workflow.heading}
              </h2>
              <p className="text-sm text-zinc-400 leading-relaxed">
                {t.landing.workflow.lead}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {t.landing.workflow.steps.map((step) => (
                <div
                  key={step.step}
                  className="p-4 rounded-lg bg-[#111113] border border-white/[0.08] space-y-2"
                >
                  <div className="font-mono text-xs text-zinc-500 tabular-nums">
                    {step.step}
                  </div>
                  <h3 className="text-sm font-semibold text-zinc-100">
                    {step.title}
                  </h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-zinc-500 me-2 inline-flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5" strokeWidth={1.75} />
                {t.landing.workflow.stackLabel}:
              </span>
              {TECH_STACK.map((tech) => (
                <span
                  key={tech}
                  dir="ltr"
                  className="font-mono text-[11px] px-2.5 py-1 rounded-md bg-[#111113] border border-white/[0.08] text-zinc-300"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="border-t border-white/[0.08] py-12 sm:py-14">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
            <div className="p-6 sm:p-8 rounded-lg bg-[#111113] border border-white/[0.08] flex flex-col md:flex-row md:items-center md:justify-between gap-5">
              <div className="space-y-1.5 max-w-xl">
                <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-zinc-100">
                  {t.landing.cta.heading}
                </h2>
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                  {t.landing.cta.subtitle}
                </p>
              </div>
              <button
                type="button"
                onPointerEnter={trigger3DWarmup}
                onTouchStart={trigger3DWarmup}
                onFocus={trigger3DWarmup}
                onClick={onLaunchApp}
                className="min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-blue-600 hover:bg-blue-500 text-xs sm:text-sm font-medium text-white transition-colors shrink-0"
              >
                <span>{t.landing.cta.button}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" strokeWidth={1.75} />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/[0.08] py-6">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-zinc-500">
          <div className="flex items-center gap-2.5">
            <TierMapLogo />
            <span className="font-semibold text-zinc-200">TierMap</span>
            <span>·</span>
            <span>{t.landing.footer.summary}</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onPointerEnter={trigger3DWarmup}
              onClick={onLaunchApp}
              className="text-zinc-300 hover:text-white transition-colors font-medium"
            >
              {t.landing.footer.launchLink}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
