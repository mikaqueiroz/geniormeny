import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import InicioScreen from '../screens/Inicio';
import { CardapioStack } from './CardapioStack';
import { ComprasStack } from './ComprasStack';
import { EstoqueStack } from './EstoqueStack';
import { MaisStack } from './MaisStack';
import { colors } from '../theme/tokens';

export type BottomTabParamList = {
  Inicio: undefined;
  Cardapio: undefined;
  Estoque: undefined;
  Compras: undefined;
  Mais: undefined;
};

const Tab = createBottomTabNavigator<BottomTabParamList>();

export function BottomTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.bgSurface,
          borderTopColor: colors.border,
        },
      }}
    >
      <Tab.Screen name="Inicio" component={InicioScreen} options={{ title: 'Início' }} />
      <Tab.Screen name="Cardapio" component={CardapioStack} options={{ title: 'Cardápio', headerShown: false }} />
      <Tab.Screen name="Estoque" component={EstoqueStack} options={{ title: 'Estoque', headerShown: false }} />
      <Tab.Screen name="Compras" component={ComprasStack} options={{ title: 'Compras', headerShown: false }} />
      <Tab.Screen name="Mais" component={MaisStack} options={{ title: 'Mais', headerShown: false }} />
    </Tab.Navigator>
  );
}
