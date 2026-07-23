import { createNativeStackNavigator } from '@react-navigation/native-stack';
import EstoqueLista from '../screens/Estoque/EstoqueLista';
import IngredienteMovimentacoes from '../screens/Estoque/IngredienteMovimentacoes';
import NovaContagem from '../screens/Estoque/NovaContagem';
import { colors } from '../theme/tokens';
import type { EstoqueStackParamList } from './types';

const Stack = createNativeStackNavigator<EstoqueStackParamList>();

export function EstoqueStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.bgSurface },
        headerTintColor: colors.textPrimary,
        contentStyle: { backgroundColor: colors.bgBase },
      }}
    >
      <Stack.Screen name="EstoqueLista" component={EstoqueLista} options={{ title: 'Estoque' }} />
      <Stack.Screen
        name="IngredienteMovimentacoes"
        component={IngredienteMovimentacoes}
        options={{ title: 'Movimentações' }}
      />
      <Stack.Screen name="NovaContagem" component={NovaContagem} options={{ title: 'Nova contagem' }} />
    </Stack.Navigator>
  );
}
