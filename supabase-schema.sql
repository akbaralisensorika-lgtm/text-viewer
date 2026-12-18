-- Supabase SQL Schema
-- Bu SQL ni Supabase Dashboard > SQL Editor da ishga tushiring

-- Document analyses jadvali
CREATE TABLE IF NOT EXISTS document_analyses (
    id BIGSERIAL PRIMARY KEY,
    file_name TEXT NOT NULL,
    file_type TEXT,
    analysis_result TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_document_analyses_created_at
ON document_analyses(created_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE document_analyses ENABLE ROW LEVEL SECURITY;

-- Policy: Hamma o'qiy oladi va yoza oladi (public app uchun)
-- Agar foydalanuvchi autentifikatsiyasi kerak bo'lsa, bu policyni o'zgartiring
CREATE POLICY "Allow all operations" ON document_analyses
    FOR ALL
    USING (true)
    WITH CHECK (true);

-- Optional: Updated_at avtomatik yangilanishi uchun trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_document_analyses_updated_at
    BEFORE UPDATE ON document_analyses
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Fayl saqlash uchun Storage bucket (ixtiyoriy)
-- Bu Supabase Dashboard > Storage dan qo'lda yaratish mumkin
-- INSERT INTO storage.buckets (id, name, public) VALUES ('documents', 'documents', true);
