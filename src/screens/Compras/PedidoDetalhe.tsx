// Tokens usados: bgBase, bgSurface (linhas de item), accent (CTA enviar), border, dangerText (cancelar).
// Ação primária: CTA fixo no rodapé, que muda conforme o status do pedido.
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { EstadoErro } from '../../components/EstadoErro';
import { ScreenContainer } from '../../components/ScreenContainer';
import { Skeleton } from '../../components/Skeleton';
import {
  useAtualizarItemPedido,
  useCancelarPedido,
  useEnviarPedido,
  usePedidoCompra,
  useReceberPedido,
} from '../../hooks/useCompras';
import type { ComprasStackParamList } from '../../navigation/types';
import { colors, radius, spacing, typography } from '../../theme/tokens';

type Rota = RouteProp<ComprasStackParamList, 'PedidoDetalhe'>;

const STATUS_LABEL: Record<string, string> = {
  rascunho: 'Rascunho',
  enviado: 'Enviado',
  recebido: 'Recebido',
  cancelado: 'Cancelado',
};

export default function PedidoDetalhe() {
  const navegacao = useNavigation();
  const rota = useRoute<Rota>();
  const { pedido_id } = rota.params;

  const { data: pedido, isLoading, isError, error, refetch } = usePedidoCompra(pedido_id);
  const atualizarItem = useAtualizarItemPedido();
  const enviar = useEnviarPedido();
  const receber = useReceberPedido();
  const cancelar = useCancelarPedido();

  const [quantidades, setQuantidades] = useState<Record<string, string>>({});

  if (isLoading) return <ScreenContainer><Skeleton linhas={4} /></ScreenContainer>;
  if (isError || !pedido)
    return (
      <ScreenContainer>
        <EstadoErro mensagem={(error as Error)?.message} aoTentarNovamente={() => refetch()} />
      </ScreenContainer>
    );

  function obterQuantidade(itemId: string, valorAtual: number) {
    return quantidades[itemId] ?? String(valorAtual);
  }

  async function salvarQuantidade(itemId: string) {
    const valor = Number(quantidades[itemId]);
    if (!Number.isFinite(valor)) return;
    await atualizarItem.mutateAsync({ item_id: itemId, quantidade_pedida: valor });
  }

  const acaoPrimaria =
    pedido.status === 'rascunho'
      ? { label: 'Enviar pedido', onPress: () => enviar.mutate(pedido_id), carregando: enviar.isPending }
      : pedido.status === 'enviado'
        ? { label: 'Marcar como recebido', onPress: () => receber.mutate(pedido_id), carregando: receber.isPending }
        : null;

  return (
    <ScreenContainer
      footer={
        acaoPrimaria ? (
          <Button label={acaoPrimaria.label} onPress={acaoPrimaria.onPress} carregando={acaoPrimaria.carregando} />
        ) : undefined
      }
    >
      <View style={styles.cabecalho}>
        <Text style={styles.titulo}>{pedido.fornecedor_nome}</Text>
        <Badge label={STATUS_LABEL[pedido.status]} />
      </View>

      {pedido.itens.map((item) => (
        <Card key={item.id} style={styles.itemCard}>
          <Text style={styles.itemNome}>{item.ingrediente_nome}</Text>
          <View style={styles.itemLinha}>
            <Text style={styles.itemLabel}>Sugerido: {item.quantidade_sugerida}</Text>
            {pedido.status === 'rascunho' ? (
              <TextInput
                style={styles.input}
                value={obterQuantidade(item.id, item.quantidade_pedida)}
                onChangeText={(valor) => setQuantidades((atual) => ({ ...atual, [item.id]: valor }))}
                onEndEditing={() => salvarQuantidade(item.id)}
                keyboardType="decimal-pad"
              />
            ) : (
              <Text style={styles.itemLabel}>Pedido: {item.quantidade_pedida}</Text>
            )}
          </View>
        </Card>
      ))}

      {pedido.status === 'rascunho' && (
        <Button
          label="Cancelar pedido"
          variant="secundario"
          onPress={() => cancelar.mutate(pedido_id, { onSuccess: () => navegacao.goBack() })}
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  cabecalho: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  titulo: { fontSize: typography.sizeTitle, fontWeight: typography.weightEmphasis, color: colors.textPrimary },
  itemCard: { marginBottom: spacing.sm, gap: spacing.xs },
  itemNome: { fontSize: typography.sizeBody, fontWeight: typography.weightEmphasis, color: colors.textPrimary },
  itemLinha: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  itemLabel: { fontSize: typography.sizeLabel, color: colors.textSecondary },
  input: {
    backgroundColor: colors.bgBase,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.button - 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    width: 80,
    textAlign: 'right',
    color: colors.textPrimary,
  },
});
