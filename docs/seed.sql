-- ============================================================
-- GENIORMENY — Seed inicial (rodar manualmente após o schema)
-- ============================================================
-- Pré-requisitos, nessa ordem:
--   1. Rodar docs/geniormeny_schema.sql no SQL Editor do Supabase
--   2. Rodar docs/geniormeny_automacoes.sql no SQL Editor do Supabase
--   3. Authentication > Users > Add user (criar um usuário com email/senha)
--   4. Copiar o UID desse usuário e colar no lugar de '<UID_DO_USUARIO>' abaixo
--   5. Ajustar nome da empresa/unidade e rodar este arquivo inteiro no SQL Editor
-- ============================================================

with nova_empresa as (
  insert into empresas (nome, cnpj)
  values ('Minha Empresa', null)
  returning id
),
nova_unidade as (
  insert into unidades (empresa_id, nome, endereco)
  select id, 'Unidade Principal', null from nova_empresa
  returning id
)
insert into usuarios (id, unidade_id, nome, papel)
select '0b11d1cc-f211-4133-b8b4-f2d5dda14b51', id, 'Mika Queiroz', 'admin'
from nova_unidade;

-- Para conferir depois de rodar:
-- select u.nome, u.papel, un.nome as unidade, e.nome as empresa
-- from usuarios u
-- join unidades un on un.id = u.unidade_id
-- join empresas e on e.id = un.empresa_id;
