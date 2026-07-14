export type FieldSource = "extracted" | "manual";

export type CompletenessLevel = "complete" | "warning" | "blocked";

export interface WorkExperience {
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  responsibilities: string[];
}

export interface Education {
  institution: string;
  degree: string;
  fieldOfStudy: string;
  graduationYear: string;
  gpa: string | null;
}

export interface Language {
  language: string;
  level: string;
}

export interface Reference {
  name: string;
  position: string;
  contact: string;
}

export interface PersonalInfo {
  fullName: string;
  position: string;
  photoUrl: string | null;
  phone: string;
  email: string;
  address: string;
  dateOfBirth: string | null;
  age: number | null;
  nationality: string | null;
}

export interface ResumeMeta {
  completenessLevel: CompletenessLevel;
  missingRequiredFields: string[];
  missingRecommendedFields: string[];
  lowConfidence?: boolean;
}

export interface ResumeData {
  personalInfo: PersonalInfo;
  summary: string;
  workExperience: WorkExperience[];
  education: Education[];
  skills: string[];
  languages: Language[];
  certificates: string[];
  references: Reference[];
  meta: ResumeMeta;
  isFreshGraduate?: boolean;
  sourceFileName?: string;
  fieldSources?: Record<string, FieldSource>;
}

export interface PublicResumeData {
  personalInfo: Omit<PersonalInfo, "phone" | "email">;
  summary: string;
  workExperience: WorkExperience[];
  education: Education[];
  skills: string[];
  languages: Language[];
  certificates: string[];
  references: Reference[];
  isFreshGraduate?: boolean;
}

export const REQUIRED_FIELDS = [
  "personalInfo.fullName",
  "personalInfo.phone",
  "personalInfo.email",
] as const;

export const RECOMMENDED_FIELDS = [
  "personalInfo.position",
  "workExperience",
  "education",
] as const;

export function emptyResumeData(): ResumeData {
  return {
    personalInfo: {
      fullName: "",
      position: "",
      photoUrl: null,
      phone: "",
      email: "",
      address: "",
      dateOfBirth: null,
      age: null,
      nationality: null,
    },
    summary: "",
    workExperience: [],
    education: [],
    skills: [],
    languages: [],
    certificates: [],
    references: [],
    meta: {
      completenessLevel: "blocked",
      missingRequiredFields: [...REQUIRED_FIELDS],
      missingRecommendedFields: [...RECOMMENDED_FIELDS],
    },
    isFreshGraduate: false,
    fieldSources: {},
  };
}

export function getFieldValue(data: ResumeData, path: string): unknown {
  const parts = path.split(".");
  let current: unknown = data;
  for (const part of parts) {
    if (current == null || typeof current !== "object") return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return current;
}

export function isFieldEmpty(data: ResumeData, path: string): boolean {
  const value = getFieldValue(data, path);
  if (value == null) return true;
  if (typeof value === "string") return value.trim() === "";
  if (Array.isArray(value)) return value.length === 0;
  return false;
}

export function computeCompleteness(data: ResumeData): ResumeMeta {
  const missingRequiredFields: string[] = [];
  const missingRecommendedFields: string[] = [];

  for (const field of REQUIRED_FIELDS) {
    if (isFieldEmpty(data, field)) missingRequiredFields.push(field);
  }

  for (const field of RECOMMENDED_FIELDS) {
    if (field === "workExperience" && data.isFreshGraduate) continue;
    if (isFieldEmpty(data, field)) missingRecommendedFields.push(field);
  }

  let completenessLevel: CompletenessLevel = "complete";
  if (missingRequiredFields.length > 0) {
    completenessLevel = "blocked";
  } else if (missingRecommendedFields.length > 0) {
    completenessLevel = "warning";
  }

  return {
    ...data.meta,
    completenessLevel,
    missingRequiredFields,
    missingRecommendedFields,
  };
}

export function withUpdatedMeta(data: ResumeData): ResumeData {
  const meta = computeCompleteness(data);
  return { ...data, meta };
}

export function buildPdfFilename(data: ResumeData): string {
  const name =
    data.personalInfo.fullName.trim().replace(/\s+/g, "_") || "Unknown";
  const position =
    data.personalInfo.position.trim().replace(/\s+/g, "_") || "NoPosition";
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `Resume_${name}_${position}_${date}.pdf`;
}

export function fieldLabel(path: string): string {
  const labels: Record<string, string> = {
    "personalInfo.fullName": "ชื่อ-นามสกุล",
    "personalInfo.phone": "เบอร์โทรศัพท์",
    "personalInfo.email": "อีเมล",
    "personalInfo.position": "ตำแหน่งที่สมัคร",
    workExperience: "ประสบการณ์ทำงาน",
    education: "ประวัติการศึกษา",
  };
  return labels[path] ?? path;
}
