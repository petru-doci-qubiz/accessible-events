import { useId } from "react";
import type { EventItem } from "@/types";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { formatDateTime } from "@/lib/format";

interface ConfirmRemoveEventModalProps {
  /** The event to remove; null keeps the dialog closed. */
  event: EventItem | null;
  onCancel: () => void;
  onConfirm: (event: EventItem) => void;
}

/**
 * Asks before removing an event from "My events".
 *
 * Screen readers hear the title and the explanation (aria-describedby) when
 * the dialog opens. Focus starts on "Keep event", so pressing Enter by
 * accident removes nothing; Escape also keeps it.
 */
export function ConfirmRemoveEventModal({
  event,
  onCancel,
  onConfirm,
}: ConfirmRemoveEventModalProps) {
  const descriptionId = useId();

  return (
    <Modal
      open={event !== null}
      title={event ? `Remove ${event.name} from my events?` : ""}
      onClose={onCancel}
      describedBy={descriptionId}
    >
      {event && (
        <div className="flex flex-col gap-4">
          <p id={descriptionId} className="text-sm text-slate-700">
            You will no longer be registered for {event.name} on{" "}
            {formatDateTime(event.startDateTime)} in {event.location}. You can
            buy a ticket again from the event page.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={onCancel} data-autofocus>
              Keep event
            </Button>
            <Button variant="danger" onClick={() => onConfirm(event)}>
              Remove event
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
