import { Link, useNavigate } from "react-router-dom";
import { resetSeedData } from "@/lib/seed";

const FOOTER_LINK_CLASSES =
  "rounded text-slate-700 underline hover:text-brand-600";

export function Footer() {
  const navigate = useNavigate();

  // Hidden facilitator convenience: wipes localStorage and reseeds demo data.
  const handleReset = () => {
    resetSeedData();
    navigate("/login");
    window.location.reload();
  };

  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-6 text-xs text-slate-600">
        <span>© 2026 Eventer — a demo app for the accessibility workshop.</span>
        {/* A second way to reach every page, next to the header menu (WCAG 2.4.5). */}
        <nav aria-label="Footer">
          <ul className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <li>
              <Link to="/dashboard" className={FOOTER_LINK_CLASSES}>
                Dashboard
              </Link>
            </li>
            <li>
              <Link to="/events" className={FOOTER_LINK_CLASSES}>
                Events
              </Link>
            </li>
            <li>
              <Link to="/sitemap" className={FOOTER_LINK_CLASSES}>
                Site map
              </Link>
            </li>
          </ul>
        </nav>
        <button
          type="button"
          onClick={handleReset}
          className="rounded text-slate-600 hover:text-slate-800"
          title="Reset demo data"
          aria-label="Reset demo data"
        >
          reset
        </button>
      </div>
    </footer>
  );
}
