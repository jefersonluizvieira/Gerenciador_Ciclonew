-- Migration: Matriz de permissões por perfil (Controle de Acesso)
-- Created at: 2026-12-02
-- Executar no SQL Editor do Supabase após a migração 20261202000000_usuario_login.sql

CREATE TABLE IF NOT EXISTS permissoes_perfil (
  perfil VARCHAR(50) PRIMARY KEY,
  permissoes JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

INSERT INTO permissoes_perfil (perfil, permissoes) VALUES
  ('ADMINISTRADOR', '{
    "criarLancamento": true,
    "editarLancamento": true,
    "excluirLancamento": true,
    "gerenciarPrefeituras": true,
    "gerarDocumentos": true,
    "alterarParametros": true,
    "configurarAcessos": true
  }'::jsonb),
  ('OPERADOR_BALANCA', '{
    "criarLancamento": true,
    "editarLancamento": true,
    "excluirLancamento": false,
    "gerenciarPrefeituras": false,
    "gerarDocumentos": false,
    "alterarParametros": false,
    "configurarAcessos": false
  }'::jsonb),
  ('GERENTE_LOGISTICA', '{
    "criarLancamento": false,
    "editarLancamento": false,
    "excluirLancamento": false,
    "gerenciarPrefeituras": true,
    "gerarDocumentos": true,
    "alterarParametros": false,
    "configurarAcessos": false
  }'::jsonb)
ON CONFLICT (perfil) DO NOTHING;
