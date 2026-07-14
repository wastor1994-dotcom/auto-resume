"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { CandidateDetailView } from "@/components/CandidateDetailView";
import {
  buildPdfFilename,
  candidateToResumeData,
  type ResumeData,
  withUpdatedMeta,
} from "@/lib/schema";

export default function CandidateDetailPage() {
  const params = useParams<{ id: string }>();
  const [data, setData] = useState<ResumeData | null>(null);
  const [createdAt, setCreatedAt] = useState<string>("");
  const [updatedAt, setUpdatedAt] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/candidates/${params.id}`);
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "ไม่พบข้อมูล");
        setData(withUpdatedMeta(candidateToResumeData(result.candidate)));
        setCreatedAt(result.candidate.createdAt);
        setUpdatedAt(result.candidate.updatedAt);
      } catch (err) {
        setMessage(err instanceof Error ? err.message : "โหลดไม่สำเร็จ");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [params.id]);

  const validatedData = data ? withUpdatedMeta(data) : null;
  const handleChange = (next: ResumeData) => setData(withUpdatedMeta(next));

  const save = async () => {
    if (!validatedData) return;
    setSaving(true);
    setMessage(null);
    try {
      const response = await fetch(`/api/candidates/${params.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validatedData),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "บันทึกไม่สำเร็จ");
      setData(withUpdatedMeta(candidateToResumeData(result.candidate)));
      setUpdatedAt(result.candidate.updatedAt);
      setMessage("บันทึกการแก้ไขเรียบร้อย");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "บันทึกไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  };

  const exportPdf = async () => {
    if (!validatedData) return;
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

  if (loading) return <p className="text-sm text-gray-500">กำลังโหลด...</p>;
  if (!validatedData) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        {message || "ไม่พบข้อมูลผู้สมัคร"}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{validatedData.personalInfo.fullName}</h1>
        <p className="mt-1 text-sm text-gray-500">
          เพิ่มเมื่อ {new Date(createdAt).toLocaleString("th-TH")} · แก้ไขล่าสุด{" "}
          {new Date(updatedAt).toLocaleString("th-TH")}
        </p>
      </div>

      {message && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
          {message}
        </div>
      )}

      <CandidateDetailView
        data={validatedData}
        onChange={handleChange}
        onSave={save}
        onExport={exportPdf}
        saving={saving}
        exporting={exporting}
      />
    </div>
  );
}
