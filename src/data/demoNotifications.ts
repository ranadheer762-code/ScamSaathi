/**
 * Typed synthetic demonstration records for the Notifications screen.
 *
 * Every record here is a frontend fixture created for interface preview. No notification was
 * sent by a real service, no external advisory, registry, or community source was queried, and
 * no security event actually occurred. Final risk classifications mentioned in notification
 * descriptions are limited to the approved vocabulary. Identifiers and artifacts in fixtures
 * are masked samples, and community/complaint evidence is never presented as a confirmed finding.
 *
 * Layout and labels mirror the approved Stitch Notifications reference
 * (scamsaathi_notifications / _tablet / _mobile). Do not edit the Stitch export.
 */

export type NotificationCategoryFilter = 'all' | 'investigation' | 'community' | 'security' | 'account' | 'system';
export type NotificationStatusFilter = 'all' | 'unread';

export interface NotificationRecord {
  id: string;
  title: string;
  description: string;
  category: NotificationCategoryFilter;
  read: boolean;
  dateLabel: string;
  /** Optional related investigation ID, shown as a navigation target when present. */
  relatedInvestigationId?: string;
  /** Optional related investigation title, shown as a navigation target when present. */
  relatedInvestigationTitle?: string;
}

export interface NotificationCopy {
  title: string;
  description: string;
  demoBadge: string;
  feed: {
    ariaLabel: string;
    unreadBadge: string;
    readBadge: string;
    categoryLabel: string;
    markReadLabel: string;
    markAllReadLabel: string;
    relatedInvestigationAriaPrefix: string;
  };
  filters: {
    sectionAriaLabel: string;
    searchLabel: string;
    searchPlaceholder: string;
    statusLabel: string;
    statusAll: string;
    statusUnread: string;
    categoryLabel: string;
    categoryAll: string;
    categoryInvestigation: string;
    categoryCommunity: string;
    categorySecurity: string;
    categoryAccount: string;
    categorySystem: string;
    counts: (all: number, unread: number) => string;
  };
  empty: {
    heading: string;
    body: string;
  };
  toasts: {
    markRead: (id: string) => string;
    markAllRead: string;
  };
  standards: {
    ariaLabel: string;
    heading: string;
    items: string[];
  };
}

export const notificationsCopy: NotificationCopy = {
  title: 'Notifications',
  description:
    'Application activity updates across investigations, community reports, security advisories, and account events.',
  demoBadge: 'Demonstration Data',
  feed: {
    ariaLabel: 'All notifications',
    unreadBadge: 'Unread',
    readBadge: 'Read',
    categoryLabel: 'Category',
    markReadLabel: 'Mark read',
    markAllReadLabel: 'Mark all as read',
    relatedInvestigationAriaPrefix: 'Open related investigation ',
  },
  filters: {
    sectionAriaLabel: 'Notification filters',
    searchLabel: 'Search notifications, case IDs, or categories',
    searchPlaceholder: 'Search notifications, case IDs, or categories...',
    statusLabel: 'Read status:',
    statusAll: 'All',
    statusUnread: 'Unread',
    categoryLabel: 'Category:',
    categoryAll: 'All Categories',
    categoryInvestigation: 'Investigation updates',
    categoryCommunity: 'Community report updates',
    categorySecurity: 'Security updates',
    categoryAccount: 'Account activity',
    categorySystem: 'System announcements',
    counts: (all, unread) => `All (${all})   Unread (${unread})`,
  },
  empty: {
    heading: 'No notifications match the selected filter.',
    body:
      'Try broadening the category or status filter, or clear the search query to see all notifications.',
  },
  toasts: {
    markRead: (id) => `${id} marked as read in this preview.`,
    markAllRead: 'All notifications marked as read in this preview.',
  },
  standards: {
    ariaLabel: 'Notifications verification and separation standards',
    heading: 'Notifications Verification & Separation Standards',
    items: [
      'Every notification is labelled demonstration data — no real notification was sent.',
      'Risk classification (High Risk, Suspicious, Inconclusive, Low Evidence of Risk) is separate from notification category.',
      'Masked artifacts are samples only — no live links, real phone numbers, or email addresses are exposed.',
      'Unverified community claims remain unconfirmed and are not proof of fraud.',
    ],
  },
};

export const notificationRecords: NotificationRecord[] = [
  {
    id: 'NOT-2026-0418',
    title: 'Sandbox analysis completed for INV-2026-0418',
    description:
      'Artifact https://pay-verify-billing[.]net/login matched a corroborated utility-billing phishing pattern in demonstration data.',
    category: 'investigation',
    read: false,
    dateLabel: '12m ago',
    relatedInvestigationId: 'INV-2026-0418',
    relatedInvestigationTitle: 'Suspicious payment verification URL',
  },
  {
    id: 'NOT-2026-0417',
    title: 'Verified advisory PAT-8821 published to watchlist',
    description:
      'Utility disconnection SMS indicator ruleset updated with 4 new lookalike domain signatures (demo).',
    category: 'security',
    read: false,
    dateLabel: '25m ago',
  },
  {
    id: 'NOT-2026-0416',
    title: 'Community cluster SIG-3104 queued for verification',
    description:
      'Anonymized marketplace QR refund reports remain marked Unverified until analyst corroboration.',
    category: 'community',
    read: false,
    dateLabel: '1h ago',
  },
  {
    id: 'NOT-2026-0415',
    title: 'Evidence summary ready for INV-2026-0415',
    description:
      'Header inspection flagged spoofed sender support@parcel-fee-track[.]com.',
    category: 'investigation',
    read: false,
    dateLabel: '3h ago',
    relatedInvestigationId: 'INV-2026-0415',
    relatedInvestigationTitle: 'Bank impersonation email',
  },
  {
    id: 'NOT-2026-0414',
    title: 'Personal Workspace session verified',
    description:
      'Signed in on desktop browser with anonymized community sharing enabled.',
    category: 'account',
    read: true,
    dateLabel: 'Yesterday',
  },
  {
    id: 'NOT-2026-0413',
    title: 'Isolated URL sandbox maintenance completed',
    description:
      'Scheduled engine update completed with zero queued investigation delays.',
    category: 'system',
    read: true,
    dateLabel: 'Dec 22',
  },
  {
    id: 'NOT-2026-0412',
    title: 'PII scrubbing confirmed for INV-2026-0417',
    description:
      'Personal phone digits were hashed before pattern indexing in the community queue.',
    category: 'community',
    read: true,
    dateLabel: 'Dec 21',
    relatedInvestigationId: 'INV-2026-0417',
    relatedInvestigationTitle: 'Job recruitment message',
  },
  {
    id: 'NOT-2026-0411',
    title: 'Domain accounts.legit-bank[.]in low evidence of risk observed',
    description:
      'Cross-referenced against verified financial institution registry in demonstration dataset.',
    category: 'security',
    read: true,
    dateLabel: 'Dec 20',
  },
];

/** Live in-memory state for the notifications preview (read state is local to this preview only). */
export interface NotificationItem extends NotificationRecord {
  read: boolean;
}

export function createInitialNotificationItems(): NotificationItem[] {
  return notificationRecords.map((record) => ({
    ...record,
    read: record.read,
  }));
}
