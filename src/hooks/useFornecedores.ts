import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  excluirFornecedor,
  getFornecedor,
  getFornecedores,
  salvarFornecedor,
} from '../repositories/fornecedores';
import type { FornecedorInsert } from '../types/database';

export function useFornecedores(unidade_id: string | null) {
  return useQuery({
    queryKey: ['fornecedores', unidade_id],
    queryFn: () => getFornecedores(unidade_id as string),
    enabled: !!unidade_id,
  });
}

export function useFornecedor(id: string | undefined) {
  return useQuery({
    queryKey: ['fornecedor', id],
    queryFn: () => getFornecedor(id as string),
    enabled: !!id,
  });
}

export function useSalvarFornecedor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dados: FornecedorInsert & { id?: string }) => salvarFornecedor(dados),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['fornecedores'] }),
  });
}

export function useExcluirFornecedor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => excluirFornecedor(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['fornecedores'] }),
  });
}
