import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '../theme/tokens';

interface SkeletonProps {
  linhas?: number;
  alturaLinha?: number;
}

export function Skeleton({ linhas = 3, alturaLinha = 64 }: SkeletonProps) {
  const opacidade = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    const animacao = Animated.loop(
      Animated.sequence([
        Animated.timing(opacidade, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacidade, { toValue: 0.5, duration: 700, useNativeDriver: true }),
      ])
    );
    animacao.start();
    return () => animacao.stop();
  }, [opacidade]);

  return (
    <View style={styles.container}>
      {Array.from({ length: linhas }).map((_, indice) => (
        <Animated.View
          key={indice}
          style={[styles.linha, { height: alturaLinha, opacity: opacidade }]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  linha: { backgroundColor: colors.bgMuted, borderRadius: radius.card },
});
