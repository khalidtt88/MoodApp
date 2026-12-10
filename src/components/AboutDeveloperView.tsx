import { ArrowLeft, Code2, ExternalLink, MessageCircle } from 'lucide-react';

interface AboutDeveloperViewProps {
  onBack: () => void;
  backLabel?: string;
}

const SOCIAL_LINKS = [
  {
    name: 'Facebook',
    handle: 'Khalid Attar',
    href: 'https://www.facebook.com/profile.php?id=61596563101769',
    accentClass:
      'hover:border-blue-500/60 hover:bg-blue-500/5 dark:hover:bg-blue-500/10',
    iconBgClass: 'bg-blue-600/15 text-blue-600 dark:text-blue-400',
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.4V21h3.1Z" />
      </svg>
    ),
  },
  {
    name: 'WhatsApp',
    handle: '+212 603-091101',
    href: 'https://wa.me/212603091101',
    accentClass:
      'hover:border-emerald-500/60 hover:bg-emerald-500/5 dark:hover:bg-emerald-500/10',
    iconBgClass: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
    icon: <MessageCircle className="h-5 w-5" aria-hidden="true" />,
  },
  {
    name: 'Instagram',
    handle: '@khalidattar.00',
    href: 'https://www.instagram.com/khalidattar.00',
    accentClass:
      'hover:border-pink-500/60 hover:bg-pink-500/5 dark:hover:bg-pink-500/10',
    iconBgClass: 'bg-pink-500/15 text-pink-600 dark:text-pink-400',
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    ),
  },
];

export function AboutDeveloperView({
  onBack,
  backLabel = 'Back to Profile',
}: AboutDeveloperViewProps) {
  return (
    <div className="space-y-4">
      {/* Top Back Bar */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822] hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-2 transition-colors shadow-xs dark:shadow-none"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{backLabel}</span>
        </button>
      </div>

      {/* Developer Card */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#131822] overflow-hidden shadow-xs dark:shadow-none">
        <div className="h-28 bg-gradient-to-r from-amber-500/15 via-blue-500/10 to-indigo-500/15 dark:from-amber-500/15 dark:via-slate-900 dark:to-blue-950 border-b border-slate-200 dark:border-slate-800/80 flex items-center justify-end px-6">
          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#A97B16] dark:text-[#E7C25B]">
            <Code2 className="h-4 w-4" aria-hidden="true" />
            <span>MOOD Creator</span>
          </span>
        </div>

        <div className="px-6 pb-6 -mt-10">
          <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[#C99A2E] to-[#8C6410] text-white font-display text-2xl font-bold flex items-center justify-center ring-4 ring-white dark:ring-[#131822] shadow-md select-none">
            KA
          </div>

          <div className="mt-4">
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Khalid Attar
            </h1>
            <p className="text-xs font-medium text-[#A97B16] dark:text-[#E7C25B] mt-0.5">
              Developer &amp; Creator of MOOD
            </p>
          </div>

          <p className="mt-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed max-w-xl">
            Moroccan software developer and UI builder focused on crafting clean, human-centered social experiences. Built MOOD to help friends connect around genuine daily emotions across Morocco and beyond.
          </p>

          {/* Social Links */}
          <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800/80 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Connect with Khalid Attar
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] p-3.5 flex items-center justify-between gap-3 transition-colors ${item.accentClass}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${item.iconBgClass}`}
                    >
                      {item.icon}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {item.handle}
                      </div>
                    </div>
                  </div>
                  <ExternalLink
                    className="h-3.5 w-3.5 text-slate-400 shrink-0"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
