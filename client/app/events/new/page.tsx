
// "use client";

// import { useRef, useState } from "react";
// import { useRouter } from "next/navigation";
// import { apiFetch } from "../../../lib/api";

// type EventMode = "ONLINE" | "OFFLINE";
// type PublishStatus = "DRAFT" | "PUBLISHED";

// export default function CreateEventPage() {
//   const router = useRouter();
//   const formRef = useRef<HTMLFormElement>(null);

//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");

//   const [name, setName] = useState("");
//   const [slug, setSlug] = useState("");
//   const [slugEdited, setSlugEdited] = useState(false);
//   const [description, setDescription] = useState("");
//   const [category, setCategory] = useState("Technology");
//   const [eventDate, setEventDate] = useState("");
//   const [startTime, setStartTime] = useState("");
//   const [endTime, setEndTime] = useState("");
//   const [mode, setMode] = useState<EventMode>("OFFLINE");
//   const [venue, setVenue] = useState("");
//   const [capacity, setCapacity] = useState("100");
//   const [contactEmail, setContactEmail] = useState("");
//   const [organizerName, setOrganizerName] = useState("");
//   const [ticketName, setTicketName] = useState("General Admission");
//   const [ticketQuantity, setTicketQuantity] = useState("100");

//   function makeSlug(value: string) {
//     return value
//       .toLowerCase()
//       .trim()
//       .replace(/[^a-z0-9]+/g, "-")
//       .replace(/^-|-$/g, "");
//   }

//   async function handleSubmit(status: PublishStatus) {
//     if (!formRef.current?.reportValidity()) return;

//     setError("");
//     setSuccess("");
//     setLoading(true);

//     try {
//       const eventData = {
//         name,
//         slug,
//         description,
//         category,
//         eventDate,
//         startTime: startTime || undefined,
//         endTime: endTime || undefined,
//         mode,
//         venue: mode === "OFFLINE" ? venue : undefined,
//         capacity: Number(capacity),
//         contactEmail: contactEmail || undefined,
//         organizerName: organizerName.trim() || undefined,
//         tickets: [
//           {
//             name: ticketName,
//             quantity: Number(ticketQuantity),
//           },
//         ],
//       };

//       const result = await apiFetch<any>("/api/events", {
//         method: "POST",
//         body: JSON.stringify(eventData),
//       });

//       const eventId = result?.event?.id || result?.id;

//       if (!eventId) {
//         throw new Error(
//           "Event was created, but the API did not return its ID. Please check the Events API response."
//         );
//       }

//       if (status === "PUBLISHED") {
//         await apiFetch(`/api/events/${eventId}/publish`, {
//           method: "PATCH",
//           body: JSON.stringify({ status: "PUBLISHED" }),
//         });
//       }

//       setSuccess(
//         status === "PUBLISHED"
//           ? "Your event has been created and published successfully!"
//           : "Your event has been saved as a draft successfully!"
//       );

//       window.scrollTo({ top: 0, behavior: "smooth" });
//     } catch (err: any) {
//       setError(err.message || "Unable to create event. Please try again.");
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <main className="create-event-page">
//       <div className="create-event-container">
//         <div className="create-event-top">
//           <button
//             className="back-button"
//             type="button"
//             onClick={() => router.push("/dashboard")}
//           >
//             ← Back to Dashboard
//           </button>

//           <div>
//             <span className="page-eyebrow">EVENT MANAGEMENT</span>
//             <h1>Create New Event</h1>
//             <p>
//               Add your event details and start collecting registrations.
//             </p>
//           </div>
//         </div>

//         {error && <div className="event-alert event-error">{error}</div>}
//         {success && (
//           <div className="event-alert event-success">
//             <strong>{success}</strong>
//             <div className="success-actions">
//               <button
//                 type="button"
//                 onClick={() => router.push("/dashboard")}
//               >
//                 Go to Dashboard →
//               </button>
//               <button
//                 type="button"
//                 onClick={() => window.location.reload()}
//               >
//                 Create Another Event
//               </button>
//             </div>
//           </div>
//         )}

