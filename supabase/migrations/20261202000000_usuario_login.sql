-- Migration: Login por usuário (username) na tabela usuarios
-- Created at: 2026-12-02
-- Executar no SQL Editor do Supabase ANTES de criar usuários pela interface.

-- 1. Adiciona a coluna 'usuario' (login corporativo)
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS usuario VARCHAR(100);

-- 2. Preenche os usuários existentes com o prefixo do e-mail (parte antes do @),
--    acrescentando um sufixo numérico caso o login já exista (evita conflito no índice único).
WITH base AS (
  SELECT
    id,
    split_part(email, '@', 1) AS login,
    row_number() OVER (
      PARTITION BY lower(split_part(email, '@', 1))
      ORDER BY created_at NULLS LAST, id
    ) AS rn
  FROM usuarios
  WHERE usuario IS NULL OR usuario = ''
)
UPDATE usuarios u
SET usuario = CASE WHEN b.rn = 1 THEN b.login ELSE b.login || b.rn::text END
FROM base b
WHERE u.id = b.id;

-- 3. Ajusta os logins dos usuários padrão do sistema
UPDATE usuarios SET usuario = 'admin' WHERE email = 'admin@baraopneus.com.br';
UPDATE usuarios SET usuario = 'carlos' WHERE email = 'carlos@baraopneus.com.br';
UPDATE usuarios SET usuario = 'logistica' WHERE email = 'logistica@baraopneus.com.br';

-- 4. Garante unicidade do login (case-insensitive)
CREATE UNIQUE INDEX IF NOT EXISTS idx_usuarios_usuario ON usuarios (lower(usuario));
