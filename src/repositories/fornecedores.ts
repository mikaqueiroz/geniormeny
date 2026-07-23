import { supabase } from '../lib/supabase';
import type { Fornecedor, FornecedorInsert } from '../types/database';

export async function getFornecedores(unidade_id: string): Promise<Fornecedor[]> {
  const { data, error } = await supabase
    .from('fornecedores')
    .select('*')
    .eq('unidade_id', unidade_id)
    .order('nome', { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function getFornecedor(id: string): Promise<Fornecedor | null> {
  const { data, error } = await supabase.from('fornecedores').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return data;
}

export async function salvarFornecedor(dados: FornecedorInsert & { id?: string }): Promise<Fornecedor> {
  const { data, error } = await supabase.from('fornecedores').upsert(dados).select('*').single();
  if (error) throw error;
  return data;
}

export async function excluirFornecedor(id: string): Promise<void> {
  const { error } = await supabase.from('fornecedores').delete().eq('id', id);
  if (error) throw error;
}
