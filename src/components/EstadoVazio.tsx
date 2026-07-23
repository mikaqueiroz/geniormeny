import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '../theme/tokens';

interface EstadoVazioProps {
  titulo: string;
  descricao?: string;
}

export function EstadoVazio({ titulo, descricao }: EstadoVazioProps) {
  return (
    <View style={styles.base}>
      <Text style={styles.titulo}>{titulo}</Text>
      {descricao ? <Text style={styles.descricao}>{descricao}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  base: { paddingVertical: spacing.xl, alignItems: 'center', gap: 4 },
  titulo: {
    fontSize: typography.sizeBody,
    fontWeight: typography.weightEmphasis,
    color: colors.textPrimary,
  },
  descricao: {
    fontSize: typography.sizeLabel,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
