import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { DEMO_USER_IDS, INITIAL_GROUPS } from '../data/moroccanSeed';
import { auth, db, formatFirestoreError, OperationType } from '../firebase';
import type { TranslationDict } from '../i18n/translations';
import type {
  ChatMessage,
  ChatThread,
  FriendPerson,
  MoodGroup,
  MoodPost,
  MoodType,
  NavTab,
  NotificationItem,
  PostComment,
  PostMediaType,
  StoryItem,
  UserProfile,
} from '../types/mood';

const LEGACY_POST_IDS = [
  'post-1',
  'post-2',
  'post-3',
  'post-4',
  'post-5',
  'post-6',
  'post-7',
];
const LEGACY_STORY_IDS = [
  'story-1',
  'story-2',
  'story-3',
  'story-4',
  'story-5',
];
const LEGACY_NOTIF_IDS = [
  'notif-1',
  'notif-2',
  'notif-3',
  'notif-4',
  'notif-5',
];
const DEMO_PHONE_EMAIL = '212612345678@phone.mood.app';

export function identifierToEmail(identifier: string): string {
  const trimmed = identifier.trim();
  if (trimmed.includes('@')) {
    return trimmed.toLowerCase();
  }
  const digits = trimmed.replace(/\D/g, '');
  return `${digits || 'user'}@phone.mood.app`;
}

export function formatRelativeTime(createdAt?: number, fallback = 'Just now'): string {
  if (!createdAt) return fallback;
  const diffSec = Math.max(0, Math.floor((Date.now() - createdAt) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}

export function getFirebaseAuthErrorMessage(
  err: unknown,
  authStrings?: TranslationDict['auth']
): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code: unknown }).code)
      : '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return (
        authStrings?.errInvalidCredential ??
        'Phone/email or password did not match. Please try again or Sign Up.'
      );
    case 'auth/email-already-in-use':
      return (
        authStrings?.errEmailInUse ??
        'An account with this phone number or email already exists. Please log in.'
      );
    case 'auth/weak-password':
      return (
        authStrings?.errWeakPassword ??
        'Password should be at least 6 characters for Firebase Authentication.'
      );
    case 'auth/invalid-email':
      return (
        authStrings?.errInvalidEmail ??
        'Please enter a valid phone number or email address.'
      );
    case 'auth/operation-not-allowed':
      return (
        authStrings?.errOpNotAllowed ??
        'Enable Email/Password (or Google) sign-in in Firebase Console → Authentication → Sign-in method.'
      );
    case 'auth/popup-closed-by-user':
      return (
        authStrings?.errPopupClosed ??
        'Google sign-in popup was closed before finishing.'
      );
    case 'auth/unauthorized-domain':
      return (
        authStrings?.errUnauthorizedDomain ??
        'Add this app domain to Firebase Console → Authentication → Settings → Authorized domains.'
      );
    default:
      return err instanceof Error
        ? err.message
        : authStrings?.errAuthFailed ?? 'Authentication failed. Please try again.';
  }
}

