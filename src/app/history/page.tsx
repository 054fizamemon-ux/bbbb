import Link from "next/link";
import { listChecks } from "@/lib/db";
import ClearHistoryButton from "@/components/ClearHistoryButton";

export const dynamic = "force-dynamic";

function riskLabel(risk: string | null) {
  const r = String(risk || "").toLowerCase();
  return r === "high" ? "High risk" : r === "low" ? "Low risk" : "Medium risk";
}

export default function HistoryPage() {
  const checks = listChecks();

  return (
    <main className="page">
      <h2 className="panel-title">Past checks</h2>

      {checks.length > 0 && (
        <div className="history-toolbar">
          <ClearHistoryButton />
        </div>
      )}

      {checks.length === 0 ? (
        <p className="history-empty">
          No checks yet. Run one from the <Link href="/">check page</Link> and it&apos;ll show up
          here.
        </p>
      ) : (
        <div className="history-list">
          {checks.map((c) => (
            <Link key={c.id} href={`/history/${c.id}`} className="history-row">
              <div className="history-main">
                <div className="history-product">{c.product_name || "(unnamed product)"}</div>
                <div className="history-meta">
                  {c.category_label} · {new Date(c.created_at).toLocaleString()} ·{" "}
                  {riskLabel(c.overall_risk)}
                </div>
              </div>
              <span className={`chip ${String(c.overall_risk) === "high" ? "red" : String(c.overall_risk) === "low" ? "green" : "yellow"}`}>
                {c.overall_risk || "?"}
              </span>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
