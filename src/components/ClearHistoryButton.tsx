"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function ClearHistoryButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function clearAll() {
    if (!confirm("Delete all saved reports? This can't be undone.")) return;
    setBusy(true);
    try {
      await fetch("/api/history", { method: "DELETE" });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button className="link-btn" type="button" onClick={clearAll} disabled={busy}>
      {busy ? "Clearing…" : "Clear history"}
    </button>
  );
}