export async function loginWithIdentifier(
  identifier: string,
  password: string
): Promise<FirebaseUser> {
  const email = identifierToEmail(identifier);
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

interface PendingSignupPayload {
  email: string;
  name: string;
  city: string;
  phone: string;
  avatarUrl: string;
}

let pendingSignupPayload: PendingSignupPayload | null = null;
const userInitPromises = new Map<string, Promise<UserProfile>>();

export async function signupWithIdentifier(payload: {
  name: string;
  city: string;
  identifier: string;
  password: string;
  avatarUrl: string;
}): Promise<FirebaseUser> {
  const email = identifierToEmail(payload.identifier);
  pendingSignupPayload = {
    email,
    name: payload.name.trim(),
    city: payload.city.trim() || 'Morocco',
    phone: payload.identifier.includes('@') ? '' : payload.identifier.trim(),
    avatarUrl: payload.avatarUrl || '',
  };

  try {
    const cred = await createUserWithEmailAndPassword(auth, email, payload.password);
    await updateProfile(cred.user, { displayName: payload.name.trim() });
    await ensureUserProfileAndSeed(cred.user);
    return cred.user;
  } finally {
    pendingSignupPayload = null;
  }
}

export async function loginWithGoogle(): Promise<FirebaseUser> {
  const provider = new GoogleAuthProvider();
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

export async function logoutUser(): Promise<void> {
  await signOut(auth);
}

export async function saveUserProfileDoc(profile: UserProfile): Promise<void> {
  const path = `users/${profile.id}`;
  try {
    await setDoc(
      doc(db, 'users', profile.id),
      {
        id: profile.id,
        name: profile.name,
        email: profile.email ?? '',
        phone: profile.phone ?? '',
        city: profile.city || 'Morocco',
        bio: profile.bio || '',
        avatarUrl: profile.avatarUrl || '',
        updatedAt: Date.now(),
      },
      { merge: true }
    );
  } catch (error) {
    formatFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

export async function ensureUserProfileAndSeed(
  firebaseUser: FirebaseUser
): Promise<UserProfile> {
  const existingPromise = userInitPromises.get(firebaseUser.uid);
  if (existingPromise) {
    return existingPromise;
  }

  const initPromise = (async (): Promise<UserProfile> => {
    const userRef = doc(db, 'users', firebaseUser.uid);
    const path = `users/${firebaseUser.uid}`;
    let profile: UserProfile;

    try {
      const snap = await getDoc(userRef);
      if (snap.exists()) {
        const data = snap.data() as Partial<UserProfile>;
        profile = {
          id: firebaseUser.uid,
          name: data.name || firebaseUser.displayName || 'Khalid',
          email: data.email ?? firebaseUser.email ?? '',
          phone: data.phone ?? firebaseUser.phoneNumber ?? '',
          city: data.city || 'Casablanca',
          bio: data.bio ?? 'Sharing daily moods across Morocco.',
          avatarUrl: data.avatarUrl ?? firebaseUser.photoURL ?? '',
        };
      } else {
        const pending =
          pendingSignupPayload &&
          pendingSignupPayload.email === (firebaseUser.email ?? '').toLowerCase()
            ? pendingSignupPayload
            : null;

        profile = {
          id: firebaseUser.uid,
          name:
            pending?.name ||
            firebaseUser.displayName ||
            firebaseUser.email?.split('@')[0] ||
            'Khalid',
          email: firebaseUser.email ?? '',
          phone: pending?.phone ?? firebaseUser.phoneNumber ?? '',
          city: pending?.city || 'Casablanca',
          bio: pending
            ? `New on MOOD from ${pending.city}.`
            : 'Sharing daily moods across Morocco.',
          avatarUrl: pending?.avatarUrl || firebaseUser.photoURL || '',
        };
        await saveUserProfileDoc(profile);
      }
    } catch (error) {
      formatFirestoreError(error, OperationType.GET, path);
      throw error;
    }

    await seedGroupsIfEmpty();
    await cleanupLegacyDemoDataOnce(firebaseUser.uid);
    return profile;
  })();

  userInitPromises.set(firebaseUser.uid, initPromise);
  try {
    return await initPromise;
  } finally {
    userInitPromises.delete(firebaseUser.uid);
  }
}

async function seedGroupsIfEmpty(): Promise<void> {
  const seedFlagKey = 'mood_firebase_groups_seeded_v1';
  try {
    if (localStorage.getItem(seedFlagKey) === 'true') {
      return;
    }
  } catch {
    // Ignore storage errors
  }

  try {
    const existingGroups = await getDocs(query(collection(db, 'groups'), limit(1)));
    if (existingGroups.empty) {
      const batch = writeBatch(db);
      for (const grp of INITIAL_GROUPS) {
        batch.set(doc(db, 'groups', grp.id), {
          name: grp.name,
          arabicTitle: grp.arabicTitle,
          category: grp.category,
          description: grp.description,
          membersCount: grp.membersCount,
          memberIds: [],
          ...(grp.coverImage ? { coverImage: grp.coverImage } : {}),
        });
      }
      await batch.commit();
    }

    try {
      localStorage.setItem(seedFlagKey, 'true');
    } catch {
      // Ignore storage errors
    }
  } catch (error) {
    formatFirestoreError(error, OperationType.WRITE, 'groups');
  }
}

async function cleanupLegacyDemoDataOnce(uid: string): Promise<void> {
  const cleanKey = `mood_demo_users_cleaned_v1_${uid}`;
  try {
    if (localStorage.getItem(cleanKey) === 'true') {
      return;
    }
  } catch {
    // Ignore storage errors
  }

  try {
    const batch = writeBatch(db);
    for (const postId of LEGACY_POST_IDS) {
      batch.delete(doc(db, 'posts', postId));
    }
    for (const storyId of LEGACY_STORY_IDS) {
      batch.delete(doc(db, 'stories', storyId));
    }
    for (const demoId of DEMO_USER_IDS) {
      batch.delete(doc(db, 'users', uid, 'friends', demoId));
    }
    for (const notifId of LEGACY_NOTIF_IDS) {
      batch.delete(doc(db, 'users', uid, 'notifications', notifId));
    }
    await batch.commit();

    const chatSnap = await getDocs(
      query(
        collection(db, 'chats'),
        where('participants', 'array-contains', uid),
        limit(30)
      )
    );
    const chatBatch = writeBatch(db);
    let hasDemoChats = false;
    for (const chatDoc of chatSnap.docs) {
      const participants = Array.isArray(chatDoc.data().participants)
        ? (chatDoc.data().participants as string[])
        : [];
      if (participants.some((p) => DEMO_USER_IDS.has(p))) {
        chatBatch.delete(chatDoc.ref);
        hasDemoChats = true;
      }
    }
    if (hasDemoChats) {
      await chatBatch.commit();
    }

    const groupSnap = await getDocs(query(collection(db, 'groups'), limit(30)));
    const groupBatch = writeBatch(db);
    let hasDemoMembers = false;
    for (const groupDoc of groupSnap.docs) {
      const memberIds = Array.isArray(groupDoc.data().memberIds)
        ? (groupDoc.data().memberIds as string[])
        : [];
      if (memberIds.includes('user-youssef')) {
        groupBatch.update(groupDoc.ref, {
          memberIds: arrayRemove('user-youssef'),
        });
        hasDemoMembers = true;
      }
    }
    if (hasDemoMembers) {
      await groupBatch.commit();
    }

    try {
      localStorage.setItem(cleanKey, 'true');
    } catch {
      // Ignore storage errors
    }
  } catch {
    // Best-effort cleanup; client filters still hide any remaining demo records
  }
}

export function getThreadId(uidA: string, uidB: string): string {
  return [uidA, uidB].sort().join('__');
}

export function subscribePosts(
  currentUid: string,
  onData: (posts: MoodPost[]) => void,
  onError: (message: string) => void
): Unsubscribe {
  const q = query(
    collection(db, 'posts'),
    orderBy('createdAt', 'desc'),
    limit(50)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: MoodPost[] = snapshot.docs
        .filter((docSnap) => {
          const authorId = String(docSnap.data().authorId ?? '');
          return !DEMO_USER_IDS.has(authorId) && !LEGACY_POST_IDS.includes(docSnap.id);
        })
        .map((docSnap) => {
          const d = docSnap.data();
          const likedBy = Array.isArray(d.likedBy) ? (d.likedBy as string[]) : [];
          const createdAt = typeof d.createdAt === 'number' ? d.createdAt : Date.now();
          return {
            id: docSnap.id,
            authorId: String(d.authorId ?? ''),
            authorName: String(d.authorName ?? 'MOOD User'),
            authorCity: String(d.authorCity ?? 'Morocco'),
            authorAvatar: String(d.authorAvatar ?? ''),
            timeAgo:
              createdAt > 1796850000000
                ? formatRelativeTime(createdAt)
                : String(d.timeAgo ?? formatRelativeTime(createdAt)),
            createdAt,
            mood: (d.mood as MoodType) || 'happy',
            mediaType: (d.mediaType as PostMediaType) || 'text',
            text: String(d.text ?? ''),
            mediaUrl: d.mediaUrl ? String(d.mediaUrl) : undefined,
            videoPreset: d.videoPreset as 'atlas' | 'agadir' | undefined,
            videoDuration: d.videoDuration ? String(d.videoDuration) : undefined,
            likes: typeof d.likes === 'number' ? d.likes : likedBy.length,
            likedByMe: likedBy.includes(currentUid),
            likedBy,
            shares: typeof d.shares === 'number' ? d.shares : 0,
            comments: Array.isArray(d.comments) ? (d.comments as PostComment[]) : [],
          };
        });
      onData(items);
    },
    (error) => {
      const info = formatFirestoreError(error, OperationType.LIST, 'posts');
      onError(info.error);
    }
  );
}

export function subscribeStories(
  currentUid: string,
  onData: (stories: StoryItem[]) => void,
  onError: (message: string) => void
): Unsubscribe {
  const q = query(
    collection(db, 'stories'),
    orderBy('createdAt', 'desc'),
    limit(30)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: StoryItem[] = snapshot.docs
        .filter((docSnap) => {
          const userId = String(docSnap.data().userId ?? '');
          return !DEMO_USER_IDS.has(userId) && !LEGACY_STORY_IDS.includes(docSnap.id);
        })
        .map((docSnap) => {
          const d = docSnap.data();
          const viewedBy = Array.isArray(d.viewedBy) ? (d.viewedBy as string[]) : [];
          const createdAt = typeof d.createdAt === 'number' ? d.createdAt : undefined;
          return {
            id: docSnap.id,
            userId: String(d.userId ?? ''),
            userName: String(d.userName ?? 'MOOD User'),
            avatarUrl: String(d.avatarUrl ?? ''),
            previewImage: d.previewImage ? String(d.previewImage) : undefined,
            caption: String(d.caption ?? ''),
            mood: (d.mood as MoodType) || 'happy',
            timeAgo: String(d.timeAgo ?? formatRelativeTime(createdAt, 'Just now')),
            createdAt,
            viewed: viewedBy.includes(currentUid),
            viewedBy,
          };
        });
      onData(items);
    },
    (error) => {
      const info = formatFirestoreError(error, OperationType.LIST, 'stories');
      onError(info.error);
    }
  );
}

export function subscribeGroups(
  currentUid: string,
  onData: (groups: MoodGroup[]) => void,
  onError: (message: string) => void
): Unsubscribe {
  const q = query(collection(db, 'groups'), limit(30));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: MoodGroup[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        const memberIds = Array.isArray(d.memberIds)
          ? (d.memberIds as string[])
          : [];
        return {
          id: docSnap.id,
          name: String(d.name ?? ''),
          arabicTitle: String(d.arabicTitle ?? ''),
          category: String(d.category ?? 'Community'),
          description: String(d.description ?? ''),
          membersCount: typeof d.membersCount === 'number' ? d.membersCount : 1,
          joined: memberIds.includes(currentUid),
          memberIds,
          coverImage: d.coverImage ? String(d.coverImage) : undefined,
        };
      });
      onData(items);
    },
    (error) => {
      const info = formatFirestoreError(error, OperationType.LIST, 'groups');
      onError(info.error);
    }
  );
}

