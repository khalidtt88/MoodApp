import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';

interface MoodVideoPlayerProps {
  mediaUrl?: string;
  posterImage?: string;
  preset?: 'atlas' | 'agadir';
  durationLabel?: string;
}

export function MoodVideoPlayer({
  mediaUrl,
  posterImage,
  preset = 'atlas',
  durationLabel = '0:18',
}: MoodVideoPlayerProps) {
  const { t } = useLanguage();
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState(0);

  const totalSeconds = preset === 'agadir' ? 14 : 18;
  const isNativeVideo =
    Boolean(mediaUrl) &&
    (mediaUrl?.startsWith('blob:') ||
      mediaUrl?.startsWith('data:video/') ||
      mediaUrl?.endsWith('.mp4') ||
      mediaUrl?.endsWith('.webm'));

  useEffect(() => {
    if (!playing || isNativeVideo) return;
    const interval = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setPlaying(false);
          return 0;
        }
        return prev + 100 / (totalSeconds * 4);
      });
    }, 250);
    return () => window.clearInterval(interval);
  }, [playing, isNativeVideo, totalSeconds]);

  if (isNativeVideo && mediaUrl) {
    return (
      <div className="mt-3 rounded-xl overflow-hidden border border-slate-800 bg-black">
        <video
          src={mediaUrl}
          controls
          playsInline
          className="w-full max-h-[420px] object-contain bg-black"
        />
      </div>
    );
  }

  const elapsedSec = Math.round((progress / 100) * totalSeconds);
  const formattedElapsed = `0:${String(elapsedSec).padStart(2, '0')}`;

  return (
    <div className="mt-3 relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950 aspect-video group">
      {posterImage ? (
        <img
          src={posterImage}
          alt={t.video.video}
          referrerPolicy="no-referrer"
          className={`w-full h-full object-cover transition-transform duration-700 ${
            playing ? 'scale-105' : 'scale-100'
          }`}
        />
      ) : (
        <div
          className={`w-full h-full ${
            preset === 'agadir'
              ? 'bg-gradient-to-br from-sky-900 via-slate-900 to-amber-900/60'
              : 'bg-gradient-to-br from-amber-900/50 via-slate-900 to-indigo-950'
          }`}
        />
      )}

      {/* Subtle motion scrim when playing */}
      <div
        className={`absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/30 transition-opacity ${
          playing ? 'opacity-75' : 'opacity-90'
        }`}
      />

      {/* Top Start Video Label */}
      <div className="absolute top-3 start-3 flex items-center gap-2 text-[11px] font-mono text-white/90 bg-black/55 backdrop-blur-xs px-2.5 py-1 rounded-md">
        <span>{playing ? t.video.playing : t.video.video}</span>
        <span aria-hidden="true">·</span>
        <span className="tabular-nums">{playing ? formattedElapsed : durationLabel}</span>
      </div>

      {/* Center Play/Pause Button */}
      <button
        type="button"
        onClick={() => setPlaying((p) => !p)}
        aria-label={playing ? t.video.pause : t.video.play}
        className="absolute inset-0 m-auto h-14 w-14 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 flex items-center justify-center text-white transition-transform active:scale-95"
      >
        {playing ? (
          <Pause className="h-6 w-6 fill-current" />
        ) : (
          <Play className="h-6 w-6 fill-current ms-0.5" />
        )}
      </button>

      {/* Bottom Controls Bar */}
      <div dir="ltr" className="absolute bottom-0 inset-x-0 px-3 py-2.5 flex items-center gap-3">
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? t.video.pause : t.video.play}
          className="text-white/90 hover:text-white p-1"
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>

        <div
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            setProgress(ratio * 100);
          }}
          className="flex-1 h-1.5 rounded-full bg-white/25 cursor-pointer overflow-hidden"
        >
          <div
            style={{ width: `${progress}%` }}
            className="h-full bg-blue-500 rounded-full transition-all duration-150"
          />
        </div>

        <span className="text-[11px] font-mono tabular-nums text-white/85">
          {formattedElapsed} / {durationLabel}
        </span>

        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          aria-label={muted ? t.video.unmute : t.video.mute}
          className="text-white/90 hover:text-white p-1"
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}
