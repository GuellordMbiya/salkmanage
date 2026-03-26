import axios from 'axios'
import { toast } from 'sonner'
import Cookies from 'js-cookie'
import { User } from '@/types/user';
import { Task, TaskCreateData, TaskUpdateData, TaskFilters, TaskStats, TaskComment } from '@/types/task';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Intercepteur pour ajouter le token JWT
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

// Intercepteur pour gérer les erreurs
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        window.location.href = '/login'
      }
    }
    
    const message = error.response?.data?.detail || 
                   error.response?.data?.message || 
                   'Une erreur est survenue'
    
    toast.error(message)
    
    return Promise.reject(error)
  }
)

// Service d'authentification
export const authService = {
  login: async (username: string, password: string) => {
    console.log(username, password)
    const response = await api.post('/auth/login/', { username, password })
    console.log(response.data)
    if (typeof window !== 'undefined') {
      Cookies.set('access_token', response.data.access, {
      expires: 1,
      sameSite: 'lax',
  })

      Cookies.set('refresh_token', response.data.refresh, {
        expires: 7,
        sameSite: 'lax',
      })
      localStorage.setItem('access_token', response.data.access)
      localStorage.setItem('refresh_token', response.data.refresh)
    }
    return response.data
  },
  register: async (data: any) => {
    const response = await api.post('/auth/register/', data)
    return response.data
  },


  // ================
  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
    }
  },
  
  refreshToken: async () => {
    const refresh = localStorage.getItem('refresh_token')
    if (!refresh) throw new Error('No refresh token')
    
    const response = await api.post('/auth/refresh/', { refresh })
    localStorage.setItem('access_token', response.data.access)
    return response.data
  },
  
  getCurrentUser: async () => {
    const response = await api.get('/auth/me/')
    return response.data
  },
}

// Users Services
export const userService = {
  async getUsers(params?: {
    role?: string;
    is_active?: boolean;
    is_verified?: boolean;
    search?: string;
  }): Promise<User[]> {
    const response = await api.get('/users/users/', { params });
    const {results} = response.data
    console.log(results)
    return results;
  },

  async getUser(id: number): Promise<User> {
    const response = await api.get(`/users/users/${id}/`);
    console.log(response)
    return response.data;
  },

  async createUser(data: FormData | Partial<User>): Promise<User> {
    console.log(data)
    const isFormData = data instanceof FormData;
    const response = await api.post('/users/register/', data, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
    });
    return response.data;
  },

  async updateUser(id: number, data: FormData | Partial<User>): Promise<User> {
    const isFormData = data instanceof FormData;
    const response = await api.patch(`/users/users/${id}/`, data, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
    });
    return response.data;
  },

  async deleteUser(id: number): Promise<void> {
    await api.delete(`/users/users/${id}/`);
  },

  async getUserStats(id: number): Promise<any> {
    const response = await api.get(`/users/users/${id}/stats/`);
    return response.data;
  },

  async getUserActivity(id: number): Promise<any> {
    const response = await api.get(`/users/users/${id}/activity/`);
    return response.data;
  },

  async resetPassword(id: number): Promise<void> {
    await api.post(`/users/users/${id}/reset-password/`);
  },

  async deactivateUser(id: number): Promise<void> {
    await api.post(`/users/users/${id}/deactivate/`);
  }
};


// Service des cotations
export const quotationService = {
  getAll: async (params?: any) => {
    const response = await api.get('/quotations/quotations/', { params })
    const {results} = response.data
    return results
  },
  
  getById: async (id: number) => {
    const response = await api.get(`/quotations/quotations/${id}/`)
    return response.data
  },
  
  create: async (data: {
    client: number;
    reference?: string;
    goods_description: string;
    hs_code: number;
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
  }) => {
    const response = await api.post('/quotations/quotations/', data)
    return response.data
  },
  
  update: async (id: number, data: any) => {
    const response = await api.patch(`/quotations/quotations/${id}/`, data)
    return response.data
  },
  
  delete: async (id: number) => {
    const response = await api.delete(`/quotations/quotations/${id}/`)
    return response.data
  },
  
  calculate: async (id: number) => {
    const response = await api.post(`/quotations/quotations/${id}/calculate/`)
    return response.data
  },
  
  generateInvoice: async (id: number) => {
    const response = await api.post(`/quotations/quotations/${id}/generate-invoice/`)
    return response.data
  },
  
  exportPDF: async (id: number) => {
    const response = await api.get(`/quotations/quotations/${id}/export-pdf/`, {
      responseType: 'blob',
    })
    return response.data
  },
}