//         <form
//           ref={formRef}
//           className="event-form"
//           onSubmit={(e) => e.preventDefault()}
//         >
//           <section className="event-form-card">
//             <div className="event-section-heading">
//               <span className="event-section-icon">01</span>
//               <div>
//                 <h2>Basic Information</h2>
//                 <p>Tell people what your event is about.</p>
//               </div>
//             </div>

//             <div className="event-form-grid">
//               <div className="event-field full-width">
//                 <label>Event Name *</label>
//                 <input
//                   required
//                   minLength={3}
//                   maxLength={120}
//                   value={name}
//                   onChange={(e) => {
//                     setName(e.target.value);
//                     if (!slugEdited) setSlug(makeSlug(e.target.value));
//                   }}
//                   placeholder="e.g. Bangalore Technology Summit 2026"
//                 />
//               </div>

//               <div className="event-field full-width">
//                 <label>Event URL Slug *</label>
//                 <input
//                   required
//                   pattern="[a-z0-9]+(-[a-z0-9]+)*"
//                   value={slug}
//                   onChange={(e) => {
//                     setSlug(makeSlug(e.target.value));
//                     setSlugEdited(true);
//                   }}
//                   placeholder="bangalore-technology-summit"
//                 />
//                 <small>
//                   Your public event URL will use this slug.
//                 </small>
//               </div>

//               <div className="event-field">
//                 <label>Category *</label>
//                 <select
//                   required
//                   value={category}
//                   onChange={(e) => setCategory(e.target.value)}
//                 >
//                   <option>Technology</option>
//                   <option>Business</option>
//                   <option>Education</option>
//                   <option>Sports</option>
//                   <option>Music</option>
//                   <option>Entertainment</option>
//                   <option>Health</option>
//                   <option>Workshop</option>
//                   <option>Conference</option>
//                   <option>Other</option>
//                 </select>
//               </div>

//               <div className="event-field full-width">
//                 <label>Event Description *</label>
//                 <textarea
//                   required
//                   minLength={10}
//                   maxLength={10000}
//                   rows={5}
//                   value={description}
//                   onChange={(e) => setDescription(e.target.value)}
//                   placeholder="Describe your event, its purpose, agenda and what participants can expect..."
//                 />
//               </div>
//             </div>
//           </section>

//           <section className="event-form-card">
//             <div className="event-section-heading">
//               <span className="event-section-icon">02</span>
//               <div>
//                 <h2>Date & Time</h2>
//                 <p>When will your event take place?</p>
//               </div>
//             </div>

//             <div className="event-form-grid">
//               <div className="event-field">
//                 <label>Event Date *</label>
//                 <input
//                   type="date"
//                   required
//                   min={new Date().toLocaleDateString("en-CA")}
//                   value={eventDate}
//                   onChange={(e) => setEventDate(e.target.value)}
//                 />
//               </div>

//               <div className="event-field">
//                 <label>Start Time</label>
//                 <input
//                   type="time"
//                   value={startTime}
//                   onChange={(e) => setStartTime(e.target.value)}
//                 />
//               </div>

//               <div className="event-field">
//                 <label>End Time</label>
//                 <input
//                   type="time"
//                   min={startTime || undefined}
//                   value={endTime}
//                   onChange={(e) => setEndTime(e.target.value)}
//                 />
//               </div>
//             </div>
//           </section>

//           <section className="event-form-card">
//             <div className="event-section-heading">
//               <span className="event-section-icon">03</span>
//               <div>
//                 <h2>Location & Capacity</h2>
//                 <p>Set the event format and participant limit.</p>
//               </div>
//             </div>

//             <div className="event-form-grid">
//               <div className="event-field">
//                 <label>Event Mode *</label>
//                 <select
//                   value={mode}
//                   onChange={(e) =>
//                     setMode(e.target.value as EventMode)
//                   }
//                 >
//                   <option value="OFFLINE">In-person</option>
//                   <option value="ONLINE">Online</option>
//                 </select>
//               </div>

