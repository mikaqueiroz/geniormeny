// Tokens usados: bgBase (fundo), bgSurface (cards), accent (CTA "Novo item"), border, textPrimary/textSecondary.
// Ação primária da tela: CTA fixo no rodapé "Novo item" → ProdutoDetalhe sem produto_id.
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { EstadoErro } from '../../components/EstadoErro';
import { EstadoVazio } from '../../components/EstadoVazio';
import { ScreenContainer } from '../../components/ScreenContainer';
import { Skeleton } from '../../components/Skeleton';
import { useProdutosCardapio } from '../../hooks/useProdutosCardapio';
import { useUnidadeStore } from '../../store/useUnidadeStore';
import { colors, radius, spacing, typography } from '../../theme/tokens';
import type { CardapioStackParamList } from '../../navigation/types';

type Navegacao = NativeStackNavigationProp<CardapioStackParamList, 'CardapioLista'>;

export default function CardapioLista() {
  const navegacao = useNavigation<Navegacao>();
  const unidade_id = useUnidadeStore((estado) => estado.unidade_id);
  const [busca, setBusca] = useState('');
  const [categoriaAtiva, setCategoriaAtiva] = useState<string | null>(null);

  const { data: produtos, isLoading, isError, error, refetch } = useProdutosCardapio(unidade_id);

  const categorias = useMemo(() => {
    const unicas = new Set((produtos ?? []).map((p) => p.categoria).filter(Boolean) as string[]);
    return Array.from(unicas);
  }, [produtos]);

  const produtosFiltrados = useMemo(() => {
    return (produtos ?? []).filter((produto) => {
      const combinaBusca = produto.nome.toLowerCase().includes(busca.toLowerCase());
      const combinaCategoria = !categoriaAtiva || produto.categoria === categoriaAtiva;
      return combinaBusca && combinaCategoria;
    });
  }, [produtos, busca, categoriaAtiva]);

  return (
    <ScreenContainer
      footer={
        <Button label="Novo item" onPress={() => navegacao.navigate('ProdutoDetalhe', {})} />
      }
    >
      <Text style={styles.titulo}>Cardápio</Text>

      <TextInput
        placeholder="Buscar item do cardápio"
        placeholderTextColor={colors.textSecondary}
        value={busca}
        onChangeText={setBusca}
        style={styles.busca}
      />

      {categorias.length > 0 && (
        <View style={styles.chips}>
          <Pressable onPress={() => setCategoriaAtiva(null)}>
            <Badge label="Todas" tone={categoriaAtiva === null ? 'perigo' : 'neutro'} />
          </Pressable>
          {categorias.map((categoria) => (
            <Pressable key={categoria} onPress={() => setCategoriaAtiva(categoria)}>
              <Badge label={categoria} tone={categoriaAtiva === categoria ? 'perigo' : 'neutro'} />
            </Pressable>
          ))}
        </View>
      )}

      {isLoading && <Skeleton linhas={4} alturaLinha={88} />}

      {isError && <EstadoErro mensagem={(error as Error)?.message} aoTentarNovamente={() => refetch()} />}

      {!isLoading && !isError && produtosFiltrados.length === 0 && (
        <EstadoVazio
          titulo="Nenhum item no cardápio"
          descricao="Toque em “Novo item” para cadastrar o primeiro prato."
        />
      )}

      <View style={styles.grid}>
        {produtosFiltrados.map((produto) => (
          <Pressable
            key={produto.id}
            style={styles.cardWrapper}
            onPress={() => navegacao.navigate('ProdutoDetalhe', { produto_id: produto.id })}
          >
            <Card style={styles.card}>
              {produto.imagem_url ? (
                <Image source={{ uri: produto.imagem_url }} style={styles.imagem} />
              ) : (
                <View style={[styles.imagem, styles.imagemVazia]} />
              )}
              <Text style={styles.nomeProduto} numberOfLines={1}>
                {produto.nome}
              </Text>
              <Text style={styles.preco}>
                {produto.preco_venda.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </Text>
              {!produto.disponivel && <Badge label="Indisponível" tone="perigo" />}
            </Card>
          </Pressable>
        ))}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  titulo: {
    fontSize: typography.sizeTitle,
    fontWeight: typography.weightEmphasis,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  busca: {
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.button,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    color: colors.textPrimary,
    fontSize: typography.sizeBody,
    marginBottom: spacing.sm,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginBottom: spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  cardWrapper: { width: '48%' },
  card: { gap: 6 },
  imagem: { width: '100%', height: 90, borderRadius: radius.card - 2 },
  imagemVazia: { backgroundColor: colors.bgMuted },
  nomeProduto: { fontSize: typography.sizeBody, fontWeight: typography.weightEmphasis, color: colors.textPrimary },
  // 14px + peso 700 para o texto em accent ficar na faixa de "texto grande" da AA (ver Button.tsx).
  preco: { fontSize: 14, color: colors.accent, fontWeight: typography.weightStrong },
});
