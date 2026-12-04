import { useI18n } from '../../i18n';

export function Stadium3DSkeleton({ overlay = false }: { overlay?: boolean }) {
  const { t } = useI18n();
  return (
    <div
      aria-hidden={overlay || undefined}
      className={`${
        overlay ? 'absolute inset-0 z-30 pointer-events-none' : 'fixed inset-0 z-50'
      } bg-[#09090b] flex flex-col justify-between p-3 sm:p-4`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="w-64 sm:w-80 h-16 rounded-lg bg-[#111113] border border-white/[0.08] animate-pulse" />
        <div className="flex gap-1.5">
          <div className="w-28 h-10 rounded-lg bg-[#111113] border border-white/[0.08] animate-pulse" />
          <div className="w-10 h-10 rounded-lg bg-[#111113] border border-white/[0.08] animate-pulse" />
        </div>
      </div>

      <div className="flex flex-col items-center gap-3 text-zinc-200">
        <div className="w-7 h-7 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
        <div className="text-xs font-medium text-zinc-400 tracking-wide">
          {t.viewer3d.skeletonLoading}
        </div>
      </div>

      <div className="mx-auto w-full max-w-[1080px] h-20 md:h-12 rounded-lg bg-[#111113] border border-white/[0.08] animate-pulse" />
    </div>
  );
}