export function subscribeUserFriends(
  uid: string,
  onData: (friends: FriendPerson[]) => void,
  onError: (message: string) => void
): Unsubscribe {
  const path = `users/${uid}/friends`;
  const q = query(collection(db, 'users', uid, 'friends'), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: FriendPerson[] = snapshot.docs
        .filter((docSnap) => !DEMO_USER_IDS.has(docSnap.id))
        .map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            name: String(d.name ?? 'MOOD User'),
            city: String(d.city ?? 'Morocco'),
            mutualFriends: typeof d.mutualFriends === 'number' ? d.mutualFriends : 0,
            avatarUrl: String(d.avatarUrl ?? ''),
            status: (d.status as FriendPerson['status']) || 'suggestion',
            lastMood: (d.lastMood as MoodType) || 'happy',
          };
        });
      onData(items);
    },
    (error) => {
      const info = formatFirestoreError(error, OperationType.LIST, path);
      onError(info.error);
    }
  );
}

export function subscribeUserNotifications(
  uid: string,
  onData: (notifications: NotificationItem[]) => void,
  onError: (message: string) => void
): Unsubscribe {
  const path = `users/${uid}/notifications`;
  const q = query(
    collection(db, 'users', uid, 'notifications'),
    orderBy('createdAt', 'desc'),
    limit(30)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: NotificationItem[] = snapshot.docs
        .filter((docSnap) => !LEGACY_NOTIF_IDS.includes(docSnap.id))
        .map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            type: (d.type as NotificationItem['type']) || 'like',
            actorName: String(d.actorName ?? 'MOOD User'),
            actorAvatar: String(d.actorAvatar ?? ''),
            text: String(d.text ?? ''),
            timeAgo: String(d.timeAgo ?? 'Just now'),
            read: Boolean(d.read),
            targetTab: (d.targetTab as NavTab) || 'home',
          };
        });
      onData(items);
    },
    (error) => {
      const info = formatFirestoreError(error, OperationType.LIST, path);
      onError(info.error);
    }
  );
}

