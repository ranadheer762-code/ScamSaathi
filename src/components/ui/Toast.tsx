import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { Check, CircleAlert, X } from 'lucide-react';
import { cn } from '@/lib/cn';

export type ToastVariant = 'default' | 'error';

export interface ToastOptions {
  duration?: number;
  variant?: ToastVariant;
  showCloseButton?: boolean;
}

export interface ToastProps {
  message: ReactNode;
  variant?: ToastVariant;
  onDismiss?: () => void;
  showCloseButton?: boolean;
  className?: string;
}

export function Toast({
  message,
  variant = 'default',
  onDismiss,
  showCloseButton = false,
  className,
}: ToastProps) {
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn(
        'animate-popover pointer-events-auto flex max-w-sm items-center gap-gutter-sm rounded-lg border border-outline bg-surface-card px-gutter-lg py-gutter-md font-body text-body-sm text-on-surface shadow-lg',
        variant === 'error' ? 'border-primary' : 'border-outline',
        className,
      )}
    >
      {variant === 'error' ? (
        <CircleAlert className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
      ) : (
        <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
      )}
      <span className="min-w-0 flex-1 break-words">{message}</span>
      {showCloseButton && onDismiss ? (
        <button
          type="button"
          aria-label="Dismiss notification"
          onClick={onDismiss}
          className="-mr-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded text-on-surface/80 transition-colors duration-state-change hover:bg-surface-elevated hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-primary max-sm:min-h-11 max-sm:min-w-11"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

interface ToastItem {
  id: number;
  message: ReactNode;
  variant: ToastVariant;
  duration: number;
  showCloseButton: boolean;
}

interface ToastContextValue {
  toast: (message: ReactNode, options?: ToastOptions) => number;
  dismiss: (id: number) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export interface ToastProviderProps {
  children: ReactNode;
  defaultDuration?: number;
}

export function ToastProvider({ children, defaultDuration = 4000 }: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timers = useRef(new Map<number, number>());
  const counter = useRef(0);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((item) => item.id !== id));
    const timer = timers.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timers.current.delete(id);
    }
  }, []);

  const toast = useCallback(
    (message: ReactNode, options?: ToastOptions) => {
      const id = ++counter.current;
      const duration = options?.duration ?? defaultDuration;
      const variant = options?.variant ?? 'default';
      const showCloseButton = options?.showCloseButton ?? false;

      setToasts((current) => [...current, { id, message, variant, duration, showCloseButton }]);

      if (duration > 0) {
        const timer = window.setTimeout(() => dismiss(id), duration);
        timers.current.set(id, timer);
      }

      return id;
    },
    [defaultDuration, dismiss],
  );

  useEffect(() => {
    const activeTimers = timers.current;
    return () => {
      activeTimers.forEach((timer) => window.clearTimeout(timer));
      activeTimers.clear();
    };
  }, []);

  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {createPortal(
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-end gap-2 p-4 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:p-0">
          {toasts.map((item) => (
            <Toast
              key={item.id}
              message={item.message}
              variant={item.variant}
              showCloseButton={item.showCloseButton}
              onDismiss={() => dismiss(item.id)}
            />
          ))}
        </div>,
        document.body,
      )}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used inside a ToastProvider.');
  }
  return context;
}
