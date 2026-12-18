// Supabase Configuration
const SUPABASE_URL = 'https://eepokmurltokcoismdgy.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_GnGzod7lVnkKsHaUvrcOXQ_XIGrFHEG';

// Gemini API Configuration
// Kalit secrets.js faylidan olinadi (GitHub'ga yuklanmaydi)
const AI_API_KEY = window.GEMINI_API_KEY || '';
// Birinchisi asosiy model; u band bo'lsa keyingisi ishlatiladi
const AI_MODELS = ['gemini-3.5-flash', 'gemini-3.5-flash-lite'];

// Supabase client initialization
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
