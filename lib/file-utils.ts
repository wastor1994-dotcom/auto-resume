export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export const ALLOWED_EXTENSIONS = [
  ".pdf",
  ".docx",
  ".doc",
  ".txt",
  ".rtf",
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
] as const;

export type AllowedExtension = (typeof ALLOWED_EXTENSIONS)[number];

export function getFileExtension(filename: string): string {
  const dot = filename.lastIndexOf(".");
  return dot >= 0 ? filename.slice(dot).toLowerCase() : "";
}

export function isAllowedFile(filename: string, size: number): string | null {
  const ext = getFileExtension(filename);
  if (!ALLOWED_EXTENSIONS.includes(ext as AllowedExtension)) {
    return "รองรับเฉพาะไฟล์ PDF, DOCX, DOC, TXT, RTF, JPG, PNG, WEBP";
  }
  if (size > MAX_FILE_SIZE) {
    return "ไฟล์ใหญ่เกิน 10MB กรุณาเลือกไฟล์ที่เล็กกว่า";
  }
  return null;
}

export function detectParserType(filename: string): "pdf" | "docx" | "text" | "ocr" {
  const ext = getFileExtension(filename);
  if (ext === ".pdf") return "pdf";
  if (ext === ".docx" || ext === ".doc") return "docx";
  if (ext === ".txt" || ext === ".rtf") return "text";
  return "ocr";
}
