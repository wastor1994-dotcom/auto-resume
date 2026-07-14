"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { UploadZone } from "@/components/UploadZone";
import { emptyResumeData } from "@/lib/schema";

export default function UploadPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const goToPreview = (
    data: unknown,
    options?: { manual?: boolean; rawText?: string; notice?: string }
  ) => {
    sessionStorage.setItem("resume-preview-data", JSON.stringify(data));
    if (options?.rawText) {
      sessionStorage.setItem("resume-raw-text", options.rawText);
    } else {
      sessionStorage.removeItem("resume-raw-text");
    }
    if (options?.notice) {
      sessionStorage.setItem("resume-preview-notice", options.notice);
    } else {
      sessionStorage.removeItem("resume-preview-notice");
    }
    router.push(options?.manual ? "/preview?manual=1" : "/preview");
  };

  const handleManualEntry = () => {
    goToPreview(emptyResumeData(), {
      manual: true,
      notice: "โหมดกรอกมือ — กรอกข้อมูลแล้วกด Export PDF",
    });
  };

  const handleFileSelected = async (file: File) => {
    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/parse-resume", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "ไม่สามารถประมวลผลไฟล์ได้");
      }

      const isManual = result.mode === "manual";
      goToPreview(result.data, {
        manual: isManual,
        rawText: result.rawText || "",
        notice: result.message,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการประมวลผล";
      setError(message);
      goToPreview(
        { ...emptyResumeData(), sourceFileName: file.name },
        {
          manual: true,
          notice: `${message} — กรุณากรอกข้อมูลด้วยตนเอง`,
        }
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Resume Converter</h1>
        <p className="mt-2 text-gray-600">
          อัปโหลด Resume เพื่อดึงข้อความดิบมาให้คัดลอกเอง (ไม่เติมช่องอัตโนมัติ)
          หรือกรอกมือ แล้ว Export PDF — รูปโปรไฟล์อัปโหลดได้ในหน้า Preview
        </p>
      </div>

      <UploadZone onFileSelected={handleFileSelected} loading={loading} />

      <div className="rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-900">
        โหมดปัจจุบัน: <strong>ไม่มี API Key</strong> — ระบบจะไม่เติมฟอร์มให้อัตโนมัติ
        แต่จะโชว์ข้อความจากไฟล์ด้านข้างให้คัดลอก
      </div>

      <div className="flex items-center gap-4">
        <div className="h-px flex-1 bg-gray-200" />
        <span className="text-sm text-gray-400">หรือ</span>
        <div className="h-px flex-1 bg-gray-200" />
      </div>

      <button
        type="button"
        onClick={handleManualEntry}
        disabled={loading}
        className="w-full rounded-xl border-2 border-brand-primary bg-white px-6 py-4 text-center text-brand-primary transition hover:bg-red-50 disabled:opacity-50"
      >
        <span className="block text-lg font-semibold">กรอกข้อมูลด้วยตนเอง</span>
        <span className="mt-1 block text-sm text-gray-500">
          ไม่ต้องใช้ API Key — กรอกฟอร์มแล้ว Export PDF ได้ทันที
        </span>
      </button>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error} — ระบบจะพาไปหน้ากรอกข้อมูลด้วยตนเอง
        </div>
      )}
    </div>
  );
}
