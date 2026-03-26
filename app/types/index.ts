export interface User {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
  is_staff: boolean
}

export interface Client {
  id: number
  name: string
  email: string
  phone: string
  address: string
  tax_id?: string
  created_at: string
  updated_at: string
}

// export interface HsCode {
//   hscode: string;
//   description: string;
// }
export interface HSCode {
  id: number
  code: string
  description: string
  duty_rate: number
  vat_rate: number
  statistical_fee: number
  country_of_origin: string
}

export interface Quotation {
  id: number
  quotation_number: string
  reference: string
  status: 'DRAFT' | 'SENT' | 'CONFIRMED' | 'PAID' | 'CANCELLED'
  status_display: string
  valid_until: string
  
  client: number
  client_details?: Client
  
  goods_description: string
  hs_code: number
  hs_code_details?: HSCode
  country_of_origin: string
  country_of_provenance: string
  transport_mode: 'MARITIME' | 'AERIEN' | 'ROUTIER' | 'FERROVIAIRE'
  transport_mode_display: string
  incoterm: 'EXW' | 'FOB' | 'CIF' | 'DDP'
  incoterm_display: string
  
  gross_weight: number
  net_weight?: number
  goods_value: number
  currency: string
  freight_cost: number
  insurance_cost: number
  
  customs_value?: number
  duty_amount?: number
  vat_amount?: number
  statistical_fee_amount?: number
  other_taxes: number
  total_amount?: number
  
  created_by?: number
  created_at: string
  updated_at: string
  invoice_id?: number // Ajouté: référence à la facture
}

export interface Invoice {
  id: number
  quotation: number
  quotation_details?: Quotation
  invoice_number: string
  issue_date: string
  due_date: string
  pdf_file?: string
  sent_via_email: boolean
  sent_date?: string
  payment_status: 'PENDING' | 'PARTIAL' | 'PAID' | 'OVERDUE'
  payment_status_display: string
}

export interface QuotationWithInvoice extends Quotation {
  invoice_details?: Invoice // Extension pour inclure les détails de la facture
}

export interface DashboardStats {
  total_quotations: number
  total_invoices: number
  total_clients: number
  revenue_month: number
  pending_quotations: number
  paid_invoices: number
}

export interface ApiResponse<T> {
  data: T
  count?: number
  next?: string
  previous?: string
}

// Type pour le formulaire de cotation
export type QuotationFormData = {
  client: string;
  reference?: string;
  goods_description: string;
  hs_code: string;
  country_of_origin: string;
  country_of_provenance: string;
  transport_mode: 'MARITIME' | 'AERIEN' | 'ROUTIER' | 'FERROVIAIRE';
  incoterm: 'EXW' | 'FOB' | 'CIF' | 'DDP';
  gross_weight: number;
  goods_value: number;
  currency: string;
  freight_cost: number;
  insurance_cost: number;
  other_taxes: number;
  valid_until: string;
  customs_value?: number;
  duty_amount?: number;
  vat_amount?: number;
  statistical_fee_amount?: number;
  total_amount?: number;
}

// Type pour l'API de création
export type CreateQuotationData = Omit<QuotationFormData, 'client' | 'hs_code'> & {
  client: number;
  hs_code: number;
}

// types/index.ts
export interface Department {
  id: number;
  name: string;
  description: string;
  location: string;
  created_at: string;
}

export interface DepartmentDetail extends Department {
  agent_count?: number;
  agents?: Agent[];
}

export interface Agent {
  id: number;
  name: string;
  email: string;
  role: string;
  is_active_agent: boolean;
}

export interface DepartmentStats {
  id: number;
  name: string;
  location: string;
  agent_count: number;
}

export interface ApiError {
  message: string;
  status?: number;
}
