import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';
import { IconButton } from '@/components/ui/IconButton';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  description?: ReactNode;
  icon?: LucideIcon;
  children?: ReactNode;
  footer?: ReactNode;
  size?: ModalSize;
  hideCloseButton?: boolean;
  closeOnBackdrop?: boolean;
  className?: string;
  bodyClassName?: string;
}

const sizeClasses: Record<ModalSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  '[contenteditable="true"]',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

function getFocusable(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) => element.tabIndex !== -1,
  );
}

export function Modal({
  open,
  onClose,
  title,
  description,
  icon: Icon,
  children,
  footer,
  size = 'md',
  hideCloseButton = false,
  closeOnBackdrop = true,
  className,
  bodyClassName,
}: ModalProps) {
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const descriptionId = `${baseId}-description`;
  const panelRef = useRef<HTMLDivElement | null>(null);
  const backdropPressRef = useRef(false);
  const onCloseRef = useRef(onClose);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  if (open && !wasOpenRef.current) {
    previouslyFocusedRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
  }
  wasOpenRef.current = open;

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;

    const panel = panelRef.current;
    if (!panel) return;
    backdropPressRef.current = false;

    const previouslyFocused = previouslyFocusedRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const autofocusTarget = panel.querySelector<HTMLElement>('[data-autofocus]');
    const initialFocus = autofocusTarget ?? getFocusable(panel)[0] ?? panel;
    initialFocus.focus({ preventScroll: true });

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onCloseRef.current();
        return;
      }

      if (event.key !== 'Tab' || !panel) return;

      const focusable = getFocusable(panel);
      if (focusable.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey) {
        if (active === first || !panel.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !panel.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown, true);

    return () => {
      document.removeEventListener('keydown', handleKeyDown, true);
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused && previouslyFocused.isConnected) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
  }, [open]);

  if (!open) return null;

  const showHeader = Boolean(title || description || Icon || !hideCloseButton);

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex overflow-y-auto bg-primary/25 p-4"
      onMouseDown={(event) => {
        backdropPressRef.current = closeOnBackdrop && event.target === event.currentTarget;
      }}
      onClick={(event) => {
        const startedOnBackdrop = backdropPressRef.current;
        backdropPressRef.current = false;
        if (startedOnBackdrop && event.target === event.currentTarget) {
          onCloseRef.current();
        }
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={cn(
          'animate-popover relative m-auto flex max-h-[calc(100dvh-2rem)] w-full flex-col overflow-hidden rounded-lg border border-outline bg-surface-card shadow-lg focus:outline-none',
          sizeClasses[size],
          className,
        )}
      >
        {showHeader ? (
          <div className="flex items-start justify-between gap-3 border-b border-outline px-6 py-4">
            <div className="flex min-w-0 items-start gap-3">
              {Icon ? (
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-outline bg-surface-elevated text-on-surface">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              ) : null}
              <div className="flex min-w-0 flex-col gap-1">
                {title ? (
                  <h2
                    id={titleId}
                    className="font-title text-title-md font-semibold text-on-surface"
                  >
                    {title}
                  </h2>
                ) : null}
                {description ? (
                  <p id={descriptionId} className="font-body text-body-sm text-on-surface-variant">
                    {description}
                  </p>
                ) : null}
              </div>
            </div>
            {!hideCloseButton ? (
              <IconButton
                icon={X}
                label="Close dialog"
                variant="ghost"
                size="sm"
                onClick={() => onCloseRef.current()}
                className="max-lg:min-h-11 max-lg:min-w-11"
              />
            ) : null}
          </div>
        ) : null}

        {children ? (
          <div
            className={cn(
              'overflow-y-auto px-6 py-4 font-body text-body-sm text-on-surface',
              bodyClassName,
            )}
          >
            {children}
          </div>
        ) : null}

        {footer ? (
          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-outline-subtle px-6 py-4">
            {footer}
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}
