import { NavigationContainer } from '@react-navigation/native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useSessaoUnidade } from './src/hooks/useSessaoUnidade';
import { BottomTabs } from './src/navigation/BottomTabs';
import LoginScreen from './src/screens/Login';
import { useUnidadeStore } from './src/store/useUnidadeStore';
import { colors } from './src/theme/tokens';

const queryClient = new QueryClient();

function Raiz() {
  useSessaoUnidade();
  const autenticado = useUnidadeStore((estado) => estado.autenticado);
  const carregando = useUnidadeStore((estado) => estado.carregando);

  if (carregando) {
    return (
      <View style={styles.carregando}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  return autenticado ? <BottomTabs /> : <LoginScreen />;
}

const styles = StyleSheet.create({
  carregando: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bgBase },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <NavigationContainer>
          <Raiz />
        </NavigationContainer>
        <StatusBar style="auto" />
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}
