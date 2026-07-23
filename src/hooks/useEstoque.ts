import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getContagensInventario,
  getIngredientesEstoqueBaixo,
  getMovimentacoes,
  registrarContagemInventario,
  registrarMovimentacao,
} from '../repositories/estoque';
import type { TipoMovimentacaoEstoque } from '../types/database';

export function useIngredientesEstoqueBaixo(unidade_id: string | null) {
  return useQuery({
    queryKey: ['estoque-baixo', unidade_id],
    queryFn: () => getIngredientesEstoqueBaixo(unidade_id as string),
    enabled: !!unidade_id,
  });
}

export function useMovimentacoes(ingrediente_id: string | undefined) {
  return useQuery({
    queryKey: ['movimentacoes', ingrediente_id],
    queryFn: () => getMovimentacoes(ingrediente_id as string),
    enabled: !!ingrediente_id,
  });
}

export function useRegistrarMovimentacao() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dados: {
      ingrediente_id: string;
      tipo: TipoMovimentacaoEstoque;
      quantidade: number;
      motivo?: string | null;
      referencia_tipo?: string | null;
      referencia_id?: string | null;
      criado_por?: string | null;
    }) => registrarMovimentacao(dados),
    onSuccess: (_dados, variaveis) => {
      queryClient.invalidateQueries({ queryKey: ['movimentacoes', variaveis.ingrediente_id] });
      queryClient.invalidateQueries({ queryKey: ['ingredientes'] });
      queryClient.invalidateQueries({ queryKey: ['estoque-baixo'] });
    },
  });
}

export function useContagensInventario(unidade_id: string | null) {
  return useQuery({
    queryKey: ['contagens-inventario', unidade_id],
    queryFn: () => getContagensInventario(unidade_id as string),
    enabled: !!unidade_id,
  });
}

export function useRegistrarContagemInventario() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dados: {
      unidade_id: string;
      ingrediente_id: string;
      quantidade_contada: number;
      contado_por?: string | null;
    }) => registrarContagemInventario(dados),
    onSuccess: (_dados, variaveis) => {
      queryClient.invalidateQueries({ queryKey: ['contagens-inventario', variaveis.unidade_id] });
      queryClient.invalidateQueries({ queryKey: ['ingredientes'] });
      queryClient.invalidateQueries({ queryKey: ['estoque-baixo'] });
      queryClient.invalidateQueries({ queryKey: ['movimentacoes', variaveis.ingrediente_id] });
    },
  });
}
