
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch, saveToken } from "../../lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    description: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function updateField(field: string, value: string) {
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  async function handleRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await apiFetch<{ token: string }>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(form),
      });

      saveToken(result.token);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-visual">
        <div className="brand">
          <span className="brand-icon">E</span>
          <span>EventHub</span>
        </div>

        <div className="visual-content">
          <span className="eyebrow">START SOMETHING GREAT</span>
          <h1>Your next successful event starts here.</h1>
          <p>
            Create your organization account and bring your events,
            registrations and attendees together.
          </p>
          <div className="visual-stat">
            <span className="stat-dot" />
            One workspace for every event.
          </div>
        </div>

        <div className="visual-footer">© 2026 EventHub</div>
      </section>

      <section className="auth-panel">
        <div className="auth-form-wrap">
          <div className="mobile-brand brand">
            <span className="brand-icon">E</span>
            <span>EventHub</span>
          </div>

          <span className="eyebrow">GET STARTED</span>
          <h2>Create your organization</h2>
          <p className="auth-subtitle">
            Set up your workspace to start managing events.
          </p>

          <form onSubmit={handleRegister} className="auth-form">
            <label htmlFor="name">Organization name</label>
            <input
              id="name"
              placeholder="Your organization"
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
              minLength={2}
              required
            />

            <label htmlFor="email">Work email</label>
            <input
              id="email"
              type="email"
              placeholder="name@company.com"
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
              required
            />

            <label htmlFor="phone">Phone number (optional)</label>
            <input
              id="phone"
              type="tel"
              placeholder="+91 98765 43210"
              value={form.phone}
              onChange={(e) => updateField("phone", e.target.value)}
            />

            <label htmlFor="description">About your organization (optional)</label>
            <textarea
              id="description"
              placeholder="Tell us briefly about your organization"
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              rows={2}
            />

            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="At least 8 characters"
              value={form.password}
              onChange={(e) => updateField("password", e.target.value)}
              minLength={8}
              required
            />

            {error && <div className="form-error">{error}</div>}

            <button className="primary-button" type="submit" disabled={loading}>
              {loading ? "Creating account..." : "Create account"}
              {!loading && <span>→</span>}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link href="/">Sign in</Link>
          </p>

          <p className="auth-terms">
            By creating an account, you agree to our Terms of Service and
            Privacy Policy.
          </p>
        </div>
      </section>
    </main>
  );
}
