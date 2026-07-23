// Tokens usados: bgBase, dangerBg/dangerText (custo de perda), bgSurface (cards), accent (CTA), border.
// Ação primária: CTA fixo no rodapé "Novo registro".
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { StyleSheet, Text, View } from 'react-native';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { EstadoErro } from '../../components/EstadoErro';
import { EstadoVazio } from '../../components/EstadoVazio';
import { KpiCard } from '../../components/KpiCard';
import { ScreenContainer } from '../../components/ScreenContainer';
import { Skeleton } from '../../components/Skeleton';
import { useRegistrosDesperdicio } from '../../hooks/useDesperdicio';
import { useUnidadeStore } from '../../store/useUnidadeStore';
import type { MaisStackParamList } from '../../navigation/types';
import { colors, spacing, typography } from '../../theme/tokens';

type Navegacao = NativeStackNavigationProp<MaisStackParamList, 'DesperdicioLista'>;

const TIPO_LABEL: Record<string, string> = {
  limpeza: 'Limpeza',
  preparo: 'Preparo',
  coccao: 'Cocção',
  validade: 'Validade',
  operacional: 'Operacional',
};

export default function DesperdicioLista() {
  const navegacao = useNavigation<Navegacao>();
  const unidade_id = useUnidadeStore((estado) => estado.unidade_id);
  const { data: registros, isLoading, isError, error, refetch } = useRegistrosDesperdicio(unidade_id);

  const custoTotal = (registros ?? []).reduce((total, registro) => total + registro.custo_total, 0);

  return (
    <ScreenContainer
      footer={<Button label="Novo registro" onPress={() => navegacao.navigate('NovoRegistroDesperdicio')} />}
    >
      <Text style={styles.titulo}>Desperdício</Text>

      <View style={styles.kpis}>
        <KpiCard label="Custo total" valor={custoTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} destaque />
        <KpiCard label="Registros" valor={String((registros ?? []).length)} />
      </View>

      {isLoading && <Skeleton linhas={4} alturaLinha={64} />}
      {isError && <EstadoErro mensagem={(error as Error)?.message} aoTentarNovamente={() => refetch()} />}
      {!isLoading && !isError && (registros ?? []).length === 0 && (
        <EstadoVazio titulo="Nenhum registro de desperdício" />
      )}

      {(registros ?? []).map((registro) => (
        <Card key={registro.id} style={styles.card}>
          <View style={styles.linhaTopo}>
            <Text style={styles.nome}>{registro.ingrediente_nome}</Text>
            <Badge label={TIPO_LABEL[registro.tipo] ?? registro.tipo} />
          </View>
          <Text style={styles.custo}>
            -{registro.custo_total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          </Text>
          <Text style={styles.data}>{new Date(registro.created_at).toLocaleDateString('pt-BR')}</Text>
        </Card>
      ))}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  titulo: { fontSize: typography.sizeTitle, fontWeight: typography.weightEmphasis, color: colors.textPrimary, marginBottom: spacing.md },
  kpis: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  card: { marginBottom: spacing.sm, gap: 4 },
  linhaTopo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  nome: { fontSize: typography.sizeBody, fontWeight: typography.weightEmphasis, color: colors.textPrimary },
  custo: { fontSize: typography.sizeBody, color: colors.dangerText, fontWeight: typography.weightEmphasis },
  data: { fontSize: typography.sizeLabel, color: colors.textSecondary },
});
