import { supabase } from '../lib/supabase';
import type { Alerta } from '../types/database';

export async function getAlertas(unidade_id: string, apenasNaoLidos = false): Promise<Alerta[]> {
  let query = supabase
    .from('alertas')
    .select('*')
    .eq('unidade_id', unidade_id)
    .order('created_at', { ascending: false });

  if (apenasNaoLidos) {
    query = query.eq('lido', false);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function marcarAlertaComoLido(id: string): Promise<Alerta> {
  const { data, error } = await supabase.from('alertas').update({ lido: true }).eq('id', id).select('*').single();
  if (error) throw error;
  return data;
}
