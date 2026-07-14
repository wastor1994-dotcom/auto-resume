import Anthropic from "@anthropic-ai/sdk";
import {
  emptyResumeData,
  type ResumeData,
  withUpdatedMeta,
} from "@/lib/schema";

const EXTRACTION_PROMPT = `You are a resume data extraction assistant for a Thai recruitment agency.

Extract ONLY information explicitly present in the resume text.
Rules:
- Do NOT invent, guess, or infer missing data.
- If a field is not found, use null for nullable fields or empty string/array as appropriate.
- Support Thai and English mixed content. Do not translate.
- Return ONLY valid JSON matching this exact structure:

{
  "personalInfo": {
    "fullName": "",
    "position": "",
    "photoUrl": null,
    "phone": "",
    "email": "",
    "address": "",
    "dateOfBirth": null,
    "age": null,
    "nationality": null
  },
  "summary": "",
  "workExperience": [
    {
      "company": "",
      "position": "",
      "startDate": "",
      "endDate": "",
      "isCurrent": false,
      "responsibilities": [""]
    }
  ],
  "education": [
    {
      "institution": "",
      "degree": "",
      "fieldOfStudy": "",
      "graduationYear": "",
      "gpa": null
    }
  ],
  "skills": [""],
  "languages": [{ "language": "", "level": "" }],
  "certificates": [""],
  "references": [{ "name": "", "position": "", "contact": "" }],
  "meta": {
    "completenessLevel": "complete",
    "missingRequiredFields": [],
    "missingRecommendedFields": []
  }
}`;

function parseJsonResponse(content: string): Partial<ResumeData> {
  const cleaned = content
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(cleaned) as Partial<ResumeData>;
}

function normalizeExtracted(data: Partial<ResumeData>): ResumeData {
  const base = emptyResumeData();
  return withUpdatedMeta({
    ...base,
    ...data,
    personalInfo: { ...base.personalInfo, ...(data.personalInfo ?? {}) },
    workExperience: data.workExperience ?? [],
    education: data.education ?? [],
    skills: data.skills ?? [],
    languages: data.languages ?? [],
    certificates: data.certificates ?? [],
    references: data.references ?? [],
    fieldSources: {},
  });
}

export function hasAnthropicApiKey(): boolean {
  const key = process.env.ANTHROPIC_API_KEY?.trim();
  return Boolean(key && key !== "your-anthropic-api-key-here");
}

export function createManualResumeData(options?: {
  sourceFileName?: string;
  lowConfidence?: boolean;
}): ResumeData {
  const empty = emptyResumeData();
  return withUpdatedMeta({
    ...empty,
    sourceFileName: options?.sourceFileName,
    meta: {
      ...empty.meta,
      lowConfidence: options?.lowConfidence ?? true,
    },
  });
}

export async function extractResumeData(
  rawText: string,
  options?: { lowConfidence?: boolean; sourceFileName?: string }
): Promise<ResumeData> {
  if (!hasAnthropicApiKey()) {
    return createManualResumeData({
      sourceFileName: options?.sourceFileName,
      lowConfidence: true,
    });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY!;

  if (!rawText.trim()) {
    const empty = emptyResumeData();
    return withUpdatedMeta({
      ...empty,
      meta: {
        ...empty.meta,
        lowConfidence: true,
      },
      sourceFileName: options?.sourceFileName,
    });
  }

  const client = new Anthropic({ apiKey });
  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 4096,
    messages: [
      {
        role: "user",
        content: `${EXTRACTION_PROMPT}\n\nResume text:\n${rawText.slice(0, 50000)}`,
      },
    ],
  });

  const textBlock = response.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("AI extraction returned no text content");
  }

  const extracted = normalizeExtracted(parseJsonResponse(textBlock.text));
  return withUpdatedMeta({
    ...extracted,
    sourceFileName: options?.sourceFileName,
    meta: {
      ...extracted.meta,
      lowConfidence: options?.lowConfidence ?? false,
    },
  });
}
