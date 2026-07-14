"use client";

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
  const borderClass =
    validation === "required"
      ? "border-red-400 bg-red-50"
      : validation === "recommended"
        ? "border-yellow-400 bg-yellow-50"
        : "border-gray-200 bg-white";

  const className = `w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-primary/30 ${borderClass}`;

  return (
    <div className="space-y-1">
      <label className="text-sm font-medium text-gray-700">{label}</label>
      {multiline ? (
        <textarea
          rows={3}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder ?? `กรอก${label}`}
          className={className}
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder ?? `กรอก${label}`}
          className={className}
        />
      )}
    </div>
  );
}
