// Tokens usados: bgBase, bgSurface (linhas da tabela), bgMuted (resumo de custo), accent (métrica de food cost),
// border, dangerBg/dangerText (food cost acima da meta). Ação primária: CTA fixo no rodapé "Salvar ficha técnica".
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { EstadoErro } from '../../components/EstadoErro';
import { EstadoVazio } from '../../components/EstadoVazio';
import { ScreenContainer } from '../../components/ScreenContainer';
import { Skeleton } from '../../components/Skeleton';
import { useFichaTecnica, useSalvarFichaTecnica } from '../../hooks/useFichaTecnica';
import { useIngredientes } from '../../hooks/useIngredientes';
import {
  calcularCustoPorPorcao,
  calcularCustoReal,
  calcularCustoReceita,
  calcularFoodCostPercentual,
  calcularLucroBruto,
  calcularPesoLiquido,
  calcularPrecoVendaSugerido,
} from '../../lib/calculos';
import { useUnidadeStore } from '../../store/useUnidadeStore';
import type { CardapioStackParamList } from '../../navigation/types';
import { colors, radius, spacing, typography } from '../../theme/tokens';

type Rota = RouteProp<CardapioStackParamList, 'FichaTecnicaTela'>;

interface LinhaItem {
  id?: string;
  ingrediente_id: string;
  ingrediente_nome: string;
  ingrediente_custo_medio: number;
  quantidade: string;
  unidade: string;
  peso_bruto: string;
  fator_correcao: string;
}

const FOOD_COST_META = 30;

