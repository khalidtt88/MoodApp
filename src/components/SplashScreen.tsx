import { motion } from 'motion/react';

export function SplashScreen() {
  return (
    <div
      role="status"
      aria-label="MOOD loading"
      className="min-h-screen bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-slate-100 flex items-center justify-center px-6 relative overflow-hidden transition-colors"
    >
      {/* Subtle ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-80 w-80 rounded-full bg-amber-400/10 dark:bg-amber-400/10 blur-3xl"
      />

      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: 'easeOut' }}
        className="relative z-10 flex flex-col items-center text-center max-w-xl"
      >
        <div className="font-display text-5xl sm:text-6xl font-bold tracking-tight text-slate-900 dark:text-white select-none">
          MOOD
        </div>

        <div
          aria-hidden="true"
          className="mt-5 mb-6 h-px w-24 bg-gradient-to-r from-transparent via-[#C99A2E] dark:via-[#E7C25B] to-transparent"
        />

        <p
          dir="rtl"
          lang="ar"
          className="text-lg sm:text-2xl font-medium leading-loose text-center text-[#A97B16] dark:text-[#E7C25B] drop-shadow-[0_1px_12px_rgba(231,194,91,0.18)]"
        >
          سلام عليكم، لا تنسوا الصلاة على سيدنا محمد. مطور خالد العطار يرحب بيكم
        </p>
      </motion.div>
    </div>
  );
}
