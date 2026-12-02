-- Migration: Registro de emissões de Documentos (DDR / OS)
-- Created at: 2026-07-10
--
-- O 'id' (identity) é o NÚMERO do documento:
--   - DDR: exibe-se "DDR {id}/{ano vigente}" (ex.: DDR 1/26) — quando muda o ano,
--     o ID segue sequencial e apenas o ano exibido muda.
--   - OS:  exibe-se "OS {id}" (ex.: OS 10).

-- 1. Tabela de Declarações de Destinação de Resíduos (D.D.R.)
CREATE TABLE IF NOT EXISTS documentos_ddr (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  data_emissao DATE NOT NULL,
  ano INTEGER NOT NULL,
  gerador_razao_social VARCHAR(255) NOT NULL,
  peso_total NUMERIC(10, 3) NOT NULL,
  lancamentos_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  periodo_inicio DATE,
  periodo_fim DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Tabela de Ordens de Serviço e Orçamento (OS)
CREATE TABLE IF NOT EXISTS documentos_os (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  data_emissao DATE NOT NULL,
  gerador_razao_social VARCHAR(255) NOT NULL,
  peso_total NUMERIC(10, 3) NOT NULL,
  valor_total NUMERIC(12, 2) NOT NULL,
  lancamentos_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  periodo_inicio DATE,
  periodo_fim DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para consultas rápidas no histórico
CREATE INDEX IF NOT EXISTS idx_documentos_ddr_gerador ON documentos_ddr (gerador_razao_social);
CREATE INDEX IF NOT EXISTS idx_documentos_ddr_ano ON documentos_ddr (ano);
CREATE INDEX IF NOT EXISTS idx_documentos_os_gerador ON documentos_os (gerador_razao_social);