export default function FichaTecnicaTela() {
  const navegacao = useNavigation();
  const rota = useRoute<Rota>();
  const { produto_id, produto_nome, preco_venda } = rota.params;
  const unidade_id = useUnidadeStore((estado) => estado.unidade_id);

  const { data: ficha, isLoading, isError, error, refetch } = useFichaTecnica(produto_id);
  const { data: ingredientesDisponiveis } = useIngredientes(unidade_id);
  const salvar = useSalvarFichaTecnica(produto_id);

  const [rendimento, setRendimento] = useState('1');
  const [itens, setItens] = useState<LinhaItem[]>([]);
  const [selecionandoIngrediente, setSelecionandoIngrediente] = useState(false);

  useEffect(() => {
    if (ficha) {
      setRendimento(String(ficha.rendimento_porcoes));
      setItens(
        ficha.itens.map((item) => ({
          id: item.id,
          ingrediente_id: item.ingrediente_id,
          ingrediente_nome: item.ingrediente_nome,
          ingrediente_custo_medio: item.ingrediente_custo_medio,
          quantidade: String(item.quantidade),
          unidade: item.unidade,
          peso_bruto: String(item.peso_bruto),
          fator_correcao: String(item.fator_correcao),
        }))
      );
    }
  }, [ficha]);

  const resumo = useMemo(() => {
    const itensCalculados = itens.map((item) => {
      const pesoBruto = Number(item.peso_bruto) || 0;
      const fatorCorrecao = Number(item.fator_correcao) || 1;
      const quantidade = Number(item.quantidade) || 0;
      const custoReal = calcularCustoReal(item.ingrediente_custo_medio, fatorCorrecao);
      return {
        pesoLiquido: calcularPesoLiquido(pesoBruto, fatorCorrecao),
        custoReal,
        custoTotalItem: quantidade * custoReal,
      };
    });

    const custoReceita = calcularCustoReceita(
      itens.map((item, indice) => ({
        quantidade: Number(item.quantidade) || 0,
        custo_real: itensCalculados[indice].custoReal,
      }))
    );
    const rendimentoPorcoes = Number(rendimento) || 1;
    const custoPorPorcao = calcularCustoPorPorcao(custoReceita, rendimentoPorcoes);
    const foodCostPercentual = calcularFoodCostPercentual(custoPorPorcao, preco_venda);
    const lucroBruto = calcularLucroBruto(preco_venda, custoPorPorcao);
    const precoSugerido = calcularPrecoVendaSugerido(custoPorPorcao, FOOD_COST_META);

    return { itensCalculados, custoReceita, custoPorPorcao, foodCostPercentual, lucroBruto, precoSugerido };
  }, [itens, rendimento, preco_venda]);

  const ingredientesParaAdicionar = (ingredientesDisponiveis ?? []).filter(
    (ingrediente) => !itens.some((item) => item.ingrediente_id === ingrediente.id)
  );

  function adicionarIngrediente(ingrediente: { id: string; nome: string; custo_medio: number; unidade_medida: string }) {
    setItens((atual) => [
      ...atual,
      {
        ingrediente_id: ingrediente.id,
        ingrediente_nome: ingrediente.nome,
        ingrediente_custo_medio: ingrediente.custo_medio,
        quantidade: '1',
        unidade: ingrediente.unidade_medida,
        peso_bruto: '0',
        fator_correcao: '1',
      },
    ]);
    setSelecionandoIngrediente(false);
  }

  function atualizarItem(indice: number, campo: keyof LinhaItem, valor: string) {
    setItens((atual) => atual.map((item, i) => (i === indice ? { ...item, [campo]: valor } : item)));
  }

  function removerItem(indice: number) {
    setItens((atual) => atual.filter((_, i) => i !== indice));
  }

  async function salvarFicha() {
    await salvar.mutateAsync({
      rendimento_porcoes: Number(rendimento) || 1,
      itens: itens.map((item) => ({
        id: item.id,
        ingrediente_id: item.ingrediente_id,
        quantidade: Number(item.quantidade) || 0,
        unidade: item.unidade,
        peso_bruto: Number(item.peso_bruto) || 0,
        fator_correcao: Number(item.fator_correcao) || 1,
      })),
    });
    navegacao.goBack();
  }

  if (isLoading) return <ScreenContainer><Skeleton linhas={4} /></ScreenContainer>;
  if (isError)
    return (
      <ScreenContainer>
        <EstadoErro mensagem={(error as Error)?.message} aoTentarNovamente={() => refetch()} />
      </ScreenContainer>
    );

  const foodCostAcimaDaMeta = resumo.foodCostPercentual > FOOD_COST_META;

  return (
    <ScreenContainer
      footer={<Button label="Salvar ficha técnica" onPress={salvarFicha} carregando={salvar.isPending} />}
    >
      <Text style={styles.titulo}>{produto_nome}</Text>
      <Text style={styles.subtitulo}>Ficha técnica</Text>

      <Text style={styles.label}>Rendimento (porções)</Text>
      <TextInput style={styles.input} value={rendimento} onChangeText={setRendimento} keyboardType="number-pad" />

      <Text style={[styles.label, { marginTop: spacing.lg }]}>Ingredientes</Text>

      {itens.length === 0 && <EstadoVazio titulo="Nenhum ingrediente adicionado" />}

      {itens.map((item, indice) => (
        <Card key={item.id ?? `${item.ingrediente_id}-${indice}`} style={styles.itemCard}>
          <View style={styles.itemHeader}>
            <Text style={styles.itemNome}>{item.ingrediente_nome}</Text>
            <Pressable onPress={() => removerItem(indice)}>
              <Text style={styles.removerTexto}>Remover</Text>
            </Pressable>
          </View>

          <View style={styles.itemLinha}>
            <View style={styles.itemCampo}>
              <Text style={styles.label}>Quantidade</Text>
              <TextInput
                style={styles.inputPequeno}
                value={item.quantidade}
                onChangeText={(v) => atualizarItem(indice, 'quantidade', v)}
                keyboardType="decimal-pad"
              />
            </View>
            <View style={styles.itemCampo}>
              <Text style={styles.label}>Peso bruto</Text>
              <TextInput
                style={styles.inputPequeno}
                value={item.peso_bruto}
                onChangeText={(v) => atualizarItem(indice, 'peso_bruto', v)}
                keyboardType="decimal-pad"
              />
            </View>
            <View style={styles.itemCampo}>
              <Text style={styles.label}>Fator correção</Text>
              <TextInput
                style={styles.inputPequeno}
                value={item.fator_correcao}
                onChangeText={(v) => atualizarItem(indice, 'fator_correcao', v)}
                keyboardType="decimal-pad"
              />
            </View>
          </View>

          <Text style={styles.itemCalculado}>
            Peso líquido: {resumo.itensCalculados[indice]?.pesoLiquido.toFixed(3)} {item.unidade} · Custo do item:{' '}
            {resumo.itensCalculados[indice]?.custoTotalItem.toLocaleString('pt-BR', {
              style: 'currency',
              currency: 'BRL',
            })}
          </Text>
        </Card>
      ))}

      <Button
        label={selecionandoIngrediente ? 'Fechar seleção' : 'Adicionar ingrediente'}
        variant="secundario"
        onPress={() => setSelecionandoIngrediente((atual) => !atual)}
      />

      {selecionandoIngrediente && (
        <Card variant="muted" style={styles.listaSelecao}>
          {ingredientesParaAdicionar.length === 0 ? (
            <Text style={styles.itemCalculado}>Todos os ingredientes cadastrados já estão na ficha.</Text>
          ) : (
            ingredientesParaAdicionar.map((ingrediente) => (
              <Pressable
                key={ingrediente.id}
                style={styles.opcaoIngrediente}
                onPress={() => adicionarIngrediente(ingrediente)}
              >
                <Text style={styles.itemNome}>{ingrediente.nome}</Text>
              </Pressable>
            ))
          )}
        </Card>
      )}

      <Card variant="muted" style={styles.resumo}>
        <Text style={styles.resumoTitulo}>Resumo de custo</Text>
        <LinhaResumo label="Custo da receita" valor={resumo.custoReceita} />
        <LinhaResumo label="Custo por porção" valor={resumo.custoPorPorcao} />
        <LinhaResumo label="Lucro bruto" valor={resumo.lucroBruto} />
        <LinhaResumo label="Preço sugerido (food cost 30%)" valor={resumo.precoSugerido} />
        <View style={styles.linhaFoodCost}>
          <Text style={styles.resumoLabel}>Food cost %</Text>
          <Badge
            label={`${resumo.foodCostPercentual.toFixed(1)}%`}
            tone={foodCostAcimaDaMeta ? 'perigo' : 'neutro'}
          />
        </View>
      </Card>
    </ScreenContainer>
  );
}

