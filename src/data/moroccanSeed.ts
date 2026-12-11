import type {
  ChatThread,
  FriendPerson,
  MoodGroup,
  MoodPost,
  MoodType,
  NotificationItem,
  StoryItem,
  UserProfile,
} from '../types/mood';

export const MOOD_OPTIONS: {
  id: MoodType;
  label: string;
  emoji: string;
  activeClass: string;
  textClass: string;
  ringClass: string;
}[] = [
  {
    id: 'happy',
    label: 'Happy',
    emoji: '😊',
    activeClass: 'bg-emerald-500/15 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/40 dark:border-emerald-500/50',
    textClass: 'text-emerald-600 dark:text-emerald-400',
    ringClass: 'ring-emerald-500/60',
  },
  {
    id: 'sad',
    label: 'Sad',
    emoji: '😔',
    activeClass: 'bg-sky-500/15 dark:bg-sky-500/20 text-sky-700 dark:text-sky-300 border-sky-500/40 dark:border-sky-500/50',
    textClass: 'text-sky-600 dark:text-sky-400',
    ringClass: 'ring-sky-500/60',
  },
  {
    id: 'angry',
    label: 'Angry',
    emoji: '😠',
    activeClass: 'bg-red-500/15 dark:bg-red-500/20 text-red-700 dark:text-red-300 border-red-500/40 dark:border-red-500/50',
    textClass: 'text-red-600 dark:text-red-400',
    ringClass: 'ring-red-500/60',
  },
  {
    id: 'laughing',
    label: 'Laughing',
    emoji: '😂',
    activeClass: 'bg-amber-500/15 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/40 dark:border-amber-500/50',
    textClass: 'text-amber-600 dark:text-amber-400',
    ringClass: 'ring-amber-500/60',
  },
  {
    id: 'crying',
    label: 'Crying',
    emoji: '😭',
    activeClass: 'bg-indigo-500/15 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border-indigo-500/40 dark:border-indigo-500/50',
    textClass: 'text-indigo-600 dark:text-indigo-400',
    ringClass: 'ring-indigo-500/60',
  },
];

export const PHOTO_CHEFCHAOUEN = '/src/assets/images/mood_photo_chefchaouen_1796849209180.jpg';
export const PHOTO_MINT_TEA = '/src/assets/images/mood_photo_mint_tea_1796849210109.jpg';
export const PHOTO_ATLAS_SUNSET = '/src/assets/images/mood_photo_atlas_sunset_1796849210443.jpg';

export const DEMO_USER_IDS = new Set([
  'user-youssef',
  'user-salma',
  'user-amine',
  'user-nadia',
  'user-khadija',
  'user-othmane',
  'user-mehdi',
  'user-karim',
  'user-imane',
]);

export const DEMO_USERS: UserProfile[] = [];
export const INITIAL_STORIES: StoryItem[] = [];
export const INITIAL_POSTS: MoodPost[] = [];
export const INITIAL_FRIENDS: FriendPerson[] = [];
export const INITIAL_CHATS: ChatThread[] = [];
export const INITIAL_NOTIFICATIONS: NotificationItem[] = [];

export const INITIAL_GROUPS: MoodGroup[] = [
  {
    id: 'grp-atlas',
    name: 'Atlas Hikers & Roadtrips',
    arabicTitle: 'عشاق الأطلس والرحلات',
    category: 'Travel & Outdoors',
    description: 'Sharing weekend trails, Toubkal weather updates, and roadtrip stops across Morocco.',
    membersCount: 1420,
    joined: false,
    coverImage: PHOTO_ATLAS_SUNSET,
  },
  {
    id: 'grp-casa',
    name: 'Casa Tech & Creators',
    arabicTitle: 'شباب التكنولوجيا كازا',
    category: 'Technology',
    description: 'Moroccan developers, designers, and founders discussing startups, AI, and remote work.',
    membersCount: 890,
    joined: false,
  },
  {
    id: 'grp-darija',
    name: 'Darija Laughs Daily',
    arabicTitle: 'الضحك والنشاط بالدارجة',
    category: 'Humor',
    description: 'Only Laughing and Happy moods allowed—daily stories, jokes, and Moroccan humor.',
    membersCount: 4310,
    joined: false,
  },
  {
    id: 'grp-atay',
    name: 'Moroccan Kitchen & Atay',
    arabicTitle: 'الطبخ المغربي الأصيل',
    category: 'Food & Culture',
    description: 'Tagine recipes, couscous Fridays, and hidden traditional cafes from Tangier to Agadir.',
    membersCount: 2150,
    joined: false,
    coverImage: PHOTO_MINT_TEA,
  },
];
