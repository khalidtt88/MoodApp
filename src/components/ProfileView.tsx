import { Camera, ChevronRight, Code2, Edit3, LogOut, MapPin, Phone, Settings, Trash2, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { MOOD_OPTIONS } from '../data/moroccanSeed';
import { useLanguage } from '../i18n/LanguageContext';
import type { MoodPost, UserProfile } from '../types/mood';
import { compressImageFile } from '../utils/imageCompress';
import { AboutDeveloperView } from './AboutDeveloperView';
import { MoodVideoPlayer } from './MoodVideoPlayer';
import { SettingsView } from './SettingsView';
import { UserAvatar } from './UserAvatar';

interface ProfileViewProps {
  currentUser: UserProfile;
  myPosts: MoodPost[];
  friendsCount: number;
  groupsCount: number;
  onUpdateProfile: (updates: Partial<UserProfile>) => void;
  onDeletePost: (postId: string) => void;
  onLogout: () => void;
}

export function ProfileView({
  currentUser,
  myPosts,
  friendsCount,
  groupsCount,
  onUpdateProfile,
  onDeletePost,
  onLogout,
}: ProfileViewProps) {
  const { t } = useLanguage();
  const [editing, setEditing] = useState(false);
  const [subView, setSubView] = useState<'main' | 'settings' | 'about'>('main');
  const [aboutReturnTo, setAboutReturnTo] = useState<'main' | 'settings'>('main');
  const [nameDraft, setNameDraft] = useState(currentUser.name);
  const [cityDraft, setCityDraft] = useState(currentUser.city);
  const [bioDraft, setBioDraft] = useState(currentUser.bio);
  const [avatarDraft, setAvatarDraft] = useState(currentUser.avatarUrl);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const openEditor = () => {
    setNameDraft(currentUser.name);
    setCityDraft(currentUser.city);
    setBioDraft(currentUser.bio);
    setAvatarDraft(currentUser.avatarUrl);
    setEditing(true);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 192, 0.78);
      setAvatarDraft(compressed);
    } catch {
      // Ignore invalid image files
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameDraft.trim()) return;
    onUpdateProfile({
      name: nameDraft.trim(),
      city: cityDraft.trim() || 'Morocco',
      bio: bioDraft.trim(),
      avatarUrl: avatarDraft,
    });
    setEditing(false);
  };

  if (subView === 'settings') {
    return (
      <SettingsView
        onBack={() => setSubView('main')}
        onOpenAboutDeveloper={() => {
          setAboutReturnTo('settings');
          setSubView('about');
        }}
      />
    );
  }

  if (subView === 'about') {
    return (
      <AboutDeveloperView
        onBack={() => setSubView(aboutReturnTo)}
        backLabel={
          aboutReturnTo === 'settings'
            ? t.about.backToSettings
            : t.settings.backToProfile
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Profile Card */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#131822] overflow-hidden shadow-xs dark:shadow-none">
        <div className="h-28 bg-gradient-to-r from-blue-100 via-indigo-50 to-slate-100 dark:from-blue-950 dark:via-slate-900 dark:to-indigo-950 border-b border-slate-200 dark:border-slate-800/80" />

        <div className="px-6 pb-6 -mt-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              <UserAvatar
                src={currentUser.avatarUrl}
                name={currentUser.name}
                size="xl"
                ringClass="ring-white dark:ring-slate-900"
              />
              <div className="pb-1">
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {currentUser.name}
                </h2>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" aria-hidden="true" />
                    <span>{currentUser.city}</span>
                  </span>
                  {currentUser.phone && (
                    <span dir="ltr" className="inline-flex items-center gap-1 font-mono">
                      <Phone className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" aria-hidden="true" />
                      <span>{currentUser.phone}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={openEditor}
                className="min-h-[40px] px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
              >
                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.profile.editProfile}</span>
              </button>
              <button
                type="button"
                onClick={() => setSubView('settings')}
                className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
              >
                <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.profile.settings}</span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.profile.logout}</span>
              </button>
            </div>
          </div>

          <p dir="auto" className="mt-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed max-w-xl">
            {currentUser.bio}
          </p>

          <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800/80 grid grid-cols-3 gap-4 max-w-md font-mono tabular-nums">
            <div>
              <div className="text-lg font-bold text-slate-900 dark:text-white">{myPosts.length}</div>
              <div className="text-xs font-sans text-slate-500 dark:text-slate-400">{t.profile.myPosts}</div>
            </div>
            <div>
              <div className="text-lg font-bold text-slate-900 dark:text-white">{friendsCount}</div>
              <div className="text-xs font-sans text-slate-500 dark:text-slate-400">{t.profile.friends}</div>
            </div>
            <div>
              <div className="text-lg font-bold text-slate-900 dark:text-white">{groupsCount}</div>
              <div className="text-xs font-sans text-slate-500 dark:text-slate-400">{t.profile.groups}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Profile Settings */}
      <section
        aria-label={t.profile.settings}
        className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#131822] overflow-hidden shadow-xs dark:shadow-none"
      >
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800/80 flex items-center gap-2">
          <Settings className="h-4 w-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            {t.profile.settings}
          </h3>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-slate-800/80">
          <button
            type="button"
            onClick={() => setSubView('settings')}
            className="w-full px-5 py-4 flex items-center justify-between gap-3 text-start hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="h-9 w-9 rounded-xl bg-blue-600/10 dark:bg-blue-600/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                <Settings className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  {t.profile.appSettingsTitle}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {t.profile.appSettingsSub}
                </div>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-slate-400 shrink-0 rtl:rotate-180" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => {
              setAboutReturnTo('main');
              setSubView('about');
            }}
            className="w-full px-5 py-4 flex items-center justify-between gap-3 text-start hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="h-9 w-9 rounded-xl bg-amber-500/15 text-[#A97B16] dark:text-[#E7C25B] flex items-center justify-center shrink-0">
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
            <ChevronRight className="h-4 w-4 text-slate-400 shrink-0 rtl:rotate-180" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* My Posts Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            {t.profile.myPosts}
          </h3>
          <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {myPosts.length} {t.profile.total}
          </span>
        </div>

        {myPosts.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#131822] p-8 text-center text-sm text-slate-500 dark:text-slate-400 shadow-xs dark:shadow-none">
            {t.profile.noPosts}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {myPosts.map((post) => {
              const moodMeta = MOOD_OPTIONS.find((m) => m.id === post.mood);
              return (
                <article
                  key={post.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#131822] p-4 flex flex-col justify-between shadow-xs dark:shadow-none"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <div>
                        <span>{post.timeAgo}</span>
                        {moodMeta && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span className={moodMeta.textClass}>
                              {moodMeta.emoji} {t.moods[moodMeta.id]}
                            </span>
                          </>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeletePost(post.id)}
                        aria-label={t.profile.deletePost}
                        className="p-1.5 rounded-lg text-slate-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {post.text && (
                      <p
                        dir="auto"
                        className="mt-2.5 text-sm text-slate-800 dark:text-slate-100 leading-relaxed"
                      >
                        {post.text}
                      </p>
                    )}

                    {post.mediaType === 'photo' && post.mediaUrl && (
                      <div className="mt-3 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
                        <img
                          src={post.mediaUrl}
                          alt={t.profile.myPosts}
                          referrerPolicy="no-referrer"
                          className="w-full h-44 object-cover"
                        />
                      </div>
                    )}

                    {post.mediaType === 'video' && (
                      <MoodVideoPlayer
                        mediaUrl={post.mediaUrl}
                        posterImage={post.mediaUrl}
                        preset={post.videoPreset}
                        durationLabel={post.videoDuration}
                      />
                    )}
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-800/70 flex items-center gap-4 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    <span>{post.likes} {t.feed.likes}</span>
                    <span>{post.comments.length} {t.feed.comments}</span>
                    <span>{post.shares} {t.feed.shares}</span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Edit Profile Modal */}
      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.profile.editProfile}
          className="fixed inset-0 z-50 bg-black/60 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setEditing(false)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822] p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {t.profile.editProfile}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(false)}
                aria-label={t.story.close}
                className="min-h-[40px] min-w-[40px] rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center justify-center"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label={t.profile.changePhoto}
                className="relative"
              >
                <UserAvatar src={avatarDraft} name={nameDraft} size="lg" />
                <span className="absolute -bottom-1 -end-1 h-7 w-7 rounded-full bg-blue-600 border-2 border-white dark:border-[#131822] flex items-center justify-center text-white">
                  <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </button>
              <div className="flex flex-col items-start gap-1">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300"
                >
                  {t.profile.changePhoto}
                </button>
                {avatarDraft && (
                  <button
                    type="button"
                    onClick={() => setAvatarDraft('')}
                    className="text-[11px] font-medium text-slate-500 hover:text-red-500 dark:hover:text-red-400"
                  >
                    {t.profile.removePhoto}
                  </button>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />
            </div>

            <div>
              <label
                htmlFor="edit-profile-name"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {t.auth.fullName}
              </label>
              <input
                id="edit-profile-name"
                type="text"
                dir="auto"
                required
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                className="w-full h-11 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] px-3.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor="edit-profile-city"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {t.auth.city}
              </label>
              <input
                id="edit-profile-city"
                type="text"
                dir="auto"
                value={cityDraft}
                onChange={(e) => setCityDraft(e.target.value)}
                className="w-full h-11 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] px-3.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor="edit-profile-bio"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {t.profile.bio}
              </label>
              <textarea
                id="edit-profile-bio"
                rows={3}
                dir="auto"
                value={bioDraft}
                onChange={(e) => setBioDraft(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] p-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="flex-1 h-11 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B0E14] hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold text-slate-700 dark:text-slate-300 transition-colors"
              >
                {t.profile.cancel}
              </button>
              <button
                type="submit"
                className="flex-1 h-11 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-semibold text-white transition-colors"
              >
                {t.profile.save}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
