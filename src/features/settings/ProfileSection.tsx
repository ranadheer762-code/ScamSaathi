import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check } from 'lucide-react';
import { Button, Card, useToast } from '@/components/ui';
import { FormField } from '@/components/forms/FormField';
import {
  PROFILE_FORM_ERROR_MESSAGE,
  profileSchema,
  type ProfileFormValues,
} from '@/lib/settingsSchemas';
import { SETTINGS_MESSAGES } from '@/data/demoSettings';
import { useSettingsStore } from '@/store/useSettingsStore';

/** Derives up to two initials from the synthetic profile's full name. */
function getInitials(fullName: string): string {
  const parts = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'AK';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Profile section: avatar/initials, synthetic identity summary, and the inline Edit Profile
 * form (React Hook Form + Zod). Saved edits stay in local demonstration state only.
 */
export function ProfileSection() {
  const profile = useSettingsStore((state) => state.profile);
  const updateProfile = useSettingsStore((state) => state.updateProfile);
  const { toast } = useToast();

  const [editing, setEditing] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const formRef = useRef<HTMLFormElement | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    clearErrors,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: profile.fullName,
      displayName: profile.displayName,
      email: profile.email,
    },
  });

  function startEditing() {
    reset({
      fullName: profile.fullName,
      displayName: profile.displayName,
      email: profile.email,
    });
    clearErrors();
    setSavedSuccess(false);
    setEditing(true);
    window.requestAnimationFrame(() => {
      document.getElementById('profile-full-name')?.focus();
    });
  }

  function cancelEditing() {
    reset({
      fullName: profile.fullName,
      displayName: profile.displayName,
      email: profile.email,
    });
    clearErrors();
    setEditing(false);
  }

  function onValid(values: ProfileFormValues) {
    updateProfile({
      fullName: values.fullName,
      displayName: values.displayName || values.fullName,
      email: values.email,
    });
    setEditing(false);
    setSavedSuccess(true);
    toast(SETTINGS_MESSAGES.profileSavedToast);
  }

  function onInvalid() {
    const firstInvalid = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
    firstInvalid?.focus();
  }

  const hasNameOrEmailError = Boolean(errors.fullName || errors.email);
  const errorBoxText = hasNameOrEmailError
    ? PROFILE_FORM_ERROR_MESSAGE
    : (errors.displayName?.message ?? PROFILE_FORM_ERROR_MESSAGE);
  const hasErrors = Boolean(errors.fullName || errors.displayName || errors.email);

  return (
    <Card
      as="section"
      id="sec-profile"
      aria-labelledby="heading-profile"
      padding="lg"
      className="flex scroll-mt-20 flex-col gap-6"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-outline-subtle pb-5 sm:flex-row sm:items-center">
        <div className="flex min-w-0 items-center gap-4">
          <div
            id="profile-avatar"
            aria-hidden="true"
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary font-display text-title-md font-semibold text-on-primary"
          >
            {getInitials(profile.fullName)}
          </div>
          <div className="flex min-w-0 flex-col gap-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="heading-profile"
                className="font-title text-title-md font-semibold text-on-surface"
              >
                Profile
              </h2>
              <span className="rounded-sm border border-outline bg-primary-container px-2 py-0.5 font-label text-label-sm text-on-surface-variant">
                Demo Profile
              </span>
            </div>
            <p className="font-body text-body-sm text-on-surface-variant">
              Workspace identity and contact details.
            </p>
          </div>
        </div>

        {!editing ? (
          <Button
            id="edit-profile-btn"
            type="button"
            variant="secondary"
            size="md"
            onClick={startEditing}
            className="shrink-0 max-lg:min-h-11"
          >
            Edit Profile
          </Button>
        ) : null}
      </div>

      {!editing ? (
        <dl id="profile-summary" className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-1">
            <dt className="font-label text-label-sm text-on-surface-variant">Full Name</dt>
            <dd
              id="summary-full-name"
              className="break-words font-body text-body-md font-medium text-on-surface"
            >
              {profile.fullName}
            </dd>
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <dt className="font-label text-label-sm text-on-surface-variant">Display Name</dt>
            <dd
              id="summary-display-name"
              className="break-words font-body text-body-md font-medium text-on-surface"
            >
              {profile.displayName}
            </dd>
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <dt className="font-label text-label-sm text-on-surface-variant">Email Address</dt>
            <dd
              id="summary-email"
              className="break-words font-body text-body-md text-on-surface"
            >
              {profile.email}
            </dd>
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <dt className="font-label text-label-sm text-on-surface-variant">Account Type</dt>
            <dd className="break-words font-body text-body-md text-on-surface">
              {profile.accountType}
            </dd>
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <dt className="font-label text-label-sm text-on-surface-variant">Account Created</dt>
            <dd className="font-body text-body-md tabular-nums text-on-surface">
              {profile.accountCreated}
            </dd>
          </div>
        </dl>
      ) : (
        <form
          ref={formRef}
          id="profile-edit-form"
          noValidate
          onSubmit={handleSubmit(onValid, onInvalid)}
          className="flex flex-col gap-4"
        >
          {hasErrors ? (
            <div
              id="profile-error-box"
              role="alert"
              className="rounded border border-primary/40 bg-surface-elevated p-3 font-body text-body-sm text-on-surface"
            >
              {errorBoxText}
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              control={control}
              name="fullName"
              id="profile-full-name"
              label="Full Name"
              autoComplete="name"
              className="max-lg:min-h-11"
            />
            <FormField
              control={control}
              name="displayName"
              id="profile-display-name"
              label="Display Name"
              placeholder="How your name appears in the workspace"
              hint="Leave blank to use your full name."
              autoComplete="nickname"
              className="max-lg:min-h-11"
            />
            <div className="sm:col-span-2">
              <FormField
                control={control}
                name="email"
                id="profile-email"
                type="email"
                inputMode="email"
                label="Email Address"
                hint="Synthetic demonstration address — no email is verified or sent."
                autoComplete="email"
                className="max-lg:min-h-11"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
            <Button
              id="cancel-profile-btn"
              type="button"
              variant="secondary"
              size="md"
              onClick={cancelEditing}
              className="max-lg:min-h-11"
            >
              Cancel
            </Button>
            <Button
              id="save-profile-btn"
              type="submit"
              variant="primary"
              size="md"
              className="max-lg:min-h-11"
            >
              Save Changes
            </Button>
          </div>
        </form>
      )}

      {savedSuccess && !editing ? (
        <div
          id="profile-save-success"
          role="status"
          className="flex items-start gap-2 rounded border border-outline bg-surface-elevated p-3 font-body text-body-sm text-on-surface"
        >
          <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {SETTINGS_MESSAGES.profileSavedToast} {SETTINGS_MESSAGES.profileSavedNote}
          </span>
        </div>
      ) : null}
    </Card>
  );
}
