import { useEffect, useMemo, useRef, useState } from "react";
import { useEvents } from "@/hooks/useEvents";
import { useRegistrations } from "@/hooks/useRegistrations";
import { EventCard } from "@/features/events/EventCard";
import { EventFilters } from "@/features/events/EventFilters";
import { useAnnounce } from "@/hooks/useAnnounce";
import { pluralize } from "@/lib/pluralize";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

export function EventsPage() {
  const events = useEvents();
  const { registeredIds } = useRegistrations();
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  useDocumentTitle("Events");

  const locations = useMemo(
    () => Array.from(new Set(events.map((event) => event.location))).sort(),
    [events],
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return events.filter((event) => {
      const matchesTerm =
        term === "" || event.name.toLowerCase().includes(term);
      const matchesLocation = location === "" || event.location === location;
      return matchesTerm && matchesLocation;
    });
  }, [events, search, location]);

  // Tell screen reader users how many results the filters left, after they
  // pause typing. Compared with the last announced filters (not "first
  // render") so StrictMode's double effect run doesn't announce on load.
  const announce = useAnnounce();
  const filterKey = `${search}\u0000${location}`;
  const announcedFilterKey = useRef(filterKey);
  useEffect(() => {
    if (announcedFilterKey.current === filterKey) {
      return;
    }
    const timer = window.setTimeout(() => {
      announcedFilterKey.current = filterKey;
      announce(
        filtered.length === 0
          ? "No events match your filters."
          : `${pluralize(filtered.length, "event")} found.`,
      );
    }, 500);
    return () => window.clearTimeout(timer);
  }, [filterKey, filtered.length, announce]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-800">Events</h1>
        <div className="text-sm text-slate-600">Find something to attend.</div>
      </div>

      <EventFilters
        search={search}
        onSearchChange={setSearch}
        location={location}
        onLocationChange={setLocation}
        locations={locations}
      />

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 p-10 text-center text-sm text-slate-600">
          No events match your filters.
        </div>
      ) : (
        <ul
          role="list"
          aria-label="Events"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {filtered.map((event, index) => (
            <li key={event.id}>
              <EventCard
                event={event}
                to={`/events/${event.id}`}
                badge={registeredIds.includes(event.id) ? "Going" : undefined}
                position={{ index: index + 1, total: filtered.length }}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
