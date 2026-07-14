import { NextRequest, NextResponse } from "next/server";
import {
  createManualResumeData,
  extractResumeData,
  hasAnthropicApiKey,
} from "@/lib/ai-extract";
import { isAllowedFile } from "@/lib/file-utils";
import { parseResumeFile } from "@/lib/parsers";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "ไม่พบไฟล์ที่อัปโหลด" }, { status: 400 });
    }

    const validationError = isAllowedFile(file.name, file.size);
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    // Manual mode when no API key — still try to extract raw text for reference
    if (!hasAnthropicApiKey()) {
      let rawText = "";
      try {
        const parsed = await parseResumeFile(buffer, file.name);
        rawText = parsed.text;
      } catch {
        rawText = "";
      }

      const data = createManualResumeData({
        sourceFileName: file.name,
        lowConfidence: true,
      });

      return NextResponse.json({
        data,
        mode: "manual",
        rawText,
        message:
          "ยังไม่ได้ตั้งค่า ANTHROPIC_API_KEY — กรุณากรอกข้อมูลด้วยตนเอง (ข้อความจากไฟล์แสดงด้านข้างเพื่ออ้างอิง)",
      });
    }

    const { text, usedOcr } = await parseResumeFile(buffer, file.name);

    if (!text.trim()) {
      return NextResponse.json(
        {
          data: createManualResumeData({
            sourceFileName: file.name,
            lowConfidence: true,
          }),
          mode: "manual",
          rawText: "",
          message:
            "ไม่สามารถดึงข้อความจากไฟล์ได้ กรุณากรอกข้อมูลด้วยตนเองในหน้า Preview",
        },
        { status: 200 }
      );
    }

    const data = await extractResumeData(text, {
      lowConfidence: usedOcr,
      sourceFileName: file.name,
    });

    return NextResponse.json({ data, mode: "ai", rawText: text });
  } catch (error) {
    console.error("parse-resume error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "เกิดข้อผิดพลาดในการประมวลผล Resume",
      },
      { status: 500 }
    );
  }
}
