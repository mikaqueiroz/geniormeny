// Tokens usados: bgBase, bgSurface (cards), bgMuted (barra de progresso), dangerBg/dangerText (estoque baixo),
// accent (barra de progresso saudável), border. Ação primária: tocar no ingrediente → movimentações/contagem.
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Badge } from '../../components/Badge';
import { Card } from '../../components/Card';
import { EstadoErro } from '../../components/EstadoErro';
import { EstadoVazio } from '../../components/EstadoVazio';
import { ScreenContainer } from '../../components/ScreenContainer';
import { Skeleton } from '../../components/Skeleton';
import { useIngredientes } from '../../hooks/useIngredientes';
import { useUnidadeStore } from '../../store/useUnidadeStore';
import type { EstoqueStackParamList } from '../../navigation/types';
import { colors, radius, spacing, typography } from '../../theme/tokens';

type Navegacao = NativeStackNavigationProp<EstoqueStackParamList, 'EstoqueLista'>;

export default function EstoqueLista() {
  const navegacao = useNavigation<Navegacao>();
  const unidade_id = useUnidadeStore((estado) => estado.unidade_id);
  const [busca, setBusca] = useState('');

  const { data: ingredientes, isLoading, isError, error, refetch } = useIngredientes(unidade_id);

  const filtrados = useMemo(
    () => (ingredientes ?? []).filter((i) => i.nome.toLowerCase().includes(busca.toLowerCase())),
    [ingredientes, busca]
  );

  return (
    <ScreenContainer>
      <Text style={styles.titulo}>Estoque</Text>

      <TextInput
        placeholder="Buscar ingrediente"
        placeholderTextColor={colors.textSecondary}
        value={busca}
        onChangeText={setBusca}
        style={styles.busca}
      />

      {isLoading && <Skeleton linhas={5} alturaLinha={72} />}
      {isError && <EstadoErro mensagem={(error as Error)?.message} aoTentarNovamente={() => refetch()} />}
      {!isLoading && !isError && filtrados.length === 0 && (
        <EstadoVazio titulo="Nenhum ingrediente encontrado" descricao="Cadastre ingredientes em Mais → Ingredientes." />
      )}

      {filtrados.map((ingrediente) => {
        const proporcao =
          ingrediente.estoque_ideal > 0
            ? Math.min(ingrediente.estoque_atual / ingrediente.estoque_ideal, 1)
            : 0;
        const abaixoDoMinimo = ingrediente.estoque_atual <= ingrediente.estoque_minimo;

        return (
          <Pressable
            key={ingrediente.id}
            onPress={() =>
              navegacao.navigate('IngredienteMovimentacoes', {
                ingrediente_id: ingrediente.id,
                ingrediente_nome: ingrediente.nome,
              })
            }
          >
            <Card style={styles.card}>
              <View style={styles.linhaTopo}>
                <Text style={styles.nome}>{ingrediente.nome}</Text>
                {ingrediente.localizacao ? <Badge label={ingrediente.localizacao} /> : null}
              </View>

              <View style={styles.barraFundo}>
                <View
                  style={[
                    styles.barraPreenchida,
                    { width: `${proporcao * 100}%`, backgroundColor: abaixoDoMinimo ? colors.dangerText : colors.accent },
                  ]}
                />
              </View>

              <View style={styles.linhaTopo}>
                <Text style={styles.detalhe}>
                  {ingrediente.estoque_atual} / {ingrediente.estoque_ideal} {ingrediente.unidade_medida}
                </Text>
                {abaixoDoMinimo && <Badge label="Estoque baixo" tone="perigo" />}
              </View>
            </Card>
          </Pressable>
        );
      })}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  titulo: { fontSize: typography.sizeTitle, fontWeight: typography.weightEmphasis, color: colors.textPrimary, marginBottom: spacing.md },
  busca: {
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.button,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    color: colors.textPrimary,
    fontSize: typography.sizeBody,
    marginBottom: spacing.md,
  },
  card: { marginBottom: spacing.sm, gap: spacing.xs },
  linhaTopo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  nome: { fontSize: typography.sizeBody, fontWeight: typography.weightEmphasis, color: colors.textPrimary },
  detalhe: { fontSize: typography.sizeLabel, color: colors.textSecondary },
  barraFundo: { height: 6, borderRadius: 3, backgroundColor: colors.bgMuted, overflow: 'hidden' },
  barraPreenchida: { height: 6, borderRadius: 3 },
});
