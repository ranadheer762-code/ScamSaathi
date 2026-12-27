import { cn } from '@/lib/cn';

/** The ScamSaathi shield mark shared by the sidebar and the authentication brand panel. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0', className)}
    >
      <rect x="1" y="1" width="26" height="26" rx="6" className="fill-primary" />
      <path
        d="M14 6.5L20 9.2V14.2C20 17.8 17.4 20.9 14 22C10.6 20.9 8 17.8 8 14.2V9.2L14 6.5Z"
        className="stroke-on-primary"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="14" cy="14" r="2" className="fill-on-primary" />
    </svg>
  );
}
