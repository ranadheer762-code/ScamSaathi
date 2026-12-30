/**
 * Typed synthetic demonstration data for the Settings & Profile screen (Phase 15).
 *
 * Every profile field, preference, session row, and integration state on this screen is
 * synthetic demonstration content. Nothing here is a real identity, a real device session, or
 * a connected external service. Changes are kept in component state only (this page session):
 * there is no backend, no network request, and no browser storage write.
 */

import { DEMO_PROFILE } from '@/lib/demoSession';

export const SETTINGS_DEMO_CHIP = 'Demonstration Workspace';
export const SETTINGS_PAGE_TITLE = 'Settings';
export const SETTINGS_PAGE_DESCRIPTION =
  'Manage your account, security, privacy, and workspace preferences.';
export const SETTINGS_DEMO_NOTE =
  'All profile details and preferences are synthetic demonstration data. The demo session is frontend-only and is not real authentication. Changes stay local to this page session and reset on reload; nothing is sent to a server.';

/** Synthetic profile shown before any local edits. Uses a reserved demo domain, never real PII. */
export interface SettingsProfile {
  fullName: string;
  displayName: string;
  email: string;
  accountType: string;
  accountCreated: string;
}

export const DEFAULT_SETTINGS_PROFILE: SettingsProfile = {
  fullName: DEMO_PROFILE.name,
  displayName: DEMO_PROFILE.name,
  email: DEMO_PROFILE.email,
  accountType: 'Personal Workspace (Demo)',
  accountCreated: 'Oct 14, 2026',
};

export interface SettingsOption {
  value: string;
  label: string;
}

/* ------------------------------------------------------------------ */
/* Account Preferences                                                 */
/* ------------------------------------------------------------------ */

export type AccountPreferenceKey =
  | 'language'
  | 'timeZone'
  | 'dateFormat'
  | 'inputMode'
  | 'density';

export interface AccountPreferences {
  language: string;
  timeZone: string;
  dateFormat: string;
  inputMode: string;
  density: string;
}

export interface AccountPreferenceField {
  id: string;
  key: AccountPreferenceKey;
  label: string;
  options: SettingsOption[];
  /** The Stitch reference spans Workspace Display Density across both columns. */
  fullWidth?: boolean;
}

export const LANGUAGE_OPTIONS: SettingsOption[] = [
  { value: 'English', label: 'English' },
  { value: 'Hindi', label: 'Hindi' },
  { value: 'Marathi', label: 'Marathi' },
  { value: 'Tamil', label: 'Tamil' },
];

export const TIME_ZONE_OPTIONS: SettingsOption[] = [
  { value: 'UTC+05:30 (Asia/Kolkata)', label: 'UTC+05:30 (Asia/Kolkata)' },
  { value: 'UTC+00:00 (UTC)', label: 'UTC+00:00 (UTC)' },
  { value: 'UTC-08:00 (America/Los_Angeles)', label: 'UTC-08:00 (America/Los_Angeles)' },
  { value: 'UTC+01:00 (Europe/Berlin)', label: 'UTC+01:00 (Europe/Berlin)' },
];

export const DATE_FORMAT_OPTIONS: SettingsOption[] = [
  { value: 'MMM DD, YYYY (Dec 24, 2026)', label: 'MMM DD, YYYY (Dec 24, 2026)' },
  { value: 'DD/MM/YYYY (24/12/2026)', label: 'DD/MM/YYYY (24/12/2026)' },
  { value: 'YYYY-MM-DD (2026-12-24)', label: 'YYYY-MM-DD (2026-12-24)' },
];

export const INPUT_MODE_OPTIONS: SettingsOption[] = [
  { value: 'URL / Website', label: 'URL / Website' },
  { value: 'Text / Message', label: 'Text / Message' },
  { value: 'Phone Number', label: 'Phone Number' },
  { value: 'Payment / QR', label: 'Payment / QR' },
];

