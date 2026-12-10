import {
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
import { useEffect, useState } from 'react';
import { AuthScreen } from './components/AuthScreen';
import { FriendsView } from './components/FriendsView';
import { GroupsView } from './components/GroupsView';
import { HomeFeed } from './components/HomeFeed';
import { MessagesView } from './components/MessagesView';
import { NotificationsView } from './components/NotificationsView';
import { ProfileView } from './components/ProfileView';
import { SplashScreen } from './components/SplashScreen';
import { UserAvatar } from './components/UserAvatar';
import {
  DEMO_USERS,
  INITIAL_CHATS,
  INITIAL_FRIENDS,
  INITIAL_GROUPS,
  INITIAL_NOTIFICATIONS,
  INITIAL_POSTS,
  INITIAL_STORIES,
  MOOD_OPTIONS,
} from './data/moroccanSeed';
import type {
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

const STORAGE_KEY = 'mood_social_app_state_v1';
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

interface PersistedState {
  users: UserProfile[];
  currentUserId: string | null;
  posts: MoodPost[];
  stories: StoryItem[];
  friends: FriendPerson[];
  groups: MoodGroup[];
  chats: ChatThread[];
  notifications: NotificationItem[];
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed.users && parsed.posts) {
        return {
          users: parsed.users,
          currentUserId: parsed.currentUserId ?? null,
          posts: parsed.posts,
          stories: parsed.stories ?? INITIAL_STORIES,
          friends: parsed.friends ?? INITIAL_FRIENDS,
          groups: parsed.groups ?? INITIAL_GROUPS,
          chats: parsed.chats ?? INITIAL_CHATS,
          notifications: parsed.notifications ?? INITIAL_NOTIFICATIONS,
        };
      }
    }
  } catch {
    // Ignore malformed localStorage
  }

  return {
    users: DEMO_USERS,
    currentUserId: null,
    posts: INITIAL_POSTS,
    stories: INITIAL_STORIES,
    friends: INITIAL_FRIENDS,
    groups: INITIAL_GROUPS,
    chats: INITIAL_CHATS,
    notifications: INITIAL_NOTIFICATIONS,
  };
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(loadInitialTheme);
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [activeMoodFilter, setActiveMoodFilter] = useState<MoodType | 'all'>('all');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeChatId, setActiveChatId] = useState<string | null>(
    INITIAL_CHATS[0]?.id ?? null
  );

  const [showSplash, setShowSplash] = useState<boolean>(
    () => state.currentUserId === null
  );

  useEffect(() => {
    if (!showSplash) return;
    const timer = window.setTimeout(() => {
      setShowSplash(false);
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [showSplash]);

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

  useEffect(() => {
    try {
      // Avoid persisting transient blob: URLs across reloads
      const sanitisedPosts = state.posts.map((p) =>
        p.mediaUrl?.startsWith('blob:') ? { ...p, mediaUrl: undefined } : p
      );
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...state, posts: sanitisedPosts })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const currentUser =
    state.users.find((u) => u.id === state.currentUserId) ?? null;

  const handleLoginSuccess = (user: UserProfile) => {
    setState((prev) => ({ ...prev, currentUserId: user.id }));
    setActiveTab('home');
  };

  const handleSignupSuccess = (newUser: UserProfile) => {
    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      currentUserId: newUser.id,
    }));
    setActiveTab('home');
  };

  const handleLogout = () => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    setActiveTab('home');
  };

  if (!currentUser) {
    if (showSplash) {
      return <SplashScreen />;
    }
    return (
      <AuthScreen
        existingUsers={state.users}
        onLoginSuccess={handleLoginSuccess}
        onSignupSuccess={handleSignupSuccess}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    );
  }

  const pendingRequestsCount = state.friends.filter(
    (f) => f.status === 'incoming_request'
  ).length;
  const unreadMessagesCount = state.chats.reduce(
    (sum, c) => sum + c.unreadCount,
    0
  );
  const unreadNotificationsCount = state.notifications.filter(
    (n) => !n.read
  ).length;

  const navItems: {
    id: NavTab;
    label: string;
    icon: typeof Home;
    badge?: number;
  }[] = [
    { id: 'home', label: 'Home', icon: Home },
    {
      id: 'friends',
      label: 'Friends',
      icon: UserPlus,
      badge: pendingRequestsCount,
    },
    { id: 'groups', label: 'Groups', icon: Users },
    {
      id: 'messages',
      label: 'Messages',
      icon: MessageCircle,
      badge: unreadMessagesCount,
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      badge: unreadNotificationsCount,
    },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  const handleCreatePost = (payload: {
    text: string;
    mood: MoodType;
    mediaType: PostMediaType;
    mediaUrl?: string;
  }) => {
    const newPost: MoodPost = {
      id: `post-${Date.now()}`,
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorCity: currentUser.city,
      authorAvatar: currentUser.avatarUrl,
      timeAgo: 'Just now',
      createdAt: Date.now(),
      mood: payload.mood,
      mediaType: payload.mediaType,
      text: payload.text,
      mediaUrl: payload.mediaUrl,
      videoDuration: payload.mediaType === 'video' ? '0:15' : undefined,
      likes: 0,
      likedByMe: false,
      shares: 0,
      comments: [],
    };

    setState((prev) => ({
      ...prev,
      posts: [newPost, ...prev.posts],
    }));

    if (activeMoodFilter !== 'all' && activeMoodFilter !== payload.mood) {
      setActiveMoodFilter('all');
    }
  };

  const handleToggleLike = (postId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((post) =>
        post.id === postId
          ? {
              ...post,
              likedByMe: !post.likedByMe,
              likes: post.likedByMe ? Math.max(0, post.likes - 1) : post.likes + 1,
            }
          : post
      ),
    }));
  };

  const handleAddComment = (postId: string, text: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((post) =>
        post.id === postId
          ? {
              ...post,
              comments: [
                ...post.comments,
                {
                  id: `c-${Date.now()}`,
                  authorId: currentUser.id,
                  authorName: currentUser.name,
                  authorAvatar: currentUser.avatarUrl,
                  text,
                  timeAgo: 'Just now',
                },
              ],
            }
          : post
      ),
    }));
  };

  const handleSharePost = (postId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((post) =>
        post.id === postId ? { ...post, shares: post.shares + 1 } : post
      ),
    }));
  };

  const handleAddStory = (caption: string, mood: MoodType) => {
    const newStory: StoryItem = {
      id: `story-${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      avatarUrl: currentUser.avatarUrl,
      caption,
      mood,
      timeAgo: 'Just now',
      viewed: false,
    };
    setState((prev) => ({
      ...prev,
      stories: [newStory, ...prev.stories],
    }));
  };

  const handleViewStory = (storyId: string) => {
    setState((prev) => ({
      ...prev,
      stories: prev.stories.map((s) =>
        s.id === storyId ? { ...s, viewed: true } : s
      ),
    }));
  };

  const handleAcceptRequest = (personId: string) => {
    setState((prev) => ({
      ...prev,
      friends: prev.friends.map((f) =>
        f.id === personId ? { ...f, status: 'friend' } : f
      ),
    }));
  };

  const handleDeclineRequest = (personId: string) => {
    setState((prev) => ({
      ...prev,
      friends: prev.friends.map((f) =>
        f.id === personId ? { ...f, status: 'suggestion' } : f
      ),
    }));
  };

  const handleAddFriend = (personId: string) => {
    setState((prev) => ({
      ...prev,
      friends: prev.friends.map((f) =>
        f.id === personId ? { ...f, status: 'outgoing_request' } : f
      ),
    }));
  };

  const handleCancelRequest = (personId: string) => {
    setState((prev) => ({
      ...prev,
      friends: prev.friends.map((f) =>
        f.id === personId ? { ...f, status: 'suggestion' } : f
      ),
    }));
  };

  const handleMessageFriend = (person: FriendPerson) => {
    const existing = state.chats.find((c) => c.participantId === person.id);
    if (existing) {
      setActiveChatId(existing.id);
      setState((prev) => ({
        ...prev,
        chats: prev.chats.map((c) =>
          c.id === existing.id ? { ...c, unreadCount: 0 } : c
        ),
      }));
    } else {
      const newThread: ChatThread = {
        id: `chat-${person.id}`,
        participantId: person.id,
        participantName: person.name,
        participantCity: person.city,
        participantAvatar: person.avatarUrl,
        online: true,
        unreadCount: 0,
        messages: [
          {
            id: `m-${Date.now()}`,
            senderId: person.id,
            text: `مرحبا ${currentUser.name.split(' ')[0]}! كيداير(ة) اليوم؟`,
            timestamp: 'Now',
          },
        ],
      };
      setState((prev) => ({
        ...prev,
        chats: [newThread, ...prev.chats],
      }));
      setActiveChatId(newThread.id);
    }
    setActiveTab('messages');
  };

  const handleToggleJoinGroup = (groupId: string) => {
    setState((prev) => ({
      ...prev,
      groups: prev.groups.map((g) =>
        g.id === groupId
          ? {
              ...g,
              joined: !g.joined,
              membersCount: g.joined ? g.membersCount - 1 : g.membersCount + 1,
            }
          : g
      ),
    }));
  };

  const handleCreateGroup = (payload: {
    name: string;
    arabicTitle: string;
    category: string;
    description: string;
  }) => {
    const newGroup: MoodGroup = {
      id: `grp-${Date.now()}`,
      name: payload.name,
      arabicTitle: payload.arabicTitle,
      category: payload.category,
      description: payload.description,
      membersCount: 1,
      joined: true,
    };
    setState((prev) => ({
      ...prev,
      groups: [newGroup, ...prev.groups],
    }));
  };

  const handleSelectChatThread = (threadId: string | null) => {
    setActiveChatId(threadId);
    if (threadId) {
      setState((prev) => ({
        ...prev,
        chats: prev.chats.map((c) =>
          c.id === threadId ? { ...c, unreadCount: 0 } : c
        ),
      }));
    }
  };

  useEffect(() => {
    if (activeTab === 'messages' && activeChatId) {
      setState((prev) => {
        const current = prev.chats.find((c) => c.id === activeChatId);
        if (!current || current.unreadCount === 0) return prev;
        return {
          ...prev,
          chats: prev.chats.map((c) =>
            c.id === activeChatId ? { ...c, unreadCount: 0 } : c
          ),
        };
      });
    }
  }, [activeTab, activeChatId]);

  const handleSendMessage = (threadId: string, text: string) => {
    const nowTime = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    setState((prev) => ({
      ...prev,
      chats: prev.chats.map((c) =>
        c.id === threadId
          ? {
              ...c,
              unreadCount: 0,
              messages: [
                ...c.messages,
                {
                  id: `msg-${Date.now()}`,
                  senderId: currentUser.id,
                  text,
                  timestamp: nowTime,
                },
              ],
            }
          : c
      ),
    }));

    // Simulated natural Darija response
    const replies = [
      'واخا مزيان بزاف! نتواصلو من بعد إن شاء الله 👌',
      'ههه بالصح! عجبني هادشي لي قلتي 😄',
      'تبارك الله عليك، كلشي واضح 👍',
    ];
    const replyText = replies[Math.floor(Math.random() * replies.length)];

    window.setTimeout(() => {
      setState((prev) => ({
        ...prev,
        chats: prev.chats.map((c) =>
          c.id === threadId
            ? {
                ...c,
                messages: [
                  ...c.messages,
                  {
                    id: `msg-reply-${Date.now()}`,
                    senderId: c.participantId,
                    text: replyText,
                    timestamp: new Date().toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    }),
                  },
                ],
              }
            : c
        ),
      }));
    }, 900);
  };

  const handleMarkAllRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const handleClickNotification = (notifId: string, targetTab: NavTab) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notifId ? { ...n, read: true } : n
      ),
    }));
    setActiveTab(targetTab);
  };

  const handleUpdateProfile = (updates: Partial<UserProfile>) => {
    setState((prev) => {
      const updatedUsers = prev.users.map((u) =>
        u.id === currentUser.id ? { ...u, ...updates } : u
      );
      const updatedPosts = prev.posts.map((p) => ({
        ...p,
        ...(p.authorId === currentUser.id
          ? {
              authorName: updates.name ?? p.authorName,
              authorCity: updates.city ?? p.authorCity,
              authorAvatar: updates.avatarUrl ?? p.authorAvatar,
            }
          : {}),
        comments: p.comments.map((c) =>
          c.authorId === currentUser.id
            ? {
                ...c,
                authorName: updates.name ?? c.authorName,
                authorAvatar: updates.avatarUrl ?? c.authorAvatar,
              }
            : c
        ),
      }));
      const updatedStories = prev.stories.map((s) =>
        s.userId === currentUser.id
          ? {
              ...s,
              userName: updates.name ?? s.userName,
              avatarUrl: updates.avatarUrl ?? s.avatarUrl,
            }
          : s
      );
      return {
        ...prev,
        users: updatedUsers,
        posts: updatedPosts,
        stories: updatedStories,
      };
    });
  };

  const handleDeletePost = (postId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.filter((p) => p.id !== postId),
    }));
  };

  const myPosts = state.posts.filter((p) => p.authorId === currentUser.id);
  const friendsCount = state.friends.filter((f) => f.status === 'friend').length;
  const groupsCount = state.groups.filter((g) => g.joined).length;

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
                  className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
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
                  placeholder="Search posts, people, or Moroccan cities..."
                  className="w-full h-9 pl-9 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-[#131822] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setSearchQuery('');
                }}
                aria-label="Close search"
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
                aria-label="Search MOOD"
                className="min-h-[40px] min-w-[40px] rounded-xl bg-slate-100 dark:bg-[#131822] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 flex items-center justify-center transition-colors"
              >
                <Search className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="min-h-[40px] min-w-[40px] px-2.5 rounded-xl bg-slate-100 dark:bg-[#131822] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 flex items-center justify-center gap-1.5 transition-colors"
              >
                {theme === 'dark' ? (
                  <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
                ) : (
                  <Moon className="h-4 w-4 text-slate-700" aria-hidden="true" />
                )}
                <span className="hidden md:inline text-xs font-medium whitespace-nowrap">
                  {theme === 'dark' ? 'Light' : 'Dark'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                aria-label="Open Profile"
                className="min-h-[40px] pl-1 pr-2.5 rounded-xl bg-slate-100 dark:bg-[#131822] border border-slate-200 dark:border-slate-800 hover:bg-slate-200 dark:hover:bg-slate-800 flex items-center gap-2 transition-colors"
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
            aria-label="Primary Navigation"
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
              Quick Mood Filter
            </div>
            <div className="space-y-1">
              {MOOD_OPTIONS.map((mood) => {
                const count = state.posts.filter((p) => p.mood === mood.id).length;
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
                      <span>{mood.label}</span>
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
          {activeTab === 'home' && (
            <HomeFeed
              currentUser={currentUser}
              posts={state.posts}
              stories={state.stories}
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
              friends={state.friends}
              onAcceptRequest={handleAcceptRequest}
              onDeclineRequest={handleDeclineRequest}
              onAddFriend={handleAddFriend}
              onCancelRequest={handleCancelRequest}
              onMessageFriend={handleMessageFriend}
            />
          )}

          {activeTab === 'groups' && (
            <GroupsView
              groups={state.groups}
              onToggleJoin={handleToggleJoinGroup}
              onCreateGroup={handleCreateGroup}
            />
          )}

          {activeTab === 'messages' && (
            <MessagesView
              currentUser={currentUser}
              threads={state.chats}
              friends={state.friends}
              activeThreadId={activeChatId}
              onSelectThread={handleSelectChatThread}
              onStartChatWithFriend={handleMessageFriend}
              onSendMessage={handleSendMessage}
            />
          )}

          {activeTab === 'notifications' && (
            <NotificationsView
              notifications={state.notifications}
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
              dir="rtl"
              lang="ar"
              className="text-xs font-medium tracking-wide text-[#A97B16] dark:text-[#E7C25B]"
            >
              تم التطوير بواسطة خالد العطار
            </p>
          </footer>
        </main>

        {/* Desktop Right Sidebar */}
        <aside className="hidden xl:flex xl:w-72 shrink-0 flex-col gap-5 sticky top-20">
          {/* Quick Friend Requests */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#131822] p-4 space-y-3 shadow-xs dark:shadow-none">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Friend Requests
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab('friends')}
                className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
              >
                See all
              </button>
            </div>

            {state.friends.filter((f) => f.status === 'incoming_request')
              .length === 0 ? (
              <p className="text-xs text-slate-500">All requests handled.</p>
            ) : (
              <div className="space-y-3">
                {state.friends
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
                        Confirm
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
                Active Contacts
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab('messages')}
                className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
              >
                Messages
              </button>
            </div>

            <div className="space-y-1.5">
              {state.friends
                .filter((f) => f.status === 'friend')
                .map((friend) => (
                  <button
                    key={friend.id}
                    type="button"
                    onClick={() => handleMessageFriend(friend)}
                    className="w-full p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/60 flex items-center gap-2.5 text-left transition-colors"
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
          </div>
        </aside>
      </div>

      {/* Bottom Navigation Menu (Mobile & Tablet) */}
      <nav
        aria-label="Bottom Navigation Menu"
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
                  active ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <div className="relative">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="absolute -top-1.5 -right-2 h-4 min-w-4 px-1 rounded-full bg-blue-600 text-white text-[9px] font-mono font-bold flex items-center justify-center">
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
