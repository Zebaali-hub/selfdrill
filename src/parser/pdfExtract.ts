// ============================================================================
// pdfExtract.ts
//
// Client-side PDF text extraction via pdf.js. No server, no API calls.
// ============================================================================

import * as pdfjsLib from "pdfjs-dist";
// Vite: import the worker as a URL so pdf.js can spin it up client-side.
import workerSrc from "pdfjs-dist/build/pdf.worker.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;

export async function extractTextFromPdf(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: buffer });
  const pdf = await loadingTask.promise;

  const pageTexts: string[] = [];
  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();

    // Reconstruct rough line breaks using the y-position of each text item,
    // since pdf.js gives us a flat stream of positioned text fragments.
    let lastY: number | null = null;
    let line = "";
    const lines: string[] = [];

    for (const item of content.items as Array<{ str: string; transform: number[] }>) {
      const y = item.transform[5];
      if (lastY !== null && Math.abs(y - lastY) > 2) {
        lines.push(line);
        line = "";
      }
      line += item.str;
      lastY = y;
    }
    if (line) lines.push(line);
    pageTexts.push(lines.join("\n"));
  }

  return pageTexts.join("\n\n");
}
