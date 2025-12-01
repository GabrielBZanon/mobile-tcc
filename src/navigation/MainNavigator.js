import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { colors } from '../styles/colors';

import HomeScreen from '../screens/HomeScreen';
import ProdutosScreen from '../screens/ProdutosScreen';
import FornecedoresScreen from '../screens/FornecedoresScreen';
import MovimentacoesScreen from '../screens/MovimentacoesScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();

const MainNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.gray,
        tabBarStyle: {
          backgroundColor: colors.white,
          borderTopWidth: 1,
          borderTopColor: colors.lightGray,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
        tabBarIcon: ({ color, size, focused }) => {
          let iconName;

          switch (route.name) {
            case 'Home':
              iconName = focused ? 'dashboard' : 'dashboard';
              break;
            case 'Produtos':
              iconName = focused ? 'inventory' : 'inventory';
              break;
            case 'Fornecedores':
              iconName = focused ? 'business' : 'business';
              break;
            case 'Movimentacoes':
              iconName = focused ? 'swap-horiz' : 'swap-horiz';
              break;
            case 'Perfil':
              iconName = focused ? 'person' : 'person-outline';
              break;
            default:
              iconName = 'circle';
          }

          return <Icon name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen}
        options={{ tabBarLabel: 'Dashboard' }}
      />
      <Tab.Screen 
        name="Produtos" 
        component={ProdutosScreen}
        options={{ tabBarLabel: 'Produtos' }}
      />
      <Tab.Screen 
        name="Fornecedores" 
        component={FornecedoresScreen}
        options={{ tabBarLabel: 'Fornecedores' }}
      />
      <Tab.Screen 
        name="Movimentacoes" 
        component={MovimentacoesScreen}
        options={{ tabBarLabel: 'Movimentações' }}
      />
      <Tab.Screen 
        name="Perfil" 
        component={ProfileScreen}
        options={{ tabBarLabel: 'Perfil' }}
      />
    </Tab.Navigator>
  );
};

export default MainNavigator;