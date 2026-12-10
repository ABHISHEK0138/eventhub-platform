
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch, getToken, API_URL } from "../../lib/api";

type RegistrationField = {
  id: string;
  label: string;
  type: string;
  required?: boolean;
  options?: string[];
};

type Participant = {
  id: string;
  registrationCode: string;
  participantName: string;
  email: string;
  phone?: string | null;
  answers?: any;
  createdAt: string;
  event: {
    id: string;
    name: string;
    eventDate?: string;
    mode?: string;
    venue?: string | null;
    formConfig?: RegistrationField[];
  };
  ticketCategory: {
    id: string;
    name: string;
  };
};

type EventItem = {
  id: string;
  name: string;
};

export default function ParticipantsPage() {
  const router = useRouter();

  const [participants, setParticipants] = useState<Participant[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [search, setSearch] = useState("");
  const [eventFilter, setEventFilter] = useState("ALL");
  const [ticketFilter, setTicketFilter] = useState("ALL");
  const [registrationFrom, setRegistrationFrom] = useState("");
  const [registrationTo, setRegistrationTo] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedParticipant, setSelectedParticipant] =
    useState<Participant | null>(null);
  const [exporting, setExporting] = useState(false);

  async function loadParticipants() {
    try {
      setLoading(true);
      setError("");

      const response = await apiFetch<Participant[]>("/api/participants");

      setParticipants(Array.isArray(response) ? response : []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load participants."
      );
    } finally {
      setLoading(false);
    }
  }

  async function loadEvents() {
    try {
      const response = await apiFetch<EventItem[]>("/api/events");
      setEvents(Array.isArray(response) ? response : []);
    } catch (err) {
      console.error("Unable to load events:", err);
    }
  }

  useEffect(() => {
    if (!getToken()) {
      router.replace("/");
      return;
    }

    loadParticipants();
    loadEvents();
  }, [router]);

  const filteredParticipants = useMemo(() => {
  return participants.filter((participant) => {
    const searchValue = search.trim().toLowerCase();

    // Search by name, email, phone or registration ID
    const matchesSearch =
      participant.participantName.toLowerCase().includes(searchValue) ||
      participant.email.toLowerCase().includes(searchValue) ||
      (participant.phone || "").toLowerCase().includes(searchValue) ||
      participant.registrationCode.toLowerCase().includes(searchValue);

    // Filter by event
    const matchesEvent =
      eventFilter === "ALL" || participant.event?.id === eventFilter;

    // Filter by ticket category
    const matchesTicket =
      ticketFilter === "ALL" ||
      participant.ticketCategory?.id === ticketFilter;

    // Filter by registration date
    const registrationDate = new Date(participant.createdAt);

    const registrationDay = [
      registrationDate.getFullYear(),
      String(registrationDate.getMonth() + 1).padStart(2, "0"),
      String(registrationDate.getDate()).padStart(2, "0"),
    ].join("-");

    const matchesFromDate =
      !registrationFrom || registrationDay >= registrationFrom;

    const matchesToDate =
      !registrationTo || registrationDay <= registrationTo;

    return (
      matchesSearch &&
      matchesEvent &&
      matchesTicket &&
      matchesFromDate &&
      matchesToDate
    );
  });
}, [
  participants,
  search,
  eventFilter,
  ticketFilter,
  registrationFrom,
  registrationTo,
]);

  const totalEvents = new Set(
    participants.map((p) => p.event?.id).filter(Boolean)
  ).size;

  const ticketCategories = useMemo(() => {
  const categories = new Map<string, string>();

  participants.forEach((participant) => {
    if (participant.ticketCategory?.id && participant.ticketCategory?.name) {
      categories.set(
        participant.ticketCategory.id,
        participant.ticketCategory.name
      );
    }
  });

  return Array.from(categories, ([id, name]) => ({ id, name })).sort(
    (a, b) => a.name.localeCompare(b.name)
  );
}, [participants]);

const hasActiveFilters =
  Boolean(search) ||
  eventFilter !== "ALL" ||
  ticketFilter !== "ALL" ||
  Boolean(registrationFrom) ||
  Boolean(registrationTo);

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  async function exportParticipants() {
    try {
      setExporting(true);

      const token = getToken();

      if (!token) {
        router.replace("/");
        return;
      }

      const response = await fetch(
        `${API_URL}/api/participants/export.csv`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(
          result.error || "Unable to export participants."
        );
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "eventhub-participants.csv";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Unable to export participants."
      );
    } finally {
      setExporting(false);
    }
  }

  return (
    <main className="participants-page">
      <div className="participants-container">

        <header className="participants-header">
          <div>
            <p className="participants-eyebrow">
              EVENT MANAGEMENT
            </p>
            <h1>Participants</h1>
            <p className="participants-subtitle">
              Manage registrations and view participant information
              across all your events.
            </p>
          </div>

          <div className="participants-header-actions">
          <div className="participants-back-link">
                <Link href="/dashboard">
                  ← Back to Dashboard
                </Link>
              </div>

            <button
              className="participants-export-btn"
              onClick={exportParticipants}
              disabled={exporting || participants.length === 0}
            >
              {exporting ? "Exporting..." : "↓ Export CSV"}
            </button>
          </div>
        </header>

        {/* Statistics */}

        <section className="participants-stats">

          <div className="participants-stat-card">
            <div className="stat-icon blue">♙</div>
            <div>
              <span>Total Registrations</span>
              <strong>{participants.length}</strong>
            </div>
          </div>

          <div className="participants-stat-card">
            <div className="stat-icon purple">▣</div>
            <div>
              <span>Events With Registrations</span>
              <strong>{totalEvents}</strong>
            </div>
          </div>

          <div className="participants-stat-card">
            <div className="stat-icon green">✓</div>
            <div>
              <span>Filtered Results</span>
              <strong>{filteredParticipants.length}</strong>
            </div>
          </div>

        </section>

        {/* Participants content */}

        <section className="participants-content">

          <div className="participants-toolbar">

            <div className="participants-search-wrapper">
              <span>⌕</span>
              <input
                type="search"
                placeholder="Search by participant name, phone, email or registration ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={eventFilter}
              onChange={(e) => setEventFilter(e.target.value)}
              className="participants-event-filter"
            >
              <option value="ALL">All Events</option>

              {events.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.name}
                </option>
              ))}
            </select>

            <select
            value={ticketFilter}
            onChange={(e) => setTicketFilter(e.target.value)}
            className="participants-event-filter"
          >
            <option value="ALL">All Categories</option>

            {ticketCategories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <input
            type="date"
            aria-label="Registration from date"
            title="Registration from date"
            value={registrationFrom}
            max={registrationTo || undefined}
            onChange={(e) => setRegistrationFrom(e.target.value)}
            className="participants-date-filter"
          />

          <input
            type="date"
            aria-label="Registration to date"
            title="Registration to date"
            value={registrationTo}
            min={registrationFrom || undefined}
            onChange={(e) => setRegistrationTo(e.target.value)}
            className="participants-date-filter"
          />

            <button
              className="participants-refresh-btn"
              onClick={loadParticipants}
              disabled={loading}
            >
              ↻ Refresh
            </button>

          </div>

          {/* Loading */}

          {loading ? (
            <div className="participants-message">
              Loading participants...
            </div>
          ) : error ? (
            <div className="participants-error">
              {error}
              <button onClick={loadParticipants}>
                Try Again
              </button>
            </div>
          ) : filteredParticipants.length === 0 ? (
            <div className="participants-empty">
              <div className="empty-icon">♙</div>
              <h2>No participants found</h2>
              <p>
                {hasActiveFilters
                  ? "Try changing your search or event filter."
                  : "Participant registrations will appear here once someone registers for your events."}
              </p>

              {hasActiveFilters && (
              <button
                onClick={() => {
                  setSearch("");
                  setEventFilter("ALL");
                  setTicketFilter("ALL");
                  setRegistrationFrom("");
                  setRegistrationTo("");
                }}
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (

            <div className="participants-table-wrapper">

              <table className="participants-table">

                <thead>
                  <tr>
                    <th>Participant</th>
                    <th>Contact</th>
                    <th>Phone</th>
                    <th>Event</th>
                    <th>Ticket</th>
                    <th>Registration Date</th>
                    <th>Registration ID</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredParticipants.map((participant) => (

                    <tr key={participant.id}>

                      <td>
                        <div className="participant-name-cell">
                          <div className="participant-avatar">
                            {participant.participantName
                              ?.charAt(0)
                              .toUpperCase()}
                          </div>

                          <strong>
                            {participant.participantName}
                          </strong>
                        </div>
                      </td>

                      <td>
                        <div className="participant-contact">
                          <span>{participant.email}</span>
                         {/* <small>
                            {participant.phone || "No phone provided"}
                          </small>*/}
                        </div>
                      </td>

                      <td>
                        <div className="participant-contact">
                          <span>{participant.phone}</span>
                        </div>
                      </td>

                      <td>
                        <strong>
                          {participant.event?.name || "Unknown Event"}
                        </strong>
                      </td>

                      <td>
                        <span className="participant-ticket">
                          {participant.ticketCategory?.name || "N/A"}
                        </span>
                      </td>

                      <td>
                        {formatDate(participant.createdAt)}
                      </td>

                      <td>
                        <span className="registration-code">
                          {participant.registrationCode}
                        </span>
                      </td>

                      <td>
                        <button
                          className="participant-view-btn"
                          onClick={() =>
                            setSelectedParticipant(participant)
                          }
                        >
                          View Details
                        </button>
                      </td>

                    </tr>

                  ))}
                </tbody>

              </table>

              <div className="participants-table-footer">
                Showing {filteredParticipants.length} of{" "}
                {participants.length} registrations
              </div>

            </div>

          )}

        </section>

        {/* <div className="participants-back-link">
          <Link href="/dashboard">
            ← Back to Dashboard
          </Link>
        </div> */}

      </div>

      {/* Registration Details Modal */}

      {selectedParticipant && (

        <div
          className="participant-modal-overlay"
          onClick={() => setSelectedParticipant(null)}
        >

          <div
            className="participant-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="participant-modal-header">
              <div>
                <p>REGISTRATION DETAILS</p>
                <h2>Participant Information</h2>
              </div>

              <button
                onClick={() => setSelectedParticipant(null)}
                className="participant-modal-close"
              >
                ×
              </button>
            </div>

            <div className="participant-detail-profile">
              <div className="participant-detail-avatar">
                {selectedParticipant.participantName
                  ?.charAt(0)
                  .toUpperCase()}
              </div>

              <div>
                <h3>{selectedParticipant.participantName}</h3>
                <span>
                  {selectedParticipant.registrationCode}
                </span>
              </div>
            </div>

            <div className="participant-detail-section">
              <h3>Personal Information</h3>

              <div className="participant-detail-grid">
                <div>
                  <label>Full Name</label>
                  <strong>
                    {selectedParticipant.participantName}
                  </strong>
                </div>

                <div>
                  <label>Email Address</label>
                  <strong>{selectedParticipant.email}</strong>
                </div>

                <div>
                  <label>Phone Number</label>
                  <strong>
                    {selectedParticipant.phone || "Not provided"}
                  </strong>
                </div>

                <div>
                  <label>Registration ID</label>
                  <strong>
                    {selectedParticipant.registrationCode}
                  </strong>
                </div>
              </div>
            </div>

            <div className="participant-detail-section">
              <h3>Event Information</h3>

              <div className="participant-detail-grid">
                <div>
                  <label>Event Name</label>
                  <strong>
                    {selectedParticipant.event?.name || "N/A"}
                  </strong>
                </div>

                <div>
                  <label>Ticket Category</label>
                  <strong>
                    {selectedParticipant.ticketCategory?.name || "N/A"}
                  </strong>
                </div>

                <div>
                  <label>Event Date</label>
                  <strong>
                    {selectedParticipant.event?.eventDate
                      ? formatDate(selectedParticipant.event.eventDate)
                      : "N/A"}
                  </strong>
                </div>

                <div>
                  <label>Event Mode</label>
                  <strong>
                    {selectedParticipant.event?.mode || "N/A"}
                  </strong>
                </div>

                <div>
                  <label>Venue</label>
                  <strong>
                    {selectedParticipant.event?.venue || "N/A"}
                  </strong>
                </div>

                <div>
                  <label>Registration Date</label>
                  <strong>
                    {formatDate(selectedParticipant.createdAt)}
                  </strong>
                </div>
              </div>
            </div>

            {selectedParticipant.answers &&
              Object.keys(selectedParticipant.answers).length > 0 && (

              <div className="participant-detail-section">
                <h3>Additional Registration Information</h3>

                <div className="participant-detail-grid">
                  {Object.entries(selectedParticipant.answers).map(
                    ([key, value]) => {

                      // Find the original field configuration using its ID
                      const field = selectedParticipant.event?.formConfig?.find(
                        (item) => item.id === key
                      );

                      // Convert array values into readable text
                      const displayValue = Array.isArray(value)
                        ? value.join(", ")
                        : String(value ?? "N/A");

                      return (
                        <div key={key}>
                          <label>{field?.label || key}</label>
                          <strong>{displayValue}</strong>
                        </div>
                      );
                    }
                  )}
                </div>
              </div>

            )}

            <div className="participant-modal-footer">
              <button
                onClick={() => setSelectedParticipant(null)}
              >
                Close
              </button>
            </div>

          </div>

        </div>

      )}

      {/* Page styling */}

      <style jsx>{`
        .participants-page {
          min-height: 100vh;
          background: #f5f7fb;
          padding: 36px 24px;
          color: #172033;
        }

        .participants-container {
          max-width: 1450px;
          margin: 0 auto;
        }

        .participants-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          margin-bottom: 28px;
        }

        .participants-eyebrow {
          color: #64748b;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1.5px;
        }

        .participants-header h1 {
          font-size: 32px;
          font-weight: 750;
          margin: 8px 0;
        }

        .participants-subtitle {
          color: #64748b;
          font-size: 14px;
        }

        .participants-export-btn {
          background: #2563eb;
          color: white;
          border: none;
          border-radius: 9px;
          padding: 12px 20px;
          font-weight: 600;
          cursor: pointer;
        }

        button:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .participants-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 18px;
          margin-bottom: 26px;
        }

        .participants-stat-card {
          display: flex;
          align-items: center;
          gap: 16px;
          background: white;
          padding: 22px;
          border: 1px solid #e8edf4;
          border-radius: 13px;
        }

        .participants-stat-card span {
          display: block;
          color: #64748b;
          font-size: 13px;
          margin-bottom: 7px;
        }

        .participants-stat-card strong {
          font-size: 26px;
        }

        .stat-icon {
          width: 45px;
          height: 45px;
          border-radius: 12px;
          display: grid;
          place-items: center;
          font-size: 23px;
        }

        .blue { background: #eaf1ff; color: #2563eb; }
        .purple { background: #f1eaff; color: #7c3aed; }
        .green { background: #e5f8ee; color: #159455; }

        .participants-content {
          background: white;
          border: 1px solid #e8edf4;
          border-radius: 14px;
          overflow: hidden;
        }

        .participants-toolbar {
          display: flex;
          gap: 12px;
          padding: 20px;
          border-bottom: 1px solid #edf0f5;
        }

        .participants-search-wrapper {
          display: flex;
          align-items: center;
          flex: 1;
          gap: 10px;
          border: 1px solid #dce3ed;
          border-radius: 9px;
          padding: 0 12px;
          min-width: 180px;
        }

        .participants-search-wrapper span {
          font-size: 22px;
          color: #64748b;
        }

        .participants-search-wrapper input {
          width: 100%;
          padding: 11px 0;
          border: none;
          outline: none;
          font-size: 13px;
          background: transparent;
          color: #172033;
        }

        .participants-event-filter {
          border: 1px solid #dce3ed;
          border-radius: 9px;
          padding: 10px;
          background: white;
          min-width: 180px;
          color: #334155;
        }

        .participants-toolbar {
            flex-wrap: wrap;
          }

          .participants-date-filter {
            min-width: 155px;
            padding: 10px 12px;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            background: #ffffff;
            color: #334155;
            font-size: 13px;
            outline: none;
          }

          .participants-date-filter:focus {
            border-color: #6366f1;
          }

          @media (max-width: 768px) {
            .participants-date-filter {
              width: 100%;
            }
          }

        .participants-refresh-btn {
          border: 1px solid #dce3ed;
          background: white;
          border-radius: 9px;
          padding: 10px 16px;
          cursor: pointer;
          color: #334155;
        }

        .participants-table-wrapper {
          width: 100%;
          overflow-x: auto;
        }

        .participants-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          white-space: nowrap;
        }

        .participants-table th {
          background: #f8fafc;
          padding: 15px 18px;
          color: #64748b;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .participants-table td {
          padding: 17px 18px;
          border-top: 1px solid #edf0f5;
          font-size: 13px;
          color: #475569;
        }

        .participants-table td strong {
          color: #1e293b;
        }

        .participant-name-cell {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .participant-avatar,
        .participant-detail-avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: #eaf1ff;
          color: #2563eb;
          display: grid;
          place-items: center;
          font-weight: 700;
        }

        .participant-contact span,
        .participant-contact small {
          display: block;
        }

        .participant-contact small {
          margin-top: 5px;
          color: #94a3b8;
        }

        .participant-ticket {
          display: inline-block;
          padding: 5px 10px;
          background: #f1f5f9;
          border-radius: 6px;
          color: #475569;
          font-size: 12px;
        }

        .registration-code {
          font-family: monospace;
          color: #64748b;
          font-size: 12px;
        }

        .participant-view-btn {
          background: #eff6ff;
          color: #2563eb;
          border: none;
          padding: 8px 12px;
          border-radius: 7px;
          font-weight: 600;
          cursor: pointer;
        }

        .participants-table-footer {
          padding: 15px 20px;
          border-top: 1px solid #edf0f5;
          color: #64748b;
          font-size: 12px;
        }

        .participants-message,
        .participants-empty,
        .participants-error {
          padding: 65px 20px;
          text-align: center;
          color: #64748b;
        }

        .participants-empty h2 {
          color: #1e293b;
          margin: 12px 0 8px;
        }

        .participants-empty p {
          font-size: 14px;
        }

        .empty-icon {
          font-size: 35px;
        }

        .participants-empty button,
        .participants-error button {
          margin-top: 16px;
          padding: 10px 16px;
          border: none;
          border-radius: 8px;
          background: #2563eb;
          color: white;
          cursor: pointer;
        }

        .participants-error {
          color: #dc2626;
        }

/* Header actions: Back to Dashboard + Export CSV */
.participants-header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

/* Back to Dashboard button */
.participants-header-actions .participants-back-link {
  margin-top: 0;
  font-size: 16px;
}

.participants-header-actions .participants-back-link a {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 12px 16px;
  border: 1px solid #d1d5db;
  border-radius: 9px;
  background: #ffffff;
  color: #374151;
  text-decoration: none;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  transition: background 0.2s ease, border-color 0.2s ease;
}

.participants-header-actions .participants-back-link a:hover {
  background: #f1f5f9;
  border-color: #94a3b8;
}

        .participant-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 23, 42, 0.55);
          z-index: 1000;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
          overflow-y: auto;
        }

        .participant-modal {
          background: white;
          width: 100%;
          max-width: 760px;
          max-height: 90vh;
          overflow-y: auto;
          border-radius: 15px;
          padding: 25px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.2);
        }

        .participant-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          border-bottom: 1px solid #edf0f5;
          padding-bottom: 18px;
        }

        .participant-modal-header p {
          font-size: 10px;
          letter-spacing: 1px;
          color: #64748b;
          font-weight: 700;
        }

        .participant-modal-header h2 {
          font-size: 21px;
          margin-top: 6px;
          color: #172033;
        }

        .participant-modal-close {
          border: none;
          background: #f1f5f9;
          width: 34px;
          height: 34px;
          border-radius: 8px;
          font-size: 23px;
          cursor: pointer;
          color: #475569;
        }

        .participant-detail-profile {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 22px 0;
        }

        .participant-detail-avatar {
          width: 50px;
          height: 50px;
          font-size: 20px;
        }

        .participant-detail-profile h3 {
          font-size: 17px;
          color: #172033;
        }

        .participant-detail-profile span {
          display: block;
          font-size: 12px;
          color: #64748b;
          margin-top: 5px;
        }

        .participant-detail-section {
          border-top: 1px solid #edf0f5;
          padding: 20px 0;
        }

        .participant-detail-section h3 {
          font-size: 14px;
          color: #172033;
          margin-bottom: 18px;
        }

        .participant-detail-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 20px;
        }

        .participant-detail-grid label {
          display: block;
          color: #94a3b8;
          font-size: 11px;
          margin-bottom: 6px;
        }

        .participant-detail-grid strong {
          color: #334155;
          font-size: 13px;
          overflow-wrap: anywhere;
        }

        .participant-modal-footer {
          display: flex;
          justify-content: flex-end;
          border-top: 1px solid #edf0f5;
          padding-top: 18px;
        }

        .participant-modal-footer button {
          background: #2563eb;
          color: white;
          border: none;
          border-radius: 8px;
          padding: 10px 22px;
          cursor: pointer;
        }

        @media (max-width: 768px) {
          .participants-page {
            padding: 22px 14px;
          }

          .participants-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .participants-stats {
            grid-template-columns: 1fr;
          }

          .participants-toolbar {
            flex-direction: column;
          }

          .participants-search-wrapper {
            min-height: 42px;
          }

          .participants-event-filter {
            width: 100%;
          }

          .participant-detail-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

    </main>
  );
}
