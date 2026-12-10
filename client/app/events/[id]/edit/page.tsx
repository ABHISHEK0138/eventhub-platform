
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiFetch, getToken } from "../../../../lib/api";

type Ticket = {
  id?: string;
  name: string;
  quantity: number;
};

type EventData = {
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
  capacity: number;
  contactEmail?: string | null;
  organizerName?:string | null;
  tickets: Ticket[];
  _count?: {
    registrations: number;
  };
};

export default function EditEventPage() {
  const router = useRouter();

  // Store the event ID from the URL after the component mounts.
  const [eventId, setEventId] = useState("");

  // URL format: /events/{eventId}/edit
  useEffect(() => {
    const segments = window.location.pathname
      .split("/")
      .filter(Boolean);

    const id = segments[1];

    if (id) {
      setEventId(id);
    }
  }, []);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [registrationCount, setRegistrationCount] = useState(0);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [mode, setMode] = useState<"ONLINE" | "OFFLINE">("OFFLINE");
  const [venue, setVenue] = useState("");
  const [capacity, setCapacity] = useState("100");
  const [contactEmail, setContactEmail] = useState("");
  const [organizerName, setOrganizerName] = useState("");

  const [tickets, setTickets] = useState<Ticket[]>([
    { name: "General Admission", quantity: 100 },
  ]);

  useEffect(() => {
      // Wait until the event ID is available from the URL.
    if (!eventId) return;
    if (!getToken()) {
      router.replace("/");
      return;
    }

    async function loadEvent() {
      try {
        setLoading(true);

        const response = await apiFetch<any>(
          `/api/events/${eventId}`
        );

        const data: EventData = response.event || response;

        setName(data.name || "");
        setSlug(data.slug || "");
        setCategory(data.category || "");
        setDescription(data.description || "");

        setEventDate(
          data.eventDate
            ? new Date(data.eventDate).toISOString().slice(0, 10)
            : ""
        );

        setStartTime(data.startTime || "");
        setEndTime(data.endTime || "");
        setMode(data.mode || "OFFLINE");
        setVenue(data.venue || "");
        setCapacity(String(data.capacity || 100));
        setContactEmail(data.contactEmail || "");
        setOrganizerName(data.organizerName || "");

        setRegistrationCount(
          data._count?.registrations || 0
        );

        if (data.tickets?.length) {
          setTickets(
            data.tickets.map((ticket) => ({
              name: ticket.name,
              quantity: ticket.quantity,
            }))
          );
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load event."
        );
      } finally {
        setLoading(false);
      }
    }

    if (eventId) loadEvent();
  }, [eventId, router]);

  function generateSlug(value: string) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function updateTicket(
    index: number,
    field: "name" | "quantity",
    value: string
  ) {
    setTickets((current) =>
      current.map((ticket, i) =>
        i === index
          ? {
              ...ticket,
              [field]:
                field === "quantity" ? Number(value) : value,
            }
          : ticket
      )
    );
  }

  function addTicket() {
    setTickets((current) => [
      ...current,
      { name: "", quantity: 1 },
    ]);
  }

  function removeTicket(index: number) {
    if (tickets.length <= 1) return;

    setTickets((current) =>
      current.filter((_, i) => i !== index)
    );
  }

  async function handleUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!name.trim() || !slug.trim() || !description.trim()) {
      setError("Please complete all required event information.");
      return;
    }

    if (!eventDate) {
      setError("Please select an event date.");
      return;
    }

    if (!Number.isInteger(Number(capacity)) || Number(capacity) <= 0) {
      setError("Capacity must be a positive whole number.");
      return;
    }

    if (mode === "OFFLINE" && !venue.trim()) {
      setError("Please enter the event venue.");
      return;
    }

    if (
      registrationCount === 0 &&
      tickets.some(
        (ticket) =>
          !ticket.name.trim() ||
          !Number.isInteger(ticket.quantity) ||
          ticket.quantity <= 0
      )
    ) {
      setError("Please enter valid ticket names and quantities.");
      return;
    }

    const payload: Record<string, unknown> = {
      name: name.trim(),
      slug: slug.trim(),
      category: category.trim(),
      description: description.trim(),
      eventDate,
      startTime: startTime || undefined,
      endTime: endTime || undefined,
      mode,
      venue: mode === "OFFLINE" ? venue.trim() : undefined,
      capacity: Number(capacity),
      contactEmail: contactEmail.trim() || undefined,
      organizerName: organizerName.trim() || undefined,
    };

    // Important: the current backend deletes and recreates all
    // ticket categories when tickets are included in the PATCH.
    // Preserve existing tickets when registrations already exist.
    if (registrationCount === 0) {
      payload.tickets = tickets.map((ticket) => ({
        name: ticket.name.trim(),
        quantity: ticket.quantity,
      }));
    }

    try {
      setSaving(true);

      await apiFetch(`/api/events/${eventId}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });

      alert("Event updated successfully!");
      router.push(`/events/${eventId}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update event."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="edit-event-page">
        <div className="edit-event-loading">Loading event...</div>
      </main>
    );
  }

  if (error && !name) {
    return (
      <main className="edit-event-page">
        <div className="edit-event-loading">
          <h2>Unable to load event</h2>
          <p>{error}</p>
          <Link href="/events">Back to Events</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="edit-event-page">
      <div className="edit-event-container">
        <div className="edit-event-navigation">
          <Link href="/events">← Back to Events</Link>
          <Link href={`/events/${eventId}`}>
            View Event
          </Link>
        </div>

        <header className="edit-event-header">
          <span>EVENT MANAGEMENT</span>
          <h1>Edit Event</h1>
          <p>Update your event information and save changes.</p>
        </header>

        <form onSubmit={handleUpdate} className="edit-event-form">

          <section className="edit-event-section">
            <h2>01. Basic Information</h2>

            <div className="edit-event-field">
              <label>Event Name *</label>
              <input
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSlug(generateSlug(e.target.value));
                }}
              />
            </div>

            <div className="edit-event-grid">
              <div className="edit-event-field">
                <label>Event URL Slug *</label>
                <input
                  required
                  value={slug}
                  onChange={(e) => setSlug(generateSlug(e.target.value))}
                />
              </div>

              <div className="edit-event-field">
                <label>Category *</label>
                <input
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                />
              </div>
            </div>

            <div className="edit-event-field">
              <label>Description *</label>
              <textarea
                required
                rows={6}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </section>

          <section className="edit-event-section">
            <h2>02. Date & Time</h2>

            <div className="edit-event-grid">
              <div className="edit-event-field">
                <label>Event Date *</label>
                <input
                  required
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                />
              </div>

              <div className="edit-event-field">
                <label>Start Time</label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                />
              </div>

              <div className="edit-event-field">
                <label>End Time</label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                />
              </div>
            </div>
          </section>

          <section className="edit-event-section">
            <h2>03. Location & Capacity</h2>

            <div className="edit-event-field">
              <label>Event Mode *</label>
              <select
                value={mode}
                onChange={(e) =>
                  setMode(e.target.value as "ONLINE" | "OFFLINE")
                }
              >
                <option value="OFFLINE">Offline</option>
                <option value="ONLINE">Online</option>
              </select>
            </div>

            {mode === "OFFLINE" && (
              <div className="edit-event-field">
                <label>Venue *</label>
                <input
                  required
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                />
              </div>
            )}

            <div className="edit-event-field">
              <label>Event Capacity *</label>
              <input
                required
                type="number"
                min="1"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
              />
            </div>
          </section>

          <section className="edit-event-section">
            <h2>04. Ticket Information</h2>

            {registrationCount > 0 && (
              <div className="edit-event-warning">
                This event already has {registrationCount} registration(s).
                Ticket categories are locked to protect existing participant
                records. You can still edit the other event information.
              </div>
            )}

            {tickets.map((ticket, index) => (
              <div className="edit-ticket-row" key={index}>
                <div className="edit-event-field">
                  <label>Ticket Name</label>
                  <input
                    value={ticket.name}
                    disabled={registrationCount > 0}
                    onChange={(e) =>
                      updateTicket(index, "name", e.target.value)
                    }
                  />
                </div>

                <div className="edit-event-field">
                  <label>Quantity</label>
                  <input
                    type="number"
                    min="1"
                    value={ticket.quantity}
                    disabled={registrationCount > 0}
                    onChange={(e) =>
                      updateTicket(index, "quantity", e.target.value)
                    }
                  />
                </div>

                {registrationCount === 0 && (
                  <button
                    type="button"
                    className="edit-ticket-remove"
                    onClick={() => removeTicket(index)}
                    disabled={tickets.length === 1}
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}

            {registrationCount === 0 && (
              <button
                type="button"
                className="edit-ticket-add"
                onClick={addTicket}
              >
                + Add Ticket Category
              </button>
            )}
          </section>

          <section className="edit-event-section">
            <h2>05. Organizer Contact</h2>

              <div className="edit-event-field">
              <label>Organizer Name</label>
              <input
                type="text"
                value={organizerName}
                  onChange={(e) => setOrganizerName(e.target.value)}
              />
            </div>

            <div className="edit-event-field">
              <label>Contact Email</label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
              />
            </div>
          </section>

          {error && (
            <div className="edit-event-error">{error}</div>
          )}

          <div className="edit-event-actions">
            <Link href="/events" className="edit-cancel-btn">
              Cancel
            </Link>

            <button type="submit" disabled={saving}>
              {saving ? "Saving Changes..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
