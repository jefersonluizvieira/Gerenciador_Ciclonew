-- ============================================================
-- BARÃO PNEUS - SETUP COMPLETO DO SUPABASE
-- Copie e cole TUDO abaixo no SQL Editor do Supabase (app.supabase.com)
-- Execute tudo de uma vez. Não edite.
-- ============================================================

-- 1. Habilitar extensão UUID (se necessário)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Criar tabelas (se não existirem)
CREATE TABLE IF NOT EXISTS usuarios (
  id VARCHAR(100) PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  perfil VARCHAR(50),
  senha VARCHAR(255),
  turno VARCHAR(100),
  unidade VARCHAR(255),
  ativo BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS geradores (
  cnpj VARCHAR(50) PRIMARY KEY,
  razao_social VARCHAR(255) NOT NULL,
  endereco TEXT,
  bairro VARCHAR(100),
  municipio VARCHAR(100) NOT NULL,
  estado VARCHAR(5) NOT NULL,
  cep VARCHAR(20),
  inscricao_estadual VARCHAR(50),
  valor_por_tonelada NUMERIC(12, 2) DEFAULT 200.00,
  proximo_numero_ddr VARCHAR(50) DEFAULT '12402',
  nome_engenheiro_prefeitura VARCHAR(255),
  email_engenheiro VARCHAR(255),
  telefone_engenheiro VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS transferencias (
  id VARCHAR(100) PRIMARY KEY,
  data DATE NOT NULL,
  placa VARCHAR(20) NOT NULL,
  carreta_cacamba VARCHAR(50) NOT NULL,
  motorista VARCHAR(255) NOT NULL,
  destino VARCHAR(255) NOT NULL,
  peso_ton NUMERIC(10, 3) NOT NULL,
  ticket_pesagem VARCHAR(50) NOT NULL,
  observacao VARCHAR(100) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS lancamentos (
  id VARCHAR(100) PRIMARY KEY,
  status VARCHAR(50) NOT NULL DEFAULT 'PENDENTE',
  dados_entrada JSONB NOT NULL,
  dados_saida JSONB NOT NULL,
  dados_entidade_geradora JSONB NOT NULL,
  dados_entidade_receptora JSONB NOT NULL,
  parametros_financeiros JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Adicionar colunas que podem faltar em tabelas já existentes
ALTER TABLE IF EXISTS geradores
  ADD COLUMN IF NOT EXISTS valor_por_tonelada NUMERIC(12, 2) DEFAULT 200.00,
  ADD COLUMN IF NOT EXISTS proximo_numero_ddr VARCHAR(50) DEFAULT '12402',
  ADD COLUMN IF NOT EXISTS nome_engenheiro_prefeitura VARCHAR(255),
  ADD COLUMN IF NOT EXISTS email_engenheiro VARCHAR(255),
  ADD COLUMN IF NOT EXISTS telefone_engenheiro VARCHAR(50);

ALTER TABLE IF EXISTS usuarios
  ADD COLUMN IF NOT EXISTS perfil VARCHAR(50),
  ADD COLUMN IF NOT EXISTS senha VARCHAR(255),
  ADD COLUMN IF NOT EXISTS turno VARCHAR(100),
  ADD COLUMN IF NOT EXISTS unidade VARCHAR(255),
  ADD COLUMN IF NOT EXISTS ativo BOOLEAN DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

ALTER TABLE IF EXISTS transferencias
  ADD COLUMN IF NOT EXISTS data DATE,
  ADD COLUMN IF NOT EXISTS placa VARCHAR(20),
  ADD COLUMN IF NOT EXISTS carreta_cacamba VARCHAR(50),
  ADD COLUMN IF NOT EXISTS motorista VARCHAR(255),
  ADD COLUMN IF NOT EXISTS destino VARCHAR(255),
  ADD COLUMN IF NOT EXISTS peso_ton NUMERIC(10, 3),
  ADD COLUMN IF NOT EXISTS ticket_pesagem VARCHAR(50),
  ADD COLUMN IF NOT EXISTS observacao VARCHAR(100),
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

ALTER TABLE IF EXISTS lancamentos
  ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'PENDENTE',
  ADD COLUMN IF NOT EXISTS dados_entrada JSONB,
  ADD COLUMN IF NOT EXISTS dados_saida JSONB,
  ADD COLUMN IF NOT EXISTS dados_entidade_geradora JSONB,
  ADD COLUMN IF NOT EXISTS dados_entidade_receptora JSONB,
  ADD COLUMN IF NOT EXISTS parametros_financeiros JSONB,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- 4. Seed dados iniciais (ignora se já existirem)
INSERT INTO usuarios (id, nome, email, perfil, senha, turno, unidade, ativo)
VALUES
  ('usr-1', 'Jean Admin', 'jean@prefeitura.sp.gov.br', 'ADMINISTRADOR', 'admin123', 'Integral', 'Ecoponto Central', TRUE),
  ('usr-2', 'Carlos Operador', 'carlos@ecoponto.com', 'OPERADOR_BALANCA', 'balanca123', 'Matutino', 'Balança Principal', TRUE),
  ('usr-3', 'Amanda Gerente', 'amanda@reciclagem.com', 'GERENTE_LOGISTICA', 'log123', 'Integral', 'Sede Operacional', TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO geradores (cnpj, razao_social, endereco, bairro, municipio, estado, cep, inscricao_estadual, valor_por_tonelada, proximo_numero_ddr, nome_engenheiro_prefeitura, email_engenheiro, telefone_engenheiro)
VALUES
  ('45.090.123/0001-02', 'Prefeitura Municipal de Tapiratiba', 'Rua Benedito de Araújo, 44', 'Centro', 'Tapiratiba', 'SP', '13760-000', 'ISENTO', 200.00, '12402', 'Jean Engenheiro', 'jean.ambiental@tapiratiba.sp.gov.br', '(19) 98877-6655'),
  ('22.445.001/0001-15', 'Prefeitura Municipal de Guaxupé', 'Av. Conde Ribeiro do Valle, 113', 'Centro', 'Guaxupé', 'MG', '37800-000', 'ISENTO', 180.00, '12403', 'Carlos Eduardo', 'carlos.residuos@guaxupe.mg.gov.br', '(35) 99111-2233'),
  ('08.234.555/0001-99', 'Prefeitura Municipal de Mococa', 'Rua XV de Novembro, 360', 'Centro', 'Mococa', 'SP', '13730-000', 'ISENTO', 210.00, '12404', 'Amanda Costa', 'amanda.meioambiente@mococa.sp.gov.br', '(19) 98222-3344'),
  ('12.876.321/0001-44', 'Prefeitura Municipal de São José do Rio Pardo', 'Praça dos Três Poderes, 1', 'Centro', 'São José do Rio Pardo', 'SP', '13720-000', 'ISENTO', 195.00, '12405', 'Ricardo Silva', 'ricardo.obras@sjriopardo.sp.gov.br', '(19) 97111-4455')
ON CONFLICT (cnpj) DO NOTHING;

INSERT INTO transferencias (id, data, placa, carreta_cacamba, motorista, destino, peso_ton, ticket_pesagem, observacao)
VALUES
  ('TR-5501', '2026-06-20', 'KLY-1A55', 'C-12', 'Mauricio Pessini Jr.', 'Recicladora São Paulo - Matriz', 12.450, 'T-8801', 'Pneus Mistos'),
  ('TR-5502', '2026-06-22', 'KLY-1A55', 'C-12', 'Mauricio Pessini Jr.', 'Ecolub Destinação Final', 8.720, 'T-8802', 'Sucatas'),
  ('TR-5503', '2026-06-25', 'AXD-9E99', 'CA-08', 'Ricardo Pereira', 'Recicladora São Paulo - Matriz', 15.310, 'T-8803', 'Pneus Grandes')
ON CONFLICT (id) DO NOTHING;

INSERT INTO lancamentos (id, status, dados_entrada, dados_saida, dados_entidade_geradora, dados_entidade_receptora, parametros_financeiros)
VALUES
  (
    'LN-8842', 
    'CONCLUÍDO', 
    '{"data": "2026-06-25", "placa": "BRA-4J21", "motorista": "Carlos Oliveira", "raio_km": 45, "peso_ton": 8.295, "observacao": "Lote Tapiratiba 04-A | 145 unidades de pneus de caminhão", "municipio_coleta": "Tapiratiba", "ticket_pesagem_entrada": "G510"}'::jsonb,
    '{"data": "2026-06-25", "placa": "KLY-1A55", "destino": "Recicladora São Paulo", "pedagio": 12.5, "peso_ton": 8.295, "motorista": "Mauricio Pessini Jr.", "carreta_cacamba": "C-12", "ticket_pesagem_saida": "G511", "observacao_interna": "Saída de material triturado"}'::jsonb,
    '{"cep": "13760-000", "cnpj": "45.090.123/0001-02", "bairro": "Centro", "estado": "SP", "endereco": "Rua Benedito de Araújo, 44", "municipio": "Tapiratiba", "razao_social": "Prefeitura Municipal de Tapiratiba", "inscricao_estadual": "ISENTO"}'::jsonb,
    '{"cep": "37800-000", "cnpj": "00.000.000/0001-00", "bairro": "Distrito Industrial", "estado": "MG", "endereco": "Rodovia MG-450, KM 12 - Zona Industrial", "ctf_ibama": "5172946", "municipio": "Guaxupé", "razao_social": "BARÃO COMÉRCIO DE PNEUS LTDA. – ME / ECOPONTO GUAXUPÉ", "cadastro_cetesb": "456-0009010", "licenca_operacao": "65001250"}'::jsonb,
    '{"email_engineer": "jean.ambiental@tapiratiba.sp.gov.br", "valor_por_tonelada": 200, "proximo_numero_ddr": "12402", "telefone_engenheiro": "(19) 98877-6655", "nome_engenheiro_prefeitura": "Jean Engenheiro"}'::jsonb
  ),
  (
    'LN-8845', 
    'CONCLUÍDO', 
    '{"data": "2026-06-26", "placa": "GHT-9908", "motorista": "João Silva", "raio_km": 15, "peso_ton": 12.1, "observacao": "Lote Guaxupé Centro | Campanha de Combate à Dengue", "municipio_coleta": "Guaxupé", "ticket_pesagem_entrada": "G512"}'::jsonb,
    '{"data": "2026-06-26", "placa": "KLY-1A55", "destino": "Cofins Ambiental", "pedagio": 0, "peso_ton": 12.1, "motorista": "Mauricio Pessini Jr.", "carreta_cacamba": "C-15", "ticket_pesagem_saida": "G513", "observacao_interna": "Pneus inteiros para co-processamento"}'::jsonb,
    '{"cep": "37800-000", "cnpj": "22.445.001/0001-15", "bairro": "Centro", "estado": "MG", "endereco": "Av. Conde Ribeiro do Valle, 113", "municipio": "Guaxupé", "razao_social": "Prefeitura Municipal de Guaxupé", "inscricao_estadual": "ISENTO"}'::jsonb,
    '{"cep": "37800-000", "cnpj": "00.000.000/0001-00", "bairro": "Distrito Industrial", "estado": "MG", "endereco": "Rodovia MG-450, KM 12 - Zona Industrial", "ctf_ibama": "5172946", "municipio": "Guaxupé", "razao_social": "BARÃO COMÉRCIO DE PNEUS LTDA. – ME / ECOPONTO GUAXUPÉ", "cadastro_cetesb": "456-0009010", "licenca_operacao": "65001250"}'::jsonb,
    '{"email_engineer": "carlos.residuos@guaxupe.mg.gov.br", "valor_por_tonelada": 180, "proximo_numero_ddr": "12403", "telefone_engenheiro": "(35) 99111-2233", "nome_engenheiro_prefeitura": "Carlos Eduardo"}'::jsonb
  )
ON CONFLICT (id) DO NOTHING;

-- 5. Habilitar RLS e criar políticas permissivas (anon)
ALTER TABLE IF EXISTS usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS geradores ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS transferencias ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS lancamentos ENABLE ROW LEVEL SECURITY;

-- Remover políticas antigas se existirem
DROP POLICY IF EXISTS "Allow anon read users" ON usuarios;
DROP POLICY IF EXISTS "Allow anon insert users" ON usuarios;
DROP POLICY IF EXISTS "Allow anon update users" ON usuarios;
DROP POLICY IF EXISTS "Allow anon delete users" ON usuarios;

DROP POLICY IF EXISTS "Allow anon read geradores" ON geradores;
DROP POLICY IF EXISTS "Allow anon insert geradores" ON geradores;
DROP POLICY IF EXISTS "Allow anon update geradores" ON geradores;
DROP POLICY IF EXISTS "Allow anon delete geradores" ON geradores;

DROP POLICY IF EXISTS "Allow anon read transferencias" ON transferencias;
DROP POLICY IF EXISTS "Allow anon insert transferencias" ON transferencias;
DROP POLICY IF EXISTS "Allow anon update transferencias" ON transferencias;
DROP POLICY IF EXISTS "Allow anon delete transferencias" ON transferencias;

DROP POLICY IF EXISTS "Allow anon read lancamentos" ON lancamentos;
DROP POLICY IF EXISTS "Allow anon insert lancamentos" ON lancamentos;
DROP POLICY IF EXISTS "Allow anon update lancamentos" ON lancamentos;
DROP POLICY IF EXISTS "Allow anon delete lancamentos" ON lancamentos;

-- Criar políticas permissivas para o role anon (usado pelo frontend)
CREATE POLICY "Allow anon read users" ON usuarios FOR ALL USING (true);
CREATE POLICY "Allow anon insert users" ON usuarios FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow anon update users" ON usuarios FOR UPDATE USING (true);
CREATE POLICY "Allow anon delete users" ON usuarios FOR DELETE USING (true);

CREATE POLICY "Allow anon read geradores" ON geradores FOR ALL USING (true);
CREATE POLICY "Allow anon insert geradores" ON geradores FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow anon update geradores" ON geradores FOR UPDATE USING (true);
CREATE POLICY "Allow anon delete geradores" ON geradores FOR DELETE USING (true);

CREATE POLICY "Allow anon read transferencias" ON transferencias FOR ALL USING (true);
CREATE POLICY "Allow anon insert transferencias" ON transferencias FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow anon update transferencias" ON transferencias FOR UPDATE USING (true);
CREATE POLICY "Allow anon delete transferencias" ON transferencias FOR DELETE USING (true);

CREATE POLICY "Allow anon read lancamentos" ON lancamentos FOR ALL USING (true);
CREATE POLICY "Allow anon insert lancamentos" ON lancamentos FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow anon update lancamentos" ON lancamentos FOR UPDATE USING (true);
CREATE POLICY "Allow anon delete lancamentos" ON lancamentos FOR DELETE USING (true);

-- 6. View opcional para relatórios
DROP VIEW IF EXISTS public.vw_toneladas_motorista_mes;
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

GRANT SELECT ON public.vw_toneladas_motorista_mes TO anon;

-- ============================================================
-- FIM. Após executar, reinicie o app: npm run dev
-- ============================================================
