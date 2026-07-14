"use client";

import Link from "next/link";

export interface CandidateListItem {
  id: string;
  fullName: string;
  position: string | null;
  completenessLevel: string;
  createdAt: string;
  updatedAt: string;
}

interface CandidatePoolTableProps {
  candidates: CandidateListItem[];
  onDelete?: (id: string) => void;
}

function statusBadge(level: string) {
  if (level === "complete") return "bg-green-100 text-green-800";
  if (level === "warning") return "bg-yellow-100 text-yellow-800";
  return "bg-red-100 text-red-800";
}

function statusLabel(level: string) {
  if (level === "complete") return "Complete";
  if (level === "warning") return "Warning";
  return "Blocked";
}

export function CandidatePoolTable({ candidates, onDelete }: CandidatePoolTableProps) {
  if (candidates.length === 0) {
    return (
      <div className="rounded-xl border bg-white p-10 text-center text-gray-500">
        ยังไม่มีผู้สมัครใน Candidate Pool
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
      <table className="min-w-full text-sm">
        <thead className="bg-gray-50 text-left text-gray-600">
          <tr>
            <th className="px-4 py-3 font-medium">ชื่อ</th>
            <th className="px-4 py-3 font-medium">ตำแหน่ง</th>
            <th className="px-4 py-3 font-medium">วันที่เพิ่ม</th>
            <th className="px-4 py-3 font-medium">สถานะ</th>
            <th className="px-4 py-3 font-medium">การจัดการ</th>
          </tr>
        </thead>
        <tbody>
          {candidates.map((candidate) => (
            <tr key={candidate.id} className="border-t">
              <td className="px-4 py-3">{candidate.fullName}</td>
              <td className="px-4 py-3">{candidate.position || "-"}</td>
              <td className="px-4 py-3">
                {new Date(candidate.createdAt).toLocaleDateString("th-TH")}
              </td>
              <td className="px-4 py-3">
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusBadge(candidate.completenessLevel)}`}
                >
                  {statusLabel(candidate.completenessLevel)}
                </span>
              </td>
              <td className="px-4 py-3">
                <div className="flex gap-3">
                  <Link
                    href={`/pool/${candidate.id}`}
                    className="text-brand-primary hover:underline"
                  >
                    ดู/แก้ไข
                  </Link>
                  {onDelete && (
                    <button
                      type="button"
                      onClick={() => onDelete(candidate.id)}
                      className="text-red-600 hover:underline"
                    >
                      ลบ
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
