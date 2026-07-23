import { createNativeStackNavigator } from '@react-navigation/native-stack';
import CardapioLista from '../screens/Cardapio/CardapioLista';
import FichaTecnicaTela from '../screens/Cardapio/FichaTecnicaTela';
import ProdutoDetalhe from '../screens/Cardapio/ProdutoDetalhe';
import { colors } from '../theme/tokens';
import type { CardapioStackParamList } from './types';

const Stack = createNativeStackNavigator<CardapioStackParamList>();

export function CardapioStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.bgSurface },
        headerTintColor: colors.textPrimary,
        contentStyle: { backgroundColor: colors.bgBase },
      }}
    >
      <Stack.Screen name="CardapioLista" component={CardapioLista} options={{ title: 'Cardápio' }} />
      <Stack.Screen name="ProdutoDetalhe" component={ProdutoDetalhe} options={{ title: 'Item do cardápio' }} />
      <Stack.Screen name="FichaTecnicaTela" component={FichaTecnicaTela} options={{ title: 'Ficha técnica' }} />
    </Stack.Navigator>
  );
}
