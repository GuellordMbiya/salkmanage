// app/invoices/[id]/page.tsx
'use client'

import { useEffect, useRef, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  ArrowLeft,
  Mail,
  Printer,
  Edit,
  Download,
  Send,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
} from 'lucide-react'
import { invoiceService } from '@/lib/api'
import { formatCurrency, formatDate } from '@/app/lib/utils'
import { Invoice } from '@/types/invoice'
import { toast } from 'sonner'
import { useReactToPrint } from 'react-to-print'
import { EmailSender } from '@/components/Email/EmailSender'

// Status configuration
const getStatusConfig = (status: string) => {
  const configs: Record<string, { label: string; color: string; icon: any }> = {
    draft: { label: 'Brouillon', color: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300', icon: FileText },
    sent: { label: 'Envoyé', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400', icon: Send },
    paid: { label: 'Payé', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400', icon: CheckCircle },
    overdue: { label: 'En retard', color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400', icon: AlertCircle },
    cancelled: { label: 'Annulé', color: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300', icon: XCircle },
    partially_paid: { label: 'Partiellement payé', color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400', icon: Clock },
  }
  return configs[status] || configs.draft
}

export default function InvoiceDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [invoice, setInvoice] = useState<Invoice | null>(null)
  const [loading, setLoading] = useState(true)
  const invoiceRef = useRef<HTMLDivElement>(null)
  const [emailModalVisible, setEmailModalVisible] = useState(false)

  useEffect(() => {
    if (params.id) loadInvoice()
  }, [params.id])

  const loadInvoice = async () => {
    try {
      const data = await invoiceService.getById(Number(params.id))
      setInvoice(data)
    } catch {
      toast.error('Erreur lors du chargement de la facture')
      router.push('/invoices')
    } finally {
      setLoading(false)
    }
  }

  const handlePrint = useReactToPrint({
    contentRef: invoiceRef,
    documentTitle: `facture-${invoice?.invoice_number || ''}`,
    onAfterPrint: () => {
      toast.success('Document envoyé à l\'imprimante')
    },
    onPrintError: (error) => {
      console.error(error)
      toast.error('Erreur lors de l\'impression')
    },
  })

  const handleDownloadPDF = () => {
    toast.info('Cliquez sur "Enregistrer en PDF" dans la boîte de dialogue d\'impression')
    handlePrint()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!invoice) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <FileText className="h-16 w-16 text-muted-foreground mb-4" />
        <h2 className="text-xl font-semibold mb-2">Facture introuvable</h2>
        <p className="text-muted-foreground mb-4">La facture que vous recherchez n'existe pas</p>
        <Button asChild>
          <Link href="/invoices">Retour aux factures</Link>
        </Button>
      </div>
    )
  }

  const statusConfig = getStatusConfig(invoice.status)
  const StatusIcon = statusConfig.icon
  const isOverdue = invoice.status === 'overdue'
  const balanceDue = invoice.total_amount - (invoice.amount_paid || 0)

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <Link href="/invoices">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Retour
              </Button>
            </Link>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-bold tracking-tight">
                  Facture {invoice.invoice_number}
                </h1>
                <Badge className={statusConfig.color}>
                  <StatusIcon className="h-3 w-3 mr-1" />
                  {statusConfig.label}
                </Badge>
              </div>
              <p className="text-muted-foreground mt-1">
                Créée le {formatDate(invoice.created_at || invoice.issue_date)}
              </p>
            </div>
          </div>

          <div className="flex gap-2 print:hidden">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setEmailModalVisible(true)}
            >
              <Mail className="mr-2 h-4 w-4" />
              Email
            </Button>
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <Printer className="mr-2 h-4 w-4" />
              Imprimer
            </Button>
            <Button variant="outline" size="sm" onClick={handleDownloadPDF}>
              <Download className="mr-2 h-4 w-4" />
              PDF
            </Button>
            <Button size="sm" onClick={() => router.push(`/invoices/${invoice.id}/edit`)}>
              <Edit className="mr-2 h-4 w-4" />
              Modifier
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Invoice Display */}
          <div className="lg:col-span-2">
            <Card className="overflow-hidden">
              <div className="p-8 print:p-0">
                {/* A4 Style Invoice */}
                <div
                  ref={invoiceRef}
                  className="relative bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                >
                  {/* Watermark */}
                  {invoice.status === 'paid' && (
                    <div className="absolute inset-0 flex items-center justify-center text-6xl font-bold rotate-[-30deg] pointer-events-none opacity-10 dark:opacity-5 text-black dark:text-white">
                      PAID
                    </div>
                  )}

                  {/* Invoice Header */}
                  <div className="flex justify-between items-start mb-8">
                    <div>
                      <div className="flex items-center gap-3 mb-3">
                        <img 
                          src="/images/Logo.png" 
                          alt="Logo" 
                          style={{ width: '100px' }}
                        />
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            RCCM: CD/LSHI/22-B-020705<br/>
                            NIF: A2216659H<br/>
                            ID NAT: 05-H5300-N05818D<br/>
                            Siège Social: 4B, Avenue du Parc coin Chaussée LD Kabila,<br/>
                            Commune Lubumbashi, Haut-Katanga.<br/>
                            Tél: +243 819738633, +243 976161662
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <h1 className="text-2xl font-bold">FACTURE</h1>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        N°: {invoice.invoice_number}
                      </p>
                      <Badge className={`mt-2 ${statusConfig.color}`}>
                        {statusConfig.label}
                      </Badge>
                    </div>
                  </div>

                  {/* Client Info */}
                  <div className="grid grid-cols-2 gap-6 mb-8">
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                        Facturé à
                      </p>
                      <p className="font-semibold">{invoice.client_name}</p>
                      {/* {invoice?.client_email && (
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {invoice?.client_email}
                        </p>
                      )} */}
                    </div>
                    <div className="text-right">
                      <div className="space-y-1">
                        <div className="flex justify-between gap-4">
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            Date d'émission:
                          </span>
                          <span className="text-sm font-medium">{formatDate(invoice.issue_date)}</span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            Date d'échéance:
                          </span>
                          <span className={`text-sm font-medium ${isOverdue ? 'text-red-600' : ''}`}>
                            {formatDate(invoice.due_date)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Items Table */}
                  <div className="overflow-x-auto mb-8">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-200 dark:border-gray-700">
                          <th className="text-left py-3">Description</th>
                          <th className="text-right py-3">Qté</th>
                          <th className="text-right py-3">Prix unit.</th>
                          <th className="text-right py-3">TVA</th>
                          <th className="text-right py-3">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {invoice.items?.map((item) => (
                          <tr key={item.id} className="border-b border-gray-100 dark:border-gray-800">
                            <td className="py-3">{item.description}</td>
                            <td className="text-right py-3">{item.quantity}</td>
                            <td className="text-right py-3">
                              {formatCurrency(item.unit_price, invoice.currency)}
                            </td>
                            <td className="text-right py-3">{item.tax_rate || 0}%</td>
                            <td className="text-right py-3 font-medium">
                              {formatCurrency(item.total || 0, invoice.currency)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Summary */}
                  <div className="flex justify-end">
                    <div className="w-full max-w-xs space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500 dark:text-gray-400">
                          Sous-total HT
                        </span>
                        <span>{formatCurrency(invoice.subtotal, invoice.currency)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500 dark:text-gray-400">
                          Taxes (TVA)
                        </span>
                        <span>{formatCurrency(invoice.tax_amount, invoice.currency)}</span>
                      </div>
                      {/* {invoice.discount > 0 && (
                        <div className="flex justify-between text-sm text-red-600">
                          <span>Remise ({invoice.discount_type === 'percentage' ? `${invoice.discount}%` : 'Fixe'})</span>
                          <span>-{formatCurrency(invoice.discount_amount || 0, invoice.currency)}</span>
                        </div>
                      )} */}
                      <div className="border-t pt-2 border-gray-200 dark:border-gray-700">
                        <div className="flex justify-between text-lg font-bold">
                          <span>Total TTC</span>
                          <span className="text-green-600">
                            {formatCurrency(invoice.total_amount, invoice.currency)}
                          </span>
                        </div>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-green-600">Payé</span>
                        <span className="text-green-600">
                          {formatCurrency(invoice.amount_paid, invoice.currency)}
                        </span>
                      </div>
                      {balanceDue > 0 && invoice.status !== 'paid' && (
                        <div className="flex justify-between text-sm font-medium text-red-600">
                          <span>Reste à payer</span>
                          <span>{formatCurrency(balanceDue, invoice.currency)}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Notes */}
                  <div className="mt-10 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <p className="text-sm font-medium mb-2">Conditions de paiement:</p>
                    <p className="text-sm text-muted-foreground">
                      Notre facture est payable dans 14 jours dès la réception du camion des marchandises
                    </p>
                    <div className="mt-4 space-y-1">
                      <p className="text-xs text-muted-foreground">
                        Intitulé du compte: SALK PRODUCTION SARL
                      </p>
                      <p className="text-xs text-muted-foreground">
                        N° Compte: 05100-75130-00855501003-65
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Devise: USD
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Swift: RAWBCDKI
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Bank: RAWBANK
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Sidebar - Additional Info */}
          <div className="space-y-6">
            {/* Payment Status Card */}
            <Card>
              <CardHeader>
                <CardTitle>Statut de paiement</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Montant total</span>
                  <span className="font-bold text-lg">
                    {formatCurrency(invoice.total_amount, invoice.currency)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Déjà payé</span>
                  <span className="text-green-600 font-medium">
                    {formatCurrency(invoice.amount_paid, invoice.currency)}
                  </span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t">
                  <span className="text-muted-foreground">Reste à payer</span>
                  <span className={`font-bold text-lg ${balanceDue > 0 ? 'text-red-600' : 'text-green-600'}`}>
                    {formatCurrency(balanceDue, invoice.currency)}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Payment Methods Card */}
            <Card>
              <CardHeader>
                <CardTitle>Moyens de paiement</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-1">
                  <p className="text-sm font-medium">Bank: RAWBANK</p>
                  <p className="text-xs text-muted-foreground">
                    N° Compte: 05100-75130-00855501003-65
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Swift: RAWBCDKI
                  </p>
                </div>
                <div className="pt-2">
                  <p className="text-xs text-muted-foreground">
                    Intitulé du compte: SALK PRODUCTION SARL
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Actions Card */}
            <Card className="print:hidden">
              <CardHeader>
                <CardTitle>Actions rapides</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => router.push(`/invoices/${invoice.id}/edit`)}
                >
                  <Edit className="mr-2 h-4 w-4" />
                  Modifier la facture
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setEmailModalVisible(true)}
                >
                  <Mail className="mr-2 h-4 w-4" />
                  Envoyer par email
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={handlePrint}
                >
                  <Printer className="mr-2 h-4 w-4" />
                  Imprimer
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={handleDownloadPDF}
                >
                  <Download className="mr-2 h-4 w-4" />
                  Télécharger PDF
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Email Modal */}
        <EmailSender
          visible={emailModalVisible}
          onClose={() => setEmailModalVisible(false)}
          invoiceId={invoice.id}
          clientId={invoice?.client}
          clientEmail={invoice.client_email}
          clientName={invoice?.client_name}
        />
      </div>

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          body {
            background: white;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .print\\:hidden {
            display: none !important;
          }
          .print\\:p-0 {
            padding: 0 !important;
          }
          .page-break {
            page-break-after: avoid;
          }
          .dark\\:bg-gray-800 {
            background-color: white !important;
          }
          .dark\\:text-gray-100 {
            color: black !important;
          }
        }
      `}</style>
    </div>
  )
}