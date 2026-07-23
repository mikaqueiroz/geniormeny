import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '../theme/tokens';
import { Button } from './Button';

interface EstadoErroProps {
  mensagem?: string;
  aoTentarNovamente?: () => void;
}

export function EstadoErro({ mensagem, aoTentarNovamente }: EstadoErroProps) {
  return (
    <View style={styles.base}>
      <Text style={styles.titulo}>Não foi possível carregar os dados</Text>
      <Text style={styles.mensagem}>{mensagem ?? 'Verifique sua conexão e tente novamente.'}</Text>
      {aoTentarNovamente ? (
        <Button label="Tentar novamente" onPress={aoTentarNovamente} variant="secundario" />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: colors.dangerBg,
    borderRadius: radius.card,
    padding: spacing.md,
    gap: spacing.sm,
  },
  titulo: {
    fontSize: typography.sizeBody,
    fontWeight: typography.weightEmphasis,
    color: colors.dangerText,
  },
  mensagem: { fontSize: typography.sizeLabel, color: colors.dangerText },
});
