-- ============================================================
-- TABELA MOTORISTAS - Supabase
-- Execute no SQL Editor do Supabase (app.supabase.com)
-- ============================================================

CREATE TABLE IF NOT EXISTS motoristas (
  id VARCHAR(100) PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  cnh VARCHAR(50) NOT NULL,
  telefone VARCHAR(50) NOT NULL,
  email VARCHAR(255),
  ativo BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Seed inicial (opcional - alguns motoristas de exemplo)
INSERT INTO motoristas (id, nome, cnh, telefone, email, ativo)
VALUES
  ('MOT-001', 'Carlos Oliveira', '12345678901', '(19) 99999-1111', 'carlos@empresa.com.br', TRUE),
  ('MOT-002', 'Ricardo Pereira', '23456789012', '(19) 99999-2222', 'ricardo@empresa.com.br', TRUE),
  ('MOT-003', 'João Silva', '34567890123', '(19) 99999-3333', 'joao@empresa.com.br', TRUE),
  ('MOT-004', 'Ricardo Santos', '45678901234', '(19) 99999-4444', 'santos@empresa.com.br', TRUE),
  ('MOT-005', 'Marcos Souza', '56789012345', '(19) 99999-5555', 'marcos@empresa.com.br', TRUE),
  ('MOT-006', 'Mauricio Pessini Jr.', '67890123456', '(19) 99999-6666', 'mauricio@empresa.com.br', TRUE)
ON CONFLICT (id) DO NOTHING;

-- Habilitar RLS
ALTER TABLE IF EXISTS motoristas ENABLE ROW LEVEL SECURITY;

-- Remover políticas antigas se existirem
DROP POLICY IF EXISTS "Allow anon read motoristas" ON motoristas;
DROP POLICY IF EXISTS "Allow anon insert motoristas" ON motoristas;
DROP POLICY IF EXISTS "Allow anon update motoristas" ON motoristas;
DROP POLICY IF EXISTS "Allow anon delete motoristas" ON motoristas;

-- Criar políticas permissivas para o role anon
CREATE POLICY "Allow anon read motoristas" ON motoristas FOR ALL USING (true);
CREATE POLICY "Allow anon insert motoristas" ON motoristas FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow anon update motoristas" ON motoristas FOR UPDATE USING (true);
CREATE POLICY "Allow anon delete motoristas" ON motoristas FOR DELETE USING (true);

-- ============================================================
-- FIM. Após executar, reinicie o app: npm run dev
-- ============================================================
