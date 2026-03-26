import { api } from "@/lib/api"
// Service des clients
export const clientService = {
  getAll: async (params?: any) => {
    const response = await api.get('/clients/clients/', { params })
    const {results} = response.data
    return results
  },
  
  getById: async (id: number) => {
    const response = await api.get(`/clients/clients/${id}/`)
    return response.data
  },
  
  create: async (data: any) => {
    const response = await api.post('/clients/clients/', data)     
    return response.data
  },
  
  update: async (id: number, data: any) => {
    const response = await api.put(`/clients/clients/${id}/`, data)
    return response.data
  },
  
  delete: async (id: number) => {
    const response = await api.delete(`/clients/clients/${id}/`)
    return response.data
  },
}