'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  ArrowLeft,
  Edit,
  FileText,
  Printer,
  Mail,
  Download,
  Calculator,
  Copy,
  Share2,
  MoreVertical,
} from 'lucide-react'
import { quotationService, invoiceService } from '@/lib/api'
import { formatCurrency, formatDate, getStatusColor } from '@/app/lib/utils'
import { Quotation, Invoice } from '@/types'
import Link from 'next/link'
import { toast } from 'sonner'

export default function QuotationDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [quotation, setQuotation] = useState<Quotation | null>(null)
  const [invoice, setInvoice] = useState<Invoice | null>(null) // Séparé de la cotation
  const [loading, setLoading] = useState(true)
  const [calculating, setCalculating] = useState(false)
  const [generatingInvoice, setGeneratingInvoice] = useState(false)

  useEffect(() => {
    if (params.id) {
      loadQuotation()
      loadInvoice()
    }
  }, [params.id])

  const loadQuotation = async () => {
    try {
      const data = await quotationService.getById(Number(params.id))
      setQuotation(data)
    } catch (error) {
      console.error('Error loading quotation:', error)
      toast.error('Erreur lors du chargement de la cotation')
    } finally {
      setLoading(false)
    }
  }

  const loadInvoice = async () => {
    try {
      // Chercher si une facture existe pour cette cotation
      const invoices = await invoiceService.getAll({ quotation: params.id })
      if (invoices.data && invoices.data.length > 0) {
        setInvoice(invoices.data[0])
      }
    } catch (error) {
      console.error('Error loading invoice:', error)
    }
  }

  const handleCalculate = async () => {
    setCalculating(true)
    try {
      const updated = await quotationService.calculate(Number(params.id))
      setQuotation(updated)
      toast.success('Calcul effectué avec succès')
    } catch (error) {
      toast.error('Erreur lors du calcul')
    } finally {
      setCalculating(false)
    }
  }

  const handleGenerateInvoice = async () => {
    setGeneratingInvoice(true)
    try {
      const invoice = await quotationService.generateInvoice(Number(params.id))
      toast.success('Facture générée avec succès')
      setInvoice(invoice)
      router.push(`/invoices/${invoice.id}`)
    } catch (error) {
      toast.error('Erreur lors de la génération de la facture')
    } finally {
      setGeneratingInvoice(false)
    }
  }

  const handleDownloadPDF = async () => {
    try {
      // Télécharger la cotation en PDF
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/quotations/${params.id}/export-pdf/`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('access_token')}`,
          },
        }
      )
      
      if (!response.ok) throw new Error('Download failed')
      
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `cotation-${quotation?.quotation_number}.pdf`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
      
      toast.success('PDF téléchargé avec succès')
    } catch (error) {
      toast.error('Erreur lors du téléchargement')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!quotation) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-semibold">Cotation non trouvée</h3>
        <p className="text-muted-foreground mt-2">
          La cotation que vous recherchez n'existe pas ou a été supprimée.
        </p>
        <Button className="mt-4" asChild>
          <Link href="/quotations">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Retour aux cotations
          </Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <Button variant="ghost" size="sm" asChild className="mb-2">
            <Link href="/quotations">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour aux cotations
            </Link>
          </Button>
          <div className="flex items-center gap-4">
            <h1 className="text-3xl font-bold tracking-tight">
              {quotation.quotation_number}
            </h1>
            <Badge variant={
              quotation.status === 'PAID' ? 'success' :
              quotation.status === 'CANCELLED' ? 'destructive' :
              'secondary'
            }>
              {quotation.status_display}
            </Badge>
          </div>
          <p className="text-muted-foreground">
            Cotation créée le {formatDate(quotation.created_at)}
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleCalculate} disabled={calculating}>
            <Calculator className="mr-2 h-4 w-4" />
            {calculating ? 'Calcul...' : 'Recalculer'}
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href={`/quotations/${quotation.id}/edit`}>
              <Edit className="mr-2 h-4 w-4" />
              Modifier
            </Link>
          </Button>
          <Button 
            size="sm" 
            onClick={handleGenerateInvoice} 
            disabled={generatingInvoice || !!invoice}
          >
            <FileText className="mr-2 h-4 w-4" />
            {invoice ? 'Facture existante' : generatingInvoice ? 'Génération...' : 'Générer facture'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Informations principales */}
        <div className="lg:col-span-2 space-y-6">
          {/* Informations client */}
          <Card>
            <CardHeader>
              <CardTitle>Informations client</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium">{quotation.client_details?.name}</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    {quotation.client_details?.address}
                  </p>
                  <div className="mt-2 space-y-1 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">Email:</span>
                      <span>{quotation.client_details?.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">Téléphone:</span>
                      <span>{quotation.client_details?.phone}</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium">Informations cotation</h4>
                  <div className="mt-2 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Référence:</span>
                      <span>{quotation.reference || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Date de validité:</span>
                      <span>{formatDate(quotation.valid_until)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Mode de transport:</span>
                      <span>{quotation.transport_mode_display}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Incoterm:</span>
                      <span>{quotation.incoterm_display}</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Détails marchandise */}
          <Card>
            <CardHeader>
              <CardTitle>Détails de la marchandise</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium">Description</h4>
                  <p className="text-muted-foreground mt-1">
                    {quotation.goods_description}
                  </p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium">Classification douanière</h4>
                    <div className="mt-2 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Code SH:</span>
                        <span className="font-medium">
                          {quotation.hs_code_details?.code}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Description:</span>
                        <span className="text-right">
                          {quotation.hs_code_details?.description}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Pays d'origine:</span>
                        <span>{quotation.country_of_origin}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Pays de provenance:</span>
                        <span>{quotation.country_of_provenance}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium">Spécifications</h4>
                    <div className="mt-2 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Poids brut:</span>
                        <span>{quotation.gross_weight} kg</span>
                      </div>
                      {quotation.net_weight && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Poids net:</span>
                          <span>{quotation.net_weight} kg</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Valeur marchandise:</span>
                        <span className="font-medium">
                          {formatCurrency(quotation.goods_value, quotation.currency)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Calcul des droits et taxes */}
          <Card>
            <CardHeader>
              <CardTitle>Calcul des droits et taxes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Valeur en douane */}
                <div className="rounded-lg bg-muted p-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="font-medium">Valeur en douane</h4>
                      <p className="text-sm text-muted-foreground">
                        Valeur marchandise + Fret + Assurance
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-primary">
                        {formatCurrency(quotation.customs_value || 0, quotation.currency)}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {formatCurrency(quotation.goods_value, quotation.currency)} +{' '}
                        {formatCurrency(quotation.freight_cost, quotation.currency)} +{' '}
                        {formatCurrency(quotation.insurance_cost, quotation.currency)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Détails des taxes */}
                <div className="space-y-3">
                  {quotation.hs_code_details && (
                    <>
                      <div className="flex justify-between items-center">
                        <div>
                          <span>Droits de douane</span>
                          <p className="text-sm text-muted-foreground">
                            Taux: {quotation.hs_code_details.duty_rate}%
                          </p>
                        </div>
                        <span className="font-medium">
                          {formatCurrency(quotation.duty_amount || 0, quotation.currency)}
                        </span>
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <div>
                          <span>Redevance statistique</span>
                          <p className="text-sm text-muted-foreground">
                            Taux: {quotation.hs_code_details.statistical_fee}%
                          </p>
                        </div>
                        <span className="font-medium">
                          {formatCurrency(quotation.statistical_fee_amount || 0, quotation.currency)}
                        </span>
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <div>
                          <span>TVA</span>
                          <p className="text-sm text-muted-foreground">
                            Taux: {quotation.hs_code_details.vat_rate}%
                          </p>
                        </div>
                        <span className="font-medium">
                          {formatCurrency(quotation.vat_amount || 0, quotation.currency)}
                        </span>
                      </div>
                    </>
                  )}
                  
                  <div className="flex justify-between items-center">
                    <span>Autres taxes</span>
                    <span className="font-medium">
                      {formatCurrency(quotation.other_taxes, quotation.currency)}
                    </span>
                  </div>
                  
                  <div className="pt-4 border-t">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-bold">Total à payer</span>
                      <span className="text-3xl font-bold text-primary">
                        {formatCurrency(quotation.total_amount || 0, quotation.currency)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar d'actions */}
        <div className="space-y-6">
          {/* Actions rapides */}
          <Card>
            <CardHeader>
              <CardTitle>Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full justify-start" onClick={handleDownloadPDF}>
                <Download className="mr-2 h-4 w-4" />
                Télécharger PDF
              </Button>
              
              <Button variant="outline" className="w-full justify-start">
                <Printer className="mr-2 h-4 w-4" />
                Imprimer
              </Button>
              
              <Button variant="outline" className="w-full justify-start">
                <Mail className="mr-2 h-4 w-4" />
                Envoyer par email
              </Button>
              
              <Button variant="outline" className="w-full justify-start">
                <Copy className="mr-2 h-4 w-4" />
                Dupliquer
              </Button>
              
              <Button variant="outline" className="w-full justify-start">
                <Share2 className="mr-2 h-4 w-4" />
                Partager
              </Button>
            </CardContent>
          </Card>

          {/* Informations supplémentaires */}
          <Card>
            <CardHeader>
              <CardTitle>Informations</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-medium text-sm text-muted-foreground">Statut</h4>
                <div className="mt-1">
                  <Badge variant={
                    quotation.status === 'PAID' ? 'success' :
                    quotation.status === 'CANCELLED' ? 'destructive' :
                    'secondary'
                  }>
                    {quotation.status_display}
                  </Badge>
                </div>
              </div>
              
              <div>
                <h4 className="font-medium text-sm text-muted-foreground">Dates</h4>
                <div className="mt-1 space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span>Créée le:</span>
                    <span>{formatDate(quotation.created_at)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Modifiée le:</span>
                    <span>{formatDate(quotation.updated_at)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Validité:</span>
                    <span>{formatDate(quotation.valid_until)}</span>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-medium text-sm text-muted-foreground">Métadonnées</h4>
                <div className="mt-1 space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span>Devise:</span>
                    <span>{quotation.currency}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Code SH:</span>
                    <span>{quotation.hs_code_details?.code}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Transport:</span>
                    <span>{quotation.transport_mode_display}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Factures associées */}
          {invoice && (
            <Card>
              <CardHeader>
                <CardTitle>Facture associée</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{invoice.invoice_number}</span>
                    <Badge variant={
                      invoice.payment_status === 'PAID' ? 'success' :
                      invoice.payment_status === 'OVERDUE' ? 'destructive' :
                      'secondary'
                    }>
                      {invoice.payment_status_display}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Échéance: {formatDate(invoice.due_date)}
                  </p>
                  <Button size="sm" className="w-full mt-2" asChild>
                    <Link href={`/invoices/${invoice.id}`}>
                      Voir la facture
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}