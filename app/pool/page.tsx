"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { CandidatePoolTable, type CandidateListItem } from "@/components/CandidatePoolTable";

export default function PoolPage() {
  const [candidates, setCandidates] = useState<CandidateListItem[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCandidates = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (status) params.set("status", status);
      const response = await fetch(`/api/candidates?${params.toString()}`);
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "โหลดข้อมูลไม่สำเร็จ");
      setCandidates(result.candidates ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "โหลดข้อมูลไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    loadCandidates();
  }, [loadCandidates]);

  const handleDelete = async (id: string) => {
    if (!confirm("ต้องการลบผู้สมัครรายนี้?")) return;
    const response = await fetch(`/api/candidates/${id}`, { method: "DELETE" });
    if (response.ok) loadCandidates();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Candidate Pool</h1>
          <p className="mt-1 text-gray-600">ค้นหา ดู และจัดการผู้สมัครทั้งหมด</p>
        </div>
        <Link
          href="/"
          className="rounded-lg bg-brand-primary px-4 py-2 text-sm font-medium text-white"
        >
          + เพิ่มผู้สมัครใหม่
        </Link>
      </div>

      <div className="flex flex-wrap gap-3">
        <input
          type="search"
          placeholder="ค้นหาชื่อหรือตำแหน่ง..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="rounded-lg border px-3 py-2 text-sm"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-lg border px-3 py-2 text-sm"
        >
          <option value="">สถานะทั้งหมด</option>
          <option value="complete">Complete</option>
          <option value="warning">Warning</option>
          <option value="blocked">Blocked</option>
        </select>
        <button
          type="button"
          onClick={loadCandidates}
          className="rounded-lg border px-4 py-2 text-sm"
        >
          ค้นหา
        </button>
      </div>

      {loading && <p className="text-sm text-gray-500">กำลังโหลด...</p>}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {!loading && (
        <CandidatePoolTable candidates={candidates} onDelete={handleDelete} />
      )}
    </div>
  );
}
