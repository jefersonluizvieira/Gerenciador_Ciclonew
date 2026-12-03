-- ===========================================
-- BARÃO PNEUS - SUPABASE RLS POLICIES (FIXED SYNTAX)
-- ===========================================
-- This version drops existing policies first, then creates them.
-- Works with Supabase PostgreSQL versions that don't support IF NOT EXISTS in CREATE POLICY

-- ===========================================
-- USERS TABLE
-- ===========================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow anon read users" ON usuarios;
DROP POLICY IF EXISTS "Allow anon insert users" ON usuarios;
DROP POLICY IF EXISTS "Allow anon update users" ON usuarios;

-- Create new permissive policies
CREATE POLICY "Allow anon read users" ON usuarios FOR ALL USING (true);
CREATE POLICY "Allow anon insert users" ON usuarios FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow anon update users" ON usuarios FOR UPDATE USING (true);

-- ===========================================
-- GERADORES TABLE
-- ===========================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow anon read geradores" ON geradores;
DROP POLICY IF EXISTS "Allow anon insert geradores" ON geradores;
DROP POLICY IF EXISTS "Allow anon update geradores" ON geradores;

-- Create new permissive policies
CREATE POLICY "Allow anon read geradores" ON geradores FOR ALL USING (true);
CREATE POLICY "Allow anon insert geradores" ON geradores FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow anon update geradores" ON geradores FOR UPDATE USING (true);

-- ===========================================
-- TRANSFERENCIAS TABLE
-- ===========================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow anon read transferencias" ON transferencias;
DROP POLICY IF EXISTS "Allow anon insert transferencias" ON transferencias;
DROP POLICY IF EXISTS "Allow anon update transferencias" ON transferencias;

-- Create new permissive policies
CREATE POLICY "Allow anon read transferencias" ON transferencias FOR ALL USING (true);
CREATE POLICY "Allow anon insert transferencias" ON transferencias FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow anon update transferencias" ON transferencias FOR UPDATE USING (true);

-- ===========================================
-- LANCAMENTOS TABLE
-- ===========================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow anon read lancamentos" ON lancamentos;
DROP POLICY IF EXISTS "Allow anon insert lancamentos" ON lancamentos;
DROP POLICY IF EXISTS "Allow anon update lancamentos" ON lancamentos;

-- Create new permissive policies
CREATE POLICY "Allow anon read lancamentos" ON lancamentos FOR ALL USING (true);
CREATE POLICY "Allow anon insert lancamentos" ON lancamentos FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow anon update lancamentos" ON lancamentos FOR UPDATE USING (true);

-- ===========================================
-- VIEW FIX (OPTIONAL - SECURITY DEFINER)
-- ===========================================

-- Drop the existing view if it has SECURITY DEFINER
DROP VIEW IF EXISTS public.vw_toneladas_motorista_mes;

-- Recreate the view without SECURITY DEFINER
CREATE VIEW public.vw_toneladas_motorista_mes AS
SELECT 
  l.id,
  l.status,
  l.dados_entrada->>'motorista' AS motorista,
  l.dados_entrada->>'data' AS data,
  l.dados_entrada->>'peso_ton'::numeric AS peso_ton,
  l.dados_entrada->>'placa' AS placa,
  g.razao_social AS gerador,
  EXTRACT(MONTH FROM (l.dados_entrada->>'data'::timestamp)) AS mes,
  EXTRACT(YEAR FROM (l.dados_entrada->>'data'::timestamp)) AS ano
FROM lancamentos l
LEFT JOIN geradores g ON (l.dados_entidade_geradora->>'cnpj')::text = g.cnpj;

-- Grant select to anon role
GRANT SELECT ON public.vw_toneladas_motorista_mes TO anon;