export const DISPLAY_DENSITY_OPTIONS: SettingsOption[] = [
  { value: 'Standard (Recommended for 1440×900)', label: 'Standard (Recommended for 1440×900)' },
  { value: 'Compact (Dense tables and feeds)', label: 'Compact (Dense tables and feeds)' },
];

export const ACCOUNT_PREFERENCE_FIELDS: AccountPreferenceField[] = [
  { id: 'pref-language', key: 'language', label: 'Preferred Language', options: LANGUAGE_OPTIONS },
  { id: 'pref-time-zone', key: 'timeZone', label: 'Time Zone', options: TIME_ZONE_OPTIONS },
  { id: 'pref-date-format', key: 'dateFormat', label: 'Date Format', options: DATE_FORMAT_OPTIONS },
  {
    id: 'pref-input-mode',
    key: 'inputMode',
    label: 'Default Investigation Input Mode',
    options: INPUT_MODE_OPTIONS,
  },
  {
    id: 'pref-density',
    key: 'density',
    label: 'Workspace Display Density',
    options: DISPLAY_DENSITY_OPTIONS,
    fullWidth: true,
  },
];

export const DEFAULT_ACCOUNT_PREFERENCES: AccountPreferences = {
  language: 'English',
  timeZone: 'UTC+05:30 (Asia/Kolkata)',
  dateFormat: 'MMM DD, YYYY (Dec 24, 2026)',
  inputMode: 'URL / Website',
  density: 'Standard (Recommended for 1440×900)',
};

/* ------------------------------------------------------------------ */
/* Privacy & Data                                                      */
/* ------------------------------------------------------------------ */

export type PrivacyPreferenceKey = 'allowCommunityOptIn' | 'strictPiiRedaction';

export interface PrivacyPreferences {
  allowCommunityOptIn: boolean;
  strictPiiRedaction: boolean;
}

export interface PrivacyToggleDefinition {
  id: string;
  key: PrivacyPreferenceKey;
  label: string;
  description: string;
}

export const PRIVACY_GUARANTEES: Array<{ title: string; description: string }> = [
  {
    title: 'Investigation Data Retention',
    description:
      'Investigation records remain private to your workspace history until you export or delete them.',
  },
  {
    title: 'Personal Information Handling',
    description:
      'Phone numbers, account IDs, and personal details are redacted before any public display.',
  },
  {
    title: 'Evidence Upload Privacy',
    description:
      'Uploaded screenshots, headers, and artifacts never automatically become public.',
  },
  {
    title: 'Community Sharing Consent',
    description:
      'Community report sharing requires explicit user consent on each submission.',
  },
];

export const PRIVACY_TOGGLES: PrivacyToggleDefinition[] = [
  {
    id: 'privacy-community-opt-in',
    key: 'allowCommunityOptIn',
    label: 'Allow Explicit Community Pattern Opt-In',
    description:
      'Prompt me to optionally share redacted scam patterns after an investigation completes.',
  },
  {
    id: 'privacy-strict-redaction',
    key: 'strictPiiRedaction',
    label: 'Strict PII Redaction Preview',
    description:
      'Require manual confirmation of redacted fields before submitting any community report.',
  },
];

export const DEFAULT_PRIVACY_PREFERENCES: PrivacyPreferences = {
  allowCommunityOptIn: false,
  strictPiiRedaction: true,
};

/* ------------------------------------------------------------------ */
/* Notification Preferences                                            */
/* ------------------------------------------------------------------ */

export type NotificationPreferenceKey =
  | 'highPriorityAlerts'
  | 'investigationCompletion'
  | 'communityReportUpdates'
  | 'securityNotifications'
  | 'productAnnouncements';

export type NotificationPreferences = Record<NotificationPreferenceKey, boolean>;

export interface NotificationPreferenceDefinition {
  id: string;
  key: NotificationPreferenceKey;
  label: string;
  description: string;
}

