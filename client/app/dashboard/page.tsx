
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch, clearToken, getToken } from "../../lib/api";

type Organization = {
  id: string;
  name: string;
  email: string;
};

type EventItem = {
  id: string;
  name: string;
  slug: string;
  category: string;
  eventDate: string;
  status: "DRAFT" | "PUBLISHED" | "CANCELLED";
  mode: string;
  capacity: number;
  _count?: { registrations: number };
};

type Registration = {
  id: string;
  registrationCode: string;
  participantName: string;
  email: string;
  createdAt: string;
  event: { name: string };
  ticketCategory: { name: string };
};

type DashboardData = {
  totalEvents: number;
  activeEvents: number;
  totalRegistrations: number;
  events: EventItem[];
  recentRegistrations: Registration[];
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(value: string) {
  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function DashboardPage() {
  const router = useRouter();

  const [organization, setOrganization] = useState<Organization | null>(null);
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    if (!getToken()) {
      router.replace("/");
      return;
    }

    try {
      setError("");

      const [profile, dashboard] = await Promise.all([
        apiFetch<Organization>("/api/auth/me"),
        apiFetch<DashboardData>("/api/dashboard"),
      ]);

      setOrganization(profile);
      setData(dashboard);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to load dashboard";

      if (
        message.toLowerCase().includes("session") ||
        message.toLowerCase().includes("authentication") ||
        message.toLowerCase().includes("token")
      ) {
        clearToken();
        router.replace("/");
        return;
      }

      setError(message);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  function handleLogout() {
    clearToken();
    router.replace("/");
  }

  const initials = organization?.name
    ? organization.name
        .split(" ")
        .map((word) => word[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "EH";

  return (
    <main className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <Link href="/dashboard" className="dashboard-brand">
          <span className="dashboard-brand-icon">E</span>
          <span>EventHub</span>
        </Link>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="sidebar-nav">
          <Link href="/dashboard" className="sidebar-link active">
            <span>▦</span> Overview
          </Link>
          <Link href="/events" className="sidebar-link">
            <span>▣</span> My Events
          </Link>
          <Link href="/participants" className="sidebar-link">
            <span>♙</span> Participants
          </Link>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-label">ACCOUNT</div>
          <button className="sidebar-link logout-link" onClick={handleLogout}>
            <span>↪</span> Sign out
          </button>
          <div className="sidebar-help">
            <div className="help-icon">?</div>
            <div>
              <strong>Need help?</strong>
              <span>We're here for you.</span>
            </div>
          </div>
          <div className="sidebar-version">EVENTHUB · 1.0.0</div>
        </div>
      </aside>

      <section className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <div className="breadcrumb">Workspace / Overview</div>
            <h1>Dashboard</h1>
          </div>

          <div className="header-actions">
            <button
              className="icon-button"
              title="Refresh dashboard"
              onClick={loadDashboard}
            >
              ↻
            </button>
            <div className="header-profile">
              <div className="avatar">{initials}</div>
              <div className="profile-details">
                <strong>{organization?.name || "Organization"}</strong>
                <span>{organization?.email || "Loading profile..."}</span>
              </div>
            </div>
          </div>
        </header>

        <div className="dashboard-content">
          <div className="welcome-row">
            <div>
              <h2>
                Welcome back{organization?.name ? `, ${organization.name}` : ""}
                !
              </h2>
              <p>Here's what's happening with your events today.</p>
            </div>
            <Link href="/events/new" className="create-event-button">
              <span>＋</span> Create Event
            </Link>
          </div>

          {loading && (
            <div className="dashboard-message">Loading your dashboard...</div>
          )}

          {error && (
            <div className="dashboard-error">
              {error}
              <button onClick={loadDashboard}>Try again</button>
            </div>
          )}

          {!loading && data && (
            <>
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-card-top">
                    <span>Total Events</span>
                    <span className="stat-icon purple">▣</span>
                  </div>
                  <strong>{data.totalEvents}</strong>
                  <span className="stat-description">
                    Events created by your organization
                  </span>
                </div>

                <div className="stat-card">
                  <div className="stat-card-top">
                    <span>Published Events</span>
                    <span className="stat-icon green">↗</span>
                  </div>
                  <strong>{data.activeEvents}</strong>
                  <span className="stat-description">
                    Events currently published
                  </span>
                </div>

                <div className="stat-card">
                  <div className="stat-card-top">
                    <span>Total Registrations</span>
                    <span className="stat-icon orange">♙</span>
                  </div>
                  <strong>{data.totalRegistrations}</strong>
                  <span className="stat-description">
                    Registrations across all events
                  </span>
                </div>
              </div>

              <div className="dashboard-columns">
                <section className="dashboard-card events-card">
                  <div className="card-heading">
                    <div>
                      <h3>Recent Events</h3>
                      <p>Keep track of your latest events.</p>
                    </div>
                    <Link href="/events">View all →</Link>
                  </div>

                  {data.events.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-icon">▣</div>
                      <strong>No events yet</strong>
                      <p>Create your first event to get started.</p>
                      <Link href="/events/new">Create your first event →</Link>
                    </div>
                  ) : (
                    <div className="event-list">
                      {data.events.slice(0, 5).map((event) => (
                        <div className="event-row" key={event.id}>
                          <div className="event-date-icon">
                            <span>{new Date(event.eventDate).toLocaleDateString("en-IN", { month: "short" })}</span>
                            <strong>{new Date(event.eventDate).getDate()}</strong>
                          </div>
                          <div className="event-info">
                            <strong>{event.name}</strong>
                            <span>
                              {event.category} · {event.mode}
                            </span>
                          </div>
                          <span
                            className={`status-pill ${event.status.toLowerCase()}`}
                          >
                            {event.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                <section className="dashboard-card registrations-card">
                  <div className="card-heading">
                    <div>
                      <h3>Recent Registrations</h3>
                      <p>Latest attendee activity.</p>
                    </div>
                    <Link href="/participants">View all →</Link>
                  </div>

                  {data.recentRegistrations.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-icon">♙</div>
                      <strong>No registrations yet</strong>
                      <p>Attendee registrations will appear here.</p>
                    </div>
                  ) : (
                    <div className="registration-list">
                      {data.recentRegistrations.map((registration) => (
                        <div
                          className="registration-row"
                          key={registration.id}
                        >
                          <div className="registration-avatar">
                            {registration.participantName
                              .charAt(0)
                              .toUpperCase()}
                          </div>
                          <div className="registration-info">
                            <strong>{registration.participantName}</strong>
                            <span>{registration.event.name}</span>
                          </div>
                          <span className="registration-time">
                            {formatDateTime(registration.createdAt)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
