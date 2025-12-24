import * as SQLite from 'expo-sqlite';

export class DatabaseService {
  private static instance: DatabaseService;
  private db: SQLite.SQLiteDatabase | null = null;

  private constructor() {}

  static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService();
    }
    return DatabaseService.instance;
  }

  async initialize(): Promise<void> {
    try {
      this.db = await SQLite.openDatabaseAsync('billing.db');
      await this.createTables();
      console.log('✅ Base de datos inicializada');
    } catch (error) {
      console.error('❌ Error inicializando BD:', error);
      throw error;
    }
  }

  private async createTables(): Promise<void> {
    if (!this.db) throw new Error('BD no inicializada');

    await this.db.execAsync(`
      -- Usuarios
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      -- Clientes
      CREATE TABLE IF NOT EXISTS customers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        company_name TEXT NOT NULL,
        tax_id TEXT,
        email TEXT,
        phone TEXT,
        address TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE(user_id, tax_id)
      );

      -- Productos
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        sku TEXT NOT NULL,
        name TEXT NOT NULL,
        unit_price REAL NOT NULL,
        tax_rate REAL DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE(user_id, sku)
      );

      -- Facturas
      CREATE TABLE IF NOT EXISTS invoices (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        customer_id INTEGER NOT NULL,
        series TEXT NOT NULL,
        invoice_number INTEGER NOT NULL,
        issue_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        total_amount REAL DEFAULT 0,
        status TEXT DEFAULT 'Draft',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY(customer_id) REFERENCES customers(id) ON DELETE CASCADE,
        UNIQUE(user_id, series, invoice_number)
      );

      -- Items de facturas
      CREATE TABLE IF NOT EXISTS invoice_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        invoice_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        quantity REAL NOT NULL,
        unit_price_at_sale REAL NOT NULL,
        line_total REAL NOT NULL,
        FOREIGN KEY(invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
        FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE SET NULL
      );

      -- Índices
      CREATE INDEX IF NOT EXISTS idx_customers_user ON customers(user_id);
      CREATE INDEX IF NOT EXISTS idx_products_user ON products(user_id);
      CREATE INDEX IF NOT EXISTS idx_invoices_user ON invoices(user_id);
      CREATE INDEX IF NOT EXISTS idx_invoices_customer ON invoices(customer_id);
      CREATE INDEX IF NOT EXISTS idx_invoice_items_invoice ON invoice_items(invoice_id);
    `);
  }

  async execute(
    query: string,
    params: any[] = []
  ): Promise<{ lastInsertRowId: number }> {
    if (!this.db) throw new Error('BD no inicializada');

    try {
      const result = await this.db.runAsync(query, params);
      return {
        lastInsertRowId: result.lastInsertRowId,
      };
    } catch (error) {
      console.error('Error ejecutando query:', query, error);
      throw error;
    }
  }

  async query(query: string, params: any[] = []): Promise<any[]> {
    if (!this.db) throw new Error('BD no inicializada');

    try {
      const result = await this.db.getAllAsync(query, params);
      return result || [];
    } catch (error) {
      console.error('Error ejecutando query:', query, error);
      throw error;
    }
  }

  async queryOne(query: string, params: any[] = []): Promise<any | null> {
    if (!this.db) throw new Error('BD no inicializada');

    try {
      const result = await this.db.getFirstAsync(query, params);
      return result || null;
    } catch (error) {
      console.error('Error ejecutando query:', query, error);
      throw error;
    }
  }
}

export default DatabaseService.getInstance();