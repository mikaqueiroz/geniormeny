import { supabase } from '../lib/supabase';
import type { ProdutoCardapio, ProdutoCardapioInsert } from '../types/database';

export async function getProdutosCardapio(unidade_id: string): Promise<ProdutoCardapio[]> {
  const { data, error } = await supabase
    .from('produtos_cardapio')
    .select('*')
    .eq('unidade_id', unidade_id)
    .order('nome', { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function getProdutoCardapio(id: string): Promise<ProdutoCardapio | null> {
  const { data, error } = await supabase.from('produtos_cardapio').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return data;
}

export async function salvarProdutoCardapio(
  dados: ProdutoCardapioInsert & { id?: string }
): Promise<ProdutoCardapio> {
  const { data, error } = await supabase.from('produtos_cardapio').upsert(dados).select('*').single();
  if (error) throw error;
  return data;
}

export async function excluirProdutoCardapio(id: string): Promise<void> {
  const { error } = await supabase.from('produtos_cardapio').delete().eq('id', id);
  if (error) throw error;
}
