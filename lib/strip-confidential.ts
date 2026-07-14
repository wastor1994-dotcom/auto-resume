import type { PublicResumeData, ResumeData } from "./schema";

export function stripConfidentialFields(data: ResumeData): PublicResumeData {
  const { phone: _phone, email: _email, ...safePersonalInfo } = data.personalInfo;

  return {
    personalInfo: safePersonalInfo,
    summary: data.summary,
    workExperience: data.workExperience,
    education: data.education,
    skills: data.skills,
    languages: data.languages,
    certificates: data.certificates,
    references: data.references,
    isFreshGraduate: data.isFreshGraduate,
  };
}

export function assertNoConfidentialFields(data: PublicResumeData): void {
  const personal = data.personalInfo as Record<string, unknown>;
  if ("phone" in personal || "email" in personal) {
    throw new Error("Confidential fields must not be present in PDF payload");
  }
}
