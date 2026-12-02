-- ============================================================
-- RLS POLICIES FIX for Barão Pneus Supabase Integration
-- ============================================================
-- These policies enable anonymous/ authenticated access to the
-- application tables. Run these in your Supabase SQL editor.
--
-- WARNING: Only run if you understand the security implications.
-- For production, use proper authenticated user policies.
-- ============================================================

-- 1. Enable RLS on all tables (if not already enabled)
ALTER TABLE IF EXISTS usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS geradores ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS transferencias ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS lancamentos ENABLE ROW LEVEL SECURITY;

-- 2. Create permissive policies for anonymous access
-- These allow the application to read/write using the anon key

-- Users table policies
CREATE POLICY IF NOT EXISTS "Allow anon read users" ON usuarios FOR ALL USING (true);
CREATE POLICY IF NOT EXISTS "Allow anon insert users" ON usuarios FOR INSERT WITH CHECK (true);
CREATE POLICY IF NOT EXISTS "Allow anon update users" ON usuarios FOR UPDATE USING (true);

-- Geradores table policies  
CREATE POLICY IF NOT EXISTS "Allow anon read geradores" ON geradores FOR ALL USING (true);
CREATE POLICY IF NOT EXISTS "Allow anon insert geradores" ON geradores FOR INSERT WITH CHECK (true);
CREATE POLICY IF NOT EXISTS "Allow anon update geradores" ON geradores FOR UPDATE USING (true);

-- Transferencias table policies
CREATE POLICY IF NOT EXISTS "Allow anon read transferencias" ON transferencias FOR ALL USING (true);
CREATE POLICY IF NOT EXISTS "Allow anon insert transferencias" ON transferencias FOR INSERT WITH CHECK (true);
CREATE POLICY IF NOT EXISTS "Allow anon update transferencias" ON transferencias FOR UPDATE USING (true);

-- Lancamentos table policies
CREATE POLICY IF NOT EXISTS "Allow anon read lancamentos" ON lancamentos FOR ALL USING (true);
CREATE POLICY IF NOT EXISTS "Allow anon insert lancamentos" ON lancamentos FOR INSERT WITH CHECK (true);
CREATE POLICY IF NOT EXISTS "Allow anon update lancamentos" ON lancamentos FOR UPDATE USING (true);

-- 3. If vw_toneladas_motorista_mes view exists and has SECURITY DEFINER,
--    recreate it without SECURITY DEFINER or with proper policies
--
-- Example of recreating the view without SECURITY DEFINER:
--
-- DROP VIEW IF EXISTS public.vw_toneladas_motorista_mes;
--
-- CREATE VIEW public.vw_toneladas_motorista_mes AS
-- SELECT 
--   l.id,
--   l.status,
--   l.dados_entrada->>'motorista' AS motorista,
--   l.dados_entrada->>'data' AS data,
--   l.dados_entrada->>'peso_ton'::numeric AS peso_ton,
--   l.dados_entrada->>'placa' AS placa,
--   g.razao_social AS gerador,
--   EXTRACT(MONTH FROM (l.dados_entrada->>'data'::timestamp)) AS mes,
--   EXTRACT(YEAR FROM (l.dados_entrada->>'data'::timestamp)) AS ano
-- FROM lancamentos l
-- LEFT JOIN geradores g ON (l.dados_entidade_geradora->>'cnpj')::text = g.cnpj;
--
-- GRANT SELECT ON public.vw_toneladas_motorista_mes TO anon;
--
-- ============================================================
-- AFTER RUNNING THESE POLICIES:
-- 1. Restart the Vite development server (npm run dev)
-- 2. The "Supabase Conectado" badge should turn green
-- 3. CRUD operations will persist to the database
-- 4. Data will survive session expiry/relogin
-- ============================================================