import { create } from 'zustand';
import {
  clearStoredDemoSession,
  createDemoSession,
  readStoredDemoSession,
  writeStoredDemoSession,
  type DemoIdentity,
  type DemoSession,
} from '@/lib/demoSession';
import { useSettingsStore } from '@/store/useSettingsStore';

export interface DemoSignInOptions {
  /** When true the demo session is kept in localStorage; otherwise it lives in memory only. */
  remember: boolean;
  /** Optional synthetic identity derived from the demo sign-in email. */
  identity?: DemoIdentity;
}

interface AuthState {
  /** Frontend-only demonstration session. This is not a security boundary. */
  session: DemoSession | null;
  signInDemo: (options: DemoSignInOptions) => DemoSession;
  signOutDemo: () => void;
}

/**
 * Minimal client-side demonstration authentication state.
 *
 * - This is NOT real authentication and provides no security boundary.
 * - Signing in creates a synthetic demo session; its identity seeds the shared profile store.
 * - `remember` persists the synthetic demo identity to localStorage for refresh continuity.
 * - No password, token, or real credential is ever stored.
 */
const initialSession = readStoredDemoSession();
useSettingsStore.getState().syncProfileFromSession(initialSession);

export const useAuthStore = create<AuthState>((set) => ({
  session: initialSession,
  signInDemo: ({ remember, identity }) => {
    const session = createDemoSession(new Date(), identity);
    if (remember) {
      writeStoredDemoSession(session);
    } else {
      clearStoredDemoSession();
    }
    useSettingsStore.getState().syncProfileFromSession(session);
    set({ session });
    return session;
  },
  signOutDemo: () => {
    clearStoredDemoSession();
    useSettingsStore.getState().syncProfileFromSession(null);
    set({ session: null });
  },
}));
