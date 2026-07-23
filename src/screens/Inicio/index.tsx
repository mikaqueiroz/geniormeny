// Tokens usados: bgBase, bgMuted (KPI cards), bgSurface (ranking/alertas), accent (métricas críticas: food cost, desperdício),
// border. Tela de leitura (Dashboard Executivo) — sem CTA fixo, o valor está nos números.
import { StyleSheet, Text, View } from 'react-native';
import { Badge } from '../../components/Badge';
import { Card } from '../../components/Card';
import { EstadoErro } from '../../components/EstadoErro';
import { KpiCard } from '../../components/KpiCard';
import { ScreenContainer } from '../../components/ScreenContainer';
import { Skeleton } from '../../components/Skeleton';
import { useAlertas } from '../../hooks/useAlertas';
import { useDadosDashboard } from '../../hooks/useDashboard';
import { useClassificacoesMenuEngineering } from '../../hooks/useMenuEngineering';
import {
  calcularCMV,
  calcularDesperdicioPercentual,
  calcularFoodCostPercentual,
  calcularGiroEstoque,
  calcularTicketMedio,
} from '../../lib/calculos';
import { CLASSIFICACAO_LABEL } from '../../repositories/menuEngineering';
import { useUnidadeStore } from '../../store/useUnidadeStore';
import type { ClassificacaoMenuEngineering } from '../../types/database';
import { colors, spacing, typography } from '../../theme/tokens';

const ORDEM_CLASSIFICACAO: ClassificacaoMenuEngineering[] = ['estrela', 'vaca_leiteira', 'quebra_cabeca', 'cao'];