export const NOTIFICATION_PREFERENCES: NotificationPreferenceDefinition[] = [
  {
    id: 'notif-high-priority-alerts',
    key: 'highPriorityAlerts',
    label: 'High-priority scam alerts',
    description: 'Notify when high-priority protective advisories are published.',
  },
  {
    id: 'notif-investigation-completion',
    key: 'investigationCompletion',
    label: 'Investigation completion',
    description: 'Notify when a submitted URL, message, or file investigation finishes.',
  },
  {
    id: 'notif-community-report-updates',
    key: 'communityReportUpdates',
    label: 'Community report review updates',
    description: 'Notify when moderators update the status of your anonymized submissions.',
  },
  {
    id: 'notif-security-notifications',
    key: 'securityNotifications',
    label: 'Security notifications',
    description: 'Notify on password changes, 2FA updates, and new session activity.',
  },
  {
    id: 'notif-product-announcements',
    key: 'productAnnouncements',
    label: 'Product announcements',
    description: 'Occasional workspace release notes and platform updates.',
  },
];

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  highPriorityAlerts: true,
  investigationCompletion: true,
  communityReportUpdates: true,
  securityNotifications: true,
  productAnnouncements: false,
};

export function areNotificationPreferencesEqual(
  a: NotificationPreferences,
  b: NotificationPreferences,
): boolean {
  return NOTIFICATION_PREFERENCES.every((definition) => a[definition.key] === b[definition.key]);
}

/* ------------------------------------------------------------------ */
/* Combined draft (Account Preferences + Privacy toggles)              */
/* ------------------------------------------------------------------ */

export interface SettingsPreferencesState {
  accountPreferences: AccountPreferences;
  privacyPreferences: PrivacyPreferences;
}

export const DEFAULT_SETTINGS_PREFERENCES: SettingsPreferencesState = {
  accountPreferences: DEFAULT_ACCOUNT_PREFERENCES,
  privacyPreferences: DEFAULT_PRIVACY_PREFERENCES,
};

export function areSettingsPreferencesEqual(
  a: SettingsPreferencesState,
  b: SettingsPreferencesState,
): boolean {
  return (
    ACCOUNT_PREFERENCE_FIELDS.every(
      (field) => a.accountPreferences[field.key] === b.accountPreferences[field.key],
    ) &&
    PRIVACY_TOGGLES.every(
      (toggle) => a.privacyPreferences[toggle.key] === b.privacyPreferences[toggle.key],
    )
  );
}

/* ------------------------------------------------------------------ */
/* Security: synthetic sessions                                        */
/* ------------------------------------------------------------------ */

export interface DemoSettingsSession {
  id: 'current' | 'other';
  device: string;
  lastActive: string;
  badge: string;
}

export const DEMO_SETTINGS_SESSIONS: DemoSettingsSession[] = [
  {
    id: 'current',
    device: 'Chrome 131 on macOS · Current Session',
    lastActive: 'Just now',
    badge: 'Active',
  },
  {
    id: 'other',
    device: 'Safari on iOS',
    lastActive: '2 hours ago',
    badge: 'Session (Demo)',
  },
];

/* ------------------------------------------------------------------ */
/* Connected services (interface placeholders only)                    */
/* ------------------------------------------------------------------ */

export type ConnectedServiceId = 'sarvam' | 'threat-feed';

export interface ConnectedServiceDefinition {
  id: ConnectedServiceId;
  name: string;
  status: string;
  description: string;
  actionLabel: string;
  dialogBody: string;
}

export const CONNECTED_SERVICES: ConnectedServiceDefinition[] = [
  {
    id: 'sarvam',
    name: 'Sarvam AI Integration',
    status: 'Not Connected (Demo State)',
    description:
      'Multilingual scam message translation and regional language indicator extraction.',
    actionLabel: 'Configure',
    dialogBody:
      'This integration is a demonstration placeholder. No external account, API key, or translation service is connected, and no message data leaves this browser.',
  },
  {
    id: 'threat-feed',
    name: 'External Threat Feed Sync',
    status: 'Not Connected (Demo State)',
    description:
      'Optional API connector for verified external cyber-threat advisory feeds.',
    actionLabel: 'Manage',
    dialogBody:
      'This connector is a demonstration placeholder. No external advisory feed is queried, no credentials are stored, and no intelligence is fetched.',
  },
];

