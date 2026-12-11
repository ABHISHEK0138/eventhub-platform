
"use client";

import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { API_URL, apiFetch, getToken } from "../../../../lib/api";

// --------------------------------------------------
// TYPES
// --------------------------------------------------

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
  pageConfig?: unknown;
};

type SectionField = {
  key: string;
  label: string;
  placeholder: string;
  multiline?: boolean;
  image?: boolean;
};

// --------------------------------------------------
// DEFAULT SECTIONS
// --------------------------------------------------

const sectionDefinitions: {
  type: SectionType;
  title: string;
  content: string;
  fields: SectionField[];
}[] = [
  {
    type: "about",
    title: "About the Event",
    content: "Tell visitors what your event is about.",
    fields: [
      {
        key: "description",
        label: "About Description",
        placeholder: "Describe your event...",
        multiline: true,
      },
    ],
  },
  {
    type: "schedule",
    title: "Event Schedule",
    content: "Explore the event agenda.",
    fields: [
      {
        key: "title",
        label: "Session / Activity",
        placeholder: "Opening Ceremony",
      },
      {
        key: "date",
        label: "Date",
        placeholder: "December 15, 2026",
      },
      {
        key: "time",
        label: "Time",
        placeholder: "10:00 AM",
      },
      {
        key: "description",
        label: "Description",
        placeholder: "Session details...",
        multiline: true,
      },
    ],
  },
  {
    type: "speakers",
    title: "Speakers / Guests",
    content: "Meet our speakers and special guests.",
    fields: [
      {
        key: "name",
        label: "Speaker Name",
        placeholder: "Speaker name",
      },
      {
        key: "role",
        label: "Designation",
        placeholder: "CEO / Guest Speaker",
      },
      {
        key: "description",
        label: "Biography",
        placeholder: "Speaker biography...",
        multiline: true,
      },
      {
        key: "imageUrl",
        label: "Speaker Photo",
        placeholder: "Upload speaker photo",
        image: true,
      },
    ],
  },
  {
    type: "sponsors",
    title: "Our Sponsors",
    content: "Thank you to our event partners.",
    fields: [
      {
        key: "name",
        label: "Sponsor Name",
        placeholder: "Sponsor name",
      },
      {
        key: "tier",
        label: "Sponsor Level",
        placeholder: "Gold / Silver / Platinum",
      },
      {
        key: "website",
        label: "Website",
        placeholder: "https://example.com",
      },
      {
        key: "logoUrl",
        label: "Sponsor Logo",
        placeholder: "Upload sponsor logo",
        image: true,
      },
    ],
  },
  {
    type: "venue",
    title: "Venue Details",
    content: "Find out where the event takes place.",
    fields: [
      {
        key: "location",
        label: "Venue Name",
        placeholder: "Venue name",
      },
      {
        key: "address",
        label: "Address",
        placeholder: "Full venue address",
        multiline: true,
      },
      {
        key: "mapUrl",
        label: "Map URL",
        placeholder: "https://maps.google.com/...",
      },
    ],
  },
  {
    type: "faqs",
    title: "Frequently Asked Questions",
    content: "Find answers to common questions.",
    fields: [
      {
        key: "question",
        label: "Question",
        placeholder: "What is the registration process?",
      },
      {
        key: "answer",
        label: "Answer",
        placeholder: "Enter the answer...",
        multiline: true,
      },
    ],
  },
  {
    type: "contact",
    title: "Contact Information",
    content: "Get in touch with our organizing team.",
    fields: [
      {
        key: "organizer",
        label: "Organizer Name",
        placeholder: "Organization / Organizer",
      },
      {
        key: "email",
        label: "Email Address",
        placeholder: "contact@example.com",
      },
      {
        key: "phone",
        label: "Phone Number",
        placeholder: "+91 9876543210",
      },
      {
        key: "description",
        label: "Additional Information",
        placeholder: "Contact details...",
        multiline: true,
      },
    ],
  },
];

// Generate a unique ID only when a section is created.
const createId = () =>
  globalThis.crypto.randomUUID();

function createSection(type: SectionType): PageSection {
  const definition = sectionDefinitions.find(
    (section) => section.type === type
  )!;

  return {
    id: createId(),
    type,
    title: definition.title,
    enabled: true,
    content: definition.content,
    items: [],
  };
}

function createDefaultConfig(): LandingPageConfig {
  return {
    template: "modern",
    heroTitle: "",
    heroDescription: "",
    heroImageUrl: "",
    highlights: [
      "Expert Speakers",
      "Networking Opportunities",
      "Industry Insights",
    ],
    buttonText: "Register Now",
    primaryColor: "#2563eb",
    backgroundColor: "#ffffff",
    textColor: "#172033",
    fontFamily: "Inter",
    buttonRadius: "10px",
   // Use stable IDs for default sections during initial rendering.
// This prevents random ID generation during Next.js prerendering.
sections: sectionDefinitions.map((section) => ({
  id: `default-${section.type}`,
  type: section.type,
  title: section.title,
  enabled: true,
  content: section.content,
  items: [],
})),
  };
}

