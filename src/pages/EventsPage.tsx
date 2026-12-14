import { useEffect, useMemo, useRef, useState } from "react";
import type { EventItem } from "@/types";
import { useEvents } from "@/hooks/useEvents";
import { useRegistrations } from "@/hooks/useRegistrations";
import { EventCard } from "@/features/events/EventCard";
import { EventFilters } from "@/features/events/EventFilters";
import { useAnnounce } from "@/hooks/useAnnounce";
import { pluralize } from "@/lib/pluralize";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

const SEARCH_ANNOUNCE_DELAY_MS = 1000;

function filterEvents(
  events: EventItem[],
  search: string,
  location: string,
): EventItem[] {
  const term = search.trim().toLowerCase();
  return events.filter((event) => {
    const matchesTerm = term === "" || event.name.toLowerCase().includes(term);
    const matchesLocation = location === "" || event.location === location;
    return matchesTerm && matchesLocation;
  });
}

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

  const filtered = useMemo(
    () => filterEvents(events, search, location),
    [events, search, location],
  );

  // Screen reader announcements for the filters. Each action says what
  // changed and how many events are left:
  // - typing in Search: announced once the user stops typing for 1 second,
  //   so every keystroke doesn't interrupt them;
  // - picking a location / clearing the filters: announced right away.
  const announce = useAnnounce();
  const searchTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(searchTimer.current), []);

  const countText = (count: number) =>
    count === 0
      ? "No events match your filters."
      : `${pluralize(count, "event")} found.`;

  const handleSearchChange = (value: string) => {
    setSearch(value);
    window.clearTimeout(searchTimer.current);
    searchTimer.current = window.setTimeout(() => {
      const count = filterEvents(events, value, location).length;
      const term = value.trim();
      announce(
        term === ""
          ? `Search cleared. ${countText(count)}`
          : `Search "${term}": ${countText(count)}`,
      );
    }, SEARCH_ANNOUNCE_DELAY_MS);
  };

  const handleLocationChange = (value: string) => {
    if (value === location) {
      return;
    }
    // A pending search announcement would only repeat an older count.
    window.clearTimeout(searchTimer.current);
    setLocation(value);
    const count = filterEvents(events, search, value).length;
    announce(
      `Location changed to ${value || "All locations"}. ${countText(count)}`,
    );
  };

  const handleClearFilters = () => {
    window.clearTimeout(searchTimer.current);
    setSearch("");
    setLocation("");
    announce(
      `Filters cleared. Search box emptied and location reset to All locations. Showing all ${pluralize(
        events.length,
        "event",
      )}.`,
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-800">Events</h1>
        <div className="text-sm text-slate-600">Find something to attend.</div>
      </div>

      <EventFilters
        search={search}
        onSearchChange={handleSearchChange}
        location={location}
        onLocationChange={handleLocationChange}
        onClear={handleClearFilters}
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
