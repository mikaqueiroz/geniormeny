// Tokens usados: bgBase (fundo), bgSurface (campos), accent (CTA "Entrar"), border, dangerBg/dangerText (erro de login).
// Ação primária da tela: CTA fixo no rodapé "Entrar".
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Button } from '../components/Button';
import { EstadoErro } from '../components/EstadoErro';
import { ScreenContainer } from '../components/ScreenContainer';
import { supabase } from '../lib/supabase';
import { colors, radius, spacing, typography } from '../theme/tokens';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function entrar() {
    setCarregando(true);
    setErro(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
    setCarregando(false);
    if (error) setErro(error.message);
    // Sucesso: o listener onAuthStateChange em useSessaoUnidade assume a partir daqui.
  }

  return (
    <ScreenContainer footer={<Button label="Entrar" onPress={entrar} carregando={carregando} disabled={!email || !senha} />}>
      <Text style={styles.titulo}>Geniormeny</Text>
      <Text style={styles.subtitulo}>Entre com sua conta para continuar</Text>

      {erro ? <EstadoErro mensagem={erro} /> : null}

      <Text style={styles.label}>E-mail</Text>
      <TextInput
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        placeholder="voce@empresa.com"
        placeholderTextColor={colors.textSecondary}
      />

      <Text style={styles.label}>Senha</Text>
      <TextInput
        style={styles.input}
        value={senha}
        onChangeText={setSenha}
        secureTextEntry
        placeholder="••••••••"
        placeholderTextColor={colors.textSecondary}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  titulo: { fontSize: typography.sizeTitle, fontWeight: typography.weightEmphasis, color: colors.textPrimary },
  subtitulo: { fontSize: typography.sizeLabel, color: colors.textSecondary, marginBottom: spacing.lg },
  label: { fontSize: typography.sizeLabel, color: colors.textSecondary, textTransform: 'uppercase', marginBottom: 4, marginTop: spacing.sm },
  input: {
    backgroundColor: colors.bgSurface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.button,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    color: colors.textPrimary,
    fontSize: typography.sizeBody,
  },
});
