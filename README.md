<div align="center">

# 🚗 Thai License Plate Recognition

**ระบบตรวจจับป้ายทะเบียนรถไทยด้วย AI + ไม้กั้นทางเข้าหมู่บ้านอัตโนมัติ**

อัปโหลดรูปรถ → AI อ่านเลขทะเบียน → เช็กกับฐานข้อมูลใน Google Sheets → ถ้าลงทะเบียนแล้ว ไม้กั้นเปิดให้อัตโนมัติ

![Python](https://img.shields.io/badge/Python-3.10+-3776AB?logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-000000?logo=flask&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-3D-000000?logo=threedotjs&logoColor=white)
![Google Sheets](https://img.shields.io/badge/Google%20Sheets-Database-34A853?logo=googlesheets&logoColor=white)
![AI FOR THAI](https://img.shields.io/badge/AI%20FOR%20THAI-LPR%20v2-ff3d6e)

</div>

<p align="center">
  <img src="docs/02-registered.png" alt="ผลการตรวจจับ: พบทะเบียนในฐานข้อมูล ไม้กั้นเปิดอัตโนมัติ" width="900">
</p>

---

## 📸 ภาพตัวอย่าง

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/01-upload.png" alt="หน้าอัปโหลดรูปรถ"><br>
      <b>1. อัปโหลดรูปรถ</b><br>
      <sub>คลิกเลือกหรือลากรูปมาวาง ดีไซน์ Liquid Glass</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/02-registered.png" alt="พบทะเบียนในฐานข้อมูล"><br>
      <b>2. พบทะเบียนในฐานข้อมูล</b><br>
      <sub>รูปบินเข้าจอคอม 3D แล้ว AI อ่านเลขทะเบียน จากนั้นไม้กั้นเปิดให้รถวิ่งเข้าหมู่บ้าน</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/03-not-registered.png" alt="ไม่พบทะเบียนในฐานข้อมูล"><br>
      <b>3. ไม่พบทะเบียน</b><br>
      <sub>ไม้กั้นปิด รถจอดรอ กดเพิ่มทะเบียนหรือเปิดไม้กั้นเองได้</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/04-register-form.png" alt="ฟอร์มลงทะเบียนรถใหม่"><br>
      <b>4. ลงทะเบียนรถใหม่</b><br>
      <sub>กรอกจังหวัด ประเภทรถ และเจ้าของ แล้วบันทึกลง Google Sheets</sub>
    </td>
  </tr>
</table>

## ✨ ฟีเจอร์

| | ฟีเจอร์ | รายละเอียด |
|---|---|---|
| 🤖 | **อ่านป้ายทะเบียนด้วย AI** | ใช้ AI FOR THAI (LPR v2) อ่านเลขทะเบียนรถไทยจากรูป รองรับการครอปและหมุนภาพอัตโนมัติ |
| 📋 | **ฐานข้อมูล Google Sheets** | ตรวจว่ารถลงทะเบียนแล้วหรือยัง และบันทึกประวัติการตรวจจับทุกครั้ง |
| ➕ | **ลงทะเบียนรถใหม่** | ถ้าไม่พบทะเบียน กรอกจังหวัด ประเภทรถ และชื่อเจ้าของ แล้วบันทึกได้ทันที |
| 🚧 | **ไม้กั้นอัตโนมัติ** | รถที่ลงทะเบียนแล้ว ไม้กั้นเปิดเอง รถที่ยังไม่ลงทะเบียน เปิด/ปิดเองได้ |
| 🏘️ | **ฉากหมู่บ้าน 3D** | ทางเข้าหมู่บ้านจัดสรรด้วย Three.js มีป้อมยาม รปภ.โบกมือ บ้าน ต้นไม้ และรถที่ติดป้ายเลขทะเบียนจริงวิ่งผ่านไม้กั้น |
| 🖥️ | **อัปโหลดเข้าคอม 3D** | รูปรถเป็นการ์ด 3D มีแถบอัปโหลด แล้วบินเข้าจอคอมพิวเตอร์ 3D พร้อมเลเซอร์สแกน |
| 💎 | **ดีไซน์ Liquid Glass** | การ์ดกระจกเบลอ แสงตามเมาส์ ตัวอักษรถอดรหัส และพลุอนุภาค |

## ⚙️ การทำงาน

```mermaid
flowchart LR
    A[📷 อัปโหลดรูปรถ] --> B[🤖 AI FOR THAI<br/>อ่านป้ายทะเบียน]
    B --> C{📋 พบใน<br/>Google Sheets?}
    C -- พบ --> D[✅ เปิดไม้กั้นอัตโนมัติ]
    C -- ไม่พบ --> E[➕ ลงทะเบียนรถใหม่<br/>หรือเปิดไม้กั้นเอง]
    D --> F[(📝 บันทึกประวัติ)]
    E --> F
```

## 🚀 เริ่มใช้งาน

### 1. ติดตั้ง

```bash
git clone https://github.com/phonrarm59/thai-number.git
cd thai-number
pip install -r requirements.txt
```

### 2. ตั้งค่า

1. สมัครและขอ API Key ที่ [AI FOR THAI](https://aiforthai.in.th)
2. สร้าง Service Account ใน [Google Cloud Console](https://console.cloud.google.com) เปิดใช้ Google Sheets API และ Google Drive API แล้วดาวน์โหลดคีย์เป็น `credentials.json` ไว้ในโฟลเดอร์โปรเจกต์
3. สร้าง Google Sheet ตามโครงสร้างด้านล่าง แล้วแชร์ให้อีเมลของ Service Account (สิทธิ์ Editor)
4. คัดลอก `.env.example` เป็น `.env` แล้วใส่ค่าให้ครบ

```env
AIFORTHAI_API_KEY=ใส่_API_Key
SPREADSHEET_ID=ใส่_ID_ของ_Google_Sheet
```

> ⚠️ ห้าม commit ไฟล์ `.env` และ `credentials.json` ขึ้น GitHub (มีใน `.gitignore` แล้ว)

### 3. รัน

```bash
python app.py
```

เปิด http://127.0.0.1:5000

## 📊 โครงสร้าง Google Sheets

**ชีต `Vehicle_Data`**: รถที่ลงทะเบียนแล้ว

| Plate_ID | Province | Vehicle_Type | Owner_Name | Register_Date |
|---|---|---|---|---|
| กข1234 | กรุงเทพมหานคร | รถยนต์ | สมชาย ใจดี | 01/12/2026 |

**ชีต `Detection_History`**: ประวัติการตรวจจับ

| ID | License_Plate | Province | Detection_Date | Detection_Time | Status | Image_Name |
|---|---|---|---|---|---|---|
| a1b2c3d4 | กข1234 | กรุงเทพมหานคร | 01/12/2026 | 08:30:00 | Registered | car.jpg |

## 🔌 API

| Method | Endpoint | หน้าที่ |
|---|---|---|
| `GET` | `/` | หน้าเว็บหลัก |
| `POST` | `/recognize` | ส่งรูป (`image`) ให้ AI อ่านทะเบียน แล้วเช็กกับฐานข้อมูล |
| `POST` | `/add_vehicle` | ลงทะเบียนรถใหม่ (`plate`, `province`, `vehicle_type`, `owner`) |
| `GET` | `/history` | ประวัติการตรวจจับ 20 รายการล่าสุด |

## 📁 โครงสร้างโปรเจกต์

```
thai-number/
├── app.py                 # Flask server + AI FOR THAI + Google Sheets
├── requirements.txt
├── .env.example           # ตัวอย่างการตั้งค่า
├── docs/                  # ภาพหน้าจอสำหรับ README
├── templates/
│   └── index.html
└── static/
    ├── css/style.css      # ธีม Liquid Glass + แอนิเมชัน
    └── js/
        ├── script.js      # logic หลัก: อัปโหลด ตรวจสอบ ลงทะเบียน ไม้กั้น
        ├── effects.js     # เอฟเฟกต์: แสงตามเมาส์ ถอดรหัสตัวอักษร พลุ
        ├── photo3d.js     # การ์ดรูป 3D + บินเข้าจอคอม 3D
        └── gate3d.js      # ฉากทางเข้าหมู่บ้าน 3D (Three.js)
```

## ☁️ Deploy

ระบบนี้เป็น Flask (Python) จึงใช้ GitHub Pages ไม่ได้ ต้องใช้โฮสต์ที่รัน Python ได้ เช่น Render, Railway หรือ Vercel

- ตั้งค่า Environment Variables: `AIFORTHAI_API_KEY`, `SPREADSHEET_ID`
- ใส่เนื้อหาไฟล์ `credentials.json` ทั้งไฟล์ในตัวแปร `GOOGLE_CREDENTIALS_JSON` (ไม่ต้องอัปโหลดไฟล์)
- คำสั่งรัน (Render/Railway): `gunicorn app:app`

## 🙏 เครดิต

- [AI FOR THAI](https://aiforthai.in.th): บริการ AI อ่านป้ายทะเบียนรถไทย (LPR v2)
- [Three.js](https://threejs.org): กราฟิก 3 มิติบนเว็บ
- [gspread](https://github.com/burnash/gspread): เชื่อมต่อ Google Sheets
