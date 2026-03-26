// hooks/useInvoice.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { message } from 'antd';
import invoiceService from '../services/invoiceService';
import {
  Invoice,
  CreateInvoiceData,
  UpdateInvoiceData,
  CreatePaymentData,
  InvoiceItem,
  InvoiceStatistics
} from '../types/invoice';
import { Console } from 'console';

// Query keys
export const invoiceKeys = {
  all: ['invoices'] as const,
  lists: () => [...invoiceKeys.all, 'list'] as const,
  list: (filters: any) => [...invoiceKeys.lists(), filters] as const,
  details: () => [...invoiceKeys.all, 'detail'] as const,
  detail: (id: number) => [...invoiceKeys.details(), id] as const,
  statistics: () => [...invoiceKeys.all, 'statistics'] as const,
  overdue: () => [...invoiceKeys.all, 'overdue'] as const,
  payments: (id: number) => [...invoiceKeys.detail(id), 'payments'] as const,
};

// Hook for getting invoices list
export const useInvoices = (params?: {
  page?: number;
  status?: string;
  client?: number;
  search?: string;
  ordering?: string;
}) => {
  return useQuery({
    queryKey: invoiceKeys.list(params),
    queryFn: () => invoiceService.getInvoices(params),
  });
};

// Hook for getting single invoice
export const useInvoice = (id: number) => {
  return useQuery({
    queryKey: invoiceKeys.detail(id),
    queryFn: () => invoiceService.getInvoiceById(id),
    enabled: !!id,
  });
};

// Hook for creating invoice
export const useCreateInvoice = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateInvoiceData) => invoiceService.createInvoice(data),
   
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: invoiceKeys.lists() });
      message.success('Facture créée avec succès');
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || 'Erreur lors de la création de la facture');
    },
  });
};

// Hook for updating invoice
export const useUpdateInvoice = (id: number) => {
  console.log()
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateInvoiceData) => invoiceService.updateInvoice(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: invoiceKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: invoiceKeys.lists() });
      message.success('Facture mise à jour avec succès');
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || 'Erreur lors de la mise à jour de la facture');
    },
  });
};

// Hook for deleting invoice
export const useDeleteInvoice = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => invoiceService.deleteInvoice(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: invoiceKeys.lists() });
      message.success('Facture supprimée avec succès');
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || 'Erreur lors de la suppression de la facture');
    },
  });
};

// Hook for sending invoice
export const useSendInvoice = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => invoiceService.sendInvoice(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: invoiceKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: invoiceKeys.lists() });
      message.success('Facture envoyée avec succès');
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || 'Erreur lors de l\'envoi de la facture');
    },
  });
};

// Hook for cancelling invoice
export const useCancelInvoice = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => invoiceService.cancelInvoice(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: invoiceKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: invoiceKeys.lists() });
      message.success('Facture annulée avec succès');
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || 'Erreur lors de l\'annulation de la facture');
    },
  });
};

// Hook for duplicating invoice
export const useDuplicateInvoice = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => invoiceService.duplicateInvoice(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: invoiceKeys.lists() });
      message.success('Facture dupliquée avec succès');
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || 'Erreur lors de la duplication de la facture');
    },
  });
};

// Hook for adding payment to invoice
export const useAddPayment = (invoiceId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreatePaymentData) => invoiceService.addPayment(invoiceId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: invoiceKeys.detail(invoiceId) });
      queryClient.invalidateQueries({ queryKey: invoiceKeys.payments(invoiceId) });
      message.success('Paiement ajouté avec succès');
    },
    onError: (error: any) => {
      message.error(error.response?.data?.message || 'Erreur lors de l\'ajout du paiement');
    },
  });
};

// Hook for getting invoice statistics
export const useInvoiceStatistics = () => {
  return useQuery({
    queryKey: invoiceKeys.statistics(),
    queryFn: () => invoiceService.getInvoiceStatistics(),
  });
};

// Hook for getting overdue invoices
export const useOverdueInvoices = (params?: { page?: number }) => {
  return useQuery({
    queryKey: [...invoiceKeys.overdue(), params],
    queryFn: () => invoiceService.getOverdueInvoices(params),
  });
};