import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // tesseract.js and better-sqlite3 resolve worker/native paths relative to
  // their own package location at runtime — bundling them breaks that.
  serverExternalPackages: ["tesseract.js", "better-sqlite3", "pdf-parse", "pdfjs-dist"],
};

export default nextConfig;
