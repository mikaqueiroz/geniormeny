import { supabase } from '../lib/supabase';
import type { DesperdicioRegistro, TipoDesperdicio } from '../types/database';

export type DesperdicioComIngrediente = DesperdicioRegistro & { ingrediente_nome: string };

export async function getRegistrosDesperdicio(
  unidade_id: string,
  periodo?: { inicio: string; fim: string }
): Promise<DesperdicioComIngrediente[]> {
  let query = supabase
    .from('desperdicio_registros')
    .select('*, ingredientes(nome)')
    .eq('unidade_id', unidade_id)
    .order('created_at', { ascending: false });

  if (periodo) {
    query = query.gte('created_at', periodo.inicio).lte('created_at', periodo.fim);
  }

  const { data, error } = await query;
  if (error) throw error;

  return (data ?? []).map((item: any) => ({ ...item, ingrediente_nome: item.ingredientes?.nome ?? '' }));
}

/**
 * Registra a perda e reflete no estoque do ingrediente, como qualquer outra baixa
 * (schema modela 'perda' como um dos tipos de estoque_movimentacoes).
 */
export async function registrarDesperdicio(dados: {
  unidade_id: string;
  ingrediente_id: string;
  tipo: TipoDesperdicio;
  quantidade: number;
  custo_unitario: number;
  registrado_por?: string | null;
}): Promise<DesperdicioRegistro> {
  const { data: registro, error: erroRegistro } = await supabase
    .from('desperdicio_registros')
    .insert({
      unidade_id: dados.unidade_id,
      ingrediente_id: dados.ingrediente_id,
      tipo: dados.tipo,
      quantidade: dados.quantidade,
      custo_unitario: dados.custo_unitario,
      registrado_por: dados.registrado_por ?? null,
    })
    .select('*')
    .single();

  if (erroRegistro) throw erroRegistro;

  const { data: ingrediente, error: erroIngrediente } = await supabase
    .from('ingredientes')
    .select('estoque_atual')
    .eq('id', dados.ingrediente_id)
    .single();

  if (erroIngrediente) throw erroIngrediente;

  await supabase
    .from('ingredientes')
    .update({ estoque_atual: ingrediente.estoque_atual - dados.quantidade })
    .eq('id', dados.ingrediente_id);

  await supabase.from('estoque_movimentacoes').insert({
    ingrediente_id: dados.ingrediente_id,
    tipo: 'perda',
    quantidade: dados.quantidade,
    motivo: `Desperdício: ${dados.tipo}`,
    referencia_tipo: 'desperdicio_registros',
    referencia_id: registro.id,
    criado_por: dados.registrado_por ?? null,
  });

  return registro;
}
