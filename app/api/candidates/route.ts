import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  candidateToResumeData,
  resumeDataToCandidatePayload,
  type ResumeData,
} from "@/lib/schema";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim();
    const status = searchParams.get("status")?.trim();
    const dateFrom = searchParams.get("dateFrom");
    const dateTo = searchParams.get("dateTo");

    const where: {
      OR?: Array<{ fullName?: { contains: string }; position?: { contains: string } }>;
      completenessLevel?: string;
      createdAt?: { gte?: Date; lte?: Date };
    } = {};

    if (search) {
      where.OR = [
        { fullName: { contains: search } },
        { position: { contains: search } },
      ];
    }
    if (status) where.completenessLevel = status;
    if (dateFrom || dateTo) {
      where.createdAt = {};
      if (dateFrom) where.createdAt.gte = new Date(dateFrom);
      if (dateTo) where.createdAt.lte = new Date(dateTo);
    }

    const candidates = await prisma.candidate.findMany({
      where,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        fullName: true,
        position: true,
        completenessLevel: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({
      candidates: candidates.map((c) => ({
        ...c,
        createdAt: c.createdAt.toISOString(),
        updatedAt: c.updatedAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("GET candidates error:", error);
    return NextResponse.json({ error: "โหลดข้อมูลไม่สำเร็จ" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ResumeData;
    const payload = resumeDataToCandidatePayload(body);

    if (payload.completenessLevel === "blocked") {
      return NextResponse.json(
        { error: "ข้อมูลที่จำเป็นยังไม่ครบ ไม่สามารถบันทึกได้" },
        { status: 400 }
      );
    }

    const candidate = await prisma.candidate.create({ data: payload });
    return NextResponse.json({
      candidate: {
        ...candidate,
        createdAt: candidate.createdAt.toISOString(),
        updatedAt: candidate.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("POST candidates error:", error);
    return NextResponse.json({ error: "บันทึกไม่สำเร็จ" }, { status: 500 });
  }
}
