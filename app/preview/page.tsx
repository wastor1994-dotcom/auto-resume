"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CandidateDetailView } from "@/components/CandidateDetailView";
import {
  buildPdfFilename,
  emptyResumeData,
  type ResumeData,
  withUpdatedMeta,
} from "@/lib/schema";

function PreviewContent() {
  const searchParams = useSearchParams();
  const manual = searchParams.get("manual") === "1";

  const [data, setData] = useState<ResumeData>(emptyResumeData());
  const [rawText, setRawText] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem("resume-preview-data");
    if (raw) {
      setData(withUpdatedMeta(JSON.parse(raw) as ResumeData));
    }
    setRawText(sessionStorage.getItem("resume-raw-text") ?? "");
    setNotice(sessionStorage.getItem("resume-preview-notice"));
  }, []);

  const validatedData = withUpdatedMeta(data);
  const handleChange = (next: ResumeData) => {
    const updated = withUpdatedMeta(next);
    setData(updated);
    try {
      sessionStorage.setItem("resume-preview-data", JSON.stringify(updated));
    } catch {
      setMessage(
        "บันทึกรูป/ข้อมูลในเบราว์เซอร์ไม่สำเร็จ (ไฟล์ใหญเกินไป) — ลองใช้รูปที่เล็กกว่า"
      );
    }
  };

  const copyRawText = async () => {
    if (!rawText) return;
    try {
      await navigator.clipboard.writeText(rawText);
      setMessage("คัดลอกข้อความจากไฟล์แล้ว — วางลงช่องฟอร์มได้");
    } catch {
      setMessage("คัดลอกไม่สำเร็จ — เลือกข้อความด้านขวาแล้ว Ctrl+C เอง");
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

      const contentType = response.headers.get("content-type") || "";
      if (!response.ok) {
        if (contentType.includes("application/json")) {
          const result = await response.json();
          throw new Error(result.error || "Export ไม่สำเร็จ");
        }
        throw new Error(`Export ไม่สำเร็จ (HTTP ${response.status})`);
      }

      const blob = await response.blob();
      if (blob.type && !blob.type.includes("pdf") && blob.size < 500) {
        const text = await blob.text();
        throw new Error(text || "Export ไม่สำเร็จ");
      }

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = buildPdfFilename(validatedData);
      document.body.appendChild(a);
      a.click();
      a.remove();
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
          ตรวจสอบและแก้ไขข้อมูลก่อน Export PDF
          {manual && " (โหมดกรอกข้อมูลด้วยตนเอง)"}
        </p>
      </div>

      {notice && (
        <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-900">
          {notice}
        </div>
      )}

      {message && (
        <div
          className={`rounded-lg border px-4 py-3 text-sm ${
            message.includes("สำเร็จ")
              ? "border-green-200 bg-green-50 text-green-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {message}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <CandidateDetailView
          data={validatedData}
          onChange={handleChange}
          onExport={exportPdf}
          exporting={exporting}
        />

        <aside className="rounded-xl border bg-white p-4 shadow-sm lg:sticky lg:top-4 lg:max-h-[80vh] lg:overflow-auto">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-gray-800">
              ข้อความจากไฟล์ต้นฉบับ (อ้างอิง)
            </h2>
            {rawText ? (
              <button
                type="button"
                onClick={copyRawText}
                className="shrink-0 rounded border px-2 py-1 text-xs text-gray-700 hover:bg-gray-50"
              >
                คัดลอกทั้งหมด
              </button>
            ) : null}
          </div>
          <p className="mb-3 text-xs text-gray-500">
            ระบบไม่เติมช่องให้อัตโนมัติ — คัดลอกจากตรงนี้ไปวางในฟอร์มทางซ้าย
            · รูปโปรไฟล์อัปโหลดในส่วนข้อมูลส่วนตัว
          </p>
          {rawText ? (
            <pre className="whitespace-pre-wrap break-words rounded-lg bg-gray-50 p-3 text-xs leading-relaxed text-gray-700">
              {rawText}
            </pre>
          ) : (
            <div className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500">
              {manual
                ? "ยังไม่มีข้อความจากไฟล์ (โหมดกรอกมือ หรือดึงข้อความไม่สำเร็จ)"
                : "ไม่มีข้อความจากไฟล์"}
            </div>
          )}
        </aside>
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
