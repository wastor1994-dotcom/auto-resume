import React from "react";
import { renderToBuffer } from "@react-pdf/renderer";
import path from "path";
import { ResumeTemplateDocument } from "@/components/ResumeTemplate";
import type { PublicResumeData } from "@/lib/schema";

export async function generateResumePdfBuffer(
  data: PublicResumeData
): Promise<Buffer> {
  const logoPath = path.join(process.cwd(), "public", "logo-placeholder.svg");
  const element = (
    <ResumeTemplateDocument data={data} logoPath={logoPath} />
  );
  return renderToBuffer(element);
}
