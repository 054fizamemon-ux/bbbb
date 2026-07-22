"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DeleteCheckButton({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function remove() {
    if (!confirm("Delete this report?")) return;
    setBusy(true);
    try {
      await fetch(`/api/history/${id}`, { method: "DELETE" });
      router.push("/history");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button className="link-btn" type="button" onClick={remove} disabled={busy}>
      {busy ? "Deleting…" : "Delete"}
    </button>
  );
}
