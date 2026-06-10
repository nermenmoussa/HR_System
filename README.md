# نظام الموارد البشرية (HR System)

نظام متكامل لإدارة الموارد البشرية مبني على **Next.js** + **Node.js/Express**

---

## 🧱 التقنيات المستخدمة

| الطبقة | التقنية |
|--------|---------|
| Frontend | Next.js 15 + Tailwind CSS |
| Backend | Node.js + Express |
| Database | JSON File (lowdb) — لا يحتاج إعداد |
| Auth | JWT Tokens |

---

## 🚀 تشغيل المشروع

### المتطلبات
- Node.js v18 أو أحدث
- npm

---

### 1. تشغيل الـ Backend

```bash
cd backend
npm install
npm run dev
```

الباك إند هيشتغل على: `http://localhost:5000`

**بيانات الدخول الافتراضية:**
- البريد: `admin@hr.com`
- كلمة المرور: `admin123`

---

### 2. تشغيل الـ Frontend

```bash
cd frontend
npm install
npm run dev
```

الفرونت إند هيشتغل على: `http://localhost:3000`

---

## 📁 هيكل المشروع

```
hr-system/
├── backend/
│   ├── routes/
│   │   ├── auth.js          # تسجيل الدخول والمستخدمين
│   │   ├── employees.js     # إدارة الموظفين (CRUD)
│   │   ├── attendance.js    # الحضور والانصراف
│   │   └── salaries.js      # الرواتب والخصومات
│   ├── middleware/
│   │   └── auth.js          # JWT middleware
│   ├── db.js                # إعداد قاعدة البيانات
│   ├── server.js            # نقطة البداية
│   └── db.json              # قاعدة البيانات (تُنشأ تلقائياً)
│
└── frontend/
    ├── app/
    │   ├── login/           # صفحة تسجيل الدخول
    │   └── dashboard/
    │       ├── page.tsx         # لوحة التحكم
    │       ├── employees/       # إدارة الموظفين
    │       ├── attendance/      # الحضور والانصراف
    │       └── salaries/        # الرواتب والخصومات
    ├── components/
    │   └── Sidebar.tsx      # القائمة الجانبية
    ├── context/
    │   └── AuthContext.tsx  # إدارة المصادقة
    └── lib/
        └── api.ts           # Axios instance
```

---

## ✨ المميزات

### 👥 إدارة الموظفين
- إضافة / تعديل / حذف الموظفين
- بيانات كاملة: الاسم، الوظيفة، القسم، الراتب، تاريخ التعيين
- تفعيل / تعطيل الموظف

### 📅 الحضور والانصراف
- تسجيل الحضور يومياً لكل موظف
- حالات: حاضر / غائب / متأخر / نصف يوم
- حساب ساعات العمل ودقائق التأخير تلقائياً
- فلترة بالشهر والسنة
- ملخص شهري (حاضر / غائب / متأخر)

### 💰 الرواتب والخصومات
- حساب تلقائي للراتب بناءً على الحضور:
  - خصم الغياب (راتب يومي × عدد أيام الغياب)
  - خصم نصف اليوم
  - خصم التأخير (بناءً على الدقائق)
- إضافة خصومات إضافية يدوية (جزاء، تأمين، ...)
- **طباعة كشف الراتب** لكل موظف

### 🔐 المصادقة
- تسجيل دخول بـ JWT
- حماية جميع الـ APIs

---

## 🔧 المتغيرات البيئية

### backend/.env
```
PORT=5000
JWT_SECRET=hr_super_secret_key_2024
FRONTEND_URL=http://localhost:3000
```

### frontend/.env.local
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

---

## 🌐 نشر المشروع (Production)

### Backend على Railway أو Render:
1. ارفع مجلد `backend` على GitHub
2. اختار Node.js environment
3. أضف المتغيرات البيئية
4. الأمر: `npm start`

### Frontend على Vercel:
1. ارفع مجلد `frontend` على GitHub
2. وصّله بـ Vercel
3. أضف `NEXT_PUBLIC_API_URL` يشير لرابط الباك إند
4. Deploy تلقائي

---

## 📞 ملاحظات
- قاعدة البيانات `db.json` تُنشأ تلقائياً عند أول تشغيل
- لتغيير كلمة المرور الافتراضية: سجّل دخول بـ `admin@hr.com / admin123` ثم عدّل من الكود
- معدل العمل المعياري: 26 يوم/شهر (قابل للتعديل في `backend/routes/salaries.js`)
