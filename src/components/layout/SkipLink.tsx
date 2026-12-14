/**
 * First Tab stop on every page: lets keyboard users jump straight to the
 * page's <main id="main-content"> (WCAG 2.4.1). Hidden until focused.
 */
export function SkipLink() {
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[10000] focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-brand-700 focus:shadow-lg"
    >
      Skip to main content
    </a>
  );
}
