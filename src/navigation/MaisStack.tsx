import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AlertasTela from '../screens/Mais/AlertasTela';
import DesperdicioLista from '../screens/Mais/DesperdicioLista';
import FornecedorDetalhe from '../screens/Mais/FornecedorDetalhe';
import FornecedoresLista from '../screens/Mais/FornecedoresLista';
import IngredienteDetalhe from '../screens/Mais/IngredienteDetalhe';
import IngredientesLista from '../screens/Mais/IngredientesLista';
import MaisMenu from '../screens/Mais/MaisMenu';
import MenuEngineeringTela from '../screens/Mais/MenuEngineeringTela';
import NovaVenda from '../screens/Mais/NovaVenda';
import NovoRegistroDesperdicio from '../screens/Mais/NovoRegistroDesperdicio';
import { colors } from '../theme/tokens';
import type { MaisStackParamList } from './types';

const Stack = createNativeStackNavigator<MaisStackParamList>();

export function MaisStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.bgSurface },
        headerTintColor: colors.textPrimary,
        contentStyle: { backgroundColor: colors.bgBase },
      }}
    >
      <Stack.Screen name="MaisMenu" component={MaisMenu} options={{ title: 'Mais' }} />
      <Stack.Screen name="AlertasTela" component={AlertasTela} options={{ title: 'Alertas' }} />
      <Stack.Screen name="IngredientesLista" component={IngredientesLista} options={{ title: 'Ingredientes' }} />
      <Stack.Screen name="IngredienteDetalhe" component={IngredienteDetalhe} options={{ title: 'Ingrediente' }} />
      <Stack.Screen name="FornecedoresLista" component={FornecedoresLista} options={{ title: 'Fornecedores' }} />
      <Stack.Screen name="FornecedorDetalhe" component={FornecedorDetalhe} options={{ title: 'Fornecedor' }} />
      <Stack.Screen name="NovaVenda" component={NovaVenda} options={{ title: 'Nova venda' }} />
      <Stack.Screen name="DesperdicioLista" component={DesperdicioLista} options={{ title: 'Desperdício' }} />
      <Stack.Screen
        name="NovoRegistroDesperdicio"
        component={NovoRegistroDesperdicio}
        options={{ title: 'Novo registro' }}
      />
      <Stack.Screen
        name="MenuEngineeringTela"
        component={MenuEngineeringTela}
        options={{ title: 'Menu Engineering' }}
      />
    </Stack.Navigator>
  );
}
