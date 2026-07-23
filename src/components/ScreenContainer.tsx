import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing } from '../theme/tokens';

interface ScreenContainerProps {
  children: ReactNode;
  scroll?: boolean;
  footer?: ReactNode;
}

export function ScreenContainer({ children, scroll = true, footer }: ScreenContainerProps) {
  const Conteudo = scroll ? ScrollView : View;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <Conteudo
        style={styles.flex}
        contentContainerStyle={scroll ? styles.scrollContent : styles.staticContent}
      >
        {children}
      </Conteudo>
      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.bgBase },
  flex: { flex: 1 },
  scrollContent: { padding: spacing.md, paddingBottom: spacing.xl },
  staticContent: { flex: 1, padding: spacing.md },
  footer: {
    padding: spacing.md,
    backgroundColor: colors.bgSurface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
