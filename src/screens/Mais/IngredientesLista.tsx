// Tokens usados: bgBase, bgSurface (cards), accent (CTA "Novo ingrediente"), border.
// Ação primária: CTA fixo no rodapé "Novo ingrediente".
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput } from 'react-native';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { EstadoErro } from '../../components/EstadoErro';
import { EstadoVazio } from '../../components/EstadoVazio';
import { ScreenContainer } from '../../components/ScreenContainer';
import { Skeleton } from '../../components/Skeleton';
import { useIngredientes } from '../../hooks/useIngredientes';
import { useUnidadeStore } from '../../store/useUnidadeStore';
import type { MaisStackParamList } from '../../navigation/types';
import { colors, radius, spacing, typography } from '../../theme/tokens';

type Navegacao = NativeStackNavigationProp<MaisStackParamList, 'IngredientesLista'>;

export default function IngredientesLista() {
  const navegacao = useNavigation<Navegacao>();
  const unidade_id = useUnidadeStore((estado) => estado.unidade_id);
  const [busca, setBusca] = useState('');

  const { data: ingredientes, isLoading, isError, error, refetch } = useIngredientes(unidade_id);

  const filtrados = useMemo(
    () => (ingredientes ?? []).filter((i) => i.nome.toLowerCase().includes(busca.toLowerCase())),
    [ingredientes, busca]
  );

  return (
    <ScreenContainer
      footer={<Button label="Novo ingrediente" onPress={() => navegacao.navigate('IngredienteDetalhe', {})} />}
    >
      <Text style={styles.titulo}>Ingredientes</Text>

      <TextInput
        placeholder="Buscar ingrediente"
        placeholderTextColor={colors.textSecondary}
        value={busca}
        onChangeText={setBusca}
        style={styles.busca}
      />

      {isLoading && <Skeleton linhas={5} alturaLinha={64} />}
      {isError && <EstadoErro mensagem={(error as Error)?.message} aoTentarNovamente={() => refetch()} />}
      {!isLoading && !isError && filtrados.length === 0 && (
        <EstadoVazio titulo="Nenhum ingrediente cadastrado" />
      )}

      {filtrados.map((ingrediente) => (
        <Pressable
          key={ingrediente.id}
          onPress={() => navegacao.navigate('IngredienteDetalhe', { ingrediente_id: ingrediente.id })}
        >
          <Card style={styles.card}>
            <Text style={styles.nome}>{ingrediente.nome}</Text>
            <Text style={styles.detalhe}>
              {ingrediente.categoria ?? 'Sem categoria'} · Custo médio:{' '}
              {ingrediente.custo_medio.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}/
              {ingrediente.unidade_medida}
            </Text>
            {ingrediente.sku ? <Badge label={`SKU ${ingrediente.sku}`} /> : null}
          </Card>
        </Pressable>
      ))}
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
    marginBottom: spacing.md,
  },
  card: { marginBottom: spacing.sm, gap: 4 },
  nome: { fontSize: typography.sizeBody, fontWeight: typography.weightEmphasis, color: colors.textPrimary },
  detalhe: { fontSize: typography.sizeLabel, color: colors.textSecondary },
});
