import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { BrandMark } from '@/components/layout/BrandMark';
import { cn } from '@/lib/cn';

export interface AuthBrandBullet {
  icon: LucideIcon;
  text: string;
}

export interface AuthLayoutProps {
  /** Small line above the brand headline. */
  eyebrow?: string;
  /** Brand panel headline (the page's h1). */
  title: string;
  description: string;
  bullets?: AuthBrandBullet[];
  footerNote?: string;
  /** `wide` matches the 440px registration and verification columns. */
  size?: 'default' | 'wide';
  /** `compact` tightens the column rhythm on the registration screen. */
  spacing?: 'default' | 'compact';
  children: ReactNode;
}

const DEFAULT_FOOTER = 'ScamSaathi Cyber Defense Platform · Demonstration Auth Flow';

/**
 * Split authentication layout from the approved Stitch auth designs.
 * Desktop: 44% brand panel on the left + 56% form panel on the right.
 * Below the lg breakpoint the brand panel becomes a top block above the centered form.
 */
export function AuthLayout({
  eyebrow = 'Detect. Investigate. Protect.',
  title,
  description,
  bullets,
  footerNote = DEFAULT_FOOTER,
  size = 'default',
  spacing = 'default',
  children,
}: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-surface text-on-surface lg:flex-row">
      <aside
        aria-label="ScamSaathi platform overview"
        className="theme-inverse auth-grid flex w-full flex-col justify-between gap-8 border-b border-outline bg-surface p-6 sm:p-8 lg:w-[44%] lg:border-b-0 lg:border-r lg:p-12"
      >
        <div className="flex items-center gap-3">
          <BrandMark />
          <span className="font-title text-title-md font-semibold tracking-tight text-on-surface">
            ScamSaathi
          </span>
        </div>

        <div className="flex max-w-md flex-col gap-5">
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-sm text-on-surface-variant">
              {eyebrow}
            </span>
            <h1 className="font-display text-display-sm text-balance text-on-surface lg:text-[40px] lg:leading-[46px]">{title}</h1>
            <p className="font-body text-body-md text-pretty text-on-surface-variant">{description}</p>
          </div>

          {bullets && bullets.length > 0 ? (
            <ul className="hidden lg:flex flex-col gap-2.5 border-t border-outline-subtle pt-2 font-body text-body-sm text-on-surface-variant">
              {bullets.map((bullet) => {
                const Icon = bullet.icon;
                return (
                  <li key={bullet.text} className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0 text-on-surface" aria-hidden="true" />
                    <span>{bullet.text}</span>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </div>

        <figure className="hidden max-w-md rounded-lg border border-outline bg-surface-elevated p-5 lg:block">
          <figcaption className="mb-2 font-label text-label-sm text-on-surface-variant">
            Synthetic example, not a real message
          </figcaption>
          <p className="text-headline-lg leading-9 text-on-surface">
            Your parcel is held. <mark className="rounded bg-warning-container px-1 text-on-warning-container">Pay today</mark>{' '}
            or it will be returned.
          </p>
          <p className="mt-2 text-body-sm text-on-surface-variant">Why it stands out: pressure to act before you check.</p>
        </figure>

        <p className="font-body text-body-sm text-on-surface-variant">{footerNote}</p>
      </aside>

      <main className="flex flex-1 animate-page-enter items-center justify-center bg-surface p-6 sm:p-10 lg:p-14">
        <div
          className={cn(
            'flex w-full flex-col',
            size === 'wide' ? 'max-w-[440px]' : 'max-w-[420px]',
            spacing === 'compact' ? 'gap-5' : 'gap-6',
          )}
        >
          {children}
        </div>
      </main>
    </div>
  );
}
