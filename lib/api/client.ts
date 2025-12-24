/**
 * lib/api/client.ts
 * 
 * Cliente HTTP para conectarse a API REST
 * 
 * Uso:
 * import { apiCall } from '../lib/api/client';
 * 
 * const users = await apiCall('GET', '/users', null, token);
 * const user = await apiCall('POST', '/users', { name: 'John' }, token);
 */

import * as SecureStore from 'expo-secure-store';

// Configurar la URL de tu API
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

// Tiempo de espera máximo (en ms)
const TIMEOUT = 30000;

/**
 * Tipos de respuesta
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

/**
 * Opciones adicionales para el request
 */
export interface ApiOptions {
  timeout?: number;
  headers?: Record<string, string>;
  useToken?: boolean;
}

/**
 * Clase para manejar errores de API
 */
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public data?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * Función principal para hacer requests HTTP
 * 
 * @param method - GET, POST, PUT, DELETE, PATCH
 * @param endpoint - /users, /users/1, etc
 * @param data - datos a enviar (para POST, PUT, PATCH)
 * @param token - token JWT (opcional, se obtiene de SecureStore si useToken=true)
 * @param options - opciones adicionales
 * @returns datos de la respuesta
 */
export async function apiCall<T = any>(
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH',
  endpoint: string,
  data?: any,
  token?: string,
  options: ApiOptions = {}
): Promise<T> {
  const { timeout = TIMEOUT, headers = {}, useToken = true } = options;

  try {
    // Obtener token de SecureStore si es necesario
    let authToken = token;
    if (useToken && !authToken) {
      authToken = await SecureStore.getItemAsync('userToken');
    }

    // Construir headers
    const finalHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      ...headers,
    };

    // Agregar token si existe
    if (authToken) {
      finalHeaders['Authorization'] = `Bearer ${authToken}`;
    }

    // Construir URL completa
    const url = `${API_BASE_URL}${endpoint}`;

    console.log(`[API] ${method} ${url}`);

    // Crear controller para timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    // Hacer request
    const response = await fetch(url, {
      method,
      headers: finalHeaders,
      body: data ? JSON.stringify(data) : undefined,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    // Parsear respuesta
    const responseData = await response.json();

    // Manejar errores
    if (!response.ok) {
      const errorMessage = responseData.message || responseData.error || 'Error desconocido';
      const errorCode = responseData.code || `HTTP_${response.status}`;

      console.error(`[API ERROR] ${errorCode}: ${errorMessage}`);

      throw new ApiError(response.status, errorCode, errorMessage, responseData);
    }

    console.log(`[API SUCCESS] ${method} ${url}`);

    // Retornar datos
    return responseData.data || responseData;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        throw new ApiError(
          408,
          'TIMEOUT',
          `Request expiró después de ${timeout}ms`,
          error
        );
      }

      throw new ApiError(500, 'NETWORK_ERROR', error.message, error);
    }

    throw new ApiError(500, 'UNKNOWN_ERROR', 'Error desconocido', error);
  }
}

/**
 * Métodos convenience para cada verbo HTTP
 */

export async function apiGet<T = any>(
  endpoint: string,
  token?: string,
  options?: ApiOptions
): Promise<T> {
  return apiCall<T>('GET', endpoint, undefined, token, options);
}

export async function apiPost<T = any>(
  endpoint: string,
  data: any,
  token?: string,
  options?: ApiOptions
): Promise<T> {
  return apiCall<T>('POST', endpoint, data, token, options);
}

export async function apiPut<T = any>(
  endpoint: string,
  data: any,
  token?: string,
  options?: ApiOptions
): Promise<T> {
  return apiCall<T>('PUT', endpoint, data, token, options);
}

export async function apiDelete<T = any>(
  endpoint: string,
  token?: string,
  options?: ApiOptions
): Promise<T> {
  return apiCall<T>('DELETE', endpoint, undefined, token, options);
}

export async function apiPatch<T = any>(
  endpoint: string,
  data: any,
  token?: string,
  options?: ApiOptions
): Promise<T> {
  return apiCall<T>('PATCH', endpoint, data, token, options);
}

/**
 * EJEMPLOS DE USO
 */

export const ApiExamples = {
  // ═══════════════════════════════════════════════════════
  // AUTENTICACIÓN
  // ═══════════════════════════════════════════════════════

  // Login
  async login(email: string, password: string) {
    const response = await apiPost('/auth/login', { email, password }, null, {
      useToken: false, // No necesita token
    });
    return response as { user: any; token: string };
  },

  // Register
  async register(username: string, email: string, password: string) {
    const response = await apiPost(
      '/auth/register',
      { username, email, password },
      null,
      { useToken: false }
    );
    return response as { user: any; token: string };
  },

  // ═══════════════════════════════════════════════════════
  // CLIENTES
  // ═══════════════════════════════════════════════════════

  // Obtener todos los clientes
  async getCustomers(token: string) {
    return await apiGet('/customers', token);
  },

  // Obtener un cliente
  async getCustomer(id: number, token: string) {
    return await apiGet(`/customers/${id}`, token);
  },

  // Crear cliente
  async createCustomer(data: any, token: string) {
    return await apiPost('/customers', data, token);
  },

  // Actualizar cliente
  async updateCustomer(id: number, data: any, token: string) {
    return await apiPut(`/customers/${id}`, data, token);
  },

  // Eliminar cliente
  async deleteCustomer(id: number, token: string) {
    return await apiDelete(`/customers/${id}`, token);
  },

  // Buscar clientes
  async searchCustomers(query: string, token: string) {
    return await apiGet(`/customers/search?q=${query}`, token);
  },

  // ═══════════════════════════════════════════════════════
  // PRODUCTOS
  // ═══════════════════════════════════════════════════════

  // Obtener todos los productos
  async getProducts(token: string) {
    return await apiGet('/products', token);
  },

  // Obtener un producto
  async getProduct(id: number, token: string) {
    return await apiGet(`/products/${id}`, token);
  },

  // Crear producto
  async createProduct(data: any, token: string) {
    return await apiPost('/products', data, token);
  },

  // Actualizar producto
  async updateProduct(id: number, data: any, token: string) {
    return await apiPut(`/products/${id}`, data, token);
  },

  // Eliminar producto
  async deleteProduct(id: number, token: string) {
    return await apiDelete(`/products/${id}`, token);
  },

  // ═══════════════════════════════════════════════════════
  // FACTURAS
  // ═══════════════════════════════════════════════════════

  // Obtener todas las facturas
  async getInvoices(token: string) {
    return await apiGet('/invoices', token);
  },

  // Obtener una factura
  async getInvoice(id: number, token: string) {
    return await apiGet(`/invoices/${id}`, token);
  },

  // Crear factura
  async createInvoice(data: any, token: string) {
    return await apiPost('/invoices', data, token);
  },

  // Actualizar factura
  async updateInvoice(id: number, data: any, token: string) {
    return await apiPut(`/invoices/${id}`, data, token);
  },

  // Eliminar factura
  async deleteInvoice(id: number, token: string) {
    return await apiDelete(`/invoices/${id}`, token);
  },
};