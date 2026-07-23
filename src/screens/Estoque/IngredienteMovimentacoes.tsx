// Tokens usados: bgBase, bgSurface (linhas do histórico), accent (CTA registrar), border, textSecondary (datas/motivo).
// Ação primária: CTA fixo no rodapé "Registrar movimentação".
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { EstadoErro } from '../../components/EstadoErro';
import { EstadoVazio } from '../../components/EstadoVazio';
import { ScreenContainer } from '../../components/ScreenContainer';
import { Skeleton } from '../../components/Skeleton';
import { useIngrediente } from '../../hooks/useIngredientes';
import { useMovimentacoes, useRegistrarMovimentacao } from '../../hooks/useEstoque';
import type { EstoqueStackParamList } from '../../navigation/types';
import type { TipoMovimentacaoEstoque } from '../../types/database';
import { colors, radius, spacing, typography } from '../../theme/tokens';

type Rota = RouteProp<EstoqueStackParamList, 'IngredienteMovimentacoes'>;

const TIPOS: { valor: TipoMovimentacaoEstoque; label: string }[] = [
  { valor: 'entrada', label: 'Entrada' },
  { valor: 'ajuste', label: 'Ajuste' },
  { valor: 'perda', label: 'Perda' },
  { valor: 'transferencia', label: 'Transferência' },
];

export default function IngredienteMovimentacoes() {
  const navegacao = useNavigation();
  const rota = useRoute<Rota>();
  const { ingrediente_id, ingrediente_nome } = rota.params;

  const { data: ingrediente } = useIngrediente(ingrediente_id);
  const { data: movimentacoes, isLoading, isError, error, refetch } = useMovimentacoes(ingrediente_id);
  const registrar = useRegistrarMovimentacao();

  const [tipo, setTipo] = useState<TipoMovimentacaoEstoque>('entrada');
  const [quantidade, setQuantidade] = useState('');
  const [motivo, setMotivo] = useState('');

  async function registrarMovimentacao() {
    if (!quantidade) return;
    await registrar.mutateAsync({
      ingrediente_id,
      tipo,
      quantidade: Number(quantidade),
      motivo: motivo || null,
    });
    setQuantidade('');
    setMotivo('');
  }

  return (
    <ScreenContainer
      footer={
        <Button
          label="Registrar movimentação"
          onPress={registrarMovimentacao}
          carregando={registrar.isPending}
          disabled={!quantidade}
        />
      }
    >
      <Text style={styles.titulo}>{ingrediente_nome}</Text>
      {ingrediente ? (
        <Text style={styles.subtitulo}>
          Estoque atual: {ingrediente.estoque_atual} {ingrediente.unidade_medida} · Mínimo:{' '}
          {ingrediente.estoque_minimo} {ingrediente.unidade_medida}
        </Text>
      ) : null}

      <Button
        label="Nova contagem de inventário"
        variant="secundario"
        onPress={() =>
          (navegacao as any).navigate('NovaContagem', {
            ingrediente_id,
            ingrediente_nome,
            estoque_atual: ingrediente?.estoque_atual ?? 0,
          })
        }
      />

      <Card style={styles.formulario}>
        <Text style={styles.label}>Tipo de movimentação</Text>
        <View style={styles.chips}>
          {TIPOS.map((item) => (
            <Pressable key={item.valor} onPress={() => setTipo(item.valor)}>
              <Badge label={item.label} tone={tipo === item.valor ? 'perigo' : 'neutro'} />
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Quantidade</Text>
        <TextInput style={styles.input} value={quantidade} onChangeText={setQuantidade} keyboardType="decimal-pad" />

        <Text style={styles.label}>Motivo (opcional)</Text>
        <TextInput style={styles.input} value={motivo} onChangeText={setMotivo} />
      </Card>

      <Text style={[styles.label, { marginTop: spacing.lg }]}>Histórico</Text>

      {isLoading && <Skeleton linhas={4} alturaLinha={56} />}
      {isError && <EstadoErro mensagem={(error as Error)?.message} aoTentarNovamente={() => refetch()} />}
      {!isLoading && !isError && (movimentacoes ?? []).length === 0 && (
        <EstadoVazio titulo="Nenhuma movimentação registrada" />
      )}

      {(movimentacoes ?? []).map((movimentacao) => (
        <Card key={movimentacao.id} style={styles.itemHistorico}>
          <View style={styles.linhaTopo}>
            <Badge label={TIPOS.find((t) => t.valor === movimentacao.tipo)?.label ?? movimentacao.tipo} />
            <Text style={styles.quantidadeHistorico}>{movimentacao.quantidade}</Text>
          </View>
          {movimentacao.motivo ? <Text style={styles.motivo}>{movimentacao.motivo}</Text> : null}
          <Text style={styles.data}>{new Date(movimentacao.created_at).toLocaleString('pt-BR')}</Text>
        </Card>
      ))}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  titulo: { fontSize: typography.sizeTitle, fontWeight: typography.weightEmphasis, color: colors.textPrimary },
  subtitulo: { fontSize: typography.sizeLabel, color: colors.textSecondary, marginBottom: spacing.md },
  formulario: { marginTop: spacing.md, gap: spacing.sm },
  label: { fontSize: typography.sizeLabel, color: colors.textSecondary, textTransform: 'uppercase', marginBottom: 4 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  input: {
    backgroundColor: colors.bgBase,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.button,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    color: colors.textPrimary,
  },
  itemHistorico: { marginBottom: spacing.sm, gap: 4 },
  linhaTopo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  quantidadeHistorico: { fontSize: typography.sizeBody, fontWeight: typography.weightEmphasis, color: colors.textPrimary },
  motivo: { fontSize: typography.sizeLabel, color: colors.textSecondary },
  data: { fontSize: typography.sizeLabel, color: colors.textSecondary },
});
