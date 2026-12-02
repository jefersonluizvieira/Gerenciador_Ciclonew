-- Migration: Administrador inicial (bootstrap do Controle de Acesso)
-- Created at: 2026-12-02
-- Executar por último, após usuario_login.sql e permissoes_perfil.sql.
-- Cria uma conta administrativa apenas se ainda não existir nenhum administrador.

INSERT INTO usuarios (id, nome, usuario, email, perfil, senha, unidade, ativo)
SELECT
  'USR-001',
  'Administrador Ciclonew',
  'admin',
  'admin@ciclonewreciclagem.com.br',
  'ADMINISTRADOR',
  'admin',
  'Matriz - Adm',
  TRUE
WHERE NOT EXISTS (
  SELECT 1 FROM usuarios WHERE perfil = 'ADMINISTRADOR'
)
ON CONFLICT DO NOTHING;
