import Link from "next/link";
import { notFound } from "next/navigation";
import { getCheck } from "@/lib/db";
import ReportView from "@/components/ReportView";
import DeleteCheckButton from "@/components/DeleteCheckButton";
import type { Report } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HistoryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const record = getCheck(id);
  if (!record) notFound();

  const report = JSON.parse(record.report_json) as Report;

  return (
    <main className="page">
      <Link href="/history" className="back-link">
        ← All checks
      </Link>

      <div className="history-toolbar" style={{ justifyContent: "space-between" }}>
        <h2 className="panel-title" style={{ borderBottom: "none", flex: 1 }}>
          {record.product_name || "(unnamed product)"}
        </h2>
        <DeleteCheckButton id={record.id} />
      </div>
      <p className="masthead-meta">
        {record.category_label} · {new Date(record.created_at).toLocaleString()}
      </p>

      <ReportView report={report} />

      {(record.label_text || record.marketing_text) && (
        <>
          {record.label_text && (
            <div className="source-block">
              <h3>{record.marketing_text ? "Label text submitted" : "Text submitted"}</h3>
              <pre>{record.label_text}</pre>
            </div>
          )}
          {record.marketing_text && (
            <div className="source-block">
              <h3>Marketing copy submitted</h3>
              <pre>{record.marketing_text}</pre>
            </div>
          )}
        </>
      )}
    </main>
  );
}
