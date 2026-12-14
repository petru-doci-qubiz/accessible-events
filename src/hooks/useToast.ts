import { useContext } from "react";
import { ToastContext, type ToastContextValue } from "@/context/toast-context";

/** Returns `showToast({ message, action? })`. */
export function useToast(): ToastContextValue["showToast"] {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a <ToastProvider>.");
  }
  return context.showToast;
}
