-- ============================================================
-- GENIORMENY — Automacoes em lote (rodam via pg_cron / Edge Function)
-- Depende do schema em geniormeny_schema.sql
-- ============================================================

create extension if not exists pg_cron;

-- ============================================================
-- 1. CARRINHO DE COMPRAS AUTOMATICO
-- ============================================================
-- Para cada ingrediente abaixo do estoque minimo, calcula a
-- quantidade sugerida (estoque ideal + consumo previsto durante
-- o lead time do fornecedor) e agrupa em um pedido "rascunho"
-- por fornecedor. Se ja existir um pedido aberto com esse
-- ingrediente, apenas atualiza a quantidade sugerida.

create or replace function fn_gerar_carrinho_compras(p_unidade_id uuid)
returns void as $$
declare
  v_ing record;
  v_fornecedor_id uuid;
  v_preco numeric;
  v_lead_time int;
  v_consumo_diario numeric;
  v_qtd_sugerida numeric;
  v_pedido_id uuid;
  v_item_existente uuid;
begin
  for v_ing in
    select id, estoque_atual, estoque_minimo, estoque_ideal
    from ingredientes
    where unidade_id = p_unidade_id
      and estoque_atual <= estoque_minimo
  loop
    -- fornecedor preferido; se nao houver, o de menor preco
    select fornecedor_id, preco, lead_time_dias
      into v_fornecedor_id, v_preco, v_lead_time
    from ingrediente_fornecedor
    where ingrediente_id = v_ing.id
    order by is_preferido desc, preco asc
    limit 1;

    if v_fornecedor_id is null then
      continue; -- sem fornecedor cadastrado, nao ha o que gerar
    end if;

    -- consumo medio diario nos ultimos 30 dias
    select coalesce(sum(quantidade), 0) / 30.0 into v_consumo_diario
    from estoque_movimentacoes
    where ingrediente_id = v_ing.id
      and tipo = 'saida'
      and created_at >= now() - interval '30 days';

    v_qtd_sugerida := greatest(
      (v_ing.estoque_ideal - v_ing.estoque_atual) + (v_consumo_diario * coalesce(v_lead_time, 1)),
      0
    );

    if v_qtd_sugerida <= 0 then
      continue;
    end if;

    -- item ja existe em pedido aberto (rascunho ou enviado)?
    select pci.id into v_item_existente
    from pedido_compra_itens pci
    join pedidos_compra pc on pc.id = pci.pedido_id
    where pci.ingrediente_id = v_ing.id
      and pc.fornecedor_id = v_fornecedor_id
      and pc.status in ('rascunho', 'enviado')
    limit 1;

    if v_item_existente is not null then
      update pedido_compra_itens
        set quantidade_sugerida = v_qtd_sugerida,
            quantidade_pedida = v_qtd_sugerida
        where id = v_item_existente;
    else
      -- encontra ou cria pedido rascunho aberto para esse fornecedor
      select id into v_pedido_id
      from pedidos_compra
      where unidade_id = p_unidade_id
        and fornecedor_id = v_fornecedor_id
        and status = 'rascunho'
      limit 1;

      if v_pedido_id is null then
        insert into pedidos_compra (unidade_id, fornecedor_id, status, valor_total)
        values (p_unidade_id, v_fornecedor_id, 'rascunho', 0)
        returning id into v_pedido_id;
      end if;

      insert into pedido_compra_itens (
        pedido_id, ingrediente_id, quantidade_sugerida, quantidade_pedida, preco_unitario
      ) values (
        v_pedido_id, v_ing.id, v_qtd_sugerida, v_qtd_sugerida, v_preco
      );
    end if;

    -- alerta de estoque baixo (evita duplicar se ja houver um nao lido nas ultimas 24h)
    if not exists (
      select 1 from alertas
      where referencia_id = v_ing.id
        and tipo = 'estoque_baixo'
        and created_at >= now() - interval '24 hours'
    ) then
      insert into alertas (unidade_id, tipo, referencia_tipo, referencia_id, mensagem)
      values (
        p_unidade_id, 'estoque_baixo', 'ingredientes', v_ing.id,
        'Ingrediente abaixo do estoque minimo. Item adicionado ao carrinho de compras.'
      );
    end if;
  end loop;

  -- recalcula valor_total de todos os pedidos em rascunho afetados
  update pedidos_compra pc
    set valor_total = sub.total
    from (
      select pedido_id, sum(quantidade_pedida * preco_unitario) as total
      from pedido_compra_itens
      group by pedido_id
    ) sub
    where pc.id = sub.pedido_id
      and pc.unidade_id = p_unidade_id
      and pc.status = 'rascunho';
