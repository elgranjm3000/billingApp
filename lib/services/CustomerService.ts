import DatabaseService from '../database/DataService';
import { Customer } from '../types';

export class CustomerService {
  private static instance: CustomerService;

  private constructor() {}

  static getInstance(): CustomerService {
    if (!CustomerService.instance) {
      CustomerService.instance = new CustomerService();
    }
    return CustomerService.instance;
  }

  async getCustomers(userId: number): Promise<Customer[]> {
    try {
      const customers = await DatabaseService.query(
        `SELECT * FROM customers WHERE user_id = ? ORDER BY company_name ASC`,
        [userId]
      );
      return customers as Customer[];
    } catch (error) {
      console.error('Error obteniendo clientes:', error);
      throw error;
    }
  }

  async getCustomer(customerId: number): Promise<Customer | null> {
    try {
      const customer = await DatabaseService.queryOne(
        'SELECT * FROM customers WHERE id = ?',
        [customerId]
      );
      return customer as Customer | null;
    } catch (error) {
      console.error('Error obteniendo cliente:', error);
      throw error;
    }
  }

  async createCustomer(
    userId: number,
    data: Omit<Customer, 'id' | 'user_id' | 'created_at'>
  ): Promise<Customer> {
    try {
      if (!data.company_name) {
        throw new Error('Nombre de empresa es requerido');
      }

      const result = await DatabaseService.execute(
        `INSERT INTO customers (user_id, company_name, tax_id, email, phone, address)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [userId, data.company_name, data.tax_id, data.email, data.phone, data.address]
      );

      return {
        id: result.lastInsertRowId,
        user_id: userId,
        created_at: new Date().toISOString(),
        ...data,
      };
    } catch (error) {
      console.error('Error creando cliente:', error);
      throw error;
    }
  }

  async updateCustomer(
    customerId: number,
    data: Partial<Omit<Customer, 'id' | 'user_id' | 'created_at'>>
  ): Promise<void> {
    try {
      const updates: string[] = [];
      const values: any[] = [];

      Object.entries(data).forEach(([key, value]) => {
        updates.push(`${key} = ?`);
        values.push(value);
      });

      if (updates.length === 0) return;

      values.push(customerId);

      await DatabaseService.execute(
        `UPDATE customers SET ${updates.join(', ')} WHERE id = ?`,
        values
      );
    } catch (error) {
      console.error('Error actualizando cliente:', error);
      throw error;
    }
  }

  async deleteCustomer(customerId: number): Promise<void> {
    try {
      await DatabaseService.execute('DELETE FROM customers WHERE id = ?', [customerId]);
    } catch (error) {
      console.error('Error eliminando cliente:', error);
      throw error;
    }
  }

  async searchCustomers(userId: number, searchTerm: string): Promise<Customer[]> {
    try {
      const term = `%${searchTerm}%`;
      const customers = await DatabaseService.query(
        `SELECT * FROM customers 
         WHERE user_id = ? AND (company_name LIKE ? OR tax_id LIKE ? OR email LIKE ?)
         ORDER BY company_name ASC`,
        [userId, term, term, term]
      );
      return customers as Customer[];
    } catch (error) {
      console.error('Error buscando clientes:', error);
      throw error;
    }
  }
}

export default CustomerService.getInstance();