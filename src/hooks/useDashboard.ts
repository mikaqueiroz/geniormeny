import { useQuery } from '@tanstack/react-query';
import { getDadosDashboard, type PeriodoDashboard } from '../repositories/dashboard';

export function useDadosDashboard(unidade_id: string | null, periodo: PeriodoDashboard) {
  return useQuery({
    queryKey: ['dashboard', unidade_id, periodo],
    queryFn: () => getDadosDashboard(unidade_id as string, periodo),
    enabled: !!unidade_id,
  });
}
