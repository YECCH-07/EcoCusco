import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { CiudadanoProvider } from './src/state/CiudadanoContext';
import RootNavigator from './src/navigation/RootNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <CiudadanoProvider>
        <RootNavigator />
        <StatusBar style="dark" />
      </CiudadanoProvider>
    </SafeAreaProvider>
  );
}
