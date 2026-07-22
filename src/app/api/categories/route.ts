import { NextResponse } from "next/server";
import { listCategories } from "@/lib/rules";

export async function GET() {
  return NextResponse.json({ categories: listCategories() });
}
