import {
  useEffect,
  useId,
  useRef,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  /**
   * id of the element that explains the dialog (e.g. a confirmation
   * message), so screen readers read it together with the title on open.
   */
  describedBy?: string;
}

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

/**
 * Body children with this attribute stay usable while a modal is open
 * (e.g. the screen reader live regions, so announcements still work).
 */
export const KEEP_ACTIVE_ATTRIBUTE = "data-modal-keep-active";

// Open modals, oldest first. Only the top one is usable; everything else on
// the page (including modals underneath it) is made `inert`.
const openModals: HTMLElement[] = [];
// Elements this module made inert, so only those are restored.
const inertedByModal = new Set<Element>();
let previousBodyOverflow = "";

function syncBackground() {
  inertedByModal.forEach((element) => element.removeAttribute("inert"));
  inertedByModal.clear();

  const top = openModals[openModals.length - 1];
  if (!top) {
    document.body.style.overflow = previousBodyOverflow;
    return;
  }

  if (openModals.length === 1) {
    previousBodyOverflow = document.body.style.overflow;
  }
  document.body.style.overflow = "hidden";

  for (const element of Array.from(document.body.children)) {
    if (
      element === top ||
      element.tagName === "SCRIPT" ||
      element.hasAttribute(KEEP_ACTIVE_ATTRIBUTE) ||
      element.hasAttribute("inert")
    ) {
      continue;
    }
    element.setAttribute("inert", "");
    inertedByModal.add(element);
  }
}

/**
 * Accessible modal dialog:
 * - renders at the end of <body> and makes the rest of the page `inert`, so
 *   keyboard, mouse and screen reader (browse mode, headings list, ...) users
 *   cannot reach anything behind it, and the page behind does not scroll;
 * - moves focus in on open (to a `data-autofocus` child if there is one),
 *   keeps Tab inside the dialog and pulls focus back
 *   if it ever lands outside;
 * - closes on Escape and returns focus to the trigger on close.
 */
export function Modal({
  open,
  title,
  onClose,
  children,
  describedBy,
}: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const backdrop = backdropRef.current;
    if (!open || !backdrop) {
      return;
    }
    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    openModals.push(backdrop);
    syncBackground();
    // A child marked data-autofocus (e.g. the safe default action) gets
    // focus first; otherwise the dialog itself, so its title is read.
    const initialFocus =
      panelRef.current?.querySelector<HTMLElement>("[data-autofocus]") ??
      panelRef.current;
    initialFocus?.focus();

    // Safety net: if focus ever ends up outside the top-most dialog, bring it
    // back to the dialog.
    const handleFocusIn = (event: FocusEvent) => {
      const isTopModal = openModals[openModals.length - 1] === backdrop;
      if (
        isTopModal &&
        event.target instanceof Node &&
        !panelRef.current?.contains(event.target)
      ) {
        panelRef.current?.focus();
      }
    };
    document.addEventListener("focusin", handleFocusIn);

    return () => {
      document.removeEventListener("focusin", handleFocusIn);
      openModals.splice(openModals.indexOf(backdrop), 1);
      // Restore the page first: an inert element cannot take focus back.
      syncBackground();
      if (previouslyFocused?.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, [open]);

  if (!open) {
    return null;
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      onClose();
      return;
    }
    if (event.key !== "Tab" || !panelRef.current) {
      return;
    }

    const focusable = Array.from(
      panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
    );
    if (focusable.length === 0) {
      event.preventDefault();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;

    if (event.shiftKey && (active === first || active === panelRef.current)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return createPortal(
    <div
      ref={backdropRef}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      // Clicking the backdrop must not move focus out of the dialog.
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          event.preventDefault();
        }
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={describedBy}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        className="w-full max-w-lg rounded-lg bg-white shadow-xl focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 id={titleId} className="text-lg font-semibold text-slate-800">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded text-xl leading-none text-slate-600 hover:text-slate-700"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
        <div className="px-5 py-4">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
