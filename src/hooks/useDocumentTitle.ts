import { useEffect } from "react";

const APP_NAME = "Eventer";

/** Sets a unique tab title per page, e.g. "Events – Eventer" (WCAG 2.4.2). */
export function useDocumentTitle(title: string): void {
  useEffect(() => {
    document.title = `${title} – ${APP_NAME}`;
  }, [title]);
}
