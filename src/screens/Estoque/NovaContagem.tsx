// Tokens usados: bgBase, bgSurface (campo), accent (CTA), border. Ação primária: CTA fixo "Salvar contagem".
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { ScreenContainer } from '../../components/ScreenContainer';
import { useRegistrarContagemInventario } from '../../hooks/useEstoque';
import { useUnidadeStore } from '../../store/useUnidadeStore';
import type { EstoqueStackParamList } from '../../navigation/types';
import { colors, radius, spacing, typography } from '../../theme/tokens';

type Rota = RouteProp<EstoqueStackParamList, 'NovaContagem'>;

export default function NovaContagem() {
  const navegacao = useNavigation();
  const rota = useRoute<Rota>();
  const { ingrediente_id, ingrediente_nome, estoque_atual } = rota.params;
  const unidade_id = useUnidadeStore((estado) => estado.unidade_id);
  const registrar = useRegistrarContagemInventario();

  const [quantidadeContada, setQuantidadeContada] = useState(String(estoque_atual));

  const diferenca = (Number(quantidadeContada) || 0) - estoque_atual;

  async function salvar() {
    if (!unidade_id) return;
    await registrar.mutateAsync({
      unidade_id,
      ingrediente_id,
      quantidade_contada: Number(quantidadeContada) || 0,
    });
    navegacao.goBack();
  }

  return (
    <ScreenContainer footer={<Button label="Salvar contagem" onPress={salvar} carregando={registrar.isPending} />}>
      <Text style={styles.titulo}>Nova contagem</Text>
      <Text style={styles.subtitulo}>{ingrediente_nome}</Text>

      <Card style={styles.card}>
        <Text style={styles.label}>Estoque no sistema</Text>
        <Text style={styles.valorSistema}>{estoque_atual}</Text>

        <Text style={[styles.label, { marginTop: spacing.md }]}>Quantidade contada</Text>
        <TextInput
          style={styles.input}
          value={quantidadeContada}
          onChangeText={setQuantidadeContada}
          keyboardType="decimal-pad"
        />

        <View style={styles.linhaDiferenca}>
          <Text style={styles.label}>Diferença</Text>
          <Text style={[styles.diferenca, diferenca < 0 && styles.diferencaNegativa]}>
            {diferenca > 0 ? '+' : ''}
            {diferenca.toFixed(2)}
          </Text>
        </View>
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  titulo: { fontSize: typography.sizeTitle, fontWeight: typography.weightEmphasis, color: colors.textPrimary },
  subtitulo: { fontSize: typography.sizeLabel, color: colors.textSecondary, marginBottom: spacing.md },
  card: { gap: spacing.xs },
  label: { fontSize: typography.sizeLabel, color: colors.textSecondary, textTransform: 'uppercase' },
  valorSistema: { fontSize: 20, fontWeight: typography.weightEmphasis, color: colors.textPrimary },
  input: {
    backgroundColor: colors.bgBase,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.button,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    color: colors.textPrimary,
    fontSize: typography.sizeBody,
  },
  linhaDiferenca: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.md },
  diferenca: { fontSize: typography.sizeBody, fontWeight: typography.weightEmphasis, color: colors.accent },
  diferencaNegativa: { color: colors.dangerText },
});
