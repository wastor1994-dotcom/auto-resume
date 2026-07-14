# Auto Resume

แปลง Resume ทุกไฟล์ → PDF Template มาตรฐานของบริษัท

**GitHub:** https://github.com/wastor1994-dotcom/auto-resume  
**Demo:** https://auto-resume-mocha.vercel.app

## Setup

```powershell
. .\.tools\use-node.ps1
npm install
copy .env.example .env
npm run dev
```

เปิด http://localhost:3000

**API Key ไม่จำเป็น** — ใช้โหมดกรอกมือได้ทันที

## ฟังก์ชันหลัก

1. อัปโหลด Resume หรือกรอกมือ
2. Preview / แก้ไขข้อมูล
3. Export PDF ตาม Template (ไม่มีเบอร์โทร/อีเมลใน PDF)

ต้องกรอกก่อน Export: **ชื่อ + เบอร์โทร + อีเมล** (เบอร์/อีเมลเก็บแค่ในหน้าเว็บ ไม่โชว์ใน PDF)
