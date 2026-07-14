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

    let rawText = "";
    let usedOcr = false;
    try {
      const parsed = await parseResumeFile(buffer, file.name);
      rawText = parsed.text;
      usedOcr = parsed.usedOcr;
    } catch {
      rawText = "";
    }

    // No API key → manual mode: form stays empty, raw text shown for copy-paste
    if (!hasAnthropicApiKey()) {
      const data = createManualResumeData({
        sourceFileName: file.name,
        lowConfidence: usedOcr || !rawText.trim(),
      });

      return NextResponse.json({
        data,
        mode: "manual",
        rawText,
        message: rawText.trim()
          ? "โหมดไม่มี API Key — ฟอร์มยังว่าง ให้คัดลอกข้อความจากแผงด้านขวาไปใส่ในช่องเอง"
          : "ดึงข้อความจากไฟล์ไม่สำเร็จ — กรุณากรอกข้อมูลด้วยตนเอง",
      });
    }

    if (!rawText.trim()) {
      return NextResponse.json({
        data: createManualResumeData({
          sourceFileName: file.name,
          lowConfidence: true,
        }),
        mode: "manual",
        rawText: "",
        message:
          "ไม่สามารถดึงข้อความจากไฟล์ได้ กรุณากรอกข้อมูลด้วยตนเองในหน้า Preview",
      });
    }

    const data = await extractResumeData(rawText, {
      lowConfidence: usedOcr,
      sourceFileName: file.name,
    });

    return NextResponse.json({ data, mode: "ai", rawText });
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
