"use client";

import { useEffect, useRef, useState } from "react";

type ValidationLevel = "none" | "required" | "recommended";

interface EditableFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  validation?: ValidationLevel;
  placeholder?: string;
  multiline?: boolean;
  type?: "text" | "email" | "tel" | "number";
}

export function EditableField({
  label,
  value,
  onChange,
  validation = "none",
  placeholder,
  multiline = false,
  type = "text",
}: EditableFieldProps) {
  const [editing, setEditing] = useState(false);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  const borderClass =
    validation === "required"
      ? "border-red-400 bg-red-50"
      : validation === "recommended"
        ? "border-yellow-400 bg-yellow-50"
        : "border-gray-200 bg-white";

  const commonProps = {
    value,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange(e.target.value),
    onBlur: () => setEditing(false),
    placeholder: placeholder ?? `กรอก${label}`,
    className: `w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-primary/30 ${borderClass}`,
  };

  return (
    <div className="space-y-1">
      <label className="text-sm font-medium text-gray-700">{label}</label>
      {editing || validation !== "none" || !value ? (
        multiline ? (
          <textarea
            ref={inputRef as React.RefObject<HTMLTextAreaElement>}
            rows={3}
            {...commonProps}
          />
        ) : (
          <input
            ref={inputRef as React.RefObject<HTMLInputElement>}
            type={type}
            {...commonProps}
          />
        )
      ) : (
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="w-full rounded-md border border-transparent px-3 py-2 text-left text-sm hover:border-gray-200 hover:bg-gray-50"
        >
          {value}
        </button>
      )}
    </div>
  );
}
