/**
 * app/(tabs)/customers.tsx
 * 
 * Pantalla de CLIENTES
 * Placeholder listo para implementar
 */

import React, { useEffect, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Button } from '../../components/Button';
import { useAuth } from '../../lib/context/AuthContext';
import CustomerService from '../../lib/services/CustomerService';

interface Customer {
  id: number;
  company_name: string;
  tax_id: string;
  email: string;
  phone: string;
  address: string;
}

export default function CustomersScreen() {
  const { user } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      setLoading(true);
      if (!user) return;
      
      const data = await CustomerService.getCustomers(user.id);
      setCustomers(data || []);
    } catch (error) {
      console.error('Error:', error);
      Alert.alert('Error', 'No se pudieron cargar los clientes');
    } finally {
      setLoading(false);
    }
  };

  const renderCustomer = ({ item }: { item: Customer }) => (
    <TouchableOpacity style={styles.customerCard}>
      <View>
        <Text style={styles.customerName}>{item.company_name}</Text>
        <Text style={styles.customerInfo}>RIF: {item.tax_id}</Text>
        <Text style={styles.customerInfo}>Email: {item.email}</Text>
        <Text style={styles.customerInfo}>Teléfono: {item.phone}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {customers.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>📭 No hay clientes</Text>
          <Text style={styles.emptyText}>
            Crea tu primer cliente para comenzar
          </Text>
          <Button
            title="Crear Cliente"
            onPress={() => Alert.alert('Info', 'Función en desarrollo')}
            size="large"
          />
        </View>
      ) : (
        <FlatList
          data={customers}
          renderItem={renderCustomer}
          keyExtractor={(item) => item.id.toString()}
          onRefresh={loadCustomers}
          refreshing={loading}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  listContent: {
    padding: 16,
  },
  customerCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#3498db',
    elevation: 2,
  },
  customerName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 8,
  },
  customerInfo: {
    fontSize: 13,
    color: '#7f8c8d',
    marginBottom: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 12,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#7f8c8d',
    textAlign: 'center',
    marginBottom: 24,
  },
});