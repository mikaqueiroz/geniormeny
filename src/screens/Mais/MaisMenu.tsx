// Tokens usados: bgBase, bgSurface (itens do menu), accent (badge de alertas), border, textPrimary/textSecondary.
// Tela de navegação pura — sem CTA fixo; cada linha é uma ação de mesmo peso.
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { ScreenContainer } from '../../components/ScreenContainer';
import { useAlertas } from '../../hooks/useAlertas';
import { supabase } from '../../lib/supabase';
import { useUnidadeStore } from '../../store/useUnidadeStore';
import type { MaisStackParamList } from '../../navigation/types';
import { colors, spacing, typography } from '../../theme/tokens';

type Navegacao = NativeStackNavigationProp<MaisStackParamList, 'MaisMenu'>;

const ITENS: { destino: keyof MaisStackParamList; titulo: string; descricao: string }[] = [
  { destino: 'AlertasTela', titulo: 'Alertas', descricao: 'Estoque baixo, validade e variações de preço' },
  { destino: 'NovaVenda', titulo: 'Registrar venda', descricao: 'Baixa automática de estoque por venda' },
  { destino: 'IngredientesLista', titulo: 'Ingredientes', descricao: 'Cadastro, estoque e fornecedores vinculados' },
  { destino: 'FornecedoresLista', titulo: 'Fornecedores', descricao: 'Contatos, prazos e condições comerciais' },
  { destino: 'DesperdicioLista', titulo: 'Desperdício', descricao: 'Registro de perdas e custo associado' },
  { destino: 'MenuEngineeringTela', titulo: 'Menu Engineering', descricao: 'Classificação mensal do cardápio' },
];

export default function MaisMenu() {
  const navegacao = useNavigation<Navegacao>();
  const unidade_id = useUnidadeStore((estado) => estado.unidade_id);
  const { data: alertasNaoLidos } = useAlertas(unidade_id, true);

  return (
    <ScreenContainer>
      <Text style={styles.titulo}>Mais</Text>

      {ITENS.map((item) => (
        <Pressable key={item.destino} onPress={() => navegacao.navigate(item.destino as never)}>
          <Card style={styles.card}>
            <View style={styles.linha}>
              <Text style={styles.itemTitulo}>{item.titulo}</Text>
              {item.destino === 'AlertasTela' && (alertasNaoLidos?.length ?? 0) > 0 && (
                <Badge label={String(alertasNaoLidos!.length)} tone="perigo" />
              )}
            </View>
            <Text style={styles.itemDescricao}>{item.descricao}</Text>
          </Card>
        </Pressable>
      ))}

      <Button label="Sair" variant="secundario" onPress={() => supabase.auth.signOut()} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  titulo: { fontSize: typography.sizeTitle, fontWeight: typography.weightEmphasis, color: colors.textPrimary, marginBottom: spacing.md },
  card: { marginBottom: spacing.sm, gap: 4 },
  linha: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  itemTitulo: { fontSize: typography.sizeBody, fontWeight: typography.weightEmphasis, color: colors.textPrimary },
  itemDescricao: { fontSize: typography.sizeLabel, color: colors.textSecondary },
});
