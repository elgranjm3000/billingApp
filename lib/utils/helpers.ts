/**
 * Formatea un número como moneda
 */
export function formatCurrency(amount: number, currency: string = 'VEF'): string {
  return `${currency} ${amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

/**
 * Formatea una fecha
 */
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Formatea fecha y hora
 */
export function formatDateTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('es-ES', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Valida un email
 */
export function isValidEmail(email: string): boolean {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

/**
 * Valida una contraseña
 */
export function isValidPassword(password: string): boolean {
  return password.length >= 6;
}

/**
 * Calcula el total de una línea
 */
export function calculateLineTotal(quantity: number, price: number, taxRate: number): number {
  return quantity * price * (1 + taxRate / 100);
}

/**
 * Calcula el total de una factura
 */
export function calculateInvoiceTotal(items: { line_total: number }[]): number {
  return items.reduce((sum, item) => sum + item.line_total, 0);
}

/**
 * Trunca texto
 */
export function truncateText(text: string, maxLength: number = 20): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

/**
 * Capitaliza texto
 */
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Genera un número de factura
 */
export function generateInvoiceNumber(series: string, number: number): string {
  return `${series}-${String(number).padStart(6, '0')}`;
}

/**
 * Formatea RIF venezolano
 */
export function formatVenezuelanTaxId(taxId: string): string {
  // Formato: V-12345678-0
  const cleaned = taxId.replace(/\D/g, '');
  if (cleaned.length !== 9) return taxId;
  return `${taxId[0]}-${cleaned.substring(0, 8)}-${cleaned[8]}`;
}

/**
 * Valida RIF venezolano
 */
export function isValidVenezuelanTaxId(taxId: string): boolean {
  const regex = /^[VJG]-\d{8}-\d$/;
  return regex.test(taxId);
}

/**
 * Obtiene color por estado
 */
export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    Draft: '#95a5a6',
    Pending: '#f39c12',
    Paid: '#27ae60',
    Cancelled: '#e74c3c',
  };
  return colors[status] || '#3498db';
}

/**
 * Obtiene etiqueta por estado
 */
export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    Draft: 'Borrador',
    Pending: 'Pendiente',
    Paid: 'Pagada',
    Cancelled: 'Cancelada',
  };
  return labels[status] || status;
}

/**
 * Debounce función
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout | null = null;

  return function (...args: Parameters<T>) {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => {
      func(...args);
    }, delay);
  };
}

/**
 * Throttle función
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let lastCall = 0;

  return function (...args: Parameters<T>) {
    const now = Date.now();
    if (now - lastCall >= delay) {
      lastCall = now;
      func(...args);
    }
  };
}

/**
 * Obtiene iniciales de un nombre
 */
export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);
}

/**
 * Genera color de avatar basado en nombre
 */
export function getAvatarColor(name: string): string {
  const colors = [
    '#FF6B6B',
    '#4ECDC4',
    '#45B7D1',
    '#FFA07A',
    '#98D8C8',
    '#F7DC6F',
    '#BB8FCE',
    '#85C1E2',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

/**
 * Valida RIF/Cédula
 */
export function isValidTaxId(taxId: string): boolean {
  if (!taxId) return false;
  
  // Venezolano
  if (/^[VJG]-\d{8}-\d$/.test(taxId)) return true;
  
  // Otros formatos...
  return false;
}

/**
 * Formatea un número con separadores de miles
 */
export function formatNumber(num: number): string {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * Convierte segundos a formato legible
 */
export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  return `${Math.floor(seconds / 3600)}h`;
}