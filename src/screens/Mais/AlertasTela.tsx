// Tokens usados: bgBase, dangerBg/dangerText (alertas não lidos), bgMuted (alertas lidos), border.
// Tela de leitura — tocar no alerta marca como lido, sem CTA fixo.
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card } from '../../components/Card';
import { EstadoErro } from '../../components/EstadoErro';
import { EstadoVazio } from '../../components/EstadoVazio';
import { ScreenContainer } from '../../components/ScreenContainer';
import { Skeleton } from '../../components/Skeleton';
import { useAlertas, useMarcarAlertaComoLido } from '../../hooks/useAlertas';
import { useUnidadeStore } from '../../store/useUnidadeStore';
import { colors, radius, spacing, typography } from '../../theme/tokens';

const TIPO_LABEL: Record<string, string> = {
  estoque_baixo: 'Estoque baixo',
  validade_proxima: 'Validade próxima',
  food_cost_alto: 'Food cost alto',
  margem_baixa: 'Margem baixa',
  desperdicio_excessivo: 'Desperdício excessivo',
  preco_fornecedor_subiu: 'Preço de fornecedor subiu',
};

export default function AlertasTela() {
  const unidade_id = useUnidadeStore((estado) => estado.unidade_id);
  const { data: alertas, isLoading, isError, error, refetch } = useAlertas(unidade_id);
  const marcarComoLido = useMarcarAlertaComoLido();

  return (
    <ScreenContainer>
      <Text style={styles.titulo}>Alertas</Text>

      {isLoading && <Skeleton linhas={4} alturaLinha={64} />}
      {isError && <EstadoErro mensagem={(error as Error)?.message} aoTentarNovamente={() => refetch()} />}
      {!isLoading && !isError && (alertas ?? []).length === 0 && <EstadoVazio titulo="Nenhum alerta" />}

      {(alertas ?? []).map((alerta) => (
        <Pressable key={alerta.id} onPress={() => !alerta.lido && marcarComoLido.mutate(alerta.id)}>
          <Card variant={alerta.lido ? 'muted' : 'surface'} style={[styles.card, !alerta.lido && styles.cardNaoLido]}>
            <View style={styles.linhaTopo}>
              <Text style={styles.tipo}>{TIPO_LABEL[alerta.tipo] ?? alerta.tipo}</Text>
              <Text style={styles.data}>{new Date(alerta.created_at).toLocaleDateString('pt-BR')}</Text>
            </View>
            <Text style={styles.mensagem}>{alerta.mensagem}</Text>
          </Card>
        </Pressable>
      ))}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  titulo: { fontSize: typography.sizeTitle, fontWeight: typography.weightEmphasis, color: colors.textPrimary, marginBottom: spacing.md },
  card: { marginBottom: spacing.sm, gap: 4, borderRadius: radius.card },
  cardNaoLido: { borderColor: colors.dangerText },
  linhaTopo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tipo: { fontSize: typography.sizeLabel, fontWeight: typography.weightEmphasis, color: colors.textPrimary, textTransform: 'uppercase' },
  data: { fontSize: typography.sizeLabel, color: colors.textSecondary },
  mensagem: { fontSize: typography.sizeBody, color: colors.textPrimary },
});
