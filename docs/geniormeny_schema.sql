-- ============================================================
-- GENIORMENY — Schema Supabase (Postgres)
-- Baseado no PRD: cardapio, ficha tecnica, ingredientes,
-- fornecedores, estoque, compras, desperdicio, vendas,
-- menu engineering e alertas.
-- ============================================================

create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
-- 1. ESTRUTURA ORGANIZACIONAL (multiempresa / multiunidade)
-- ------------------------------------------------------------

create table empresas (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  cnpj text,
  created_at timestamptz not null default now()
);

create table unidades (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references empresas(id) on delete cascade,
  nome text not null,
  endereco text,
  created_at timestamptz not null default now()
);

create table usuarios (
  id uuid primary key references auth.users(id) on delete cascade,
  unidade_id uuid not null references unidades(id) on delete cascade,
  nome text not null,
  papel text not null check (papel in ('chef', 'gestor', 'comprador', 'admin')),
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- 2. FORNECEDORES E INGREDIENTES
-- ------------------------------------------------------------

create table fornecedores (
  id uuid primary key default gen_random_uuid(),
  unidade_id uuid not null references unidades(id) on delete cascade,
  nome text not null,
  cnpj text,
  contato_nome text,
  email text,
  telefone text,
  prazo_entrega_dias int default 1,
  pedido_minimo numeric(12,2) default 0,
  condicoes_comerciais text,
  created_at timestamptz not null default now()
);

create table ingredientes (
  id uuid primary key default gen_random_uuid(),
  unidade_id uuid not null references unidades(id) on delete cascade,
  nome text not null,
  categoria text,
  unidade_medida text not null default 'kg',
  sku text,
  codigo_barras text,
  estoque_atual numeric(12,3) not null default 0,
  estoque_minimo numeric(12,3) not null default 0,
  estoque_ideal numeric(12,3) not null default 0,
  localizacao text,
  custo_medio numeric(12,4) not null default 0,
  ultimo_preco_compra numeric(12,4),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_ingredientes_unidade on ingredientes(unidade_id);

create table ingrediente_fornecedor (
  id uuid primary key default gen_random_uuid(),
  ingrediente_id uuid not null references ingredientes(id) on delete cascade,
  fornecedor_id uuid not null references fornecedores(id) on delete cascade,
  preco numeric(12,4) not null,
  is_preferido boolean not null default false,
  lead_time_dias int default 1,
  pedido_minimo numeric(12,2) default 0,
  created_at timestamptz not null default now(),
  unique (ingrediente_id, fornecedor_id)
);

create table lotes_ingredientes (
  id uuid primary key default gen_random_uuid(),
  ingrediente_id uuid not null references ingredientes(id) on delete cascade,
  lote text,
  validade date,
  quantidade numeric(12,3) not null default 0,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- 3. CARDAPIO E FICHA TECNICA
-- ------------------------------------------------------------

create table produtos_cardapio (
  id uuid primary key default gen_random_uuid(),
  unidade_id uuid not null references unidades(id) on delete cascade,
  nome text not null,
  categoria text,
  imagem_url text,
  descricao text,
  preco_venda numeric(12,2) not null default 0,
  disponivel boolean not null default true,
  tempo_preparo_min int,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table fichas_tecnicas (
  id uuid primary key default gen_random_uuid(),
  produto_id uuid not null unique references produtos_cardapio(id) on delete cascade,
  rendimento_porcoes int not null default 1,
  modo_preparo text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table ficha_tecnica_itens (
  id uuid primary key default gen_random_uuid(),
  ficha_tecnica_id uuid not null references fichas_tecnicas(id) on delete cascade,
  ingrediente_id uuid not null references ingredientes(id) on delete restrict,
  quantidade numeric(12,3) not null,
  unidade text not null,
  peso_bruto numeric(12,3) not null,
  fator_correcao numeric(6,3) not null default 1,
  peso_liquido numeric(12,3) generated always as (peso_bruto / fator_correcao) stored,
  fator_coccao numeric(6,3),
  observacoes text
);

create index idx_ficha_itens_ficha on ficha_tecnica_itens(ficha_tecnica_id);
create index idx_ficha_itens_ingrediente on ficha_tecnica_itens(ingrediente_id);

-- ------------------------------------------------------------
-- 4. ESTOQUE
-- ------------------------------------------------------------

create table estoque_movimentacoes (
  id uuid primary key default gen_random_uuid(),
  ingrediente_id uuid not null references ingredientes(id) on delete cascade,
  tipo text not null check (tipo in ('entrada', 'saida', 'ajuste', 'perda', 'transferencia')),
  quantidade numeric(12,3) not null,
  motivo text,
  referencia_tipo text,
  referencia_id uuid,
  criado_por uuid references usuarios(id),
  created_at timestamptz not null default now()
);

create index idx_estoque_mov_ingrediente on estoque_movimentacoes(ingrediente_id);

create table contagens_inventario (
  id uuid primary key default gen_random_uuid(),
  unidade_id uuid not null references unidades(id) on delete cascade,
  ingrediente_id uuid not null references ingredientes(id) on delete cascade,
  quantidade_contada numeric(12,3) not null,
  quantidade_sistema numeric(12,3) not null,
  diferenca numeric(12,3) generated always as (quantidade_contada - quantidade_sistema) stored,
  contado_por uuid references usuarios(id),
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- 5. COMPRAS
-- ------------------------------------------------------------

create table pedidos_compra (
  id uuid primary key default gen_random_uuid(),
  unidade_id uuid not null references unidades(id) on delete cascade,
  fornecedor_id uuid not null references fornecedores(id) on delete restrict,
  status text not null default 'rascunho' check (status in ('rascunho', 'enviado', 'recebido', 'cancelado')),
  valor_total numeric(12,2) not null default 0,
  created_at timestamptz not null default now(),
  enviado_at timestamptz,
  recebido_at timestamptz
);

create table pedido_compra_itens (
  id uuid primary key default gen_random_uuid(),
  pedido_id uuid not null references pedidos_compra(id) on delete cascade,
  ingrediente_id uuid not null references ingredientes(id) on delete restrict,
  quantidade_sugerida numeric(12,3) not null,
  quantidade_pedida numeric(12,3) not null,
  preco_unitario numeric(12,4) not null
);

create index idx_pedido_itens_pedido on pedido_compra_itens(pedido_id);

-- ------------------------------------------------------------
-- 6. DESPERDICIO
-- ------------------------------------------------------------

create table desperdicio_registros (
  id uuid primary key default gen_random_uuid(),
  unidade_id uuid not null references unidades(id) on delete cascade,
  ingrediente_id uuid not null references ingredientes(id) on delete cascade,
  tipo text not null check (tipo in ('limpeza', 'preparo', 'coccao', 'validade', 'operacional')),
  quantidade numeric(12,3) not null,
  custo_unitario numeric(12,4) not null,
  custo_total numeric(12,2) generated always as (quantidade * custo_unitario) stored,
  registrado_por uuid references usuarios(id),
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- 7. VENDAS
-- ------------------------------------------------------------

create table vendas (
  id uuid primary key default gen_random_uuid(),
  unidade_id uuid not null references unidades(id) on delete cascade,
  data_venda timestamptz not null default now(),
  valor_total numeric(12,2) not null default 0,
  forma_pagamento text,
  created_at timestamptz not null default now()
);

create table venda_itens (
  id uuid primary key default gen_random_uuid(),
  venda_id uuid not null references vendas(id) on delete cascade,
  produto_id uuid not null references produtos_cardapio(id) on delete restrict,
  quantidade int not null default 1,
  preco_unitario numeric(12,2) not null,
  custo_unitario numeric(12,4)
);

create index idx_venda_itens_venda on venda_itens(venda_id);

-- ------------------------------------------------------------
-- 8. ALERTAS E MENU ENGINEERING
-- ------------------------------------------------------------

create table alertas (
  id uuid primary key default gen_random_uuid(),
  unidade_id uuid not null references unidades(id) on delete cascade,
  tipo text not null check (tipo in (
    'estoque_baixo', 'validade_proxima', 'food_cost_alto',
    'margem_baixa', 'desperdicio_excessivo', 'preco_fornecedor_subiu'
  )),
  referencia_tipo text,
  referencia_id uuid,
  mensagem text not null,
  lido boolean not null default false,
  created_at timestamptz not null default now()
);

create table menu_engineering_classificacoes (
  id uuid primary key default gen_random_uuid(),
  produto_id uuid not null references produtos_cardapio(id) on delete cascade,
  periodo date not null,
  popularidade numeric(12,2) not null,
  margem_contribuicao numeric(12,2) not null,
  classificacao text not null check (classificacao in ('estrela', 'vaca_leiteira', 'quebra_cabeca', 'cao')),
  recomendacao text,
  created_at timestamptz not null default now(),
  unique (produto_id, periodo)
);

-- ============================================================
-- 9. AUTOMACAO — baixa de estoque ao confirmar venda
-- ============================================================

create or replace function fn_baixar_estoque_por_venda()
returns trigger as $$
declare
  v_ficha_id uuid;
  v_item record;
  v_qtd_consumida numeric;
  v_novo_estoque numeric;
  v_unidade_id uuid;
begin
  select id into v_ficha_id
  from fichas_tecnicas
  where produto_id = new.produto_id;

  if v_ficha_id is null then
    return new;
  end if;

  select unidade_id into v_unidade_id
  from vendas where id = new.venda_id;

  for v_item in
    select ingrediente_id, peso_liquido
    from ficha_tecnica_itens
    where ficha_tecnica_id = v_ficha_id
  loop
    v_qtd_consumida := v_item.peso_liquido * new.quantidade;

    update ingredientes
      set estoque_atual = estoque_atual - v_qtd_consumida,
          updated_at = now()
      where id = v_item.ingrediente_id
      returning estoque_atual into v_novo_estoque;

    insert into estoque_movimentacoes (
      ingrediente_id, tipo, quantidade, motivo, referencia_tipo, referencia_id
    ) values (
      v_item.ingrediente_id, 'saida', v_qtd_consumida,
      'Baixa automatica por venda', 'venda_itens', new.id
    );

    if v_novo_estoque <= (
      select estoque_minimo from ingredientes where id = v_item.ingrediente_id
    ) then
      insert into alertas (unidade_id, tipo, referencia_tipo, referencia_id, mensagem)
      values (
        v_unidade_id, 'estoque_baixo', 'ingredientes', v_item.ingrediente_id,
        'Ingrediente atingiu o estoque minimo apos venda.'
      );
    end if;
  end loop;

  return new;
end;
$$ language plpgsql;

create trigger trg_baixar_estoque_por_venda
after insert on venda_itens
for each row execute function fn_baixar_estoque_por_venda();

-- ============================================================
-- 10. ROW LEVEL SECURITY (isolamento por unidade)
-- ============================================================

alter table unidades enable row level security;
alter table ingredientes enable row level security;
alter table fornecedores enable row level security;
alter table produtos_cardapio enable row level security;
alter table fichas_tecnicas enable row level security;
alter table estoque_movimentacoes enable row level security;
alter table pedidos_compra enable row level security;
alter table desperdicio_registros enable row level security;
alter table vendas enable row level security;
alter table alertas enable row level security;

create or replace function fn_unidade_do_usuario()
returns uuid as $$
  select unidade_id from usuarios where id = auth.uid();
$$ language sql stable;

create policy "acesso por unidade - ingredientes"
  on ingredientes for all
  using (unidade_id = fn_unidade_do_usuario());

create policy "acesso por unidade - fornecedores"
  on fornecedores for all
  using (unidade_id = fn_unidade_do_usuario());

create policy "acesso por unidade - produtos"
  on produtos_cardapio for all
  using (unidade_id = fn_unidade_do_usuario());

create policy "acesso por unidade - pedidos"
  on pedidos_compra for all
  using (unidade_id = fn_unidade_do_usuario());

create policy "acesso por unidade - vendas"
  on vendas for all
  using (unidade_id = fn_unidade_do_usuario());

create policy "acesso por unidade - alertas"
  on alertas for all
  using (unidade_id = fn_unidade_do_usuario());

create policy "acesso por unidade - desperdicio"
  on desperdicio_registros for all
  using (unidade_id = fn_unidade_do_usuario());
