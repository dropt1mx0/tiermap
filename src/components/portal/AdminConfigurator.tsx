import { useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Layers,
  RotateCcw,
  Sliders,
  Umbrella,
  Upload,
  X,
} from 'lucide-react';
import { useI18n } from '../../i18n';
import { STADIUM_PRESETS, useStadiumStore } from '../../store/useStadiumStore';
import { MAX_INSTANCED_SEATS } from '../../utils/stadiumGenerator';

export function AdminConfigurator() {
  const { t } = useI18n();
  const config = useStadiumStore((s) => s.config);
  const seats = useStadiumStore((s) => s.seats);
  const updateConfig = useStadiumStore((s) => s.updateConfig);
  const applyPreset = useStadiumStore((s) => s.applyPreset);
  const importConfigJson = useStadiumStore((s) => s.importConfigJson);
  const toggleAdminMode = useStadiumStore((s) => s.toggleAdminMode);

  const [copied, setCopied] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const maxSeatsForCurrentGrid = Math.floor(
    MAX_INSTANCED_SEATS / (config.tiers * 4 * config.rowsPerTier)
  );
  const sliderMaxSeats = Math.min(170, maxSeatsForCurrentGrid);

  const coveredCount = seats.reduce(
    (acc, seat) => (seat.isCoveredByRoof ? acc + 1 : acc),
    0
  );
  const coveredPct =
    seats.length > 0 ? Math.round((coveredCount / seats.length) * 100) : 0;

  const handleDownloadJson = () => {
    const payload = JSON.stringify(config, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${config.id || 'stadium-config'}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(config, null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const res = importConfigJson(text);
      if (res.ok) {
        setImportError(null);
        setImportSuccess(true);
        window.setTimeout(() => setImportSuccess(false), 2000);
      } else {
        setImportError(res.error ?? t.admin.importFallbackError);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <>
      {/* Mobile Bottom Sheet Backdrop */}
      <div
        className="md:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-[2px]"
        onClick={() => toggleAdminMode(false)}
        aria-hidden="true"
      />

      <aside
        aria-label={t.admin.asideAria}
        className="fixed inset-x-0 bottom-0 z-50 max-h-[75vh] overflow-y-auto overscroll-contain bg-[#111113] border-t border-x md:border border-white/[0.1] md:border-white/[0.08] rounded-t-lg md:rounded-lg px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] md:p-4 shadow-2xl md:shadow-none md:static md:max-h-none md:overflow-visible md:w-[340px] shrink-0 flex flex-col gap-3.5"
      >
        {/* Mobile Pull-Up Drag Handle */}
        <div
          className="md:hidden w-10 h-1 rounded-full bg-zinc-700 mx-auto -mt-0.5 mb-0.5 shrink-0"
          aria-hidden="true"
        />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-zinc-400" strokeWidth={1.75} />
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-white">
                {t.admin.title}
              </h2>
              <p className="text-[11px] text-zinc-500">
                {t.admin.subtitle}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => applyPreset('classic-english')}
              title={t.admin.resetPresetTitle}
              className="min-w-[36px] min-h-[36px] md:min-w-0 md:min-h-0 p-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors flex items-center justify-center"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={() => toggleAdminMode(false)}
              aria-label={t.admin.closeAria}
              className="md:hidden min-w-[36px] min-h-[36px] p-1.5 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors flex items-center justify-center"
            >
              <X className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>

      {/* Architectural Venue Presets */}
      <div>
        <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500 mb-1.5">
          {t.admin.presetsHeading}
        </div>
        <div className="flex flex-col gap-1.5">
          {STADIUM_PRESETS.map((preset) => {
            const active = config.id === preset.id;
            const presetTrans = t.presets[preset.id];
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className={`text-start px-3 py-2.5 rounded-lg border transition-colors ${
                  active
                    ? 'bg-zinc-900 border-white/25 text-white'
                    : 'bg-[#09090b] border-white/[0.08] text-zinc-300 hover:border-white/15 hover:bg-zinc-950'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-semibold leading-tight">
                    {presetTrans.label}
                  </span>
                  <span className="text-[10px] text-zinc-500 font-medium text-end shrink-0">
                    {presetTrans.subtitle}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-400 mt-1 leading-snug">
                  {presetTrans.archSummary}
                </p>
                <div className="mt-2 pt-1.5 border-t border-white/[0.06] flex items-center justify-between gap-2 text-[10px] font-mono text-zinc-400 tabular-nums whitespace-nowrap">
                  <span>{presetTrans.bowlType}</span>
                  <span>
                    {t.admin.distanceShort} {presetTrans.distanceToPitch}
                  </span>
                  <span>
                    {t.admin.rakeShort} {presetTrans.rakeAngle}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Shape & Tiers */}
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="block text-[10px] font-medium uppercase tracking-wider text-zinc-500 mb-1">
            {t.admin.bowlShape}
          </label>
          <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-[#09090b] border border-white/[0.08]">
            <button
              type="button"
              onClick={() => updateConfig({ shape: 'rectangular', id: 'custom' })}
              className={`py-1 px-1.5 rounded-md text-[11px] font-medium transition-colors ${
                config.shape === 'rectangular'
                  ? 'bg-zinc-800 text-zinc-100'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {t.admin.rectShort}
            </button>
            <button
              type="button"
              onClick={() => updateConfig({ shape: 'oval', id: 'custom' })}
              className={`py-1 px-1.5 rounded-md text-[11px] font-medium transition-colors ${
                config.shape === 'oval'
                  ? 'bg-zinc-800 text-zinc-100'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {t.admin.ovalShort}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-medium uppercase tracking-wider text-zinc-500 mb-1">
            {t.admin.standTiers}
          </label>
          <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-[#09090b] border border-white/[0.08]">
            {[1, 2].map((tierNum) => (
              <button
                key={tierNum}
                type="button"
                onClick={() => updateConfig({ tiers: tierNum, id: 'custom' })}
                className={`py-1 px-2 rounded-md text-[11px] font-medium flex items-center justify-center gap-1 transition-colors tabular-nums ${
                  config.tiers === tierNum
                    ? 'bg-zinc-800 text-zinc-100'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Layers className="w-3 h-3" strokeWidth={1.75} />
                {tierNum}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Geometry Sliders */}
      <div className="space-y-2.5">
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-zinc-300">{t.admin.rowsPerTier}</span>
            <span className="font-mono text-zinc-100 tabular-nums">
              {config.rowsPerTier}
            </span>
          </div>
          <input
            type="range"
            min={12}
            max={35}
            step={1}
            value={config.rowsPerTier}
            onChange={(e) =>
              updateConfig({ rowsPerTier: Number(e.target.value), id: 'custom' })
            }
            className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-zinc-500 tabular-nums mt-0.5">
            <span>12</span>
            <span>35</span>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-zinc-300">{t.admin.seatsPerRow}</span>
            <span className="font-mono text-zinc-100 tabular-nums">
              {config.seatsPerRow}
            </span>
          </div>
          <input
            type="range"
            min={24}
            max={sliderMaxSeats}
            step={2}
            value={Math.min(config.seatsPerRow, sliderMaxSeats)}
            onChange={(e) =>
              updateConfig({ seatsPerRow: Number(e.target.value), id: 'custom' })
            }
            className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-zinc-500 tabular-nums mt-0.5">
            <span>24</span>
            <span>{sliderMaxSeats}</span>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-zinc-300">{t.admin.rakeAngle}</span>
            <span className="font-mono text-zinc-100 tabular-nums">
              {config.tierAngleDeg}°
            </span>
          </div>
          <input
            type="range"
            min={25}
            max={40}
            step={1}
            value={config.tierAngleDeg}
            onChange={(e) =>
              updateConfig({ tierAngleDeg: Number(e.target.value), id: 'custom' })
            }
            className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-zinc-500 tabular-nums mt-0.5">
            <span>25°</span>
            <span>40°</span>
          </div>
        </div>
      </div>

      {/* Roof Configuration */}
      <div className="p-2.5 rounded-lg bg-[#09090b] border border-white/[0.08] space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Umbrella className="w-3.5 h-3.5 text-zinc-400" strokeWidth={1.75} />
            <span className="text-xs font-medium text-zinc-200">
              {t.admin.roofTitle}
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={config.hasRoof}
            onClick={() => updateConfig({ hasRoof: !config.hasRoof, id: 'custom' })}
            className={`relative w-9 h-5 rounded-full transition-colors ${
              config.hasRoof ? 'bg-zinc-500' : 'bg-zinc-800'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-zinc-100 transition-transform ${
                config.hasRoof ? 'translate-x-4' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {config.hasRoof && (
          <div>
            <div className="flex justify-between text-[11px] mb-1">
              <span className="text-zinc-400">{t.admin.coverage}</span>
              <span className="font-mono text-zinc-200 tabular-nums">
                {Math.round(config.roofCoverage * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.2}
              max={0.8}
              step={0.05}
              value={config.roofCoverage}
              onChange={(e) =>
                updateConfig({
                  roofCoverage: Number(e.target.value),
                  id: 'custom',
                })
              }
              className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        )}
      </div>

      {/* Telemetry Summary */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="p-2 rounded-lg bg-[#09090b] border border-white/[0.08]">
          <div className="text-[10px] uppercase tracking-wider text-zinc-500">
            {t.admin.capacity}
          </div>
          <div className="font-mono text-sm font-semibold text-white tabular-nums mt-0.5">
            {seats.length.toLocaleString('en-US')}
          </div>
        </div>
        <div className="p-2 rounded-lg bg-[#09090b] border border-white/[0.08]">
          <div className="text-[10px] uppercase tracking-wider text-zinc-500">
            {t.admin.underRoof}
          </div>
          <div className="font-mono text-sm font-semibold text-zinc-200 tabular-nums mt-0.5">
            {coveredPct}%
          </div>
        </div>
      </div>

      {/* JSON Export / Import */}
      <div className="pt-2 border-t border-white/[0.08] space-y-2">
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={handleDownloadJson}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#09090b] hover:bg-zinc-900 border border-white/[0.08] text-xs font-medium text-zinc-200 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-zinc-400" strokeWidth={1.75} />
            {t.admin.downloadJson}
          </button>
          <button
            type="button"
            onClick={handleCopyJson}
            className="px-2.5 py-1.5 rounded-lg bg-[#09090b] hover:bg-zinc-900 border border-white/[0.08] text-xs font-medium text-zinc-300 transition-colors inline-flex items-center gap-1.5"
            title={t.admin.copyJsonTitle}
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-zinc-200" strokeWidth={1.75} />
            ) : (
              <Copy className="w-3.5 h-3.5 text-zinc-400" strokeWidth={1.75} />
            )}
            {copied ? t.admin.copied : t.admin.copy}
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleFileImport}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#09090b] hover:bg-zinc-900 border border-white/[0.08] text-[11px] font-medium text-zinc-400 hover:text-zinc-200 transition-colors"
        >
          <Upload className="w-3.5 h-3.5" strokeWidth={1.75} />
          {t.admin.importJson}
        </button>

        {importError && (
          <p className="flex items-center gap-2 text-xs text-zinc-300 bg-[#09090b] border border-white/[0.08] rounded-md px-2.5 py-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
            <span>{importError}</span>
          </p>
        )}
        {importSuccess && (
          <p className="flex items-center gap-2 text-xs text-zinc-300 bg-[#09090b] border border-white/[0.08] rounded-md px-2.5 py-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
            <span>{t.admin.importedNotice}</span>
          </p>
        )}
      </div>
      </aside>
    </>
  );
}
