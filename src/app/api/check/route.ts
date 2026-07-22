import { NextRequest, NextResponse } from "next/server";
import { getCategory, buildUserMessage } from "@/lib/rules";
import { runGroqCheck, GroqError } from "@/lib/groq";
import { saveCheck } from "@/lib/db";
import type { CheckInput } from "@/lib/types";

export async function POST(req: NextRequest) {
  let payload: CheckInput;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { category, productName, content, labelText, marketingText } = payload || {};
  const cat = getCategory(category);
  if (!cat) {
    return NextResponse.json({ error: "Unknown or missing category." }, { status: 400 });
  }

  const hasContent = !!(content && content.trim());
  const hasStructured =
    !!(labelText && labelText.trim()) || !!(marketingText && marketingText.trim());
  if (!hasContent && !hasStructured) {
    return NextResponse.json(
      { error: "Paste your claims or upload a label to check." },
      { status: 400 }
    );
  }

  const userMessage = buildUserMessage({ productName, content, labelText, marketingText });

  try {
    const report = await runGroqCheck(cat.systemPrompt, userMessage);
    report.category = { id: cat.id, label: cat.label };

    const record = saveCheck({
      categoryId: cat.id,
      categoryLabel: cat.label,
      productName,
      // In the default combined flow we persist the pasted content in the
      // label_text column so history can show what was submitted.
      labelText: hasStructured ? labelText : content,
      marketingText: hasStructured ? marketingText : undefined,
      report,
    });

    return NextResponse.json({ ...report, id: record.id });
  } catch (e) {
    if (e instanceof GroqError) {
      return NextResponse.json({ error: e.message, detail: e.detail }, { status: e.status });
    }
    return NextResponse.json({ error: "Unexpected server error." }, { status: 500 });
  }
}
