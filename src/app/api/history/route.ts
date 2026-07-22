import { NextResponse } from "next/server";
import { listChecks, clearChecks } from "@/lib/db";

export async function GET() {
  return NextResponse.json({ checks: listChecks() });
}

export async function DELETE() {
  clearChecks();
  return NextResponse.json({ ok: true });
}