/* ------------------------------------------------------------------ */
/* Internal section navigation                                         */
/* ------------------------------------------------------------------ */

export type SettingsSectionId =
  | 'sec-profile'
  | 'sec-account'
  | 'sec-security'
  | 'sec-privacy'
  | 'sec-notifications'
  | 'sec-services';

export interface SettingsSectionDefinition {
  id: SettingsSectionId;
  label: string;
}

export const SETTINGS_SECTIONS: SettingsSectionDefinition[] = [
  { id: 'sec-profile', label: 'Profile' },
  { id: 'sec-account', label: 'Account Preferences' },
  { id: 'sec-security', label: 'Security' },
  { id: 'sec-privacy', label: 'Privacy & Data' },
  { id: 'sec-notifications', label: 'Notifications' },
  { id: 'sec-services', label: 'Connected Services' },
];

/* ------------------------------------------------------------------ */
/* Honest feedback and dialog copy                                     */
/* ------------------------------------------------------------------ */

export const SETTINGS_MESSAGES = {
  profileSavedToast: 'Profile details updated for this demonstration workspace (local session only).',
  profileSavedNote: 'Changes are local to this page session and reset on reload.',
  preferencesSaved:
    'Workspace preferences saved for this demonstration only. Nothing was sent to a server.',
  preferencesDiscarded: 'Unsaved changes discarded.',
  passwordDemo:
    'Validation passed, but no password was changed or sent. Password updates are not connected in this demonstration.',
  twoFactorEnableTitle: 'Enable Two-Factor Authentication?',
  twoFactorDisableTitle: 'Disable Two-Factor Authentication?',
  twoFactorEnableBody:
    'This updates the local interface preview to 2FA Enabled. No authenticator app or backend enrollment is connected.',
  twoFactorDisableBody:
    'This updates the local interface preview to 2FA Disabled. No authenticator app or backend enrollment is connected.',
  twoFactorEnabledToast:
    '2FA preview enabled for this demonstration only. No authenticator is connected.',
  twoFactorDisabledToast: '2FA preview disabled for this demonstration only.',
  sessionsTitle: 'Sign out all other sessions?',
  sessionsBody:
    'This clears the secondary demonstration session from this preview only. No real browser or mobile session is terminated.',
  sessionsToast: 'Other sessions cleared from this preview. No real session was signed out.',
  sessionsNoneToast: 'No other demonstration sessions remain to clear.',
  signOutTitle: 'Sign out of ScamSaathi?',
  signOutBody:
    'You will be returned to the sign-in screen. This ends the local demonstration session on this browser.',
  signOutToast: 'Signed out of the demonstration session on this browser.',
  deleteTitle: 'Delete your ScamSaathi account?',
  deleteBody:
    'This permanently deletes your personal workspace, saved investigation history, and uploaded evidence. Anonymized community patterns already published cannot be un-aggregated.',
  deleteNotice:
    'Demonstration preview: account deletion is not connected. Confirming will not delete your profile or any data.',
  deleteToast: 'Demonstration preview: no account was deleted and no data was removed.',
  exportProgress: 'Preparing personal workspace archive (demonstration export)...',
  exportToast:
    'Demonstration preview: preparation finished, but no archive file was created or downloaded.',
  notificationSavedToast:
    'Notification preferences saved for this demonstration only. No email or push notifications are sent.',
  notificationStatusUnsaved:
    'Unsaved changes — select Save Preferences to keep them for this demonstration.',
  notificationStatusSaved:
    'Saved locally for this demonstration only. No email or push notifications are delivered.',
  notificationStatusIdle:
    'Changes stay local to this demonstration and do not affect real delivery.',
  privacyPolicyTitle: 'Privacy Policy (Placeholder)',
  privacyPolicyDescription: 'Placeholder notice',
  privacyPolicyBody:
    'This is a placeholder for a future privacy policy. This demonstration does not publish a legal privacy policy, and no personal data is collected, transmitted, or sold. Profile details shown here are synthetic.',
} as const;
