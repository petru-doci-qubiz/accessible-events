import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

/**
 * On client-side navigation, moves focus to the new page's h1 (or <main> if
 * there is none), so screen reader users start reading the new page instead
 * of staying on the link they activated (WCAG 2.4.3).
 *
 * Skipped on the first load: the browser already starts at the top.
 */
export function RouteFocus() {
  const { pathname } = useLocation();
  const previousPathname = useRef(pathname);

  useEffect(() => {
    if (previousPathname.current === pathname) {
      return;
    }
    previousPathname.current = pathname;

    const target =
      document.querySelector<HTMLElement>("h1") ??
      document.querySelector<HTMLElement>("main");
    if (!target) {
      return;
    }
    if (!target.hasAttribute("tabindex")) {
      target.setAttribute("tabindex", "-1");
    }
    target.focus();
  }, [pathname]);

  return null;
}