function formatarMoeda(valor: number) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export default function InicioScreen() {
  const unidade_id = useUnidadeStore((estado) => estado.unidade_id);
  const carregandoUnidade = useUnidadeStore((estado) => estado.carregando);
  const erroUnidade = useUnidadeStore((estado) => estado.erro);

  const hoje = new Date();
  const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
  const periodo = { inicio: inicioMes.toISOString(), fim: hoje.toISOString() };

  const { data, isLoading, isError, error, refetch } = useDadosDashboard(unidade_id, periodo);
  const { data: alertas } = useAlertas(unidade_id, true);
  const { data: classificacoesMenuEngineering } = useClassificacoesMenuEngineering(unidade_id);

  if (carregandoUnidade) return <ScreenContainer><Skeleton linhas={4} alturaLinha={90} /></ScreenContainer>;
  if (erroUnidade)
    return (
      <ScreenContainer>
        <EstadoErro mensagem={erroUnidade} />
      </ScreenContainer>
    );

  if (isLoading) return <ScreenContainer><Skeleton linhas={4} alturaLinha={90} /></ScreenContainer>;
  if (isError || !data)
    return (
      <ScreenContainer>
        <EstadoErro mensagem={(error as Error)?.message} aoTentarNovamente={() => refetch()} />
      </ScreenContainer>
    );

  // Sem tabela de snapshot histórico de estoque no schema — reconstrói o estoque inicial do
  // período a partir do valor atual, das compras recebidas e do custo do que foi vendido, para
  // aplicar a fórmula de CMV da Seção 15 do PRD (Estoque Inicial + Compras − Estoque Final) / Período.
  const estoqueInicialReconstruido =
    data.valor_estoque_atual + data.custo_total_vendas - data.compras_recebidas_total;
  const cmv = calcularCMV({
    estoque_inicial: estoqueInicialReconstruido,
    compras: data.compras_recebidas_total,
    estoque_final: data.valor_estoque_atual,
    periodo: 1,
  });

  const foodCostPercentual = calcularFoodCostPercentual(data.custo_total_vendas, data.receita_total);
  const lucroBruto = data.receita_total - data.custo_total_vendas;
  const ticketMedio = calcularTicketMedio(data.receita_total, data.numero_vendas);
  const giroEstoque = calcularGiroEstoque(cmv, data.valor_estoque_atual);
  const desperdicioPercentual = calcularDesperdicioPercentual(data.custo_desperdicio_total, data.compras_recebidas_total);

  return (
    <ScreenContainer>
      <Text style={styles.titulo}>Início</Text>
      <Text style={styles.subtitulo}>Mês atual</Text>

      <View style={styles.kpis}>
        <KpiCard label="Receita" valor={formatarMoeda(data.receita_total)} />
        <KpiCard label="Lucro bruto" valor={formatarMoeda(lucroBruto)} />
        <KpiCard label="Food cost %" valor={`${foodCostPercentual.toFixed(1)}%`} destaque={foodCostPercentual > 30} />
        <KpiCard label="CMV" valor={formatarMoeda(cmv)} />
        <KpiCard label="Ticket médio" valor={formatarMoeda(ticketMedio)} />
        <KpiCard label="Valor em estoque" valor={formatarMoeda(data.valor_estoque_atual)} />
        <KpiCard label="Custo de desperdício" valor={formatarMoeda(data.custo_desperdicio_total)} destaque />
        <KpiCard label="Giro de estoque" valor={giroEstoque.toFixed(2)} />
      </View>

      <Text style={styles.secao}>Desperdício sobre compras</Text>
      <Card style={styles.cardSecao}>
        <Text style={styles.linhaTexto}>{desperdicioPercentual.toFixed(1)}% do valor comprado no período</Text>
      </Card>

      <Text style={styles.secao}>Top produtos vendidos</Text>
      {data.ranking_produtos.length === 0 ? (
        <Text style={styles.linhaTexto}>Nenhuma venda registrada no período.</Text>
      ) : (
        data.ranking_produtos.slice(0, 5).map((produto) => (
          <Card key={produto.produto_id} style={styles.cardSecao}>
            <View style={styles.linhaRanking}>
              <Text style={styles.nomeProduto}>{produto.nome}</Text>
              <Text style={styles.quantidadeProduto}>{produto.quantidade_vendida} un.</Text>
            </View>
          </Card>
        ))
      )}

      <Text style={styles.secao}>Menu Engineering</Text>
      {(classificacoesMenuEngineering ?? []).length === 0 ? (
        <Text style={styles.linhaTexto}>Classificação ainda não gerada para este período.</Text>
      ) : (
        <Card style={styles.cardSecao}>
          <View style={styles.linhaMenuEngineering}>
            {ORDEM_CLASSIFICACAO.map((classificacao) => {
              const quantidade = (classificacoesMenuEngineering ?? []).filter(
                (item) => item.classificacao === classificacao
              ).length;
              return (
                <View key={classificacao} style={styles.itemMenuEngineering}>
                  <Text style={styles.quantidadeMenuEngineering}>{quantidade}</Text>
                  <Text style={styles.labelMenuEngineering}>{CLASSIFICACAO_LABEL[classificacao]}</Text>
                </View>
              );
            })}
          </View>
        </Card>
      )}

      <Text style={styles.secao}>Alertas</Text>
      {(alertas ?? []).length === 0 ? (
        <Text style={styles.linhaTexto}>Nenhum alerta pendente.</Text>
      ) : (
        (alertas ?? []).slice(0, 5).map((alerta) => (
          <Card key={alerta.id} style={styles.cardSecao}>
            <View style={styles.linhaRanking}>
              <Text style={styles.linhaTexto}>{alerta.mensagem}</Text>
              <Badge label="Novo" tone="perigo" />
            </View>
          </Card>
        ))
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  titulo: { fontSize: typography.sizeTitle, fontWeight: typography.weightEmphasis, color: colors.textPrimary },
  subtitulo: { fontSize: typography.sizeLabel, color: colors.textSecondary, marginBottom: spacing.md },
  kpis: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.lg },
  secao: {
    fontSize: typography.sizeLabel,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
    marginTop: spacing.sm,
  },
  cardSecao: { marginBottom: spacing.sm },
  linhaRanking: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  nomeProduto: { fontSize: typography.sizeBody, color: colors.textPrimary, fontWeight: typography.weightEmphasis },
  quantidadeProduto: { fontSize: typography.sizeLabel, color: colors.textSecondary },
  linhaTexto: { fontSize: typography.sizeBody, color: colors.textPrimary },
  linhaMenuEngineering: { flexDirection: 'row', justifyContent: 'space-between' },
  itemMenuEngineering: { alignItems: 'center', gap: 2 },
  quantidadeMenuEngineering: { fontSize: 20, fontWeight: typography.weightStrong, color: colors.textPrimary },
  labelMenuEngineering: { fontSize: typography.sizeLabel, color: colors.textSecondary, textAlign: 'center' },
});
