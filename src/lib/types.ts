export type RiskLevel = "red" | "yellow" | "green";

export interface Claim {
  text: string;
  source: "label" | "marketing";
  risk: RiskLevel;
  category: string;
  reason: string;
  rule: string;
  suggestion: string;
}

export interface MissingElement {
  element: string;
  risk: RiskLevel;
  reason: string;
  rule: string;
}

export interface Report {
  overall_risk: "high" | "medium" | "low";
  summary: string;
  claims: Claim[];
  missing_elements: MissingElement[];
  counts: { red: number; yellow: number; green: number };
  category?: { id: string; label: string };
  model?: string;
}

export interface Category {
  id: string;
  label: string;
}

export interface CheckInput {
  category: string;
  productName?: string;
  // Default flow: everything pasted (or extracted from a file) goes here as one
  // block, and the model classifies each claim's source itself.
  content?: string;
  // Advanced flow: explicit label vs marketing split.
  labelText?: string;
  marketingText?: string;
}

export interface CheckRecord {
  id: string;
  created_at: string;
  category_id: string;
  category_label: string;
  product_name: string | null;
  label_text: string | null;
  marketing_text: string | null;
  model: string | null;
  overall_risk: string | null;
  report_json: string;
}

export interface CheckSummary {
  id: string;
  created_at: string;
  category_id: string;
  category_label: string;
  product_name: string | null;
  overall_risk: string | null;
  counts: { red: number; yellow: number; green: number } | null;
}
