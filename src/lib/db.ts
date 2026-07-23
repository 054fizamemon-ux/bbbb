// Dependency-free history store backed by a single JSON file.
//
// We deliberately avoid a native module (e.g. better-sqlite3): those can hard-
// crash the process on constrained hosts like Render's free tier. A JSON file
// is more than enough for a single-user, ~200-row history and runs anywhere.
//
// DATA_DIR lets a host point this at a persistent disk; defaults to ./data.

import fs from "fs";
import path from "path";
import crypto from "crypto";
import type { CheckRecord, CheckSummary, Report } from "@/lib/types";

const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "history.json");
const MAX_ROWS = 200;

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function readAll(): CheckRecord[] {
  try {
    const raw = fs.readFileSync(DB_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CheckRecord[]) : [];
  } catch {
    // missing or corrupt file — start clean
    return [];
  }
}

function writeAll(rows: CheckRecord[]) {
  ensureDir();
  // atomic write: temp file + rename, so a crash mid-write can't corrupt history
  const tmp = `${DB_PATH}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(rows), "utf8");
  fs.renameSync(tmp, DB_PATH);
}

export function saveCheck(input: {
  categoryId: string;
  categoryLabel: string;
  productName?: string;
  labelText?: string;
  marketingText?: string;
  report: Report;
}): CheckRecord {
  const row: CheckRecord = {
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
    category_id: input.categoryId,
    category_label: input.categoryLabel,
    product_name: input.productName?.trim() || null,
    label_text: input.labelText || null,
    marketing_text: input.marketingText || null,
    model: input.report.model || null,
    overall_risk: input.report.overall_risk || null,
    report_json: JSON.stringify(input.report),
  };
  const rows = readAll();
  rows.unshift(row);
  writeAll(rows.slice(0, MAX_ROWS));
  return row;
}

export function listChecks(): CheckSummary[] {
  return readAll().map((r) => {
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
  return readAll().find((r) => r.id === id) || null;
}

export function deleteCheck(id: string): boolean {
  const rows = readAll();
  const next = rows.filter((r) => r.id !== id);
  if (next.length === rows.length) return false;
  writeAll(next);
  return true;
}

export function clearChecks(): void {
  writeAll([]);
}