// --------------------------------------------------
// COMPONENT
// --------------------------------------------------

export default function LandingPageBuilder() {
  const router = useRouter();

  // Store the event ID from the current URL.
  const [eventId, setEventId] = useState("");

  const [event, setEvent] = useState<EventDetails | null>(null);
  const [config, setConfig] = useState<LandingPageConfig>(
    createDefaultConfig
  );

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingItem, setUploadingItem] = useState<string | null>(
    null
  );
// Get the event ID after the component mounts in the browser.
// URL format: /events/{eventId}/landing-page
useEffect(() => {
  const segments = window.location.pathname
    .split("/")
    .filter(Boolean);

  const id = segments[1];

  if (id) {
    setEventId(id);
  }
}, []);
  const [activeTab, setActiveTab] = useState<
    "content" | "sections" | "design"
  >("content");

  const [previewDevice, setPreviewDevice] = useState<
    "desktop" | "mobile"
  >("desktop");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // ------------------------------------------------
  // LOAD EVENT
  // ------------------------------------------------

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

        const response = await apiFetch<any>(
          `/api/events/${eventId}`
        );

        const data: EventDetails = response.event || response;

        setEvent(data);

        const defaults = createDefaultConfig();

        const saved = (
          data.pageConfig || {}
        ) as Partial<LandingPageConfig>;

        const loadedSections = Array.isArray(saved.sections)
          ? saved.sections
          : defaults.sections;

        setConfig({
          ...defaults,
          ...saved,
          heroTitle: saved.heroTitle ?? data.name,
          heroDescription:
            saved.heroDescription ?? data.description,
          heroImageUrl:
            saved.heroImageUrl ?? data.bannerUrl ?? "",
          highlights: Array.isArray(saved.highlights)
            ? saved.highlights
            : defaults.highlights,
          sections: loadedSections.map((section) => ({
            ...section,
            items: Array.isArray(section.items)
              ? section.items
              : [],
          })),
        });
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

  // ------------------------------------------------
  // CONFIGURATION HELPERS
  // ------------------------------------------------

  function updateConfig<K extends keyof LandingPageConfig>(
    key: K,
    value: LandingPageConfig[K]
  ) {
    setConfig((current) => ({
      ...current,
      [key]: value,
    }));

    setMessage("");
  }

  function updateHighlight(index: number, value: string) {
    setConfig((current) => ({
      ...current,
      highlights: current.highlights.map((item, i) =>
        i === index ? value : item
      ),
    }));
  }

  function addHighlight() {
    updateConfig("highlights", [
      ...config.highlights,
      "New event highlight",
    ]);
  }

  function removeHighlight(index: number) {
    updateConfig(
      "highlights",
      config.highlights.filter((_, i) => i !== index)
    );
  }

  // ------------------------------------------------
  // SECTION MANAGEMENT
  // ------------------------------------------------

  function addSection(type: SectionType) {
    if (config.sections.some((section) => section.type === type)) {
      setError("This section already exists.");
      return;
    }

    updateConfig("sections", [
      ...config.sections,
      createSection(type),
    ]);

    setError("");
  }

  function removeSection(id: string) {
    updateConfig(
      "sections",
      config.sections.filter((section) => section.id !== id)
    );
  }

  function moveSection(index: number, direction: -1 | 1) {
    const nextIndex = index + direction;

    if (
      nextIndex < 0 ||
      nextIndex >= config.sections.length
    ) {
      return;
    }

    const updated = [...config.sections];

    [updated[index], updated[nextIndex]] = [
      updated[nextIndex],
      updated[index],
    ];

    updateConfig("sections", updated);
  }

  function updateSection(
    id: string,
    field: keyof PageSection,
    value: any
  ) {
    updateConfig(
      "sections",
      config.sections.map((section) =>
        section.id === id
          ? { ...section, [field]: value }
          : section
      )
    );
  }

  function addSectionItem(sectionId: string) {
    updateConfig(
      "sections",
      config.sections.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              items: [
                ...section.items,
                { id: createId() },
              ],
            }
          : section
      )
    );
  }

  function updateSectionItem(
    sectionId: string,
    itemId: string,
    field: string,
    value: string
  ) {
    updateConfig(
      "sections",
      config.sections.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              items: section.items.map((item) =>
                item.id === itemId
                  ? { ...item, [field]: value }
                  : item
              ),
            }
          : section
      )
    );
  }

  function removeSectionItem(
    sectionId: string,
    itemId: string
  ) {
    updateConfig(
      "sections",
      config.sections.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              items: section.items.filter(
                (item) => item.id !== itemId
              ),
            }
          : section
      )
    );
  }

  // ------------------------------------------------
  // IMAGE UPLOAD
  // ------------------------------------------------

  async function uploadImage(
    file: File,
    onUploaded: (url: string) => void
  ) {
    if (!file.type.match(/^image\/(png|jpeg|webp)$/)) {
      setError("Only PNG, JPEG and WEBP images are supported.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be 5 MB or less.");
      return;
    }

    try {
      setUploading(true);
      setError("");
      setMessage("");

      const formData = new FormData();
      formData.append("file", file);

      const result = await apiFetch<{ url: string }>(
        "/api/uploads",
        {
          method: "POST",
          body: formData,
        }
      );

      const imageUrl = result.url.startsWith("http")
        ? result.url
        : `${API_URL}${result.url}`;

      onUploaded(imageUrl);
      setMessage("Image uploaded successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Image upload failed."
      );
    } finally {
      setUploading(false);
    }
  }

  async function uploadItemImage(
    sectionId: string,
    itemId: string,
    field: string,
    file: File
  ) {
    try {
      setUploadingItem(itemId);

      await uploadImage(file, (url) => {
        updateSectionItem(
          sectionId,
          itemId,
          field,
          url
        );
      });
    } finally {
      setUploadingItem(null);
    }
  }

  // ------------------------------------------------
  // SAVE PAGE
  // ------------------------------------------------

  async function savePage() {
    if (!event) return;

    try {
      setSaving(true);
      setError("");
      setMessage("");

      await apiFetch(`/api/events/${eventId}`, {
        method: "PATCH",
        body: JSON.stringify({
          pageConfig: config,
        }),
      });

      setMessage("Landing page saved successfully!");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save landing page."
      );
    } finally {
      setSaving(false);
    }
  }

  // ------------------------------------------------
  // FORM FIELD COMPONENTS
  // ------------------------------------------------

  function renderInput(
    label: string,
    value: string,
    onChange: (value: string) => void,
    placeholder = "",
    multiline = false
  ) {
    return (
      <label style={styles.field}>
        <span>{label}</span>

        {multiline ? (
          <textarea
            value={value}
            placeholder={placeholder}
            onChange={(e) => onChange(e.target.value)}
            style={styles.textarea}
          />
        ) : (
          <input
            value={value}
            placeholder={placeholder}
            onChange={(e) => onChange(e.target.value)}
            style={styles.input}
          />
        )}
      </label>
    );
  }

  function renderImageUpload(
    label: string,
    value: string,
    onChange: (url: string) => void,
    busy = false
  ) {
    return (
      <div style={styles.field}>
        <span style={styles.fieldLabel}>{label}</span>

        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          disabled={uploading || busy}
          onChange={(e) => {
            const file = e.target.files?.[0];

            if (file) {
              void uploadImage(file, onChange);
            }

            e.currentTarget.value = "";
          }}
        />

        {value && (
          <div style={styles.uploadPreview}>
            <img
              src={value}
              alt={label}
              style={styles.uploadImage}
            />

            <button
              type="button"
              style={styles.removeButton}
              onClick={() => onChange("")}
            >
              Remove Image
            </button>
          </div>
        )}

        {uploading && (
          <small>Uploading image...</small>
        )}
      </div>
    );
  }

  // ------------------------------------------------
  // SECTION EDITOR
  // ------------------------------------------------

  function renderSectionEditor(section: PageSection) {
    const definition = sectionDefinitions.find(
      (item) => item.type === section.type
    )!;

    return (
      <div key={section.id} style={styles.sectionEditor}>
        <div style={styles.sectionTop}>
          <div>
            <strong>{section.title}</strong>
            <small style={styles.muted}>
              {section.type.toUpperCase()}
            </small>
          </div>

          <div style={styles.inlineActions}>
            <button
              type="button"
              style={styles.smallButton}
              onClick={() =>
                updateSection(
                  section.id,
                  "enabled",
                  !section.enabled
                )
              }
            >
              {section.enabled ? "Hide" : "Show"}
            </button>

            <button
              type="button"
              style={styles.smallButton}
              onClick={() =>
                moveSection(
                  config.sections.findIndex(
                    (item) => item.id === section.id
                  ),
                  -1
                )
              }
            >
              ↑
            </button>

            <button
              type="button"
              style={styles.smallButton}
              onClick={() =>
                moveSection(
                  config.sections.findIndex(
                    (item) => item.id === section.id
                  ),
                  1
                )
              }
            >
              ↓
            </button>

            <button
              type="button"
              style={styles.removeButton}
              onClick={() => removeSection(section.id)}
            >
              Delete
            </button>
          </div>
        </div>

        {renderInput(
          "Section Heading",
          section.title,
          (value) => updateSection(section.id, "title", value)
        )}

        {section.type !== "schedule" &&
          section.type !== "speakers" &&
          section.type !== "sponsors" &&
          section.type !== "faqs" &&
          renderInput(
            "Section Introduction",
            section.content,
            (value) =>
              updateSection(section.id, "content", value),
            "Enter a short introduction...",
            true
          )}

        {(section.type === "about" ||
          section.type === "venue" ||
          section.type === "contact") && (
          <div style={styles.itemList}>
            {section.items.map((item) => (
              <div key={item.id} style={styles.itemCard}>
                {definition.fields.map((field) => (
                  <div key={field.key}>
                    {renderInput(
                      field.label,
                      item[field.key] || "",
                      (value) =>
                        updateSectionItem(
                          section.id,
                          item.id,
                          field.key,
                          value
                        ),
                      field.placeholder,
                      field.multiline
                    )}
                  </div>
                ))}

                <button
                  type="button"
                  style={styles.removeButton}
                  onClick={() =>
                    removeSectionItem(section.id, item.id)
                  }
                >
                  Remove Details
                </button>
              </div>
            ))}

            <button
              type="button"
              style={styles.secondaryButton}
              onClick={() => addSectionItem(section.id)}
            >
              + Add Details
            </button>
          </div>
        )}

        {(section.type === "schedule" ||
          section.type === "speakers" ||
          section.type === "sponsors" ||
          section.type === "faqs") && (
          <div style={styles.itemList}>
            {section.items.map((item, itemIndex) => (
              <div key={item.id} style={styles.itemCard}>
                <div style={styles.itemHeader}>
                  <strong>
                    {section.type === "schedule"
                      ? `Session ${itemIndex + 1}`
                      : section.type === "speakers"
                        ? `Speaker ${itemIndex + 1}`
                        : section.type === "sponsors"
                          ? `Sponsor ${itemIndex + 1}`
                          : `FAQ ${itemIndex + 1}`}
                  </strong>

                  <button
                    type="button"
                    style={styles.removeButton}
                    onClick={() =>
                      removeSectionItem(section.id, item.id)
                    }
                  >
                    Remove
                  </button>
                </div>

                {definition.fields.map((field) => (
                  <div key={field.key}>
                    {field.image ? (
                      <div style={styles.field}>
                        <span style={styles.fieldLabel}>
                          {field.label}
                        </span>

                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          disabled={uploadingItem === item.id}
                          onChange={(e) => {
                            const file = e.target.files?.[0];

                            if (file) {
                              void uploadItemImage(
                                section.id,
                                item.id,
                                field.key,
                                file
                              );
                            }

                            e.currentTarget.value = "";
                          }}
                        />

                        {item[field.key] && (
                          <img
                            src={item[field.key]}
                            alt={field.label}
                            style={styles.uploadImage}
                          />
                        )}

                        {uploadingItem === item.id && (
                          <small>Uploading...</small>
                        )}
                      </div>
                    ) : (
                      renderInput(
                        field.label,
                        item[field.key] || "",
                        (value) =>
                          updateSectionItem(
                            section.id,
                            item.id,
                            field.key,
                            value
                          ),
                        field.placeholder,
                        field.multiline
                      )
                    )}
                  </div>
                ))}
              </div>
            ))}

            <button
              type="button"
              style={styles.secondaryButton}
              onClick={() => addSectionItem(section.id)}
            >
              + Add {section.type === "faqs"
                ? "Question"
                : section.type === "schedule"
                  ? "Session"
                  : section.type === "speakers"
                    ? "Speaker"
                    : "Sponsor"}
            </button>
          </div>
        )}
      </div>
    );
  }

  // ------------------------------------------------
  // PREVIEW SECTION RENDERING
  // ------------------------------------------------

  function renderPreviewSection(section: PageSection) {
    if (!section.enabled) return null;

    return (
      <section
        key={section.id}
        style={styles.previewSection}
      >
        <h2>{section.title}</h2>
        <p>{section.content}</p>

        {section.type === "about" && (
          <div>
            {section.items.map((item) => (
              <p key={item.id}>{item.description}</p>
            ))}
          </div>
        )}

        {section.type === "schedule" && (
          <div style={styles.previewGrid}>
            {section.items.map((item) => (
              <article key={item.id} style={styles.previewCard}>
                <strong>{item.title}</strong>
                <p>{item.date} {item.time}</p>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        )}

        {section.type === "speakers" && (
          <div style={styles.previewGrid}>
            {section.items.map((item) => (
              <article key={item.id} style={styles.previewCard}>
                {item.imageUrl && (
                  <img
                    src={item.imageUrl}
                    alt={item.name || "Speaker"}
                    style={styles.personImage}
                  />
                )}
                <strong>{item.name}</strong>
                <p>{item.role}</p>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        )}

        {section.type === "sponsors" && (
          <div style={styles.previewGrid}>
            {section.items.map((item) => (
              <article key={item.id} style={styles.previewCard}>
                {item.logoUrl && (
                  <img
                    src={item.logoUrl}
                    alt={item.name || "Sponsor"}
                    style={styles.sponsorImage}
                  />
                )}
                <strong>{item.name}</strong>
                <p>{item.tier}</p>
                {item.website && (
                  <a
                    href={item.website}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Visit Website
                  </a>
                )}
              </article>
            ))}
          </div>
        )}

        {section.type === "venue" && (
          <div>
            {section.items.map((item) => (
              <article key={item.id} style={styles.previewCard}>
                <strong>{item.location}</strong>
                <p>{item.address}</p>
                {item.mapUrl && (
                  <a
                    href={item.mapUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View Map
                  </a>
                )}
              </article>
            ))}
          </div>
        )}

        {section.type === "faqs" && (
          <div>
            {section.items.map((item) => (
              <article key={item.id} style={styles.previewCard}>
                <strong>{item.question}</strong>
                <p>{item.answer}</p>
              </article>
            ))}
          </div>
        )}

        {section.type === "contact" && (
          <div>
            {section.items.map((item) => (
              <article key={item.id} style={styles.previewCard}>
                <strong>{item.organizer}</strong>
                <p>{item.email}</p>
                <p>{item.phone}</p>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    );
  }

  // ------------------------------------------------
  // LOADING / ERROR
  // ------------------------------------------------

  if (loading) {
    return (
      <main style={styles.center}>
        Loading Landing Page Builder...
      </main>
    );
  }

  if (!event) {
    return (
      <main style={styles.center}>
        <div>
          <h2>Unable to load event</h2>
          <p>{error}</p>
          <Link href="/events">Back to Events</Link>
        </div>
      </main>
    );
  }

  const availableSections = sectionDefinitions.filter(
    (definition) =>
      !config.sections.some(
        (section) => section.type === definition.type
      )
  );

  // ------------------------------------------------
  // MAIN UI
  // ------------------------------------------------

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div>
          <Link
            href={`/events/${eventId}`}
            style={styles.backLink}
          >
            ← Back to Event
          </Link>

          <h1 style={styles.heading}>
            Landing Page Builder
          </h1>

          <p style={styles.muted}>
            Design your event website without writing code.
          </p>
        </div>

        <div style={styles.headerActions}>
          <button
            type="button"
            style={styles.saveButton}
            disabled={saving || uploading}
            onClick={savePage}
          >
            {saving ? "Saving..." : "Save Design"}
          </button>
        </div>
      </header>

      {message && (
        <div style={styles.success}>{message}</div>
      )}

      {error && (
        <div style={styles.error}>{error}</div>
      )}

      <div style={styles.builderLayout}>
        {/* EDITOR */}
        <section style={styles.editor}>
          <div style={styles.tabs}>
            {(
              [
                ["content", "Content"],
                ["sections", "Sections"],
                ["design", "Design"],
              ] as const
            ).map(([tab, label]) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                style={{
                  ...styles.tab,
                  ...(activeTab === tab
                    ? styles.activeTab
                    : {}),
                }}
              >
                {label}
              </button>
            ))}
          </div>

          {activeTab === "content" && (
            <div style={styles.editorContent}>
              <h2>Hero Section</h2>

              {renderInput(
                "Main Heading",
                config.heroTitle,
                (value) => updateConfig("heroTitle", value),
                "Enter your event heading"
              )}

              {renderInput(
                "Short Description",
                config.heroDescription,
                (value) =>
                  updateConfig("heroDescription", value),
                "Describe your event...",
                true
              )}

              {renderImageUpload(
                "Hero Banner Image",
                config.heroImageUrl,
                (url) => updateConfig("heroImageUrl", url)
              )}

              <h2>Event Highlights</h2>

              {config.highlights.map((highlight, index) => (
                <div key={index} style={styles.highlightRow}>
                  <input
                    value={highlight}
                    onChange={(e) =>
                      updateHighlight(index, e.target.value)
                    }
                    style={styles.input}
                  />

                  <button
                    type="button"
                    style={styles.removeButton}
                    onClick={() => removeHighlight(index)}
                  >
                    ×
                  </button>
                </div>
              ))}

              <button
                type="button"
                style={styles.secondaryButton}
                onClick={addHighlight}
              >
                + Add Highlight
              </button>

              <h2>Registration Button</h2>

              {renderInput(
                "Button Label",
                config.buttonText,
                (value) => updateConfig("buttonText", value),
                "Register Now"
              )}
            </div>
          )}

          {activeTab === "sections" && (
            <div style={styles.editorContent}>
              <h2>Manage Page Sections</h2>

              <p style={styles.muted}>
                Add, edit, hide, remove and reorder your sections.
                The order here determines the preview order.
              </p>

              <div style={styles.addSectionBox}>
                <strong>Add a Section</strong>

                <select
                  style={styles.input}
                  value=""
                  onChange={(e) => {
                    if (e.target.value) {
                      addSection(e.target.value as SectionType);
                    }
                  }}
                >
                  <option value="">Choose a section...</option>
                  {availableSections.map((section) => (
                    <option
                      key={section.type}
                      value={section.type}
                    >
                      {section.title}
                    </option>
                  ))}
                </select>
              </div>

              {config.sections.map((section) =>
                renderSectionEditor(section)
              )}
            </div>
          )}

          {activeTab === "design" && (
            <div style={styles.editorContent}>
              <h2>Page Templates</h2>

              <div style={styles.templateGrid}>
                <button
                  type="button"
                  onClick={() =>
                    updateConfig("template", "modern")
                  }
                  style={{
                    ...styles.templateCard,
                    borderColor:
                      config.template === "modern"
                        ? config.primaryColor
                        : "#dbe1ea",
                  }}
                >
                  <div style={styles.modernSample}>
                    <strong>EVENT</strong>
                    <span>Modern Layout</span>
                  </div>
                  Modern Event
                  {config.template === "modern" && (
                    <small>Selected</small>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    updateConfig("template", "conference")
                  }
                  style={{
                    ...styles.templateCard,
                    borderColor:
                      config.template === "conference"
                        ? config.primaryColor
                        : "#dbe1ea",
                  }}
                >
                  <div style={styles.conferenceSample}>
                    <strong>CONFERENCE</strong>
                    <span>Professional Layout</span>
                  </div>
                  Professional Conference
                  {config.template === "conference" && (
                    <small>Selected</small>
                  )}
                </button>
              </div>

              <h2>Colors</h2>

              {(
                [
                  ["primaryColor", "Primary Color"],
                  ["backgroundColor", "Background Color"],
                  ["textColor", "Text Color"],
                ] as const
              ).map(([key, label]) => (
                <label key={key} style={styles.colorField}>
                  <span>{label}</span>
                  <input
                    type="color"
                    value={config[key]}
                    onChange={(e) =>
                      updateConfig(key, e.target.value)
                    }
                  />
                  <small>{config[key]}</small>
                </label>
              ))}

              <h2>Typography</h2>

              <label style={styles.field}>
                <span>Font Family</span>
                <select
                  style={styles.input}
                  value={config.fontFamily}
                  onChange={(e) =>
                    updateConfig("fontFamily", e.target.value)
                  }
                >
                  <option value="Inter">Inter</option>
                  <option value="Arial">Arial</option>
                  <option value="Georgia">Georgia</option>
                  <option value="Verdana">Verdana</option>
                  <option value="Trebuchet MS">Trebuchet MS</option>
                  <option value="Tahoma">Tahoma</option>
                </select>
              </label>

              <h2>Button Appearance</h2>

              <label style={styles.field}>
                <span>Button Shape</span>
                <select
                  style={styles.input}
                  value={config.buttonRadius}
                  onChange={(e) =>
                    updateConfig("buttonRadius", e.target.value)
                  }
                >
                  <option value="0px">Square</option>
                  <option value="6px">Slightly Rounded</option>
                  <option value="10px">Rounded</option>
                  <option value="30px">Pill Shape</option>
                </select>
              </label>
            </div>
          )}
        </section>

        {/* PREVIEW */}
        <section style={styles.previewContainer}>
          <div style={styles.previewToolbar}>
            <div>
              <strong>Live Page Preview</strong>
              <p style={styles.muted}>
                Changes appear automatically.
              </p>
            </div>

            <div style={styles.inlineActions}>
              <button
                type="button"
                onClick={() => setPreviewDevice("desktop")}
                style={{
                  ...styles.smallButton,
                  ...(previewDevice === "desktop"
                    ? styles.selectedButton
                    : {}),
                }}
              >
                Desktop
              </button>

              <button
                type="button"
                onClick={() => setPreviewDevice("mobile")}
                style={{
                  ...styles.smallButton,
                  ...(previewDevice === "mobile"
                    ? styles.selectedButton
                    : {}),
                }}
              >
                Mobile
              </button>
            </div>
          </div>

          <div
            style={{
              ...styles.previewOuter,
              padding:
                previewDevice === "mobile" ? "12px" : "0",
            }}
          >
            <div
              style={{
                ...styles.preview,
                maxWidth:
                  previewDevice === "mobile" ? "390px" : "100%",
                margin: "0 auto",
                backgroundColor: config.backgroundColor,
                color: config.textColor,
                fontFamily: config.fontFamily,
              }}
            >
              {config.template === "modern" ? (
                <div
                  style={{
                    ...styles.previewHero,
                    backgroundColor: config.backgroundColor,
                  }}
                >
                  {config.heroImageUrl && (
                    <img
                      src={config.heroImageUrl}
                      alt={event.name}
                      style={styles.heroImage}
                    />
                  )}

                  <span
                    style={{
                      ...styles.previewBadge,
                      backgroundColor: config.primaryColor,
                    }}
                  >
                    {event.category}
                  </span>

                  <h1>{config.heroTitle || event.name}</h1>

                  <p>{config.heroDescription}</p>

                  <button
                    type="button"
                    style={{
                      ...styles.previewButton,
                      backgroundColor: config.primaryColor,
                      borderRadius: config.buttonRadius,
                    }}
                  >
                    {config.buttonText}
                  </button>
                </div>
              ) : (
                <div style={styles.conferenceHero}>
                  {config.heroImageUrl && (
                    <img
                      src={config.heroImageUrl}
                      alt={event.name}
                      style={styles.conferenceImage}
                    />
                  )}

                  <div style={styles.conferenceOverlay}>
                    <span>{event.category}</span>
                    <h1>{config.heroTitle || event.name}</h1>
                    <p>{config.heroDescription}</p>

                    <button
                      type="button"
                      style={{
                        ...styles.previewButton,
                        backgroundColor: config.primaryColor,
                        borderRadius: config.buttonRadius,
                      }}
                    >
                      {config.buttonText}
                    </button>
                  </div>
                </div>
              )}

              <div style={styles.eventFacts}>
                <div>
                  <strong>Date</strong>
                  <p>
                    {new Date(event.eventDate).toLocaleDateString(
                      "en-IN",
                      {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      }
                    )}
                  </p>
                </div>

                <div>
                  <strong>Mode</strong>
                  <p>{event.mode}</p>
                </div>

                <div>
                  <strong>Venue</strong>
                  <p>{event.venue || "To be announced"}</p>
                </div>
              </div>

              {config.highlights.length > 0 && (
                <div style={styles.highlightsPreview}>
                  {config.highlights
                    .filter((item) => item.trim())
                    .map((highlight, index) => (
                      <span
                        key={index}
                        style={{
                          ...styles.highlightBadge,
                          borderColor: config.primaryColor,
                        }}
                      >
                        {highlight}
                      </span>
                    ))}
                </div>
              )}

              {config.sections.map(renderPreviewSection)}

              <footer style={styles.previewFooter}>
                <strong>{event.name}</strong>
                <p>Powered by EventHub</p>
              </footer>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

// --------------------------------------------------
// STYLES
// --------------------------------------------------

const styles: Record<string, CSSProperties> = {
  page: {
    minHeight: "100vh",
    padding: "28px",
    background: "#f3f5f9",
    color: "#172033",
  },
  center: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "20px",
    marginBottom: "24px",
  },
  headerActions: {
    display: "flex",
    gap: "10px",
  },
  backLink: {
    color: "#2563eb",
    textDecoration: "none",
    fontSize: "14px",
  },
  heading: {
    fontSize: "30px",
    fontWeight: 750,
    margin: "10px 0 5px",
  },
  muted: {
    color: "#64748b",
    fontSize: "13px",
    margin: "5px 0",
  },
  saveButton: {
    background: "#2563eb",
    color: "#fff",
    border: 0,
    borderRadius: "8px",
    padding: "13px 23px",
    fontWeight: 650,
    cursor: "pointer",
  },
  success: {
    background: "#dcfce7",
    color: "#166534",
    padding: "12px",
    borderRadius: "8px",
    marginBottom: "15px",
  },
  error: {
    background: "#fee2e2",
    color: "#991b1b",
    padding: "12px",
    borderRadius: "8px",
    marginBottom: "15px",
  },
  builderLayout: {
    display: "grid",
    gridTemplateColumns: "minmax(320px, 430px) minmax(0, 1fr)",
    gap: "22px",
    alignItems: "start",
  },
  editor: {
    background: "#fff",
    borderRadius: "13px",
    boxShadow: "0 2px 12px rgba(15,23,42,.05)",
    overflow: "hidden",
    minWidth: 0,
  },
  tabs: {
    display: "flex",
    borderBottom: "1px solid #e5eaf1",
  },
  tab: {
    flex: 1,
    padding: "16px 8px",
    borderTop: 0,
    borderLeft: 0,
    borderRight: 0,
    borderBottom: "3px solid transparent",
    background: "#fff",
    color: "#64748b",
    cursor: "pointer",
    fontWeight: 600,
  },
  activeTab: {
    color: "#2563eb",
    borderBottom: "3px solid #2563eb",
  },
  editorContent: {
    padding: "22px",
    maxHeight: "calc(100vh - 190px)",
    overflowY: "auto",
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: "7px",
    marginBottom: "16px",
    fontSize: "13px",
    fontWeight: 600,
  },
  fieldLabel: {
    display: "block",
    fontSize: "13px",
    fontWeight: 600,
    marginBottom: "8px",
  },
  input: {
    width: "100%",
    padding: "11px 12px",
    border: "1px solid #dbe1ea",
    borderRadius: "7px",
    fontSize: "14px",
    background: "#fff",
    color: "#172033",
    boxSizing: "border-box",
  },
  textarea: {
    width: "100%",
    minHeight: "85px",
    padding: "11px 12px",
    border: "1px solid #dbe1ea",
    borderRadius: "7px",
    fontSize: "14px",
    resize: "vertical",
    boxSizing: "border-box",
  },
  secondaryButton: {
    background: "#eff6ff",
    color: "#2563eb",
    border: "1px solid #bfdbfe",
    padding: "10px 13px",
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: 600,
    marginBottom: "15px",
  },
  removeButton: {
    background: "#fff1f2",
    color: "#be123c",
    border: "1px solid #fecdd3",
    borderRadius: "6px",
    padding: "7px 10px",
    cursor: "pointer",
    fontSize: "12px",
  },
  smallButton: {
  borderWidth: "1px",
  borderStyle: "solid",
  borderColor: "#dbe1ea",
  background: "#fff",
  padding: "7px 10px",
  borderRadius: "6px",
  cursor: "pointer",
  fontSize: "12px",
},
selectedButton: {
  background: "#dbeafe",
  borderColor: "#2563eb",
  color: "#1d4ed8",
},
  sectionEditor: {
    border: "1px solid #e2e8f0",
    borderRadius: "9px",
    padding: "15px",
    marginTop: "15px",
  },
  sectionTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "10px",
    marginBottom: "15px",
  },
  inlineActions: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    flexWrap: "wrap",
  },
  itemList: {
    borderTop: "1px solid #e5eaf1",
    paddingTop: "12px",
    marginTop: "10px",
  },
  itemCard: {
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: "8px",
    padding: "13px",
    marginBottom: "12px",
  },
  itemHeader: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "12px",
  },
  addSectionBox: {
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: "8px",
    padding: "15px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    marginBottom: "20px",
  },
  highlightRow: {
    display: "flex",
    gap: "8px",
    marginBottom: "9px",
  },
  uploadPreview: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap",
    marginTop: "10px",
  },
  uploadImage: {
    width: "100px",
    height: "75px",
    objectFit: "cover",
    borderRadius: "6px",
  },
  colorField: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "15px",
    fontSize: "13px",
  },
  templateGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "10px",
    marginBottom: "24px",
  },
  templateCard: {
    background: "#fff",
    border: "2px solid #dbe1ea",
    borderRadius: "9px",
    padding: "10px",
    cursor: "pointer",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    fontSize: "12px",
  },
  modernSample: {
    background: "#eff6ff",
    height: "85px",
    borderRadius: "6px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    color: "#1d4ed8",
    gap: "5px",
  },
  conferenceSample: {
    background: "#172033",
    color: "#fff",
    height: "85px",
    borderRadius: "6px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    gap: "5px",
  },
  previewContainer: {
    minWidth: 0,
  },
  previewToolbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
    marginBottom: "14px",
  },
  previewOuter: {
    background: "#e2e8f0",
    borderRadius: "12px",
    padding: "0",
    overflow: "auto",
  },
  preview: {
    width: "100%",
    minHeight: "700px",
    overflow: "hidden",
    borderRadius: "10px",
    boxShadow: "0 2px 12px rgba(15,23,42,.08)",
  },
  previewHero: {
    textAlign: "center",
    padding: "35px 25px 45px",
  },
  heroImage: {
    width: "100%",
    maxHeight: "280px",
    objectFit: "cover",
    borderRadius: "10px",
    marginBottom: "25px",
  },
  previewBadge: {
    display: "inline-block",
    padding: "7px 14px",
    borderRadius: "25px",
    color: "#fff",
    fontSize: "12px",
  },
  previewButton: {
    color: "#fff",
    border: 0,
    padding: "13px 25px",
    fontWeight: 700,
    marginTop: "12px",
  },
  conferenceHero: {
    position: "relative",
    minHeight: "320px",
    background: "#172033",
    color: "#fff",
    overflow: "hidden",
  },
  conferenceImage: {
    width: "100%",
    height: "320px",
    objectFit: "cover",
    opacity: 0.45,
    position: "absolute",
    inset: 0,
  },
  conferenceOverlay: {
    position: "relative",
    zIndex: 1,
    padding: "65px 30px",
    textAlign: "center",
  },
  eventFacts: {
    display: "grid",
    gridTemplateColumns: "repeat(3,minmax(0,1fr))",
    gap: "10px",
    padding: "20px",
    background: "rgba(148,163,184,.10)",
    textAlign: "center",
  },
  highlightsPreview: {
    display: "flex",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: "10px",
    padding: "20px",
  },
  highlightBadge: {
    border: "1px solid",
    borderRadius: "20px",
    padding: "7px 12px",
    fontSize: "12px",
  },
  previewSection: {
    padding: "28px 25px",
    borderBottom: "1px solid rgba(148,163,184,.2)",
    lineHeight: 1.7,
  },
  previewGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
    gap: "12px",
  },
  previewCard: {
    padding: "14px",
    border: "1px solid rgba(148,163,184,.3)",
    borderRadius: "8px",
    marginTop: "10px",
    overflowWrap: "anywhere",
  },
  personImage: {
    width: "100%",
    height: "150px",
    objectFit: "cover",
    borderRadius: "7px",
    marginBottom: "10px",
  },
  sponsorImage: {
    width: "100%",
    height: "90px",
    objectFit: "contain",
    marginBottom: "10px",
  },
  previewFooter: {
    padding: "25px",
    textAlign: "center",
    borderTop: "1px solid rgba(148,163,184,.2)",
    fontSize: "13px",
  },
};
