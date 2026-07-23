import { supabase } from '../lib/supabase';
import type { Ingrediente, IngredienteFornecedor, IngredienteInsert, LoteIngrediente } from '../types/database';

export async function getIngredientes(unidade_id: string): Promise<Ingrediente[]> {
  const { data, error } = await supabase
    .from('ingredientes')
    .select('*')
    .eq('unidade_id', unidade_id)
    .order('nome', { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function getIngrediente(id: string): Promise<Ingrediente | null> {
  const { data, error } = await supabase.from('ingredientes').select('*').eq('id', id).maybeSingle();

  if (error) throw error;
  return data;
}

export async function salvarIngrediente(
  dados: IngredienteInsert & { id?: string }
): Promise<Ingrediente> {
  const { data, error } = await supabase
    .from('ingredientes')
    .upsert(dados)
    .select('*')
    .single();

  if (error) throw error;
  return data;
}

export async function excluirIngrediente(id: string): Promise<void> {
  const { error } = await supabase.from('ingredientes').delete().eq('id', id);
  if (error) throw error;
}

export type FornecedorDoIngrediente = IngredienteFornecedor & {
  fornecedor_nome: string;
};

export async function getFornecedoresDoIngrediente(
  ingrediente_id: string
): Promise<FornecedorDoIngrediente[]> {
  const { data, error } = await supabase
    .from('ingrediente_fornecedor')
    .select('*, fornecedores(nome)')
    .eq('ingrediente_id', ingrediente_id)
    .order('is_preferido', { ascending: false });

  if (error) throw error;
  return (data ?? []).map((item: any) => ({
    ...item,
    fornecedor_nome: item.fornecedores?.nome ?? '',
  }));
}

export async function vincularFornecedor(
  dados: Omit<IngredienteFornecedor, 'id' | 'created_at'>
): Promise<IngredienteFornecedor> {
  const { data, error } = await supabase
    .from('ingrediente_fornecedor')
    .upsert(dados, { onConflict: 'ingrediente_id,fornecedor_id' })
    .select('*')
    .single();

  if (error) throw error;
  return data;
}

export async function desvincularFornecedor(id: string): Promise<void> {
  const { error } = await supabase.from('ingrediente_fornecedor').delete().eq('id', id);
  if (error) throw error;
}

export async function getLotesDoIngrediente(ingrediente_id: string): Promise<LoteIngrediente[]> {
  const { data, error } = await supabase
    .from('lotes_ingredientes')
    .select('*')
    .eq('ingrediente_id', ingrediente_id)
    .order('validade', { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function registrarLote(
  dados: Omit<LoteIngrediente, 'id' | 'created_at'>
): Promise<LoteIngrediente> {
  const { data, error } = await supabase.from('lotes_ingredientes').insert(dados).select('*').single();
  if (error) throw error;
  return data;
}
