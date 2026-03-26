'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
// import QuotationForm from '../../../components/forms/QuotationForm'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Save, Calculator, Eye } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'
import { quotationService } from '../../../lib/api'

export default function NewQuotationPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (data: any) => {
    setLoading(true)
    try {
      const quotation = await quotationService.create(data)
      toast.success('Cotation créée avec succès')
      
      // Calculer les taxes
      await quotationService.calculate(quotation.id)
      
      router.push(`/quotations/${quotation.id}`)
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Erreur lors de la création de la cotation')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleCalculate = () => {
    toast.info('Le calcul se fait automatiquement en temps réel')
  }

  const handlePreview = () => {
    toast.info('Fonctionnalité de prévisualisation à venir')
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
          <h1 className="text-3xl font-bold tracking-tight">Nouvelle cotation</h1>
          <p className="text-muted-foreground">
            Créez une nouvelle cotation douanière pour votre client
          </p>
        </div>
      </div>

      {/* Formulaire */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>
                Informations de la cotation
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Remplissez tous les champs requis pour créer une cotation précise
              </p>
            </CardHeader>
            {/* <CardContent>
              <QuotationForm
                onSubmit={handleSubmit}
                onCalculate={handleCalculate}
                onPreview={handlePreview}
                loading={loading}
              />
            </CardContent> */}
          </Card>
        </div>

        {/* Sidebar d'aide */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Aide & Conseils</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h4 className="font-medium">Code SH</h4>
                <p className="text-sm text-muted-foreground">
                  Utilisez le code SH à 6-8 chiffres pour identifier précisément votre marchandise.
                </p>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium">Valeur en douane</h4>
                <p className="text-sm text-muted-foreground">
                  Incluez la valeur FOB + fret + assurance pour une estimation précise.
                </p>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium">Incoterms</h4>
                <p className="text-sm text-muted-foreground">
                  Choisissez l'Incoterm approprié pour déterminer les responsabilités.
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
              >
                <Calculator className="mr-2 h-4 w-4" />
                Voir le calcul
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={handlePreview}
              >
                <Eye className="mr-2 h-4 w-4" />
                Prévisualiser
              </Button>
              <Button
                className="w-full justify-start"
                type="submit"
                form="quotation-form"
                disabled={loading}
              >
                <Save className="mr-2 h-4 w-4" />
                {loading ? 'Enregistrement...' : 'Enregistrer la cotation'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}