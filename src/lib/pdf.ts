import { PDFParse } from "pdf-parse";

export interface PdfExtractResult {
  text: string;
  pages: number;
  // true when the PDF has little/no extractable text layer (likely a scan) —
  // callers should suggest uploading as an image so OCR can run instead.
  likelyScanned: boolean;
}

const MIN_CHARS_PER_PAGE = 20;

export async function extractPdfText(buffer: Buffer): Promise<PdfExtractResult> {
  const parser = new PDFParse({ data: buffer });
  try {
    const result = await parser.getText();
    const text = result.text.trim();
    const pages = result.total ?? 1;
    return {
      text,
      pages,
      likelyScanned: text.length < MIN_CHARS_PER_PAGE * Math.max(pages, 1),
    };
  } finally {
    await parser.destroy();
  }
}
