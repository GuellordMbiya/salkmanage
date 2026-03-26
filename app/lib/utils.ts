import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import { format } from "date-fns"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
  }).format(amount)
}

export function formatDate(date: string | Date): string {
  if (!date) return 'N/A'
  return format(new Date(date), 'dd/MM/yyyy')
}

export function formatDateTime(date: string | Date): string {
  if (!date) return 'N/A'
  return format(new Date(date), 'dd/MM/yyyy HH:mm')
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    'DRAFT': 'bg-gray-100 text-gray-800',
    'SENT': 'bg-blue-100 text-blue-800',
    'CONFIRMED': 'bg-yellow-100 text-yellow-800',
    'PAID': 'bg-green-100 text-green-800',
    'CANCELLED': 'bg-red-100 text-red-800',
    'PENDING': 'bg-orange-100 text-orange-800',
    'OVERDUE': 'bg-red-100 text-red-800',
  }
  return colors[status] || 'bg-gray-100 text-gray-800'
}

export function generateQuotationNumber(): string {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0')
  return `COT-${year}${month}-${random}`
}

export function calculateCustomsValue(
  goodsValue: number,
  freight: number,
  insurance: number
): number {
  return goodsValue + freight + insurance
}

export function calculateDuty(customsValue: number, dutyRate: number): number {
  return (customsValue * dutyRate) / 100
}

export function calculateVAT(
  customsValue: number,
  dutyAmount: number,
  statisticalFee: number,
  vatRate: number
): number {
  const vatBase = customsValue + dutyAmount + statisticalFee
  return (vatBase * vatRate) / 100
}