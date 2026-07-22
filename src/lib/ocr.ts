import { createWorker } from "tesseract.js";

// Runs OCR on an image buffer (png/jpg/webp) and returns the extracted text.
// Each call spins up and tears down its own worker — simplest correct thing
// for occasional label uploads; not meant for high-throughput OCR.
export async function ocrImageBuffer(buffer: Buffer): Promise<string> {
  const worker = await createWorker("eng");
  try {
    const {
      data: { text },
    } = await worker.recognize(buffer);
    return text.trim();
  } finally {
    await worker.terminate();
  }
}
