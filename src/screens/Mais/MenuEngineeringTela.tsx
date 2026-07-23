// Tokens usados: bgBase, bgSurface (cards de produto), bgMuted (agrupador de classificação), accent (destaque estrela),
// border. Tela somente leitura (dado vem da automação SQL) — sem CTA fixo.
import { StyleSheet, Text, View } from 'react-native';
import { Badge } from '../../components/Badge';
import { Card } from '../../components/Card';
import { EstadoErro } from '../../components/EstadoErro';
import { EstadoVazio } from '../../components/EstadoVazio';
import { ScreenContainer } from '../../components/ScreenContainer';
import { Skeleton } from '../../components/Skeleton';
import { useClassificacoesMenuEngineering } from '../../hooks/useMenuEngineering';
import { CLASSIFICACAO_LABEL } from '../../repositories/menuEngineering';
import { useUnidadeStore } from '../../store/useUnidadeStore';
import type { ClassificacaoMenuEngineering } from '../../types/database';
import { colors, radius, spacing, typography } from '../../theme/tokens';

const ORDEM: ClassificacaoMenuEngineering[] = ['estrela', 'vaca_leiteira', 'quebra_cabeca', 'cao'];

export default function MenuEngineeringTela() {
  const unidade_id = useUnidadeStore((estado) => estado.unidade_id);
  const { data: classificacoes, isLoading, isError, error, refetch } = useClassificacoesMenuEngineering(unidade_id);

  return (
    <ScreenContainer>
      <Text style={styles.titulo}>Menu Engineering</Text>
      <Text style={styles.subtitulo}>Classificação do mês mais recente, por popularidade x margem</Text>

      {isLoading && <Skeleton linhas={4} alturaLinha={72} />}
      {isError && <EstadoErro mensagem={(error as Error)?.message} aoTentarNovamente={() => refetch()} />}
      {!isLoading && !isError && (classificacoes ?? []).length === 0 && (
        <EstadoVazio
          titulo="Ainda sem classificação"
          descricao="A classificação é gerada automaticamente no fechamento do mês."
        />
      )}

      {ORDEM.map((classificacao) => {
        const itens = (classificacoes ?? []).filter((c) => c.classificacao === classificacao);
        if (itens.length === 0) return null;

        return (
          <View key={classificacao} style={styles.grupo}>
            <Text style={styles.grupoTitulo}>{CLASSIFICACAO_LABEL[classificacao]}</Text>
            {itens.map((item) => (
              <Card key={item.id} style={styles.card}>
                <View style={styles.linhaTopo}>
                  <Text style={styles.nome}>{item.produto_nome}</Text>
                  <Badge label={CLASSIFICACAO_LABEL[item.classificacao]} tone={classificacao === 'cao' ? 'perigo' : 'neutro'} />
                </View>
                <Text style={styles.detalhe}>
                  Popularidade: {item.popularidade} · Margem:{' '}
                  {item.margem_contribuicao.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </Text>
                {item.recomendacao ? <Text style={styles.recomendacao}>{item.recomendacao}</Text> : null}
              </Card>
            ))}
          </View>
        );
      })}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  titulo: { fontSize: typography.sizeTitle, fontWeight: typography.weightEmphasis, color: colors.textPrimary },
  subtitulo: { fontSize: typography.sizeLabel, color: colors.textSecondary, marginBottom: spacing.md },
  grupo: { marginBottom: spacing.md },
  grupoTitulo: {
    fontSize: typography.sizeLabel,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
  },
  card: { marginBottom: spacing.sm, gap: 4, borderRadius: radius.card },
  linhaTopo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  nome: { fontSize: typography.sizeBody, fontWeight: typography.weightEmphasis, color: colors.textPrimary },
  detalhe: { fontSize: typography.sizeLabel, color: colors.textSecondary },
  recomendacao: { fontSize: typography.sizeLabel, color: colors.textPrimary, fontStyle: 'italic' },
});
