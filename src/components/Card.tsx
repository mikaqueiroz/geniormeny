import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, radius, spacing } from '../theme/tokens';

interface CardProps {
  children: ReactNode;
  variant?: 'surface' | 'muted';
  style?: StyleProp<ViewStyle>;
}

export function Card({ children, variant = 'surface', style }: CardProps) {
  return (
    <View
      style={[
        styles.base,
        { backgroundColor: variant === 'surface' ? colors.bgSurface : colors.bgMuted },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
});
