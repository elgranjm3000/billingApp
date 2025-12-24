/**
 * app/(tabs)/_layout.tsx
 * 
 * Tabs con verificación de autenticación
 * Si no hay token, redirige a /login
 */

import { Tabs, useRouter } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/lib/context/AuthContext';
import { useColorScheme } from '@/lib/hooks/use-color-scheme';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const { state } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // ✅ VERIFICAR AUTENTICACIÓN AL MONTAR
  useEffect(() => {
    const checkAuth = async () => {
      try {
        console.log('🔍 Verificando autenticación en tabs...');

        // ✅ OPCIÓN 1: Verificar token en SecureStore
        const token = await SecureStore.getItemAsync('userToken');
        console.log('Token en SecureStore:', token ? '✓ Existe' : '❌ No existe');

        // ✅ OPCIÓN 2: Verificar estado de AuthContext
        const hasUser = state && state.user;
        console.log('Usuario en AuthContext:', hasUser ? '✓ Existe' : '❌ No existe');

        // Si NO hay token Y NO hay usuario → NO autenticado
        if (!token && !hasUser) {
          console.log('❌ No autenticado, redirigiendo a /login');
          setIsAuthenticated(false);
          setIsLoading(false);
          // Redirigir a login
          router.replace('/login');
          return;
        }

        // Si hay token O hay usuario → AUTENTICADO
        console.log('✅ Autenticado, mostrando tabs');
        setIsAuthenticated(true);
        setIsLoading(false);
      } catch (error) {
        console.error('❌ Error verificando autenticación:', error);
        setIsAuthenticated(false);
        setIsLoading(false);
        router.replace('/login');
      }
    };

    checkAuth();
  }, [state?.user]); // Re-ejecutar si cambia el usuario

  // ✅ MOSTRAR LOADING MIENTRAS VERIFICA
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={Colors[colorScheme ?? 'light'].tint} />
      </View>
    );
  }

  // ✅ SI NO ESTÁ AUTENTICADO, NO MOSTRAR TABS
  if (!isAuthenticated) {
    return null;
  }

  // ✅ SI ESTÁ AUTENTICADO, MOSTRAR TABS
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        headerShown: true,
        tabBarButton: HapticTab,
      }}>
      
      {/* HOME */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          headerTitle: 'Dashboard',
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="house.fill" color={color} />
          ),
        }}
      />

      {/* CUSTOMERS */}
      <Tabs.Screen
        name="customers"
        options={{
          title: 'Clientes',
          headerTitle: 'Gestión de Clientes',
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="person.2.fill" color={color} />
          ),
        }}
      />

      {/* PRODUCTS */}
      <Tabs.Screen
        name="products"
        options={{
          title: 'Productos',
          headerTitle: 'Gestión de Productos',
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="cube.box.fill" color={color} />
          ),
        }}
      />

      {/* INVOICES */}
      <Tabs.Screen
        name="invoices"
        options={{
          title: 'Facturas',
          headerTitle: 'Gestión de Facturas',
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="doc.fill" color={color} />
          ),
        }}
      />

      {/* PROFILE */}
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Perfil',
          headerTitle: 'Mi Perfil',
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="person.circle.fill" color={color} />
          ),
        }}
      />
    </Tabs>
  );
}