import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, CircleAlert, CircleCheck, FileSearch, Lock, ShieldCheck } from 'lucide-react';
import { AuthLayout, type AuthBrandBullet } from '@/layouts/AuthLayout';
import { AuthBanner } from '@/components/forms/AuthBanner';
import { FormCheckbox, FormField } from '@/components/forms/FormField';
import { Button, StateSwitcher } from '@/components/ui';
import { useAuthPreviewState } from '@/hooks/useAuthPreviewState';
import { useDemoRequest } from '@/hooks/useDemoRequest';
import { usePageTitle } from '@/hooks/usePageTitle';
import {
  DEMO_PROFILE,
  DEMO_REDIRECT_DELAY_MS,
  DEMO_REJECT_PASSWORD,
  DEMO_REQUEST_DELAY_MS,
  demoIdentityFromEmail,
  type DemoIdentity,
} from '@/lib/demoSession';
import {
  loginDefaultValues,
  loginSchema,
  type LoginFormValues,
} from '@/lib/authSchemas';
import { resolvePostAuthDestination } from '@/lib/authRedirect';
import { useAuthStore } from '@/store/useAuthStore';

const PREVIEW_STATES = ['default', 'validation', 'credentials', 'loading', 'success'] as const;
type PreviewState = (typeof PREVIEW_STATES)[number];

const PREVIEW_OPTIONS = [
  { value: 'default', label: 'Default' },
  { value: 'validation', label: 'Validation' },
  { value: 'credentials', label: 'Invalid Login' },
  { value: 'loading', label: 'Loading' },
  { value: 'success', label: 'Success' },
];

const BRAND_BULLETS: AuthBrandBullet[] = [
  { icon: ShieldCheck, text: 'Evidence-first analysis for URLs, messages, and payment lures' },
  { icon: FileSearch, text: 'Verified threat intelligence separated from community reports' },
  { icon: Lock, text: 'Private workspace history with explicit sharing controls' },
];

const DEMO_PASSWORD_FILL = 'StrongPass#2026';

type LoginStatus = 'idle' | 'loading' | 'error' | 'success';

export default function LoginPage() {
  usePageTitle('Sign in');

  const navigate = useNavigate();
  const location = useLocation();
  const signInDemo = useAuthStore((state) => state.signInDemo);

  const [status, setStatus] = useState<LoginStatus>('idle');
  const pendingRememberRef = useRef(false);
  const pendingIdentityRef = useRef<DemoIdentity | undefined>(undefined);
  const submitRequest = useDemoRequest();
  const redirectRequest = useDemoRequest();

  const { state: previewState, setState: setPreviewState, previewEnabled, nonce } =
    useAuthPreviewState<PreviewState>(PREVIEW_STATES, 'default');

  const {
    control,
    handleSubmit,
    reset,
    trigger,
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: loginDefaultValues,
  });

  const completeSignIn = useCallback(() => {
    const destination = resolvePostAuthDestination(
      (location.state as { from?: unknown } | null)?.from,
    );
    // Signing in flips the guest guard, which sends the visitor to the same destination.
    signInDemo({
      remember: pendingRememberRef.current,
      identity: pendingIdentityRef.current,
    });
    navigate(destination, { replace: true });
  }, [location.state, navigate, signInDemo]);

  // Applies development-only preview states from the StateSwitcher / `?state=` parameter.
  useEffect(() => {
    if (!previewEnabled) return;

    submitRequest.cancel();
    redirectRequest.cancel();
    pendingIdentityRef.current = undefined;
    setStatus('idle');

    if (previewState === 'validation') {
      reset({ email: 'invalid-email', password: '', rememberMe: false });
      void trigger();
    } else if (previewState === 'credentials') {
      reset({ email: DEMO_PROFILE.email, password: DEMO_REJECT_PASSWORD, rememberMe: false });
      setStatus('error');
    } else if (previewState === 'loading') {
      reset({ email: DEMO_PROFILE.email, password: DEMO_PASSWORD_FILL, rememberMe: false });
      setStatus('loading');
    } else if (previewState === 'success') {
      reset({ email: DEMO_PROFILE.email, password: DEMO_PASSWORD_FILL, rememberMe: false });
      setStatus('success');
    } else {
      reset(loginDefaultValues);
    }
  }, [previewEnabled, previewState, nonce, reset, trigger, submitRequest, redirectRequest]);

  const onSubmit = (values: LoginFormValues) => {
    if (status === 'loading' || status === 'success') return;

    setStatus('loading');
    pendingRememberRef.current = values.rememberMe;
    pendingIdentityRef.current = demoIdentityFromEmail(values.email);

    submitRequest.run(DEMO_REQUEST_DELAY_MS, () => {
      // Demo rule: the reserved reject password always reproduces the invalid-login state.
      if (values.password === DEMO_REJECT_PASSWORD) {
        setStatus('error');
        return;
      }

      setStatus('success');
      redirectRequest.run(DEMO_REDIRECT_DELAY_MS, completeSignIn);
    });
  };

  return (
    <AuthLayout
      title="Cyber Defense Workspace"
      description="Understand suspicious messages, identify potential threats, and make informed decisions."
      bullets={BRAND_BULLETS}
    >
      {previewEnabled ? (
        <StateSwitcher
          options={PREVIEW_OPTIONS}
          value={previewState}
          onChange={(next) => setPreviewState(next as PreviewState)}
          label="State:"
          ariaLabel="Login state preview"
          className="border-b border-outline-subtle pb-4"
        />
      ) : null}

      <div className="flex flex-col gap-1.5">
        <h2 className="font-display text-display-sm text-on-surface">Welcome back</h2>
        <p className="font-body text-body-md text-on-surface-variant">
          Sign in to access your ScamSaathi workspace.
        </p>
      </div>

      {status === 'error' ? (
        <AuthBanner tone="error" icon={CircleAlert} title="Incorrect email or password">
          Check your credentials and try again, or reset your password.
        </AuthBanner>
      ) : null}

      {status === 'success' ? (
        <AuthBanner
          tone="status"
          icon={CircleCheck}
          title="Authentication successful (Preview)"
          action={
            <Button
              size="md"
              rightIcon={<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={completeSignIn}
            >
              Continue to Overview
            </Button>
          }
        >
          Redirecting to your ScamSaathi Overview workspace...
        </AuthBanner>
      ) : null}

      <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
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
          autoComplete="current-password"
          placeholder="Enter your password"
        />

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <FormCheckbox control={control} name="rememberMe" id="remember-me" label="Remember me" />
          <Link
            to="/forgot-password"
            className="-my-1 inline-flex items-center font-label text-label-sm text-on-surface hover:underline max-sm:min-h-11 max-sm:px-1"
          >
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          size="lg"
          fullWidth
          loading={status === 'loading'}
          loadingText="Signing in..."
          className="mt-2"
        >
          Sign In
        </Button>
      </form>

      <p className="flex flex-wrap items-center justify-center gap-x-1 border-t border-outline-subtle pt-4 text-center font-body text-body-sm text-on-surface-variant">
        Don&apos;t have an account?
        <Link
          to="/register"
          className="inline-flex items-center font-label text-label-sm text-on-surface hover:underline max-sm:min-h-11 max-sm:min-w-11 max-sm:justify-center"
        >
          Create one
        </Link>
      </p>
    </AuthLayout>
  );
}
