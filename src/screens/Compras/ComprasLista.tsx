// Tokens usados: bgBase, bgSurface (blocos por fornecedor), bgMuted (total), accent (CTA e total),
// border, dangerBg/dangerText (erro ao gerar carrinho). Ação primária: CTA fixo no rodapé "Atualizar carrinho".
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { EstadoErro } from '../../components/EstadoErro';
import { EstadoVazio } from '../../components/EstadoVazio';
import { ScreenContainer } from '../../components/ScreenContainer';
import { Skeleton } from '../../components/Skeleton';
import { useGerarCarrinhoCompras, usePedidosCompra } from '../../hooks/useCompras';
import { useUnidadeStore } from '../../store/useUnidadeStore';
import type { ComprasStackParamList } from '../../navigation/types';
import { colors, radius, spacing, typography } from '../../theme/tokens';

type Navegacao = NativeStackNavigationProp<ComprasStackParamList, 'ComprasLista'>;

export default function ComprasLista() {
  const navegacao = useNavigation<Navegacao>();
  const unidade_id = useUnidadeStore((estado) => estado.unidade_id);
  const [expandidos, setExpandidos] = useState<Set<string>>(new Set());

  const { data: pedidos, isLoading, isError, error, refetch } = usePedidosCompra(unidade_id, 'rascunho');
  const gerarCarrinho = useGerarCarrinhoCompras();

  function alternarExpandido(id: string) {
    setExpandidos((atual) => {
      const novo = new Set(atual);
      novo.has(id) ? novo.delete(id) : novo.add(id);
      return novo;
    });
  }

  const totalGeral = (pedidos ?? []).reduce((total, pedido) => total + pedido.valor_total, 0);

  return (
    <ScreenContainer
      footer={
        <View style={styles.footerConteudo}>
          <View style={styles.totalLinha}>
            <Text style={styles.totalLabel}>Total do carrinho</Text>
            <Text style={styles.totalValor}>
              {totalGeral.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </Text>
          </View>
          <Button
            label="Atualizar carrinho"
            onPress={() => unidade_id && gerarCarrinho.mutate(unidade_id)}
            carregando={gerarCarrinho.isPending}
          />
        </View>
      }
    >
      <Text style={styles.titulo}>Compras</Text>
      <Text style={styles.subtitulo}>Itens abaixo do estoque mínimo, consolidados por fornecedor</Text>

      {isLoading && <Skeleton linhas={3} alturaLinha={100} />}
      {isError && <EstadoErro mensagem={(error as Error)?.message} aoTentarNovamente={() => refetch()} />}
      {gerarCarrinho.isError && (
        <EstadoErro mensagem={(gerarCarrinho.error as Error)?.message} />
      )}

      {!isLoading && !isError && (pedidos ?? []).length === 0 && (
        <EstadoVazio
          titulo="Carrinho vazio"
          descricao="Nenhum ingrediente abaixo do estoque mínimo no momento."
        />
      )}

      {(pedidos ?? []).map((pedido) => {
        const expandido = expandidos.has(pedido.id);
        return (
          <Card key={pedido.id} style={styles.blocoFornecedor}>
            <Pressable onPress={() => alternarExpandido(pedido.id)} style={styles.cabecalhoBloco}>
              <View>
                <Text style={styles.nomeFornecedor}>{pedido.fornecedor_nome}</Text>
                <Text style={styles.itensQuantidade}>{pedido.itens.length} itens</Text>
              </View>
              <Text style={styles.valorBloco}>
                {pedido.valor_total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </Text>
            </Pressable>

            {expandido && (
              <View style={styles.listaItens}>
                {pedido.itens.map((item) => (
                  <View key={item.id} style={styles.itemLinha}>
                    <Text style={styles.itemNome}>{item.ingrediente_nome}</Text>
                    <Text style={styles.itemQuantidade}>{item.quantidade_pedida}</Text>
                  </View>
                ))}
                <Button
                  label="Ver e enviar pedido"
                  variant="secundario"
                  onPress={() => navegacao.navigate('PedidoDetalhe', { pedido_id: pedido.id })}
                />
              </View>
            )}

            {pedido.status === 'enviado' && <Badge label="Enviado" />}
          </Card>
        );
      })}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  titulo: { fontSize: typography.sizeTitle, fontWeight: typography.weightEmphasis, color: colors.textPrimary },
  subtitulo: { fontSize: typography.sizeLabel, color: colors.textSecondary, marginBottom: spacing.md },
  blocoFornecedor: { marginBottom: spacing.sm, gap: spacing.sm },
  cabecalhoBloco: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  nomeFornecedor: { fontSize: typography.sizeBody, fontWeight: typography.weightEmphasis, color: colors.textPrimary },
  itensQuantidade: { fontSize: typography.sizeLabel, color: colors.textSecondary },
  // 14px + peso 700 para o texto em accent ficar na faixa de "texto grande" da AA (ver Button.tsx).
  valorBloco: { fontSize: 14, fontWeight: typography.weightStrong, color: colors.accent },
  listaItens: { gap: spacing.xs, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.sm },
  itemLinha: { flexDirection: 'row', justifyContent: 'space-between' },
  itemNome: { fontSize: typography.sizeLabel, color: colors.textPrimary },
  itemQuantidade: { fontSize: typography.sizeLabel, color: colors.textSecondary },
  footerConteudo: { gap: spacing.sm },
  totalLinha: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: typography.sizeLabel, color: colors.textSecondary, textTransform: 'uppercase' },
  totalValor: { fontSize: typography.sizeTitle, fontWeight: typography.weightStrong, color: colors.accent },
});
