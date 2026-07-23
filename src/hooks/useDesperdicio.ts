import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getRegistrosDesperdicio, registrarDesperdicio } from '../repositories/desperdicio';
import type { TipoDesperdicio } from '../types/database';

export function useRegistrosDesperdicio(unidade_id: string | null, periodo?: { inicio: string; fim: string }) {
  return useQuery({
    queryKey: ['desperdicio', unidade_id, periodo],
    queryFn: () => getRegistrosDesperdicio(unidade_id as string, periodo),
    enabled: !!unidade_id,
  });
}

export function useRegistrarDesperdicio() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dados: {
      unidade_id: string;
      ingrediente_id: string;
      tipo: TipoDesperdicio;
      quantidade: number;
      custo_unitario: number;
      registrado_por?: string | null;
    }) => registrarDesperdicio(dados),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['desperdicio'] });
      queryClient.invalidateQueries({ queryKey: ['ingredientes'] });
      queryClient.invalidateQueries({ queryKey: ['estoque-baixo'] });
    },
  });
}
