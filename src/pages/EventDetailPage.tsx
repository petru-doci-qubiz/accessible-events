import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { findEventById } from "@/lib/repositories/eventRepository";
import { useRegistrations } from "@/hooks/useRegistrations";
import { useToast } from "@/hooks/useToast";
import { Button } from "@/components/ui/Button";
import {
  BuyTicketModal,
  type PaymentResult,
} from "@/features/events/BuyTicketModal";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

export function EventDetailPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { isRegistered, register } = useRegistrations();
  const showToast = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [result, setResult] = useState<PaymentResult | null>(null);
  // After a successful purchase "Buy ticket" is replaced by "You are going",
  // so the dialog can't return focus to it. Focus the new status instead of
  // letting focus drop to the top of the page.
  const goingRef = useRef<HTMLSpanElement>(null);
  const [focusGoing, setFocusGoing] = useState(false);
  useEffect(() => {
    if (focusGoing) {
      goingRef.current?.focus();
      setFocusGoing(false);
    }
  }, [focusGoing]);

  const event = findEventById(eventId);
  useDocumentTitle(event ? event.name : "Page not found");
  if (!event) {
    return <NotFoundPage />;
  }

  const registered = isRegistered(event.id);

  const openModal = () => {
    setResult(null);
    setModalOpen(true);
  };

  const handlePay = () => {
    switch (event.paymentOutcome) {
      case "success":
        register(event.id);
        setResult({
          type: "success",
          text: "Payment successful. See you there!",
        });
        setModalOpen(false);
        setFocusGoing(true);
        // The toast also reads its message to screen reader users.
        showToast({
          message: `Ticket bought for ${event.name}. The event was saved in My events.`,
          action: { label: "View my events", to: "/dashboard" },
        });
        break;
      case "error":
        setResult({
          type: "error",
          text: "Your payment could not be processed. Please try again.",
        });
        break;
      case "notfound":
        // Broken checkout link — routes to a page that does not exist (404).
        navigate(`/checkout/${event.id}/confirm`);
        break;
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="self-start rounded text-sm text-slate-600 hover:text-slate-700"
      >
        <span aria-hidden="true">‹ </span>Back
      </button>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {/* Decorative: the event title directly below names the event. */}
        <img src={event.image} alt="" className="h-64 w-full object-cover" />
        <div className="flex flex-col gap-4 p-6">
          <h1 className="text-2xl font-semibold text-slate-800">
            {event.name}
          </h1>
          <div className="flex flex-wrap gap-6 text-sm text-slate-600">
            <span>{event.location}</span>
            <span>{formatDateTime(event.startDateTime)}</span>
            <span>Ends {formatDateTime(event.endDateTime)}</span>
            <span>Up to {event.maxPeople} people</span>
          </div>
          <p className="text-sm leading-relaxed text-slate-600">
            {event.description}
          </p>

          <div className="flex items-center justify-between border-t border-slate-100 pt-4">
            <span className="text-xl font-semibold text-brand-600">
              {formatCurrency(event.price)}
            </span>
            {registered ? (
              <span
                ref={goingRef}
                tabIndex={-1}
                className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700 focus:outline-none"
              >
                You are going
              </span>
            ) : (
              <Button onClick={openModal}>Buy ticket</Button>
            )}
          </div>
        </div>
      </div>

      <BuyTicketModal
        open={modalOpen}
        event={event}
        result={result}
        onClose={() => setModalOpen(false)}
        onPay={handlePay}
      />
    </div>
  );
}
