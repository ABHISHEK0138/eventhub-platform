
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch, getToken } from "../../../lib/api";

type Ticket = {
  id: string;
  name: string;
  quantity: number;
  registered?: number;
  remaining?: number;
};

type EventDetails = {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  eventDate: string;
  startTime?: string | null;
  endTime?: string | null;
  venue?: string | null;
  mode: "ONLINE" | "OFFLINE";
  organizerName?: string | null;
  contactEmail?: string | null;
  bannerUrl?: string | null;
  logoUrl?: string | null;
  status: "DRAFT" | "PUBLISHED" | "CANCELLED";
  registrationOpen: boolean;
  capacity: number;
  registrationCount?: number;
  availableCapacity?: number;
  tickets?: Ticket[];
  _count?: {
    registrations: number;
  };
};

// export default function EventDetailsPage() {
//   const params = useParams();
//   const router = useRouter();
//   const eventId = params.id as string;
export default function EventDetailsPage() {
  const router = useRouter();

  // Store the dynamic event ID.
  const [eventId, setEventId] = useState("");

  const [event, setEvent] = useState<EventDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingRegistration, setUpdatingRegistration] = useState(false);

  // Read the event ID from the current URL on the client.
    useEffect(() => {
      const id = window.location.pathname.split("/").filter(Boolean).pop();

      if (id) {
        setEventId(id);
      }
    }, []);

  useEffect(() => {
    // Wait until the event ID is available.
    if (!eventId) return;
    if (!getToken()) {
      router.replace("/");
      return;
    }

    async function loadEvent() {
      try {
        setLoading(true);
        setError("");

        const response = await apiFetch<any>(
          `/api/events/${eventId}`
        );

        setEvent(response.event || response);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load event details."
        );
      } finally {
        setLoading(false);
      }
    }

    if (eventId) {
      loadEvent();
    }
  }, [eventId, router]);

