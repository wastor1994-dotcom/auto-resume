"use client";

import { EditableField } from "@/components/EditableField";
import { PhotoUpload } from "@/components/PhotoUpload";
import {
  fieldLabel,
  type Education,
  type ResumeData,
  type WorkExperience,
} from "@/lib/schema";

interface CandidateDetailViewProps {
  data: ResumeData;
  onChange: (data: ResumeData) => void;
  showActions?: boolean;
  onExport?: () => void;
  exporting?: boolean;
}

function getValidation(
  data: ResumeData,
  path: string
): "none" | "required" | "recommended" {
  if (data.meta.missingRequiredFields.includes(path)) return "required";
  if (data.meta.missingRecommendedFields.includes(path)) return "recommended";
  return "none";
}

function updatePersonalInfo(
  data: ResumeData,
  key: keyof ResumeData["personalInfo"],
  value: string | number | null
): ResumeData {
  return {
    ...data,
    personalInfo: { ...data.personalInfo, [key]: value },
  };
}

export function CandidateDetailView({
  data,
  onChange,
  showActions = true,
  onExport,
  exporting = false,
}: CandidateDetailViewProps) {
  const blocked = data.meta.completenessLevel === "blocked";
  const warning = data.meta.completenessLevel === "warning";

  const updateWork = (index: number, patch: Partial<WorkExperience>) => {
    const workExperience = [...data.workExperience];
    workExperience[index] = { ...workExperience[index], ...patch };
    onChange({ ...data, workExperience });
  };

  const updateEducation = (index: number, patch: Partial<Education>) => {
    const education = [...data.education];
    education[index] = { ...education[index], ...patch };
    onChange({ ...data, education });
  };

  return (
    <div className="space-y-6">
      {blocked && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          กรุณากรอกข้อมูลที่จำเป็นก่อน Export:{" "}
          {data.meta.missingRequiredFields.map(fieldLabel).join(", ")}
        </div>
      )}
      {warning && (
        <div className="rounded-lg border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-800">
          ข้อมูลแนะนำที่ยังไม่ครบ:{" "}
          {data.meta.missingRecommendedFields.map(fieldLabel).join(", ")}
        </div>
      )}
      {data.meta.lowConfidence && (
        <div className="rounded-lg border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-800">
          ระบบดึงข้อมูลได้ไม่ครบ (อาจเป็นไฟล์สแกนคุณภาพต่ำ) กรุณาตรวจสอบเป็นพิเศษ
        </div>
      )}

      <section className="rounded-xl border bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold">ข้อมูลส่วนตัว</h2>
        <div className="mb-4">
          <PhotoUpload
            value={data.personalInfo.photoUrl}
            onChange={(v) => onChange(updatePersonalInfo(data, "photoUrl", v))}
          />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <EditableField
            label="ชื่อ-นามสกุล"
            value={data.personalInfo.fullName}
            onChange={(v) => onChange(updatePersonalInfo(data, "fullName", v))}
            validation={getValidation(data, "personalInfo.fullName")}
          />
          <EditableField
            label="ตำแหน่งที่สมัคร"
            value={data.personalInfo.position}
            onChange={(v) => onChange(updatePersonalInfo(data, "position", v))}
            validation={getValidation(data, "personalInfo.position")}
          />
          <EditableField
            label="เบอร์โทรศัพท์ (ไม่แสดงใน PDF)"
            value={data.personalInfo.phone}
            onChange={(v) => onChange(updatePersonalInfo(data, "phone", v))}
            validation={getValidation(data, "personalInfo.phone")}
            type="tel"
          />
          <EditableField
            label="อีเมล (ไม่แสดงใน PDF)"
            value={data.personalInfo.email}
            onChange={(v) => onChange(updatePersonalInfo(data, "email", v))}
            validation={getValidation(data, "personalInfo.email")}
            type="email"
          />
          <EditableField
            label="ที่อยู่"
            value={data.personalInfo.address}
            onChange={(v) => onChange(updatePersonalInfo(data, "address", v))}
          />
          <EditableField
            label="อายุ"
            value={data.personalInfo.age?.toString() ?? ""}
            onChange={(v) =>
              onChange(updatePersonalInfo(data, "age", v ? Number(v) : null))
            }
            type="number"
          />
        </div>
        <label className="mt-4 flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={data.isFreshGraduate ?? false}
            onChange={(e) =>
              onChange({ ...data, isFreshGraduate: e.target.checked })
            }
          />
          ผู้สมัครไม่มีประสบการณ์ทำงาน (Fresh Graduate)
        </label>
      </section>

      <section className="rounded-xl border bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">ประสบการณ์ทำงาน</h2>
          <button
            type="button"
            className="text-sm text-brand-primary hover:underline"
            onClick={() =>
              onChange({
                ...data,
                workExperience: [
                  ...data.workExperience,
                  {
                    company: "",
                    position: "",
                    startDate: "",
                    endDate: "",
                    isCurrent: false,
                    responsibilities: [""],
                  },
                ],
              })
            }
          >
            + เพิ่มรายการ
          </button>
        </div>
        {data.workExperience.length === 0 ? (
          <p
            className={`text-sm ${
              getValidation(data, "workExperience") === "recommended"
                ? "rounded border border-yellow-300 bg-yellow-50 p-3 text-yellow-800"
                : "text-gray-500"
            }`}
          >
            ยังไม่มีประสบการณ์ทำงาน
          </p>
        ) : (
          data.workExperience.map((item, index) => (
            <div key={index} className="mb-4 rounded-lg border p-4">
              <div className="grid gap-3 md:grid-cols-2">
                <EditableField
                  label="บริษัท"
                  value={item.company}
                  onChange={(v) => updateWork(index, { company: v })}
                />
                <EditableField
                  label="ตำแหน่ง"
                  value={item.position}
                  onChange={(v) => updateWork(index, { position: v })}
                />
                <EditableField
                  label="เริ่มงาน"
                  value={item.startDate}
                  onChange={(v) => updateWork(index, { startDate: v })}
                />
                <EditableField
                  label="สิ้นสุด"
                  value={item.endDate}
                  onChange={(v) => updateWork(index, { endDate: v })}
                />
              </div>
              <EditableField
                label="รายละเอียดงาน (คั่นด้วยบรรทัดใหม่)"
                value={item.responsibilities.join("\n")}
                onChange={(v) =>
                  updateWork(index, {
                    responsibilities: v.split("\n").filter(Boolean),
                  })
                }
                multiline
              />
              <button
                type="button"
                className="mt-2 text-sm text-red-600 hover:underline"
                onClick={() =>
                  onChange({
                    ...data,
                    workExperience: data.workExperience.filter(
                      (_, i) => i !== index
                    ),
                  })
                }
              >
                ลบรายการ
              </button>
            </div>
          ))
        )}
      </section>

      <section className="rounded-xl border bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">การศึกษา</h2>
          <button
            type="button"
            className="text-sm text-brand-primary hover:underline"
            onClick={() =>
              onChange({
                ...data,
                education: [
                  ...data.education,
                  {
                    institution: "",
                    degree: "",
                    fieldOfStudy: "",
                    graduationYear: "",
                    gpa: null,
                  },
                ],
              })
            }
          >
            + เพิ่มรายการ
          </button>
        </div>
        {data.education.map((item, index) => (
          <div key={index} className="mb-4 rounded-lg border p-4">
            <div className="grid gap-3 md:grid-cols-2">
              <EditableField
                label="สถาบัน"
                value={item.institution}
                onChange={(v) => updateEducation(index, { institution: v })}
              />
              <EditableField
                label="วุฒิ"
                value={item.degree}
                onChange={(v) => updateEducation(index, { degree: v })}
              />
              <EditableField
                label="สาขา"
                value={item.fieldOfStudy}
                onChange={(v) => updateEducation(index, { fieldOfStudy: v })}
              />
              <EditableField
                label="ปีที่จบ"
                value={item.graduationYear}
                onChange={(v) => updateEducation(index, { graduationYear: v })}
              />
            </div>
            <button
              type="button"
              className="mt-2 text-sm text-red-600 hover:underline"
              onClick={() =>
                onChange({
                  ...data,
                  education: data.education.filter((_, i) => i !== index),
                })
              }
            >
              ลบรายการ
            </button>
          </div>
        ))}
      </section>

      <section className="rounded-xl border bg-white p-6 shadow-sm">
        <EditableField
          label="ทักษะ (คั่นด้วยบรรทัดใหม่)"
          value={data.skills.join("\n")}
          onChange={(v) =>
            onChange({ ...data, skills: v.split("\n").filter(Boolean) })
          }
          multiline
        />
      </section>

      {showActions && (
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={blocked || exporting}
            onClick={onExport}
            className="rounded-lg bg-brand-primary px-5 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {exporting ? "กำลัง Export..." : "Export PDF"}
          </button>
          {blocked && (
            <span className="text-sm text-red-600">
              กรอกชื่อ, เบอร์โทร และอีเมลให้ครบก่อน Export
            </span>
          )}
        </div>
      )}
    </div>
  );
}