// Service des factures
export const invoiceService = {
  getAll: async (params?: any) => {
    const response = await api.get('/invoices/invoices/', { params })
    return response.data
  },
  
  getById: async (id: number) => {
    const response = await api.get(`/invoices/invoices/${id}/`)
    return response.data
  },
  
  getByQuotation: async (quotationId: number) => {
    const response = await api.get('/invoices/invoices/', { 
      params: { quotation: quotationId } 
    })
    return response.data
  },
  
  downloadPDF: async (id: number) => {
    const response = await api.get(`/invoices/${id}/download/`, {
      responseType: 'blob',
    })
    return response.data
  },
  
  sendEmail: async (id: number) => {
    const response = await api.post(`/invoices/invoices/${id}/send-email/`)
    return response.data
  },
  
  updatePaymentStatus: async (id: number, status: string) => {
    const response = await api.patch(`/invoices/invoices/${id}/`, {
      payment_status: status,
    })
    return response.data
  },
}

// Service du dashboard
export const dashboardService = {
  getStats: async () => {
    const response = await api.get('/dashboard/stats/')
    return response.data
  },
  
  getRecentQuotations: async () => {
    const response = await api.get('/dashboard/recent-quotations/')
    return response.data
  },
  
  getMonthlyActivity: async (year?: number, month?: number) => {
    const params: any = {}
    if (year) params.year = year
    if (month) params.month = month
    
    const response = await api.get('/dashboard/monthly-activity/', { params })
    return response.data
  },
  
  getTopClients: async (limit: number = 5) => {
    const response = await api.get('/dashboard/top-clients/', { params: { limit } })
    return response.data
  },
  
  getQuotationStatusSummary: async () => {
    const response = await api.get('/dashboard/quotation-status-summary/')
    return response.data
  },
}

// Service des codes SH (HS Codes)
export const hsCodeService = {
  search: async (query: string) => {
    const response = await api.get('/taxes/hs-codes/lookup/', { params: { search: query } })
    return response
  },
  
  getById: async (id: number) => {
    const response = await api.get(`/taxes/hs-codes/${id}/`)
    return response.data
  },
  
  getAll: async (params?: any) => {
    const response = await api.get('/taxes/hs-codes/', { params })
    return response.data
  },
  
  create: async (data: any) => {
    const response = await api.post('/taxes/hs-codes/', data)
    return response.data
  },
  
  update: async (id: number, data: any) => {
    const response = await api.put(`/taxes/hs-codes/${id}/`, data)
    return response.data
  },
  
  delete: async (id: number) => {
    const response = await api.delete(`/taxes/hs-codes/${id}/`)
    return response.data
  },
  
  getByCode: async (code: string) => {
    const response = await api.get('/taxes/hs-codes/', { params: { code } })
    return response.data
  },
}

/**
 * SERVICE DES DÉPARTEMENTS
 */
export const departmentService = {
  getAll: async (params?: {
    search?: string;
    location?: string;
    ordering?: string;
    page?: number;
    page_size?: number;
  }) => {
    const response = await api.get('/departments/departments/', { params })
    if (response.data && typeof response.data === 'object' && 'results' in response.data) {
      return response.data
    }
    return response.data
  },

  getById: async (id: number) => {
    const response = await api.get(`/departments/departments/${id}/`)
    return response.data
  },

  create: async (data: {
    name?: string;
    department_name?: string;
    description?: string;
    location: string;
  }) => {
    const response = await api.post('/departments/departments/', data)
    return response.data
  },

  update: async (id: number, data: {
    name?: string;
    description: string;
    location?: string;
  }) => {
    const response = await api.put(`/departments/departments/${id}/`, data)
    return response.data
  },

  patch: async (id: number, data: Partial<{
    name: string;
    description: string;
    location: string;
  }>) => {
    const response = await api.patch(`/departments/departments/${id}/`, data)
    return response.data
  },

  delete: async (id: number) => {
    const response = await api.delete(`/departments/departments/${id}/`)
    return response.data
  },

  getAgents: async (id: number) => {
    const response = await api.get(`/departments/departments/${id}/agents/`)
    return response.data
  },

  getStats: async () => {
    const response = await api.get('/departments/departments/stats/')
    return response.data
  },

  getLocations: async () => {
    const departments = await departmentService.getAll({ page_size: 100 })
    const departmentsList = Array.isArray(departments) ? departments : departments.results || []
    const locations = [...new Set(departmentsList.map((dept: any) => dept.location))]
    return locations.sort()
  },

  getByLocation: async (location: string) => {
    return departmentService.getAll({ location })
  },

  search: async (searchTerm: string) => {
    return departmentService.getAll({ search: searchTerm })
  },

  getOrdered: async (orderBy: 'name' | 'created_at' | '-name' | '-created_at') => {
    return departmentService.getAll({ ordering: orderBy })
  },
}


// Types pour les départements
export interface Department {
  id: number;
  name: string;
  department_name?: string; 
  description: string;
  location: string;
  created_at: string;
}

export interface DepartmentDetail extends Department {
  agent_count?: number;
  agents?: Array<{
    id: number;
    name: string;
    email: string;
    role: string;
    is_active_agent: boolean;
  }>;
}

export interface DepartmentStats {
  id: number;
  name: string;
  location: string;
  agent_count: number;
}