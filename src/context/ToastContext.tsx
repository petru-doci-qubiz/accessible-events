import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { KEEP_ACTIVE_ATTRIBUTE } from "@/components/ui/Modal";
import { useAnnounce } from "@/hooks/useAnnounce";
import {
  ToastContext,
  type ToastContextValue,
  type ToastOptions,
} from "./toast-context";

// Long enough to read the message and reach the link. The timer pauses while
// the toast is hovered or has keyboard focus, and the message is also
// announced, so nothing is lost when it goes (WCAG 2.2.1).
const TOAST_DURATION_MS = 8000;

interface Toast extends ToastOptions {
  id: number;
}

/**
 * Renders toasts in the bottom-left corner (the chatbot sits bottom-right).
 *
 * The toast itself is not a live region: its message goes through the
 * shared announcer instead, which reads it reliably once. That keeps a
 * screen reader from hearing it twice.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);
  const announce = useAnnounce();

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (options: ToastOptions) => {
      const id = nextId.current++;
      setToasts((current) => [...current, { ...options, id }]);
      announce(options.message);
    },
    [announce],
  );

  const value = useMemo<ToastContextValue>(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {createPortal(
        // Stays usable while a modal is open (the rest of the page is inert).
        <div
          {...{ [KEEP_ACTIVE_ATTRIBUTE]: "" }}
          className="fixed bottom-5 left-5 z-[10000] flex w-[min(24rem,calc(100vw-2.5rem))] flex-col gap-2"
        >
          {toasts.length > 0 && (
            <section aria-label="Notifications" className="flex flex-col gap-2">
              {toasts.map((toast) => (
                <ToastItem
                  key={toast.id}
                  toast={toast}
                  onDismiss={() => dismiss(toast.id)}
                />
              ))}
            </section>
          )}
        </div>,
        document.body,
      )}
    </ToastContext.Provider>
  );
}

function ToastItem({
  toast,
  onDismiss,
}: {
  toast: Toast;
  onDismiss: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);
  const isPaused = isHovered || hasFocus;

  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;

  // Auto-dismiss, restarting the full time after each pause.
  useEffect(() => {
    if (isPaused) {
      return;
    }
    const timer = window.setTimeout(
      () => onDismissRef.current(),
      TOAST_DURATION_MS,
    );
    return () => window.clearTimeout(timer);
  }, [isPaused]);

  // Closing a toast that holds focus would drop focus to <body>; send it to
  // the main content instead.
  const close = () => {
    if (ref.current?.contains(document.activeElement)) {
      document.getElementById("main-content")?.focus();
    }
    onDismiss();
  };

  return (
    <div
      ref={ref}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setHasFocus(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) {
          setHasFocus(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          close();
        }
      }}
      className="flex items-start gap-3 rounded-lg border border-slate-200 border-l-4 border-l-green-700 bg-white p-4 text-sm text-slate-800 shadow-lg"
    >
      <span aria-hidden="true" className="font-bold text-green-700">
        ✓
      </span>
      <div className="flex flex-1 flex-col gap-1">
        <p>{toast.message}</p>
        {toast.action && (
          <Link
            to={toast.action.to}
            onClick={onDismiss}
            className="self-start rounded font-medium text-brand-700 underline hover:text-brand-600"
          >
            {toast.action.label}
          </Link>
        )}
      </div>
      <button
        type="button"
        onClick={close}
        aria-label="Dismiss notification"
        className="-mr-1 -mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded text-lg leading-none text-slate-600 hover:text-slate-800"
      >
        <span aria-hidden="true">×</span>
      </button>
    </div>
  );
}
