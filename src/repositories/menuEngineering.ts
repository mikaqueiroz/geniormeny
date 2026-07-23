import { supabase } from '../lib/supabase';
import type { ClassificacaoMenuEngineering, MenuEngineeringClassificacao } from '../types/database';

export type ClassificacaoComProduto = MenuEngineeringClassificacao & {
  produto_nome: string;
  produto_imagem_url: string | null;
};

/**
 * Lê a classificação populada por fn_classificar_menu_engineering (docs/geniormeny_automacoes.sql),
 * rodada mensalmente via pg_cron — o app nunca recalcula a classificação localmente (Passo 7 da Seção S).
 */
export async function getClassificacoes(
  unidade_id: string,
  periodo?: string
): Promise<ClassificacaoComProduto[]> {
  let query = supabase
    .from('menu_engineering_classificacoes')
    .select('*, produtos_cardapio!inner(nome, imagem_url, unidade_id)')
    .eq('produtos_cardapio.unidade_id', unidade_id)
    .order('periodo', { ascending: false });

  if (periodo) {
    query = query.eq('periodo', periodo);
  }

  const { data, error } = await query;
  if (error) throw error;

  return (data ?? []).map((item: any) => ({
    ...item,
    produto_nome: item.produtos_cardapio?.nome ?? '',
    produto_imagem_url: item.produtos_cardapio?.imagem_url ?? null,
  }));
}

export async function getClassificacaoDoProduto(
  produto_id: string,
  periodo?: string
): Promise<MenuEngineeringClassificacao | null> {
  let query = supabase
    .from('menu_engineering_classificacoes')
    .select('*')
    .eq('produto_id', produto_id)
    .order('periodo', { ascending: false })
    .limit(1);

  if (periodo) {
    query = query.eq('periodo', periodo);
  }

  const { data, error } = await query.maybeSingle();
  if (error) throw error;
  return data;
}

export const CLASSIFICACAO_LABEL: Record<ClassificacaoMenuEngineering, string> = {
  estrela: 'Estrela',
  vaca_leiteira: 'Vaca Leiteira',
  quebra_cabeca: 'Quebra-Cabeça',
  cao: 'Cão',
};
