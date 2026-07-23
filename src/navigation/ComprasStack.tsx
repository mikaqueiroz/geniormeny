import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ComprasLista from '../screens/Compras/ComprasLista';
import PedidoDetalhe from '../screens/Compras/PedidoDetalhe';
import { colors } from '../theme/tokens';
import type { ComprasStackParamList } from './types';

const Stack = createNativeStackNavigator<ComprasStackParamList>();

export function ComprasStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.bgSurface },
        headerTintColor: colors.textPrimary,
        contentStyle: { backgroundColor: colors.bgBase },
      }}
    >
      <Stack.Screen name="ComprasLista" component={ComprasLista} options={{ title: 'Compras' }} />
      <Stack.Screen name="PedidoDetalhe" component={PedidoDetalhe} options={{ title: 'Pedido de compra' }} />
    </Stack.Navigator>
  );
}
