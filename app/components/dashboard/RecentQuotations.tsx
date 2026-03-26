'use client'

import { useState, useEffect } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { formatCurrency, formatDate } from '../../lib/utils'
import { quotationService, invoiceService } from '../../lib/api'
import { Quotation, Invoice } from '../../types'
import Link from 'next/link'

export default function RecentQuotations() {
  const [quotations, setQuotations] = useState<Quotation[]>([])
  const [invoices, setInvoices] = useState<Record<number, Invoice>>({})

  useEffect(() => {
    loadRecentQuotations()
  }, [])

  const loadRecentQuotations = async () => {
    try {
      const data = await quotationService.getAll({
        ordering: '-created_at',
        limit: 5,
      })
      setQuotations(data)
      
      // Charger les factures associées
      const invoicePromises = data.map(async (quote: Quotation) => {
        try {
          const invoiceData = await invoiceService.getByQuotation(quote.id)
          if (invoiceData.data && invoiceData.data.length > 0) {
            return { [quote.id]: invoiceData.data[0] }
          }
        } catch (error) {
          console.error(`Error loading invoice for quotation ${quote.id}:`, error)
        }
        return {}
      })
      
      const invoiceResults = await Promise.all(invoicePromises)
      const invoiceMap = invoiceResults.reduce((acc, curr) => ({ ...acc, ...curr }), {})
      setInvoices(invoiceMap)
    } catch (error) {
      console.error('Error loading recent quotations:', error)
    }
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      DRAFT: { label: 'Brouillon', variant: 'outline' as const },
      SENT: { label: 'Envoyée', variant: 'secondary' as const },
      CONFIRMED: { label: 'Confirmée', variant: 'default' as const },
      PAID: { label: 'Payée', variant: 'success' as const },
      CANCELLED: { label: 'Annulée', variant: 'destructive' as const },
    }
    const config = variants[status] || { label: status, variant: 'outline' as const }
    return <Badge variant={config.variant}>{config.label}</Badge>
  }

  const getInvoiceBadge = (quotationId: number) => {
    const invoice = invoices[quotationId]
    if (!invoice) return null
    
    const variants: Record<string, any> = {
      PENDING: { label: 'En attente', variant: 'outline' as const },
      PARTIAL: { label: 'Partiel', variant: 'warning' as const },
      PAID: { label: 'Payée', variant: 'success' as const },
      OVERDUE: { label: 'En retard', variant: 'destructive' as const },
    }
    const config = variants[invoice.payment_status] || { label: invoice.payment_status, variant: 'outline' as const }
    
    return (
      <Badge variant={config.variant} className="ml-2">
        {config.label}
      </Badge>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>N° Cotation</TableHead>
          <TableHead>Client</TableHead>
          <TableHead>Montant</TableHead>
          <TableHead>Statut</TableHead>
          <TableHead>Date</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
{Array.isArray(quotations) && quotations?.map((quotation) => (
          <TableRow key={quotation.id}>
            <TableCell className="font-medium">
              <Link
                href={`/quotations/${quotation.id}`}
                className="hover:text-primary hover:underline"
              >
                {quotation.quotation_number}
              </Link>
            </TableCell>
            <TableCell>{quotation.client_details?.name}</TableCell>
            <TableCell>
              {formatCurrency(quotation.total_amount || 0, quotation.currency)}
              {getInvoiceBadge(quotation.id)}
            </TableCell>
            <TableCell>{getStatusBadge(quotation.status)}</TableCell>
            <TableCell>{formatDate(quotation.created_at)}</TableCell>
          </TableRow>
        ))} 
      </TableBody>
    </Table>
  )
}