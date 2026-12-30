import { create } from 'zustand';
import type { DemoIdentity } from '@/lib/demoSession';
import {
  DEFAULT_ACCOUNT_PREFERENCES,
  DEFAULT_NOTIFICATION_PREFERENCES,
  DEFAULT_PRIVACY_PREFERENCES,
  DEFAULT_SETTINGS_PROFILE,
  type AccountPreferenceKey,
  type AccountPreferences,
  type NotificationPreferenceKey,
  type NotificationPreferences,
  type PrivacyPreferenceKey,
  type PrivacyPreferences,
  type SettingsProfile,
} from '@/data/demoSettings';

/**
 * Local demonstration state for the Settings & Profile screen (Phase 15).
 *
 * `profile` is the single UI identity source for Settings, the topbar, the profile menu, and
 * avatar initials. It is seeded from the signed-in demo session and updated immediately by
 * Profile Settings. Everything lives in memory for the current page session only; a reload
 * re-seeds identity from the demo session and resets other synthetic defaults.
 */
export interface SettingsState {
  profile: SettingsProfile;

  savedAccountPreferences: AccountPreferences;
  draftAccountPreferences: AccountPreferences;
  savedPrivacyPreferences: PrivacyPreferences;
  draftPrivacyPreferences: PrivacyPreferences;

  savedNotificationPreferences: NotificationPreferences;
  draftNotificationPreferences: NotificationPreferences;

  twoFactorEnabled: boolean;
  otherSessionsCleared: boolean;

  updateProfile: (values: Pick<SettingsProfile, 'fullName' | 'displayName' | 'email'>) => void;
  syncProfileFromSession: (identity: DemoIdentity | null) => void;
  setDraftAccountPreference: (key: AccountPreferenceKey, value: string) => void;
  setDraftPrivacyPreference: (key: PrivacyPreferenceKey, value: boolean) => void;
  savePreferenceDraft: () => void;
  discardPreferenceDraft: () => void;
  setDraftNotificationPreference: (key: NotificationPreferenceKey, value: boolean) => void;
  saveNotificationDraft: () => void;
  setTwoFactorEnabled: (enabled: boolean) => void;
  clearOtherSessions: () => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  profile: { ...DEFAULT_SETTINGS_PROFILE },

  savedAccountPreferences: { ...DEFAULT_ACCOUNT_PREFERENCES },
  draftAccountPreferences: { ...DEFAULT_ACCOUNT_PREFERENCES },
  savedPrivacyPreferences: { ...DEFAULT_PRIVACY_PREFERENCES },
  draftPrivacyPreferences: { ...DEFAULT_PRIVACY_PREFERENCES },

  savedNotificationPreferences: { ...DEFAULT_NOTIFICATION_PREFERENCES },
  draftNotificationPreferences: { ...DEFAULT_NOTIFICATION_PREFERENCES },

  twoFactorEnabled: false,
  otherSessionsCleared: false,

  updateProfile: (values) =>
    set((state) => ({
      profile: { ...state.profile, ...values },
    })),

  syncProfileFromSession: (identity) =>
    set((state) => ({
      profile: identity
        ? {
            ...state.profile,
            fullName: identity.name,
            displayName: identity.name,
            email: identity.email,
          }
        : { ...DEFAULT_SETTINGS_PROFILE },
    })),

  setDraftAccountPreference: (key, value) =>
    set((state) => ({
      draftAccountPreferences: {
        ...state.draftAccountPreferences,
        [key]: value,
      },
    })),

  setDraftPrivacyPreference: (key, value) =>
    set((state) => ({
      draftPrivacyPreferences: {
        ...state.draftPrivacyPreferences,
        [key]: value,
      },
    })),

  savePreferenceDraft: () =>
    set((state) => ({
      savedAccountPreferences: { ...state.draftAccountPreferences },
      savedPrivacyPreferences: { ...state.draftPrivacyPreferences },
    })),

  discardPreferenceDraft: () =>
    set((state) => ({
      draftAccountPreferences: { ...state.savedAccountPreferences },
      draftPrivacyPreferences: { ...state.savedPrivacyPreferences },
    })),

  setDraftNotificationPreference: (key, value) =>
    set((state) => ({
      draftNotificationPreferences: {
        ...state.draftNotificationPreferences,
        [key]: value,
      },
    })),

  saveNotificationDraft: () =>
    set((state) => ({
      savedNotificationPreferences: { ...state.draftNotificationPreferences },
    })),

  setTwoFactorEnabled: (enabled) => set({ twoFactorEnabled: enabled }),

  clearOtherSessions: () => set({ otherSessionsCleared: true }),
}));