async function toggleRegistrationStatus() {
  if (!event) return;

  const newStatus = !event.registrationOpen;

  const action = newStatus ? "reopen" : "close";

  const confirmed = window.confirm(
    `Are you sure you want to ${action} registrations for "${event.name}"?`
  );

  if (!confirmed) return;

  try {
    setUpdatingRegistration(true);

    const response = await apiFetch<{
      message: string;
      registrationOpen: boolean;
    }>(`/api/events/${event.id}/registration-status`, {
      method: "PATCH",
      body: JSON.stringify({
        registrationOpen: newStatus,
      }),
    });

    setEvent((previous) =>
      previous
        ? {
            ...previous,
            registrationOpen: response.registrationOpen,
          }
        : previous
    );

    alert(response.message);
  } catch (err) {
    alert(
      err instanceof Error
        ? err.message
        : "Unable to update registration status."
    );
  } finally {
    setUpdatingRegistration(false);
  }
}

  function formatDate(date?: string) {
    if (!date) return "Not specified";

    return new Date(date).toLocaleDateString("en-IN", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  }

  function formatTime(time?: string | null) {
    if (!time) return null;

    // Supports values such as 10:30 or 10:30 AM.
    if (/^\d{1,2}:\d{2}$/.test(time)) {
      const [hours, minutes] = time.split(":").map(Number);
      const date = new Date();
      date.setHours(hours, minutes, 0, 0);

      return date.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      });
    }

    return time;
  }

  if (loading) {
    return (
      <main className="event-details-page">
        <div className="event-details-loading">
          Loading event details...
        </div>
      </main>
    );
  }

  if (error || !event) {
    return (
      <main className="event-details-page">
        <div className="event-details-error">
          <h2>Unable to load event</h2>
          <p>{error || "The requested event could not be found."}</p>
          <Link href="/events">← Back to Events</Link>
        </div>
      </main>
    );
  }

  const registrationCount = event._count?.registrations ?? 0;
  const availableCapacity = Math.max(
    0,
    event.capacity - registrationCount
  );

  return (
    <main className="event-details-page">
      <div className="event-details-container">
        <div className="event-details-navigation">
            <Link href="/events">← Back to Events</Link>

            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                <Link href={`/events/${event.id}/landing-page`}>
                Landing Page Builder
                </Link>

              <Link href={`/events/${event.id}/registration-form`}>
                Registration Form Builder
              </Link>

                <Link href={`/events/${event.id}/edit`}>
                Edit Event
                </Link>

                <Link href="/dashboard">Dashboard</Link>
            </div>
            </div>

        <section className="event-details-hero">
          <div>
            <span className="event-details-eyebrow">
              EVENT OVERVIEW
            </span>

            <h1>{event.name}</h1>

            <p className="event-details-category">
              {event.category}
            </p>
          </div>

          <span
            className={`event-status ${event.status.toLowerCase()}`}
          >
            {event.status}
          </span>
        </section>

        {event.bannerUrl && (
          <div className="event-details-banner">
            <img src={event.bannerUrl} alt={event.name} />
          </div>
        )}

        <section className="event-details-stats">
          <div className="event-details-stat">
            <span>Total Registrations</span>
            <strong>{registrationCount}</strong>
          </div>

          <div className="event-details-stat">
            <span>Event Capacity</span>
            <strong>{event.capacity}</strong>
          </div>

          <div className="event-details-stat">
            <span>Available Seats</span>
            <strong>{availableCapacity}</strong>
          </div>

          {/* <div className="event-details-stat">
            <span>Registration Status</span>
            <strong>
              {event.registrationOpen ? "Open" : "Closed"}
            </strong>
          </div> */}
          <div className="event-details-stat">
            <span>Registration Status</span>

            <strong>
              {event.registrationOpen ? "Open" : "Closed"}
            </strong>

            {event.status === "PUBLISHED" ? (
              <button
                type="button"
                onClick={toggleRegistrationStatus}
                disabled={updatingRegistration}
                className="registration-toggle-btn"
              >
                {updatingRegistration
                  ? "Updating..."
                  : event.registrationOpen
                    ? "Close Registrations"
                    : "Reopen Registrations"}
              </button>
            ) : (
              <small>Publish the event to accept registrations.</small>
            )}
          </div>
        </section>

        <div className="event-details-grid">
          <section className="event-details-card">
            <h2>About This Event</h2>
            <p className="event-details-description">
              {event.description}
            </p>
          </section>

          <section className="event-details-card">
            <h2>Event Information</h2>

            <div className="event-info-row">
              <span>Event Date</span>
              <strong>{formatDate(event.eventDate)}</strong>
            </div>

            <div className="event-info-row">
              <span>Start Time</span>
              <strong>
                {formatTime(event.startTime) || "Not specified"}
              </strong>
            </div>

            <div className="event-info-row">
              <span>End Time</span>
              <strong>
                {formatTime(event.endTime) || "Not specified"}
              </strong>
            </div>

            <div className="event-info-row">
              <span>Event Mode</span>
              <strong>{event.mode}</strong>
            </div>

            <div className="event-info-row">
              <span>Venue</span>
              <strong>{event.venue || "Not specified"}</strong>
            </div>

            <div className="event-info-row">
              <span>Event Slug</span>
              <strong>{event.slug}</strong>
            </div>
          </section>

          {/* <section className="event-details-card">
            <h2>Ticket Categories</h2>

            {event.tickets && event.tickets.length > 0 ? (
              <div className="event-ticket-list">
                {event.tickets.map((ticket) => (
                  <div className="event-ticket-item" key={ticket.id}>
                    <div>
                      <strong>{ticket.name}</strong>
                      <span>Ticket category</span>
                    </div>

                    <strong>{ticket.quantity} tickets</strong>
                  </div>
                ))}
              </div>
            ) : (
              <p className="event-details-muted">
                No ticket categories found.
              </p>
            )}
          </section> */}
          <section className="event-details-card">
            <h2>Ticket Categories</h2>

            {event.tickets && event.tickets.length > 0 ? (
              <div className="event-ticket-list">
                {event.tickets.map((ticket) => (
                  <div className="event-ticket-item" key={ticket.id}>
                    <div>
                      <strong>{ticket.name}</strong>

                      <span>
                        Total: {ticket.quantity} tickets
                      </span>

                      <span>
                        Registered: {ticket.registered ?? 0}
                      </span>

                      <span>
                        Remaining: {ticket.remaining ?? ticket.quantity}
                      </span>
                    </div>

                    <div className="event-ticket-capacity">
                      <strong>
                        {ticket.registered ?? 0} / {ticket.quantity}
                      </strong>

                      <small>Registered</small>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="event-details-muted">
                No ticket categories found.
              </p>
            )}
          </section>

          <section className="event-details-card">
            <h2>Organizer Information</h2>

            <div className="event-info-row">
              <span>Organizer</span>
              <strong>
                {event.organizerName || "Not specified"}
              </strong>
            </div>

            <div className="event-info-row">
              <span>Contact Email</span>
              <strong>
                {event.contactEmail || "Not specified"}
              </strong>
            </div>
          </section>
        </div>

        <div className="event-details-footer">
          <Link href="/events" className="event-details-back-btn">
            Back to Events
          </Link>
        </div>
      </div>
    </main>
  );
}
