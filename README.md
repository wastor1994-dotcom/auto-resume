# Auto Resume

Recruitment agency web app for converting resumes into a standardized PDF template and managing a permanent candidate pool.

## Setup

```powershell
. .\.tools\use-node.ps1
npm install
copy .env.example .env
npm run db:push
npm run dev
```

Open http://localhost:3000

**API Key ไม่จำเป็น** — ใช้โหมดกรอกมือได้ทันที  
ถ้าต้องการ AI ดึงข้อมูลอัตโนมัติ ค่อยใส่ `ANTHROPIC_API_KEY` ใน `.env`

## Features

- โหมดกรอกมือ (ไม่ต้องมี API Key)
- อัปโหลด PDF/DOCX/DOC/TXT/RTF/images — มี Key จะ extract ด้วย Claude / ไม่มี Key จะเปิดฟอร์มว่างพร้อมข้อความจากไฟล์ให้อ้างอิง
- Preview & inline edit before saving
- Candidate Pool with search, edit, re-export
- PDF export uses company template **without phone/email**

## Security note

MVP has **no authentication**. Do not use with real candidate PII until auth is added.
