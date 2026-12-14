import { useId } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

interface ConfirmDeleteUsersModalProps {
  open: boolean;
  names: string[];
  onCancel: () => void;
  onConfirm: () => void;
}

/**
 * Confirmation step before the irreversible bulk delete (WCAG 3.3.4).
 * Focus starts on "Cancel", so pressing Enter by accident deletes nothing.
 */
export function ConfirmDeleteUsersModal({
  open,
  names,
  onCancel,
  onConfirm,
}: ConfirmDeleteUsersModalProps) {
  const descriptionId = useId();
  const count = names.length;
  const noun = count === 1 ? "account" : "accounts";

  return (
    <Modal
      open={open}
      title={`Delete ${count} ${noun}?`}
      onClose={onCancel}
      describedBy={descriptionId}
    >
      <div className="flex flex-col gap-4">
        <p id={descriptionId} className="text-sm text-slate-700">
          The following {noun} will be permanently deleted. This cannot be
          undone.
        </p>
        <ul className="max-h-48 list-disc overflow-y-auto pl-5 text-sm text-slate-800">
          {names.map((name, index) => (
            <li key={`${index}-${name}`}>{name}</li>
          ))}
        </ul>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onCancel} data-autofocus>
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            Delete {count} {noun}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
