import { useState } from 'react';
import { useAuth } from './useAuth';
import { useLocalStorage } from './useLocalStorage';

/** Moves data saved before keys were per-user to the first user who signs in. */
function migrateLegacy(legacyKey: string, userKey: string) {
  try {
    const legacy = window.localStorage.getItem(legacyKey);
    if (legacy === null) return;
    if (window.localStorage.getItem(userKey) === null) {
      window.localStorage.setItem(userKey, legacy);
    }
    window.localStorage.removeItem(legacyKey);
  } catch {
    /* storage unavailable — ignore */
  }
}

/** localStorage state scoped to the signed-in user, so accounts sharing a browser stay separate. */
export function useUserStorage<T>(key: string, initialValue: T) {
  const { user } = useAuth();
  const userKey = `${key}.${user?.uid ?? 'anonymous'}`;
  useState(() => migrateLegacy(key, userKey)); // runs once, before the first read
  return useLocalStorage<T>(userKey, initialValue);
}
