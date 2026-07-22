import { NextRequest, NextResponse } from "next/server";
import { getCheck, deleteCheck } from "@/lib/db";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const record = getCheck(id);
  if (!record) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  return NextResponse.json({
    id: record.id,
    created_at: record.created_at,
    category_id: record.category_id,
    category_label: record.category_label,
    product_name: record.product_name,
    label_text: record.label_text,
    marketing_text: record.marketing_text,
    report: JSON.parse(record.report_json),
  });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ok = deleteCheck(id);
  if (!ok) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
