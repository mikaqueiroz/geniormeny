import { supabase } from '../lib/supabase';

export interface PeriodoDashboard {
  inicio: string;
  fim: string;
}

export interface RankingProduto {
  produto_id: string;
  nome: string;
  quantidade_vendida: number;
  receita: number;
}

export interface DadosDashboard {
  receita_total: number;
  numero_vendas: number;
  custo_total_vendas: number;
  custo_desperdicio_total: number;
  valor_estoque_atual: number;
  compras_recebidas_total: number;
  ranking_produtos: RankingProduto[];
}

/**
 * Busca os dados brutos para o Dashboard Executivo (item 9 do escopo funcional).
 * O cálculo dos KPIs (food cost %, CMV, lucro, ticket médio etc.) fica em lib/calculos.ts —
 * este repositório só agrega o que vem do banco.
 */
export async function getDadosDashboard(
  unidade_id: string,
  periodo: PeriodoDashboard
): Promise<DadosDashboard> {
  const [vendasResp, desperdiciosResp, ingredientesResp, pedidosResp] = await Promise.all([
    supabase
      .from('vendas')
      .select('id, valor_total, venda_itens(quantidade, preco_unitario, custo_unitario, produto_id, produtos_cardapio(nome))')
      .eq('unidade_id', unidade_id)
      .gte('data_venda', periodo.inicio)
      .lte('data_venda', periodo.fim),
    supabase
      .from('desperdicio_registros')
      .select('custo_total')
      .eq('unidade_id', unidade_id)
      .gte('created_at', periodo.inicio)
      .lte('created_at', periodo.fim),
    supabase.from('ingredientes').select('estoque_atual, custo_medio').eq('unidade_id', unidade_id),
    supabase
      .from('pedidos_compra')
      .select('valor_total')
      .eq('unidade_id', unidade_id)
      .eq('status', 'recebido')
      .gte('recebido_at', periodo.inicio)
      .lte('recebido_at', periodo.fim),
  ]);

  if (vendasResp.error) throw vendasResp.error;
  if (desperdiciosResp.error) throw desperdiciosResp.error;
  if (ingredientesResp.error) throw ingredientesResp.error;
  if (pedidosResp.error) throw pedidosResp.error;

  const vendas = vendasResp.data ?? [];
  const receita_total = vendas.reduce((total, venda) => total + venda.valor_total, 0);
  const numero_vendas = vendas.length;

  const rankingMap = new Map<string, RankingProduto>();
  let custo_total_vendas = 0;

  for (const venda of vendas as any[]) {
    for (const item of venda.venda_itens ?? []) {
      custo_total_vendas += (item.custo_unitario ?? 0) * item.quantidade;

      const existente = rankingMap.get(item.produto_id);
      const nome = item.produtos_cardapio?.nome ?? 'Produto';
      const receita = item.preco_unitario * item.quantidade;

      if (existente) {
        existente.quantidade_vendida += item.quantidade;
        existente.receita += receita;
      } else {
        rankingMap.set(item.produto_id, {
          produto_id: item.produto_id,
          nome,
          quantidade_vendida: item.quantidade,
          receita,
        });
      }
    }
  }

  const custo_desperdicio_total = (desperdiciosResp.data ?? []).reduce(
    (total, registro) => total + registro.custo_total,
    0
  );

  const valor_estoque_atual = (ingredientesResp.data ?? []).reduce(
    (total, ingrediente) => total + ingrediente.estoque_atual * ingrediente.custo_medio,
    0
  );

  const compras_recebidas_total = (pedidosResp.data ?? []).reduce(
    (total, pedido) => total + pedido.valor_total,
    0
  );

  const ranking_produtos = Array.from(rankingMap.values()).sort(
    (a, b) => b.quantidade_vendida - a.quantidade_vendida
  );

  return {
    receita_total,
    numero_vendas,
    custo_total_vendas,
    custo_desperdicio_total,
    valor_estoque_atual,
    compras_recebidas_total,
    ranking_produtos,
  };
}
