// Tokens usados: bgBase, bgSurface (cards), accent (CTA "Novo fornecedor"), border.
// Ação primária: CTA fixo no rodapé "Novo fornecedor".
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { EstadoErro } from '../../components/EstadoErro';
import { EstadoVazio } from '../../components/EstadoVazio';
import { ScreenContainer } from '../../components/ScreenContainer';
import { Skeleton } from '../../components/Skeleton';
import { useFornecedores } from '../../hooks/useFornecedores';
import { useUnidadeStore } from '../../store/useUnidadeStore';
import type { MaisStackParamList } from '../../navigation/types';
import { colors, spacing, typography } from '../../theme/tokens';

type Navegacao = NativeStackNavigationProp<MaisStackParamList, 'FornecedoresLista'>;

export default function FornecedoresLista() {
  const navegacao = useNavigation<Navegacao>();
  const unidade_id = useUnidadeStore((estado) => estado.unidade_id);
  const { data: fornecedores, isLoading, isError, error, refetch } = useFornecedores(unidade_id);

  return (
    <ScreenContainer
      footer={<Button label="Novo fornecedor" onPress={() => navegacao.navigate('FornecedorDetalhe', {})} />}
    >
      <Text style={styles.titulo}>Fornecedores</Text>

      {isLoading && <Skeleton linhas={4} alturaLinha={64} />}
      {isError && <EstadoErro mensagem={(error as Error)?.message} aoTentarNovamente={() => refetch()} />}
      {!isLoading && !isError && (fornecedores ?? []).length === 0 && (
        <EstadoVazio titulo="Nenhum fornecedor cadastrado" />
      )}

      {(fornecedores ?? []).map((fornecedor) => (
        <Pressable
          key={fornecedor.id}
          onPress={() => navegacao.navigate('FornecedorDetalhe', { fornecedor_id: fornecedor.id })}
        >
          <Card style={styles.card}>
            <Text style={styles.nome}>{fornecedor.nome}</Text>
            <Text style={styles.detalhe}>
              {fornecedor.contato_nome ?? 'Sem contato'} · Prazo de entrega: {fornecedor.prazo_entrega_dias}d
            </Text>
          </Card>
        </Pressable>
      ))}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  titulo: { fontSize: typography.sizeTitle, fontWeight: typography.weightEmphasis, color: colors.textPrimary, marginBottom: spacing.md },
  card: { marginBottom: spacing.sm, gap: 4 },
  nome: { fontSize: typography.sizeBody, fontWeight: typography.weightEmphasis, color: colors.textPrimary },
  detalhe: { fontSize: typography.sizeLabel, color: colors.textSecondary },
});
