# 📄 Hujjat Tahlili - AI bilan ma'lumot ajratish

Hujjat yoki rasm yuklang — AI asosiy ma'lumotlarni ajratib beradi va Supabase bazasida saqlaydi.

## 🚀 O'rnatish

### 1. Supabase sozlamalari

1. [Supabase](https://supabase.com) ga kiring va yangi loyiha yarating
2. **SQL Editor** ga o'ting va `supabase-schema.sql` faylining mazmunini ishga tushiring
3. **Settings > API** dan quyidagilarni oling:
   - Project URL (masalan: `https://xxxx.supabase.co`)
   - anon public key

### 2. Config.js ni sozlash

`config.js` faylini oching va quyidagilarni yangilang:

```javascript
const SUPABASE_URL = 'https://your-project.supabase.co';
const SUPABASE_ANON_KEY = 'your-anon-key-here';
const AI_API_KEY = 'your-claude-api-key'; // Claude API kaliti
```

### 3. Claude API kaliti olish

1. [Anthropic Console](https://console.anthropic.com) ga kiring
2. API Keys bo'limidan yangi kalit yarating
3. Kalitni `config.js` ga qo'shing

> ⚠️ **Muhim:** API kalitlarni ochiq kodda saqlash xavfli. Production uchun backend server ishlatish tavsiya etiladi.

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
├── config.js           # Konfiguratsiya (API kalitlar)
├── app.js              # Asosiy JavaScript logika
├── supabase-schema.sql # Database schema
└── README.md           # Ushbu fayl
```

## ✨ Xususiyatlar

- 📤 Drag & Drop fayl yuklash
- 🖼️ Rasm va hujjat qo'llab-quvvatlash (PDF, PNG, JPG, DOCX, TXT)
- 🤖 AI bilan avtomatik tahlil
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
| Word | .doc, .docx | Microsoft Word |
| Matn | .txt | Oddiy matn fayllari |

## 🛠️ Muammolarni hal qilish

### "API xatosi" xabari
- API kalitingiz to'g'ri ekanligini tekshiring
- Claude API balans mavjudligini tekshiring

### "Database error"
- Supabase URL va key to'g'ri ekanligini tekshiring
- SQL schema to'g'ri ishga tushirilganini tekshiring
- RLS policy mavjudligini tekshiring

## 📄 Litsenziya

MIT License
