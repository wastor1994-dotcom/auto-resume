import { detectParserType } from "@/lib/file-utils";
import { parseDocx } from "@/lib/parsers/docx-parser";
import { parseImageWithOcr, parseTextFile } from "@/lib/parsers/ocr-parser";
import { parsePdf } from "@/lib/parsers/pdf-parser";

export interface ParseResult {
  text: string;
  usedOcr: boolean;
  parserType: string;
}

export async function parseResumeFile(
  buffer: Buffer,
  filename: string
): Promise<ParseResult> {
  const parserType = detectParserType(filename);

  switch (parserType) {
    case "pdf": {
      const result = await parsePdf(buffer);
      return { ...result, parserType: "pdf" };
    }
    case "docx": {
      const text = await parseDocx(buffer);
      return { text, usedOcr: false, parserType: "docx" };
    }
    case "text": {
      const text = await parseTextFile(buffer);
      return { text, usedOcr: false, parserType: "text" };
    }
    case "ocr":
    default: {
      const text = await parseImageWithOcr(buffer);
      return { text, usedOcr: true, parserType: "ocr" };
    }
  }
}
