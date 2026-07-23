// Tokens usados: bgBase, bgSurface (campos e lista de seleção), accent (chip selecionado), border, dangerText (custo).
// Ação primária: CTA fixo no rodapé "Registrar perda".
import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { ScreenContainer } from '../../components/ScreenContainer';
import { useRegistrarDesperdicio } from '../../hooks/useDesperdicio';
import { useIngredientes } from '../../hooks/useIngredientes';
import { useUnidadeStore } from '../../store/useUnidadeStore';
import type { TipoDesperdicio } from '../../types/database';
import { colors, radius, spacing, typography } from '../../theme/tokens';

const TIPOS: { valor: TipoDesperdicio; label: string }[] = [
  { valor: 'limpeza', label: 'Limpeza' },
  { valor: 'preparo', label: 'Preparo' },
  { valor: 'coccao', label: 'Cocção' },
  { valor: 'validade', label: 'Validade' },
  { valor: 'operacional', label: 'Operacional' },
];

export default function NovoRegistroDesperdicio() {
  const navegacao = useNavigation();
  const unidade_id = useUnidadeStore((estado) => estado.unidade_id);
  const { data: ingredientes } = useIngredientes(unidade_id);
  const registrar = useRegistrarDesperdicio();

  const [ingredienteId, setIngredienteId] = useState<string | null>(null);
  const [tipo, setTipo] = useState<TipoDesperdicio>('operacional');
  const [quantidade, setQuantidade] = useState('');
  const [selecionandoIngrediente, setSelecionandoIngrediente] = useState(false);

  const ingredienteSelecionado = ingredientes?.find((i) => i.id === ingredienteId);
  const custoEstimado = (Number(quantidade) || 0) * (ingredienteSelecionado?.custo_medio ?? 0);

  async function registrarPerda() {
    if (!unidade_id || !ingredienteId || !quantidade) return;
    await registrar.mutateAsync({
      unidade_id,
      ingrediente_id: ingredienteId,
      tipo,
      quantidade: Number(quantidade),
      custo_unitario: ingredienteSelecionado?.custo_medio ?? 0,
    });
    navegacao.goBack();
  }

  return (
    <ScreenContainer
      footer={
        <Button
          label="Registrar perda"
          onPress={registrarPerda}
          carregando={registrar.isPending}
          disabled={!ingredienteId || !quantidade}
        />
      }
    >
      <Text style={styles.titulo}>Novo registro de desperdício</Text>

      <Text style={styles.label}>Ingrediente</Text>
      <Pressable onPress={() => setSelecionandoIngrediente((atual) => !atual)}>
        <View style={styles.seletor}>
          <Text style={styles.seletorTexto}>{ingredienteSelecionado?.nome ?? 'Selecionar ingrediente'}</Text>
        </View>
      </Pressable>

      {selecionandoIngrediente && (
        <Card variant="muted" style={styles.listaSelecao}>
          {(ingredientes ?? []).map((ingrediente) => (
            <Pressable
              key={ingrediente.id}
              style={styles.opcaoIngrediente}
              onPress={() => {
                setIngredienteId(ingrediente.id);
                setSelecionandoIngrediente(false);
              }}
            >
              <Text style={styles.seletorTexto}>{ingrediente.nome}</Text>
            </Pressable>
          ))}
        </Card>
      )}

      <Text style={styles.label}>Tipo</Text>
      <View style={styles.chips}>
        {TIPOS.map((item) => (
          <Pressable key={item.valor} onPress={() => setTipo(item.valor)}>
            <Badge label={item.label} tone={tipo === item.valor ? 'perigo' : 'neutro'} />
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Quantidade ({ingredienteSelecionado?.unidade_medida ?? 'un'})</Text>
      <TextInput style={styles.input} value={quantidade} onChangeText={setQuantidade} keyboardType="decimal-pad" />

      {ingredienteSelecionado && (
        <Text style={styles.custoEstimado}>
          Custo estimado: {custoEstimado.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
        </Text>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  titulo: { fontSize: typography.sizeTitle, fontWeight: typography.weightEmphasis, color: colors.textPrimary, marginBottom: spacing.md },
  label: { fontSize: typography.sizeLabel, color: colors.textSecondary, textTransform: 'uppercase', marginBottom: 4, marginTop: spacing.sm },
  seletor: {
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.button,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
  },
  seletorTexto: { color: colors.textPrimary, fontSize: typography.sizeBody },
  listaSelecao: { marginTop: spacing.xs, gap: spacing.xs },
  opcaoIngrediente: { paddingVertical: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  input: {
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.button,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    color: colors.textPrimary,
  },
  custoEstimado: { fontSize: typography.sizeLabel, color: colors.dangerText, marginTop: spacing.sm },
});
