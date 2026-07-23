import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  excluirProdutoCardapio,
  getProdutoCardapio,
  getProdutosCardapio,
  salvarProdutoCardapio,
} from '../repositories/produtosCardapio';
import type { ProdutoCardapioInsert } from '../types/database';

export function useProdutosCardapio(unidade_id: string | null) {
  return useQuery({
    queryKey: ['produtos-cardapio', unidade_id],
    queryFn: () => getProdutosCardapio(unidade_id as string),
    enabled: !!unidade_id,
  });
}

export function useProdutoCardapio(id: string | undefined) {
  return useQuery({
    queryKey: ['produto-cardapio', id],
    queryFn: () => getProdutoCardapio(id as string),
    enabled: !!id,
  });
}

export function useSalvarProdutoCardapio() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dados: ProdutoCardapioInsert & { id?: string }) => salvarProdutoCardapio(dados),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['produtos-cardapio'] }),
  });
}

export function useExcluirProdutoCardapio() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => excluirProdutoCardapio(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['produtos-cardapio'] }),
  });
}
