import DatabaseService from '../database/DataService';
import { Invoice, InvoiceItem } from '../types';

export class InvoiceService {
  private static instance: InvoiceService;

  private constructor() {}

  static getInstance(): InvoiceService {
    if (!InvoiceService.instance) {
      InvoiceService.instance = new InvoiceService();
    }
    return InvoiceService.instance;
  }

  async getInvoices(userId: number): Promise<Invoice[]> {
    try {
      const invoices = await DatabaseService.query(
        `SELECT * FROM invoices WHERE user_id = ? ORDER BY issue_date DESC`,
        [userId]
      );
      return invoices as Invoice[];
    } catch (error) {
      console.error('Error obteniendo facturas:', error);
      throw error;
    }
  }

  async getInvoiceWithItems(invoiceId: number): Promise<{
    invoice: Invoice;
    items: InvoiceItem[];
  } | null> {
    try {
      const invoice = await DatabaseService.queryOne(
        'SELECT * FROM invoices WHERE id = ?',
        [invoiceId]
      );

      if (!invoice) return null;

      const items = await DatabaseService.query(
        'SELECT * FROM invoice_items WHERE invoice_id = ?',
        [invoiceId]
      );

      return {
        invoice: invoice as Invoice,
        items: items as InvoiceItem[],
      };
    } catch (error) {
      console.error('Error obteniendo factura con items:', error);
      throw error;
    }
  }

  async getNextInvoiceNumber(userId: number, series: string): Promise<number> {
    try {
      const result = await DatabaseService.queryOne(
        `SELECT MAX(invoice_number) as max_number FROM invoices WHERE user_id = ? AND series = ?`,
        [userId, series]
      );
      return (result?.max_number || 0) + 1;
    } catch (error) {
      console.error('Error obteniendo próximo número:', error);
      throw error;
    }
  }

  async getInvoiceStats(userId: number): Promise<{
    totalInvoices: number;
    totalAmount: number;
    paidAmount: number;
    pendingAmount: number;
  }> {
    try {
      const stats = await DatabaseService.queryOne(
        `SELECT 
           COUNT(*) as total_invoices,
           COALESCE(SUM(total_amount), 0) as total_amount,
           COALESCE(SUM(CASE WHEN status = 'Paid' THEN total_amount ELSE 0 END), 0) as paid_amount,
           COALESCE(SUM(CASE WHEN status = 'Pending' THEN total_amount ELSE 0 END), 0) as pending_amount
         FROM invoices 
         WHERE user_id = ?`,
        [userId]
      );

      return {
        totalInvoices: stats?.total_invoices || 0,
        totalAmount: stats?.total_amount || 0,
        paidAmount: stats?.paid_amount || 0,
        pendingAmount: stats?.pending_amount || 0,
      };
    } catch (error) {
      console.error('Error obteniendo estadísticas:', error);
      throw error;
    }
  }
}

export default InvoiceService.getInstance();