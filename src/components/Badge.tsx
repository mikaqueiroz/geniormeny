import { StyleSheet, Text, View } from 'react-native';
import { colors, typography } from '../theme/tokens';

interface BadgeProps {
  label: string;
  tone?: 'neutro' | 'perigo';
}

export function Badge({ label, tone = 'neutro' }: BadgeProps) {
  const corFundo = tone === 'perigo' ? colors.dangerBg : colors.bgMuted;
  const corTexto = tone === 'perigo' ? colors.dangerText : colors.textSecondary;

  return (
    <View style={[styles.base, { backgroundColor: corFundo }]}>
      <Text style={[styles.texto, { color: corTexto }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  texto: {
    fontSize: typography.sizeLabel,
    fontWeight: typography.weightEmphasis,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
});
