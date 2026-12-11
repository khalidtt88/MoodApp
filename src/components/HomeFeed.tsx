import {
  Heart,
  Image as ImageIcon,
  MessageCircle,
  Plus,
  Send,
  Share2,
  Video as VideoIcon,
  X,
} from 'lucide-react';
import { useRef, useState } from 'react';
import {
  MOOD_OPTIONS,
  PHOTO_ATLAS_SUNSET,
  PHOTO_CHEFCHAOUEN,
} from '../data/moroccanSeed';
import { useLanguage } from '../i18n/LanguageContext';
import type {
  MoodPost,
  MoodType,
  PostMediaType,
  StoryItem,
  UserProfile,
} from '../types/mood';
import { compressImageFile } from '../utils/imageCompress';
import { MoodVideoPlayer } from './MoodVideoPlayer';
import { StoryModal } from './StoryModal';
import { UserAvatar } from './UserAvatar';

interface HomeFeedProps {
  currentUser: UserProfile;
  posts: MoodPost[];
  stories: StoryItem[];
  activeMoodFilter: MoodType | 'all';
  searchQuery: string;
  onSelectMoodFilter: (mood: MoodType | 'all') => void;
  onCreatePost: (payload: {
    text: string;
    mood: MoodType;
    mediaType: PostMediaType;
    mediaUrl?: string;
  }) => void;
  onToggleLike: (postId: string) => void;
  onAddComment: (postId: string, text: string) => void;
  onSharePost: (postId: string) => void;
  onAddStory: (caption: string, mood: MoodType) => void;
  onViewStory: (storyId: string) => void;
}

