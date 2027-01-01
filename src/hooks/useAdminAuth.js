import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { isAuthorizedAdminUser } from '../../shared/adminAuth.js';
import { auth, refreshAdminAuthUser } from '../firebase';

export function useAdminAuth() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const isAdmin = isAuthorizedAdminUser(user);

  const refreshUser = useCallback(async () => {
    const refreshed = await refreshAdminAuthUser();
    if (refreshed) {
      // Clone minimal fields to guarantee React re-renders when emailVerified flips to true
      setUser({
        uid: refreshed.uid,
        email: refreshed.email,
        emailVerified: refreshed.emailVerified,
        isAnonymous: refreshed.isAnonymous,
        tenantId: refreshed.tenantId,
        providerData: refreshed.providerData,
        displayName: refreshed.displayName,
        photoURL: refreshed.photoURL,
        getIdToken: (...args) => refreshed.getIdToken(...args)
      });
    }
    return refreshed;
  }, []);

  const getIdToken = useCallback(async (forceRefresh = false) => {
    if (!auth.currentUser) return null;
    return auth.currentUser.getIdToken(forceRefresh);
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
  }, []);

  return {
    user,
    authReady,
    isAdmin,
    refreshUser,
    getIdToken,
    signOutUser
  };
}
