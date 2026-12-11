import { onAuthStateChanged } from 'firebase/auth';
import {
  AlertTriangle,
  Bell,
  Home,
  MessageCircle,
  Moon,
  Search,
  Sun,
  User,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AuthScreen } from './components/AuthScreen';
import { FriendsView } from './components/FriendsView';
import { GroupsView } from './components/GroupsView';
import { HomeFeed } from './components/HomeFeed';
import { MessagesView } from './components/MessagesView';
import { NotificationsView } from './components/NotificationsView';
import { ProfileView } from './components/ProfileView';
import { SplashScreen } from './components/SplashScreen';
import { UserAvatar } from './components/UserAvatar';
import { MOOD_OPTIONS } from './data/moroccanSeed';
import { auth, getFriendlyFirestoreMessage, testFirestoreConnection } from './firebase';
import { useLanguage } from './i18n/LanguageContext';
import {
  addPostCommentInFirestore,
  createGroupInFirestore,
  createPostInFirestore,
  createStoryInFirestore,
  deletePostInFirestore,
  ensureChatThreadInFirestore,
  ensureUserProfileAndSeed,
  fetchDiscoverableUsers,
  logoutUser,
  markAllNotificationsReadInFirestore,
  markNotificationReadInFirestore,
  markStoryViewedInFirestore,
  markThreadReadInFirestore,
  sendMessageInFirestore,
  sharePostInFirestore,
  subscribeChatMessages,
  subscribeGroups,
  subscribePosts,
  subscribeStories,
  subscribeUserChats,
  subscribeUserFriends,
  subscribeUserNotifications,
  toggleJoinGroupInFirestore,
  togglePostLikeInFirestore,
  updateFriendStatusInFirestore,
  updateUserProfileInFirestore,
} from './services/moodFirestore';
import type {
  ChatMessage,
  ChatThread,
  FriendPerson,
  MoodGroup,
  MoodPost,
  MoodType,
  NavTab,
  NotificationItem,
  PostMediaType,
  StoryItem,
  UserProfile,
} from './types/mood';

const THEME_STORAGE_KEY = 'mood_social_theme_v1';
type ThemeMode = 'dark' | 'light';

function loadInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return 'dark';
}

