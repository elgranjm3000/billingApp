import DatabaseService from '../database/DataService';
import { Product } from '../types';

export class ProductService {
  private static instance: ProductService;

  private constructor() {}

  static getInstance(): ProductService {
    if (!ProductService.instance) {
      ProductService.instance = new ProductService();
    }
    return ProductService.instance;
  }

  async getProducts(userId: number): Promise<Product[]> {
    try {
      const products = await DatabaseService.query(
        `SELECT * FROM products WHERE user_id = ? ORDER BY name ASC`,
        [userId]
      );
      return products as Product[];
    } catch (error) {
      console.error('Error obteniendo productos:', error);
      throw error;
    }
  }

  async getProduct(productId: number): Promise<Product | null> {
    try {
      const product = await DatabaseService.queryOne(
        'SELECT * FROM products WHERE id = ?',
        [productId]
      );
      return product as Product | null;
    } catch (error) {
      console.error('Error obteniendo producto:', error);
      throw error;
    }
  }

  async createProduct(
    userId: number,
    data: Omit<Product, 'id' | 'user_id' | 'created_at'>
  ): Promise<Product> {
    try {
      if (!data.sku || !data.name) {
        throw new Error('SKU y nombre son requeridos');
      }

      // Verificar SKU único
      const existing = await DatabaseService.queryOne(
        'SELECT id FROM products WHERE user_id = ? AND sku = ?',
        [userId, data.sku]
      );

      if (existing) {
        throw new Error('Este SKU ya existe para este usuario');
      }

      const result = await DatabaseService.execute(
        `INSERT INTO products (user_id, sku, name, unit_price, tax_rate)
         VALUES (?, ?, ?, ?, ?)`,
        [userId, data.sku, data.name, data.unit_price, data.tax_rate || 0]
      );

      return {
        id: result.lastInsertRowId,
        user_id: userId,
        created_at: new Date().toISOString(),
        ...data,
      };
    } catch (error) {
      console.error('Error creando producto:', error);
      throw error;
    }
  }

  async updateProduct(
    productId: number,
    data: Partial<Omit<Product, 'id' | 'user_id' | 'created_at'>>
  ): Promise<void> {
    try {
      const updates: string[] = [];
      const values: any[] = [];

      Object.entries(data).forEach(([key, value]) => {
        updates.push(`${key} = ?`);
        values.push(value);
      });

      if (updates.length === 0) return;

      values.push(productId);

      await DatabaseService.execute(
        `UPDATE products SET ${updates.join(', ')} WHERE id = ?`,
        values
      );
    } catch (error) {
      console.error('Error actualizando producto:', error);
      throw error;
    }
  }

  async deleteProduct(productId: number): Promise<void> {
    try {
      await DatabaseService.execute('DELETE FROM products WHERE id = ?', [productId]);
    } catch (error) {
      console.error('Error eliminando producto:', error);
      throw error;
    }
  }

  async searchProducts(userId: number, searchTerm: string): Promise<Product[]> {
    try {
      const term = `%${searchTerm}%`;
      const products = await DatabaseService.query(
        `SELECT * FROM products 
         WHERE user_id = ? AND (name LIKE ? OR sku LIKE ?)
         ORDER BY name ASC`,
        [userId, term, term]
      );
      return products as Product[];
    } catch (error) {
      console.error('Error buscando productos:', error);
      throw error;
    }
  }

  async getProductBySku(userId: number, sku: string): Promise<Product | null> {
    try {
      const product = await DatabaseService.queryOne(
        'SELECT * FROM products WHERE user_id = ? AND sku = ?',
        [userId, sku]
      );
      return product as Product | null;
    } catch (error) {
      console.error('Error obteniendo producto por SKU:', error);
      throw error;
    }
  }
}

export default ProductService.getInstance();