//               {mode === "OFFLINE" && (
//                 <div className="event-field">
//                   <label>Venue / Location *</label>
//                   <input
//                     required
//                     value={venue}
//                     onChange={(e) => setVenue(e.target.value)}
//                     placeholder="e.g. Bangalore International Exhibition Centre"
//                   />
//                 </div>
//               )}

//               <div className="event-field">
//                 <label>Maximum Participants *</label>
//                 <input
//                   type="number"
//                   required
//                   min="1"
//                   max="100000"
//                   value={capacity}
//                   onChange={(e) => {
//                     setCapacity(e.target.value);
//                     setTicketQuantity(e.target.value);
//                   }}
//                 />
//               </div>
//             </div>
//           </section>

//           <section className="event-form-card">
//             <div className="event-section-heading">
//               <span className="event-section-icon">04</span>
//               <div>
//                 <h2>Ticket Information</h2>
//                 <p>Create your first registration category.</p>
//               </div>
//             </div>

//             <div className="event-form-grid">
//               <div className="event-field">
//                 <label>Ticket Category Name *</label>
//                 <input
//                   required
//                   minLength={1}
//                   value={ticketName}
//                   onChange={(e) => setTicketName(e.target.value)}
//                   placeholder="General Admission"
//                 />
//               </div>

//               <div className="event-field">
//                 <label>Available Ticket Quantity *</label>
//                 <input
//                   type="number"
//                   required
//                   min="1"
//                   value={ticketQuantity}
//                   onChange={(e) => setTicketQuantity(e.target.value)}
//                 />
//               </div>
//             </div>
//             <p className="event-helper">
//               This initial version creates one ticket category. We can add
//               multiple ticket types and pricing in the next iteration.
//             </p>
//           </section>

//           <section className="event-form-card">
//             <div className="event-section-heading">
//               <span className="event-section-icon">05</span>
//               <div>
//                 <h2>Organizer Contact</h2>
//                 <p>How can participants contact the organizer?</p>
//               </div>
//             </div>

//             <div className="event-form-grid">
//               <div className="event-field">
//                 <label>Organizer Name</label>
//                 <input
//                   type="text"
//                   value={organizerName}
//                   onChange={(e) => setOrganizerName(e.target.value)}
//                    placeholder="Enter organizer name"
//                 />
//               </div>
//             </div>

//             <div className="event-form-grid">
//               <div className="event-field">
//                 <label>Contact Email</label>
//                 <input
//                   type="email"
//                   value={contactEmail}
//                   onChange={(e) => setContactEmail(e.target.value)}
//                   placeholder="events@example.com"
//                 />
//               </div>
//             </div>
//           </section>

//           <div className="event-form-actions">
//             <button
//               type="button"
//               className="event-draft-button"
//               disabled={loading}
//               onClick={() => handleSubmit("DRAFT")}
//             >
//               {loading ? "Please wait..." : "Save as Draft"}
//             </button>

//             <button
//               type="button"
//               className="event-publish-button"
//               disabled={loading}
//               onClick={() => handleSubmit("PUBLISHED")}
//             >
//               {loading ? "Please wait..." : "Create & Publish Event →"}
//             </button>
//           </div>
//         </form>
//       </div>
//     </main>
//   );
// }

//After Adding Ticket Category

"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "../../../lib/api";

type EventMode = "ONLINE" | "OFFLINE";
type PublishStatus = "DRAFT" | "PUBLISHED";

type TicketCategoryInput = {
  name: string;
  quantity: string;
};

export default function CreateEventPage() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [publishedUrl, setPublishedUrl] = useState("");
  const [copied, setCopied] = useState(false);
  // Store today's date after the component mounts in the browser.
  const [today, setToday] = useState("");

