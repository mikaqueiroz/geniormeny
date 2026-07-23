import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  atualizarItemPedido,
  cancelarPedido,
  enviarPedido,
  gerarCarrinhoCompras,
  getPedidoCompra,
  getPedidosCompra,
  receberPedido,
} from '../repositories/compras';
import type { StatusPedidoCompra } from '../types/database';

export function usePedidosCompra(unidade_id: string | null, status?: StatusPedidoCompra) {
  return useQuery({
    queryKey: ['pedidos-compra', unidade_id, status],
    queryFn: () => getPedidosCompra(unidade_id as string, status),
    enabled: !!unidade_id,
  });
}

export function usePedidoCompra(id: string | undefined) {
  return useQuery({
    queryKey: ['pedido-compra', id],
    queryFn: () => getPedidoCompra(id as string),
    enabled: !!id,
  });
}

export function useGerarCarrinhoCompras() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (unidade_id: string) => gerarCarrinhoCompras(unidade_id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pedidos-compra'] });
      queryClient.invalidateQueries({ queryKey: ['alertas'] });
    },
  });
}

export function useAtualizarItemPedido() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (variaveis: { item_id: string; quantidade_pedida: number }) =>
      atualizarItemPedido(variaveis.item_id, variaveis.quantidade_pedida),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pedidos-compra'] }),
  });
}

function useMutacaoDePedido(fn: (pedido_id: string) => Promise<unknown>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pedidos-compra'] });
      queryClient.invalidateQueries({ queryKey: ['ingredientes'] });
      queryClient.invalidateQueries({ queryKey: ['estoque-baixo'] });
    },
  });
}

export function useEnviarPedido() {
  return useMutacaoDePedido(enviarPedido);
}

export function useReceberPedido() {
  return useMutacaoDePedido(receberPedido);
}

export function useCancelarPedido() {
  return useMutacaoDePedido(cancelarPedido);
}
