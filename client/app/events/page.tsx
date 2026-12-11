
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch, getToken } from "../../lib/api";

type EventItem = {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  eventDate: string;
  mode: "ONLINE" | "OFFLINE";
  venue?: string | null;
  status: "DRAFT" | "PUBLISHED" | "CANCELLED";
  capacity: number;
  _count?: {
    registrations: number;
  };
  tickets?: {
    id: string;
    name: string;
    quantity: number;
  }[];
};

type FilterType = "ALL" | "DRAFT" | "PUBLISHED" | "CANCELLED";

export default function EventsPage() {
  const router = useRouter();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterType>("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState<string | null>(null);

  async function loadEvents() {
    try {
      setLoading(true);
      setError("");

      const response = await apiFetch<any>("/api/events");

      const eventList = Array.isArray(response)
        ? response
        : response.events || [];

      setEvents(eventList);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load events."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!getToken()) {
      router.replace("/");
      return;
    }

    loadEvents();
  }, [router]);

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesSearch = event.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesStatus =
        filter === "ALL" || event.status === filter;

      return matchesSearch && matchesStatus;
    });
  }, [events, search, filter]);

  async function updateStatus(
    event: EventItem,
    status: "DRAFT" | "PUBLISHED"
  ) {
    const action = status === "PUBLISHED" ? "publish" : "unpublish";

    if (
      !window.confirm(
        `Are you sure you want to ${action} "${event.name}"?`
      )
    ) {
      return;
    }

    try {
      setActionId(event.id);
      await apiFetch(`/api/events/${event.id}/publish`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });

      await loadEvents();
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Unable to update event."
      );
    } finally {
      setActionId(null);
    }
  }

  async function deleteEvent(event: EventItem) {
    if (
      !window.confirm(
        `Delete "${event.name}"? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      setActionId(event.id);

      await apiFetch(`/api/events/${event.id}`, {
        method: "DELETE",
      });

      await loadEvents();
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Unable to delete event."
      );
    } finally {
      setActionId(null);
    }
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <main className="events-page">
      <div className="events-container">
        <header className="events-header">
          <div>
            <p className="events-eyebrow">EVENT MANAGEMENT</p>
            <h1>My Events</h1>
            <p className="events-subtitle">
              Create, manage and track all your events.
            </p>
          </div>

        <div className="events-header-actions">
          <Link href="/dashboard" className="events-back-btn">
            ← Back to Dashboard
          </Link>

          <Link href="/events/new" className="events-create-btn">
            + Create Event
          </Link>
        </div>
        </header>

        <section className="events-stats">
          <div className="events-stat-card">
            <span>Total Events</span>
            <strong>{events.length}</strong>
          </div>
          <div className="events-stat-card">
            <span>Published</span>
            <strong>
              {events.filter((e) => e.status === "PUBLISHED").length}
            </strong>
          </div>
          <div className="events-stat-card">
            <span>Drafts</span>
            <strong>
              {events.filter((e) => e.status === "DRAFT").length}
            </strong>
          </div>
          <div className="events-stat-card">
            <span>Registrations</span>
            <strong>
              {events.reduce(
                (total, e) =>
                  total + (e._count?.registrations || 0),
                0
              )}
            </strong>
          </div>
        </section>

        <section className="events-content">
          <div className="events-toolbar">
            <input
              type="search"
              placeholder="Search events by name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="events-search"
            />

            <div className="events-filters">
              {(
                ["ALL", "DRAFT", "PUBLISHED", "CANCELLED"] as FilterType[]
              ).map((status) => (
                <button
                  key={status}
                  onClick={() => setFilter(status)}
                  className={`events-filter-btn ${
                    filter === status ? "active" : ""
                  }`}
                >
                  {status === "ALL" ? "All Events" : status}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="events-message">Loading events...</div>
          ) : error ? (
            <div className="events-error">{error}</div>
          ) : filteredEvents.length === 0 ? (
            <div className="events-empty">
              <h2>No events found</h2>
              <p>
                {search || filter !== "ALL"
                  ? "Try changing your search or filter."
                  : "Create your first event to get started."}
              </p>
              <Link href="/events/new" className="events-create-btn">
                Create Event
              </Link>
            </div>
          ) : (
            <div className="events-table-wrapper">
              <table className="events-table">
                <thead>
                  <tr>
                    <th>Event</th>
                    <th>Date</th>
                    <th>Mode</th>
                    <th>Registrations</th>
                    <th>Capacity</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredEvents.map((event) => (
                    <tr key={event.id}>
                      <td>
                        <strong>{event.name}</strong>
                        <small>{event.category}</small>
                      </td>
                      <td>{formatDate(event.eventDate)}</td>
                      <td>{event.mode}</td>
                      <td>
                        {event._count?.registrations || 0}
                      </td>
                      <td>{event.capacity}</td>
                      <td>
                        <span
                          className={`event-status ${event.status.toLowerCase()}`}
                        >
                          {event.status}
                        </span>
                      </td>
                      <td>
                        <div className="event-actions">
                          <button
                            onClick={() =>
                              router.push(`/events/${event.id}`)
                            }
                            disabled={actionId === event.id}
                          >
                            View
                          </button>

                          <button
                            onClick={() =>
                                router.push(`/events/${event.id}/edit`)
                            }
                            disabled={actionId === event.id}
                            >
                            Edit
                            </button>

                          {event.status === "DRAFT" ? (
                            <button
                              onClick={() =>
                                updateStatus(event, "PUBLISHED")
                              }
                              disabled={actionId === event.id}
                            >
                              Publish
                            </button>
                          ) : event.status === "PUBLISHED" ? (
                            <button
                              onClick={() =>
                                updateStatus(event, "DRAFT")
                              }
                              disabled={actionId === event.id}
                            >
                              Unpublish
                            </button>
                          ) : null}

                          <button
                            className="delete-action"
                            onClick={() => deleteEvent(event)}
                            disabled={actionId === event.id}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="events-back-link">
          <Link href="/dashboard">← Back to Dashboard</Link>
        </div>
      </div>
    </main>
  );
}
