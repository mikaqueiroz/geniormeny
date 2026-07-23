import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '../theme/tokens';

interface KpiCardProps {
  label: string;
  valor: string;
  destaque?: boolean;
}

export function KpiCard({ label, valor, destaque }: KpiCardProps) {
  return (
    <View style={styles.base}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.valor, destaque && styles.valorDestaque]}>{valor}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    flexBasis: '48%',
    backgroundColor: colors.bgMuted,
    borderRadius: radius.card,
    padding: spacing.md,
    gap: 4,
  },
  label: {
    fontSize: typography.sizeLabel,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  valor: {
    fontSize: 20,
    fontWeight: typography.weightEmphasis,
    color: colors.textPrimary,
  },
  valorDestaque: { color: colors.accent, fontWeight: typography.weightStrong },
});
