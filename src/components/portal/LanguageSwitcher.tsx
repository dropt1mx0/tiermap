import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { LANGUAGES, useI18n, type LanguageCode } from '../../i18n';

export function LanguageSwitcher() {
  const { language, setLanguage, t } = useI18n();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const currentMeta = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];

  const handleSelect = (code: LanguageCode) => {
    setLanguage(code);
    setOpen(false);
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t.header.languageLabel}
        className="min-h-[34px] md:min-h-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#111113] hover:bg-zinc-900 border border-white/[0.08] text-xs font-medium text-zinc-200 transition-colors"
      >
        <Globe className="w-3.5 h-3.5 text-zinc-400 shrink-0" strokeWidth={1.75} />
        <span className="font-mono text-[11px] text-zinc-100">{currentMeta.short}</span>
        <ChevronDown
          className={`w-3 h-3 text-zinc-500 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
          strokeWidth={1.75}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={t.header.languageLabel}
          className="absolute end-0 mt-1.5 w-44 rounded-lg bg-[#111113] border border-white/[0.1] shadow-2xl p-1 z-50"
        >
          {LANGUAGES.map((item) => {
            const active = item.code === language;
            return (
              <button
                key={item.code}
                type="button"
                role="option"
                aria-selected={active}
                dir="ltr"
                onClick={() => handleSelect(item.code)}
                className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md text-xs transition-colors ${
                  active
                    ? 'bg-zinc-800 text-zinc-100'
                    : 'text-zinc-300 hover:bg-zinc-900 hover:text-white'
                }`}
              >
                <span dir={item.dir} className="truncate font-medium">
                  {item.nativeName}
                </span>
                <span className="inline-flex items-center gap-1.5 shrink-0">
                  {active && (
                    <Check className="w-3 h-3 text-zinc-200" strokeWidth={2} />
                  )}
                  <span className="font-mono text-[10px] text-zinc-500">
                    {item.short}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
