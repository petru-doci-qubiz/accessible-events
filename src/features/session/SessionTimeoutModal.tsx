import { useEffect } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { useAnnounce } from "@/hooks/useAnnounce";
import { pluralize } from "@/lib/pluralize";
import { WARNING_BEFORE_MS } from "@/lib/session-timeout";

interface SessionTimeoutModalProps {
  open: boolean;
  secondsLeft: number;
  onStay: () => void;
  onLogout: () => void;
}

// Announcing every second would drown out everything else, so the countdown
// is read only at these points.
const ANNOUNCE_AT_SECONDS = new Set([
  Math.round(WARNING_BEFORE_MS / 1000),
  20,
  10,
  5,
]);

export function SessionTimeoutModal({
  open,
  secondsLeft,
  onStay,
  onLogout,
}: SessionTimeoutModalProps) {
  const announce = useAnnounce();

  useEffect(() => {
    if (open && ANNOUNCE_AT_SECONDS.has(secondsLeft)) {
      announce(`${pluralize(secondsLeft, "second")} left before you are signed out.`);
    }
  }, [open, secondsLeft, announce]);

  return (
    <Modal open={open} title="Session expiring" onClose={onStay}>
      <div className="flex flex-col gap-4">
        <p className="text-slate-700">
          You have been inactive. For your security, you will be automatically
          signed out in:
        </p>

        {/* Not a live region: a number changing every second would drown
            out everything else. Screen readers get the throttled
            announcements above, and can still read the current value. */}
        <div className="text-center text-3xl font-bold text-red-700">
          <span aria-hidden="true">{secondsLeft}s</span>
          <span className="sr-only">{pluralize(secondsLeft, "second")}</span>
        </div>

        <p className="text-sm text-slate-600">
          Choose &ldquo;Stay signed in&rdquo; (or press Escape) to keep your
          session.
        </p>

        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onLogout}>
            Log out now
          </Button>
          <Button onClick={onStay} data-autofocus>
            Stay signed in
          </Button>
        </div>
      </div>
    </Modal>
  );
}
