/**
 * lib/services/AuthService.ts
 * 
 * VERSIÓN FINAL CON LOGOUT CORRECTO
 */

import * as bcryptjs from 'bcryptjs';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import DatabaseService from '../database/DataService';
import { User } from '../types';

// ✅ CONFIGURAR FALLBACK DE CRYPTO PARA bcryptjs
bcryptjs.setRandomFallback((len: number) => {
  const randomBytes = Crypto.getRandomBytes(len);
  const array = new Uint8Array(randomBytes);
  return Array.from(array);
});

export class AuthService {
  private static instance: AuthService;

  private constructor() {}

  static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  /**
   * Convertir string a base64 (sin Buffer)
   * @private
   */
  private stringToBase64(str: string): string {
    try {
      // Convertir string a caracteres ASCII
      let binary = '';
      for (let i = 0; i < str.length; i++) {
        binary += String.fromCharCode(str.charCodeAt(i));
      }
      // Convertir a base64
      return btoa(binary);
    } catch (error) {
      console.error('Error en stringToBase64:', error);
      // Fallback: retornar string original encodeado
      return encodeURIComponent(str);
    }
  }

  /**
   * Convertir base64 a string (sin Buffer)
   * @private
   */
  private base64ToString(base64: string): string {
    try {
      // Decodificar base64 a caracteres ASCII
      const binary = atob(base64);
      let str = '';
      for (let i = 0; i < binary.length; i++) {
        str += String.fromCharCode(binary.charCodeAt(i));
      }
      return str;
    } catch (error) {
      console.error('Error en base64ToString:', error);
      // Fallback: retornar string original decodificado
      return decodeURIComponent(base64);
    }
  }

  async register(
    username: string,
    email: string,
    password: string
  ): Promise<{ user: User; token: string }> {
    try {
      // ✅ Validaciones
      if (!username || username.trim().length < 3) {
        throw new Error('Username debe tener al menos 3 caracteres');
      }

      if (!email || !this.isValidEmail(email)) {
        throw new Error('Email inválido');
      }

      // ✅ Convertir password a string y validar
      const passwordStr = String(password).trim();
      console.log('✓ Password recibido:', passwordStr.length, 'caracteres');

      if (!passwordStr || passwordStr.length < 6) {
        throw new Error('Contraseña debe tener al menos 6 caracteres');
      }

      // ✅ Verificar si email ya existe
      const existing = await DatabaseService.queryOne(
        'SELECT id FROM users WHERE email = ?',
        [email]
      );

      if (existing) {
        throw new Error('El email ya está registrado');
      }

      // ✅ USAR hashSync CON FALLBACK CONFIGURADO
      let passwordHash: string;
      try {
        passwordHash = bcryptjs.hashSync(passwordStr, 10);
        console.log('✓ Password hasheado correctamente');
      } catch (hashError: any) {
        console.error('❌ Error al hashear:', hashError.message);
        throw new Error('Error al procesar la contraseña: ' + hashError.message);
      }

      // ✅ Crear usuario en la BD
      let result: any;
      try {
        result = await DatabaseService.execute(
          'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
          [username.trim(), email.trim(), passwordHash]
        );
        console.log('✓ Usuario creado con ID:', result.lastInsertRowId);
      } catch (dbError: any) {
        console.error('❌ Error en BD:', dbError.message);
        throw new Error('Error al guardar usuario: ' + dbError.message);
      }

      // ✅ Crear objeto usuario
      const user: User = {
        id: result.lastInsertRowId,
        username: username.trim(),
        email: email.trim(),
      };

      // ✅ Generar token (SIN Buffer)
      const tokenData = JSON.stringify({ 
        id: user.id, 
        email: user.email 
      });
      const token = this.stringToBase64(tokenData);

      // ✅ GUARDAR TOKEN EN SecureStore
      await SecureStore.setItemAsync('userToken', token);
      console.log('✓ Token guardado en SecureStore');

      console.log('✓ Usuario registrado exitosamente');
      return { user, token };
    } catch (error: any) {
      console.error('❌ Error en registro:', error.message);
      throw error;
    }
  }

  async login(
    email: string,
    password: string
  ): Promise<{ user: User; token: string }> {
    try {
      // ✅ Validar entrada
      if (!email || !password) {
        throw new Error('Email y contraseña son requeridos');
      }

      if (!this.isValidEmail(email)) {
        throw new Error('Email inválido');
      }

      // ✅ Convertir password a string
      const passwordStr = String(password).trim();
      console.log('✓ Login - Password recibido:', passwordStr.length, 'caracteres');

      // ✅ Buscar usuario en BD
      const user = await DatabaseService.queryOne(
        'SELECT * FROM users WHERE email = ?',
        [email.trim()]
      );

      if (!user) {
        throw new Error('Usuario no encontrado');
      }

      console.log('✓ Usuario encontrado:', user.email);

      // ✅ USAR compareSync CON FALLBACK CONFIGURADO
      let passwordValid: boolean;
      try {
        passwordValid = bcryptjs.compareSync(passwordStr, user.password_hash);
        console.log('✓ Contraseña comparada');
      } catch (compareError: any) {
        console.error('❌ Error comparando contraseña:', compareError.message);
        throw new Error('Error al verificar contraseña');
      }

      if (!passwordValid) {
        throw new Error('Contraseña incorrecta');
      }

      // ✅ Crear objeto usuario
      const userObj: User = {
        id: user.id,
        username: user.username,
        email: user.email,
      };

      // ✅ Generar token (SIN Buffer)
      const tokenData = JSON.stringify({ 
        id: user.id, 
        email: user.email 
      });
      const token = this.stringToBase64(tokenData);

      // ✅ GUARDAR TOKEN EN SecureStore
      await SecureStore.setItemAsync('userToken', token);
      console.log('✓ Token guardado en SecureStore');

      console.log('✓ Login exitoso para:', user.email);
      return { user: userObj, token };
    } catch (error: any) {
      console.error('❌ Error en login:', error.message);
      throw error;
    }
  }

  async getCurrentUser(): Promise<User | null> {
    try {
      // Aquí normalmente verificarías el token
      // Por ahora retorna null
      return null;
    } catch (error) {
      console.error('Error obteniendo usuario:', error);
      return null;
    }
  }

  /**
   * Logout - ELIMINAR TOKEN
   * 
   * ✅ VERSIÓN CORRECTA
   * Elimina el token de SecureStore
   * app/_layout.tsx detecta que no hay token
   * Redirige a /login
   */
  async logout(): Promise<void> {
    try {
      console.log('🚪 Iniciando logout...');

      // ✅ ELIMINAR TOKEN DE SecureStore (IMPORTANTE)
      try {
        await SecureStore.deleteItemAsync('userToken');
        console.log('✓ Token eliminado de SecureStore');
      } catch (deleteError) {
        console.warn('⚠️ Token ya no existía:', deleteError);
      }

      // ✅ LIMPIAR CUALQUIER OTRO DATO DE SESIÓN
      // (Si tienes otros tokens, agrégalos aquí)
      try {
        await SecureStore.deleteItemAsync('refreshToken');
      } catch (e) {
        // Si no existe, ignorar
      }

      console.log('✓ Logout completado');
    } catch (error: any) {
      console.error('❌ Error en logout:', error.message);
      throw error;
    }
  }

  /**
   * Validar si email tiene formato correcto
   * @private
   */
  private isValidEmail(email: string): boolean {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  }
}

export default AuthService.getInstance();