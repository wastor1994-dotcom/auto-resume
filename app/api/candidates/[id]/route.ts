import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  resumeDataToCandidatePayload,
  type ResumeData,
} from "@/lib/schema";

export const runtime = "nodejs";

type RouteContext = { params: { id: string } };

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = context.params;
    const candidate = await prisma.candidate.findUnique({ where: { id } });
    if (!candidate) {
      return NextResponse.json({ error: "ไม่พบข้อมูลผู้สมัคร" }, { status: 404 });
    }
    return NextResponse.json({
      candidate: {
        ...candidate,
        createdAt: candidate.createdAt.toISOString(),
        updatedAt: candidate.updatedAt.toISOString(),
        dateOfBirth: candidate.dateOfBirth?.toISOString() ?? null,
      },
    });
  } catch (error) {
    console.error("GET candidate error:", error);
    return NextResponse.json({ error: "โหลดข้อมูลไม่สำเร็จ" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const { id } = context.params;
    const body = (await request.json()) as ResumeData;
    const payload = resumeDataToCandidatePayload(body);

    if (payload.completenessLevel === "blocked") {
      return NextResponse.json(
        { error: "ข้อมูลที่จำเป็นยังไม่ครบ ไม่สามารถบันทึกได้" },
        { status: 400 }
      );
    }

    const candidate = await prisma.candidate.update({
      where: { id },
      data: payload,
    });

    return NextResponse.json({
      candidate: {
        ...candidate,
        createdAt: candidate.createdAt.toISOString(),
        updatedAt: candidate.updatedAt.toISOString(),
        dateOfBirth: candidate.dateOfBirth?.toISOString() ?? null,
      },
    });
  } catch (error) {
    console.error("PATCH candidate error:", error);
    return NextResponse.json({ error: "บันทึกไม่สำเร็จ" }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = context.params;
    await prisma.candidate.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE candidate error:", error);
    return NextResponse.json({ error: "ลบไม่สำเร็จ" }, { status: 500 });
  }
}
