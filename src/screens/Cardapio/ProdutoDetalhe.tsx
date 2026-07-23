// Tokens usados: bgBase, bgSurface (campos), accent (CTA salvar + link ficha técnica), border, dangerBg/dangerText (aviso).
// Ação primária da tela: CTA fixo no rodapé "Salvar item".
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { EstadoErro } from '../../components/EstadoErro';
import { ScreenContainer } from '../../components/ScreenContainer';
import { Skeleton } from '../../components/Skeleton';
import { useFichaTecnica } from '../../hooks/useFichaTecnica';
import { useProdutoCardapio, useSalvarProdutoCardapio } from '../../hooks/useProdutosCardapio';
import { useUnidadeStore } from '../../store/useUnidadeStore';
import type { CardapioStackParamList } from '../../navigation/types';
import { colors, radius, spacing, typography } from '../../theme/tokens';

type Navegacao = NativeStackNavigationProp<CardapioStackParamList, 'ProdutoDetalhe'>;
type Rota = RouteProp<CardapioStackParamList, 'ProdutoDetalhe'>;

export default function ProdutoDetalhe() {
  const navegacao = useNavigation<Navegacao>();
  const rota = useRoute<Rota>();
  const unidade_id = useUnidadeStore((estado) => estado.unidade_id);
  const [produtoId, setProdutoId] = useState(rota.params?.produto_id);

  const { data: produto, isLoading, isError, error, refetch } = useProdutoCardapio(produtoId);
  const { data: fichaTecnica } = useFichaTecnica(produtoId);
  const salvar = useSalvarProdutoCardapio();

  const [nome, setNome] = useState('');
  const [categoria, setCategoria] = useState('');
  const [descricao, setDescricao] = useState('');
  const [precoVenda, setPrecoVenda] = useState('0');
  const [tempoPreparo, setTempoPreparo] = useState('');
  const [disponivel, setDisponivel] = useState(false);

  useEffect(() => {
    if (produto) {
      setNome(produto.nome);
      setCategoria(produto.categoria ?? '');
      setDescricao(produto.descricao ?? '');
      setPrecoVenda(String(produto.preco_venda));
      setTempoPreparo(produto.tempo_preparo_min ? String(produto.tempo_preparo_min) : '');
      setDisponivel(produto.disponivel);
    }
  }, [produto]);

  if (produtoId && isLoading) return <ScreenContainer><Skeleton linhas={5} /></ScreenContainer>;
  if (produtoId && isError)
    return (
      <ScreenContainer>
        <EstadoErro mensagem={(error as Error)?.message} aoTentarNovamente={() => refetch()} />
      </ScreenContainer>
    );

  const temFichaTecnica = !!fichaTecnica;
  const podePublicar = temFichaTecnica;

  async function salvarProduto() {
    if (!unidade_id) return;

    const resultado = await salvar.mutateAsync({
      id: produtoId,
      unidade_id,
      nome,
      categoria: categoria || null,
      descricao: descricao || null,
      preco_venda: Number(precoVenda) || 0,
      disponivel: disponivel && podePublicar,
      tempo_preparo_min: tempoPreparo ? Number(tempoPreparo) : null,
      imagem_url: produto?.imagem_url ?? null,
    });

    setProdutoId(resultado.id);
    navegacao.goBack();
  }

  return (
    <ScreenContainer
      footer={
        <Button label="Salvar item" onPress={salvarProduto} carregando={salvar.isPending} disabled={!nome} />
      }
    >
      <Text style={styles.titulo}>{produtoId ? 'Editar item' : 'Novo item'}</Text>

      <Text style={styles.label}>Nome</Text>
      <TextInput style={styles.input} value={nome} onChangeText={setNome} placeholder="Ex: Risoto de funghi" />

      <Text style={styles.label}>Categoria</Text>
      <TextInput style={styles.input} value={categoria} onChangeText={setCategoria} placeholder="Ex: Pratos principais" />

      <Text style={styles.label}>Descrição</Text>
      <TextInput
        style={[styles.input, styles.inputMultilinha]}
        value={descricao}
        onChangeText={setDescricao}
        placeholder="Descrição do prato"
        multiline
      />

      <Text style={styles.label}>Preço de venda</Text>
      <TextInput
        style={styles.input}
        value={precoVenda}
        onChangeText={setPrecoVenda}
        keyboardType="decimal-pad"
      />

      <Text style={styles.label}>Tempo de preparo (min)</Text>
      <TextInput
        style={styles.input}
        value={tempoPreparo}
        onChangeText={setTempoPreparo}
        keyboardType="number-pad"
      />

      <View style={styles.linhaDisponivel}>
        <Text style={styles.label}>Disponível no cardápio</Text>
        <Switch value={disponivel} onValueChange={setDisponivel} disabled={!podePublicar} />
      </View>

      <Card variant="muted" style={styles.cardFicha}>
        <View style={styles.linhaFicha}>
          <Text style={styles.fichaTitulo}>Ficha técnica</Text>
          <Badge label={temFichaTecnica ? 'Configurada' : 'Pendente'} tone={temFichaTecnica ? 'neutro' : 'perigo'} />
        </View>
        <Text style={styles.fichaDescricao}>
          Obrigatória para publicar o item no cardápio — define custo, CF e preço sugerido.
        </Text>
        <Button
          label={temFichaTecnica ? 'Editar ficha técnica' : 'Criar ficha técnica'}
          variant="secundario"
          disabled={!produtoId}
          onPress={() =>
            produtoId &&
            navegacao.navigate('FichaTecnicaTela', {
              produto_id: produtoId,
              produto_nome: nome,
              preco_venda: Number(precoVenda) || 0,
            })
          }
        />
        {!produtoId && <Text style={styles.avisoSalvar}>Salve o item antes de criar a ficha técnica.</Text>}
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  titulo: { fontSize: typography.sizeTitle, fontWeight: typography.weightEmphasis, color: colors.textPrimary, marginBottom: spacing.md },
  label: { fontSize: typography.sizeLabel, color: colors.textSecondary, textTransform: 'uppercase', marginBottom: 4, marginTop: spacing.sm },
  input: {
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.button,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    color: colors.textPrimary,
    fontSize: typography.sizeBody,
  },
  inputMultilinha: { minHeight: 80, textAlignVertical: 'top' },
  linhaDisponivel: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.md },
  cardFicha: { marginTop: spacing.lg, gap: spacing.sm },
  linhaFicha: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  fichaTitulo: { fontSize: typography.sizeBody, fontWeight: typography.weightEmphasis, color: colors.textPrimary },
  fichaDescricao: { fontSize: typography.sizeLabel, color: colors.textSecondary },
  avisoSalvar: { fontSize: typography.sizeLabel, color: colors.dangerText },
});
