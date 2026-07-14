export async function parsePdf(buffer: Buffer): Promise<{ text: string; usedOcr: boolean }> {
  const pdfParse = (await import("pdf-parse")).default;
  const result = await pdfParse(buffer);
  const text = (result.text ?? "").trim();

  if (text.length >= 80) {
    return { text, usedOcr: false };
  }

  const { parseImageWithOcr } = await import("./ocr-parser");
  const ocrText = await parseImageWithOcr(buffer);
  return { text: ocrText || text, usedOcr: true };
}
