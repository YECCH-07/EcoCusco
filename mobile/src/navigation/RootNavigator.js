import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Home, Calendar, BookOpen, Settings } from 'lucide-react-native';

import InicioScreen from '../screens/InicioScreen';
import HorariosScreen from '../screens/HorariosScreen';
import AprendeScreen from '../screens/AprendeScreen';
import ConfiguracionScreen from '../screens/ConfiguracionScreen';
import { colors } from '../theme';

const Tab = createBottomTabNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.slate50,
    card: colors.white,
    border: colors.slate200,
    primary: colors.emerald600,
  },
};

const iconFor = (routeName) => {
  switch (routeName) {
    case 'Inicio':        return Home;
    case 'Horarios':      return Calendar;
    case 'Aprende':       return BookOpen;
    case 'Configuración': return Settings;
    default: return Home;
  }
};

export default function RootNavigator() {
  return (
    <NavigationContainer theme={navTheme}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: colors.emerald600,
          tabBarInactiveTintColor: colors.slate400,
          tabBarStyle: {
            backgroundColor: colors.white,
            borderTopColor: colors.slate200,
            height: 64,
            paddingBottom: 8,
            paddingTop: 6,
          },
          tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
          tabBarIcon: ({ color, size }) => {
            const Icon = iconFor(route.name);
            return <Icon color={color} size={size - 2} strokeWidth={2.2} />;
          },
        })}
      >
        <Tab.Screen name="Inicio" component={InicioScreen} />
        <Tab.Screen name="Horarios" component={HorariosScreen} />
        <Tab.Screen name="Aprende" component={AprendeScreen} />
        <Tab.Screen name="Configuración" component={ConfiguracionScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
