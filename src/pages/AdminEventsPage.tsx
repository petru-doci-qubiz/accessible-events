import { useState } from "react";
import type { EventItem, NewEventInput } from "@/types";
import { getEvents, addEvent } from "@/lib/repositories/eventRepository";
import { Button } from "@/components/ui/Button";
import { EventCard } from "@/features/events/EventCard";
import { AddEventModal } from "@/features/admin/AddEventModal";
import { useAnnounce } from "@/hooks/useAnnounce";
import { pluralize } from "@/lib/pluralize";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

export function AdminEventsPage() {
  const [events, setEvents] = useState<EventItem[]>(() => getEvents());
  const [modalOpen, setModalOpen] = useState(false);
  const announce = useAnnounce();
  useDocumentTitle("All events – Admin");

  const handleCreate = (input: NewEventInput) => {
    const created = addEvent(input);
    const nextEvents = getEvents();
    setEvents(nextEvents);

    const position =
      nextEvents.findIndex((event) => event.id === created.id) + 1;
    announce(
      `Event ${created.name} created. It is event ${position} of ${nextEvents.length}.`,
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-800">
            All events
          </h1>
          <div className="text-sm text-slate-600">
            {pluralize(events.length, "event")} in the platform.
          </div>
        </div>
        <Button onClick={() => setModalOpen(true)}>Add event</Button>
      </div>

      <ul
        role="list"
        aria-label="All events"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {events.map((event, index) => (
          <li key={event.id}>
            <EventCard
              event={event}
              position={{ index: index + 1, total: events.length }}
            />
          </li>
        ))}
      </ul>

      <AddEventModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreate={handleCreate}
      />
    </div>
  );
}
