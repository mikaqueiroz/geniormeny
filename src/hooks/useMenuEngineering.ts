import { useQuery } from '@tanstack/react-query';
import { getClassificacoes } from '../repositories/menuEngineering';

export function useClassificacoesMenuEngineering(unidade_id: string | null, periodo?: string) {
  return useQuery({
    queryKey: ['menu-engineering', unidade_id, periodo],
    queryFn: () => getClassificacoes(unidade_id as string, periodo),
    enabled: !!unidade_id,
  });
}
