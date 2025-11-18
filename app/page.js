"use client";

import { useEffect, useMemo, useState } from "react";
import clsx from "clsx";

const initialForm = { url: "", code: "" };

function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString();
}

function getBaseUrl() {
  if (typeof window === "undefined") return "";
  return window.location.origin;
}

export default function DashboardPage() {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [form, setForm] = useState(initialForm);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");

  async function fetchLinks() {
    setLoading(true);
    setLoadError("");
    try {
      const res = await fetch("/api/links");
      if (!res.ok) {
        throw new Error("Failed to load links");
      }
      const data = await res.json();
      setLinks(data);
    } catch (err) {
      console.error(err);
      setLoadError("Could not load links. Please refresh.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchLinks();
  }, []);

  const filteredLinks = useMemo(() => {
    if (!search.trim()) return links;
    const q = search.toLowerCase();
    return links.filter(
      (l) =>
        l.code.toLowerCase().includes(q) ||
        l.targetUrl.toLowerCase().includes(q)
    );
  }, [links, search]);

  const hasLinks = filteredLinks.length > 0;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setFormError("");
    setFormSuccess("");
  };

  const validateForm = () => {
    if (!form.url.trim()) {
      return "Target URL is required.";
    }
    try {
      const u = new URL(form.url.trim());
      if (u.protocol !== "http:" && u.protocol !== "https:") {
        return "URL must start with http:// or https://";
      }
    } catch {
      return "Please enter a valid URL.";
    }
    if (form.code.trim()) {
      if (!/^[A-Za-z0-9]{6,8}$/.test(form.code.trim())) {
        return "Custom code must be 6-8 characters [A-Za-z0-9].";
      }
    }
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validateForm();
    if (err) {
      setFormError(err);
      setFormSuccess("");
      return;
    }

    setSubmitting(true);
    setFormError("");
    setFormSuccess("");

    try {
      const res = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: form.url.trim(),
          code: form.code.trim() || undefined
        })
      });

      const data = await res.json();

      if (res.status === 409) {
        setFormError("That code already exists. Please choose another.");
        return;
      }

      if (!res.ok) {
        setFormError(data.error || "Failed to create link.");
        return;
      }

      setFormSuccess("Link created successfully!");
      setForm(initialForm);
      setLinks((prev) => [data, ...prev]);
    } catch (err) {
      console.error(err);
      setFormError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (code) => {
    if (!confirm(`Delete link "${code}"?`)) return;
    try {
      const res = await fetch(`/api/links/${code}`, {
        method: "DELETE"
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(data.error || "Failed to delete link.");
        return;
      }
      setLinks((prev) => prev.filter((l) => l.code !== code));
    } catch (err) {
      console.error(err);
      alert("Network error while deleting.");
    }
  };

  const handleCopy = async (code) => {
    const url = `${getBaseUrl()}/${code}`;
    try {
      await navigator.clipboard.writeText(url);
      setFormSuccess(`Copied ${url}`);
      setTimeout(() => setFormSuccess(""), 1500);
    } catch {
      alert(url);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <section className="mb-6">
        <h1 className="text-xl sm:text-2xl font-semibold tracking-tight mb-1">
          Dashboard
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Create short links, track clicks, and manage URLs.
        </p>
      </section>

      <section className="grid lg:grid-cols-[1.1fr,1.4fr] gap-5 mb-6">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 shadow-sm">
          <h2 className="text-sm font-semibold mb-2">
            Create a new short link
          </h2>
          <p className="text-[11px] text-slate-400 mb-3">
            Enter a long URL and optionally a custom short code. Codes must be
            6–8 characters (letters or digits).
          </p>
          <form className="space-y-3" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs text-slate-300 mb-1">
                Target URL <span className="text-red-400">*</span>
              </label>
              <input
                type="url"
                name="url"
                value={form.url}
                onChange={handleChange}
                placeholder="https://example.com/very/long/url"
                className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-xs sm:text-sm outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">
                Custom code (optional)
              </label>
              <div className="flex items-center gap-1">
                <span className="hidden sm:inline text-[11px] text-slate-400 bg-slate-900 border border-slate-800 rounded-l-lg px-2 py-2">
                  {typeof window !== "undefined"
                    ? window.location.origin + "/"
                    : "/"}
                </span>
                <input
                  type="text"
                  name="code"
                  value={form.code}
                  onChange={handleChange}
                  placeholder="e.g. docs123"
                  className={clsx(
                    "w-full rounded-lg sm:rounded-l-none bg-slate-900 border border-slate-700 px-3 py-2 text-xs sm:text-sm outline-none focus:border-sky-500",
                    "uppercase: false"
                  )}
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Must be globally unique; you&apos;ll get 409 if it already
                exists.
              </p>
            </div>

            {formError && (
              <div className="text-[11px] text-red-400 bg-red-500/10 border border-red-500/40 rounded-lg px-2 py-1">
                {formError}
              </div>
            )}
            {formSuccess && (
              <div className="text-[11px] text-emerald-300 bg-emerald-500/10 border border-emerald-500/40 rounded-lg px-2 py-1">
                {formSuccess}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-sky-500 text-slate-950 text-xs sm:text-sm font-medium hover:bg-sky-400 disabled:opacity-60"
            >
              {submitting ? "Creating..." : "Create short link"}
            </button>
          </form>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-3 gap-2">
            <h2 className="text-sm font-semibold">Your links</h2>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by code or URL"
              className="w-40 sm:w-56 rounded-lg bg-slate-950 border border-slate-700 px-2 py-1.5 text-[11px] outline-none focus:border-sky-500"
            />
          </div>

          {loading ? (
            <div className="flex-1 flex items-center justify-center text-xs text-slate-400">
              Loading links...
            </div>
          ) : loadError ? (
            <div className="flex-1 flex flex-col items-center justify-center text-xs text-red-300">
              <p>{loadError}</p>
              <button
                onClick={fetchLinks}
                className="mt-2 text-[11px] px-3 py-1 rounded-full border border-slate-700 hover:bg-slate-800"
              >
                Retry
              </button>
            </div>
          ) : !hasLinks ? (
            <div className="flex-1 flex flex-col items-center justify-center text-xs text-slate-400">
              <p>No links yet.</p>
              <p className="text-[11px] mt-1">
                Create your first short link using the form on the left.
              </p>
            </div>
          ) : (
            <div className="overflow-auto -mx-2 mt-1">
              <table className="w-full text-[11px] sm:text-xs min-w-[540px] mx-2">
                <thead>
                  <tr className="text-slate-400 border-b border-slate-800">
                    <th className="text-left py-1.5 pr-2">Code</th>
                    <th className="text-left py-1.5 pr-2">Target URL</th>
                    <th className="text-right py-1.5 pr-2">Clicks</th>
                    <th className="text-left py-1.5 pr-2 hidden md:table-cell">
                      Last clicked
                    </th>
                    <th className="text-right py-1.5 pl-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLinks.map((link) => (
                    <tr
                      key={link.code}
                      className="border-b border-slate-900/60 hover:bg-slate-900/80"
                    >
                      <td className="py-1.5 pr-2 align-top">
                        <span className="font-mono text-[11px]">
                          {link.code}
                        </span>
                      </td>
                      <td className="py-1.5 pr-2 align-top max-w-[220px]">
                        <div className="text-[11px] sm:text-xs text-slate-200 truncate">
                          {link.targetUrl}
                        </div>
                      </td>
                      <td className="py-1.5 pr-2 align-top text-right">
                        <span className="font-mono">
                          {link.totalClicks ?? 0}
                        </span>
                      </td>
                      <td className="py-1.5 pr-2 align-top hidden md:table-cell">
                        <span className="text-[11px] text-slate-400">
                          {formatDate(link.lastClickedAt)}
                        </span>
                      </td>
                      <td className="py-1.5 pl-2 align-top">
                        <div className="flex justify-end gap-1">
                          <button
                            onClick={() => handleCopy(link.code)}
                            className="px-2 py-1 rounded-full border border-slate-700 text-[11px] hover:bg-slate-800"
                            type="button"
                          >
                            Copy
                          </button>
                          <a
                            href={`/code/${encodeURIComponent(link.code)}`}
                            className="px-2 py-1 rounded-full border border-slate-700 text-[11px] hover:bg-slate-800"
                          >
                            Stats
                          </a>
                          <a
                            href={`/${encodeURIComponent(link.code)}`}
                            className="px-2 py-1 rounded-full border border-slate-700 text-[11px] hover:bg-slate-800"
                            target="_blank"
                          >
                            Open
                          </a>
                          <button
                            onClick={() => handleDelete(link.code)}
                            className="px-2 py-1 rounded-full border border-red-600/70 text-[11px] hover:bg-red-600/20"
                            type="button"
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
        </div>
      </section>
    </div>
  );
}
