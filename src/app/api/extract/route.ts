import { NextRequest, NextResponse } from "next/server";
import { ocrImageBuffer } from "@/lib/ocr";
import { extractPdfText } from "@/lib/pdf";

export const runtime = "nodejs";

const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8MB
const IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);
const PDF_TYPE = "application/pdf";

export async function POST(req: NextRequest) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Expected multipart/form-data with a file." }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }
  if (file.size > MAX_FILE_BYTES) {
    return NextResponse.json({ error: "File is too large (max 8MB)." }, { status: 413 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  try {
    if (IMAGE_TYPES.has(file.type)) {
      const text = await ocrImageBuffer(buffer);
      return NextResponse.json({ text, method: "ocr" });
    }

    if (file.type === PDF_TYPE) {
      const { text, likelyScanned, pages } = await extractPdfText(buffer);
      if (likelyScanned) {
        return NextResponse.json({
          text,
          method: "pdf-text",
          warning:
            `Couldn't find much of a text layer across ${pages} page(s) — this looks like a scanned ` +
            "PDF. We only OCR images directly right now, so export the page as an image (PNG/JPG) " +
            "and upload that instead, or paste the text manually.",
        });
      }
      return NextResponse.json({ text, method: "pdf-text" });
    }

    return NextResponse.json(
      { error: "Unsupported file type. Upload a PNG, JPG, WEBP, or PDF." },
      { status: 400 }
    );
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: `Extraction failed: ${message}` }, { status: 500 });
  }
}
