// Tokens usados: bgBase, bgSurface (linhas do carrinho), bgMuted (lista de seleção), accent (total),
// border. Ação primária: CTA fixo no rodapé "Confirmar venda".
import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { EstadoVazio } from '../../components/EstadoVazio';
import { ScreenContainer } from '../../components/ScreenContainer';
import { useProdutosCardapio } from '../../hooks/useProdutosCardapio';
import { useRegistrarVenda } from '../../hooks/useVendas';
import { useUnidadeStore } from '../../store/useUnidadeStore';
import { colors, radius, spacing, typography } from '../../theme/tokens';

interface ItemCarrinho {
  produto_id: string;
  nome: string;
  preco_venda: number;
  quantidade: number;
}

export default function NovaVenda() {
  const navegacao = useNavigation();
  const unidade_id = useUnidadeStore((estado) => estado.unidade_id);
  const { data: produtos } = useProdutosCardapio(unidade_id);
  const registrar = useRegistrarVenda();

  const [itens, setItens] = useState<ItemCarrinho[]>([]);
  const [selecionando, setSelecionando] = useState(false);

  const produtosDisponiveis = (produtos ?? []).filter((p) => p.disponivel);
  const total = itens.reduce((soma, item) => soma + item.preco_venda * item.quantidade, 0);

  function adicionarProduto(produto: { id: string; nome: string; preco_venda: number }) {
    setItens((atual) => {
      const existente = atual.find((item) => item.produto_id === produto.id);
      if (existente) {
        return atual.map((item) =>
          item.produto_id === produto.id ? { ...item, quantidade: item.quantidade + 1 } : item
        );
      }
      return [...atual, { produto_id: produto.id, nome: produto.nome, preco_venda: produto.preco_venda, quantidade: 1 }];
    });
    setSelecionando(false);
  }

  function alterarQuantidade(produto_id: string, delta: number) {
    setItens((atual) =>
      atual
        .map((item) => (item.produto_id === produto_id ? { ...item, quantidade: item.quantidade + delta } : item))
        .filter((item) => item.quantidade > 0)
    );
  }

  async function confirmarVenda() {
    if (!unidade_id || itens.length === 0) return;
    await registrar.mutateAsync({
      unidade_id,
      itens: itens.map((item) => ({
        produto_id: item.produto_id,
        quantidade: item.quantidade,
        preco_unitario: item.preco_venda,
      })),
    });
    navegacao.goBack();
  }

  return (
    <ScreenContainer
      footer={
        <View style={styles.footerConteudo}>
          <View style={styles.totalLinha}>
            <Text style={styles.totalLabel}>Total da venda</Text>
            <Text style={styles.totalValor}>
              {total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </Text>
          </View>
          <Button
            label="Confirmar venda"
            onPress={confirmarVenda}
            carregando={registrar.isPending}
            disabled={itens.length === 0}
          />
        </View>
      }
    >
      <Text style={styles.titulo}>Registrar venda</Text>
      <Text style={styles.subtitulo}>A baixa de estoque de cada ingrediente acontece automaticamente</Text>

      {itens.length === 0 && <EstadoVazio titulo="Nenhum item adicionado" />}

      {itens.map((item) => (
        <Card key={item.produto_id} style={styles.itemCard}>
          <View style={styles.linhaItem}>
            <Text style={styles.nomeItem}>{item.nome}</Text>
            <Text style={styles.precoItem}>
              {(item.preco_venda * item.quantidade).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </Text>
          </View>
          <View style={styles.controleQuantidade}>
            <Pressable onPress={() => alterarQuantidade(item.produto_id, -1)} style={styles.botaoQuantidade}>
              <Text style={styles.botaoQuantidadeTexto}>-</Text>
            </Pressable>
            <Text style={styles.quantidadeTexto}>{item.quantidade}</Text>
            <Pressable onPress={() => alterarQuantidade(item.produto_id, 1)} style={styles.botaoQuantidade}>
              <Text style={styles.botaoQuantidadeTexto}>+</Text>
            </Pressable>
          </View>
        </Card>
      ))}

      <Button
        label={selecionando ? 'Fechar' : 'Adicionar item'}
        variant="secundario"
        onPress={() => setSelecionando((atual) => !atual)}
      />

      {selecionando && (
        <Card variant="muted" style={styles.listaSelecao}>
          {produtosDisponiveis.length === 0 ? (
            <Text style={styles.nomeItem}>Nenhum item disponível no cardápio.</Text>
          ) : (
            produtosDisponiveis.map((produto) => (
              <Pressable key={produto.id} style={styles.opcaoProduto} onPress={() => adicionarProduto(produto)}>
                <Text style={styles.nomeItem}>{produto.nome}</Text>
                <Text style={styles.precoItem}>
                  {produto.preco_venda.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </Text>
              </Pressable>
            ))
          )}
        </Card>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  titulo: { fontSize: typography.sizeTitle, fontWeight: typography.weightEmphasis, color: colors.textPrimary },
  subtitulo: { fontSize: typography.sizeLabel, color: colors.textSecondary, marginBottom: spacing.md },
  itemCard: { marginBottom: spacing.sm, gap: spacing.sm },
  linhaItem: { flexDirection: 'row', justifyContent: 'space-between' },
  nomeItem: { fontSize: typography.sizeBody, fontWeight: typography.weightEmphasis, color: colors.textPrimary },
  precoItem: { fontSize: typography.sizeBody, color: colors.textPrimary },
  controleQuantidade: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  botaoQuantidade: {
    width: 32,
    height: 32,
    borderRadius: radius.button - 6,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoQuantidadeTexto: { fontSize: typography.sizeBody, fontWeight: typography.weightStrong, color: colors.textPrimary },
  quantidadeTexto: { fontSize: typography.sizeBody, color: colors.textPrimary },
  listaSelecao: { gap: spacing.xs },
  opcaoProduto: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  footerConteudo: { gap: spacing.sm },
  totalLinha: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: typography.sizeLabel, color: colors.textSecondary, textTransform: 'uppercase' },
  totalValor: { fontSize: typography.sizeTitle, fontWeight: typography.weightStrong, color: colors.accent },
});
