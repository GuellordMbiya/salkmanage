'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import ClientForm from '@/components/forms/ClientForm'
import { clientService } from '@/services/clientService'
import { toast } from 'sonner'
import Link from 'next/link'

export default function NewClientPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (data: any) => {
    setLoading(true)
    try {
      const client = await clientService.create(data)
      toast.success('Client créé avec succès')
      router.push(`/clients/${client.id}`)
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Erreur lors de la création du client')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <Button variant="ghost" size="sm" asChild className="mb-2">
            <Link href="/clients">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour aux clients
            </Link>
          </Button>
          <h1 className="text-3xl font-bold tracking-tight">Nouveau client</h1>
          <p className="text-muted-foreground">
            Ajoutez un nouveau client dans base de données
          </p>
        </div>
      </div>

      {/* Formulaire */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ClientForm
            onSubmit={handleSubmit}
            loading={loading}
            submitLabel="Créer le client"
          />
        </div>

        {/* Informations utiles */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Informations importantes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h4 className="font-medium">Champs obligatoires</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Nom du client</li>
                  <li>• Email valide</li>
                  <li>• Numéro de téléphone</li>
                  <li>• Adresse complète</li>
                </ul>
              </div>
              
              <div className="space-y-2">
                <h4 className="font-medium">Numéro fiscal</h4>
                <p className="text-sm text-muted-foreground">
                  Le numéro fiscal (NIF) est optionnel mais recommandé pour les factures officielles.
                </p>
              </div>
              
              <div className="space-y-2">
                <h4 className="font-medium">Confidentialité</h4>
                <p className="text-sm text-muted-foreground">
                  Les informations client sont sécurisées et utilisées uniquement pour la gestion des cotations.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Conseils</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-2">
                <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-medium text-primary">1</span>
                </div>
                <p className="text-sm">
                  Utilisez une adresse email valide pour envoyer les cotations
                </p>
              </div>
              
              <div className="flex items-start gap-2">
                <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-medium text-primary">2</span>
                </div>
                <p className="text-sm">
                  Incluez le code pays dans le numéro de téléphone (+243 pour la RDC)
                </p>
              </div>
              
              <div className="flex items-start gap-2">
                <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-medium text-primary">3</span>
                </div>
                <p className="text-sm">
                  Une adresse complète facilite les démarches douanières
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}