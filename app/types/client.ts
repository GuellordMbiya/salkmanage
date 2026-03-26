// types/client.ts
export interface Client {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  tax_id?: string;
  created_at: string;
  updated_at: string;
  created_by?: number;
  created_by_name?: string;
}

export interface CreateClientData {
  name: string;
  email: string;
  phone: string;
  address: string;
  tax_id?: string;
}

export interface UpdateClientData {
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  tax_id?: string;
}

export interface ClientListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Client[];
}