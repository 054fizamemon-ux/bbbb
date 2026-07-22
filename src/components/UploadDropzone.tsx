"use client";

import { useRef, useState } from "react";

interface Props {
  onExtracted: (text: string) => void;
}

type Status = "idle" | "extracting" | "done" | "error";

export default function UploadDropzone({ onExtracted }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [fileName, setFileName] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    setFileName(file.name);
    setStatus("extracting");
    setWarning(null);
    setError(null);

    const form = new FormData();
    form.append("file", file);

    try {
      const res = await fetch("/api/extract", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setError(data.error || "Could not extract text from that file.");
        return;
      }
      if (data.text) onExtracted(data.text);
      if (data.warning) setWarning(data.warning);
      setStatus("done");
    } catch {
      setStatus("error");
      setError("Could not reach the server.");
    }
  }

  return (
    <div className="upload-inline">
      <button
        type="button"
        className="upload-btn"
        onClick={() => inputRef.current?.click()}
        disabled={status === "extracting"}
      >
        <span className="upload-clip" aria-hidden="true">
          ↥
        </span>
        {status === "extracting"
          ? "Reading your file…"
          : "Upload a label photo or PDF"}
      </button>

      {status === "done" && fileName && !warning && (
        <span className="upload-note">Added text from {fileName} — review below.</span>
      )}
      {warning && <span className="upload-warning">{warning}</span>}
      {error && <span className="upload-warning">{error}</span>}

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,application/pdf"
        style={{ display: "none" }}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}
