import { supabase } from '../lib/supabase';
import type {
  ContagemInventario,
  EstoqueMovimentacao,
  Ingrediente,
  TipoMovimentacaoEstoque,
} from '../types/database';

export async function getIngredientesEstoqueBaixo(unidade_id: string): Promise<Ingrediente[]> {
  // PostgREST não compara duas colunas da mesma linha via filtro de URL — filtra no cliente.
  const { data, error } = await supabase
    .from('ingredientes')
    .select('*')
    .eq('unidade_id', unidade_id)
    .order('nome', { ascending: true });

  if (error) throw error;
  return (data ?? []).filter((ingrediente) => ingrediente.estoque_atual <= ingrediente.estoque_minimo);
}

export async function getMovimentacoes(ingrediente_id: string): Promise<EstoqueMovimentacao[]> {
  const { data, error } = await supabase
    .from('estoque_movimentacoes')
    .select('*')
    .eq('ingrediente_id', ingrediente_id)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data ?? [];
}

function calcularNovoEstoque(
  estoque_atual: number,
  tipo: TipoMovimentacaoEstoque,
  quantidade: number
): number {
  switch (tipo) {
    case 'entrada':
      return estoque_atual + quantidade;
    case 'ajuste':
      return quantidade;
    case 'saida':
    case 'perda':
    case 'transferencia':
      return estoque_atual - quantidade;
  }
}

export async function registrarMovimentacao(dados: {
  ingrediente_id: string;
  tipo: TipoMovimentacaoEstoque;
  quantidade: number;
  motivo?: string | null;
  referencia_tipo?: string | null;
  referencia_id?: string | null;
  criado_por?: string | null;
}): Promise<EstoqueMovimentacao> {
  const ingrediente = await supabase
    .from('ingredientes')
    .select('estoque_atual')
    .eq('id', dados.ingrediente_id)
    .single();

  if (ingrediente.error) throw ingrediente.error;

  const novoEstoque = calcularNovoEstoque(ingrediente.data.estoque_atual, dados.tipo, dados.quantidade);

  const { error: erroUpdate } = await supabase
    .from('ingredientes')
    .update({ estoque_atual: novoEstoque, updated_at: new Date().toISOString() })
    .eq('id', dados.ingrediente_id);

  if (erroUpdate) throw erroUpdate;

  const { data, error } = await supabase
    .from('estoque_movimentacoes')
    .insert({
      ingrediente_id: dados.ingrediente_id,
      tipo: dados.tipo,
      quantidade: dados.quantidade,
      motivo: dados.motivo ?? null,
      referencia_tipo: dados.referencia_tipo ?? null,
      referencia_id: dados.referencia_id ?? null,
      criado_por: dados.criado_por ?? null,
    })
    .select('*')
    .single();

  if (error) throw error;
  return data;
}

export async function getContagensInventario(unidade_id: string): Promise<ContagemInventario[]> {
  const { data, error } = await supabase
    .from('contagens_inventario')
    .select('*')
    .eq('unidade_id', unidade_id)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function registrarContagemInventario(dados: {
  unidade_id: string;
  ingrediente_id: string;
  quantidade_contada: number;
  contado_por?: string | null;
}): Promise<ContagemInventario> {
  const ingrediente = await supabase
    .from('ingredientes')
    .select('estoque_atual')
    .eq('id', dados.ingrediente_id)
    .single();

  if (ingrediente.error) throw ingrediente.error;

  const quantidade_sistema = ingrediente.data.estoque_atual;

  const { data: contagem, error: erroContagem } = await supabase
    .from('contagens_inventario')
    .insert({
      unidade_id: dados.unidade_id,
      ingrediente_id: dados.ingrediente_id,
      quantidade_contada: dados.quantidade_contada,
      quantidade_sistema,
      contado_por: dados.contado_por ?? null,
    })
    .select('*')
    .single();

  if (erroContagem) throw erroContagem;

  await registrarMovimentacao({
    ingrediente_id: dados.ingrediente_id,
    tipo: 'ajuste',
    quantidade: dados.quantidade_contada,
    motivo: 'Ajuste por contagem de inventário',
    referencia_tipo: 'contagens_inventario',
    referencia_id: contagem.id,
    criado_por: dados.contado_por ?? null,
  });

  return contagem;
}
