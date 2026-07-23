// Tokens usados: bgBase, bgSurface (campos), bgMuted (fornecedores vinculados), accent (CTA + preferido),
// border, dangerText (desvincular). Ação primária: CTA fixo no rodapé "Salvar ingrediente".
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { EstadoErro } from '../../components/EstadoErro';
import { EstadoVazio } from '../../components/EstadoVazio';
import { ScreenContainer } from '../../components/ScreenContainer';
import { Skeleton } from '../../components/Skeleton';
import { useFornecedores } from '../../hooks/useFornecedores';
import {
  useDesvincularFornecedor,
  useFornecedoresDoIngrediente,
  useIngrediente,
  useSalvarIngrediente,
  useVincularFornecedor,
} from '../../hooks/useIngredientes';
import { useUnidadeStore } from '../../store/useUnidadeStore';
import type { MaisStackParamList } from '../../navigation/types';
import { colors, radius, spacing, typography } from '../../theme/tokens';

type Rota = RouteProp<MaisStackParamList, 'IngredienteDetalhe'>;

export default function IngredienteDetalhe() {
  const navegacao = useNavigation();
  const rota = useRoute<Rota>();
  const unidade_id = useUnidadeStore((estado) => estado.unidade_id);
  const [ingredienteId, setIngredienteId] = useState(rota.params?.ingrediente_id);

  const { data: ingrediente, isLoading, isError, error, refetch } = useIngrediente(ingredienteId);
  const salvar = useSalvarIngrediente();

  const { data: fornecedoresVinculados } = useFornecedoresDoIngrediente(ingredienteId);
  const { data: todosFornecedores } = useFornecedores(unidade_id);
  const vincular = useVincularFornecedor();
  const desvincular = useDesvincularFornecedor();
  const [selecionandoFornecedor, setSelecionandoFornecedor] = useState(false);

  const [nome, setNome] = useState('');
  const [categoria, setCategoria] = useState('');
  const [unidadeMedida, setUnidadeMedida] = useState('kg');
  const [sku, setSku] = useState('');
  const [estoqueMinimo, setEstoqueMinimo] = useState('0');
  const [estoqueIdeal, setEstoqueIdeal] = useState('0');
  const [localizacao, setLocalizacao] = useState('');
  const [custoMedio, setCustoMedio] = useState('0');

  useEffect(() => {
    if (ingrediente) {
      setNome(ingrediente.nome);
      setCategoria(ingrediente.categoria ?? '');
      setUnidadeMedida(ingrediente.unidade_medida);
      setSku(ingrediente.sku ?? '');
      setEstoqueMinimo(String(ingrediente.estoque_minimo));
      setEstoqueIdeal(String(ingrediente.estoque_ideal));
      setLocalizacao(ingrediente.localizacao ?? '');
      setCustoMedio(String(ingrediente.custo_medio));
    }
  }, [ingrediente]);

  if (ingredienteId && isLoading) return <ScreenContainer><Skeleton linhas={5} /></ScreenContainer>;
  if (ingredienteId && isError)
    return (
      <ScreenContainer>
        <EstadoErro mensagem={(error as Error)?.message} aoTentarNovamente={() => refetch()} />
      </ScreenContainer>
    );

  async function salvarIngrediente() {
    if (!unidade_id) return;
    const resultado = await salvar.mutateAsync({
      id: ingredienteId,
      unidade_id,
      nome,
      categoria: categoria || null,
      unidade_medida: unidadeMedida,
      sku: sku || null,
      codigo_barras: null,
      estoque_atual: ingrediente?.estoque_atual ?? 0,
      estoque_minimo: Number(estoqueMinimo) || 0,
      estoque_ideal: Number(estoqueIdeal) || 0,
      localizacao: localizacao || null,
      custo_medio: Number(custoMedio) || 0,
      ultimo_preco_compra: ingrediente?.ultimo_preco_compra ?? null,
    });
    setIngredienteId(resultado.id);
    navegacao.goBack();
  }

  const fornecedoresParaVincular = (todosFornecedores ?? []).filter(
    (fornecedor) => !fornecedoresVinculados?.some((v) => v.fornecedor_id === fornecedor.id)
  );

  return (
    <ScreenContainer
      footer={<Button label="Salvar ingrediente" onPress={salvarIngrediente} carregando={salvar.isPending} disabled={!nome} />}
    >
      <Text style={styles.titulo}>{ingredienteId ? 'Editar ingrediente' : 'Novo ingrediente'}</Text>

      <Text style={styles.label}>Nome</Text>
      <TextInput style={styles.input} value={nome} onChangeText={setNome} />

      <Text style={styles.label}>Categoria</Text>
      <TextInput style={styles.input} value={categoria} onChangeText={setCategoria} />

      <View style={styles.linhaDupla}>
        <View style={styles.campoMetade}>
          <Text style={styles.label}>Unidade de medida</Text>
          <TextInput style={styles.input} value={unidadeMedida} onChangeText={setUnidadeMedida} />
        </View>
        <View style={styles.campoMetade}>
          <Text style={styles.label}>SKU</Text>
          <TextInput style={styles.input} value={sku} onChangeText={setSku} />
        </View>
      </View>

      <View style={styles.linhaDupla}>
        <View style={styles.campoMetade}>
          <Text style={styles.label}>Estoque mínimo</Text>
          <TextInput style={styles.input} value={estoqueMinimo} onChangeText={setEstoqueMinimo} keyboardType="decimal-pad" />
        </View>
        <View style={styles.campoMetade}>
          <Text style={styles.label}>Estoque ideal</Text>
          <TextInput style={styles.input} value={estoqueIdeal} onChangeText={setEstoqueIdeal} keyboardType="decimal-pad" />
        </View>
      </View>

      <Text style={styles.label}>Localização</Text>
      <TextInput style={styles.input} value={localizacao} onChangeText={setLocalizacao} placeholder="Ex: Câmara fria 1" />

      <Text style={styles.label}>Custo médio (por {unidadeMedida})</Text>
      <TextInput style={styles.input} value={custoMedio} onChangeText={setCustoMedio} keyboardType="decimal-pad" />

      {ingredienteId && (
        <Card variant="muted" style={styles.cardFornecedores}>
          <Text style={styles.subtitulo}>Fornecedores vinculados</Text>

          {(fornecedoresVinculados ?? []).length === 0 && <EstadoVazio titulo="Nenhum fornecedor vinculado" />}

          {(fornecedoresVinculados ?? []).map((vinculo) => (
            <View key={vinculo.id} style={styles.linhaFornecedor}>
              <View>
                <Text style={styles.nomeFornecedor}>{vinculo.fornecedor_nome}</Text>
                <Text style={styles.detalheFornecedor}>
                  {vinculo.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} · lead time{' '}
                  {vinculo.lead_time_dias}d
                </Text>
              </View>
              <View style={styles.acoesFornecedor}>
                {vinculo.is_preferido && <Badge label="Preferido" />}
                <Pressable onPress={() => desvincular.mutate(vinculo.id)}>
                  <Text style={styles.removerTexto}>Remover</Text>
                </Pressable>
              </View>
            </View>
          ))}

          <Button
            label={selecionandoFornecedor ? 'Fechar' : 'Vincular fornecedor'}
            variant="secundario"
            onPress={() => setSelecionandoFornecedor((atual) => !atual)}
          />

          {selecionandoFornecedor &&
            fornecedoresParaVincular.map((fornecedor) => (
              <Pressable
                key={fornecedor.id}
                style={styles.opcaoFornecedor}
                onPress={() =>
                  vincular.mutate(
                    { ingrediente_id: ingredienteId, fornecedor_id: fornecedor.id, preco: 0, is_preferido: false, lead_time_dias: 1, pedido_minimo: 0 },
                    { onSuccess: () => setSelecionandoFornecedor(false) }
                  )
                }
              >
                <Text style={styles.nomeFornecedor}>{fornecedor.nome}</Text>
              </Pressable>
            ))}
        </Card>
      )}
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
  },
  linhaDupla: { flexDirection: 'row', gap: spacing.sm },
  campoMetade: { flex: 1 },
  cardFornecedores: { marginTop: spacing.lg, gap: spacing.sm },
  subtitulo: { fontSize: typography.sizeBody, fontWeight: typography.weightEmphasis, color: colors.textPrimary },
  linhaFornecedor: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  nomeFornecedor: { fontSize: typography.sizeBody, color: colors.textPrimary },
  detalheFornecedor: { fontSize: typography.sizeLabel, color: colors.textSecondary },
  acoesFornecedor: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  removerTexto: { fontSize: typography.sizeLabel, color: colors.dangerText },
  opcaoFornecedor: { paddingVertical: 8, borderTopWidth: 1, borderTopColor: colors.border },
});
