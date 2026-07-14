import { NextRequest, NextResponse } from "next/server";
import { generateResumePdfBuffer } from "@/lib/generate-resume-pdf";
import {
  assertNoConfidentialFields,
  stripConfidentialFields,
} from "@/lib/strip-confidential";
import {
  buildPdfFilename,
  type ResumeData,
  withUpdatedMeta,
} from "@/lib/schema";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ResumeData;
    const data = withUpdatedMeta(body);

    if (data.meta.completenessLevel === "blocked") {
      return NextResponse.json(
        {
          error: `ข้อมูลที่จำเป็นยังไม่ครบ: ${data.meta.missingRequiredFields.join(", ")}`,
        },
        { status: 400 }
      );
    }

    const publicData = stripConfidentialFields(data);
    assertNoConfidentialFields(publicData);

    const pdfBuffer = await generateResumePdfBuffer(publicData);
    const filename = buildPdfFilename(data);

    return new NextResponse(new Uint8Array(pdfBuffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`,
      },
    });
  } catch (error) {
    console.error("generate-pdf error:", error);
    const detail = error instanceof Error ? error.message : "unknown error";
    return NextResponse.json(
      { error: `Export PDF ไม่สำเร็จ: ${detail}` },
      { status: 500 }
    );
  }
}
