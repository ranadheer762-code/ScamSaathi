/**
 * Settings & Profile page (Phase 15), built against the approved Stitch desktop, tablet, and
 * mobile references.
 *
 * Every profile field, preference, session row, and integration state is synthetic local
 * demonstration data held in the in-memory settings store (no storage persistence, no backend,
 * no network requests). Actions that cannot complete honestly say so and change nothing real.
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Info } from 'lucide-react';
import { useToast } from '@/components/ui';
import { usePageTitle } from '@/hooks/usePageTitle';
import {
  areSettingsPreferencesEqual,
  SETTINGS_DEMO_NOTE,
  SETTINGS_MESSAGES,
  SETTINGS_SECTIONS,
  type SettingsSectionId,
} from '@/data/demoSettings';
import { useSettingsStore } from '@/store/useSettingsStore';
import { SettingsHeader } from '@/features/settings/SettingsHeader';
import { SettingsNav } from '@/features/settings/SettingsNav';
import { ProfileSection } from '@/features/settings/ProfileSection';
import { AccountPreferencesSection } from '@/features/settings/AccountPreferencesSection';
import { SecuritySection } from '@/features/settings/SecuritySection';
import { PrivacyDataSection } from '@/features/settings/PrivacyDataSection';
import { NotificationPreferencesSection } from '@/features/settings/NotificationPreferencesSection';
import { ConnectedServicesSection } from '@/features/settings/ConnectedServicesSection';
import { AccountActionsSection } from '@/features/settings/AccountActionsSection';
import { DeleteAccountDialog } from '@/features/settings/DeleteAccountDialog';

function isSettingsSectionId(value: string): value is SettingsSectionId {
  return SETTINGS_SECTIONS.some((section) => section.id === value);
}

export default function SettingsPage() {
  usePageTitle('Settings');
  const { toast } = useToast();
  const location = useLocation();

  const savedAccountPreferences = useSettingsStore((state) => state.savedAccountPreferences);
  const draftAccountPreferences = useSettingsStore((state) => state.draftAccountPreferences);
  const savedPrivacyPreferences = useSettingsStore((state) => state.savedPrivacyPreferences);
  const draftPrivacyPreferences = useSettingsStore((state) => state.draftPrivacyPreferences);
  const savePreferenceDraft = useSettingsStore((state) => state.savePreferenceDraft);
  const discardPreferenceDraft = useSettingsStore((state) => state.discardPreferenceDraft);

  const [activeSection, setActiveSection] = useState<SettingsSectionId>(() => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash.replace('#', '');
      if (isSettingsSectionId(hash)) return hash;
    }
    return 'sec-profile';
  });
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const dirty = useMemo(
    () =>
      !areSettingsPreferencesEqual(
        {
          accountPreferences: draftAccountPreferences,
          privacyPreferences: draftPrivacyPreferences,
        },
        {
          accountPreferences: savedAccountPreferences,
          privacyPreferences: savedPrivacyPreferences,
        },
      ),
    [draftAccountPreferences, draftPrivacyPreferences, savedAccountPreferences, savedPrivacyPreferences],
  );

  const handleSelectSection = useCallback((sectionId: SettingsSectionId) => {
    setActiveSection(sectionId);
    const target = document.getElementById(sectionId);
    if (target) target.scrollIntoView({ block: 'start' });
    try {
      const base = `${window.location.pathname}${window.location.search}`;
      window.history.replaceState(window.history.state, '', `${base}#${sectionId}`);
    } catch {
      // History updates are cosmetic; navigation selection still works without them.
    }
  }, []);

  // React to in-app hash navigation (for example the profile menu's Privacy shortcut).
  useEffect(() => {
    const hash = location.hash.replace(/^#/, '');
    if (isSettingsSectionId(hash)) {
      setActiveSection(hash);
      const frame = window.requestAnimationFrame(() => {
        document.getElementById(hash)?.scrollIntoView({ block: 'start' });
      });
      return () => window.cancelAnimationFrame(frame);
    }
    if (location.pathname === '/settings') {
      setActiveSection(SETTINGS_SECTIONS[0].id);
      window.scrollTo({ top: 0 });
    }
    return undefined;
  }, [location.hash, location.key, location.pathname]);

  // Scroll-spy: keep the internal navigation highlight in sync while the sections scroll.
  useEffect(() => {
    function syncActiveSection() {
      const last = SETTINGS_SECTIONS[SETTINGS_SECTIONS.length - 1];
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let current: SettingsSectionId = SETTINGS_SECTIONS[0].id;
      if (atBottom) {
        current = last.id;
      } else {
        for (const section of SETTINGS_SECTIONS) {
          const element = document.getElementById(section.id);
          if (element && element.getBoundingClientRect().top <= 140) {
            current = section.id;
          }
        }
      }
      setActiveSection((previous) => (previous === current ? previous : current));
    }

    window.addEventListener('scroll', syncActiveSection, { passive: true });
    window.addEventListener('resize', syncActiveSection);
    return () => {
      window.removeEventListener('scroll', syncActiveSection);
      window.removeEventListener('resize', syncActiveSection);
    };
  }, []);

  function handleSavePreferences() {
    savePreferenceDraft();
    toast(SETTINGS_MESSAGES.preferencesSaved);
  }

  function handleDiscardPreferences() {
    discardPreferenceDraft();
    toast(SETTINGS_MESSAGES.preferencesDiscarded);
  }

  return (
    <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-8 pb-12">
      <SettingsHeader
        dirty={dirty}
        onSave={handleSavePreferences}
        onDiscard={handleDiscardPreferences}
      />

      <div
        id="settings-demo-notice"
        role="note"
        className="flex items-start gap-gutter-md rounded-md border border-outline bg-surface-elevated px-gutter-lg py-gutter-md"
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-on-surface" aria-hidden="true" />
        <p className="font-body text-body-sm leading-relaxed text-on-surface-variant">
          <span className="font-medium text-on-surface">Demonstration settings.</span>{' '}
          {SETTINGS_DEMO_NOTE}
        </p>
      </div>

      <div className="flex flex-col items-start gap-8 lg:flex-row">
        <SettingsNav activeSection={activeSection} onSelect={handleSelectSection} />

        <div className="flex w-full min-w-0 flex-1 flex-col gap-8">
          <ProfileSection />
          <AccountPreferencesSection />
          <SecuritySection />
          <PrivacyDataSection onOpenDelete={() => setDeleteDialogOpen(true)} />
          <NotificationPreferencesSection />
          <ConnectedServicesSection />
          <AccountActionsSection onOpenDelete={() => setDeleteDialogOpen(true)} />
        </div>
      </div>

      <DeleteAccountDialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)} />
    </div>
  );
}
