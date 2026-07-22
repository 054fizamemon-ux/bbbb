import Database from "better-sqlite3";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import type { CheckRecord, CheckSummary, Report } from "@/lib/types";

// DATA_DIR lets a hosting platform point the SQLite file at a persistent disk
// (e.g. Render's mounted volume). Falls back to ./data for local dev.
const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "claims-check.sqlite3");

declare global {
  var __claimsCheckDb: Database.Database | undefined;
}

function createDb(): Database.Database {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS checks (
      id TEXT PRIMARY KEY,
      created_at TEXT NOT NULL,
      category_id TEXT NOT NULL,
      category_label TEXT NOT NULL,
      product_name TEXT,
      label_text TEXT,
      marketing_text TEXT,
      model TEXT,
      overall_risk TEXT,
      report_json TEXT NOT NULL
    );
  `);
  return db;
}

function getDb(): Database.Database {
  if (!global.__claimsCheckDb) {
    global.__claimsCheckDb = createDb();
  }
  return global.__claimsCheckDb;
}

export function saveCheck(input: {
  categoryId: string;
  categoryLabel: string;
  productName?: string;
  labelText?: string;
  marketingText?: string;
  report: Report;
}): CheckRecord {
  const db = getDb();
  const id = crypto.randomUUID();
  const created_at = new Date().toISOString();
  const row: CheckRecord = {
    id,
    created_at,
    category_id: input.categoryId,
    category_label: input.categoryLabel,
    product_name: input.productName?.trim() || null,
    label_text: input.labelText || null,
    marketing_text: input.marketingText || null,
    model: input.report.model || null,
    overall_risk: input.report.overall_risk || null,
    report_json: JSON.stringify(input.report),
  };
  db.prepare(
    `INSERT INTO checks
      (id, created_at, category_id, category_label, product_name, label_text, marketing_text, model, overall_risk, report_json)
     VALUES (@id, @created_at, @category_id, @category_label, @product_name, @label_text, @marketing_text, @model, @overall_risk, @report_json)`
  ).run(row);
  return row;
}

export function listChecks(): CheckSummary[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT id, created_at, category_id, category_label, product_name, overall_risk, report_json
       FROM checks ORDER BY created_at DESC LIMIT 200`
    )
    .all() as CheckRecord[];
  return rows.map((r) => {
    let counts: CheckSummary["counts"] = null;
    try {
      counts = (JSON.parse(r.report_json) as Report).counts;
    } catch {
      counts = null;
    }
    return {
      id: r.id,
      created_at: r.created_at,
      category_id: r.category_id,
      category_label: r.category_label,
      product_name: r.product_name,
      overall_risk: r.overall_risk,
      counts,
    };
  });
}

export function getCheck(id: string): CheckRecord | null {
  const db = getDb();
  const row = db.prepare(`SELECT * FROM checks WHERE id = ?`).get(id) as CheckRecord | undefined;
  return row || null;
}

export function deleteCheck(id: string): boolean {
  const db = getDb();
  const result = db.prepare(`DELETE FROM checks WHERE id = ?`).run(id);
  return result.changes > 0;
}

export function clearChecks(): void {
  const db = getDb();
  db.prepare(`DELETE FROM checks`).run();
}
