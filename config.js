// Supabase Configuration
const SUPABASE_URL = 'https://eepokmurltokcoismdgy.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_GnGzod7lVnkKsHaUvrcOXQ_XIGrFHEG';

// AI API Configuration (Claude API)
// https://console.anthropic.com dan API kalit oling
const AI_API_KEY = 'YOUR_CLAUDE_API_KEY';

// Supabase client initialization
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