export function HomeFeed({
  currentUser,
  posts,
  stories,
  activeMoodFilter,
  searchQuery,
  onSelectMoodFilter,
  onCreatePost,
  onToggleLike,
  onAddComment,
  onSharePost,
  onAddStory,
  onViewStory,
}: HomeFeedProps) {
  const { t } = useLanguage();

  // Create Post state
  const [postText, setPostText] = useState('');
  const [selectedMood, setSelectedMood] = useState<MoodType | null>(null);
  const [mediaType, setMediaType] = useState<PostMediaType>('text');
  const [mediaPreviewUrl, setMediaPreviewUrl] = useState<string>('');
  const [composerError, setComposerError] = useState('');

  // Comments & feedback state
  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({});
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [sharedFeedbackId, setSharedFeedbackId] = useState<string | null>(null);

  // Story modal state
  const [activeStoryIdx, setActiveStoryIdx] = useState<number | null>(null);
  const [showAddStoryModal, setShowAddStoryModal] = useState(false);
  const [newStoryText, setNewStoryText] = useState('');
  const [newStoryMood, setNewStoryMood] = useState<MoodType>('happy');

  const photoInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const visibleStories = stories.filter((s) => s.userId === currentUser.id);

  const filteredPosts = posts.filter((post) => {
    if (activeMoodFilter !== 'all' && post.mood !== activeMoodFilter) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        post.text.toLowerCase().includes(q) ||
        post.authorName.toLowerCase().includes(q) ||
        post.authorCity.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handlePublishPost = (e: React.FormEvent) => {
    e.preventDefault();
    setComposerError('');

    if (!selectedMood) {
      setComposerError(t.feed.errSelectMood);
      return;
    }

    if (!postText.trim() && !mediaPreviewUrl) {
      setComposerError(t.feed.errEmptyPost);
      return;
    }

    onCreatePost({
      text: postText.trim(),
      mood: selectedMood,
      mediaType,
      mediaUrl: mediaPreviewUrl || undefined,
    });

    setPostText('');
    setSelectedMood(null);
    setMediaType('text');
    setMediaPreviewUrl('');
  };

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 840, 0.78);
      setMediaType('photo');
      setMediaPreviewUrl(compressed);
    } catch {
      setComposerError(t.auth.errBadImage);
    }
  };

  const handleVideoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setMediaType('video');
    setMediaPreviewUrl(url);
  };

  const handleSubmitComment = (postId: string) => {
    const text = (commentDrafts[postId] ?? '').trim();
    if (!text) return;
    onAddComment(postId, text);
    setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
  };

  const handleShareClick = (postId: string) => {
    onSharePost(postId);
    setSharedFeedbackId(postId);
    window.setTimeout(() => setSharedFeedbackId(null), 1800);
  };

  return (
    <div className="space-y-4">
      {/* Stories Row */}
      <section
        aria-label={t.feed.yourStory}
        className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#131822] p-4 shadow-xs dark:shadow-none"
      >
        <div className="flex items-center gap-4 overflow-x-auto no-scrollbar pb-1">
          {/* Current User Add Story */}
          <button
            type="button"
            onClick={() => setShowAddStoryModal(true)}
            className="flex flex-col items-center gap-1.5 shrink-0 group focus:outline-none"
          >
            <div className="relative">
              <UserAvatar
                src={currentUser.avatarUrl}
                name={currentUser.name}
                size="lg"
              />
              <span className="absolute -bottom-0.5 -end-0.5 h-6 w-6 rounded-full bg-blue-600 border-2 border-white dark:border-[#131822] flex items-center justify-center text-white">
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </div>
            <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white max-w-36 truncate">
              {t.feed.yourStory} · {currentUser.name.split(' ')[0]}
            </span>
          </button>

          {visibleStories.map((story, idx) => {
            const moodMeta = MOOD_OPTIONS.find((m) => m.id === story.mood);
            return (
              <button
                key={story.id}
                type="button"
                onClick={() => {
                  onViewStory(story.id);
                  setActiveStoryIdx(idx);
                }}
                className="flex flex-col items-center gap-1.5 shrink-0 group focus:outline-none"
              >
                <UserAvatar
                  src={story.avatarUrl}
                  name={story.userName}
                  size="lg"
                  ringClass={
                    story.viewed
                      ? 'ring-slate-300 dark:ring-slate-700'
                      : moodMeta?.ringClass ?? 'ring-blue-500'
                  }
                />
                <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white max-w-16 truncate">
                  {story.userName.split(' ')[0]}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Mood Filter Bar */}
      <section
        aria-label={t.moods.filterFeed}
        className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#131822] p-3 shadow-xs dark:shadow-none"
      >
        <div className="flex items-center justify-between gap-2 mb-2 px-1">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {t.moods.filterFeed}
          </span>
          <span className="text-xs text-slate-500 font-mono tabular-nums">
            {filteredPosts.length}{' '}
            {filteredPosts.length === 1 ? t.feed.postSingular : t.feed.postPlural}
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => onSelectMoodFilter('all')}
            className={`min-h-[40px] px-3.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeMoodFilter === 'all'
                ? 'bg-blue-600 text-white border-blue-500'
                : 'bg-slate-50 dark:bg-[#0B0E14] text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {t.moods.all}
          </button>

          {MOOD_OPTIONS.map((mood) => {
            const isSelected = activeMoodFilter === mood.id;
            return (
              <button
                key={mood.id}
                type="button"
                onClick={() =>
                  onSelectMoodFilter(isSelected ? 'all' : mood.id)
                }
                className={`min-h-[40px] px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                  isSelected
                    ? mood.activeClass
                    : 'bg-slate-50 dark:bg-[#0B0E14] text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <span>{mood.emoji}</span>
                <span>{t.moods[mood.id]}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Create Post Box */}
      <section
        aria-label={t.feed.publishPost}
        className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#131822] p-4 shadow-xs dark:shadow-none"
      >
        <form onSubmit={handlePublishPost} className="space-y-3">
          <div className="flex items-start gap-3">
            <UserAvatar
              src={currentUser.avatarUrl}
              name={currentUser.name}
              size="md"
            />
            <textarea
              rows={2}
              dir="auto"
              value={postText}
              onChange={(e) => {
                setPostText(e.target.value);
                if (composerError) setComposerError('');
              }}
              placeholder={`${t.feed.composerPlaceholder} ${currentUser.name.split(' ')[0]}?`}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          {/* Media Attachment Preview */}
          {mediaPreviewUrl && (
            <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-black">
              <button
                type="button"
                onClick={() => {
                  setMediaPreviewUrl('');
                  setMediaType('text');
                }}
                aria-label={t.feed.removeAttachment}
                className="absolute top-2 end-2 z-10 h-8 w-8 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black"
              >
                <X className="h-4 w-4" />
              </button>
              {mediaType === 'photo' ? (
                <img
                  src={mediaPreviewUrl}
                  alt={t.feed.photo}
                  className="w-full max-h-72 object-cover"
                />
              ) : (
                <MoodVideoPlayer mediaUrl={mediaPreviewUrl} />
              )}
            </div>
          )}

          {/* Mandatory Mood Selector before Publishing */}
          <div className="pt-1">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-2">
              {t.moods.selectRequired}{' '}
              <span className="text-blue-600 dark:text-blue-400">
                {t.moods.requiredTag}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {MOOD_OPTIONS.map((mood) => {
                const active = selectedMood === mood.id;
                return (
                  <button
                    key={mood.id}
                    type="button"
                    onClick={() => {
                      setSelectedMood(mood.id);
                      if (composerError) setComposerError('');
                    }}
                    className={`min-h-[36px] px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                      active
                        ? mood.activeClass
                        : 'bg-slate-50 dark:bg-[#0B0E14] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    <span>{mood.emoji}</span>
                    <span>{t.moods[mood.id]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {composerError && (
            <p role="alert" className="text-xs text-red-600 dark:text-red-400">
              {composerError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800/80">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="min-h-[40px] px-3 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <ImageIcon className="h-4 w-4 text-emerald-500 dark:text-emerald-400" aria-hidden="true" />
                <span>{t.feed.photo}</span>
              </button>
              <button
                type="button"
                onClick={() => videoInputRef.current?.click()}
                className="min-h-[40px] px-3 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <VideoIcon className="h-4 w-4 text-sky-500 dark:text-sky-400" aria-hidden="true" />
                <span>{t.feed.video}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMediaType('photo');
                  setMediaPreviewUrl(PHOTO_CHEFCHAOUEN);
                }}
                className="hidden sm:inline-flex min-h-[40px] px-2.5 rounded-lg text-[11px] font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-colors whitespace-nowrap"
              >
                {t.feed.samplePhoto}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMediaType('video');
                  setMediaPreviewUrl(PHOTO_ATLAS_SUNSET);
                }}
                className="hidden sm:inline-flex min-h-[40px] px-2.5 rounded-lg text-[11px] font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-colors whitespace-nowrap"
              >
                {t.feed.sampleVideo}
              </button>

              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoSelect}
                className="hidden"
              />
              <input
                ref={videoInputRef}
                type="file"
                accept="video/*"
                onChange={handleVideoSelect}
                className="hidden"
              />
            </div>

            <button
              type="submit"
              className={`min-h-[40px] px-5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                selectedMood
                  ? 'bg-blue-600 hover:bg-blue-500 text-white'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {t.feed.publishPost}
            </button>
          </div>
        </form>
      </section>

      {/* Feed Posts */}
      {filteredPosts.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#131822] py-14 px-6 text-center shadow-xs dark:shadow-none">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            {posts.length === 0 ? t.feed.noPostsYet : t.feed.noMatchingMood}
          </h3>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            {posts.length === 0
              ? t.feed.shareFirstMood
              : t.feed.noMatchingMoodHint}
          </p>
          {activeMoodFilter !== 'all' && (
            <button
              type="button"
              onClick={() => onSelectMoodFilter('all')}
              className="mt-4 min-h-[40px] px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white"
            >
              {t.feed.showAllMoods}
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPosts.map((post) => {
            const moodMeta = MOOD_OPTIONS.find((m) => m.id === post.mood);
            const isCommentsOpen = Boolean(expandedComments[post.id]);

            return (
              <article
                key={post.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#131822] p-4 sm:p-5 shadow-xs dark:shadow-none"
              >
                {/* Post Header: Profile Pic, Name, Time, City, Mood */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <UserAvatar
                      src={post.authorAvatar}
                      name={post.authorName}
                      size="md"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {post.authorName}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5">
                        <span>{post.timeAgo}</span>
                        <span aria-hidden="true">·</span>
                        <span>{post.authorCity}</span>
                        {moodMeta && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className={`font-medium ${moodMeta.textClass}`}>
                              {moodMeta.emoji} {t.moods[moodMeta.id]}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Text Content */}
                {post.text && (
                  <p
                    dir="auto"
                    className="mt-3.5 text-sm sm:text-[15px] text-slate-800 dark:text-slate-100 leading-relaxed whitespace-pre-line"
                  >
                    {post.text}
                  </p>
                )}

                {/* Photo Media */}
                {post.mediaType === 'photo' && post.mediaUrl && (
                  <div className="mt-3 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950">
                    <img
                      src={post.mediaUrl}
                      alt={post.authorName}
                      referrerPolicy="no-referrer"
                      className="w-full max-h-[420px] object-cover"
                    />
                  </div>
                )}

                {/* Video Media */}
                {post.mediaType === 'video' && (
                  <MoodVideoPlayer
                    mediaUrl={post.mediaUrl}
                    posterImage={post.mediaUrl}
                    preset={post.videoPreset}
                    durationLabel={post.videoDuration}
                  />
                )}

                {/* Counts */}
                <div className="mt-3.5 pt-3 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  <span>{post.likes} {t.feed.likes}</span>
                  <div className="flex items-center gap-3">
                    <span>{post.comments.length} {t.feed.comments}</span>
                    <span>{post.shares} {t.feed.shares}</span>
                  </div>
                </div>

                {/* Action Buttons: Like, Comment, Share */}
                <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800/60 grid grid-cols-3 gap-1">
                  <button
                    type="button"
                    onClick={() => onToggleLike(post.id)}
                    className={`min-h-[44px] rounded-xl flex items-center justify-center gap-2 text-xs font-semibold transition-colors ${
                      post.likedByMe
                        ? 'text-rose-500 dark:text-rose-400 bg-rose-500/10'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <Heart
                      className={`h-4 w-4 ${post.likedByMe ? 'fill-current' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{t.feed.like}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setExpandedComments((prev) => ({
                        ...prev,
                        [post.id]: !prev[post.id],
                      }))
                    }
                    className="min-h-[44px] rounded-xl flex items-center justify-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>{t.feed.comment}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleShareClick(post.id)}
                    className="min-h-[44px] rounded-xl flex items-center justify-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
                  >
                    <Share2 className="h-4 w-4" aria-hidden="true" />
                    <span>{sharedFeedbackId === post.id ? t.feed.shared : t.feed.share}</span>
                  </button>
                </div>

                {/* Interactive Comments Thread */}
                {isCommentsOpen && (
                  <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800/80 space-y-3">
                    {post.comments.map((comment) => (
                      <div key={comment.id} className="flex items-start gap-2.5">
                        <UserAvatar
                          src={comment.authorAvatar}
                          name={comment.authorName}
                          size="xs"
                        />
                        <div className="flex-1 rounded-xl bg-slate-50 dark:bg-[#0B0E14] border border-slate-200 dark:border-slate-800/80 px-3 py-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-900 dark:text-white">
                              {comment.authorName}
                            </span>
                            <span className="text-[11px] text-slate-400 dark:text-slate-500">
                              {comment.timeAgo}
                            </span>
                          </div>
                          <p
                            dir="auto"
                            className="mt-1 text-xs text-slate-700 dark:text-slate-200 leading-relaxed"
                          >
                            {comment.text}
                          </p>
                        </div>
                      </div>
                    ))}

                    <div className="flex items-center gap-2">
                      <UserAvatar
                        src={currentUser.avatarUrl}
                        name={currentUser.name}
                        size="xs"
                      />
                      <input
                        type="text"
                        dir="auto"
                        value={commentDrafts[post.id] ?? ''}
                        onChange={(e) =>
                          setCommentDrafts((prev) => ({
                            ...prev,
                            [post.id]: e.target.value,
                          }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleSubmitComment(post.id);
                          }
                        }}
                        placeholder={t.feed.writeComment}
                        className="flex-1 h-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] px-3 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <button
                        type="button"
                        onClick={() => handleSubmitComment(post.id)}
                        aria-label={t.feed.sendComment}
                        className="min-h-[40px] min-w-[40px] rounded-xl bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center"
                      >
                        <Send className="h-3.5 w-3.5 rtl:-scale-x-100" />
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Story Viewer Modal */}
      {activeStoryIdx !== null && visibleStories[activeStoryIdx] && (
        <StoryModal
          stories={visibleStories}
          activeIndex={activeStoryIdx}
          onClose={() => setActiveStoryIdx(null)}
          onChangeIndex={(idx) => {
            setActiveStoryIdx(idx);
            const target = visibleStories[idx];
            if (target) onViewStory(target.id);
          }}
        />
      )}

      {/* Add Story Modal */}
      {showAddStoryModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.story.modalTitle}
          className="fixed inset-0 z-50 bg-black/60 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowAddStoryModal(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131822] p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {t.story.modalTitle}
              </h2>
              <button
                type="button"
                onClick={() => setShowAddStoryModal(false)}
                aria-label={t.story.close}
                className="min-h-[40px] min-w-[40px] rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center justify-center"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <textarea
              rows={3}
              dir="auto"
              value={newStoryText}
              onChange={(e) => setNewStoryText(e.target.value)}
              placeholder={t.story.placeholder}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B0E14] p-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />

            <div className="flex flex-wrap gap-1.5">
              {MOOD_OPTIONS.map((mood) => (
                <button
                  key={mood.id}
                  type="button"
                  onClick={() => setNewStoryMood(mood.id)}
                  className={`min-h-[36px] px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 ${
                    newStoryMood === mood.id
                      ? mood.activeClass
                      : 'bg-slate-50 dark:bg-[#0B0E14] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <span>{mood.emoji}</span>
                  <span>{t.moods[mood.id]}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                if (!newStoryText.trim()) return;
                onAddStory(newStoryText.trim(), newStoryMood);
                setNewStoryText('');
                setShowAddStoryModal(false);
              }}
              className="w-full h-11 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-semibold text-white"
            >
              {t.story.postStory}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
