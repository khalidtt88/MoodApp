export type MoodType = 'happy' | 'sad' | 'angry' | 'laughing' | 'crying';

export type NavTab =
  | 'home'
  | 'friends'
  | 'groups'
  | 'messages'
  | 'notifications'
  | 'profile';

export type PostMediaType = 'text' | 'photo' | 'video';

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  password: string;
  city: string;
  bio: string;
  avatarUrl: string;
}

export interface PostComment {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  text: string;
  timeAgo: string;
}

export interface MoodPost {
  id: string;
  authorId: string;
  authorName: string;
  authorCity: string;
  authorAvatar: string;
  timeAgo: string;
  createdAt: number;
  mood: MoodType;
  mediaType: PostMediaType;
  text: string;
  mediaUrl?: string;
  videoPreset?: 'atlas' | 'agadir';
  videoDuration?: string;
  likes: number;
  likedByMe: boolean;
  shares: number;
  comments: PostComment[];
}

export interface StoryItem {
  id: string;
  userId: string;
  userName: string;
  avatarUrl: string;
  previewImage?: string;
  caption: string;
  mood: MoodType;
  timeAgo: string;
  viewed: boolean;
}

export interface FriendPerson {
  id: string;
  name: string;
  city: string;
  mutualFriends: number;
  avatarUrl: string;
  status: 'friend' | 'incoming_request' | 'suggestion' | 'outgoing_request';
  lastMood: MoodType;
}

export interface MoodGroup {
  id: string;
  name: string;
  arabicTitle: string;
  category: string;
  description: string;
  membersCount: number;
  joined: boolean;
  coverImage?: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  timestamp: string;
}

export interface ChatThread {
  id: string;
  participantId: string;
  participantName: string;
  participantCity: string;
  participantAvatar: string;
  online: boolean;
  unreadCount: number;
  messages: ChatMessage[];
}

export interface NotificationItem {
  id: string;
  type: 'like' | 'comment' | 'request' | 'group';
  actorName: string;
  actorAvatar: string;
  text: string;
  timeAgo: string;
  read: boolean;
  targetTab: NavTab;
}
