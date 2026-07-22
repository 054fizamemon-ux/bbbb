import type { Report, RiskLevel } from "@/lib/types";

const RISK_ORDER: Record<RiskLevel, number> = { red: 0, yellow: 1, green: 2 };

function normRisk(r: string | undefined): RiskLevel {
  const v = String(r || "").toLowerCase();
  return v === "red" || v === "yellow" || v === "green" ? (v as RiskLevel) : "yellow";
}

export default function ReportView({ report }: { report: Report }) {
  const overall = String(report.overall_risk || "medium").toLowerCase();
  const overallLabel = overall === "high" ? "High risk" : overall === "low" ? "Low risk" : "Medium risk";
  const counts = report.counts || { red: 0, yellow: 0, green: 0 };

  const claims = Array.isArray(report.claims) ? [...report.claims] : [];
  claims.sort((a, b) => RISK_ORDER[normRisk(a.risk)] - RISK_ORDER[normRisk(b.risk)]);

  const missing = Array.isArray(report.missing_elements) ? report.missing_elements : [];

  return (
    <div className="report-body">
      <div className="summary">
        <div className={`summary-overall overall-${overall}`}>
          <span className="overall-dot" />
          <span>{overallLabel}</span>
        </div>
        {report.summary && <p className="summary-text">{report.summary}</p>}
        <div className="count-row">
          {(
            [
              ["red", counts.red || 0, "Likely violation"],
              ["yellow", counts.yellow || 0, "Needs a fix"],
              ["green", counts.green || 0, "Looks fine"],
            ] as const
          ).map(([cls, n, lbl]) => (
            <div key={cls} className={`count-cell ${cls}`}>
              <div className="count-num">{n}</div>
              <div className="count-label">{lbl}</div>
            </div>
          ))}
        </div>
      </div>

      {claims.length > 0 && (
        <>
          <h3 className="section-head">Claims reviewed</h3>
          {claims.map((c, i) => {
            const risk = normRisk(c.risk);
            const src = String(c.source || "").toLowerCase();
            return (
              <div
                key={i}
                className={`claim ${risk} reveal`}
                style={{ animationDelay: `${Math.min(i * 45, 400)}ms` }}
              >
                <div className="claim-top">
                  <span className={`chip ${risk}`}>{risk}</span>
                  {c.category && <span className="tag">{String(c.category).replace(/_/g, " ")}</span>}
                  {(src === "label" || src === "marketing") && (
                    <span className="source-badge">{src}</span>
                  )}
                </div>
                {c.text && <p className="claim-text">{c.text}</p>}
                {c.reason && <p className="claim-reason">{c.reason}</p>}
                {c.rule && <p className="claim-rule">{c.rule}</p>}
                {c.suggestion && (
                  <p className="claim-fix">
                    <span className="fix-label">Fix</span>
                    {c.suggestion}
                  </p>
                )}
              </div>
            );
          })}
        </>
      )}

      {missing.length > 0 && (
        <>
          <h3 className="section-head">Missing required elements</h3>
          <div className="missing">
            {missing.map((m, i) => {
              const risk = normRisk(m.risk);
              return (
                <div key={i} className="missing-item">
                  <span className={`chip ${risk}`}>{risk}</span>
                  <div>
                    <div className="missing-name">{m.element || "Element"}</div>
                    {m.reason && <div className="missing-reason">{m.reason}</div>}
                    {m.rule && <div className="claim-rule">{m.rule}</div>}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {claims.length === 0 && missing.length === 0 && (
        <p className="summary-text">No specific claims were extracted from the text provided.</p>
      )}

      <div className="report-note">
        Model: {report.model || "?"} · Automated pre-review, checking text only — not legal advice.
      </div>
    </div>
  );
}
