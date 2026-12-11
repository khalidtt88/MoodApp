import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { MOOD_OPTIONS } from '../data/moroccanSeed';
import { useLanguage } from '../i18n/LanguageContext';
import type { StoryItem } from '../types/mood';
import { UserAvatar } from './UserAvatar';

interface StoryModalProps {
  stories: StoryItem[];
  activeIndex: number;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
}

export function StoryModal({
  stories,
  activeIndex,
  onClose,
  onChangeIndex,
}: StoryModalProps) {
  const { t } = useLanguage();
  const story = stories[activeIndex];
  if (!story) return null;

  const moodMeta = MOOD_OPTIONS.find((m) => m.id === story.mood);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={story.userName}
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl border border-slate-800 bg-[#131822] overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Progress Segments */}
        <div className="absolute top-3 inset-x-3 z-20 flex gap-1.5">
          {stories.map((s, idx) => (
            <div
              key={s.id}
              className="h-1 flex-1 rounded-full bg-white/20 overflow-hidden"
            >
              <div
                className={`h-full transition-all ${
                  idx <= activeIndex ? 'w-full bg-white' : 'w-0'
                }`}
              />
            </div>
          ))}
        </div>

        {/* Header */}
        <div className="absolute top-6 inset-x-3 z-20 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <UserAvatar src={story.avatarUrl} name={story.userName} size="sm" />
            <div>
              <div className="text-sm font-semibold text-white">
                {story.userName}
              </div>
              <div className="text-xs text-slate-300">
                {story.timeAgo}
                {moodMeta && (
                  <>
                    <span aria-hidden="true"> · </span>
                    <span>
                      {moodMeta.emoji} {t.moods[moodMeta.id]}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.story.close}
            className="min-h-[40px] min-w-[40px] rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/75"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Story Canvas */}
        <div className="relative aspect-[3/4] bg-slate-900 flex items-center justify-center">
          {story.previewImage ? (
            <img
              src={story.previewImage}
              alt={story.caption}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-slate-800 via-[#131822] to-blue-950 flex items-center justify-center p-8 text-center">
              <p dir="auto" className="text-xl font-medium text-white leading-relaxed">
                {story.caption}
              </p>
            </div>
          )}

          {story.previewImage && (
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent p-6 pt-16">
              <p dir="auto" className="text-sm sm:text-base text-white leading-relaxed">
                {story.caption}
              </p>
            </div>
          )}

          {activeIndex > 0 && (
            <button
              type="button"
              onClick={() => onChangeIndex(activeIndex - 1)}
              aria-label={t.story.previous}
              className="absolute start-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/75"
            >
              <ChevronLeft className="h-5 w-5 rtl:rotate-180" />
            </button>
          )}

          {activeIndex < stories.length - 1 && (
            <button
              type="button"
              onClick={() => onChangeIndex(activeIndex + 1)}
              aria-label={t.story.next}
              className="absolute end-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/75"
            >
              <ChevronRight className="h-5 w-5 rtl:rotate-180" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