useEffect(() => {
  setToday(new Date().toLocaleDateString("en-CA"));
}, []);
  // Basic event information
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Technology");

  // Event date and time
  const [eventDate, setEventDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  // Registration period
  const [registrationStart, setRegistrationStart] = useState("");
  const [registrationEnd, setRegistrationEnd] = useState("");

  // Location and capacity
  const [mode, setMode] = useState<EventMode>("OFFLINE");
  const [venue, setVenue] = useState("");
  const [capacity, setCapacity] = useState("100");

  // Organizer information
  const [contactEmail, setContactEmail] = useState("");
  const [organizerName, setOrganizerName] = useState("");

  // Ticket categories
  const [tickets, setTickets] = useState<TicketCategoryInput[]>([
    { name: "General Admission", quantity: "100" },
  ]);

  function makeSlug(value: string) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  // Total quantity allocated across all ticket categories
  const totalTicketQuantity = tickets.reduce(
    (total, ticket) => total + (Number(ticket.quantity) || 0),
    0
  );

  const remainingAllocation = Number(capacity) - totalTicketQuantity;

  function updateTicket(
    index: number,
    field: keyof TicketCategoryInput,
    value: string
  ) {
    setTickets((current) =>
      current.map((ticket, i) =>
        i === index ? { ...ticket, [field]: value } : ticket
      )
    );
  }

  function addTicket() {
    setTickets((current) => [
      ...current,
      { name: "", quantity: "" },
    ]);
  }

  function removeTicket(index: number) {
    if (tickets.length === 1) {
      setError("At least one ticket category is required.");
      return;
    }

    setTickets((current) => current.filter((_, i) => i !== index));
    setError("");
  }

  function validateEvent(): boolean {
    const maxCapacity = Number(capacity);

    if (!Number.isInteger(maxCapacity) || maxCapacity < 1 || maxCapacity > 100000) {
      setError("Maximum event capacity must be between 1 and 100000.");
      return false;
    }

    if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      setError("Please enter a valid event URL slug.");
      return false;
    }

    if (tickets.length === 0) {
      setError("Please add at least one ticket category.");
      return false;
    }

    const categoryNames = tickets.map((ticket) =>
      ticket.name.trim().toLowerCase()
    );

    if (categoryNames.some((ticketName) => !ticketName)) {
      setError("Please enter a name for every ticket category.");
      return false;
    }

    if (new Set(categoryNames).size !== categoryNames.length) {
      setError("Ticket category names must be unique.");
      return false;
    }

    if (
      tickets.some(
        (ticket) =>
          !Number.isInteger(Number(ticket.quantity)) ||
          Number(ticket.quantity) < 1 ||
          Number(ticket.quantity) > 100000
      )
    ) {
      setError("Every ticket category must have a valid quantity.");
      return false;
    }

    if (totalTicketQuantity > maxCapacity) {
      setError(
        `Total ticket allocation (${totalTicketQuantity}) cannot exceed event capacity (${maxCapacity}).`
      );
      return false;
    }

    if (registrationStart && registrationEnd) {
      if (
        new Date(registrationEnd).getTime() <=
        new Date(registrationStart).getTime()
      ) {
        setError("Registration end must be later than registration start.");
        return false;
      }
    }

    return true;
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(publishedUrl);
      setCopied(true);
    } catch {
      setError("Unable to copy the link. Please copy the URL manually.");
    }
  }

  async function handleSubmit(status: PublishStatus) {
    if (!formRef.current?.reportValidity()) return;

    setError("");
    setSuccess("");
    setPublishedUrl("");
    setCopied(false);

    if (!validateEvent()) return;

    setLoading(true);

    try {
      const eventData = {
        name: name.trim(),
        slug,
        description,
        category,
        eventDate,
        startTime: startTime || undefined,
        endTime: endTime || undefined,
        mode,
        venue: mode === "OFFLINE" ? venue : undefined,
        capacity: Number(capacity),
        contactEmail: contactEmail || undefined,
        organizerName: organizerName.trim() || undefined,

        registrationStart: registrationStart
          ? new Date(registrationStart).toISOString()
          : undefined,

        registrationEnd: registrationEnd
          ? new Date(registrationEnd).toISOString()
          : undefined,

        tickets: tickets.map((ticket) => ({
          name: ticket.name.trim(),
          quantity: Number(ticket.quantity),
        })),
      };

      // Step 1: Create the event
      const result = await apiFetch<any>("/api/events", {
        method: "POST",
        body: JSON.stringify(eventData),
      });

      const eventId = result?.event?.id || result?.id;

      if (!eventId) {
        throw new Error(
          "Event was created, but the API did not return its ID. Please check the Events API response."
        );
      }

      // Step 2: Publish the event when requested
      if (status === "PUBLISHED") {
        await apiFetch(`/api/events/${eventId}/publish`, {
          method: "PATCH",
          body: JSON.stringify({ status: "PUBLISHED" }),
        });

        // Step 3: Build the public URL from the event slug
        const publicLink = `${window.location.origin}/events/public/${encodeURIComponent(slug)}`;

        setPublishedUrl(publicLink);
        setSuccess("Your event has been created and published successfully!");
      } else {
        setSuccess("Your event has been saved as a draft successfully!");
      }

      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: any) {
      setError(err.message || "Unable to create event. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="create-event-page">
      <div className="create-event-container">

        {/* Page Header */}
        <div className="create-event-top">
          <button
            className="back-button"
            type="button"
            onClick={() => router.push("/dashboard")}
          >
            ← Back to Dashboard
          </button>

          <div>
            <span className="page-eyebrow">EVENT MANAGEMENT</span>
            <h1>Create New Event</h1>
            <p>
              Add your event details and start collecting registrations.
            </p>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="event-alert event-error" role="alert">
            {error}
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="event-alert event-success">
            <strong>{success}</strong>

            {publishedUrl && (
              <div
                style={{
                  marginTop: "20px",
                  padding: "20px",
                  background: "#ffffff",
                  border: "1px solid #bbf7d0",
                  borderRadius: "12px",
                  color: "#166534",
                }}
              >
                <div style={{ fontSize: "20px", marginBottom: "8px" }}>
                  🎉 Event Published Successfully!
                </div>

                <p style={{ marginBottom: "12px", color: "#475569" }}>
                  Your event is now available to the public. Share this link
                  with participants so they can view the event and register.
                </p>

                <label
                  style={{
                    display: "block",
                    fontWeight: 600,
                    marginBottom: "8px",
                  }}
                >
                  Your Public Event URL
                </label>

                <div
                  style={{
                    display: "flex",
                    gap: "10px",
                    flexWrap: "wrap",
                    alignItems: "center",
                  }}
                >
                  <input
                    type="text"
                    readOnly
                    value={publishedUrl}
                    onFocus={(e) => e.target.select()}
                    style={{
                      flex: "1 1 280px",
                      minWidth: 0,
                      padding: "12px",
                      border: "1px solid #cbd5e1",
                      borderRadius: "8px",
                      background: "#f8fafc",
                      color: "#0f172a",
                      fontSize: "14px",
                    }}
                  />

                  <button
                    type="button"
                    onClick={handleCopyLink}
                    style={{
                      padding: "12px 18px",
                      border: "none",
                      borderRadius: "8px",
                      background: "#166534",
                      color: "#ffffff",
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    {copied ? "✓ Copied!" : "Copy Link"}
                  </button>

                  <a
                    href={publishedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "inline-block",
                      padding: "12px 18px",
                      borderRadius: "8px",
                      background: "#2563eb",
                      color: "#ffffff",
                      fontWeight: 600,
                      textDecoration: "none",
                    }}
                  >
                    View Public Event ↗
                  </a>
                </div>
              </div>
            )}

            <div className="success-actions" style={{ marginTop: "18px" }}>
              <button
                type="button"
                onClick={() => router.push("/dashboard")}
              >
                Go to Dashboard →
              </button>

              <button
                type="button"
                onClick={() => window.location.reload()}
              >
                Create Another Event
              </button>
            </div>
          </div>
        )}

        {/* Event Form */}
        <form
          ref={formRef}
          className="event-form"
          onSubmit={(e) => e.preventDefault()}
        >
          {/* 01 - Basic Information */}
          <section className="event-form-card">
            <div className="event-section-heading">
              <span className="event-section-icon">01</span>
              <div>
                <h2>Basic Information</h2>
                <p>Tell people what your event is about.</p>
              </div>
            </div>

            <div className="event-form-grid">
              <div className="event-field full-width">
                <label>Event Name *</label>
                <input
                  required
                  minLength={3}
                  maxLength={120}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!slugEdited) setSlug(makeSlug(e.target.value));
                  }}
                  placeholder="e.g. Bangalore Technology Summit 2026"
                />
              </div>

              <div className="event-field full-width">
                <label>Event URL Slug *</label>
                <input
                  required
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  value={slug}
                  onChange={(e) => {
                    setSlug(makeSlug(e.target.value));
                    setSlugEdited(true);
                  }}
                  placeholder="bangalore-technology-summit"
                />
                <small>
                  Your public event URL will use this unique slug.
                </small>
              </div>

              <div className="event-field">
                <label>Category *</label>
                <select
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option>Technology</option>
                  <option>Business</option>
                  <option>Education</option>
                  <option>Sports</option>
                  <option>Music</option>
                  <option>Entertainment</option>
                  <option>Health</option>
                  <option>Workshop</option>
                  <option>Conference</option>
                  <option>Other</option>
                </select>
              </div>

              <div className="event-field full-width">
                <label>Event Description *</label>
                <textarea
                  required
                  minLength={10}
                  maxLength={10000}
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your event, its purpose, agenda and what participants can expect..."
                />
              </div>
            </div>
          </section>

          {/* 02 - Date and Time */}
          <section className="event-form-card">
            <div className="event-section-heading">
              <span className="event-section-icon">02</span>
              <div>
                <h2>Date & Time</h2>
                <p>When will your event take place?</p>
              </div>
            </div>

            <div className="event-form-grid">
              <div className="event-field">
                <label>Event Date *</label>
                <input
                  type="date"
                  required
                  // min={new Date().toLocaleDateString("en-CA")}
                  min={today || undefined}
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                />
              </div>

              <div className="event-field">
                <label>Start Time</label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                />
              </div>

              <div className="event-field">
                <label>End Time</label>
                <input
                  type="time"
                  min={startTime || undefined}
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                />
              </div>
            </div>
          </section>

          {/* 03 - Location and Capacity */}
          <section className="event-form-card">
            <div className="event-section-heading">
              <span className="event-section-icon">03</span>
              <div>
                <h2>Location & Capacity</h2>
                <p>Set the event format and participant limit.</p>
              </div>
            </div>

            <div className="event-form-grid">
              <div className="event-field">
                <label>Event Mode *</label>
                <select
                  value={mode}
                  onChange={(e) =>
                    setMode(e.target.value as EventMode)
                  }
                >
                  <option value="OFFLINE">In-person</option>
                  <option value="ONLINE">Online</option>
                </select>
              </div>

              {mode === "OFFLINE" && (
                <div className="event-field">
                  <label>Venue / Location *</label>
                  <input
                    required
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    placeholder="e.g. Bangalore International Exhibition Centre"
                  />
                </div>
              )}

              <div className="event-field">
                <label>Maximum Participants *</label>
                <input
                  type="number"
                  required
                  min="1"
                  max="100000"
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                />
                <small>
                  Total maximum registrations allowed across all categories.
                </small>
              </div>
            </div>
          </section>

          {/* 04 - Ticket Categories */}
          <section className="event-form-card">
            <div className="event-section-heading">
              <span className="event-section-icon">04</span>
              <div>
                <h2>Ticket Categories</h2>
                <p>Create multiple registration categories for your event.</p>
              </div>
            </div>

            {tickets.map((ticket, index) => (
              <div
                key={index}
                className="event-form-grid"
                style={{
                  padding: "18px",
                  marginBottom: "16px",
                  border: "1px solid #e2e8f0",
                  borderRadius: "12px",
                  background: "#fafbfc",
                }}
              >
                <div className="event-field">
                  <label>Category Name *</label>
                  <input
                    required
                    minLength={1}
                    maxLength={100}
                    value={ticket.name}
                    onChange={(e) =>
                      updateTicket(index, "name", e.target.value)
                    }
                    placeholder="e.g. General Admission"
                  />
                </div>

                <div className="event-field">
                  <label>Available Quantity *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    max="100000"
                    value={ticket.quantity}
                    onChange={(e) =>
                      updateTicket(index, "quantity", e.target.value)
                    }
                    placeholder="e.g. 50"
                  />
                </div>

                <div className="event-field full-width">
                  <button
                    type="button"
                    className="back-button"
                    onClick={() => removeTicket(index)}
                  >
                    Remove Category
                  </button>
                </div>
              </div>
            ))}

            <button
              type="button"
              className="event-draft-button"
              onClick={addTicket}
            >
              + Add Ticket Category
            </button>

            <div className="event-helper" style={{ marginTop: "18px" }}>
              <p>
                <strong>Total allocated:</strong> {totalTicketQuantity} seats
              </p>
              <p>
                <strong>Event capacity:</strong> {Number(capacity) || 0} seats
              </p>
              <p>
                <strong>Unallocated seats:</strong>{" "}
                {remainingAllocation >= 0 ? remainingAllocation : 0}
              </p>

              {remainingAllocation < 0 && (
                <p style={{ color: "#dc2626" }}>
                  Ticket quantities exceed the maximum event capacity.
                </p>
              )}
            </div>
          </section>

          {/* 05 - Registration Period */}
          <section className="event-form-card">
            <div className="event-section-heading">
              <span className="event-section-icon">05</span>
              <div>
                <h2>Registration Period</h2>
                <p>Control when participants can register for this event.</p>
              </div>
            </div>

            <div className="event-form-grid">
              <div className="event-field">
                <label>Registration Starts</label>
                <input
                  type="datetime-local"
                  value={registrationStart}
                  onChange={(e) => setRegistrationStart(e.target.value)}
                />
              </div>

              <div className="event-field">
                <label>Registration Ends</label>
                <input
                  type="datetime-local"
                  min={registrationStart || undefined}
                  value={registrationEnd}
                  onChange={(e) => setRegistrationEnd(e.target.value)}
                />
              </div>
            </div>

            <p className="event-helper">
              Leave these fields empty if you don't want to set a specific
              registration period. The backend should enforce the dates.
            </p>
          </section>

          {/* 06 - Organizer Contact */}
          <section className="event-form-card">
            <div className="event-section-heading">
              <span className="event-section-icon">06</span>
              <div>
                <h2>Organizer Contact</h2>
                <p>How can participants contact the organizer?</p>
              </div>
            </div>

            <div className="event-form-grid">
              <div className="event-field">
                <label>Organizer Name</label>
                <input
                  type="text"
                  value={organizerName}
                  onChange={(e) => setOrganizerName(e.target.value)}
                  placeholder="Enter organizer name"
                />
              </div>

              <div className="event-field">
                <label>Contact Email</label>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="events@example.com"
                />
              </div>
            </div>
          </section>

          {/* Form Actions */}
          <div className="event-form-actions">
            <button
              type="button"
              className="event-draft-button"
              disabled={loading}
              onClick={() => handleSubmit("DRAFT")}
            >
              {loading ? "Please wait..." : "Save as Draft"}
            </button>

            <button
              type="button"
              className="event-publish-button"
              disabled={loading}
              onClick={() => handleSubmit("PUBLISHED")}
            >
              {loading ? "Please wait..." : "Create & Publish Event →"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
