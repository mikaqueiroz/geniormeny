import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getVendas, registrarVenda, type VendaItemInput } from '../repositories/vendas';

export function useVendas(unidade_id: string | null, periodo?: { inicio: string; fim: string }) {
  return useQuery({
    queryKey: ['vendas', unidade_id, periodo],
    queryFn: () => getVendas(unidade_id as string, periodo),
    enabled: !!unidade_id,
  });
}

export function useRegistrarVenda() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dados: { unidade_id: string; forma_pagamento?: string | null; itens: VendaItemInput[] }) =>
      registrarVenda(dados),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vendas'] });
      queryClient.invalidateQueries({ queryKey: ['ingredientes'] });
      queryClient.invalidateQueries({ queryKey: ['estoque-baixo'] });
    },
  });
}
