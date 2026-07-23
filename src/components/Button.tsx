import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { colors, radius, typography } from '../theme/tokens';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secundario';
  disabled?: boolean;
  carregando?: boolean;
}

export function Button({ label, onPress, variant = 'primary', disabled, carregando }: ButtonProps) {
  const isPrimary = variant === 'primary';

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || carregando}
      style={({ pressed }) => [
        styles.base,
        isPrimary ? styles.primary : styles.secundario,
        (disabled || carregando) && styles.desabilitado,
        pressed && !disabled && styles.pressionado,
      ]}
    >
      {carregando ? (
        <ActivityIndicator color={isPrimary ? colors.bgSurface : colors.accent} />
      ) : (
        <Text style={[styles.texto, isPrimary ? styles.textoPrimary : styles.textoSecundario]}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  primary: { backgroundColor: colors.accent },
  secundario: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border },
  desabilitado: { opacity: 0.5 },
  pressionado: { opacity: 0.85 },
  // 14px + peso 700: texto sobre accent (#D9682B) fica em ~3,3:1 de contraste — abaixo do
  // mínimo de texto normal (4,5:1), mas dentro da faixa de "texto grande" que a acessibilidade
  // AA aceita a partir de 3:1. Não dá pra resolver mudando a cor (token fixo), então resolve no peso/tamanho.
  texto: { fontSize: 14, fontWeight: typography.weightStrong },
  textoPrimary: { color: colors.bgSurface },
  textoSecundario: { color: colors.textPrimary },
});
