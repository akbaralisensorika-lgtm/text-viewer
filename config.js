// Supabase Configuration
// Bu yerga o'z Supabase URL va anon key ni kiriting
const SUPABASE_URL = 'YOUR_SUPABASE_URL'; // Masalan: https://xxxx.supabase.co
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';

// AI API Configuration
// Hujjat tahlili uchun API kaliti
const AI_API_KEY = 'YOUR_AI_API_KEY'; // API kalitingizni bu yerga qo'ying

// Supabase client initialization
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
