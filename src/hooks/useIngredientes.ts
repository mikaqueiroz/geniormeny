import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  desvincularFornecedor,
  excluirIngrediente,
  getFornecedoresDoIngrediente,
  getIngrediente,
  getIngredientes,
  getLotesDoIngrediente,
  registrarLote,
  salvarIngrediente,
  vincularFornecedor,
} from '../repositories/ingredientes';
import type { IngredienteFornecedor, IngredienteInsert, LoteIngrediente } from '../types/database';

export function useIngredientes(unidade_id: string | null) {
  return useQuery({
    queryKey: ['ingredientes', unidade_id],
    queryFn: () => getIngredientes(unidade_id as string),
    enabled: !!unidade_id,
  });
}

export function useIngrediente(id: string | undefined) {
  return useQuery({
    queryKey: ['ingrediente', id],
    queryFn: () => getIngrediente(id as string),
    enabled: !!id,
  });
}

export function useSalvarIngrediente() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dados: IngredienteInsert & { id?: string }) => salvarIngrediente(dados),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ingredientes'] }),
  });
}

export function useExcluirIngrediente() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => excluirIngrediente(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ingredientes'] }),
  });
}

export function useFornecedoresDoIngrediente(ingrediente_id: string | undefined) {
  return useQuery({
    queryKey: ['ingrediente-fornecedores', ingrediente_id],
    queryFn: () => getFornecedoresDoIngrediente(ingrediente_id as string),
    enabled: !!ingrediente_id,
  });
}

export function useVincularFornecedor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dados: Omit<IngredienteFornecedor, 'id' | 'created_at'>) => vincularFornecedor(dados),
    onSuccess: (_dados, variaveis) =>
      queryClient.invalidateQueries({ queryKey: ['ingrediente-fornecedores', variaveis.ingrediente_id] }),
  });
}

export function useDesvincularFornecedor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => desvincularFornecedor(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ingrediente-fornecedores'] }),
  });
}

export function useLotesDoIngrediente(ingrediente_id: string | undefined) {
  return useQuery({
    queryKey: ['ingrediente-lotes', ingrediente_id],
    queryFn: () => getLotesDoIngrediente(ingrediente_id as string),
    enabled: !!ingrediente_id,
  });
}

export function useRegistrarLote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dados: Omit<LoteIngrediente, 'id' | 'created_at'>) => registrarLote(dados),
    onSuccess: (_dados, variaveis) =>
      queryClient.invalidateQueries({ queryKey: ['ingrediente-lotes', variaveis.ingrediente_id] }),
  });
}
