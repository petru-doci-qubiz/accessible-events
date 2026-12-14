import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useEvents } from "@/hooks/useEvents";
import { useRegistrations } from "@/hooks/useRegistrations";
import { useAnnounce } from "@/hooks/useAnnounce";
import { EventCard } from "@/features/events/EventCard";
import { ConfirmRemoveEventModal } from "@/features/events/ConfirmRemoveEventModal";
import type { EventItem } from "@/types";
import { Carousel } from "@/components/ui/Carousel";
import { pluralize } from "@/lib/pluralize";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

export function DashboardPage() {
  const { currentUser } = useAuth();
  const events = useEvents();
  const { registeredIds, unregister } = useRegistrations();
  const announce = useAnnounce();
  useDocumentTitle("Dashboard");

  const myEventsListRef = useRef<HTMLUListElement>(null);
  const myEventsHeadingRef = useRef<HTMLHeadingElement>(null);
  // Index of the card that was removed, so focus can land on its neighbour
  // instead of being dropped to <body> when the button disappears.
  const [removedIndex, setRemovedIndex] = useState<number | null>(null);
  // Event waiting for the user to confirm its removal (dialog open).
  const [pendingRemoval, setPendingRemoval] = useState<EventItem | null>(null);

  const myEvents = useMemo(
    () => events.filter((event) => registeredIds.includes(event.id)),
    [events, registeredIds],
  );

  const upcomingEvents = useMemo(
    () => events.filter((event) => !registeredIds.includes(event.id)),
    [events, registeredIds],
  );

  // The × button only asks; the event is removed once the user confirms.
  const requestRemove = (eventId: string) => {
    const event = myEvents.find((item) => item.id === eventId);
    if (event) {
      setPendingRemoval(event);
    }
  };

  // Closing the dialog returns focus to the × button, which still reads
  // "Remove …", so say that nothing was removed.
  const cancelRemove = () => {
    if (pendingRemoval) {
      announce(`${pendingRemoval.name} kept in my events.`);
    }
    setPendingRemoval(null);
  };

  const confirmRemove = (event: EventItem) => {
    setPendingRemoval(null);
    handleRemove(event.id);
  };

  const handleRemove = (eventId: string) => {
    const index = myEvents.findIndex((event) => event.id === eventId);
    const event = myEvents[index];
    if (!event) {
      return;
    }
    unregister(eventId);
    setRemovedIndex(index);

    const remaining = myEvents.length - 1;
    announce(
      `${event.name} removed from my events. ${
        remaining === 0
          ? "You have no events left."
          : `${pluralize(remaining, "event")} left.`
      }`,
    );
  };

  useEffect(() => {
    if (removedIndex === null) {
      return;
    }
    const buttons =
      myEventsListRef.current?.querySelectorAll<HTMLButtonElement>(
        "[data-dismiss-button]",
      );
    const target =
      buttons && buttons.length > 0
        ? buttons[Math.min(removedIndex, buttons.length - 1)]
        : myEventsHeadingRef.current;
    target?.focus();
    setRemovedIndex(null);
  }, [removedIndex]);

  const eventUrl = (eventId: string) => `/events/${eventId}`;

  return (
    <div className="flex flex-col gap-10">
      <div>
        <h1 className="text-2xl font-semibold text-slate-800">
          Hello, {currentUser?.name?.split(" ")[0]}
        </h1>
        <div className="text-sm text-slate-600">
          Here is what is happening with your events.
        </div>
      </div>

      <section className="flex flex-col gap-4">
        <h2
          ref={myEventsHeadingRef}
          tabIndex={-1}
          className="text-lg font-semibold text-slate-800 focus:outline-none"
        >
          My events
          <span className="sr-only">
            , {pluralize(myEvents.length, "event")}
          </span>
        </h2>
        {myEvents.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center text-sm text-slate-600">
            You have not signed up for any events yet.
          </div>
        ) : (
          <ul
            ref={myEventsListRef}
            role="list"
            aria-label="My events"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            {myEvents.map((event, index) => (
              <li key={event.id}>
                <EventCard
                  event={event}
                  to={eventUrl(event.id)}
                  onDismiss={requestRemove}
                  badge="Going"
                  position={{ index: index + 1, total: myEvents.length }}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-slate-800">
          Upcoming events
        </h2>
        <Carousel
          items={upcomingEvents}
          perView={4}
          label="Upcoming events"
          getKey={(event) => event.id}
          renderItem={(event, index) => (
            <EventCard
              event={event}
              to={eventUrl(event.id)}
              position={{ index: index + 1, total: upcomingEvents.length }}
            />
          )}
        />
      </section>

      <ConfirmRemoveEventModal
        event={pendingRemoval}
        onCancel={cancelRemove}
        onConfirm={confirmRemove}
      />
    </div>
  );
}
