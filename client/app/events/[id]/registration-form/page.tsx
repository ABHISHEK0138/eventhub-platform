
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch, getToken } from "../../../../lib/api";

type FieldType =
  | "TEXT"
  | "TEXTAREA"
  | "EMAIL"
  | "PHONE"
  | "NUMBER"
  | "DROPDOWN"
  | "RADIO"
  | "CHECKBOX"
  | "DATE";

type FormField = {
  id: string;
  label: string;
  type: FieldType;
  required: boolean;
  placeholder: string;
  options: string[];
};

type EventInfo = {
  id: string;
  name: string;
  slug: string;
};

const fieldTypes: { value: FieldType; label: string; icon: string }[] = [
  { value: "TEXT", label: "Short Text", icon: "T" },
  { value: "TEXTAREA", label: "Long Text", icon: "¶" },
  { value: "EMAIL", label: "Email", icon: "@" },
  { value: "PHONE", label: "Phone Number", icon: "#" },
  { value: "NUMBER", label: "Number", icon: "123" },
  { value: "DROPDOWN", label: "Dropdown", icon: "⌄" },
  { value: "RADIO", label: "Multiple Choice", icon: "◉" },
  { value: "CHECKBOX", label: "Checkboxes", icon: "☑" },
  { value: "DATE", label: "Date", icon: "▦" },
];

