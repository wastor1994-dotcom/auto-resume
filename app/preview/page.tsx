"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CandidateDetailView } from "@/components/CandidateDetailView";
import {
  buildPdfFilename,
  emptyResumeData,
  type ResumeData,
  withUpdatedMeta,
} from "@/lib/schema";

function PreviewContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const manual = searchParams.get("manual") === "1";

  const [data, setData] = useState<ResumeData>(emptyResumeData());
  const [rawText, setRawText] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [duplicateCandidates, setDuplicateCandidates] = useState<
    { id: string; fullName: string }[]
  >([]);
  const [showDuplicatePrompt, setShowDuplicatePrompt] = useState(false);

  useEffect(() => {
    const raw = sessionStorage.getItem("resume-preview-data");
    if (raw) {
      setData(withUpdatedMeta(JSON.parse(raw) as ResumeData));
    }
    setRawText(sessionStorage.getItem("resume-raw-text") ?? "");
    setNotice(sessionStorage.getItem("resume-preview-notice"));
  }, []);

  const validatedData = withUpdatedMeta(data);
  const handleChange = (next: ResumeData) => setData(withUpdatedMeta(next));

  const checkDuplicates = async () => {
    const name = validatedData.personalInfo.fullName.trim();
    if (!name) return [];
    const response = await fetch(
      `/api/candidates?search=${encodeURIComponent(name)}`
    );
    const result = await response.json();
    return (result.candidates ?? []).filter(
      (c: { fullName: string }) =>
        c.fullName.trim().toLowerCase() === name.toLowerCase()
    );
  };

  const saveCandidate = async (forceNew = false) => {
    setSaving(true);
    setMessage(null);
    try {
      if (!forceNew) {
        const duplicates = await checkDuplicates();
        if (duplicates.length > 0) {
          setDuplicateCandidates(duplicates);
          setShowDuplicatePrompt(true);
          setSaving(false);
          return;
        }
      }

      const response = await fetch("/api/candidates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validatedData),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "บันทึกไม่สำเร็จ");

      setMessage("บันทึกเข้า Candidate Pool เรียบร้อย");
      sessionStorage.removeItem("resume-raw-text");
      sessionStorage.removeItem("resume-preview-notice");
      router.push(`/pool/${result.candidate.id}`);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "บันทึกไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  };

  const exportPdf = async () => {
    setExporting(true);
    setMessage(null);
    try {
      const response = await fetch("/api/generate-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validatedData),
      });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || "Export ไม่สำเร็จ");
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = buildPdfFilename(validatedData);
      a.click();
      URL.revokeObjectURL(url);
      setMessage("Export PDF สำเร็จ");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Export ไม่สำเร็จ");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Preview & Edit</h1>
        <p className="mt-1 text-gray-600">
          ตรวจสอบและแก้ไขข้อมูลก่อนบันทึกหรือ Export PDF
          {manual && " (โหมดกรอกข้อมูลด้วยตนเอง)"}
        </p>
      </div>

      {notice && (
        <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-900">
          {notice}
        </div>
      )}

      {message && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
          {message}
        </div>
      )}

      {showDuplicatePrompt && (
        <div className="rounded-lg border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-900">
          <p className="font-medium">
            พบผู้สมัครชื่อ &quot;{validatedData.personalInfo.fullName}&quot; ในระบบแล้ว
          </p>
          <div className="mt-3 flex gap-3">
            <button
              type="button"
              className="rounded bg-brand-primary px-3 py-1.5 text-white"
              onClick={() => router.push(`/pool/${duplicateCandidates[0].id}`)}
            >
              อัปเดตข้อมูลเดิม
            </button>
            <button
              type="button"
              className="rounded border px-3 py-1.5"
              onClick={() => {
                setShowDuplicatePrompt(false);
                saveCandidate(true);
              }}
            >
              สร้างใหม่แยก
            </button>
          </div>
        </div>
      )}

      <div className={rawText ? "grid gap-6 lg:grid-cols-2" : ""}>
        <CandidateDetailView
          data={validatedData}
          onChange={handleChange}
          onSave={() => saveCandidate()}
          onExport={exportPdf}
          saving={saving}
          exporting={exporting}
        />

        {rawText ? (
          <aside className="rounded-xl border bg-white p-4 shadow-sm lg:sticky lg:top-4 lg:max-h-[80vh] lg:overflow-auto">
            <h2 className="mb-2 text-sm font-semibold text-gray-800">
              ข้อความจากไฟล์ต้นฉบับ (อ้างอิง)
            </h2>
            <p className="mb-3 text-xs text-gray-500">
              คัดลอกข้อมูลจากตรงนี้ไปกรอกลงฟอร์มทางซ้ายได้
            </p>
            <pre className="whitespace-pre-wrap break-words rounded-lg bg-gray-50 p-3 text-xs leading-relaxed text-gray-700">
              {rawText}
            </pre>
          </aside>
        ) : null}
      </div>
    </div>
  );
}

export default function PreviewPage() {
  return (
    <Suspense fallback={<p className="text-sm text-gray-500">กำลังโหลด...</p>}>
      <PreviewContent />
    </Suspense>
  );
}
