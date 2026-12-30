/**
 * Frontend-only demonstration session helpers.
 *
 * The "session" is a synthetic demo profile stored in localStorage so a page refresh keeps the
 * demonstration signed in. It is NOT authentication, contains no password, token, or credential.
 * Sign-in may derive a synthetic demo name and @demo-workspace.scamsaathi address from the email
 * local part, but the raw entered email is not stored.
 */

export const DEMO_SESSION_STORAGE_KEY = 'scamsaathi.demo-session.v1';
export const DEMO_SESSION_VERSION = 2;
export const DEMO_EMAIL_DOMAIN = 'demo-workspace.scamsaathi';

/** Default synthetic demo identity used for the default sign-in and form previews. */
export const DEMO_PROFILE = {
  name: 'Ranadheer',
  email: `ranadheer@${DEMO_EMAIL_DOMAIN}`,
} as const;

/** Masked address shown on the email verification screen, per the approved Stitch design. */
export const DEMO_MASKED_EMAIL = 'r••••r@demo-workspace.scamsaathi';

/** Derives at most two initials for the signed-in demonstration profile. */
export function getProfileInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ''}${parts[parts.length - 1]![0] ?? ''}`.toUpperCase();
}

/**
 * Reserved demo password that makes the simulated sign-in fail with the
 * "Incorrect email or password" state. Used by the Invalid Login preview state
 * and documented for manual testing.
 */
export const DEMO_REJECT_PASSWORD = 'wrong-password';

/** Duration of simulated requests (matches the Stitch preview scripts). */
export const DEMO_REQUEST_DELAY_MS = 700;

/** How long success banners stay visible before the demo navigates onward. */
export const DEMO_REDIRECT_DELAY_MS = 900;

export interface DemoIdentity {
  name: string;
  email: string;
}

export interface DemoSession extends DemoIdentity {
  demo: true;
  version: typeof DEMO_SESSION_VERSION;
  signedInAt: string;
}

export function createDemoSession(
  now: Date = new Date(),
  identity: DemoIdentity = DEMO_PROFILE,
): DemoSession {
  return {
    demo: true,
    version: DEMO_SESSION_VERSION,
    name: identity.name.trim(),
    email: identity.email.trim(),
    signedInAt: now.toISOString(),
  };
}

/**
 * Derives a synthetic demo identity from the sign-in email local part. The raw entered email is
 * not retained; only a normalized name and synthetic @demo-workspace.scamsaathi address are used.
 */
export function demoIdentityFromEmail(email: string): DemoIdentity {
  const local = email.trim().split('@')[0] ?? '';
  const words = local
    .split(/[^a-zA-Z0-9]+/)
    .map((word) => word.trim())
    .filter(Boolean);
  if (words.length === 0) return { ...DEMO_PROFILE };
  const name = words
    .map((word) => `${word[0]!.toUpperCase()}${word.slice(1).toLowerCase()}`)
    .join(' ')
    .slice(0, 80);
  const slug = words.join('.').toLowerCase().slice(0, 64) || 'demo.user';
  return { name, email: `${slug}@${DEMO_EMAIL_DOMAIN}` };
}

function isSyntheticDemoEmail(value: string): boolean {
  return value.trim().toLowerCase().endsWith(`@${DEMO_EMAIL_DOMAIN}`);
}

export function isDemoSession(value: unknown): value is DemoSession {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    candidate.demo === true &&
    candidate.version === DEMO_SESSION_VERSION &&
    typeof candidate.name === 'string' &&
    candidate.name.trim().length > 0 &&
    typeof candidate.email === 'string' &&
    isSyntheticDemoEmail(candidate.email) &&
    typeof candidate.signedInAt === 'string'
  );
}

/**
 * Reads a stored demo session. Legacy v1 sessions for the previous default identity are
 * upgraded to v2; unrelated legacy identities are rejected so stale demo names are not shown.
 */
export function readStoredDemoSession(): DemoSession | null {
  const storage = getStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(DEMO_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (isDemoSession(parsed)) return parsed;
    if (typeof parsed !== 'object' || parsed === null) return null;
    const legacy = parsed as Record<string, unknown>;
    const isLegacyDefault =
      legacy.demo === true &&
      legacy.name === DEMO_PROFILE.name &&
      legacy.email === DEMO_PROFILE.email &&
      typeof legacy.signedInAt === 'string';
    return isLegacyDefault
      ? {
          demo: true,
          version: DEMO_SESSION_VERSION,
          name: DEMO_PROFILE.name,
          email: DEMO_PROFILE.email,
          signedInAt: legacy.signedInAt as string,
        }
      : null;
  } catch {
    return null;
  }
}

function getStorage(): Storage | null {
  try {
    if (typeof window === 'undefined') return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

export function writeStoredDemoSession(session: DemoSession): void {
  try {
    getStorage()?.setItem(DEMO_SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Storage may be unavailable (private mode, quota). The in-memory session still works.
  }
}

export function clearStoredDemoSession(): void {
  try {
    getStorage()?.removeItem(DEMO_SESSION_STORAGE_KEY);
  } catch {
    // Nothing to clear when storage is unavailable.
  }
}

/** Masks an email address as `a••••a@domain` for the simulated verification screen. */
export function maskEmailAddress(email: string): string {
  const trimmed = email.trim();
  const atIndex = trimmed.lastIndexOf('@');
  if (atIndex <= 0 || atIndex === trimmed.length - 1) return DEMO_MASKED_EMAIL;
  const local = trimmed.slice(0, atIndex);
  const domain = trimmed.slice(atIndex + 1);
  if (local.length <= 1) return `${local[0]}••••@${domain}`;
  return `${local[0]}••••${local[local.length - 1]}@${domain}`;
}