export function subscribeUserChats(
  uid: string,
  onData: (threads: Omit<ChatThread, 'messages'>[]) => void,
  onError: (message: string) => void
): Unsubscribe {
  const q = query(
    collection(db, 'chats'),
    where('participants', 'array-contains', uid),
    limit(30)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const threads = snapshot.docs
        .map((docSnap) => {
          const d = docSnap.data();
          const participants = Array.isArray(d.participants)
            ? (d.participants as string[])
            : [];
          const otherId = participants.find((p) => p !== uid) ?? uid;
          const profiles =
            (d.participantProfiles as Record<
              string,
              { name?: string; city?: string; avatarUrl?: string; online?: boolean }
            >) ?? {};
          const other = profiles[otherId] ?? {};
          const unreadBy = (d.unreadBy as Record<string, number>) ?? {};
          return {
            id: docSnap.id,
            participantId: otherId,
            participantName: other.name || 'Friend',
            participantCity: other.city || 'Morocco',
            participantAvatar: other.avatarUrl || '',
            online: other.online ?? true,
            unreadCount: typeof unreadBy[uid] === 'number' ? unreadBy[uid] : 0,
            lastMessageText: String(d.lastMessageText ?? ''),
            lastMessageAt: typeof d.lastMessageAt === 'number' ? d.lastMessageAt : 0,
          };
        })
        .filter((thread) => !DEMO_USER_IDS.has(thread.participantId));
      threads.sort((a, b) => (b.lastMessageAt ?? 0) - (a.lastMessageAt ?? 0));
      onData(threads);
    },
    (error) => {
      const info = formatFirestoreError(error, OperationType.LIST, 'chats');
      onError(info.error);
    }
  );
}

