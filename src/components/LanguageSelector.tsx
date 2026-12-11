import { Globe } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { LANGUAGE_OPTIONS } from '../i18n/translations';

interface LanguageSelectorProps {
  compact?: boolean;
}

export function LanguageSelector({ compact = false }: LanguageSelectorProps) {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t.lang.selectAria}
      className={
        compact
          ? 'inline-flex items-center gap-1 p-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-[#131822]'
          : 'grid grid-cols-3 gap-2'
      }
    >
      {compact && (
        <Globe
          className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400 mx-1.5 shrink-0 hidden sm:block"
          aria-hidden="true"
        />
      )}
      {LANGUAGE_OPTIONS.map((opt) => {
        const active = language === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            onClick={() => setLanguage(opt.code)}
            aria-pressed={active}
            className={
              compact
                ? `min-h-[32px] px-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`
                : `min-h-[42px] px-3 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-blue-600 text-white border-blue-500'
                      : 'bg-slate-50 dark:bg-[#0B0E14] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`
            }
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
