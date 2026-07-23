import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // tesseract.js and pdf-parse resolve worker paths relative to their own
  // package location at runtime — bundling them breaks that.
  serverExternalPackages: ["tesseract.js", "pdf-parse", "pdfjs-dist"],
};

export default nextConfig;