export function subscribeChatMessages(
  threadId: string,
  onData: (messages: ChatMessage[]) => void,
  onError: (message: string) => void
): Unsubscribe {
  const path = `chats/${threadId}/messages`;
  const q = query(
    collection(db, 'chats', threadId, 'messages'),
    orderBy('createdAt', 'asc'),
    limit(100)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const msgs: ChatMessage[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          senderId: String(d.senderId ?? ''),
          text: String(d.text ?? ''),
          timestamp: String(d.timestamp ?? ''),
          createdAt: typeof d.createdAt === 'number' ? d.createdAt : 0,
        };
      });
      onData(msgs);
    },
    (error) => {
      const info = formatFirestoreError(error, OperationType.LIST, path);
      onError(info.error);
    }
  );
}

export async function fetchDiscoverableUsers(uid: string): Promise<FriendPerson[]> {
  try {
    const snap = await getDocs(query(collection(db, 'users'), limit(30)));
    return snap.docs
      .filter((docSnap) => {
        const d = docSnap.data();
        const email = String(d.email ?? '').toLowerCase();
        return (
          docSnap.id !== uid &&
          !DEMO_USER_IDS.has(docSnap.id) &&
          email !== DEMO_PHONE_EMAIL
        );
      })
      .map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          name: String(d.name ?? 'MOOD User'),
          city: String(d.city ?? 'Morocco'),
          mutualFriends: 0,
          avatarUrl: String(d.avatarUrl ?? ''),
          status: 'suggestion' as const,
          lastMood: 'happy' as const,
        };
      });
  } catch (error) {
    formatFirestoreError(error, OperationType.LIST, 'users');
    return [];
  }
}

export async function createPostInFirestore(
  user: UserProfile,
  payload: {
    text: string;
    mood: MoodType;
    mediaType: PostMediaType;
    mediaUrl?: string;
  }
): Promise<void> {
  const now = Date.now();
  try {
    await addDoc(collection(db, 'posts'), {
      authorId: user.id,
      authorName: user.name,
      authorCity: user.city,
      authorAvatar: user.avatarUrl,
      timeAgo: 'Just now',
      createdAt: now,
      mood: payload.mood,
      mediaType: payload.mediaType,
      text: payload.text,
      ...(payload.mediaUrl ? { mediaUrl: payload.mediaUrl } : {}),
      ...(payload.mediaType === 'video' ? { videoDuration: '0:15' } : {}),
      likes: 0,
      likedBy: [],
      shares: 0,
      comments: [],
    });
  } catch (error) {
    formatFirestoreError(error, OperationType.CREATE, 'posts');
    throw error;
  }
}

