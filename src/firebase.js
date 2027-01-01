import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  browserLocalPersistence,
  getAuth,
  sendEmailVerification,
  setPersistence
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { ADMIN_EMAIL } from '../shared/adminAuth.js';

export { ADMIN_EMAIL };
export const FIREBASE_PROJECT_ID = firebaseConfig.projectId || '';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

// Keep the admin signed in across reloads, tab closes, and browser restarts
export const authPersistenceReady = setPersistence(auth, browserLocalPersistence).catch(() => {
  // Fallback cleanly if storage is restricted (e.g., private browsing)
});

// Default provider avoids forcing the account chooser on every sign-in
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ login_hint: ADMIN_EMAIL });

// Used only when explicitly switching away from an unauthorized account
export const googleSwitchAccountProvider = new GoogleAuthProvider();
googleSwitchAccountProvider.setCustomParameters({ prompt: 'select_account' });

export const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write'
};

export function buildFirestoreErrorInfo(error, operationType, path = null) {
  const u = auth.currentUser;
  return {
    error: error instanceof Error ? error.message : String(error),
    code: error?.code ?? null,
    operationType,
    path,
    authInfo: {
      userId: u?.uid ?? null,
      email: u?.email ?? null,
      emailVerified: u?.emailVerified ?? null,
      isAnonymous: u?.isAnonymous ?? null,
      tenantId: u?.tenantId ?? null,
      providerInfo:
        u?.providerData?.map((p) => ({
          providerId: p.providerId,
          email: p.email
        })) || []
    }
  };
}

export function logFirestoreError(error, operationType, path = null) {
  const errInfo = buildFirestoreErrorInfo(error, operationType, path);
  console.error('Firestore Error:', JSON.stringify(errInfo));
  return errInfo;
}

export function handleFirestoreError(error, operationType, path = null) {
  const errInfo = logFirestoreError(error, operationType, path);
  throw new Error(JSON.stringify(errInfo));
}

export function formatFirestoreError(error) {
  const code = error?.code || '';
  const msg = error?.message || String(error || 'Firestore request failed.');
  if (code === 'permission-denied' || /Missing or insufficient permissions/i.test(msg)) {
    return 'Permission denied by Firestore Security Rules. Verify you are signed in with the verified owner account, and check that your device clock is accurate (within ±10 minutes of server time).';
  }
  if (code === 'unavailable') {
    return 'Firestore is temporarily unreachable. Check your network connection and retry.';
  }
  if (code === 'resource-exhausted') {
    return 'Firestore free-tier daily quota was reached. Wait for quota reset or upgrade the project billing plan.';
  }
  if (code === 'deadline-exceeded') {
    return 'Request timed out while contacting Firestore. Please retry.';
  }
  if (code === 'failed-precondition') {
    return `Firestore precondition failed: ${msg}`;
  }
  return msg;
}

export async function refreshAdminAuthUser() {
  if (!auth.currentUser) return null;
  await auth.currentUser.reload();
  await auth.currentUser.getIdToken(true);
  return auth.currentUser;
}

export async function resendAdminVerificationEmail() {
  if (!auth.currentUser) {
    throw new Error('No signed-in user to verify.');
  }
  await sendEmailVerification(auth.currentUser);
}

export function formatAuthError(error) {
  const code = error?.code || '';
  switch (code) {
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not yet enabled in Firebase Console for this project. Enable Email/Password under Authentication → Sign-in method (and add your admin account), or use Sign in with Google below.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Double-check your credentials or use "Forgot password?".';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/popup-blocked':
      return 'Google Sign-In popup was blocked by your browser. Allow popups or open this page directly in a browser tab.';
    case 'auth/popup-closed-by-user':
      return 'Google Sign-In window was closed before finishing.';
    case 'auth/cancelled-popup-request':
      return 'Sign-in request was cancelled. Please try again.';
    case 'auth/unauthorized-domain':
      return 'This domain is not yet authorized in Firebase Authentication. Open the live https://adsweb.cloud.run/admin URL to sign in.';
    case 'auth/network-request-failed':
      return 'Network error while contacting authentication servers. Check your connection and try again.';
    case 'auth/user-disabled':
      return 'This account has been disabled in Firebase Authentication.';
    case 'auth/requires-recent-login':
      return 'Please sign out and sign in again to complete this security-sensitive action.';
    default:
      return error?.message || 'Sign-in failed. Please try again.';
  }
}
