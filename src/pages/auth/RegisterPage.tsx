import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, BellRing, CircleCheck, Lock, ShieldCheck } from 'lucide-react';
import { AuthLayout, type AuthBrandBullet } from '@/layouts/AuthLayout';
import { AuthBanner } from '@/components/forms/AuthBanner';
import { FormCheckbox, FormField } from '@/components/forms/FormField';
import { PasswordStrength, PasswordStrengthLabel } from '@/components/forms/PasswordStrength';
import { Button, ButtonLink, StateSwitcher } from '@/components/ui';
import { useAuthPreviewState } from '@/hooks/useAuthPreviewState';
import { useDemoRequest } from '@/hooks/useDemoRequest';
import { usePageTitle } from '@/hooks/usePageTitle';
import {
  DEMO_PROFILE,
  DEMO_REDIRECT_DELAY_MS,
  DEMO_REQUEST_DELAY_MS,
} from '@/lib/demoSession';
import {
  registerDefaultValues,
  registerSchema,
  type RegisterFormValues,
} from '@/lib/authSchemas';

const PREVIEW_STATES = ['default', 'validation', 'loading', 'success'] as const;
type PreviewState = (typeof PREVIEW_STATES)[number];

const PREVIEW_OPTIONS = [
  { value: 'default', label: 'Default' },
  { value: 'validation', label: 'Validation' },
  { value: 'loading', label: 'Loading' },
  { value: 'success', label: 'Success' },
];

const BRAND_BULLETS: AuthBrandBullet[] = [
  { icon: ShieldCheck, text: 'Dedicated investigation workspace with structured evidence trails' },
  { icon: BellRing, text: 'Separate Scam Alerts and Threat Intelligence advisories' },
  { icon: Lock, text: 'Personal data is never shared without your explicit consent' },
];

const DEMO_FILL: RegisterFormValues = {
  fullName: DEMO_PROFILE.name,
  email: DEMO_PROFILE.email,
  password: 'StrongPass#2026',
  confirmPassword: 'StrongPass#2026',
  terms: true,
};

type RegisterStatus = 'idle' | 'loading' | 'success';

/**
 * Registration screen (demonstration only).
 * No account is created and no email is sent; a valid submission shows the approved
 * confirmation state and moves on to the simulated email verification screen.
 */
export default function RegisterPage() {
  usePageTitle('Create account');

  const navigate = useNavigate();
  const [status, setStatus] = useState<RegisterStatus>('idle');
  const submitRequest = useDemoRequest();
  const redirectRequest = useDemoRequest();

  const { state: previewState, setState: setPreviewState, previewEnabled, nonce } =
    useAuthPreviewState<PreviewState>(PREVIEW_STATES, 'default');

  const {
    control,
    handleSubmit,
    reset,
    trigger,
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: registerDefaultValues,
  });

  const password = useWatch({ control, name: 'password' }) ?? '';

  // Applies development-only preview states from the StateSwitcher / `?state=` parameter.
  useEffect(() => {
    if (!previewEnabled) return;

    submitRequest.cancel();
    redirectRequest.cancel();
    setStatus('idle');

    if (previewState === 'validation') {
      reset({
        fullName: '',
        email: 'not-an-email',
        password: 'weak',
        confirmPassword: 'mismatch',
        terms: false,
      });
      void trigger();
    } else if (previewState === 'loading') {
      reset(DEMO_FILL);
      setStatus('loading');
    } else if (previewState === 'success') {
      reset(DEMO_FILL);
      setStatus('success');
    } else {
      reset(registerDefaultValues);
    }
  }, [previewEnabled, previewState, nonce, reset, trigger, submitRequest, redirectRequest]);

  // The entered values are only validated locally; nothing is stored or transmitted.
  const onSubmit = (_values: RegisterFormValues) => {
    if (status === 'loading' || status === 'success') return;

    setStatus('loading');

    submitRequest.run(DEMO_REQUEST_DELAY_MS, () => {
      setStatus('success');
      redirectRequest.run(DEMO_REDIRECT_DELAY_MS, () => {
        navigate('/verify-email', { replace: true });
      });
    });
  };

  return (
    <AuthLayout
      title="Cyber Defense Workspace"
      description="Understand suspicious messages, identify potential threats, and make informed decisions."
      bullets={BRAND_BULLETS}
      size="wide"
      spacing="compact"
    >
      {previewEnabled ? (
        <StateSwitcher
          options={PREVIEW_OPTIONS}
          value={previewState}
          onChange={(next) => setPreviewState(next as PreviewState)}
          label="State:"
          ariaLabel="Registration state preview"
          className="border-b border-outline-subtle pb-4"
        />
      ) : null}

      <div className="flex flex-col gap-1.5">
        <h2 className="font-display text-display-sm text-on-surface">
          Create your ScamSaathi account
        </h2>
        <p className="font-body text-body-md text-on-surface-variant">
          Set up your private investigation workspace.
        </p>
      </div>

      {status === 'success' ? (
        <AuthBanner
          tone="status"
          icon={CircleCheck}
          title="Account created (Demonstration Confirmation)"
          action={
            <ButtonLink
              to="/verify-email"
              replace
              size="md"
              rightIcon={<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              Proceed to Email Verification
            </ButtonLink>
          }
        >
          Next step: verify your email address to activate your workspace.
        </AuthBanner>
      ) : null}

      <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <FormField
          control={control}
          name="fullName"
          label="Full name"
          type="text"
          autoComplete="name"
          placeholder={DEMO_PROFILE.name}
        />

        <FormField
          control={control}
          name="email"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="name@organization.com"
        />

        <FormField
          control={control}
          name="password"
          password
          label="Password"
          labelAccessory={<PasswordStrengthLabel password={password} />}
          footer={<PasswordStrength password={password} className="pt-1" />}
          autoComplete="new-password"
          placeholder="Create a strong password"
        />

        <FormField
          control={control}
          name="confirmPassword"
          password
          label="Confirm password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
        />

        <FormCheckbox
          control={control}
          name="terms"
          id="terms"
          align="start"
          label={
            <span className="font-body text-body-sm font-normal text-on-surface-variant">
              I agree to the{' '}
              <a
                href="#terms"
                onClick={(event) => event.stopPropagation()}
                className="text-on-surface underline underline-offset-2"
              >
                Terms of Service
              </a>{' '}
              and{' '}
              <a
                href="#privacy-policy"
                onClick={(event) => event.stopPropagation()}
                className="text-on-surface underline underline-offset-2"
              >
                Privacy Policy (Placeholder)
              </a>
              .
            </span>
          }
        />

        <Button
          type="submit"
          size="lg"
          fullWidth
          loading={status === 'loading'}
          loadingText="Creating account..."
          className="mt-1"
        >
          Create Account
        </Button>
      </form>

      <p className="flex flex-wrap items-center justify-center gap-x-1 border-t border-outline-subtle pt-4 text-center font-body text-body-sm text-on-surface-variant">
        Already have an account?
        <Link
          to="/login"
          className="inline-flex items-center font-label text-label-sm text-on-surface hover:underline max-sm:min-h-11 max-sm:min-w-11 max-sm:justify-center"
        >
          Sign In
        </Link>
      </p>
    </AuthLayout>
  );
}
