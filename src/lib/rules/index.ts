// Registry of categories. Adding a category = add a file and register it here.

import supplements from "./supplements";
import cosmetics from "./cosmetics";
import type { Category } from "@/lib/types";

export interface RuleCategory {
  id: string;
  label: string;
  systemPrompt: string;
}

const CATEGORIES: Record<string, RuleCategory> = {
  [supplements.id]: supplements,
  [cosmetics.id]: cosmetics,
};

export function getCategory(id: string | undefined | null): RuleCategory | null {
  if (!id) return null;
  return CATEGORIES[id] || null;
}

export function listCategories(): Category[] {
  return Object.values(CATEGORIES).map((c) => ({ id: c.id, label: c.label }));
}

interface UserMessageInput {
  productName?: string;
  content?: string;
  labelText?: string;
  marketingText?: string;
}

// Build the user-turn content from the submitted fields.
// Two shapes:
//  • Structured (advanced): explicit LABEL TEXT + MARKETING COPY blocks.
//  • Combined (default): one CONTENT block; the model infers each claim's source.
export function buildUserMessage({
  productName,
  content,
  labelText,
  marketingText,
}: UserMessageInput): string {
  const parts: string[] = [];
  if (productName && productName.trim()) {
    parts.push(`PRODUCT NAME: ${productName.trim()}`);
  }

  const hasStructured =
    (labelText && labelText.trim()) || (marketingText && marketingText.trim());

  if (hasStructured) {
    parts.push(
      'LABEL TEXT (source = "label"):\n' +
        (labelText && labelText.trim() ? labelText.trim() : "(none provided)")
    );
    parts.push(
      'MARKETING COPY (source = "marketing"):\n' +
        (marketingText && marketingText.trim() ? marketingText.trim() : "(none provided)")
    );
  } else {
    parts.push(
      "CONTENT TO REVIEW (this may contain both on-package label text and marketing " +
        'copy mixed together — classify each claim\'s "source" as "label" or ' +
        '"marketing" as best you can from context):\n' +
        (content && content.trim() ? content.trim() : "(none provided)")
    );
  }

  parts.push("Review the text above and return the JSON report exactly as specified.");
  return parts.join("\n\n");
}
