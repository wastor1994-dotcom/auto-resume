"use client";

interface PhotoUploadProps {
  value: string | null;
  onChange: (dataUrl: string | null) => void;
}

const MAX_PHOTO_BYTES = 2 * 1024 * 1024; // 2MB original file
const MAX_EDGE = 480;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("อ่านไฟล์ไม่สำเร็จ"));
    reader.readAsDataURL(file);
  });
}

function resizeImage(dataUrl: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => {
      const scale = Math.min(1, MAX_EDGE / Math.max(img.width, img.height));
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("ไม่สามารถประมวลผลรูปได้"));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => reject(new Error("ไฟล์รูปไม่ถูกต้อง"));
    img.src = dataUrl;
  });
}

export function PhotoUpload({ value, onChange }: PhotoUploadProps) {
  const handleSelect = async (file: File | undefined) => {
    if (!file) return;
    const name = file.name.toLowerCase();
    if (!/\.(jpe?g|png|webp)$/i.test(name)) {
      alert("รองรับเฉพาะไฟล์ JPG, JPEG, PNG, WEBP");
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      alert("ไฟล์รูปใหญ่เกิน 2MB");
      return;
    }
    try {
      const raw = await readFileAsDataUrl(file);
      const resized = await resizeImage(raw);
      onChange(resized);
    } catch (err) {
      alert(err instanceof Error ? err.message : "อัปโหลดรูปไม่สำเร็จ");
    }
  };

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-gray-700">
        รูปโปรไฟล์ (JPG)
      </label>
      <div className="flex items-start gap-4">
        <div className="h-28 w-24 overflow-hidden rounded border bg-gray-100">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt="รูปโปรไฟล์"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center px-2 text-center text-xs text-gray-400">
              ยังไม่มีรูป
            </div>
          )}
        </div>
        <div className="space-y-2">
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            onChange={(e) => handleSelect(e.target.files?.[0])}
            className="block w-full text-sm text-gray-600 file:mr-3 file:rounded-md file:border-0 file:bg-brand-primary file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white hover:file:opacity-90"
          />
          <p className="text-xs text-gray-500">
            ใช้เป็นรูปมุมขวาบนใน PDF · JPG/PNG สูงสุด 2MB
          </p>
          {value && (
            <button
              type="button"
              onClick={() => onChange(null)}
              className="text-sm text-red-600 hover:underline"
            >
              ลบรูป
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
