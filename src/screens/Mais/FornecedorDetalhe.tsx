// Tokens usados: bgBase, bgSurface (campos), accent (CTA salvar), border. Ação primária: CTA fixo "Salvar fornecedor".
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Button } from '../../components/Button';
import { EstadoErro } from '../../components/EstadoErro';
import { ScreenContainer } from '../../components/ScreenContainer';
import { Skeleton } from '../../components/Skeleton';
import { useFornecedor, useSalvarFornecedor } from '../../hooks/useFornecedores';
import { useUnidadeStore } from '../../store/useUnidadeStore';
import type { MaisStackParamList } from '../../navigation/types';
import { colors, radius, spacing, typography } from '../../theme/tokens';

type Rota = RouteProp<MaisStackParamList, 'FornecedorDetalhe'>;

export default function FornecedorDetalhe() {
  const navegacao = useNavigation();
  const rota = useRoute<Rota>();
  const unidade_id = useUnidadeStore((estado) => estado.unidade_id);
  const [fornecedorId, setFornecedorId] = useState(rota.params?.fornecedor_id);

  const { data: fornecedor, isLoading, isError, error, refetch } = useFornecedor(fornecedorId);
  const salvar = useSalvarFornecedor();

  const [nome, setNome] = useState('');
  const [contatoNome, setContatoNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [email, setEmail] = useState('');
  const [prazoEntrega, setPrazoEntrega] = useState('1');
  const [pedidoMinimo, setPedidoMinimo] = useState('0');
  const [condicoesComerciais, setCondicoesComerciais] = useState('');

  useEffect(() => {
    if (fornecedor) {
      setNome(fornecedor.nome);
      setContatoNome(fornecedor.contato_nome ?? '');
      setTelefone(fornecedor.telefone ?? '');
      setEmail(fornecedor.email ?? '');
      setPrazoEntrega(String(fornecedor.prazo_entrega_dias));
      setPedidoMinimo(String(fornecedor.pedido_minimo));
      setCondicoesComerciais(fornecedor.condicoes_comerciais ?? '');
    }
  }, [fornecedor]);

  if (fornecedorId && isLoading) return <ScreenContainer><Skeleton linhas={5} /></ScreenContainer>;
  if (fornecedorId && isError)
    return (
      <ScreenContainer>
        <EstadoErro mensagem={(error as Error)?.message} aoTentarNovamente={() => refetch()} />
      </ScreenContainer>
    );

  async function salvarFornecedor() {
    if (!unidade_id) return;
    const resultado = await salvar.mutateAsync({
      id: fornecedorId,
      unidade_id,
      nome,
      cnpj: fornecedor?.cnpj ?? null,
      contato_nome: contatoNome || null,
      telefone: telefone || null,
      email: email || null,
      prazo_entrega_dias: Number(prazoEntrega) || 1,
      pedido_minimo: Number(pedidoMinimo) || 0,
      condicoes_comerciais: condicoesComerciais || null,
    });
    setFornecedorId(resultado.id);
    navegacao.goBack();
  }

  return (
    <ScreenContainer
      footer={<Button label="Salvar fornecedor" onPress={salvarFornecedor} carregando={salvar.isPending} disabled={!nome} />}
    >
      <Text style={styles.titulo}>{fornecedorId ? 'Editar fornecedor' : 'Novo fornecedor'}</Text>

      <Text style={styles.label}>Nome</Text>
      <TextInput style={styles.input} value={nome} onChangeText={setNome} />

      <Text style={styles.label}>Contato</Text>
      <TextInput style={styles.input} value={contatoNome} onChangeText={setContatoNome} />

      <View style={styles.linhaDupla}>
        <View style={styles.campoMetade}>
          <Text style={styles.label}>Telefone</Text>
          <TextInput style={styles.input} value={telefone} onChangeText={setTelefone} keyboardType="phone-pad" />
        </View>
        <View style={styles.campoMetade}>
          <Text style={styles.label}>E-mail</Text>
          <TextInput style={styles.input} value={email} onChangeText={setEmail} keyboardType="email-address" />
        </View>
      </View>

      <View style={styles.linhaDupla}>
        <View style={styles.campoMetade}>
          <Text style={styles.label}>Prazo de entrega (dias)</Text>
          <TextInput style={styles.input} value={prazoEntrega} onChangeText={setPrazoEntrega} keyboardType="number-pad" />
        </View>
        <View style={styles.campoMetade}>
          <Text style={styles.label}>Pedido mínimo</Text>
          <TextInput style={styles.input} value={pedidoMinimo} onChangeText={setPedidoMinimo} keyboardType="decimal-pad" />
        </View>
      </View>

      <Text style={styles.label}>Condições comerciais</Text>
      <TextInput
        style={[styles.input, styles.inputMultilinha]}
        value={condicoesComerciais}
        onChangeText={setCondicoesComerciais}
        multiline
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  titulo: { fontSize: typography.sizeTitle, fontWeight: typography.weightEmphasis, color: colors.textPrimary, marginBottom: spacing.md },
  label: { fontSize: typography.sizeLabel, color: colors.textSecondary, textTransform: 'uppercase', marginBottom: 4, marginTop: spacing.sm },
  input: {
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.button,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    color: colors.textPrimary,
  },
  inputMultilinha: { minHeight: 70, textAlignVertical: 'top' },
  linhaDupla: { flexDirection: 'row', gap: spacing.sm },
  campoMetade: { flex: 1 },
});