const createField = (type: FieldType): FormField => ({
  id: `field_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
  label: `New ${fieldTypes.find((f) => f.value === type)?.label || "Field"}`,
  type,
  required: false,
  placeholder: "",
  options:
    ["DROPDOWN", "RADIO", "CHECKBOX"].includes(type)
      ? ["Option 1", "Option 2"]
      : [],
});

export default function RegistrationFormBuilderPage() {
  const router = useRouter();

  // Store the event ID from the URL after the component mounts.
  const [eventId, setEventId] = useState("");

  // URL format: /events/{eventId}/registration-form
  useEffect(() => {
    const segments = window.location.pathname
      .split("/")
      .filter(Boolean);

    const id = segments[1];

    if (id) {
      setEventId(id);
    }
  }, []);

  const [event, setEvent] = useState<EventInfo | null>(null);
  const [fields, setFields] = useState<FormField[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [previewMode, setPreviewMode] = useState(false);

  const [previewAnswers, setPreviewAnswers] = useState<
    Record<string, string | string[]>
  >({});

  const selectedField =
    fields.find((field) => field.id === selectedId) || null;

  const loadForm = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [eventResponse, formResponse] = await Promise.all([
        apiFetch<any>(`/api/events/${eventId}`),
        apiFetch<any>(
          `/api/events/${eventId}/registration-form`
        ),
      ]);

      const eventData = eventResponse.event || eventResponse;
      setEvent(eventData);

      const savedFields = formResponse.formConfig;

      setFields(Array.isArray(savedFields) ? savedFields : []);

      if (Array.isArray(savedFields) && savedFields.length > 0) {
        setSelectedId(savedFields[0].id);
      } else {
        setSelectedId(null);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load registration form."
      );
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/");
      return;
    }

    if (eventId) {
      loadForm();
    }
  }, [eventId, router, loadForm]);

  function addField(type: FieldType) {
    if (fields.length >= 30) {
      setError("You can add a maximum of 30 custom fields.");
      return;
    }

    const newField = createField(type);

    setFields((current) => [...current, newField]);
    setSelectedId(newField.id);
    setSuccess("");
    setError("");
  }

  function updateField(
    id: string,
    changes: Partial<FormField>
  ) {
    setFields((current) =>
      current.map((field) =>
        field.id === id ? { ...field, ...changes } : field
      )
    );

    setSuccess("");
  }

  function deleteField(id: string) {
    const remaining = fields.filter((field) => field.id !== id);

    setFields(remaining);

    if (selectedId === id) {
      setSelectedId(remaining[0]?.id || null);
    }

    setSuccess("");
  }

  function moveField(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;

    if (targetIndex < 0 || targetIndex >= fields.length) return;

    const updated = [...fields];
    [updated[index], updated[targetIndex]] = [
      updated[targetIndex],
      updated[index],
    ];

    setFields(updated);
    setSuccess("");
  }

  function updateOption(
    fieldId: string,
    optionIndex: number,
    value: string
  ) {
    const field = fields.find((f) => f.id === fieldId);
    if (!field) return;

    const options = [...field.options];
    options[optionIndex] = value;

    updateField(fieldId, { options });
  }

  function addOption(fieldId: string) {
    const field = fields.find((f) => f.id === fieldId);
    if (!field) return;

    if (field.options.length >= 30) {
      setError("A field can have a maximum of 30 options.");
      return;
    }

    updateField(fieldId, {
      options: [...field.options, `Option ${field.options.length + 1}`],
    });
  }

  function removeOption(fieldId: string, index: number) {
    const field = fields.find((f) => f.id === fieldId);
    if (!field) return;

    updateField(fieldId, {
      options: field.options.filter((_, i) => i !== index),
    });
  }

  async function saveForm() {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const cleanedFields = fields.map((field) => ({
        ...field,
        label: field.label.trim(),
        options: field.options.map((option) => option.trim()),
      }));

      if (cleanedFields.some((field) => !field.label)) {
        throw new Error("Every field must have a label.");
      }

      if (
        cleanedFields.some(
          (field) =>
            ["DROPDOWN", "RADIO", "CHECKBOX"].includes(field.type) &&
            field.options.filter(Boolean).length === 0
        )
      ) {
        throw new Error(
          "Dropdown, multiple choice and checkbox fields need at least one option."
        );
      }

      if (
        cleanedFields.some((field) =>
          ["DROPDOWN", "RADIO", "CHECKBOX"].includes(field.type)
            ? field.options.some((option) => !option)
            : false
        )
      ) {
        throw new Error("Please complete or remove empty options.");
      }

      const response = await apiFetch<any>(
        `/api/events/${eventId}/registration-form`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            formConfig: cleanedFields,
          }),
        }
      );

      setFields(
        Array.isArray(response.formConfig)
          ? response.formConfig
          : cleanedFields
      );

      setSuccess("Your registration form has been saved successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save registration form."
      );
    } finally {
      setSaving(false);
    }
  }

  function updatePreviewAnswer(
    id: string,
    value: string | string[]
  ) {
    setPreviewAnswers((current) => ({
      ...current,
      [id]: value,
    }));
  }

  function toggleCheckboxOption(
    fieldId: string,
    option: string,
    checked: boolean
  ) {
    const current = Array.isArray(previewAnswers[fieldId])
      ? (previewAnswers[fieldId] as string[])
      : [];

    updatePreviewAnswer(
      fieldId,
      checked
        ? [...current, option]
        : current.filter((item) => item !== option)
    );
  }

  function renderPreviewField(field: FormField) {
    const common = {
      id: field.id,
      required: field.required,
      placeholder: field.placeholder || `Enter ${field.label.toLowerCase()}`,
    };

    switch (field.type) {
      case "TEXT":
        return (
          <input
            {...common}
            type="text"
            value={(previewAnswers[field.id] as string) || ""}
            onChange={(e) =>
              updatePreviewAnswer(field.id, e.target.value)
            }
          />
        );

      case "EMAIL":
        return (
          <input
            {...common}
            type="email"
            value={(previewAnswers[field.id] as string) || ""}
            onChange={(e) =>
              updatePreviewAnswer(field.id, e.target.value)
            }
          />
        );

      case "PHONE":
        return (
          <input
            {...common}
            type="tel"
            value={(previewAnswers[field.id] as string) || ""}
            onChange={(e) =>
              updatePreviewAnswer(field.id, e.target.value)
            }
          />
        );

      case "NUMBER":
        return (
          <input
            {...common}
            type="number"
            value={(previewAnswers[field.id] as string) || ""}
            onChange={(e) =>
              updatePreviewAnswer(field.id, e.target.value)
            }
          />
        );

      case "DATE":
        return (
          <input
            {...common}
            type="date"
            value={(previewAnswers[field.id] as string) || ""}
            onChange={(e) =>
              updatePreviewAnswer(field.id, e.target.value)
            }
          />
        );

      case "TEXTAREA":
        return (
          <textarea
            {...common}
            rows={4}
            value={(previewAnswers[field.id] as string) || ""}
            onChange={(e) =>
              updatePreviewAnswer(field.id, e.target.value)
            }
          />
        );

      case "DROPDOWN":
        return (
          <select
            {...common}
            value={(previewAnswers[field.id] as string) || ""}
            onChange={(e) =>
              updatePreviewAnswer(field.id, e.target.value)
            }
          >
            <option value="">Select an option</option>
            {field.options.map((option, index) => (
              <option key={index} value={option}>
                {option}
              </option>
            ))}
          </select>
        );

      case "RADIO":
        return (
          <div className="preview-options">
            {field.options.map((option, index) => (
              <label key={index} className="preview-choice">
                <input
                  type="radio"
                  name={field.id}
                  value={option}
                  required={field.required}
                  checked={previewAnswers[field.id] === option}
                  onChange={() =>
                    updatePreviewAnswer(field.id, option)
                  }
                />
                {option}
              </label>
            ))}
          </div>
        );

      case "CHECKBOX":
        return (
          <div className="preview-options">
            {field.options.map((option, index) => (
              <label key={index} className="preview-choice">
                <input
                  type="checkbox"
                  checked={
                    Array.isArray(previewAnswers[field.id]) &&
                    (previewAnswers[field.id] as string[]).includes(option)
                  }
                  onChange={(e) =>
                    toggleCheckboxOption(
                      field.id,
                      option,
                      e.target.checked
                    )
                  }
                />
                {option}
              </label>
            ))}
          </div>
        );

      default:
        return null;
    }
  }

  if (loading) {
    return (
      <main className="builder-state">
        <div className="builder-spinner" />
        <p>Loading registration form builder...</p>
      </main>
    );
  }

  if (!event) {
    return (
      <main className="builder-state">
        <div className="builder-error-card">
          <h2>Unable to load event</h2>
          <p>{error || "Event not found."}</p>
          <Link href="/events">Back to Events</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="registration-builder">
      <header className="builder-topbar">
        <div className="builder-brand">
          <Link href="/events" className="builder-back">
            <span>←</span> Events
          </Link>
          <span className="topbar-divider" />
          <div>
            <strong>Registration Form Builder</strong>
            <small>{event.name}</small>
          </div>
        </div>

        <div className="topbar-actions">
          <Link
            href={`/events/${event.id}`}
            className="topbar-link"
          >
            Event Overview
          </Link>

          <button
            type="button"
            className={`preview-toggle ${previewMode ? "active" : ""}`}
            onClick={() => setPreviewMode((value) => !value)}
          >
            {previewMode ? "← Back to Editor" : "Preview Form"}
          </button>

          <button
            type="button"
            className="save-button"
            onClick={saveForm}
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Form"}
          </button>
        </div>
      </header>

      <div className="builder-heading">
        <div>
          <span className="builder-eyebrow">EVENT SETUP / REGISTRATION</span>
          <h1>Build your registration form</h1>
          <p>
            Customize the information you collect from participants.
            Your standard registration details are already included.
          </p>
        </div>

        <div className="field-counter">
          <strong>{fields.length}/30</strong>
          <span>Custom fields</span>
        </div>
      </div>

      {(error || success) && (
        <div className={`builder-message ${error ? "error" : "success"}`}>
          <span>{error ? "!" : "✓"}</span>
          {error || success}
          <button
            type="button"
            onClick={() => {
              setError("");
              setSuccess("");
            }}
          >
            ×
          </button>
        </div>
      )}

      {previewMode ? (
        <section className="preview-page">
          <div className="preview-heading">
            <span className="preview-tag">LIVE PREVIEW</span>
            <h2>Participant registration form</h2>
            <p>
              This is a preview of the custom questions participants
              will see during registration.
            </p>
          </div>

          <div className="preview-form-card">
            <div className="preview-event-header">
              <div className="preview-event-icon">E</div>
              <div>
                <strong>{event.name}</strong>
                <span>Event registration</span>
              </div>
            </div>

            <h3>Participant Details</h3>
            <p className="preview-description">
              Please provide your details to register for this event.
            </p>

            <div className="preview-standard-fields">
              <label>
                Full Name <span>*</span>
                <input type="text" placeholder="Enter your full name" disabled />
              </label>
              <label>
                Email Address <span>*</span>
                <input type="email" placeholder="you@example.com" disabled />
              </label>
              <label>
                Phone Number
                <input type="tel" placeholder="+91 9876543210" disabled />
              </label>
            </div>

            {fields.length > 0 && (
              <>
                <div className="preview-custom-heading">
                  <h3>Additional Information</h3>
                  <span>{fields.length} custom questions</span>
                </div>

                {fields.map((field) => (
                  <label className="preview-field" key={field.id}>
                    <span className="preview-field-label">
                      {field.label}
                      {field.required && <b>*</b>}
                    </span>
                    {renderPreviewField(field)}
                  </label>
                ))}
              </>
            )}

            <button type="button" className="preview-submit" disabled>
              Complete Registration
            </button>
            <p className="preview-footnote">
              Preview only. Submitting is disabled.
            </p>
          </div>
        </section>
      ) : (
        <div className="builder-workspace">
          <aside className="field-library">
            <div className="panel-heading">
              <div>
                <span className="panel-eyebrow">COMPONENTS</span>
                <h2>Field Library</h2>
              </div>
            </div>

            <p className="panel-description">
              Select a field type to add it to your form.
            </p>

            <div className="field-type-grid">
              {fieldTypes.map((type) => (
                <button
                  type="button"
                  className="field-type-button"
                  key={type.value}
                  onClick={() => addField(type.value)}
                  disabled={fields.length >= 30}
                >
                  <span className="field-type-icon">{type.icon}</span>
                  <span>{type.label}</span>
                  <span className="field-add">+</span>
                </button>
              ))}
            </div>

            <div className="library-tip">
              <span>✦</span>
              <div>
                <strong>Build a better form</strong>
                <p>
                  Keep questions clear and collect only the information
                  you need from participants.
                </p>
              </div>
            </div>
          </aside>

          <section className="form-canvas">
            <div className="canvas-header">
              <div>
                <span className="panel-eyebrow">YOUR FORM</span>
                <h2>Registration questions</h2>
              </div>
              <span className="canvas-count">
                {fields.length} {fields.length === 1 ? "field" : "fields"}
              </span>
            </div>

            <div className="standard-fields-note">
              <div className="standard-note-icon">✓</div>
              <div>
                <strong>Standard registration fields</strong>
                <p>
                  Full Name and Email are required. Phone Number is
                  optional. These are already part of your registration
                  form and cannot be removed here.
                </p>
              </div>
              <span className="locked-label">Included</span>
            </div>

            {fields.length === 0 ? (
              <div className="empty-form">
                <div className="empty-form-icon">＋</div>
                <h3>Start building your form</h3>
                <p>
                  Add your first custom question using the Field Library.
                  Your custom fields will appear here.
                </p>
              </div>
            ) : (
              <div className="canvas-fields">
                {fields.map((field, index) => (
                  <article
                    key={field.id}
                    className={`canvas-field ${
                      selectedId === field.id ? "selected" : ""
                    }`}
                    onClick={() => setSelectedId(field.id)}
                  >
                    <div className="field-order">
                      <span>{String(index + 1).padStart(2, "0")}</span>
                    </div>

                    <div className="canvas-field-main">
                      <div className="canvas-field-title">
                        <strong>{field.label}</strong>
                        {field.required && (
                          <span className="required-tag">Required</span>
                        )}
                      </div>
                      <p>
                        {fieldTypes.find((t) => t.value === field.type)?.label}
                        {field.options.length > 0
                          ? ` · ${field.options.length} options`
                          : ""}
                      </p>
                    </div>

                    <div className="field-actions">
                      <button
                        type="button"
                        title="Move up"
                        disabled={index === 0}
                        onClick={(e) => {
                          e.stopPropagation();
                          moveField(index, -1);
                        }}
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        title="Move down"
                        disabled={index === fields.length - 1}
                        onClick={(e) => {
                          e.stopPropagation();
                          moveField(index, 1);
                        }}
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        title="Delete field"
                        className="delete-field"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteField(field.id);
                        }}
                      >
                        ×
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}

            <button
              type="button"
              className="add-another-field"
              onClick={() => addField("TEXT")}
              disabled={fields.length >= 30}
            >
              <span>＋</span> Add another question
            </button>
          </section>

          <aside className="field-settings">
            <div className="panel-heading">
              <div>
                <span className="panel-eyebrow">CUSTOMIZE</span>
                <h2>Field Settings</h2>
              </div>
            </div>

            {!selectedField ? (
              <div className="settings-empty">
                <div>⚙</div>
                <strong>Select a question</strong>
                <p>
                  Choose a field from the form to edit its label,
                  placeholder, options and requirements.
                </p>
              </div>
            ) : (
              <div className="settings-content">
                <div className="settings-field-type">
                  <span className="settings-icon">
                    {fieldTypes.find(
                      (t) => t.value === selectedField.type
                    )?.icon}
                  </span>
                  <div>
                    <strong>{selectedField.label}</strong>
                    <small>
                      {fieldTypes.find(
                        (t) => t.value === selectedField.type
                      )?.label}
                    </small>
                  </div>
                </div>

                <label className="settings-label">
                  Question label
                  <input
                    type="text"
                    value={selectedField.label}
                    maxLength={100}
                    onChange={(e) =>
                      updateField(selectedField.id, {
                        label: e.target.value,
                      })
                    }
                    placeholder="Enter question label"
                  />
                </label>

                <label className="settings-label">
                  Field type
                  <select
                    value={selectedField.type}
                    onChange={(e) => {
                      const type = e.target.value as FieldType;
                      updateField(selectedField.id, {
                        type,
                        options: ["DROPDOWN", "RADIO", "CHECKBOX"].includes(type)
                          ? selectedField.options.length
                            ? selectedField.options
                            : ["Option 1", "Option 2"]
                          : [],
                      });
                    }}
                  >
                    {fieldTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="settings-label">
                  Placeholder text
                  <input
                    type="text"
                    value={selectedField.placeholder}
                    maxLength={150}
                    onChange={(e) =>
                      updateField(selectedField.id, {
                        placeholder: e.target.value,
                      })
                    }
                    placeholder="Example: Enter your answer"
                  />
                </label>

                {["DROPDOWN", "RADIO", "CHECKBOX"].includes(
                  selectedField.type
                ) && (
                  <div className="option-editor">
                    <div className="option-editor-heading">
                      <strong>Answer options</strong>
                      <span>{selectedField.options.length}/30</span>
                    </div>

                    {selectedField.options.map((option, index) => (
                      <div className="option-row" key={index}>
                        <span className="option-dot">
                          {index + 1}
                        </span>
                        <input
                          type="text"
                          value={option}
                          maxLength={100}
                          onChange={(e) =>
                            updateOption(
                              selectedField.id,
                              index,
                              e.target.value
                            )
                          }
                          placeholder={`Option ${index + 1}`}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            removeOption(selectedField.id, index)
                          }
                          title="Remove option"
                        >
                          ×
                        </button>
                      </div>
                    ))}

                    <button
                      type="button"
                      className="add-option-button"
                      onClick={() => addOption(selectedField.id)}
                      disabled={selectedField.options.length >= 30}
                    >
                      + Add option
                    </button>
                  </div>
                )}

                <div className="required-setting">
                  <div>
                    <strong>Required field</strong>
                    <p>Participants must answer this question.</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={selectedField.required}
                    className={`switch ${
                      selectedField.required ? "on" : ""
                    }`}
                    onClick={() =>
                      updateField(selectedField.id, {
                        required: !selectedField.required,
                      })
                    }
                  >
                    <span />
                  </button>
                </div>

                <button
                  type="button"
                  className="remove-field-button"
                  onClick={() => deleteField(selectedField.id)}
                >
                  <span>×</span> Delete this field
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      <footer className="builder-footer">
        <span>
          <span className="footer-status-dot" />
          Changes are saved when you click Save Form.
        </span>
        <div>
          <Link href={`/events/${event.id}`}>Cancel</Link>
          {!previewMode && (
            <button
              type="button"
              onClick={saveForm}
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          )}
        </div>
      </footer>

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .registration-builder {
          min-height: 100vh;
          padding-bottom: 85px;
          background: #f5f7fb;
          color: #172033;
          font-family: Arial, Helvetica, sans-serif;
        }

        .builder-topbar {
          min-height: 76px;
          padding: 12px 4%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          background: #fff;
          border-bottom: 1px solid #e6eaf0;
        }

        .builder-brand,
        .topbar-actions,
        .builder-back {
          display: flex;
          align-items: center;
        }

        .builder-brand {
          gap: 18px;
        }

        .builder-back {
          gap: 7px;
          color: #64748b;
          font-size: 13px;
          font-weight: 600;
          text-decoration: none;
        }

        .builder-back:hover,
        .topbar-link:hover {
          color: #2563eb;
        }

        .topbar-divider {
          width: 1px;
          height: 32px;
          background: #e2e8f0;
        }

        .builder-brand strong {
          display: block;
          font-size: 15px;
        }

        .builder-brand small {
          display: block;
          margin-top: 4px;
          color: #94a3b8;
          font-size: 12px;
        }

        .topbar-actions {
          gap: 12px;
        }

        .topbar-link {
          color: #64748b;
          text-decoration: none;
          font-size: 13px;
          font-weight: 600;
        }

        .preview-toggle,
        .save-button {
          min-height: 40px;
          padding: 0 16px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
        }

        .preview-toggle {
          color: #334155;
          background: #fff;
          border: 1px solid #dce3ed;
        }

        .preview-toggle.active {
          color: #1d4ed8;
          background: #eff6ff;
          border-color: #bfdbfe;
        }

        .save-button {
          color: #fff;
          background: #2563eb;
          border: 1px solid #2563eb;
        }

        .save-button:disabled,
        .builder-footer button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .builder-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          max-width: 1500px;
          margin: 0 auto;
          padding: 34px 4% 28px;
        }

        .builder-eyebrow,
        .panel-eyebrow {
          color: #2563eb;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.2px;
        }

        .builder-heading h1 {
          margin: 9px 0 7px;
          font-size: clamp(23px, 3vw, 30px);
          letter-spacing: -0.8px;
        }

        .builder-heading p {
          max-width: 650px;
          margin: 0;
          color: #64748b;
          font-size: 13px;
          line-height: 1.7;
        }

        .field-counter {
          min-width: 105px;
          padding: 13px 18px;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          background: white;
          text-align: center;
        }

        .field-counter strong,
        .field-counter span {
          display: block;
        }

        .field-counter strong {
          color: #2563eb;
          font-size: 20px;
        }

        .field-counter span {
          margin-top: 4px;
          color: #64748b;
          font-size: 11px;
        }

        .builder-message {
          display: flex;
          align-items: center;
          gap: 10px;
          max-width: 1420px;
          margin: 0 auto 18px;
          padding: 12px 16px;
          border-radius: 8px;
          font-size: 13px;
        }

        .builder-message > span {
          display: grid;
          width: 22px;
          height: 22px;
          flex: 0 0 22px;
          place-items: center;
          border-radius: 50%;
          font-weight: 800;
        }

        .builder-message.success {
          color: #166534;
          background: #f0fdf4;
          border: 1px solid #bbf7d0;
        }

        .builder-message.success > span {
          background: #dcfce7;
        }

        .builder-message.error {
          color: #991b1b;
          background: #fef2f2;
          border: 1px solid #fecaca;
        }

        .builder-message.error > span {
          background: #fee2e2;
        }

        .builder-message button {
          margin-left: auto;
          border: 0;
          background: transparent;
          color: inherit;
          font-size: 20px;
          cursor: pointer;
        }

        .builder-workspace {
          display: grid;
          grid-template-columns: 245px minmax(340px, 1fr) 305px;
          gap: 18px;
          max-width: 1500px;
          margin: 0 auto;
          padding: 0 4%;
          align-items: start;
        }

        .field-library,
        .form-canvas,
        .field-settings {
          min-width: 0;
          border: 1px solid #e3e8f0;
          border-radius: 12px;
          background: #fff;
          box-shadow: 0 3px 12px rgba(15, 23, 42, 0.025);
        }

        .field-library,
        .field-settings {
          padding: 20px 17px;
        }

        .panel-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .panel-heading h2,
        .canvas-header h2 {
          margin: 5px 0 0;
          font-size: 17px;
          letter-spacing: -0.3px;
        }

        .panel-description {
          margin: 13px 0 18px;
          color: #8793a5;
          font-size: 12px;
          line-height: 1.6;
        }

        .field-type-grid {
          display: grid;
          gap: 8px;
        }

        .field-type-button {
          display: flex;
          align-items: center;
          gap: 10px;
          width: 100%;
          min-height: 47px;
          padding: 8px 10px;
          border: 1px solid #edf0f5;
          border-radius: 8px;
          background: #fff;
          color: #334155;
          text-align: left;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: 0.15s ease;
        }

        .field-type-button:hover:not(:disabled) {
          border-color: #93c5fd;
          background: #f5f9ff;
          color: #1d4ed8;
        }

        .field-type-button:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }

        .field-type-icon {
          display: grid;
          width: 28px;
          height: 28px;
          flex: 0 0 28px;
          place-items: center;
          border-radius: 7px;
          background: #eff6ff;
          color: #2563eb;
          font-size: 12px;
          font-weight: 800;
        }

        .field-add {
          margin-left: auto;
          color: #94a3b8;
          font-size: 19px;
        }

        .library-tip {
          display: flex;
          gap: 10px;
          margin-top: 25px;
          padding: 13px;
          border-radius: 9px;
          background: #f5f8ff;
        }

        .library-tip > span {
          color: #2563eb;
          font-size: 18px;
        }

        .library-tip strong {
          font-size: 11px;
        }

        .library-tip p {
          margin: 5px 0 0;
          color: #64748b;
          font-size: 11px;
          line-height: 1.6;
        }

        .form-canvas {
          padding: 21px;
          min-height: 520px;
        }

        .canvas-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 19px;
        }

        .canvas-count {
          padding: 6px 10px;
          border-radius: 20px;
          background: #f1f5f9;
          color: #64748b;
          font-size: 11px;
          font-weight: 700;
        }

        .standard-fields-note {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 14px;
          border: 1px solid #bfdbfe;
          border-radius: 9px;
          background: #f5f9ff;
        }

        .standard-note-icon {
          display: grid;
          width: 25px;
          height: 25px;
          flex: 0 0 25px;
          place-items: center;
          border-radius: 50%;
          background: #dbeafe;
          color: #1d4ed8;
          font-size: 12px;
          font-weight: 800;
        }

        .standard-fields-note strong {
          font-size: 12px;
        }

        .standard-fields-note p {
          margin: 5px 0 0;
          color: #64748b;
          font-size: 11px;
          line-height: 1.6;
        }

        .locked-label {
          margin-left: auto;
          color: #2563eb;
          font-size: 10px;
          font-weight: 700;
          white-space: nowrap;
        }

        .empty-form {
          display: flex;
          min-height: 270px;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 25px;
          text-align: center;
        }

        .empty-form-icon {
          display: grid;
          width: 52px;
          height: 52px;
          place-items: center;
          border-radius: 15px;
          background: #eff6ff;
          color: #2563eb;
          font-size: 28px;
        }

        .empty-form h3 {
          margin: 17px 0 7px;
          font-size: 16px;
        }

        .empty-form p {
          max-width: 290px;
          margin: 0;
          color: #94a3b8;
          font-size: 12px;
          line-height: 1.7;
        }

        .canvas-fields {
          display: grid;
          gap: 10px;
          margin-top: 16px;
        }

        .canvas-field {
          display: flex;
          align-items: center;
          gap: 12px;
          min-height: 73px;
          padding: 12px;
          border: 1px solid #e8edf4;
          border-radius: 9px;
          cursor: pointer;
          transition: 0.15s ease;
        }

        .canvas-field:hover {
          border-color: #bfdbfe;
        }

        .canvas-field.selected {
          border-color: #60a5fa;
          background: #f7faff;
          box-shadow: 0 0 0 2px #eff6ff;
        }

        .field-order {
          display: grid;
          width: 32px;
          height: 32px;
          flex: 0 0 32px;
          place-items: center;
          border-radius: 8px;
          background: #f1f5f9;
          color: #64748b;
          font-size: 11px;
          font-weight: 800;
        }

        .canvas-field-main {
          min-width: 0;
          flex: 1;
        }

        .canvas-field-title {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
        }

        .canvas-field-title strong {
          overflow-wrap: anywhere;
          font-size: 13px;
        }

        .canvas-field-main p {
          margin: 6px 0 0;
          color: #94a3b8;
          font-size: 11px;
        }

        .required-tag {
          padding: 3px 6px;
          border-radius: 4px;
          background: #fff1f2;
          color: #e11d48;
          font-size: 9px;
          font-weight: 700;
        }

        .field-actions {
          display: flex;
          gap: 3px;
        }

        .field-actions button {
          display: grid;
          width: 27px;
          height: 27px;
          place-items: center;
          border: 0;
          border-radius: 6px;
          background: #f1f5f9;
          color: #64748b;
          cursor: pointer;
        }

        .field-actions button:disabled {
          opacity: 0.3;
          cursor: not-allowed;
        }

        .field-actions button:hover:not(:disabled) {
          background: #dbeafe;
          color: #1d4ed8;
        }

        .field-actions .delete-field:hover {
          background: #fee2e2;
          color: #dc2626;
        }

        .add-another-field {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 100%;
          min-height: 43px;
          margin-top: 15px;
          border: 1px dashed #93c5fd;
          border-radius: 8px;
          background: #f8fbff;
          color: #2563eb;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
        }

        .add-another-field:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .add-another-field span {
          font-size: 18px;
        }

        .settings-empty {
          display: flex;
          min-height: 280px;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
        }

        .settings-empty > div {
          display: grid;
          width: 48px;
          height: 48px;
          place-items: center;
          border-radius: 13px;
          background: #f1f5f9;
          color: #64748b;
          font-size: 22px;
        }

        .settings-empty strong {
          margin-top: 15px;
          font-size: 13px;
        }

        .settings-empty p {
          max-width: 220px;
          color: #94a3b8;
          font-size: 11px;
          line-height: 1.7;
        }

        .settings-content {
          margin-top: 20px;
        }

        .settings-field-type {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 22px;
          padding-bottom: 17px;
          border-bottom: 1px solid #edf0f5;
        }

        .settings-icon {
          display: grid;
          width: 36px;
          height: 36px;
          place-items: center;
          border-radius: 9px;
          background: #eff6ff;
          color: #2563eb;
          font-weight: 800;
        }

        .settings-field-type strong,
        .settings-field-type small {
          display: block;
        }

        .settings-field-type strong {
          font-size: 12px;
        }

        .settings-field-type small {
          margin-top: 4px;
          color: #94a3b8;
          font-size: 10px;
        }

        .settings-label {
          display: grid;
          gap: 8px;
          margin-bottom: 17px;
          color: #475569;
          font-size: 11px;
          font-weight: 700;
        }

        .settings-label input,
        .settings-label select {
          width: 100%;
          min-height: 39px;
          padding: 9px 10px;
          border: 1px solid #dfe5ee;
          border-radius: 7px;
          outline: none;
          background: #fff;
          color: #172033;
          font: inherit;
          font-size: 12px;
        }

        .settings-label input:focus,
        .settings-label select:focus {
          border-color: #60a5fa;
          box-shadow: 0 0 0 3px #eff6ff;
        }

        .option-editor {
          margin: 4px 0 20px;
        }

        .option-editor-heading {
          display: flex;
          justify-content: space-between;
          margin-bottom: 11px;
          font-size: 11px;
        }

        .option-editor-heading span {
          color: #94a3b8;
        }

        .option-row {
          display: flex;
          align-items: center;
          gap: 7px;
          margin-bottom: 8px;
        }

        .option-dot {
          display: grid;
          width: 23px;
          height: 23px;
          flex: 0 0 23px;
          place-items: center;
          border-radius: 6px;
          background: #f1f5f9;
          color: #64748b;
          font-size: 10px;
        }

        .option-row input {
          width: 100%;
          min-width: 0;
          height: 34px;
          padding: 7px 9px;
          border: 1px solid #e2e8f0;
          border-radius: 6px;
          outline: none;
          font-size: 11px;
        }

        .option-row input:focus {
          border-color: #60a5fa;
        }

        .option-row button {
          width: 26px;
          height: 26px;
          flex: 0 0 26px;
          border: 0;
          border-radius: 5px;
          background: #fff1f2;
          color: #e11d48;
          font-size: 17px;
          cursor: pointer;
        }

        .add-option-button {
          margin-top: 4px;
          padding: 7px 0;
          border: 0;
          background: transparent;
          color: #2563eb;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }

        .add-option-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .required-setting {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 15px 0;
          border-top: 1px solid #edf0f5;
          border-bottom: 1px solid #edf0f5;
        }

        .required-setting strong {
          font-size: 11px;
        }

        .required-setting p {
          margin: 5px 0 0;
          color: #94a3b8;
          font-size: 10px;
          line-height: 1.5;
        }

        .switch {
          position: relative;
          width: 38px;
          height: 22px;
          flex: 0 0 38px;
          padding: 0;
          border: 0;
          border-radius: 20px;
          background: #cbd5e1;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .switch span {
          position: absolute;
          top: 3px;
          left: 3px;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #fff;
          transition: 0.2s ease;
        }

        .switch.on {
          background: #2563eb;
        }

        .switch.on span {
          left: 19px;
        }

        .remove-field-button {
          display: flex;
          align-items: center;
          gap: 7px;
          margin-top: 17px;
          padding: 7px 0;
          border: 0;
          background: transparent;
          color: #dc2626;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }

        .remove-field-button span {
          font-size: 18px;
        }

        .builder-footer {
          position: fixed;
          z-index: 20;
          right: 0;
          bottom: 0;
          left: 0;
          display: flex;
          min-height: 66px;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding: 10px 4%;
          border-top: 1px solid #e2e8f0;
          background: rgba(255, 255, 255, 0.97);
          box-shadow: 0 -4px 15px rgba(15, 23, 42, 0.035);
        }

        .builder-footer > span {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #64748b;
          font-size: 11px;
        }

        .footer-status-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #22c55e;
        }

        .builder-footer > div {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .builder-footer a {
          color: #64748b;
          font-size: 12px;
          text-decoration: none;
        }

        .builder-footer button {
          min-height: 38px;
          padding: 0 19px;
          border: 0;
          border-radius: 7px;
          background: #2563eb;
          color: white;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
        }

        .preview-page {
          max-width: 850px;
          margin: 0 auto;
          padding: 0 20px 40px;
        }

        .preview-heading {
          margin-bottom: 22px;
          text-align: center;
        }

        .preview-tag {
          display: inline-block;
          padding: 6px 10px;
          border-radius: 20px;
          background: #dbeafe;
          color: #1d4ed8;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 0.8px;
        }

        .preview-heading h2 {
          margin: 13px 0 7px;
          font-size: 23px;
        }

        .preview-heading p {
          margin: 0;
          color: #64748b;
          font-size: 12px;
        }

        .preview-form-card {
          max-width: 600px;
          margin: 0 auto;
          padding: 27px;
          border: 1px solid #e2e8f0;
          border-radius: 13px;
          background: white;
          box-shadow: 0 8px 30px rgba(15, 23, 42, 0.045);
        }

        .preview-event-header {
          display: flex;
          align-items: center;
          gap: 11px;
          padding-bottom: 19px;
          border-bottom: 1px solid #edf0f5;
        }

        .preview-event-icon {
          display: grid;
          width: 39px;
          height: 39px;
          place-items: center;
          border-radius: 10px;
          background: #2563eb;
          color: white;
          font-weight: 800;
        }

        .preview-event-header strong,
        .preview-event-header span {
          display: block;
        }

        .preview-event-header strong {
          font-size: 13px;
        }

        .preview-event-header span {
          margin-top: 4px;
          color: #94a3b8;
          font-size: 11px;
        }

        .preview-form-card > h3 {
          margin: 22px 0 5px;
          font-size: 18px;
        }

        .preview-description {
          margin: 0 0 20px;
          color: #64748b;
          font-size: 12px;
        }

        .preview-standard-fields {
          display: grid;
          gap: 15px;
        }

        .preview-standard-fields label,
        .preview-field {
          display: grid;
          gap: 8px;
          color: #334155;
          font-size: 12px;
          font-weight: 700;
        }

        .preview-standard-fields label > span,
        .preview-field-label b {
          color: #e11d48;
        }

        .preview-standard-fields input,
        .preview-field input:not([type="radio"]):not([type="checkbox"]),
        .preview-field textarea,
        .preview-field select {
          width: 100%;
          min-height: 42px;
          padding: 10px 11px;
          border: 1px solid #dfe5ee;
          border-radius: 7px;
          background: #fff;
          color: #334155;
          font: inherit;
          font-size: 12px;
          font-weight: 400;
        }

        .preview-standard-fields input:disabled {
          background: #f8fafc;
          color: #94a3b8;
        }

        .preview-custom-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin: 27px 0 17px;
          padding-top: 19px;
          border-top: 1px solid #edf0f5;
        }

        .preview-custom-heading h3 {
          margin: 0;
          font-size: 15px;
        }

        .preview-custom-heading span {
          color: #94a3b8;
          font-size: 10px;
        }

        .preview-field {
          margin-bottom: 17px;
        }

        .preview-field-label {
          display: flex;
          gap: 4px;
        }

        .preview-field textarea {
          resize: vertical;
        }

        .preview-options {
          display: grid;
          gap: 10px;
        }

        .preview-choice {
          display: flex;
          align-items: center;
          gap: 9px;
          color: #475569;
          font-size: 12px;
          font-weight: 400;
        }

        .preview-choice input {
          accent-color: #2563eb;
        }

        .preview-submit {
          width: 100%;
          min-height: 43px;
          margin-top: 10px;
          border: 0;
          border-radius: 7px;
          background: #2563eb;
          color: white;
          font-size: 12px;
          font-weight: 700;
          opacity: 0.65;
        }

        .preview-footnote {
          margin: 11px 0 0;
          color: #94a3b8;
          text-align: center;
          font-size: 10px;
        }

        .builder-state {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 13px;
          background: #f5f7fb;
          color: #64748b;
        }

        .builder-spinner {
          width: 33px;
          height: 33px;
          border: 3px solid #dbeafe;
          border-top-color: #2563eb;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        .builder-error-card {
          max-width: 430px;
          padding: 30px;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          background: white;
          text-align: center;
        }

        .builder-error-card h2 {
          color: #172033;
        }

        .builder-error-card a {
          color: #2563eb;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 1100px) {
          .builder-workspace {
            grid-template-columns: 210px minmax(280px, 1fr);
          }

          .field-settings {
            grid-column: 1 / -1;
          }

          .settings-content {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 15px;
          }

          .settings-field-type,
          .option-editor,
          .required-setting,
          .remove-field-button {
            grid-column: 1 / -1;
          }
        }

        @media (max-width: 700px) {
          .builder-topbar {
            align-items: flex-start;
            flex-direction: column;
            padding: 14px 17px;
          }

          .topbar-actions {
            width: 100%;
            flex-wrap: wrap;
          }

          .topbar-link {
            display: none;
          }

          .builder-heading {
            padding: 25px 17px 20px;
          }

          .builder-heading p {
            font-size: 12px;
          }

          .field-counter {
            min-width: 75px;
            padding: 10px;
          }

          .builder-message {
            margin-right: 17px;
            margin-left: 17px;
          }

          .builder-workspace {
            grid-template-columns: 1fr;
            padding: 0 17px;
          }

          .field-library {
            order: 1;
          }

          .form-canvas {
            order: 2;
          }

          .field-settings {
            order: 3;
            grid-column: auto;
          }

          .field-type-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .settings-content {
            display: block;
          }

          .builder-footer {
            padding: 9px 15px;
          }

          .builder-footer > span {
            max-width: 52%;
            font-size: 9px;
          }

          .builder-footer > div {
            gap: 10px;
          }

          .builder-footer button {
            padding: 0 12px;
          }

          .preview-form-card {
            padding: 20px;
          }
        }
      `}</style>
    </main>
  );
}