export async function togglePostLikeInFirestore(
  postId: string,
  uid: string,
  currentlyLiked: boolean
): Promise<void> {
  try {
    await updateDoc(doc(db, 'posts', postId), {
      likedBy: currentlyLiked ? arrayRemove(uid) : arrayUnion(uid),
      likes: increment(currentlyLiked ? -1 : 1),
    });
  } catch (error) {
    formatFirestoreError(error, OperationType.UPDATE, `posts/${postId}`);
    throw error;
  }
}

export async function addPostCommentInFirestore(
  postId: string,
  user: UserProfile,
  text: string
): Promise<void> {
  const comment: PostComment = {
    id: `c-${Date.now()}`,
    authorId: user.id,
    authorName: user.name,
    authorAvatar: user.avatarUrl,
    text,
    timeAgo: 'Just now',
    createdAt: Date.now(),
  };
  try {
    await updateDoc(doc(db, 'posts', postId), {
      comments: arrayUnion(comment),
    });
  } catch (error) {
    formatFirestoreError(error, OperationType.UPDATE, `posts/${postId}`);
    throw error;
  }
}

export async function sharePostInFirestore(postId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'posts', postId), {
      shares: increment(1),
    });
  } catch (error) {
    formatFirestoreError(error, OperationType.UPDATE, `posts/${postId}`);
    throw error;
  }
}

export async function deletePostInFirestore(postId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'posts', postId));
  } catch (error) {
    formatFirestoreError(error, OperationType.DELETE, `posts/${postId}`);
    throw error;
  }
}

export async function createStoryInFirestore(
  user: UserProfile,
  caption: string,
  mood: MoodType
): Promise<void> {
  try {
    await addDoc(collection(db, 'stories'), {
      userId: user.id,
      userName: user.name,
      avatarUrl: user.avatarUrl,
      caption,
      mood,
      timeAgo: 'Just now',
      createdAt: Date.now(),
      viewedBy: [],
    });
  } catch (error) {
    formatFirestoreError(error, OperationType.CREATE, 'stories');
    throw error;
  }
}

export async function markStoryViewedInFirestore(
  storyId: string,
  uid: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'stories', storyId), {
      viewedBy: arrayUnion(uid),
    });
  } catch (error) {
    formatFirestoreError(error, OperationType.UPDATE, `stories/${storyId}`);
  }
}

