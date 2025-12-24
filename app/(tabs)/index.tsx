/**
 * app/(tabs)/index.tsx
 * 
 * Pantalla HOME/DASHBOARD
 * (Esta es la que ya creaste con estadísticas)
 */

import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Button } from '../../components/Button';
import { useAuth } from '../../lib/context/AuthContext';
import InvoiceService from '../../lib/services/InvoiceService';
import { formatCurrency } from '../../lib/utils/helpers';

interface Stats {
  totalInvoices: number;
  totalAmount: number;
  paidAmount: number;
  pendingAmount: number;
}

export default function HomeScreen() {
  const { user, signOut } = useAuth();
  const router = useRouter();

  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      if (!user) return;
      const data = await InvoiceService.getInvoiceStats(user.id);
      setStats(data);
    } catch (error) {
      console.error('Error cargando estadísticas:', error);
      Alert.alert('Error', 'No se pudieron cargar las estadísticas');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro de que deseas cerrar sesión?',
      [
        {
          text: 'Cancelar',
          onPress: () => {},
          style: 'cancel',
        },
        {
          text: 'Cerrar Sesión',
          onPress: async () => {
            try {
              await signOut();
            } catch (error) {
              Alert.alert('Error', 'Error al cerrar sesión');
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.contentContainer}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Text style={styles.greeting}>Bienvenido</Text>
            <Text style={styles.username}>{user?.username}</Text>
          </View>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
            <Text style={styles.logoutText}>🚪</Text>
          </TouchableOpacity>
        </View>

        {/* Loading */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#3498db" />
            <Text style={styles.loadingText}>Cargando...</Text>
          </View>
        ) : (
          <>
            {/* Stats Cards */}
            <View style={styles.statsGrid}>
              {/* Total Invoices */}
              <View style={[styles.card, styles.cardBlue]}>
                <Text style={styles.cardTitle}>Facturas Totales</Text>
                <Text style={styles.cardValue}>
                  {stats?.totalInvoices || 0}
                </Text>
                <Text style={styles.cardSubtitle}>documentos creados</Text>
              </View>

              {/* Total Amount */}
              <View style={[styles.card, styles.cardGreen]}>
                <Text style={styles.cardTitle}>Ingresos Totales</Text>
                <Text style={styles.cardValue}>
                  {formatCurrency(stats?.totalAmount || 0)}
                </Text>
                <Text style={styles.cardSubtitle}>monto total</Text>
              </View>

              {/* Paid Amount */}
              <View style={[styles.card, styles.cardGreen]}>
                <Text style={styles.cardTitle}>Pagado</Text>
                <Text style={styles.cardValue}>
                  {formatCurrency(stats?.paidAmount || 0)}
                </Text>
                <Text style={styles.cardSubtitle}>recibido</Text>
              </View>

              {/* Pending Amount */}
              <View style={[styles.card, styles.cardOrange]}>
                <Text style={styles.cardTitle}>Pendiente</Text>
                <Text style={styles.cardValue}>
                  {formatCurrency(stats?.pendingAmount || 0)}
                </Text>
                <Text style={styles.cardSubtitle}>por cobrar</Text>
              </View>
            </View>

            {/* Info Box */}
            <View style={styles.infoBox}>
              <Text style={styles.infoTitle}>📱 Acerca de esta app</Text>
              <Text style={styles.infoText}>
                Esta es una app de gestión de facturas y presupuestos.
              </Text>
              <Text style={styles.infoText}>
                Usa los tabs para navegar entre:
              </Text>
              <Text style={styles.infoText}>
                • Clientes - Gestiona tus clientes
              </Text>
              <Text style={styles.infoText}>
                • Productos - Gestiona tu catálogo
              </Text>
              <Text style={styles.infoText}>
                • Facturas - Crea y gestiona facturas
              </Text>
              <Text style={styles.infoText}>
                • Perfil - Configura tu cuenta
              </Text>
            </View>

            {/* Refresh Button */}
            <Button
              title="Actualizar Datos"
              onPress={loadStats}
              variant="secondary"
              size="large"
            />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  contentContainer: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#ecf0f1',
  },
  headerContent: {
    flex: 1,
  },
  greeting: {
    fontSize: 14,
    color: '#7f8c8d',
  },
  username: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginTop: 4,
  },
  logoutButton: {
    padding: 10,
  },
  logoutText: {
    fontSize: 24,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    marginTop: 12,
    color: '#7f8c8d',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  card: {
    width: '48%',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardBlue: {
    backgroundColor: '#3498db',
  },
  cardGreen: {
    backgroundColor: '#27ae60',
  },
  cardOrange: {
    backgroundColor: '#f39c12',
  },
  cardTitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 8,
    fontWeight: '600',
  },
  cardValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  infoBox: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    borderLeftWidth: 4,
    borderLeftColor: '#3498db',
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 13,
    color: '#7f8c8d',
    marginBottom: 8,
    lineHeight: 20,
  },
});