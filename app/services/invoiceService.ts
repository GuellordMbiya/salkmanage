// services/invoiceService.ts
import {api} from '@/lib/api';
import {
  Invoice,
  InvoiceListResponse,
  InvoiceStatistics,
  CreateInvoiceData,
  UpdateInvoiceData,
  CreatePaymentData,
  Payment,
  PaymentSummary,
  InvoiceItem
} from '../types/invoice';

class InvoiceService {
  private baseUrl = '/invoices/invoices';
  private paymentsUrl = '/invoices/payments';
  private itemInvoice = "/invoices/items"

  // Invoice CRUD operations
  async getInvoices(params?: {
    page?: number;
    status?: string;
    client?: number;
    search?: string;
    ordering?: string;
  }): Promise<InvoiceListResponse> {
    const response = await api.get<InvoiceListResponse>(this.baseUrl, { params });
    return response.data;
  }

  async getInvoiceById(id: number): Promise<Invoice> {
    const response = await api.get<Invoice>(`${this.baseUrl}/${id}/`);
    return response.data;
  }

  async createInvoice(data: CreateInvoiceData): Promise<Invoice> {
     console.log(data)
    const response = await api.post<Invoice>(`${this.baseUrl}/`, data);
    return response.data;
  }

  async updateInvoice(id: number, data: UpdateInvoiceData): Promise<Invoice> {
    console.log(data)
    const { items } = data
    const response = await api.patch<Invoice>(`${this.baseUrl}/${id}/`, data);
    // const responseItems = await api.patch< InvoiceItem>(`${this.itemInvoice}/${id}/`, items);
    console.log(response)
    return response.data;
  }

  async deleteInvoice(id: number): Promise<void> {
    await api.delete(`${this.baseUrl}/${id}/`);
  }

  // Invoice actions
  async addPayment(invoiceId: number, data: CreatePaymentData): Promise<Payment> {
    const response = await api.post<Payment>(
      `${this.baseUrl}/${invoiceId}/add_payment/`,
      data
    );
    return response.data;
  }

  async sendInvoice(id: number): Promise<{ status: string }> {
    const response = await api.post(`${this.baseUrl}/${id}/send/`);
    return response.data;
  }

  async cancelInvoice(id: number): Promise<{ status: string }> {
    const response = await api.post(`${this.baseUrl}/${id}/cancel/`);
    return response.data;
  }

  async duplicateInvoice(id: number): Promise<Invoice> {
    const response = await api.post<Invoice>(`${this.baseUrl}/${id}/duplicate/`);
    return response.data;
  }

  async getInvoicePayments(id: number): Promise<Payment[]> {
    const response = await api.get<Payment[]>(`${this.baseUrl}/${id}/payments/`);
    return response.data;
  }

  async getInvoiceStatistics(): Promise<InvoiceStatistics> {
    const response = await api.get<InvoiceStatistics>(`${this.baseUrl}/statistics/`);
    return response.data;
  }

  async getOverdueInvoices(params?: { page?: number }): Promise<InvoiceListResponse> {
    const response = await api.get<InvoiceListResponse>(`${this.baseUrl}/overdue/`, { params });
    return response.data;
  }

  // Payment operations
  async getPayments(params?: {
    page?: number;
    invoice?: number;
    start_date?: string;
    end_date?: string;
  }): Promise<{ results: Payment[]; count: number }> {
    const response = await api.get(this.paymentsUrl, { params });
    return response.data;
  }

  async reversePayment(paymentId: number): Promise<{ status: string }> {
    const response = await api.post(`${this.paymentsUrl}/${paymentId}/reverse/`);
    return response.data;
  }

  async getPaymentSummary(startDate?: string, endDate?: string): Promise<PaymentSummary> {
    const params: any = {};
    if (startDate) params.start_date = startDate;
    if (endDate) params.end_date = endDate;
    const response = await api.get(`${this.paymentsUrl}/summary/`, { params });
    return response.data;
  }
}

export default new InvoiceService();