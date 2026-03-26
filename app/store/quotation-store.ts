import { create } from 'zustand'
import { Quotation, Invoice } from '../types'

interface QuotationState {
  quotations: Quotation[]
  selectedQuotation: Quotation | null
  quotationInvoices: Record<number, Invoice | null> // Cache des factures par ID de cotation
  isLoading: boolean
  
  // Actions
  setQuotations: (quotations: Quotation[]) => void
  addQuotation: (quotation: Quotation) => void
  updateQuotation: (id: number, quotation: Partial<Quotation>) => void
  deleteQuotation: (id: number) => void
  setSelectedQuotation: (quotation: Quotation | null) => void
  setQuotationInvoice: (quotationId: number, invoice: Invoice | null) => void
  setIsLoading: (loading: boolean) => void
  
  // Getters
  getQuotationInvoice: (quotationId: number) => Invoice | null
  getQuotationsWithInvoices: () => Array<Quotation & { invoice?: Invoice }>
  
  // Calculs
  calculateTotalRevenue: () => number
  getPendingQuotations: () => Quotation[]
  getRecentQuotations: (limit?: number) => Quotation[]
}

export const useQuotationStore = create<QuotationState>((set, get) => ({
  quotations: [],
  selectedQuotation: null,
  quotationInvoices: {},
  isLoading: false,
  
  setQuotations: (quotations) => set({ quotations }),
  
  addQuotation: (quotation) =>
    set((state) => ({
      quotations: [quotation, ...state.quotations],
    })),
    
  updateQuotation: (id, updates) =>
    set((state) => ({
      quotations: state.quotations.map((q) =>
        q.id === id ? { ...q, ...updates } : q
      ),
      selectedQuotation:
        state.selectedQuotation?.id === id
          ? { ...state.selectedQuotation, ...updates }
          : state.selectedQuotation,
    })),
    
  deleteQuotation: (id) =>
    set((state) => ({
      quotations: state.quotations.filter((q) => q.id !== id),
      selectedQuotation:
        state.selectedQuotation?.id === id ? null : state.selectedQuotation,
      quotationInvoices: Object.fromEntries(
        Object.entries(state.quotationInvoices).filter(([key]) => Number(key) !== id)
      ),
    })),
    
  setSelectedQuotation: (quotation) => set({ selectedQuotation: quotation }),
  
  setQuotationInvoice: (quotationId, invoice) =>
    set((state) => ({
      quotationInvoices: {
        ...state.quotationInvoices,
        [quotationId]: invoice,
      },
    })),
    
  setIsLoading: (isLoading) => set({ isLoading }),
  
  getQuotationInvoice: (quotationId) => {
    const { quotationInvoices } = get()
    return quotationInvoices[quotationId] || null
  },
  
  getQuotationsWithInvoices: () => {
    const { quotations, quotationInvoices } = get()
    return quotations.map((quotation) => ({
      ...quotation,
      invoice: quotationInvoices[quotation.id] || undefined,
    }))
  },
  
  calculateTotalRevenue: () => {
    const { quotations } = get()
    return quotations.reduce((total, q) => total + (q.total_amount || 0), 0)
  },
  
  getPendingQuotations: () => {
    const { quotations } = get()
    return quotations.filter((q) => q.status === 'SENT' || q.status === 'CONFIRMED')
  },
  
  getRecentQuotations: (limit = 5) => {
    const { quotations } = get()
    return [...quotations]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, limit)
  },
}))