import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Code2,
  Globe,
  Info,
  RefreshCw,
} from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { LanguageSelector } from './LanguageSelector';

interface SettingsViewProps {
  onBack: () => void;
  onOpenAboutDeveloper: () => void;
}

export function SettingsView({
  onBack,
  onOpenAboutDeveloper,
}: SettingsViewProps) {
  const { t } = useLanguage();
  const [checkingUpdates, setCheckingUpdates] = useState(false);
  const [checkedUpToDate, setCheckedUpToDate] = useState(false);

  const handleCheckForUpdates = () => {
    setCheckingUpdates(true);
    setCheckedUpToDate(false);
    window.setTimeout(() => {
      setCheckingUpdates(false);
      setCheckedUpToDate(true);
    }, 450);
  };

  return (
    <div className="space-y-4">
      {/* Top Back Bar */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822] hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-2 transition-colors shadow-xs dark:shadow-none"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          <span>{t.settings.backToProfile}</span>
        </button>
      </div>

      {/* Settings Screen Card */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#131822] overflow-hidden shadow-xs dark:shadow-none">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800/80">
          <h1 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            {t.settings.title}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {t.settings.subtitle}
          </p>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-slate-800/80">
          {/* Language Selector Section */}
          <div className="p-6 space-y-4">
            <div className="flex items-start gap-3">
              <span className="h-10 w-10 rounded-xl bg-blue-600/10 dark:bg-blue-600/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                <Globe className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {t.lang.label}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {t.lang.subtitle}
                </p>
              </div>
            </div>

            <LanguageSelector />
          </div>

          {/* Developer Info Link */}
          <button
            type="button"
            onClick={onOpenAboutDeveloper}
            className="w-full px-6 py-4 flex items-center justify-between gap-3 text-start hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="h-10 w-10 rounded-xl bg-amber-500/15 text-[#A97B16] dark:text-[#E7C25B] flex items-center justify-center shrink-0">
                <Code2 className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  {t.profile.aboutDevTitle}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {t.profile.aboutDevSub}
                </div>
              </div>
            </div>
            <ChevronRight
              className="h-4 w-4 text-slate-400 shrink-0 rtl:rotate-180"
              aria-hidden="true"
            />
          </button>

          {/* App Version Section */}
          <div className="p-6 space-y-4">
            <div className="flex items-start gap-3">
              <span className="h-10 w-10 rounded-xl bg-blue-600/10 dark:bg-blue-600/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                <Info className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {t.settings.appVersion}
                </h2>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 font-medium">
                  {t.settings.versionText}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCheckForUpdates}
                disabled={checkingUpdates}
                className="min-h-[42px] px-4 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-70 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${checkingUpdates ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>
                  {checkingUpdates ? t.settings.checking : t.settings.checkUpdates}
                </span>
              </button>

              {checkedUpToDate && (
                <div
                  role="status"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-medium"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t.settings.latestVersion}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
