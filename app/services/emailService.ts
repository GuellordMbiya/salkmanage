// services/emailService.ts

import {api} from '@/lib/api'; // Votre instance axios configurée

export interface EmailTemplate {
  id: number;
  name: string;
  subject: string;
  content: string;
  html_content: string;
  category: 'invoice' | 'payment' | 'reminder' | 'welcome' | 'custom';
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface EmailLog {
  id: number;
  to_email: string;
  to_name: string;
  subject: string;
  content: string;
  status: 'pending' | 'sent' | 'failed' | 'opened' | 'clicked';
  error_message?: string;
  sent_at?: string;
  opened_at?: string;
  client?: number;
  invoice?: number;
  tracking_id: string;
  created_at: string;
}

export interface SendEmailData {
  to_email: string;
  to_name?: string;
  subject: string;
  content: string;
  template_id?: number;
  invoice_id?: number;
  client_id?: number;
  attachments?: Array<{
    filename: string;
    content: string;
    mime_type: string;
  }>;
  cc?: string[];
  bcc?: string[];
  context?: Record<string, any>;
}

export interface BulkSendEmailData {
  client_ids: number[];
  template_id: number;
  invoice_id?: number;
  template_type?: string;
  context?: Record<string, any>;
  attachments?: any[];
}

export const emailService = {
  /**
   * Envoyer un email simple
   */
  sendEmail: async (data: SendEmailData): Promise<{ tracking_id: string }> => {
    const response = await api.post('/emails/send/', data);
    return response.data;
  },

  /**
   * Envoyer des emails en masse
   */
  sendBulkEmail: async (data: BulkSendEmailData): Promise<{ tracking_ids: string[] }> => {
    const response = await api.post('/emails/bulk-send/', data);
    return response.data;
  },

  /**
   * Récupérer tous les templates d'email
   */
  getTemplates: async (): Promise<EmailTemplate[]> => {
    const response = await api.get('/emails/templates/');
    return response.data;
  },

  /**
   * Récupérer un template spécifique
   */
  getTemplate: async (id: number): Promise<EmailTemplate> => {
    const response = await api.get(`/emails/templates/${id}/`);
    return response.data;
  },

  /**
   * Créer un nouveau template
   */
  createTemplate: async (data: Partial<EmailTemplate>): Promise<EmailTemplate> => {
    const response = await api.post('/emails/templates/', data);
    return response.data;
  },

  /**
   * Mettre à jour un template
   */
  updateTemplate: async (id: number, data: Partial<EmailTemplate>): Promise<EmailTemplate> => {
    const response = await api.put(`/emails/templates/${id}/`, data);
    return response.data;
  },

  /**
   * Supprimer un template
   */
  deleteTemplate: async (id: number): Promise<void> => {
    await api.delete(`/emails/templates/${id}/`);
  },

  /**
   * Prévisualiser un template avec un contexte
   */
  previewTemplate: async (id: number, context: Record<string, any>): Promise<{ subject: string; html_content: string }> => {
    const response = await api.post(`/api/emails/templates/${id}/preview/`, { context });
    return response.data;
  },

  /**
   * Dupliquer un template
   */
  duplicateTemplate: async (id: number): Promise<EmailTemplate> => {
    const response = await api.post(`/api/emails/templates/${id}/duplicate/`);
    return response.data;
  },

  /**
   * Récupérer l'historique des emails
   */
  getLogs: async (params?: {
    page?: number;
    status?: string;
    client_id?: number;
    invoice_id?: number;
    search?: string;
  }): Promise<{
    results: EmailLog[];
    count: number;
    next: string | null;
    previous: string | null;
  }> => {
    const response = await api.get('/api/emails/logs/', { params });
    return response.data;
  },

  /**
   * Récupérer les détails d'un log d'email
   */
  getLogDetail: async (id: number): Promise<EmailLog> => {
    const response = await api.get(`/api/emails/logs/${id}/`);
    return response.data;
  },

  /**
   * Renvoyer un email
   */
  resendEmail: async (id: number): Promise<{ status: string }> => {
    const response = await api.post(`/api/emails/logs/${id}/resend/`);
    return response.data;
  },

  /**
   * Obtenir les statistiques des emails
   */
  getStatistics: async (): Promise<{
    total_sent: number;
    total_opened: number;
    total_failed: number;
    open_rate: number;
    by_category: Record<string, number>;
    by_status: Record<string, number>;
  }> => {
    const response = await api.get('/emails/logs/statistics/');
    return response.data;
  },

  /**
   * Envoyer un email de facture
   */
  sendInvoiceEmail: async (
    invoiceId: number,
    toEmail: string,
    templateType: string = 'INVOICE_SENT',
    context?: Record<string, any>
  ): Promise<{ tracking_id: string }> => {
    const response = await api.post('/emails/send-invoice/', {
      invoice_id: invoiceId,
      to_email: toEmail,
      template_type: templateType,
      context: context || {}
    });
    return response.data;
  },

  /**
   * Envoyer un email de rappel pour les factures en retard
   */
  sendOverdueReminder: async (invoiceId: number, toEmail: string): Promise<{ tracking_id: string }> => {
    const response = await api.post('/emails/send-overdue-reminder/', {
      invoice_id: invoiceId,
      to_email: toEmail
    });
    return response.data;
  },

  /**
   * Envoyer un email de confirmation de paiement
   */
  sendPaymentConfirmation: async (
    invoiceId: number,
    toEmail: string,
    paymentAmount: number
  ): Promise<{ tracking_id: string }> => {
    const response = await api.post('/api/emails/send-payment-confirmation/', {
      invoice_id: invoiceId,
      to_email: toEmail,
      payment_amount: paymentAmount
    });
    return response.data;
  }
};