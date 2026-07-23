import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getAlertas, marcarAlertaComoLido } from '../repositories/alertas';

export function useAlertas(unidade_id: string | null, apenasNaoLidos = false) {
  return useQuery({
    queryKey: ['alertas', unidade_id, apenasNaoLidos],
    queryFn: () => getAlertas(unidade_id as string, apenasNaoLidos),
    enabled: !!unidade_id,
  });
}

export function useMarcarAlertaComoLido() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => marcarAlertaComoLido(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['alertas'] }),
  });
}
