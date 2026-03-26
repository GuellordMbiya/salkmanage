'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Save, Calculator, Eye } from 'lucide-react'
// import QuotationForm from '@/components/forms/QuotationForm'
import { quotationService } from '@/lib/api'
import { toast } from 'sonner'
import Link from 'next/link'

export default function EditQuotationPage() {
  const params = useParams()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [quotation, setQuotation] = useState<any>(null)

  useEffect(() => {
    if (params.id) {
      loadQuotation()
    }
  }, [params.id])

  const loadQuotation = async () => {
    try {
      const data = await quotationService.getById(Number(params.id))
      setQuotation(data)
    } catch (error) {
      console.error('Error loading quotation:', error)
      toast.error('Erreur lors du chargement de la cotation')
      router.push('/quotations')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (data: any) => {
    setSaving(true)
    try {
      const updated = await quotationService.update(Number(params.id), data)
      toast.success('Cotation mise à jour avec succès')
      
      // Recalculer les taxes
      await quotationService.calculate(updated.id)
      
      router.push(`/quotations/${params.id}`)
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Erreur lors de la mise à jour de la cotation')
      console.error(error)
    } finally {
      setSaving(false)
    }
  }

  const handleCalculate = () => {
    toast.info('Le calcul se met à jour automatiquement')
  }

  const handlePreview = () => {
    toast.info('Prévisualisation disponible après enregistrement')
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
          La cotation que vous essayez de modifier n'existe pas.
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

  // Préparer les données pour le formulaire
  const formData = {
    ...quotation,
    client: quotation.client.toString(),
    hs_code: quotation.hs_code.toString(),
    reference: quotation.reference || '',
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <Button variant="ghost" size="sm" asChild className="mb-2">
            <Link href={`/quotations/${params.id}`}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour à la cotation
            </Link>
          </Button>
          <h1 className="text-3xl font-bold tracking-tight">Modifier la cotation</h1>
          <p className="text-muted-foreground">
            {quotation.quotation_number} • {quotation.client_details?.name}
          </p>
        </div>
      </div>

      {/* Formulaire */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>
                Édition de la cotation
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Modifiez les informations de la cotation. Les calculs se mettront à jour automatiquement.
              </p>
            </CardHeader>
            {/* <CardContent>
              <QuotationForm
                onSubmit={handleSubmit}
                onCalculate={handleCalculate}
                onPreview={handlePreview}
                loading={saving}
                initialData={formData}
              />
            </CardContent> */}
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Informations actuelles</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h4 className="font-medium">Statut</h4>
                <p className="text-sm text-muted-foreground">
                  {quotation.status_display}
                </p>
              </div>
              
              <div className="space-y-2">
                <h4 className="font-medium">Date de création</h4>
                <p className="text-sm text-muted-foreground">
                  {new Date(quotation.created_at).toLocaleDateString('fr-FR', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  })}
                </p>
              </div>
              
              <div className="space-y-2">
                <h4 className="font-medium">Dernière modification</h4>
                <p className="text-sm text-muted-foreground">
                  {new Date(quotation.updated_at).toLocaleDateString('fr-FR', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
              
              <div className="space-y-2">
                <h4 className="font-medium">Validité</h4>
                <p className="text-sm text-muted-foreground">
                  Jusqu'au {new Date(quotation.valid_until).toLocaleDateString('fr-FR')}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Actions rapides</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={handleCalculate}
                disabled={saving}
              >
                <Calculator className="mr-2 h-4 w-4" />
                Recalculer
              </Button>
              
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={handlePreview}
                disabled={saving}
              >
                <Eye className="mr-2 h-4 w-4" />
                Prévisualiser
              </Button>
              
              <Button
                type="submit"
                form="quotation-form"
                className="w-full justify-start"
                disabled={saving}
              >
                <Save className="mr-2 h-4 w-4" />
                {saving ? 'Enregistrement...' : 'Enregistrer'}
              </Button>
              
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => router.push(`/quotations/${params.id}`)}
                disabled={saving}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Annuler
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Conseils d'édition</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-2">
                <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-medium text-primary">!</span>
                </div>
                <p className="text-sm">
                  La modification du code SH recalculera automatiquement tous les droits et taxes
                </p>
              </div>
              
              <div className="flex items-start gap-2">
                <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-medium text-primary">!</span>
                </div>
                <p className="text-sm">
                  Vérifiez la validité de la cotation après modification
                </p>
              </div>
              
              <div className="flex items-start gap-2">
                <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-medium text-primary">!</span>
                </div>
                <p className="text-sm">
                  Si une facture a déjà été générée, informez le client des modifications
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}