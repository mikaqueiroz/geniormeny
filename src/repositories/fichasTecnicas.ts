import { supabase } from '../lib/supabase';
import type { FichaTecnica, FichaTecnicaItem } from '../types/database';

export interface FichaTecnicaItemInput {
  id?: string;
  ingrediente_id: string;
  quantidade: number;
  unidade: string;
  peso_bruto: number;
  fator_correcao: number;
  fator_coccao?: number | null;
  observacoes?: string | null;
}

export type FichaTecnicaItemComIngrediente = FichaTecnicaItem & {
  ingrediente_nome: string;
  ingrediente_custo_medio: number;
};

export interface FichaTecnicaComItens extends FichaTecnica {
  itens: FichaTecnicaItemComIngrediente[];
}

export async function getFichaTecnica(produto_id: string): Promise<FichaTecnicaComItens | null> {
  const { data: ficha, error: erroFicha } = await supabase
    .from('fichas_tecnicas')
    .select('*')
    .eq('produto_id', produto_id)
    .maybeSingle();

  if (erroFicha) throw erroFicha;
  if (!ficha) return null;

  const { data: itens, error: erroItens } = await supabase
    .from('ficha_tecnica_itens')
    .select('*, ingredientes(nome, custo_medio)')
    .eq('ficha_tecnica_id', ficha.id);

  if (erroItens) throw erroItens;

  return {
    ...ficha,
    itens: (itens ?? []).map((item: any) => ({
      ...item,
      ingrediente_nome: item.ingredientes?.nome ?? '',
      ingrediente_custo_medio: item.ingredientes?.custo_medio ?? 0,
    })),
  };
}

export async function salvarFichaTecnica(
  produto_id: string,
  dados: { rendimento_porcoes: number; modo_preparo?: string | null; itens: FichaTecnicaItemInput[] }
): Promise<FichaTecnicaComItens> {
  const { data: ficha, error: erroFicha } = await supabase
    .from('fichas_tecnicas')
    .upsert(
      { produto_id, rendimento_porcoes: dados.rendimento_porcoes, modo_preparo: dados.modo_preparo ?? null },
      { onConflict: 'produto_id' }
    )
    .select('*')
    .single();

  if (erroFicha) throw erroFicha;

  const { data: itensExistentes, error: erroExistentes } = await supabase
    .from('ficha_tecnica_itens')
    .select('id')
    .eq('ficha_tecnica_id', ficha.id);

  if (erroExistentes) throw erroExistentes;

  const idsEnviados = new Set(dados.itens.filter((item) => item.id).map((item) => item.id));
  const idsParaExcluir = (itensExistentes ?? [])
    .map((item) => item.id)
    .filter((id) => !idsEnviados.has(id));

  if (idsParaExcluir.length > 0) {
    const { error: erroExclusao } = await supabase
      .from('ficha_tecnica_itens')
      .delete()
      .in('id', idsParaExcluir);
    if (erroExclusao) throw erroExclusao;
  }

  if (dados.itens.length > 0) {
    const { error: erroUpsertItens } = await supabase.from('ficha_tecnica_itens').upsert(
      dados.itens.map((item) => ({
        id: item.id,
        ficha_tecnica_id: ficha.id,
        ingrediente_id: item.ingrediente_id,
        quantidade: item.quantidade,
        unidade: item.unidade,
        peso_bruto: item.peso_bruto,
        fator_correcao: item.fator_correcao,
        fator_coccao: item.fator_coccao ?? null,
        observacoes: item.observacoes ?? null,
      }))
    );
    if (erroUpsertItens) throw erroUpsertItens;
  }

  const fichaAtualizada = await getFichaTecnica(produto_id);
  if (!fichaAtualizada) throw new Error('Falha ao recarregar ficha técnica após salvar.');
  return fichaAtualizada;
}

export async function excluirItemFicha(id: string): Promise<void> {
  const { error } = await supabase.from('ficha_tecnica_itens').delete().eq('id', id);
  if (error) throw error;
}
