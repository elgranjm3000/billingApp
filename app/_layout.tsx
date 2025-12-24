/**
 * app/_layout.tsx
 * 
 * VERSIÓN CORREGIDA - Maneja AuthContext correctamente
 */

import { Slot, Stack } from 'expo-router';
import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '../lib/context/AuthContext';
import DatabaseService from '../lib/database/DataService';

function RootLayoutNav() {
  const auth = useAuth();
  const { isLoading, state } = auth;

  // Si está cargando, muestra splash
  if (isLoading) {
    return <Slot />;
  }

  // Si NO hay usuario (no autenticado) → muestra Login/Register
  if (!state?.user) {
    return (
      <Stack
        screenOptions={{
          headerShown: false,
        }}>
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
      </Stack>
    );
  }

  // Si hay usuario (autenticado) → muestra Tabs
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}>
      <Stack.Group>
        <Stack.Screen name="(tabs)" />
      </Stack.Group>
    </Stack>
  );
}

export default function RootLayout() {
  useEffect(() => {
    const initDB = async () => {
      try {
        await DatabaseService.initialize();
        console.log('✅ Base de datos inicializada');
      } catch (error) {
        console.error('Error inicializando BD:', error);
      }
    };
    initDB();
  }, []);

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <RootLayoutNav />
      </AuthProvider>
    </SafeAreaProvider>
  );
}