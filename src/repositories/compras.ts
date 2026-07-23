import { supabase } from '../lib/supabase';
import type { PedidoCompra, PedidoCompraItem, StatusPedidoCompra } from '../types/database';

export type PedidoCompraComItens = PedidoCompra & {
  fornecedor_nome: string;
  itens: (PedidoCompraItem & { ingrediente_nome: string })[];
};

/**
 * Roda a automação fn_gerar_carrinho_compras (docs/geniormeny_automacoes.sql) — a regra de
 * quantidade sugerida vive no banco, o app apenas dispara e lê o resultado (Passo 7 da Seção S).
 */
export async function gerarCarrinhoCompras(unidade_id: string): Promise<void> {
  const { error } = await supabase.rpc('fn_gerar_carrinho_compras', { p_unidade_id: unidade_id });
  if (error) throw error;
}

export async function getPedidosCompra(
  unidade_id: string,
  status?: StatusPedidoCompra
): Promise<PedidoCompraComItens[]> {
  let query = supabase
    .from('pedidos_compra')
    .select('*, fornecedores(nome), pedido_compra_itens(*, ingredientes(nome))')
    .eq('unidade_id', unidade_id)
    .order('created_at', { ascending: false });

  if (status) {
    query = query.eq('status', status);
  }

  const { data, error } = await query;
  if (error) throw error;

  return (data ?? []).map((pedido: any) => ({
    ...pedido,
    fornecedor_nome: pedido.fornecedores?.nome ?? '',
    itens: (pedido.pedido_compra_itens ?? []).map((item: any) => ({
      ...item,
      ingrediente_nome: item.ingredientes?.nome ?? '',
    })),
  }));
}

export async function getPedidoCompra(id: string): Promise<PedidoCompraComItens | null> {
  const { data, error } = await supabase
    .from('pedidos_compra')
    .select('*, fornecedores(nome), pedido_compra_itens(*, ingredientes(nome))')
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  return {
    ...data,
    fornecedor_nome: (data as any).fornecedores?.nome ?? '',
    itens: ((data as any).pedido_compra_itens ?? []).map((item: any) => ({
      ...item,
      ingrediente_nome: item.ingredientes?.nome ?? '',
    })),
  };
}

export async function atualizarItemPedido(
  item_id: string,
  quantidade_pedida: number
): Promise<PedidoCompraItem> {
  const { data, error } = await supabase
    .from('pedido_compra_itens')
    .update({ quantidade_pedida })
    .eq('id', item_id)
    .select('*')
    .single();

  if (error) throw error;

  await recalcularValorTotalPedido(data.pedido_id);
  return data;
}

async function recalcularValorTotalPedido(pedido_id: string): Promise<void> {
  const { data: itens, error: erroItens } = await supabase
    .from('pedido_compra_itens')
    .select('quantidade_pedida, preco_unitario')
    .eq('pedido_id', pedido_id);

  if (erroItens) throw erroItens;

  const valor_total = (itens ?? []).reduce(
    (total, item) => total + item.quantidade_pedida * item.preco_unitario,
    0
  );

  const { error: erroUpdate } = await supabase
    .from('pedidos_compra')
    .update({ valor_total })
    .eq('id', pedido_id);

  if (erroUpdate) throw erroUpdate;
}

export async function enviarPedido(pedido_id: string): Promise<PedidoCompra> {
  const { data, error } = await supabase
    .from('pedidos_compra')
    .update({ status: 'enviado', enviado_at: new Date().toISOString() })
    .eq('id', pedido_id)
    .select('*')
    .single();

  if (error) throw error;
  return data;
}

export async function receberPedido(pedido_id: string): Promise<PedidoCompra> {
  const { data: itens, error: erroItens } = await supabase
    .from('pedido_compra_itens')
    .select('ingrediente_id, quantidade_pedida')
    .eq('pedido_id', pedido_id);

  if (erroItens) throw erroItens;

  for (const item of itens ?? []) {
    const { data: ingrediente, error: erroIngrediente } = await supabase
      .from('ingredientes')
      .select('estoque_atual')
      .eq('id', item.ingrediente_id)
      .single();

    if (erroIngrediente) throw erroIngrediente;

    await supabase
      .from('ingredientes')
      .update({ estoque_atual: ingrediente.estoque_atual + item.quantidade_pedida })
      .eq('id', item.ingrediente_id);

    await supabase.from('estoque_movimentacoes').insert({
      ingrediente_id: item.ingrediente_id,
      tipo: 'entrada',
      quantidade: item.quantidade_pedida,
      motivo: 'Recebimento de pedido de compra',
      referencia_tipo: 'pedidos_compra',
      referencia_id: pedido_id,
    });
  }

  const { data, error } = await supabase
    .from('pedidos_compra')
    .update({ status: 'recebido', recebido_at: new Date().toISOString() })
    .eq('id', pedido_id)
    .select('*')
    .single();

  if (error) throw error;
  return data;
}

export async function cancelarPedido(pedido_id: string): Promise<PedidoCompra> {
  const { data, error } = await supabase
    .from('pedidos_compra')
    .update({ status: 'cancelado' })
    .eq('id', pedido_id)
    .select('*')
    .single();

  if (error) throw error;
  return data;
}
