-- Supabase SQL Schema
-- Supabase Dashboard > SQL Editor > New query ga joylashtiring va Run bosing.
-- Har bir foydalanuvchi faqat o'z tahlillarini ko'radi va qo'sha oladi.

-- 1. Tahlillar jadvali (har bir yozuv foydalanuvchiga bog'langan)
CREATE TABLE IF NOT EXISTS document_analyses (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    file_type TEXT,
    analysis_result TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Foydalanuvchi tarixini tez olish uchun index
CREATE INDEX IF NOT EXISTS idx_document_analyses_user_created
    ON document_analyses (user_id, created_at DESC);

-- 2a. Jadvalga kirish huquqi: faqat tizimga kirgan foydalanuvchilar (anon emas).
-- Qaysi qatorlarni ko'rishini quyidagi RLS qoidalari cheklaydi.
GRANT SELECT, INSERT, DELETE ON document_analyses TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE document_analyses_id_seq TO authenticated;

-- 3. Row Level Security: qoidalarsiz hech kim hech narsa ko'rmaydi
ALTER TABLE document_analyses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow all operations" ON document_analyses;
DROP POLICY IF EXISTS "Allow all" ON document_analyses;
DROP POLICY IF EXISTS "Users read own analyses" ON document_analyses;
DROP POLICY IF EXISTS "Users insert own analyses" ON document_analyses;
DROP POLICY IF EXISTS "Users delete own analyses" ON document_analyses;

-- Faqat tizimga kirgan foydalanuvchi, faqat o'z yozuvlari
CREATE POLICY "Users read own analyses" ON document_analyses
    FOR SELECT TO authenticated
    USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users insert own analyses" ON document_analyses
    FOR INSERT TO authenticated
    WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users delete own analyses" ON document_analyses
    FOR DELETE TO authenticated
    USING ((SELECT auth.uid()) = user_id);
