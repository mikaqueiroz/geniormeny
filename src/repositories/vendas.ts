import { calcularCustoPorPorcao, calcularCustoReal, calcularCustoReceita } from '../lib/calculos';
import { supabase } from '../lib/supabase';
import type { Venda, VendaItem } from '../types/database';
import { getFichaTecnica } from './fichasTecnicas';

export interface VendaItemInput {
  produto_id: string;
  quantidade: number;
  preco_unitario: number;
}

export async function getVendas(
  unidade_id: string,
  periodo?: { inicio: string; fim: string }
): Promise<Venda[]> {
  let query = supabase
    .from('vendas')
    .select('*')
    .eq('unidade_id', unidade_id)
    .order('data_venda', { ascending: false });

  if (periodo) {
    query = query.gte('data_venda', periodo.inicio).lte('data_venda', periodo.fim);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

async function calcularCustoUnitarioDoProduto(produto_id: string): Promise<number | null> {
  const ficha = await getFichaTecnica(produto_id);
  if (!ficha) return null;

  const custoReceita = calcularCustoReceita(
    ficha.itens.map((item) => ({
      quantidade: item.quantidade,
      custo_real: calcularCustoReal(item.ingrediente_custo_medio, item.fator_correcao),
    }))
  );

  return calcularCustoPorPorcao(custoReceita, ficha.rendimento_porcoes);
}

/**
 * Registra a venda e seus itens. A baixa de estoque é automática via trigger
 * trg_baixar_estoque_por_venda (docs/geniormeny_schema.sql) — não reimplementada aqui.
 * O custo_unitario de cada item é uma foto do custo por porção no momento da venda,
 * necessário para a margem de contribuição usada no Menu Engineering.
 */
export async function registrarVenda(dados: {
  unidade_id: string;
  forma_pagamento?: string | null;
  itens: VendaItemInput[];
}): Promise<{ venda: Venda; itens: VendaItem[] }> {
  const valor_total = dados.itens.reduce((total, item) => total + item.quantidade * item.preco_unitario, 0);

  const { data: venda, error: erroVenda } = await supabase
    .from('vendas')
    .insert({ unidade_id: dados.unidade_id, forma_pagamento: dados.forma_pagamento ?? null, valor_total })
    .select('*')
    .single();

  if (erroVenda) throw erroVenda;

  const itensComCusto = await Promise.all(
    dados.itens.map(async (item) => ({
      venda_id: venda.id,
      produto_id: item.produto_id,
      quantidade: item.quantidade,
      preco_unitario: item.preco_unitario,
      custo_unitario: await calcularCustoUnitarioDoProduto(item.produto_id),
    }))
  );

  const { data: itensInseridos, error: erroItens } = await supabase
    .from('venda_itens')
    .insert(itensComCusto)
    .select('*');

  if (erroItens) throw erroItens;

  return { venda, itens: itensInseridos ?? [] };
}
