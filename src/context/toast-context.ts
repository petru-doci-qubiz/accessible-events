import { createContext } from "react";

export interface ToastOptions {
  /** What happened, e.g. "Ticket bought. The event was saved in My events." */
  message: string;
  /** Optional link shown in the toast, e.g. to the list the item went to. */
  action?: { label: string; to: string };
}

export interface ToastContextValue {
  /**
   * Shows a toast and reads its message out to screen reader users, so
   * callers don't need to announce it separately.
   */
  showToast: (options: ToastOptions) => void;
}

export const ToastContext = createContext<ToastContextValue | undefined>(
  undefined,
);
