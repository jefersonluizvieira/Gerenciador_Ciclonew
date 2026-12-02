-- ============================================================
-- CORREÇÃO DE SCHEMA - Barão Pneus / Supabase
-- Adiciona colunas que podem faltar em tabelas já existentes
-- Execute no SQL Editor do Supabase
-- ============================================================

-- Tabela geradores: colunas de engenheiro e financeiro
ALTER TABLE IF EXISTS geradores
  ADD COLUMN IF NOT EXISTS valor_por_tonelada NUMERIC(12, 2) DEFAULT 200.00,
  ADD COLUMN IF NOT EXISTS proximo_numero_ddr VARCHAR(50) DEFAULT '12402',
  ADD COLUMN IF NOT EXISTS nome_engenheiro_prefeitura VARCHAR(255),
  ADD COLUMN IF NOT EXISTS email_engenheiro VARCHAR(255),
  ADD COLUMN IF NOT EXISTS telefone_engenheiro VARCHAR(50);

-- Tabela usuarios: garante colunas de controle de acesso
ALTER TABLE IF EXISTS usuarios
  ADD COLUMN IF NOT EXISTS perfil VARCHAR(50),
  ADD COLUMN IF NOT EXISTS senha VARCHAR(255),
  ADD COLUMN IF NOT EXISTS turno VARCHAR(100),
  ADD COLUMN IF NOT EXISTS unidade VARCHAR(255),
  ADD COLUMN IF NOT EXISTS ativo BOOLEAN DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Tabela transferencias: garante colunas obrigatórias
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

-- Tabela lancamentos: garante colunas JSONB
ALTER TABLE IF EXISTS lancamentos
  ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'PENDENTE',
  ADD COLUMN IF NOT EXISTS dados_entrada JSONB,
  ADD COLUMN IF NOT EXISTS dados_saida JSONB,
  ADD COLUMN IF NOT EXISTS dados_entidade_geradora JSONB,
  ADD COLUMN IF NOT EXISTS dados_entidade_receptora JSONB,
  ADD COLUMN IF NOT EXISTS parametros_financeiros JSONB,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- ============================================================
-- APÓS EXECUTAR:
-- 1. Rode novamente fix-rls.sql (para garantir políticas RLS)
-- 2. Reinicie o servidor: npm run dev
-- ============================================================
