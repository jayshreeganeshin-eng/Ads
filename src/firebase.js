import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  browserLocalPersistence,
  getAuth,
  setPersistence
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { SITE_CONFIG } from '../shared/siteConfig.js';

export const ADMIN_EMAIL = SITE_CONFIG.adminEmail;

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

export function handleFirestoreError(error, operationType, path = null) {
  const u = auth.currentUser;
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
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
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}
