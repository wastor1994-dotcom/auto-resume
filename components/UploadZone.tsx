"use client";

import { useCallback, useState } from "react";
import { ALLOWED_EXTENSIONS, MAX_FILE_SIZE } from "@/lib/file-utils";

interface UploadZoneProps {
  onFileSelected: (file: File) => void;
  loading?: boolean;
}

export function UploadZone({ onFileSelected, loading = false }: UploadZoneProps) {
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateAndSelect = useCallback(
    (file: File) => {
      setError(null);
      const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
      if (!ALLOWED_EXTENSIONS.includes(ext as (typeof ALLOWED_EXTENSIONS)[number])) {
        setError("รองรับเฉพาะไฟล์ PDF, DOCX, DOC, TXT, RTF, JPG, PNG, WEBP");
        return;
      }
      if (file.size > MAX_FILE_SIZE) {
        setError("ไฟล์ใหญ่เกิน 10MB");
        return;
      }
      onFileSelected(file);
    },
    [onFileSelected]
  );

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const file = e.dataTransfer.files[0];
          if (file) validateAndSelect(file);
        }}
        className={`flex min-h-[220px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 transition ${
          dragOver
            ? "border-brand-primary bg-red-50"
            : "border-gray-300 bg-white hover:border-brand-primary/60"
        } ${loading ? "pointer-events-none opacity-60" : ""}`}
        onClick={() => document.getElementById("resume-upload-input")?.click()}
      >
        <input
          id="resume-upload-input"
          type="file"
          className="hidden"
          accept={ALLOWED_EXTENSIONS.join(",")}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) validateAndSelect(file);
          }}
        />
        <div className="text-center">
          <p className="text-lg font-semibold text-gray-800">
            {loading ? "กำลังอ่านข้อความจากไฟล์..." : "ลากไฟล์ Resume มาวาง หรือคลิกเพื่อเลือก"}
          </p>
          <p className="mt-2 text-sm text-gray-500">
            PDF, DOCX, DOC, TXT, RTF, JPG, PNG (สูงสุด 10MB) — จะดึงข้อความดิบมาให้คัดลอก
          </p>
        </div>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
