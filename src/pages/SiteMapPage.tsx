import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useEvents } from "@/hooks/useEvents";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

const LINK_CLASSES = "rounded text-brand-700 underline hover:text-brand-600";

/**
 * Every page the current user can reach, in one list. Together with the
 * header navigation it gives a second way to find any page (WCAG 2.4.5),
 * including the admin pages that otherwise sit behind the Admin menu.
 */
export function SiteMapPage() {
  const { isAuthenticated, isAdmin } = useAuth();
  const events = useEvents();
  useDocumentTitle("Site map");

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-2xl font-semibold text-slate-800">Site map</h1>

      {isAuthenticated ? (
        <>
          <section aria-labelledby="sitemap-main">
            <h2
              id="sitemap-main"
              className="mb-3 text-lg font-semibold text-slate-800"
            >
              Main pages
            </h2>
            <ul className="flex list-disc flex-col gap-2 pl-5">
              <li>
                <Link to="/dashboard" className={LINK_CLASSES}>
                  Dashboard
                </Link>
              </li>
              <li>
                <Link to="/events" className={LINK_CLASSES}>
                  Events
                </Link>
              </li>
            </ul>
          </section>

          {events.length > 0 && (
            <section aria-labelledby="sitemap-events">
              <h2
                id="sitemap-events"
                className="mb-3 text-lg font-semibold text-slate-800"
              >
                Event details
              </h2>
              <ul className="flex list-disc flex-col gap-2 pl-5">
                {events.map((event, index) => (
                  <li key={event.id}>
                    {/* Same accessible name as the event cards' links
                        (WCAG 3.2.4 consistent identification). */}
                    <Link to={`/events/${event.id}`} className={LINK_CLASSES}>
                      {event.name}
                      <span className="sr-only">
                        , event {index + 1} of {events.length}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {isAdmin && (
            <section aria-labelledby="sitemap-admin">
              <h2
                id="sitemap-admin"
                className="mb-3 text-lg font-semibold text-slate-800"
              >
                Administration
              </h2>
              <ul className="flex list-disc flex-col gap-2 pl-5">
                <li>
                  <Link to="/admin/users" className={LINK_CLASSES}>
                    Manage users
                  </Link>
                </li>
                <li>
                  <Link to="/admin/events" className={LINK_CLASSES}>
                    Manage events
                  </Link>
                </li>
              </ul>
            </section>
          )}
        </>
      ) : (
        <section aria-labelledby="sitemap-account">
          <h2
            id="sitemap-account"
            className="mb-3 text-lg font-semibold text-slate-800"
          >
            Account
          </h2>
          <ul className="flex list-disc flex-col gap-2 pl-5">
            <li>
              <Link to="/login" className={LINK_CLASSES}>
                Log in
              </Link>
            </li>
            <li>
              <Link to="/register" className={LINK_CLASSES}>
                Create an account
              </Link>
            </li>
          </ul>
        </section>
      )}
    </div>
  );
}
