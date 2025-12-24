/**
 * app/login.tsx
 * 
 * Pantalla de Login con redirección explícita a tabs
 */

import { useRouter } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { Button } from '../components/Button';
import { InputField } from '../components/InputField';
import { useAuth } from '../lib/context/AuthContext';
import { isValidEmail } from '../lib/utils/helpers';

export default function LoginScreen() {
  const router = useRouter();
  const { signIn } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    const newErrors: { email?: string; password?: string } = {};

    if (!email) {
      newErrors.email = 'Email es requerido';
    } else if (!isValidEmail(email)) {
      newErrors.email = 'Email inválido';
    }

    if (!password) {
      newErrors.password = 'Contraseña es requerida';
    } else if (password.length < 6) {
      newErrors.password = 'Contraseña debe tener al menos 6 caracteres';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      console.log('🔐 Intentando login con:', email);

      // ✅ Llamar a signIn del contexto
      const result = await signIn(email, password);
      
      console.log('✓ Login exitoso:', result);

      // ✅ ASEGURARSE de que el token está guardado
      if (result && result.token) {
        await SecureStore.setItemAsync('userToken', result.token);
        console.log('✓ Token guardado en SecureStore');
      }

      // ✅ ESPERAR un momento para que el contexto actualice
      await new Promise(resolve => setTimeout(resolve, 500));

      // ✅ REDIRECCIÓN EXPLÍCITA A TABS
      console.log('🚀 Redirigiendo a /(tabs)');
      router.replace('/(tabs)');

    } catch (error: any) {
      console.error('❌ Error en login:', error);
      Alert.alert(
        'Error de Login',
        error.message || 'Error al iniciar sesión. Verifica tus credenciales.'
      );
      setPassword('');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = () => {
    router.push('/register');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>💰 BillingApp</Text>
        <Text style={styles.subtitle}>Gestor de Facturas</Text>
      </View>

      {/* Form Container */}
      <View style={styles.formContainer}>
        <Text style={styles.formTitle}>Iniciar Sesión</Text>

        {/* Email Input */}
        <InputField
          label="Email"
          placeholder="tu@email.com"
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            if (errors.email) {
              setErrors({ ...errors, email: undefined });
            }
          }}
          keyboardType="email-address"
          error={errors.email}
        />

        {/* Password Input */}
        <InputField
          label="Contraseña"
          placeholder="Contraseña"
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            if (errors.password) {
              setErrors({ ...errors, password: undefined });
            }
          }}
          secureTextEntry
          error={errors.password}
        />

        {/* Login Button */}
        <Button
          title={loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
          onPress={handleLogin}
          loading={loading}
          disabled={loading}
          size="large"
        />

        {/* Divider */}
        <View style={styles.divider}>
          <View style={styles.line} />
          <Text style={styles.dividerText}>o</Text>
          <View style={styles.line} />
        </View>

        {/* Register Link */}
        <View style={styles.registerContainer}>
          <Text style={styles.registerText}>¿No tienes cuenta? </Text>
          <TouchableOpacity onPress={handleRegister}>
            <Text style={styles.registerLink}>Regístrate aquí</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>Joseph Dev | Soluciones Tecnológicas</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  contentContainer: {
    paddingVertical: 20,
    paddingHorizontal: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
    marginTop: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#7f8c8d',
  },
  formContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 24,
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 24,
    textAlign: 'center',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: '#bdc3c7',
  },
  dividerText: {
    marginHorizontal: 12,
    color: '#95a5a6',
    fontSize: 14,
  },
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  registerText: {
    fontSize: 14,
    color: '#7f8c8d',
  },
  registerLink: {
    fontSize: 14,
    color: '#3498db',
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: '#ecf0f1',
  },
  footerText: {
    fontSize: 12,
    color: '#95a5a6',
  },
});