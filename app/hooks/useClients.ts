// hooks/useClients.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { message } from 'antd';
import { clientService } from "@/services/clientService"
import { Client, CreateClientData, UpdateClientData, ClientListResponse } from '@/types/client';

// Query keys
export const clientKeys = {
  all: ['clients'] as const,
  lists: () => [...clientKeys.all, 'list'] as const,
  list: (filters: any) => [...clientKeys.lists(), filters] as const,
  details: () => [...clientKeys.all, 'detail'] as const,
  detail: (id: number) => [...clientKeys.details(), id] as const,
};

// Hook for getting clients list
export const useClients = (params?: {
  page?: number;
  search?: string;
  ordering?: string;
}) => {
  return useQuery({
    queryKey: clientKeys.list(params),
    queryFn: () => clientService.getAll(params),
  });
};

// Hook for getting single client
export const useClient = (id: number) => {
  return useQuery({
    queryKey: clientKeys.detail(id),
    queryFn: () => clientService.getById(id),
    enabled: !!id,
  });
};

// Hook for creating client
export const useCreateClient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateClientData) => clientService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: clientKeys.lists() });
      message.success('Client créé avec succès');
    },
    onError: (error: any) => {
      message.error(error.response?.data?.detail || 'Erreur lors de la création du client');
    },
  });
};

// Hook for updating client
export const useUpdateClient = (id: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateClientData) => clientService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: clientKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: clientKeys.lists() });
      message.success('Client mis à jour avec succès');
    },
    onError: (error: any) => {
      message.error(error.response?.data?.detail || 'Erreur lors de la mise à jour du client');
    },
  });
};

// Hook for deleting client
export const useDeleteClient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => clientService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: clientKeys.lists() });
      message.success('Client supprimé avec succès');
    },
    onError: (error: any) => {
      message.error(error.response?.data?.detail || 'Erreur lors de la suppression du client');
    },
  });
};