export async function updateFriendStatusInFirestore(
  uid: string,
  person: FriendPerson,
  status: FriendPerson['status']
): Promise<void> {
  const path = `users/${uid}/friends/${person.id}`;
  try {
    await setDoc(
      doc(db, 'users', uid, 'friends', person.id),
      {
        ...person,
        status,
      },
      { merge: true }
    );
  } catch (error) {
    formatFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

export async function toggleJoinGroupInFirestore(
  groupId: string,
  uid: string,
  currentlyJoined: boolean
): Promise<void> {
  try {
    await updateDoc(doc(db, 'groups', groupId), {
      memberIds: currentlyJoined ? arrayRemove(uid) : arrayUnion(uid),
      membersCount: increment(currentlyJoined ? -1 : 1),
    });
  } catch (error) {
    formatFirestoreError(error, OperationType.UPDATE, `groups/${groupId}`);
    throw error;
  }
}

export async function createGroupInFirestore(
  uid: string,
  payload: {
    name: string;
    arabicTitle: string;
    category: string;
    description: string;
  }
): Promise<void> {
  try {
    await addDoc(collection(db, 'groups'), {
      name: payload.name,
      arabicTitle: payload.arabicTitle,
      category: payload.category,
      description: payload.description,
      membersCount: 1,
      memberIds: [uid],
      createdBy: uid,
      createdAt: Date.now(),
    });
  } catch (error) {
    formatFirestoreError(error, OperationType.CREATE, 'groups');
    throw error;
  }
}

export async function ensureChatThreadInFirestore(
  currentUser: UserProfile,
  person: FriendPerson
): Promise<string> {
  const threadId = getThreadId(currentUser.id, person.id);
  const threadRef = doc(db, 'chats', threadId);
  try {
    const snap = await getDoc(threadRef);
    if (!snap.exists()) {
      const now = Date.now();
      await setDoc(threadRef, {
        participants: [currentUser.id, person.id],
        participantProfiles: {
          [currentUser.id]: {
            name: currentUser.name,
            city: currentUser.city,
            avatarUrl: currentUser.avatarUrl,
            online: true,
          },
          [person.id]: {
            name: person.name,
            city: person.city,
            avatarUrl: person.avatarUrl,
            online: true,
          },
        },
        lastMessageText: '',
        lastMessageAt: now,
        unreadBy: {
          [currentUser.id]: 0,
          [person.id]: 0,
        },
      });
    } else {
      await updateDoc(threadRef, {
        [`unreadBy.${currentUser.id}`]: 0,
      });
    }
    return threadId;
  } catch (error) {
    formatFirestoreError(error, OperationType.WRITE, `chats/${threadId}`);
    throw error;
  }
}

export async function sendMessageInFirestore(
  threadId: string,
  senderId: string,
  recipientId: string,
  text: string
): Promise<void> {
  const now = Date.now();
  const nowTime = new Date(now).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
  try {
    await addDoc(collection(db, 'chats', threadId, 'messages'), {
      senderId,
      text,
      timestamp: nowTime,
      createdAt: now,
    });
    await updateDoc(doc(db, 'chats', threadId), {
      lastMessageText: text,
      lastMessageAt: now,
      [`unreadBy.${senderId}`]: 0,
      [`unreadBy.${recipientId}`]: increment(1),
    });
  } catch (error) {
    formatFirestoreError(error, OperationType.WRITE, `chats/${threadId}/messages`);
    throw error;
  }
}

export async function markThreadReadInFirestore(
  threadId: string,
  uid: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'chats', threadId), {
      [`unreadBy.${uid}`]: 0,
    });
  } catch (error) {
    formatFirestoreError(error, OperationType.UPDATE, `chats/${threadId}`);
  }
}

export async function markNotificationReadInFirestore(
  uid: string,
  notifId: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', uid, 'notifications', notifId), {
      read: true,
    });
  } catch (error) {
    formatFirestoreError(
      error,
      OperationType.UPDATE,
      `users/${uid}/notifications/${notifId}`
    );
  }
}

export async function markAllNotificationsReadInFirestore(
  uid: string,
  notifIds: string[]
): Promise<void> {
  if (notifIds.length === 0) return;
  try {
    const batch = writeBatch(db);
    for (const id of notifIds) {
      batch.update(doc(db, 'users', uid, 'notifications', id), { read: true });
    }
    await batch.commit();
  } catch (error) {
    formatFirestoreError(
      error,
      OperationType.UPDATE,
      `users/${uid}/notifications`
    );
  }
}

export async function updateUserProfileInFirestore(
  currentUser: UserProfile,
  updates: Partial<UserProfile>,
  myPostIds: string[],
  myStoryIds: string[]
): Promise<void> {
  try {
    const updatedProfile: UserProfile = {
      ...currentUser,
      ...updates,
    };
    await saveUserProfileDoc(updatedProfile);

    if (auth.currentUser && updates.name) {
      await updateProfile(auth.currentUser, { displayName: updates.name });
    }

    const batch = writeBatch(db);
    for (const postId of myPostIds) {
      batch.update(doc(db, 'posts', postId), {
        ...(updates.name !== undefined ? { authorName: updates.name } : {}),
        ...(updates.city !== undefined ? { authorCity: updates.city } : {}),
        ...(updates.avatarUrl !== undefined
          ? { authorAvatar: updates.avatarUrl }
          : {}),
      });
    }
    for (const storyId of myStoryIds) {
      batch.update(doc(db, 'stories', storyId), {
        ...(updates.name !== undefined ? { userName: updates.name } : {}),
        ...(updates.avatarUrl !== undefined
          ? { avatarUrl: updates.avatarUrl }
          : {}),
      });
    }
    if (myPostIds.length > 0 || myStoryIds.length > 0) {
      await batch.commit();
    }
  } catch (error) {
    formatFirestoreError(
      error,
      OperationType.UPDATE,
      `users/${currentUser.id}`
    );
    throw error;
  }
}
