// types/invoice.ts
export interface InvoiceItem {
  id?: number;
  description: string;
  quantity: number;
  unit: string;
  unit_price: number;
  tax_rate: number;
  tax_amount?: number;
  total?: number;
  subtotal?: number;
}

export interface Payment {
  id?: number;
  amount: number;
  payment_method: 'cash' | 'bank_transfer' | 'check' | 'credit_card' | 'mobile_money';
  reference_number?: string;
  payment_date: string;
  received_by?: number;
  received_by_name?: string;
  notes?: string;
  created_at?: string;
}

export interface Invoice {
  id: number;
  invoice_number: string;
  client: number;
  client_name?: string;
  client_email?: string;
  created_by?: number;
  created_by_name?: string;
  title: string;
  description?: string;
  subtotal: number;
  tax_amount: number;
  total_amount: number;
  amount_paid: number;
  balance_due: number;
  currency: string;
  issue_date: string;
  due_date: string;
  payment_date?: string;
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled' | 'partially_paid';
  status_display?: string;
  payment_method?: string;
  payment_method_display?: string;
  customs_declaration_number?: string;
  import_export_code?: string;
  notes?: string;
  payment_terms?: string;
  created_at: string;
  updated_at: string;
  items?: InvoiceItem[];
  payments?: Payment[];
}

export interface InvoiceListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Invoice[];
}

export interface InvoiceStatistics {
  total_invoices: number;
  total_amount: number;
  total_paid: number;
  total_balance: number;
  draft_count: number;
  sent_count: number;
  paid_count: number;
  overdue_count: number;
  cancelled_count: number;
  partially_paid_count: number;
}

export interface CreateInvoiceData {
  client: number;
  title: string;
  description?: string;
  due_date: string;
  currency?: string;
  customs_declaration_number?: string;
  import_export_code?: string;
  notes?: string;
  payment_terms?: string;
  items: Omit<InvoiceItem, 'id' | 'tax_amount' | 'total'>[];
}

export interface UpdateInvoiceData {
  title?: string;
  client?: number;
  description?: string;
  due_date?: string;
  currency?: string;
  customs_declaration_number?: string;
  import_export_code?: string;
  notes?: string;
  payment_terms?: string;
  status?: Invoice['status'];
  items?: InvoiceItem[];  // ← Ajoutez [] pour indiquer un tableau
}

export interface CreatePaymentData {
  amount: number;
  payment_method: Payment['payment_method'];
  reference_number?: string;
  payment_date: string;
  notes?: string;
}

export interface PaymentSummary {
  total_amount: number;
  total_payments: number;
  by_method: Array<{
    payment_method: string;
    total: number;
    count: number;
  }>;
}