function LinhaResumo({ label, valor }: { label: string; valor: number }) {
  return (
    <View style={styles.linhaResumoItem}>
      <Text style={styles.resumoLabel}>{label}</Text>
      <Text style={styles.resumoValor}>{valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  titulo: { fontSize: typography.sizeTitle, fontWeight: typography.weightEmphasis, color: colors.textPrimary },
  subtitulo: { fontSize: typography.sizeLabel, color: colors.textSecondary, marginBottom: spacing.md },
  label: { fontSize: typography.sizeLabel, color: colors.textSecondary, textTransform: 'uppercase', marginBottom: 4 },
  input: {
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.button,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    color: colors.textPrimary,
  },
  inputPequeno: {
    backgroundColor: colors.bgBase,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.button - 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
    color: colors.textPrimary,
  },
  itemCard: { marginBottom: spacing.sm, gap: spacing.sm },
  itemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  itemNome: { fontSize: typography.sizeBody, fontWeight: typography.weightEmphasis, color: colors.textPrimary },
  removerTexto: { fontSize: typography.sizeLabel, color: colors.dangerText },
  itemLinha: { flexDirection: 'row', gap: spacing.sm },
  itemCampo: { flex: 1, gap: 4 },
  itemCalculado: { fontSize: typography.sizeLabel, color: colors.textSecondary },
  listaSelecao: { marginTop: spacing.sm, gap: spacing.xs },
  opcaoIngrediente: { paddingVertical: 8 },
  resumo: { marginTop: spacing.lg, gap: spacing.sm },
  resumoTitulo: { fontSize: typography.sizeBody, fontWeight: typography.weightEmphasis, color: colors.textPrimary },
  linhaResumoItem: { flexDirection: 'row', justifyContent: 'space-between' },
  resumoLabel: { fontSize: typography.sizeLabel, color: colors.textSecondary },
  resumoValor: { fontSize: typography.sizeLabel, fontWeight: typography.weightEmphasis, color: colors.textPrimary },
  linhaFoodCost: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
});
