# 📄 Hujjat Tahlili - AI bilan ma'lumot ajratish

Hujjat yoki rasm yuklang — AI asosiy ma'lumotlarni ajratib beradi va Supabase bazasida saqlaydi.

## 🚀 O'rnatish

### 1. Supabase sozlamalari

1. [Supabase](https://supabase.com) ga kiring va yangi loyiha yarating
2. **SQL Editor** ga o'ting va `supabase-schema.sql` faylining mazmunini ishga tushiring
3. **Settings > API** dan quyidagilarni oling:
   - Project URL (masalan: `https://xxxx.supabase.co`)
   - anon public key

### 1a. Login sozlamalari (Supabase Auth)

Ilovaga faqat ro'yxatdan o'tgan foydalanuvchilar kiradi (email + parol). Har kim faqat o'z tahlillarini ko'radi.

1. **Authentication → URL Configuration** bo'limida:
   - **Site URL**: `http://localhost:8080`
   - **Redirect URLs** ga qo'shing: `http://localhost:8080/**`
2. Tasdiqlash va parol tiklash xatlari shu manzilga qaytaradi. Ilovani boshqa manzilga joylasangiz, uni ham qo'shing.

> Supabase'ning standart email xizmati soatiga bir nechta xat yuboradi. Ko'p foydalanuvchi bo'lsa, **Authentication → Emails → SMTP Settings** da o'z SMTP'ingizni ulang.

### 2. Supabase sozlamalari (`config.js`)

Supabase URL va publishable key `config.js` da turadi. Publishable key ochiq bo'lishi mumkin.

### 3. Gemini API kaliti (`secrets.js`)

Hujjatlar Google Gemini orqali tahlil qilinadi. Loyiha papkasida `secrets.js` faylini yarating:

```javascript
window.GEMINI_API_KEY = 'sizning-gemini-kalitingiz';
```

Bu fayl `.gitignore` da, shuning uchun GitHub'ga yuklanmaydi.

> ⚠️ **Muhim:** Kalit brauzerda ishlatiladi, sahifani ochgan har kim uni ko'rishi mumkin. Ilovani internetga ochiq joylashtirsangiz, kalitni Supabase Edge Function ichiga ko'chiring.

### 4. Ilovani ishga tushirish

Oddiy HTTP server bilan:

```bash
# Python bilan
python3 -m http.server 8080

# Node.js bilan
npx serve .

# VS Code Live Server extension bilan
# Faqat index.html ni ochib "Go Live" bosing
```

Brauzerda `http://localhost:8080` ni oching.

## 📁 Fayl tuzilishi

```
text-viewer/
├── index.html          # Asosiy HTML sahifa
├── style.css           # Stillar (light/dark theme)
├── config.js           # Supabase sozlamalari
├── secrets.js          # Gemini kaliti (gitda yo‘q)
├── app.js              # Asosiy JavaScript logika
├── auth.js             # Ro‘yxatdan o‘tish va login
├── supabase-schema.sql # Database schema
└── README.md           # Ushbu fayl
```

## ✨ Xususiyatlar

- 📤 Drag & Drop fayl yuklash
- 🖼️ Rasm va hujjat qo'llab-quvvatlash (PDF, PNG, JPG, DOCX, TXT)
- 🤖 Gemini AI bilan avtomatik tahlil
- 💾 Supabase'da saqlash
- 📚 Tahlil tarixi
- 🌙 Dark/Light theme

## 🔒 Xavfsizlik eslatmalari

1. **API kalitlarni hech qachon Git'ga qo'shmang**
2. Production uchun backend proxy ishlating
3. Supabase RLS (Row Level Security) ni to'g'ri sozlang
4. Foydalanuvchi autentifikatsiyasi qo'shing

## 📝 Qo'llab-quvvatlanadigan fayl turlari

| Turi | Kengaytma | Tavsif |
|------|-----------|--------|
| PDF | .pdf | Hujjatlar |
| Rasm | .png, .jpg, .jpeg, .webp | Fotosuratlar va skanlar |
| Word | .docx | Microsoft Word |
| Matn | .txt | Oddiy matn fayllari |

## 🛠️ Muammolarni hal qilish

### "API xatosi" xabari
- API kalitingiz to'g'ri ekanligini tekshiring
- Gemini kaliti `secrets.js` da borligini tekshiring

### "Database error"
- Supabase URL va key to'g'ri ekanligini tekshiring
- SQL schema to'g'ri ishga tushirilganini tekshiring
- RLS policy mavjudligini tekshiring

## 📄 Litsenziya

MIT License