end;
$$ language plpgsql;

-- wrapper para rodar em todas as unidades (uso no cron)
create or replace function fn_gerar_carrinho_compras_todas_unidades()
returns void as $$
declare
  v_unidade record;
begin
  for v_unidade in select id from unidades loop
    perform fn_gerar_carrinho_compras(v_unidade.id);
  end loop;
end;
$$ language plpgsql;

-- ============================================================
-- 2. CLASSIFICACAO MENSAL DE MENU ENGINEERING
-- ============================================================
-- Cruza popularidade (unidades vendidas) x margem de contribuicao
-- media por produto no periodo, usando a mediana da propria
-- unidade como linha de corte (alto/baixo), conforme regra de
-- negocio do PRD.

create or replace function fn_classificar_menu_engineering(
  p_unidade_id uuid,
  p_periodo date default current_date
)
returns void as $$
begin
  with vendas_periodo as (
    select
      p.id as produto_id,
      sum(vi.quantidade) as popularidade,
      avg(vi.preco_unitario - coalesce(vi.custo_unitario, 0)) as margem_contribuicao
    from venda_itens vi
    join vendas v on v.id = vi.venda_id
    join produtos_cardapio p on p.id = vi.produto_id
    where v.unidade_id = p_unidade_id
      and v.data_venda >= date_trunc('month', p_periodo)
      and v.data_venda < date_trunc('month', p_periodo) + interval '1 month'
    group by p.id
  ),
  medianas as (
    select
      percentile_cont(0.5) within group (order by popularidade) as mediana_pop,
      percentile_cont(0.5) within group (order by margem_contribuicao) as mediana_margem
    from vendas_periodo
  )
  insert into menu_engineering_classificacoes (
    produto_id, periodo, popularidade, margem_contribuicao, classificacao, recomendacao
  )
  select
    vp.produto_id,
    date_trunc('month', p_periodo)::date,
    vp.popularidade,
    vp.margem_contribuicao,
    case
      when vp.popularidade >= m.mediana_pop and vp.margem_contribuicao >= m.mediana_margem then 'estrela'
      when vp.popularidade >= m.mediana_pop and vp.margem_contribuicao <  m.mediana_margem then 'vaca_leiteira'
      when vp.popularidade <  m.mediana_pop and vp.margem_contribuicao >= m.mediana_margem then 'quebra_cabeca'
      else 'cao'
    end,
    case
      when vp.popularidade >= m.mediana_pop and vp.margem_contribuicao >= m.mediana_margem
        then 'Manter destaque no cardapio e padrao de qualidade.'
      when vp.popularidade >= m.mediana_pop and vp.margem_contribuicao <  m.mediana_margem
        then 'Avaliar aumento de preco ou reducao de custo da receita.'
      when vp.popularidade <  m.mediana_pop and vp.margem_contribuicao >= m.mediana_margem
        then 'Reposicionar no cardapio ou criar promocao para aumentar vendas.'
      else 'Considerar reduzir custo, reformular ou remover do cardapio.'
    end
  from vendas_periodo vp
  cross join medianas m
  on conflict (produto_id, periodo) do update
    set popularidade = excluded.popularidade,
        margem_contribuicao = excluded.margem_contribuicao,
        classificacao = excluded.classificacao,
        recomendacao = excluded.recomendacao;
end;
$$ language plpgsql;

-- wrapper para rodar em todas as unidades (uso no cron)
create or replace function fn_classificar_menu_engineering_todas_unidades(
  p_periodo date default current_date
)
returns void as $$
declare
  v_unidade record;
begin
  for v_unidade in select id from unidades loop
    perform fn_classificar_menu_engineering(v_unidade.id, p_periodo);
  end loop;
end;
$$ language plpgsql;

-- ============================================================
-- 3. AGENDAMENTO (pg_cron)
-- ============================================================
-- Requer a extensao pg_cron habilitada no projeto Supabase
-- (Dashboard > Database > Extensions > pg_cron).

-- Carrinho de compras: todo dia, 06h
select cron.schedule(
  'geniormeny-carrinho-compras-diario',
  '0 6 * * *',
  $$ select fn_gerar_carrinho_compras_todas_unidades(); $$
);

-- Menu Engineering: dia 1 de cada mes, 03h, classificando o mes anterior
select cron.schedule(
  'geniormeny-menu-engineering-mensal',
  '0 3 1 * *',
  $$ select fn_classificar_menu_engineering_todas_unidades((current_date - interval '1 month')::date); $$
);
