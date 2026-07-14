import React from "react";
import { renderToBuffer } from "@react-pdf/renderer";
import { ResumeTemplateDocument } from "@/components/ResumeTemplate";
import type { PublicResumeData } from "@/lib/schema";

export async function generateResumePdfBuffer(
  data: PublicResumeData
): Promise<Buffer> {
  const element = <ResumeTemplateDocument data={data} />;
  const buffer = await renderToBuffer(element);
  return Buffer.from(buffer);
}
