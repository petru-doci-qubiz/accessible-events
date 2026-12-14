import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { KEEP_ACTIVE_ATTRIBUTE } from "@/components/ui/Modal";
import {
  AnnouncerContext,
  type AnnouncerContextValue,
  type Politeness,
} from "./announcer-context";

// Screen readers only speak a live region when its content *changes*, so the
// region is cleared first and the message is written a moment later. That
// also makes the same message (e.g. two removals in a row) be read again.
const ANNOUNCE_DELAY_MS = 100;

/**
 * Renders two always-present, visually hidden live regions and exposes
 * `announce()` so any component can tell screen reader users what an action
 * did ("Event created", "Removed from my events", ...).
 */
export function AnnouncerProvider({ children }: { children: ReactNode }) {
  const [politeMessage, setPoliteMessage] = useState("");
  const [assertiveMessage, setAssertiveMessage] = useState("");
  const timers = useRef<Record<Politeness, number | undefined>>({
    polite: undefined,
    assertive: undefined,
  });

  const announce = useCallback(
    (message: string, politeness: Politeness = "polite") => {
      const setMessage =
        politeness === "assertive" ? setAssertiveMessage : setPoliteMessage;
      window.clearTimeout(timers.current[politeness]);
      setMessage("");
      timers.current[politeness] = window.setTimeout(
        () => setMessage(message),
        ANNOUNCE_DELAY_MS,
      );
    },
    [],
  );

  useEffect(() => {
    const pending = timers.current;
    return () => {
      window.clearTimeout(pending.polite);
      window.clearTimeout(pending.assertive);
    };
  }, []);

  const value = useMemo<AnnouncerContextValue>(
    () => ({ announce }),
    [announce],
  );

  return (
    <AnnouncerContext.Provider value={value}>
      {children}
      {/* Rendered straight into <body>, outside the app, so the regions are
          not made inert while a modal is open and keep announcing. */}
      {createPortal(
        <div {...{ [KEEP_ACTIVE_ATTRIBUTE]: "" }}>
          <div
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className="sr-only"
          >
            {politeMessage}
          </div>
          <div
            role="alert"
            aria-live="assertive"
            aria-atomic="true"
            className="sr-only"
          >
            {assertiveMessage}
          </div>
        </div>,
        document.body,
      )}
    </AnnouncerContext.Provider>
  );
}
