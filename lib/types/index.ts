// User
export interface User {
  id: number;
  username: string;
  email: string;
}

// Customer
export interface Customer {
  id: number;
  user_id: number;
  company_name: string;
  tax_id: string;
  email: string;
  phone: string;
  address: string;
  created_at: string;
}

// Product
export interface Product {
  id: number;
  user_id: number;
  sku: string;
  name: string;
  unit_price: number;
  tax_rate: number;
  created_at: string;
}

// Invoice
export interface Invoice {
  id: number;
  user_id: number;
  customer_id: number;
  series: string;
  invoice_number: number;
  issue_date: string;
  total_amount: number;
  status: 'Draft' | 'Pending' | 'Paid' | 'Cancelled';
}

// Invoice Item
export interface InvoiceItem {
  id: number;
  invoice_id: number;
  product_id: number;
  quantity: number;
  unit_price_at_sale: number;
  line_total: number;
}