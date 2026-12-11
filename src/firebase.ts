import { getAnalytics, isSupported, type Analytics } from 'firebase/analytics';
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  initializeFirestore,
} from 'firebase/firestore';

export const firebaseConfig = {
  apiKey: 'AIzaSyCN8h92mCPmnmeDqtQ0CetcS0q8SWbHhT4',
  authDomain: 'mood-app-1a3da.firebaseapp.com',
  projectId: 'mood-app-1a3da',
  storageBucket: 'mood-app-1a3da.firebasestorage.app',
  messagingSenderId: '636305502798',
  appId: '1:636305502798:web:c3c8fcefa010af1b59491f',
  measurementId: 'G-ER1QJ6DLK6',
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
});

let analyticsInstance: Analytics | null = null;
if (typeof window !== 'undefined') {
  isSupported()
    .then((supported) => {
      if (supported) {
        analyticsInstance = getAnalytics(app);
      }
    })
    .catch(() => {
      // Ignore analytics initialization failures in restricted environments
    });
}

export function getFirebaseAnalytics(): Analytics | null {
  return analyticsInstance;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function getFriendlyFirestoreMessage(rawMessage: string): string {
  const lower = rawMessage.toLowerCase();
  if (
    lower.includes('the client is offline') ||
    lower.includes('permission denied on the service') ||
    lower.includes('failed to get document')
  ) {
    return 'Firestore is not reachable for project mood-app-1a3da. Open Firebase Console → Build → Firestore Database and make sure a Firestore database is created and enabled.';
  }
  if (lower.includes('missing or insufficient permissions') || lower.includes('permission-denied')) {
    return 'Firestore security rules blocked this request. Allow authenticated users to read/write in Firebase Console → Firestore Database → Rules.';
  }
  return rawMessage;
}

export function formatFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): FirestoreErrorInfo {
  const rawMessage = error instanceof Error ? error.message : String(error);
  const errInfo: FirestoreErrorInfo = {
    error: getFriendlyFirestoreMessage(rawMessage),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.warn('Firestore notice:', JSON.stringify(errInfo));
  return errInfo;
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo = formatFirestoreError(error, operationType, path);
  throw new Error(errInfo.error);
}

export async function testFirestoreConnection(): Promise<{
  ok: boolean;
  message?: string;
}> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return { ok: true };
  } catch (error) {
    const raw = error instanceof Error ? error.message : String(error);
    if (
      raw.includes('the client is offline') ||
      raw.toLowerCase().includes('unavailable')
    ) {
      return {
        ok: false,
        message:
          'Cloud Firestore is not enabled or unreachable for mood-app-1a3da. Enable Firestore Database in Firebase Console (Build → Firestore Database → Create database).',
      };
    }
    return { ok: true };
  }
}