export default function App() {
  const { t, isRTL } = useLanguage();
  const [theme, setTheme] = useState<ThemeMode>(loadInitialTheme);
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [showSplash, setShowSplash] = useState(true);
  const [firebaseError, setFirebaseError] = useState<string | null>(null);

  const [posts, setPosts] = useState<MoodPost[]>([]);
  const [stories, setStories] = useState<StoryItem[]>([]);
  const [userFriends, setUserFriends] = useState<FriendPerson[]>([]);
  const [discoverableUsers, setDiscoverableUsers] = useState<FriendPerson[]>([]);
  const [groups, setGroups] = useState<MoodGroup[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [chatSummaries, setChatSummaries] = useState<Omit<ChatThread, 'messages'>[]>([]);
  const [activeMessages, setActiveMessages] = useState<ChatMessage[]>([]);

  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [activeMoodFilter, setActiveMoodFilter] = useState<MoodType | 'all'>('all');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const hasInitializedChatRef = useRef(false);

  // 2-second splash timer before login screen
  useEffect(() => {
    if (!showSplash) return;
    const timer = window.setTimeout(() => {
      setShowSplash(false);
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [showSplash]);

  // Apply Dark / Light theme class
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Verify Firestore reachability once on mount
  useEffect(() => {
    testFirestoreConnection().then((res) => {
      if (!res.ok && res.message) {
        setFirebaseError(res.message);
      }
    });
  }, []);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setCurrentUser(null);
        setPosts([]);
        setStories([]);
        setUserFriends([]);
        setDiscoverableUsers([]);
        setGroups([]);
        setNotifications([]);
        setChatSummaries([]);
        setActiveMessages([]);
        setActiveChatId(null);
        hasInitializedChatRef.current = false;
        setAuthReady(true);
        return;
      }

      try {
        const profile = await ensureUserProfileAndSeed(fbUser);
        setCurrentUser(profile);
        setFirebaseError(null);
        fetchDiscoverableUsers(fbUser.uid).then(setDiscoverableUsers);
      } catch (err) {
        const raw =
          err instanceof Error
            ? err.message
            : 'Could not load your profile from Firestore.';
        setFirebaseError(getFriendlyFirestoreMessage(raw));
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsubscribe();
  }, []);

  // Real-time Firestore subscriptions for authenticated user
  useEffect(() => {
    if (!currentUser) return;
    const uid = currentUser.id;
    const handleSubError = (msg: string) => {
      setFirebaseError((prev) => prev || msg);
    };

    const unsubPosts = subscribePosts(uid, setPosts, handleSubError);
    const unsubStories = subscribeStories(uid, setStories, handleSubError);
    const unsubGroups = subscribeGroups(uid, setGroups, handleSubError);
    const unsubFriends = subscribeUserFriends(uid, setUserFriends, handleSubError);
    const unsubNotifs = subscribeUserNotifications(
      uid,
      setNotifications,
      handleSubError
    );
    const unsubChats = subscribeUserChats(
      uid,
      (summaries) => {
        setChatSummaries(summaries);
        if (!hasInitializedChatRef.current && summaries.length > 0) {
          hasInitializedChatRef.current = true;
          setActiveChatId(summaries[0].id);
        }
      },
      handleSubError
    );

    return () => {
      unsubPosts();
      unsubStories();
      unsubGroups();
      unsubFriends();
      unsubNotifs();
      unsubChats();
    };
  }, [currentUser?.id]);

  // Real-time message subscription for currently active chat thread
  useEffect(() => {
    if (!currentUser || !activeChatId) {
      setActiveMessages([]);
      return;
    }

    const unsubMsgs = subscribeChatMessages(
      activeChatId,
      setActiveMessages,
      (msg) => setFirebaseError((prev) => prev || msg)
    );

    return () => unsubMsgs();
  }, [currentUser?.id, activeChatId]);

  // Clear unread counter when viewing an active chat in Messages tab
  useEffect(() => {
    if (!currentUser || activeTab !== 'messages' || !activeChatId) return;
    const current = chatSummaries.find((c) => c.id === activeChatId);
    if (current && current.unreadCount > 0) {
      markThreadReadInFirestore(activeChatId, currentUser.id);
    }
  }, [activeTab, activeChatId, chatSummaries, currentUser]);

  // Merge personal friends list with other registered MOOD users
  const friends = useMemo<FriendPerson[]>(() => {
    const existingIds = new Set(userFriends.map((f) => f.id));
    const extras = discoverableUsers.filter((u) => !existingIds.has(u.id));
    return [...userFriends, ...extras];
  }, [userFriends, discoverableUsers]);

  // Combine chat thread headers with live messages for the active thread
  const chats = useMemo<ChatThread[]>(() => {
    return chatSummaries.map((thread) => ({
      ...thread,
      messages: thread.id === activeChatId ? activeMessages : [],
    }));
  }, [chatSummaries, activeChatId, activeMessages]);

  const handleLogout = async () => {
    try {
      setShowSplash(false);
      await logoutUser();
      setActiveTab('home');
    } catch (err) {
      setFirebaseError(
        err instanceof Error ? err.message : 'Failed to log out.'
      );
    }
  };

  if (!authReady || (!currentUser && showSplash)) {
    return <SplashScreen />;
  }

  if (!currentUser) {
    return (
      <AuthScreen
        theme={theme}
        onToggleTheme={toggleTheme}
        externalError={firebaseError}
      />
    );
  }

  const pendingRequestsCount = friends.filter(
    (f) => f.status === 'incoming_request'
  ).length;
  const unreadMessagesCount = chats.reduce((sum, c) => sum + c.unreadCount, 0);
  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;

  const navItems: {
    id: NavTab;
    label: string;
    icon: typeof Home;
    badge?: number;
  }[] = [
    { id: 'home', label: t.nav.home, icon: Home },
    {
      id: 'friends',
      label: t.nav.friends,
      icon: UserPlus,
      badge: pendingRequestsCount,
    },
    { id: 'groups', label: t.nav.groups, icon: Users },
    {
      id: 'messages',
      label: t.nav.messages,
      icon: MessageCircle,
      badge: unreadMessagesCount,
    },
    {
      id: 'notifications',
      label: t.nav.notifications,
      icon: Bell,
      badge: unreadNotificationsCount,
    },
    { id: 'profile', label: t.nav.profile, icon: User },
  ];

  const handleCreatePost = async (payload: {
    text: string;
    mood: MoodType;
    mediaType: PostMediaType;
    mediaUrl?: string;
  }) => {
    try {
      const safeMediaUrl =
        payload.mediaUrl && !payload.mediaUrl.startsWith('blob:')
          ? payload.mediaUrl
          : undefined;
      await createPostInFirestore(currentUser, {
        ...payload,
        mediaUrl: safeMediaUrl,
      });
      if (activeMoodFilter !== 'all' && activeMoodFilter !== payload.mood) {
        setActiveMoodFilter('all');
      }
    } catch (err) {
      setFirebaseError(
        err instanceof Error ? err.message : 'Could not publish post.'
      );
    }
  };

  const handleToggleLike = async (postId: string) => {
    const post = posts.find((p) => p.id === postId);
    if (!post) return;
    try {
      await togglePostLikeInFirestore(postId, currentUser.id, post.likedByMe);
    } catch (err) {
      setFirebaseError(
        err instanceof Error ? err.message : 'Could not update reaction.'
      );
    }
  };

  const handleAddComment = async (postId: string, text: string) => {
    try {
      await addPostCommentInFirestore(postId, currentUser, text);
    } catch (err) {
      setFirebaseError(
        err instanceof Error ? err.message : 'Could not post comment.'
      );
    }
  };

  const handleSharePost = async (postId: string) => {
    try {
      await sharePostInFirestore(postId);
    } catch (err) {
      setFirebaseError(
        err instanceof Error ? err.message : 'Could not share post.'
      );
    }
  };

  const handleAddStory = async (caption: string, mood: MoodType) => {
    try {
      await createStoryInFirestore(currentUser, caption, mood);
    } catch (err) {
      setFirebaseError(
        err instanceof Error ? err.message : 'Could not publish story.'
      );
    }
  };

  const handleViewStory = async (storyId: string) => {
    await markStoryViewedInFirestore(storyId, currentUser.id);
  };

  const handleAcceptRequest = async (personId: string) => {
    const person = friends.find((f) => f.id === personId);
    if (!person) return;
    try {
      await updateFriendStatusInFirestore(currentUser.id, person, 'friend');
    } catch (err) {
      setFirebaseError(
        err instanceof Error ? err.message : 'Could not accept friend request.'
      );
    }
  };

  const handleDeclineRequest = async (personId: string) => {
    const person = friends.find((f) => f.id === personId);
    if (!person) return;
    try {
      await updateFriendStatusInFirestore(currentUser.id, person, 'suggestion');
    } catch (err) {
      setFirebaseError(
        err instanceof Error ? err.message : 'Could not decline friend request.'
      );
    }
  };

  const handleAddFriend = async (personId: string) => {
    const person = friends.find((f) => f.id === personId);
    if (!person) return;
    try {
      await updateFriendStatusInFirestore(
        currentUser.id,
        person,
        'outgoing_request'
      );
    } catch (err) {
      setFirebaseError(
        err instanceof Error ? err.message : 'Could not send friend request.'
      );
    }
  };

  const handleCancelRequest = async (personId: string) => {
    const person = friends.find((f) => f.id === personId);
    if (!person) return;
    try {
      await updateFriendStatusInFirestore(currentUser.id, person, 'suggestion');
    } catch (err) {
      setFirebaseError(
        err instanceof Error ? err.message : 'Could not cancel request.'
      );
    }
  };

  const handleMessageFriend = async (person: FriendPerson) => {
    try {
      const threadId = await ensureChatThreadInFirestore(currentUser, person);
      hasInitializedChatRef.current = true;
      setActiveChatId(threadId);
      setActiveTab('messages');
    } catch (err) {
      setFirebaseError(
        err instanceof Error ? err.message : 'Could not open chat.'
      );
    }
  };

  const handleToggleJoinGroup = async (groupId: string) => {
    const grp = groups.find((g) => g.id === groupId);
    if (!grp) return;
    try {
      await toggleJoinGroupInFirestore(groupId, currentUser.id, grp.joined);
    } catch (err) {
      setFirebaseError(
        err instanceof Error ? err.message : 'Could not update group membership.'
      );
    }
  };

  const handleCreateGroup = async (payload: {
    name: string;
    arabicTitle: string;
    category: string;
    description: string;
  }) => {
    try {
      await createGroupInFirestore(currentUser.id, payload);
    } catch (err) {
      setFirebaseError(
        err instanceof Error ? err.message : 'Could not create group.'
      );
    }
  };

  const handleSelectChatThread = (threadId: string | null) => {
    hasInitializedChatRef.current = true;
    setActiveChatId(threadId);
    if (threadId) {
      markThreadReadInFirestore(threadId, currentUser.id);
    }
  };

  const handleSendMessage = async (threadId: string, text: string) => {
    const thread = chats.find((c) => c.id === threadId);
    if (!thread) return;
    try {
      await sendMessageInFirestore(
        threadId,
        currentUser.id,
        thread.participantId,
        text
      );
    } catch (err) {
      setFirebaseError(
        err instanceof Error ? err.message : 'Could not send message.'
      );
    }
  };

  const handleMarkAllRead = async () => {
    const unreadIds = notifications.filter((n) => !n.read).map((n) => n.id);
    await markAllNotificationsReadInFirestore(currentUser.id, unreadIds);
  };

  const handleClickNotification = async (notifId: string, targetTab: NavTab) => {
    await markNotificationReadInFirestore(currentUser.id, notifId);
    setActiveTab(targetTab);
  };

  const handleUpdateProfile = async (updates: Partial<UserProfile>) => {
    const myPostIds = posts
      .filter((p) => p.authorId === currentUser.id)
      .map((p) => p.id);
    const myStoryIds = stories
      .filter((s) => s.userId === currentUser.id)
      .map((s) => s.id);
    try {
      await updateUserProfileInFirestore(
        currentUser,
        updates,
        myPostIds,
        myStoryIds
      );
      setCurrentUser((prev) => (prev ? { ...prev, ...updates } : prev));
    } catch (err) {
      setFirebaseError(
        err instanceof Error ? err.message : 'Could not update profile.'
      );
    }
  };

  const handleDeletePost = async (postId: string) => {
    try {
      await deletePostInFirestore(postId);
    } catch (err) {
      setFirebaseError(
        err instanceof Error ? err.message : 'Could not delete post.'
      );
    }
  };

  const myPosts = posts.filter((p) => p.authorId === currentUser.id);
  const friendsCount = friends.filter((f) => f.status === 'friend').length;
  const groupsCount = groups.filter((g) => g.joined).length;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B0E14] text-slate-900 dark:text-slate-100 pb-20 lg:pb-8 transition-colors">
      {/* Top Header */}
      <header className="sticky top-0 z-30 h-14 border-b border-slate-200 dark:border-slate-800/90 bg-white/90 dark:bg-[#0B0E14]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto h-full px-4 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              setActiveTab('home');
              setActiveMoodFilter('all');
            }}
            className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            MOOD
          </button>

          {searchOpen ? (
            <div className="flex-1 max-w-md flex items-center gap-2">
              <div className="relative flex-1">
                <Search
                  className="h-4 w-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  autoFocus
                  dir="auto"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (activeTab !== 'home') setActiveTab('home');
                  }}
                  placeholder={t.header.searchPlaceholder}
                  className="w-full h-9 ps-9 pe-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-[#131822] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setSearchQuery('');
                }}
                aria-label={t.header.closeSearch}
                className="min-h-[40px] min-w-[40px] rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center justify-center"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label={t.header.searchLabel}
                className="min-h-[40px] min-w-[40px] rounded-xl bg-slate-100 dark:bg-[#131822] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 flex items-center justify-center transition-colors"
              >
                <Search className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? t.header.switchToLight : t.header.switchToDark}
                title={theme === 'dark' ? t.header.switchToLight : t.header.switchToDark}
                className="min-h-[40px] min-w-[40px] px-2.5 rounded-xl bg-slate-100 dark:bg-[#131822] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 flex items-center justify-center gap-1.5 transition-colors"
              >
                {theme === 'dark' ? (
                  <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
                ) : (
                  <Moon className="h-4 w-4 text-slate-700" aria-hidden="true" />
                )}
                <span className="hidden md:inline text-xs font-medium whitespace-nowrap">
                  {theme === 'dark' ? t.header.light : t.header.dark}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                aria-label={t.header.openProfile}
                className="min-h-[40px] ps-1 pe-2.5 rounded-xl bg-slate-100 dark:bg-[#131822] border border-slate-200 dark:border-slate-800 hover:bg-slate-200 dark:hover:bg-slate-800 flex items-center gap-2 transition-colors"
              >
                <UserAvatar
                  src={currentUser.avatarUrl}
                  name={currentUser.name}
                  size="xs"
                />
                <span className="hidden sm:inline text-xs font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap">
                  {currentUser.name.split(' ')[0]}
                </span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Responsive Shell */}
      <div className="max-w-7xl mx-auto px-4 pt-5 flex items-start gap-6">
        {/* Desktop Left Navigation Rail */}
        <aside className="hidden lg:flex lg:w-64 shrink-0 flex-col gap-5 sticky top-20">
          <nav
            aria-label={t.nav.primaryNavAria}
            className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#131822] p-2.5 space-y-1 shadow-xs dark:shadow-none"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center justify-between text-sm font-medium transition-colors ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="whitespace-nowrap">{item.label}</span>
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`h-5 min-w-5 px-1.5 rounded-full text-[11px] font-mono tabular-nums flex items-center justify-center ${
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-blue-600 text-white'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Quick Mood Shortcuts */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#131822] p-4 space-y-2.5 shadow-xs dark:shadow-none">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t.moods.quickFilter}
            </div>
            <div className="space-y-1">
              {MOOD_OPTIONS.map((mood) => {
                const count = posts.filter((p) => p.mood === mood.id).length;
                const isSelected =
                  activeTab === 'home' && activeMoodFilter === mood.id;
                return (
                  <button
                    key={mood.id}
                    type="button"
                    onClick={() => {
                      setActiveTab('home');
                      setActiveMoodFilter(isSelected ? 'all' : mood.id);
                    }}
                    className={`w-full min-h-[38px] px-3 rounded-xl flex items-center justify-between text-xs font-medium transition-colors ${
                      isSelected
                        ? mood.activeClass + ' border'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span>{mood.emoji}</span>
                      <span>{t.moods[mood.id]}</span>
                    </span>
                    <span className="font-mono tabular-nums text-[11px] opacity-75">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Center Active Screen */}
        <main className="flex-1 min-w-0 max-w-2xl mx-auto w-full">
          {firebaseError && (
            <div
              role="alert"
              className="mb-4 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 flex items-start justify-between gap-3 text-xs text-amber-800 dark:text-amber-200"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle
                  className="h-4 w-4 text-amber-500 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{firebaseError}</span>
              </div>
              <button
                type="button"
                onClick={() => setFirebaseError(null)}
                aria-label="Dismiss Firebase warning"
                className="text-amber-600 dark:text-amber-300 hover:opacity-80 shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {activeTab === 'home' && (
            <HomeFeed
              currentUser={currentUser}
              posts={posts}
              stories={stories}
              activeMoodFilter={activeMoodFilter}
              searchQuery={searchQuery}
              onSelectMoodFilter={setActiveMoodFilter}
              onCreatePost={handleCreatePost}
              onToggleLike={handleToggleLike}
              onAddComment={handleAddComment}
              onSharePost={handleSharePost}
              onAddStory={handleAddStory}
              onViewStory={handleViewStory}
            />
          )}

          {activeTab === 'friends' && (
            <FriendsView
              friends={friends}
              onAcceptRequest={handleAcceptRequest}
              onDeclineRequest={handleDeclineRequest}
              onAddFriend={handleAddFriend}
              onCancelRequest={handleCancelRequest}
              onMessageFriend={handleMessageFriend}
            />
          )}

          {activeTab === 'groups' && (
            <GroupsView
              groups={groups}
              onToggleJoin={handleToggleJoinGroup}
              onCreateGroup={handleCreateGroup}
            />
          )}

          {activeTab === 'messages' && (
            <MessagesView
              currentUser={currentUser}
              threads={chats}
              friends={friends}
              activeThreadId={activeChatId}
              onSelectThread={handleSelectChatThread}
              onStartChatWithFriend={handleMessageFriend}
              onSendMessage={handleSendMessage}
            />
          )}

          {activeTab === 'notifications' && (
            <NotificationsView
              notifications={notifications}
              onMarkAllRead={handleMarkAllRead}
              onClickNotification={handleClickNotification}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              currentUser={currentUser}
              myPosts={myPosts}
              friendsCount={friendsCount}
              groupsCount={groupsCount}
              onUpdateProfile={handleUpdateProfile}
              onDeletePost={handleDeletePost}
              onLogout={handleLogout}
            />
          )}

          <footer className="mt-8 pt-4 pb-4 text-center">
            <p
              dir={isRTL ? 'rtl' : 'ltr'}
              className="text-xs font-medium tracking-wide text-[#A97B16] dark:text-[#E7C25B]"
            >
              {t.footer.developedBy}
            </p>
          </footer>
        </main>

        {/* Desktop Right Sidebar */}
        <aside className="hidden xl:flex xl:w-72 shrink-0 flex-col gap-5 sticky top-20">
          {/* Quick Friend Requests */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#131822] p-4 space-y-3 shadow-xs dark:shadow-none">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t.friends.requests}
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab('friends')}
                className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
              >
                {t.friends.seeAll}
              </button>
            </div>

            {friends.filter((f) => f.status === 'incoming_request').length === 0 ? (
              <p className="text-xs text-slate-500">{t.friends.allHandled}</p>
            ) : (
              <div className="space-y-3">
                {friends
                  .filter((f) => f.status === 'incoming_request')
                  .slice(0, 2)
                  .map((person) => (
                    <div
                      key={person.id}
                      className="flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <UserAvatar
                          src={person.avatarUrl}
                          name={person.name}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                            {person.name}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {person.city}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleAcceptRequest(person.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-semibold shrink-0"
                      >
                        {t.friends.confirm}
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </div>

          {/* Active Moroccan Friends */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#131822] p-4 space-y-3 shadow-xs dark:shadow-none">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t.friends.activeContacts}
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab('messages')}
                className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
              >
                {t.nav.messages}
              </button>
            </div>

            {friends.filter((f) => f.status === 'friend').length === 0 ? (
              <p className="text-xs text-slate-500">{t.friends.noActiveContacts}</p>
            ) : (
              <div className="space-y-1.5">
                {friends
                  .filter((f) => f.status === 'friend')
                  .map((friend) => (
                    <button
                      key={friend.id}
                      type="button"
                      onClick={() => handleMessageFriend(friend)}
                      className="w-full p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/60 flex items-center gap-2.5 text-start transition-colors"
                    >
                      <UserAvatar
                        src={friend.avatarUrl}
                        name={friend.name}
                        size="sm"
                        online
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                          {friend.name}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {friend.city}
                        </div>
                      </div>
                    </button>
                  ))}
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Bottom Navigation Menu (Mobile & Tablet) */}
      <nav
        aria-label={t.nav.bottomNavAria}
        className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-white/95 dark:bg-[#0B0E14]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800/90"
      >
        <div className="grid grid-cols-6 items-center h-15 px-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <div className="relative">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="absolute -top-1.5 -end-2 h-4 min-w-4 px-1 rounded-full bg-blue-600 text-white text-[9px] font-mono font-bold flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-medium tracking-tight whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
