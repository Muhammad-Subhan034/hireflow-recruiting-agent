import { hfVisionExtract } from "./hf";

const IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/jpg", "image/webp"]);

// pdfjs-dist (via pdf-parse) references DOMMatrix (a browser API) even for plain
// text extraction. It's present in local dev's Node process but absent in
// Vercel's serverless runtime — polyfill it lazily before parsing a PDF.
async function ensurePdfPolyfills() {
  if (typeof (globalThis as Record<string, unknown>).DOMMatrix === "undefined") {
    const { default: DOMMatrix } = await import("dommatrix");
    (globalThis as Record<string, unknown>).DOMMatrix = DOMMatrix;
  }
}

export async function extractResumeText(file: File): Promise<string> {
  const name = file.name.toLowerCase();
  const type = file.type;

  if (name.endsWith(".pdf") || type === "application/pdf") {
    await ensurePdfPolyfills();
    const buffer = Buffer.from(await file.arrayBuffer());
    const { PDFParse } = await import("pdf-parse");
    const parser = new PDFParse({ data: buffer });
    try {
      const result = await parser.getText();
      return result.text;
    } finally {
      await parser.destroy();
    }
  }

  if (name.endsWith(".docx") || type.includes("wordprocessingml")) {
    const buffer = Buffer.from(await file.arrayBuffer());
    const mammoth = await import("mammoth");
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  if (IMAGE_TYPES.has(type) || /\.(png|jpe?g|webp)$/i.test(name)) {
    const buffer = Buffer.from(await file.arrayBuffer());
    const base64 = buffer.toString("base64");
    const text = await hfVisionExtract(base64, type || "image/png");
    if (!text) {
      throw new Error(
        "Could not read that image — the vision model call failed or returned nothing. Try a clearer photo/scan, or upload a PDF/DOCX instead."
      );
    }
    return text;
  }

  // .txt and anything else readable as plain text
  const buffer = Buffer.from(await file.arrayBuffer());
  return buffer.toString("utf-8");
}
