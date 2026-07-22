"use client";

import { useEffect, useRef, useState } from "react";
import UploadDropzone from "@/components/UploadDropzone";
import ReportView from "@/components/ReportView";
import type { Category, Report } from "@/lib/types";

export default function Home() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [category, setCategory] = useState("");

  const [content, setContent] = useState("");
  const [productName, setProductName] = useState("");
  const [showName, setShowName] = useState(false);

  const [advanced, setAdvanced] = useState(false);
  const [labelText, setLabelText] = useState("");
  const [marketingText, setMarketingText] = useState("");

  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [report, setReport] = useState<Report | null>(null);
  const [editing, setEditing] = useState(false);

  const [dragOver, setDragOver] = useState(false);
  const [dropStatus, setDropStatus] = useState<string | null>(null);
  const contentRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => {
        setCategories(data.categories || []);
        if (data.categories?.[0]) setCategory(data.categories[0].id);
      })
      .catch(() => {});
  }, []);

  const hasInput = advanced
    ? !!(labelText.trim() || marketingText.trim())
    : !!content.trim();

  async function extractFile(file: File) {
    setDropStatus("Reading your file…");
    const form = new FormData();
    form.append("file", file);
    try {
      const res = await fetch("/api/extract", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) {
        setDropStatus(data.error || "Could not read that file.");
        return;
      }
      if (data.text) appendToContent(data.text);
      setDropStatus(data.warning || `Added text from ${file.name}.`);
    } catch {
      setDropStatus("Could not reach the server.");
    }
  }

  function appendToContent(text: string) {
    setContent((prev) => (prev.trim() ? `${prev}\n\n${text}` : text));
  }

  async function runCheck() {
    setFormError(null);
    if (!hasInput) {
      setFormError("Paste your claims or upload a label to check.");
      return;
    }

    setLoading(true);
    try {
      const body = advanced
        ? { category, productName, labelText, marketingText }
        : { category, productName, content };
      const res = await fetch("/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Something went wrong. Try again.");
      } else {
        setReport(data);
        setEditing(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch {
      setFormError("Could not reach the server. Is it running?");
    } finally {
      setLoading(false);
    }
  }

  function newCheck() {
    setReport(null);
    setEditing(false);
    setContent("");
    setLabelText("");
    setMarketingText("");
    setProductName("");
    setShowName(false);
    setAdvanced(false);
    setDropStatus(null);
    setFormError(null);
  }

  const activeCategory = categories.find((c) => c.id === category);

  // ---------- REPORT VIEW ----------
  if (report && !editing) {
    const overall = String(report.overall_risk || "medium").toLowerCase();
    const riskChip = overall === "high" ? "red" : overall === "low" ? "green" : "yellow";
    return (
      <main className="flow">
        <div className="report-topbar">
          <div>
            <div className="report-eyebrow">{report.category?.label || activeCategory?.label}</div>
            <h2 className="report-heading">{productName.trim() || "Your claims report"}</h2>
          </div>
          <span className={`chip ${riskChip}`}>{report.overall_risk || "?"}</span>
        </div>

        <div className="report-actions">
          <button type="button" className="ghost-btn" onClick={() => setEditing(true)}>
            ← Edit &amp; re-run
          </button>
          <button type="button" className="ghost-btn" onClick={newCheck}>
            Start a new check
          </button>
        </div>

        <ReportView report={report} />
      </main>
    );
  }

  // ---------- INPUT VIEW ----------
  return (
    <main className="flow">
      <div className="flow-intro">
        <h1 className="flow-title">Check your claims before you launch</h1>
        <p className="flow-sub">
          Paste your label or marketing copy — or drop a photo of the label — and get a
          line-by-line read on what could draw an FDA or FTC warning letter, with a fix for each.
        </p>
      </div>

      <div
        className={`flow-card${dragOver ? " dragover" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const file = e.dataTransfer.files?.[0];
          if (file) extractFile(file);
        }}
      >
        {/* category segmented control */}
        <div className="seg" role="tablist" aria-label="Product type">
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={category === c.id}
              className={`seg-btn${category === c.id ? " active" : ""}`}
              onClick={() => setCategory(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>

        {!advanced ? (
          <>
            <textarea
              ref={contentRef}
              className="control textarea big-input"
              rows={9}
              placeholder="Paste everything here — product name, claims, Supplement Facts, disclaimers, your product page or ad copy…"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
            <div className="input-tools">
              <UploadDropzone onExtracted={appendToContent} />
              {dropStatus && <span className="upload-note">{dropStatus}</span>}
            </div>
          </>
        ) : (
          <div className="advanced-fields">
            <div className="field">
              <label className="field-label" htmlFor="labelText">
                Label text
              </label>
              <p className="field-hint">What&apos;s printed on the package.</p>
              <textarea
                id="labelText"
                className="control textarea"
                rows={6}
                placeholder="Statement of identity, claims, Supplement Facts, disclaimer, manufacturer…"
                value={labelText}
                onChange={(e) => setLabelText(e.target.value)}
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="marketingText">
                Marketing copy
              </label>
              <p className="field-hint">Your product page, ad, or email copy.</p>
              <textarea
                id="marketingText"
                className="control textarea"
                rows={6}
                placeholder="Headlines, bullet benefits, testimonials…"
                value={marketingText}
                onChange={(e) => setMarketingText(e.target.value)}
              />
            </div>
          </div>
        )}

        {/* optional product name */}
        {showName ? (
          <div className="field name-field">
            <label className="field-label" htmlFor="productName">
              Product name <span className="optional">for your history</span>
            </label>
            <input
              id="productName"
              className="control"
              type="text"
              placeholder="e.g. DeepRest Magnesium Complex"
              autoComplete="off"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
            />
          </div>
        ) : (
          <button type="button" className="text-toggle" onClick={() => setShowName(true)}>
            + Name this check
          </button>
        )}

        <button className="primary-cta" type="button" disabled={loading} onClick={runCheck}>
          {loading ? "Checking your claims…" : "Check my claims"}
        </button>

        {formError && (
          <p className="form-error" role="alert">
            {formError}
          </p>
        )}

        {loading && (
          <div className="loading">
            <div className="loading-line">Reading claims and checking against the rules…</div>
            <div className="loading-bars">
              <div className="loading-bar" />
              <div className="loading-bar" />
              <div className="loading-bar" />
            </div>
          </div>
        )}
      </div>

      <div className="flow-footnote">
        <button
          type="button"
          className="text-toggle"
          onClick={() => setAdvanced((v) => !v)}
        >
          {advanced
            ? "← Back to one simple box"
            : "Prefer to separate label text from marketing copy?"}
        </button>
      </div>
    </main>
  );
}
