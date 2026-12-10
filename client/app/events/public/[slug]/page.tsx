"use client";

import { Suspense,useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { API_URL } from "../../../../lib/api";

type SectionType =
  | "about"
  | "schedule"
  | "speakers"
  | "sponsors"
  | "venue"
  | "faqs"
  | "contact";

type SectionItem = {
  id: string;
  [key: string]: string;
};

type PageSection = {
  id: string;
  type: SectionType;
  title: string;
  enabled: boolean;
  content: string;
  items: SectionItem[];
};

type LandingPageConfig = {
  template: "modern" | "conference";
  heroTitle: string;
  heroDescription: string;
  heroImageUrl: string;
  highlights: string[];
  buttonText: string;
  primaryColor: string;
  backgroundColor: string;
  textColor: string;
  fontFamily: string;
  buttonRadius: string;
  sections: PageSection[];
};

type RegistrationField = {
  id: string;
  label: string;
  type:
    | "TEXT"
    | "TEXTAREA"
    | "EMAIL"
    | "PHONE"
    | "NUMBER"
    | "DROPDOWN"
    | "RADIO"
    | "CHECKBOX"
    | "DATE";
  required: boolean;
  placeholder?: string;
  options?: string[];
};

type TicketCategory = {
  id: string;
  name: string;
  quantity: number;
  remaining: number;
};

type PublicEvent = {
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
  status: string;
  registrationOpen: boolean;
  registrationStart?: string | null;
  registrationEnd?: string | null;
  capacity: number;
  remainingCapacity: number;
  pageConfig?: Partial<LandingPageConfig>;
  formConfig?: RegistrationField[];
  tickets: TicketCategory[];
  organization?: {
    name: string;
    logoUrl?: string | null;
  };
};

const defaultConfig: LandingPageConfig = {
  template: "modern",
  heroTitle: "",
  heroDescription: "",
  heroImageUrl: "",
  highlights: [],
  buttonText: "Register Now",
  primaryColor: "#2563eb",
  backgroundColor: "#ffffff",
  textColor: "#172033",
  fontFamily: "Inter",
  buttonRadius: "10px",
  sections: [],
};

const sectionIcons: Record<SectionType, string> = {
  about: "✦",
  schedule: "◷",
  speakers: "♙",
  sponsors: "◇",
  venue: "⌖",
  faqs: "?",
  contact: "✉",
};

const sectionNavLabels: Record<SectionType, string> = {
  about: "About",
  schedule: "Schedule",
  speakers: "Speakers",
  sponsors: "Sponsors",
  venue: "Venue",
  faqs: "FAQs",
  contact: "Contact",
};

function normalizeUrl(url?: string) {
  if (!url) return "";
  const value = url.trim();
  if (/^(https?:)?\/\//i.test(value) || /^(mailto:|tel:)/i.test(value)) {
    return value;
  }
  return `https://${value}`;
}

function PublicEventContent() {
  const params = useParams();
  const slug = params.slug as string;

  const [event, setEvent] = useState<PublicEvent | null>(null);
  const [config, setConfig] =
    useState<LandingPageConfig>(defaultConfig);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedTicket, setSelectedTicket] = useState("");
  const [participantName, setParticipantName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  // Dynamic registration form answers
const [customAnswers, setCustomAnswers] = useState<
  Record<string, string | boolean |string[]>
>({});

  const [submitting, setSubmitting] = useState(false);
  const [registrationError, setRegistrationError] = useState("");

  const [confirmation, setConfirmation] = useState<{
    registrationCode: string;
    participantName: string;
    eventName: string;
  } | null>(null);

  useEffect(() => {
    async function loadEvent() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/api/public/events/${encodeURIComponent(slug)}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to load event.");
        }

        setEvent(data);

        const saved = data.pageConfig || {};

        setConfig({
          ...defaultConfig,
          ...saved,
          heroTitle: saved.heroTitle || data.name,
          heroDescription:
            saved.heroDescription || data.description,
          heroImageUrl:
            saved.heroImageUrl || data.bannerUrl || "",
          highlights: Array.isArray(saved.highlights)
            ? saved.highlights
            : [],
          sections: Array.isArray(saved.sections)
            ? saved.sections
            : [],
        });

        const firstAvailable = data.tickets?.find(
          (ticket: TicketCategory) => ticket.remaining > 0
        );

        if (firstAvailable) {
          setSelectedTicket(firstAvailable.id);
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load this event."
        );
      } finally {
        setLoading(false);
      }
    }

    if (slug) loadEvent();
  }, [slug]);

  function formatDate(value: string) {
    if (!value) return "To be announced";

    return new Date(value).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  }

  function scrollToRegistration() {
    document.getElementById("registration")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  function handleCustomAnswerChange(
  fieldId: string,
  value: string | boolean | string[]
) {
  setCustomAnswers((previous) => ({
    ...previous,
    [fieldId]: value,
  }));
}
  async function submitRegistration(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (!event || !selectedTicket) {
      setRegistrationError("Please select an available ticket.");
      return;
    }

    try {
      setSubmitting(true);
      setRegistrationError("");

      const response = await fetch(
        `${API_URL}/api/public/events/${encodeURIComponent(
          event.slug
        )}/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ticketCategoryId: selectedTicket,
            participantName,
            email,
            phone,
            answers: customAnswers,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Registration could not be completed."
        );
      }

      setConfirmation(data);
    } catch (err) {
      setRegistrationError(
        err instanceof Error
          ? err.message
          : "Registration failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function renderSection(section: PageSection, index: number) {
    const items = section.items || [];
    const isAlt = index % 2 === 1;

    // Avoid showing the same text twice when "about" has no items.
    const showDescription =
      section.content &&
      !(section.type === "about" && items.length === 0);

    return (
      <section
        className={`content-section ${isAlt ? "alt" : ""}`}
        id={`sec-${section.id}`}
        key={section.id}
      >
        <div className="container">
          <div className="section-heading">
            <span className="section-icon">
              {sectionIcons[section.type]}
            </span>
            <div className="section-heading-text">
              <h2>{section.title}</h2>
              {showDescription && (
                <p className="section-description">
                  {section.content}
                </p>
              )}
            </div>
          </div>

          {section.type === "about" && (
            <div className="about-layout">
              <div className="about-main">
                {items.length > 0 ? (
                  items.map((item) => (
                    <p key={item.id}>{item.description}</p>
                  ))
                ) : (
                  <p>{section.content}</p>
                )}
              </div>

              <aside className="about-highlight">
                <h3>Be part of something special</h3>
                <p>
                  Join us for an engaging experience filled with
                  learning, networking and new opportunities.
                </p>
                <button
                  type="button"
                  onClick={scrollToRegistration}
                  style={{ borderRadius: config.buttonRadius }}
                >
                  Reserve your spot
                </button>
              </aside>
            </div>
          )}

          {section.type === "schedule" && (
            <div className="schedule-list">
              {items.map((item, index) => (
                <article className="schedule-item" key={item.id}>
                  <div className="schedule-marker">
                    <span>{index + 1}</span>
                  </div>

                  <div className="schedule-card">
                    <div className="schedule-time">
                      <span>◷</span>
                      {item.time || "Time to be announced"}
                      {item.date && (
                        <span className="schedule-date">
                          &nbsp;•&nbsp;{item.date}
                        </span>
                      )}
                    </div>

                    <h3>{item.title || "Event Session"}</h3>

                    {item.description && (
                      <p>{item.description}</p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}

          {section.type === "speakers" && (
            <div className="speaker-grid">
              {items.map((item) => (
                <article className="speaker-card" key={item.id}>
                  <div className="speaker-photo">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name || "Speaker"}
                      />
                    ) : (
                      <span>
                        {(item.name || "S").charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>

                  <div className="speaker-details">
                    <h3>{item.name || "Guest Speaker"}</h3>
                    <span className="speaker-role">
                      {item.role || "Speaker"}
                    </span>
                    {item.description && (
                      <p>{item.description}</p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}

          {section.type === "sponsors" && (
            <div className="sponsor-grid">
              {items.map((item) => (
                <article className="sponsor-card" key={item.id}>
                  <div className="sponsor-logo">
                    {item.logoUrl ? (
                      <img
                        src={item.logoUrl}
                        alt={item.name || "Sponsor"}
                      />
                    ) : (
                      <span>◇</span>
                    )}
                  </div>

                  <h3>{item.name || "Our Sponsor"}</h3>

                  {item.tier && (
                    <span className="sponsor-tier">{item.tier}</span>
                  )}

                  {item.website && (
                    <a
                      href={normalizeUrl(item.website)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Visit website
                    </a>
                  )}
                </article>
              ))}
            </div>
          )}

          {section.type === "venue" && (
            <div className="venue-layout">
              {items.map((item) => (
                <article className="venue-card" key={item.id}>
                  <div className="venue-icon">⌖</div>

                  <div className="venue-details">
                    <span className="venue-label">Event location</span>
                    <h3>
                      {item.location || event?.venue || "Event Venue"}
                    </h3>
                    <p>{item.address}</p>

                    {item.mapUrl && (
                      <a
                        href={normalizeUrl(item.mapUrl)}
                        target="_blank"
                        rel="noreferrer"
                        className="venue-link"
                        style={{ borderRadius: config.buttonRadius }}
                      >
                        Get directions
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}

          {section.type === "faqs" && (
            <div className="faq-grid">
              {items.map((item) => (
                <details className="faq-item" key={item.id}>
                  <summary>
                    <span>{item.question}</span>
                    <span className="faq-plus">+</span>
                  </summary>
                  <div className="faq-answer">{item.answer}</div>
                </details>
              ))}
            </div>
          )}

          {section.type === "contact" && (
            <div className="contact-grid">
              {items.map((item) => (
                <article className="contact-card" key={item.id}>
                  <div className="contact-icon">✉</div>

                  <h3>{item.organizer || "Event Organizer"}</h3>

                  {item.description && <p>{item.description}</p>}

                  {item.email && (
                    <a href={`mailto:${item.email}`}>{item.email}</a>
                  )}

                  {item.phone && (
                    <a href={`tel:${item.phone}`}>{item.phone}</a>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  if (loading) {
    return (
      <main className="state-page">
        <div className="loader" />
        <p>Loading event...</p>

        <style jsx>{`
          .state-page {
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 15px;
            padding: 20px;
            background: #f8fafc;
            color: #475569;
            font-family: Inter, system-ui, sans-serif;
          }
          .loader {
            width: 36px;
            height: 36px;
            border: 4px solid #dbeafe;
            border-top-color: #2563eb;
            border-radius: 50%;
            animation: spin 0.8s linear infinite;
          }
          @keyframes spin {
            to {
              transform: rotate(360deg);
            }
          }
        `}</style>
      </main>
    );
  }

  if (error || !event) {
    return (
      <main className="state-page">
        <div className="state-card">
          <h1>Event unavailable</h1>
          <p>{error || "This event could not be found."}</p>
          <a href="/">Back to EventHub</a>
        </div>

        <style jsx>{`
          .state-page {
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            background: #f8fafc;
            color: #172033;
            font-family: Inter, system-ui, sans-serif;
          }
          .state-card {
            max-width: 440px;
            padding: 38px;
            background: #fff;
            border: 1px solid #e2e8f0;
            border-radius: 16px;
            text-align: center;
            box-shadow: 0 12px 40px rgba(15, 23, 42, 0.06);
          }
          .state-card h1 {
            margin: 0 0 10px;
            font-size: 24px;
          }
          .state-card p {
            margin: 0 0 20px;
            color: #64748b;
            line-height: 1.7;
          }
          .state-card a {
            color: #2563eb;
            font-weight: 600;
            text-decoration: none;
          }
        `}</style>
      </main>
    );
  }

  const registrationAvailable =
    event.registrationOpen &&
    event.remainingCapacity > 0 &&
    event.tickets.some((ticket) => ticket.remaining > 0);

  const visibleSections = config.sections.filter(
    (section) => section.enabled
  );

  const visibleHighlights = config.highlights.filter((item) =>
    item.trim()
  );

  const fontStack = `${config.fontFamily}, Inter, system-ui, -apple-system, "Segoe UI", sans-serif`;

  const themeVars = {
    "--primary": config.primaryColor,
    "--bg": config.backgroundColor,
    "--text": config.textColor,
    "--radius": config.buttonRadius,
  } as React.CSSProperties;

  return (
    <main
      className={`public-page ${config.template}`}
      style={{
        ...themeVars,
        backgroundColor: config.backgroundColor,
        color: config.textColor,
        fontFamily: fontStack,
      }}
    >
      {/* HEADER */}
      <header className="site-header">
        <div className="header-inner">
          <a href="#" className="brand">
            {event.organization?.logoUrl ? (
              <img
                src={event.organization.logoUrl}
                alt={event.organization.name || "Organizer"}
              />
            ) : (
              <span className="brand-mark">E</span>
            )}
            <span className="brand-name">
              {event.organization?.name || "EventHub"}
            </span>
          </a>

          <nav className="header-nav">
            {visibleSections.map((section) => (
              <a key={section.id} href={`#sec-${section.id}`}>
                {sectionNavLabels[section.type]}
              </a>
            ))}
          </nav>

          <button
            type="button"
            className="header-register"
            onClick={scrollToRegistration}
            style={{ borderRadius: config.buttonRadius }}
          >
            {config.buttonText || "Register Now"}
          </button>
        </div>
      </header>

      {/* HERO */}
      <section className="hero">
        {config.heroImageUrl && (
          <img
            src={config.heroImageUrl}
            alt={event.name}
            className="hero-background"
          />
        )}

        <div className="hero-overlay" />

        <div className="hero-content">
          <span className="category-label">{event.category}</span>

          <h1>{config.heroTitle || event.name}</h1>

          <p className="hero-description">
            {config.heroDescription || event.description}
          </p>

          <div className="hero-meta">
            <span>📅 {formatDate(event.eventDate)}</span>
            <span>📍 {event.venue || event.mode}</span>
          </div>

          <button
            type="button"
            className="primary-button"
            onClick={scrollToRegistration}
            style={{ borderRadius: config.buttonRadius }}
          >
            {config.buttonText || "Register Now"}
          </button>
        </div>
      </section>

      {/* KEY FACTS (overlaps hero) */}
      <div className="facts-wrap">
        <section className="event-facts">
          <div className="fact-item">
            <span className="fact-icon">▣</span>
            <div>
              <span className="fact-label">Date</span>
              <strong>{formatDate(event.eventDate)}</strong>
            </div>
          </div>

          <div className="fact-item">
            <span className="fact-icon">◷</span>
            <div>
              <span className="fact-label">Time</span>
              <strong>
                {event.startTime || "To be announced"}
                {event.endTime ? ` – ${event.endTime}` : ""}
              </strong>
            </div>
          </div>

          <div className="fact-item">
            <span className="fact-icon">◎</span>
            <div>
              <span className="fact-label">Mode</span>
              <strong>{event.mode}</strong>
            </div>
          </div>

          <div className="fact-item">
            <span className="fact-icon">⌖</span>
            <div>
              <span className="fact-label">Venue</span>
              <strong>{event.venue || "To be announced"}</strong>
            </div>
          </div>
        </section>
      </div>

      {visibleHighlights.length > 0 && (
        <section className="highlights">
          {visibleHighlights.map((item, index) => (
            <div className="highlight-item" key={`${item}-${index}`}>
              <span className="highlight-dot">✦</span>
              {item}
            </div>
          ))}
        </section>
      )}

      {/* CONTENT SECTIONS */}
      <div className="sections-wrap">
        {visibleSections.map(renderSection)}
      </div>

      {/* REGISTRATION */}
      <section className="registration-section" id="registration">
        <div className="container registration-grid">
          <div className="registration-info">
            <span className="category-label light">Join us</span>

            <h2>Secure your spot</h2>
            <p>
              Register for {event.name} and be part of this
              experience.
            </p>

            <ul className="registration-points">
              <li>
                <span>▣</span>
                {formatDate(event.eventDate)}
              </li>
              <li>
                <span>⌖</span>
                {event.venue || event.mode}
              </li>
              <li>
                <span>◎</span>
                {event.remainingCapacity} seats remaining
              </li>
            </ul>
          </div>

          <div className="registration-panel">
            {confirmation ? (
              <div className="confirmation-card">
                <div className="success-icon">✓</div>
                <h2>Registration successful</h2>
                <p>
                  Thank you, {confirmation.participantName}. Your
                  registration for {confirmation.eventName} has been
                  confirmed.
                </p>

                <div className="registration-code">
                  <span>Your Registration ID</span>
                  <strong>{confirmation.registrationCode}</strong>
                </div>

                <p className="confirmation-note">
                  Please save your registration ID for future
                  reference.
                </p>
              </div>
            ) : registrationAvailable ? (
              <form
                className="registration-form"
                onSubmit={submitRegistration}
              >
                <div className="form-top">
                  <h3>Registration details</h3>
                  <p>Complete the information below to register.</p>
                </div>

                <label>
                  Ticket category
                  <select
                    value={selectedTicket}
                    onChange={(e) => setSelectedTicket(e.target.value)}
                    required
                  >
                    {event.tickets.map((ticket) => (
                      <option
                        key={ticket.id}
                        value={ticket.id}
                        disabled={ticket.remaining <= 0}
                      >
                        {ticket.name} —{" "}
                        {ticket.remaining > 0
                          ? `${ticket.remaining} available`
                          : "Sold out"}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Full name
                  <input
                    type="text"
                    value={participantName}
                    onChange={(e) => setParticipantName(e.target.value)}
                    placeholder="Enter your full name"
                    minLength={2}
                    required
                  />
                </label>

                <label>
                  Email address
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                  />
                </label>

                <label>
                  Phone number
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 9876543210"
                  />
                </label>


                {/* DYNAMIC REGISTRATION FORM FIELDS */}
                
                {(event.formConfig || []).map((field) => (
                  <label key={field.id}>
                    {field.label}
                    {field.required && (
                      <span style={{ color: "#dc2626" }}> *</span>
                    )}

                    {field.type === "TEXT" && (
                      <input
                        type="text"
                        value={String(customAnswers[field.id] ?? "")}
                        placeholder={field.placeholder || `Enter ${field.label}`}
                        required={field.required}
                        onChange={(e) =>
                          handleCustomAnswerChange(field.id, e.target.value)
                        }
                      />
                    )}

                    {field.type === "EMAIL" && (
                      <input
                        type="email"
                        value={String(customAnswers[field.id] ?? "")}
                        placeholder={field.placeholder || "Enter your email"}
                        required={field.required}
                        onChange={(e) =>
                          handleCustomAnswerChange(field.id, e.target.value)
                        }
                      />
                    )}

                    {field.type === "PHONE" && (
                      <input
                        type="tel"
                        value={String(customAnswers[field.id] ?? "")}
                        placeholder={field.placeholder || "Enter phone number"}
                        required={field.required}
                        onChange={(e) =>
                          handleCustomAnswerChange(field.id, e.target.value)
                        }
                      />
                    )}

                    {field.type === "NUMBER" && (
                      <input
                        type="number"
                        value={String(customAnswers[field.id] ?? "")}
                        placeholder={field.placeholder || "Enter a number"}
                        required={field.required}
                        onChange={(e) =>
                          handleCustomAnswerChange(field.id, e.target.value)
                        }
                      />
                    )}

                    {field.type === "DATE" && (
                      <input
                        type="date"
                        value={String(customAnswers[field.id] ?? "")}
                        required={field.required}
                        onChange={(e) =>
                          handleCustomAnswerChange(field.id, e.target.value)
                        }
                      />
                    )}

                    {field.type === "TEXTAREA" && (
                      <textarea
                        value={String(customAnswers[field.id] ?? "")}
                        placeholder={field.placeholder || `Enter ${field.label}`}
                        required={field.required}
                        rows={4}
                        onChange={(e) =>
                          handleCustomAnswerChange(field.id, e.target.value)
                        }
                      />
                    )}

                    {field.type === "DROPDOWN" && (
                      <select
                        value={String(customAnswers[field.id] ?? "")}
                        required={field.required}
                        onChange={(e) =>
                          handleCustomAnswerChange(field.id, e.target.value)
                        }
                      >
                        <option value="">Select {field.label}</option>

                        {(field.options || []).map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    )}

                    {field.type === "RADIO" && (
                      <div className="custom-radio-group">
                        {(field.options || []).map((option) => (
                          <label className="custom-choice" key={option}>
                            <input
                              type="radio"
                              name={`custom-${field.id}`}
                              value={option}
                              checked={customAnswers[field.id] === option}
                              required={
                                field.required &&
                                !customAnswers[field.id]
                              }
                              onChange={(e) =>
                                handleCustomAnswerChange(field.id, e.target.value)
                              }
                            />
                            <span>{option}</span>
                          </label>
                        ))}
                      </div>
                    )}

                    {field.type === "CHECKBOX" && (
                      <div className="custom-checkbox-group">
                        {(field.options || []).map((option) => {
                          const selectedValues = Array.isArray(
                            customAnswers[field.id]
                          )
                            ? (customAnswers[field.id] as unknown as string[])
                            : [];

                          return (
                            <label className="custom-choice" key={option}>
                              <input
                                type="checkbox"
                                value={option}
                                checked={selectedValues.includes(option)}
                                onChange={(e) => {
                                  const updatedValues = e.target.checked
                                    ? [...selectedValues, option]
                                    : selectedValues.filter(
                                        (value) => value !== option
                                      );

                                  handleCustomAnswerChange(
                                    field.id,
                                    updatedValues
                                  );
                                }}
                              />
                              <span>{option}</span>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </label>
                ))}


                {registrationError && (
                  <div className="form-error">{registrationError}</div>
                )}

                <button
                  type="submit"
                  className="primary-button submit-button"
                  disabled={submitting || !selectedTicket}
                  style={{ borderRadius: config.buttonRadius }}
                >
                  {submitting ? "Submitting..." : "Complete registration"}
                </button>

                <p className="form-note">
                  Your registration details will be shared with the
                  event organizer.
                </p>
              </form>
            ) : (
              <div className="closed-registration">
                <h3>Registration is currently unavailable</h3>
                <p>
                  Registration may be closed or all available tickets
                  may have been reserved.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="site-footer">
        <div className="footer-content">
          <div className="footer-brand">
            <span className="brand-mark">E</span>
            <strong>{event.name}</strong>
          </div>

          <p>
            Organized by{" "}
            {event.organization?.name ||
              event.organizerName ||
              "Event Organizer"}
          </p>

          {event.contactEmail && (
            <a href={`mailto:${event.contactEmail}`}>
              {event.contactEmail}
            </a>
          )}

          <div className="footer-divider" />
          <p className="copyright">Powered by EventHub</p>
        </div>
      </footer>

      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Poppins:wght@400;500;600;700;800&family=Montserrat:wght@400;500;600;700;800&family=Roboto:wght@400;500;700;900&family=DM+Sans:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Playfair+Display:wght@500;600;700;800&display=swap");

        html {
          scroll-behavior: smooth;
        }
      `}</style>

      <style jsx global>{`.public-page * {
          box-sizing: border-box;
        }
.public-page {
          
          --surface: color-mix(in srgb, var(--bg) 100%, white);
          --alt: color-mix(in srgb, var(--primary) 5%, var(--bg));
          --tint: color-mix(in srgb, var(--primary) 12%, var(--bg));
          --border: color-mix(in srgb, var(--text) 10%, var(--bg));
          --muted: color-mix(in srgb, var(--text) 68%, var(--bg));
          --primary-dark: color-mix(in srgb, var(--primary) 70%, black);
          --shadow: 0 1px 2px rgba(16, 24, 40, 0.04),
            0 8px 24px rgba(16, 24, 40, 0.06);

          min-height: 100vh;
          overflow-x: hidden;
          line-height: 1.6;
          -webkit-font-smoothing: antialiased;
        }
.public-page h1,
.public-page h2,
.public-page h3 {
          letter-spacing: -0.02em;
        }
.public-page .container {
          width: 100%;
          max-width: 1140px;
          margin: 0 auto;
          padding: 0 28px;
        }
.public-page .site-header {
          position: sticky;
          top: 0;
          z-index: 50;
          background: color-mix(in srgb, var(--bg) 88%, transparent);
          backdrop-filter: saturate(180%) blur(14px);
          -webkit-backdrop-filter: saturate(180%) blur(14px);
          border-bottom: 1px solid var(--border);
        }
.public-page .header-inner {
          max-width: 1240px;
          min-height: 68px;
          margin: 0 auto;
          padding: 10px 28px;
          display: flex;
          align-items: center;
          gap: 28px;
        }
.public-page .brand {
          display: flex;
          align-items: center;
          gap: 11px;
          color: var(--text);
          font-weight: 700;
          text-decoration: none;
        }
.public-page .brand img {
          width: 38px;
          height: 38px;
          object-fit: contain;
          border-radius: 10px;
        }
.public-page .brand-mark {
          width: 38px;
          height: 38px;
          display: grid;
          place-items: center;
          border-radius: 10px;
          background: var(--primary);
          color: #fff;
          font-size: 18px;
          font-weight: 800;
        }
.public-page .brand-name {
          font-size: 16px;
        }
.public-page .header-nav {
          flex: 1;
          display: flex;
          justify-content: center;
          gap: 4px;
        }
.public-page .header-nav a {
          padding: 8px 14px;
          border-radius: 8px;
          color: var(--muted);
          font-size: 14px;
          font-weight: 550;
          text-decoration: none;
          transition: background 0.2s, color 0.2s;
        }
.public-page .header-nav a:hover {
          background: var(--tint);
          color: var(--primary);
        }
.public-page .header-register,
.public-page .primary-button {
          border: none;
          background: var(--primary);
          color: #fff;
          font: inherit;
          font-weight: 650;
          cursor: pointer;
          transition: filter 0.2s, transform 0.2s;
        }
.public-page .header-register {
          margin-left: auto;
          padding: 11px 22px;
          font-size: 14px;
          white-space: nowrap;
        }
.public-page .header-register:hover,
.public-page .primary-button:hover:not(:disabled) {
          filter: brightness(1.08);
        }
.public-page .header-register:focus-visible,
.public-page .primary-button:focus-visible {
          outline: 3px solid color-mix(in srgb, var(--primary) 40%, white);
          outline-offset: 2px;
        }
.public-page .hero {
          position: relative;
          min-height: 560px;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 96px 7% 150px;
          text-align: center;
          color: #fff;
          background: #0f172a;
          overflow: hidden;
        }
.public-page .hero-background {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          opacity: 0.4;
        }
.public-page .hero-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(
              180deg,
              rgba(8, 15, 32, 0.55),
              rgba(8, 15, 32, 0.9)
            ),
            linear-gradient(
              135deg,
              color-mix(in srgb, var(--primary) 45%, transparent),
              transparent 60%
            );
        }
.public-page .hero-content {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 860px;
        }
.public-page .category-label {
          display: inline-block;
          padding: 7px 16px;
          border-radius: 999px;
          background: var(--primary);
          color: #fff;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.04em;
        }
.public-page .category-label.light {
          background: rgba(255, 255, 255, 0.16);
          border: 1px solid rgba(255, 255, 255, 0.28);
        }
.public-page .hero h1 {
          margin: 24px 0 18px;
          font-size: clamp(36px, 5.4vw, 64px);
          line-height: 1.08;
          font-weight: 800;
          letter-spacing: -0.035em;
          text-wrap: balance;
        }
.public-page .hero-description {
          max-width: 680px;
          margin: 0 auto;
          font-size: 18px;
          line-height: 1.75;
          color: #dbe4f0;
        }
.public-page .hero-meta {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 12px;
          margin: 30px 0 6px;
        }
.public-page .hero-meta span {
          padding: 9px 18px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
          backdrop-filter: blur(8px);
          font-size: 14px;
          font-weight: 550;
        }
.public-page .primary-button {
          margin-top: 26px;
          min-width: 190px;
          padding: 15px 30px;
          font-size: 15px;
          box-shadow: 0 10px 24px
            color-mix(in srgb, var(--primary) 40%, transparent);
        }
.public-page .facts-wrap {
          position: relative;
          z-index: 2;
          max-width: 1140px;
          margin: -70px auto 0;
          padding: 0 28px;
        }
.public-page .event-facts {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 18px;
          box-shadow: 0 20px 50px rgba(16, 24, 40, 0.12);
          overflow: hidden;
        }
.public-page .fact-item {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 26px 24px;
          border-right: 1px solid var(--border);
        }
.public-page .fact-item:last-child {
          border-right: none;
        }
.public-page .fact-icon {
          width: 44px;
          height: 44px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 12px;
          background: var(--tint);
          color: var(--primary);
          font-size: 19px;
        }
.public-page .fact-item div {
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 3px;
        }
.public-page .fact-label {
          color: var(--muted);
          font-size: 12.5px;
          font-weight: 550;
        }
.public-page .fact-item strong {
          font-size: 15px;
          font-weight: 700;
          overflow-wrap: anywhere;
        }
.public-page .highlights {
          max-width: 1140px;
          margin: 0 auto;
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 12px;
          padding: 44px 28px 8px;
        }
.public-page .highlight-item {
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 10px 18px;
          border: 1px solid var(--border);
          border-radius: 999px;
          background: var(--surface);
          color: var(--text);
          font-size: 14px;
          font-weight: 600;
        }
.public-page .highlight-dot {
          color: var(--primary);
          font-size: 12px;
        }
.public-page .sections-wrap {
          margin-top: 40px;
        }
.public-page .content-section {
          padding: 84px 0;
          background: var(--bg);
          scroll-margin-top: 68px;
        }
.public-page .content-section.alt {
          background: var(--alt);
          border-top: 1px solid var(--border);
          border-bottom: 1px solid var(--border);
        }
.public-page .section-heading {
          display: flex;
          align-items: flex-start;
          gap: 16px;
          margin-bottom: 40px;
          padding-bottom: 22px;
          border-bottom: 1px solid var(--border);
        }
.public-page .section-icon {
          width: 46px;
          height: 46px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 13px;
          background: var(--primary);
          color: #fff;
          font-size: 20px;
          box-shadow: 0 8px 18px
            color-mix(in srgb, var(--primary) 32%, transparent);
        }
.public-page .section-heading h2 {
          margin: 0;
          font-size: clamp(26px, 3vw, 36px);
          font-weight: 800;
          line-height: 1.2;
        }
.public-page .section-description {
          max-width: 680px;
          margin: 8px 0 0;
          color: var(--muted);
          font-size: 16px;
          line-height: 1.7;
        }
.public-page .about-layout {
          display: grid;
          grid-template-columns: 1.7fr 1fr;
          gap: 28px;
          align-items: stretch;
        }
.public-page .about-main {
          padding: 32px 34px;
          border: 1px solid var(--border);
          border-radius: 18px;
          background: var(--surface);
          box-shadow: var(--shadow);
          color: var(--muted);
          font-size: 16px;
          line-height: 1.85;
        }
.public-page .about-main p {
          margin: 0 0 14px;
        }
.public-page .about-main p:last-child {
          margin-bottom: 0;
        }
.public-page .about-highlight {
          padding: 32px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: flex-start;
          border-radius: 18px;
          background: linear-gradient(
            145deg,
            var(--primary),
            var(--primary-dark)
          );
          color: #fff;
        }
.public-page .about-highlight h3 {
          margin: 0 0 12px;
          font-size: 22px;
          line-height: 1.3;
        }
.public-page .about-highlight p {
          margin: 0;
          color: rgba(255, 255, 255, 0.85);
          font-size: 15px;
          line-height: 1.75;
        }
.public-page .about-highlight button {
          margin-top: 22px;
          padding: 12px 22px;
          border: 0;
          background: #fff;
          color: var(--primary-dark);
          font: inherit;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
        }
.public-page .schedule-list {
          max-width: 860px;
          display: grid;
          gap: 18px;
        }
.public-page .schedule-item {
          display: grid;
          grid-template-columns: 44px 1fr;
          gap: 20px;
        }
.public-page .schedule-marker {
          position: relative;
          display: flex;
          justify-content: center;
        }
.public-page .schedule-marker::after {
          content: "";
          position: absolute;
          top: 48px;
          bottom: -22px;
          width: 2px;
          background: var(--border);
        }
.public-page .schedule-item:last-child .schedule-marker::after {
          display: none;
        }
.public-page .schedule-marker span {
          width: 40px;
          height: 40px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: var(--primary);
          color: #fff;
          font-size: 14px;
          font-weight: 700;
          box-shadow: 0 0 0 6px var(--tint);
        }
.public-page .schedule-card {
          padding: 22px 26px;
          border: 1px solid var(--border);
          border-radius: 16px;
          background: var(--surface);
          box-shadow: var(--shadow);
        }
.public-page .schedule-time {
          display: inline-flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 6px;
          margin-bottom: 12px;
          padding: 5px 12px;
          border-radius: 999px;
          background: var(--tint);
          color: var(--primary);
          font-size: 13px;
          font-weight: 650;
        }
.public-page .schedule-date {
          color: var(--muted);
          font-weight: 500;
        }
.public-page .schedule-card h3 {
          margin: 0 0 6px;
          font-size: 19px;
          font-weight: 700;
        }
.public-page .schedule-card p {
          margin: 0;
          color: var(--muted);
          font-size: 15px;
          line-height: 1.7;
        }
.public-page .speaker-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(330px, 1fr));
          gap: 20px;
        }
.public-page .speaker-card {
          display: flex;
          align-items: flex-start;
          gap: 20px;
          padding: 20px;
          border: 1px solid var(--border);
          border-radius: 16px;
          background: var(--surface);
          box-shadow: var(--shadow);
        }
.public-page .speaker-photo {
          width: 92px;
          height: 118px;
          flex: 0 0 92px;
          overflow: hidden;
          border-radius: 10px;
          border: 1px solid var(--border);
          background: linear-gradient(
            145deg,
            var(--tint),
            color-mix(in srgb, var(--primary) 22%, var(--bg))
          );
          display: grid;
          place-items: center;
          color: var(--primary);
          font-size: 32px;
          font-weight: 800;
        }
.public-page .speaker-photo img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center top;
        }
.public-page .speaker-details {
          min-width: 0;
          padding-top: 2px;
        }
.public-page .speaker-details h3 {
          margin: 0 0 6px;
          font-size: 18px;
          font-weight: 700;
        }
.public-page .speaker-role {
          display: inline-block;
          padding: 3px 10px;
          border-radius: 999px;
          background: var(--tint);
          color: var(--primary);
          font-size: 12.5px;
          font-weight: 650;
        }
.public-page .speaker-details p {
          margin: 10px 0 0;
          color: var(--muted);
          font-size: 14px;
          line-height: 1.65;
        }
.public-page .sponsor-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
          gap: 20px;
        }
.public-page .sponsor-card {
          min-height: 200px;
          padding: 24px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          border: 1px solid var(--border);
          border-radius: 16px;
          background: var(--surface);
          box-shadow: var(--shadow);
        }
.public-page .sponsor-logo {
          width: 100%;
          height: 80px;
          display: grid;
          place-items: center;
          margin-bottom: 14px;
          overflow: hidden;
        }
.public-page .sponsor-logo img {
          max-width: 150px;
          max-height: 70px;
          width: auto;
          height: auto;
          object-fit: contain;
        }
.public-page .sponsor-logo span {
          font-size: 34px;
          color: var(--muted);
        }
.public-page .sponsor-card h3 {
          margin: 0;
          font-size: 16px;
          font-weight: 700;
        }
.public-page .sponsor-tier {
          margin-top: 8px;
          padding: 3px 12px;
          border-radius: 999px;
          background: var(--tint);
          color: var(--primary);
          font-size: 12px;
          font-weight: 650;
        }
.public-page .sponsor-card a {
          margin-top: 12px;
          color: var(--primary);
          font-size: 13px;
          font-weight: 650;
          text-decoration: none;
        }
.public-page .sponsor-card a:hover {
          text-decoration: underline;
        }
.public-page .venue-layout {
          display: grid;
          gap: 18px;
        }
.public-page .venue-card {
          display: flex;
          align-items: flex-start;
          gap: 24px;
          padding: 30px;
          border: 1px solid var(--border);
          border-radius: 18px;
          background: var(--surface);
          box-shadow: var(--shadow);
        }
.public-page .venue-icon {
          width: 60px;
          height: 60px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 16px;
          background: var(--tint);
          color: var(--primary);
          font-size: 28px;
        }
.public-page .venue-label {
          color: var(--muted);
          font-size: 13px;
          font-weight: 600;
        }
.public-page .venue-details h3 {
          margin: 4px 0 8px;
          font-size: 22px;
          font-weight: 700;
        }
.public-page .venue-details p {
          margin: 0;
          color: var(--muted);
          font-size: 15px;
          line-height: 1.7;
        }
.public-page .venue-link {
          display: inline-block;
          margin-top: 16px;
          padding: 10px 20px;
          background: var(--primary);
          color: #fff;
          font-size: 14px;
          font-weight: 650;
          text-decoration: none;
        }
.public-page .venue-link:hover {
          filter: brightness(1.08);
        }
.public-page .faq-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
          align-items: start;
        }
.public-page .faq-item {
          border: 1px solid var(--border);
          border-radius: 14px;
          background: var(--surface);
          box-shadow: var(--shadow);
        }
.public-page .faq-item summary {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          padding: 18px 22px;
          cursor: pointer;
          list-style: none;
          font-size: 15px;
          font-weight: 650;
        }
.public-page .faq-item summary::-webkit-details-marker {
          display: none;
        }
.public-page .faq-item[open] summary {
          color: var(--primary);
        }
.public-page .faq-plus {
          width: 28px;
          height: 28px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: var(--tint);
          color: var(--primary);
          font-size: 18px;
          line-height: 1;
          transition: transform 0.2s;
        }
.public-page .faq-item[open] .faq-plus {
          transform: rotate(45deg);
        }
.public-page .faq-answer {
          padding: 0 22px 20px;
          color: var(--muted);
          font-size: 14.5px;
          line-height: 1.8;
        }
.public-page .contact-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
        }
.public-page .contact-card {
          padding: 28px;
          border: 1px solid var(--border);
          border-radius: 16px;
          background: var(--surface);
          box-shadow: var(--shadow);
        }
.public-page .contact-icon {
          width: 46px;
          height: 46px;
          display: grid;
          place-items: center;
          margin-bottom: 16px;
          border-radius: 12px;
          background: var(--tint);
          color: var(--primary);
          font-size: 20px;
        }
.public-page .contact-card h3 {
          margin: 0 0 8px;
          font-size: 18px;
          font-weight: 700;
        }
.public-page .contact-card p {
          margin: 0 0 4px;
          color: var(--muted);
          font-size: 14px;
          line-height: 1.7;
        }
.public-page .contact-card a {
          display: block;
          margin-top: 8px;
          color: var(--primary);
          font-size: 14px;
          font-weight: 600;
          overflow-wrap: anywhere;
          text-decoration: none;
        }
.public-page .contact-card a:hover {
          text-decoration: underline;
        }
.public-page .registration-section {
          padding: 96px 0;
          scroll-margin-top: 68px;
          background: linear-gradient(
            135deg,
            var(--primary-dark),
            color-mix(in srgb, var(--primary) 45%, black)
          );
          color: #fff;
        }
.public-page .registration-grid {
          display: grid;
          grid-template-columns: 1fr 1.05fr;
          gap: 56px;
          align-items: center;
        }
.public-page .registration-info h2 {
          margin: 20px 0 14px;
          font-size: clamp(30px, 3.6vw, 44px);
          font-weight: 800;
          line-height: 1.15;
        }
.public-page .registration-info > p {
          max-width: 440px;
          margin: 0;
          color: rgba(255, 255, 255, 0.82);
          font-size: 17px;
          line-height: 1.75;
        }
.public-page .registration-points {
          margin: 30px 0 0;
          padding: 0;
          list-style: none;
          display: grid;
          gap: 14px;
        }
.public-page .registration-points li {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 15px;
          font-weight: 550;
        }
.public-page .registration-points li span {
          width: 34px;
          height: 34px;
          display: grid;
          place-items: center;
          border-radius: 10px;
          background: rgba(255, 255, 255, 0.14);
          font-size: 16px;
        }
.public-page .registration-panel {
          width: 100%;
        }
.public-page .registration-form,
.public-page .confirmation-card,
.public-page .closed-registration {
          width: 100%;
          max-width: 540px;
          margin-left: auto;
          padding: 34px;
          border-radius: 20px;
          background: #fff;
          color: #172033;
          box-shadow: 0 30px 70px rgba(0, 0, 0, 0.3);
        }
.public-page .registration-form {
          display: grid;
          gap: 18px;
        }
.public-page .form-top {
          padding-bottom: 16px;
          border-bottom: 1px solid #edf0f5;
        }
.public-page .form-top h3 {
          margin: 0 0 4px;
          font-size: 20px;
          font-weight: 750;
        }
.public-page .form-top p {
          margin: 0;
          color: #64748b;
          font-size: 14px;
        }
.public-page .registration-form label {
          display: grid;
          gap: 8px;
          font-size: 14px;
          font-weight: 650;
        }
.public-page .registration-form input,
.public-page .registration-form select {
          width: 100%;
          min-height: 48px;
          padding: 11px 14px;
          border: 1px solid #d5dce8;
          border-radius: 10px;
          background: #fff;
          color: #172033;
          font: inherit;
          font-weight: 450;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
.public-page .registration-form input::placeholder {
          color: #9aa6b8;
        }
.public-page .registration-form input:focus,
.public-page .registration-form select:focus {
          outline: none;
          border-color: var(--primary);
          box-shadow: 0 0 0 4px
            color-mix(in srgb, var(--primary) 18%, transparent);
        }
.public-page .submit-button {
          width: 100%;
          margin-top: 4px;
        }
.public-page .primary-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
.public-page .form-note,
.public-page .confirmation-note {
          margin: 0;
          color: #8492a6;
          text-align: center;
          font-size: 12.5px;
          line-height: 1.6;
        }
.public-page .form-error {
          padding: 12px 14px;
          border-radius: 10px;
          background: #fee2e2;
          color: #991b1b;
          font-size: 14px;
        }
.public-page .confirmation-card,
.public-page .closed-registration {
          text-align: center;
        }
.public-page .closed-registration h3 {
          margin: 0 0 8px;
          font-size: 20px;
        }
.public-page .closed-registration p {
          margin: 0;
          color: #64748b;
          line-height: 1.7;
        }
.public-page .success-icon {
          width: 60px;
          height: 60px;
          display: grid;
          place-items: center;
          margin: 0 auto 18px;
          border-radius: 50%;
          background: #dcfce7;
          color: #166534;
          font-size: 28px;
          font-weight: 800;
        }
.public-page .confirmation-card h2 {
          margin: 0 0 10px;
          font-size: 24px;
        }
.public-page .confirmation-card p {
          color: #64748b;
          line-height: 1.7;
        }
.public-page .registration-code {
          display: grid;
          gap: 6px;
          margin: 22px 0;
          padding: 18px;
          border: 1px dashed #94a3b8;
          border-radius: 12px;
          background: #f8fafc;
        }
.public-page .registration-code span {
          color: #64748b;
          font-size: 13px;
        }
.public-page .registration-code strong {
          font-size: 24px;
          letter-spacing: 0.04em;
          overflow-wrap: anywhere;
        }
.public-page .site-footer {
          padding: 52px 24px;
          background: #0b1220;
          color: #fff;
          text-align: center;
          font-size: 14px;
          line-height: 1.8;
        }
.public-page .footer-content {
          max-width: 650px;
          margin: 0 auto;
        }
.public-page .footer-brand {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-bottom: 14px;
          font-size: 17px;
        }
.public-page .site-footer p {
          margin: 0;
          color: #a8b3c7;
        }
.public-page .site-footer a {
          color: #93c5fd;
          text-decoration: none;
        }
.public-page .footer-divider {
          width: 100%;
          height: 1px;
          margin: 24px 0;
          background: rgba(255, 255, 255, 0.12);
        }
.public-page .copyright {
          font-size: 13px;
        }

@media (max-width: 1024px) {
.public-page .header-nav {
            display: none;
          }
.public-page .event-facts {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
.public-page .fact-item:nth-child(2) {
            border-right: none;
          }
.public-page .fact-item:nth-child(-n + 2) {
            border-bottom: 1px solid var(--border);
          }
.public-page .registration-grid {
            grid-template-columns: 1fr;
            gap: 40px;
          }
.public-page .registration-form,
.public-page .confirmation-card,
.public-page .closed-registration {
            margin: 0 auto;
          }
.public-page .registration-info {
            text-align: center;
          }
.public-page .registration-info > p {
            margin: 0 auto;
          }
.public-page .registration-points {
            justify-items: center;
          }

        
}

@media (max-width: 768px) {
.public-page .container,
.public-page .facts-wrap {
            padding: 0 20px;
          }
.public-page .header-inner {
            padding: 10px 18px;
          }
.public-page .hero {
            min-height: 480px;
            padding: 70px 20px 130px;
          }
.public-page .hero-description {
            font-size: 16px;
          }
.public-page .content-section {
            padding: 60px 0;
          }
.public-page .section-heading {
            margin-bottom: 30px;
          }
.public-page .about-layout,
.public-page .faq-grid {
            grid-template-columns: 1fr;
          }
.public-page .about-main {
            padding: 24px;
          }
.public-page .speaker-grid {
            grid-template-columns: 1fr;
          }
.public-page .schedule-item {
            grid-template-columns: 36px 1fr;
            gap: 12px;
          }
.public-page .schedule-marker span {
            width: 34px;
            height: 34px;
            font-size: 13px;
          }
.public-page .schedule-card {
            padding: 18px 20px;
          }
.public-page .registration-section {
            padding: 70px 0;
          }

        
}

@media (max-width: 480px) {
.public-page .brand-name {
            display: none;
          }
.public-page .hero h1 {
            font-size: 33px;
          }
.public-page .hero-meta {
            flex-direction: column;
            align-items: center;
            gap: 10px;
          }
.public-page .event-facts {
            grid-template-columns: 1fr;
          }
.public-page .fact-item {
            border-right: none;
            border-bottom: 1px solid var(--border);
            padding: 18px 20px;
          }
.public-page .fact-item:last-child {
            border-bottom: none;
          }
.public-page .speaker-card {
            gap: 14px;
            padding: 16px;
          }
.public-page .speaker-photo {
            width: 76px;
            height: 98px;
            flex-basis: 76px;
            font-size: 26px;
          }
.public-page .venue-card {
            flex-direction: column;
            padding: 22px;
            gap: 16px;
          }
.public-page .registration-form,
.public-page .confirmation-card,
.public-page .closed-registration {
            padding: 24px 20px;
          }
.public-page .header-register {
            padding: 10px 14px;
            font-size: 13px;
          }

        
}

@media (prefers-reduced-motion: reduce) {
.public-page * {
            transition: none !important;
            scroll-behavior: auto !important;
          }       
}

.public-page .registration-form textarea {
  width: 100%;
  min-height: 100px;
  padding: 11px 14px;
  border: 1px solid #d5dce8;
  border-radius: 10px;
  background: #fff;
  color: #172033;
  font: inherit;
  font-weight: 450;
  resize: vertical;
}

.public-page .registration-form textarea:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 4px
    color-mix(in srgb, var(--primary) 18%, transparent);
}

.public-page .custom-radio-group,
.public-page .custom-checkbox-group {
  display: grid;
  gap: 12px;
  margin-top: 5px;
}

.public-page .registration-form .custom-choice {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  font-weight: 450;
  cursor: pointer;
}

.public-page .registration-form .custom-choice input {
  width: 17px;
  min-height: 17px;
  height: 17px;
  margin: 0;
  accent-color: var(--primary);
  cursor: pointer;
}

      `}</style>
    </main>
  );
}
export default function PublicEventPage() {
  return (
    <Suspense
      fallback={
        <main
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "Inter, system-ui, sans-serif",
          }}
        >
          Loading event...
        </main>
      }
    >
      <PublicEventContent />
    </Suspense>
  );
}