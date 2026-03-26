'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Save } from 'lucide-react'
import ClientForm from '@/components/forms/ClientForm'
import { clientService } from '@/services/clientService'
import { toast } from 'sonner'
import Link from 'next/link'

export default function EditClientPage() {
  const params = useParams()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [client, setClient] = useState<any>(null)

  useEffect(() => {
    if (params.id) {
      loadClient()
    }
  }, [params.id])

  const loadClient = async () => {
    try {
      const data = await clientService.getById(Number(params.id))
      setClient(data)
    } catch (error) {
      console.error('Error loading client:', error)
      toast.error('Erreur lors du chargement du client')
      router.push('/clients')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (data: any) => {
    setSaving(true)
    try {
      await clientService.update(Number(params.id), data)
      toast.success('Client mis à jour avec succès')
      router.push(`/clients/${params.id}`)
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Erreur lors de la mise à jour du client')
      console.error(error)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!client) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-semibold">Client non trouvé</h3>
        <p className="text-muted-foreground mt-2">
          Le client que vous essayez de modifier n'existe pas.
        </p>
        <Button className="mt-4" asChild>
          <Link href="/clients">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Retour aux clients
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
            <Link href={`/clients/${params.id}`}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour au client
            </Link>
          </Button>
          <h1 className="text-3xl font-bold tracking-tight">Modifier le client</h1>
          <p className="text-muted-foreground">
            Mettez à jour les informations de {client.name}
          </p>
        </div>
      </div>

      {/* Formulaire */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ClientForm
            onSubmit={handleSubmit}
            loading={saving}
            initialData={client}
            submitLabel="Enregistrer les modifications"
          />
        </div>

        {/* Historique des modifications */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Historique</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h4 className="font-medium">Date de création</h4>
                <p className="text-sm text-muted-foreground">
                  {new Date(client.created_at).toLocaleDateString('fr-FR', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
              
              <div className="space-y-2">
                <h4 className="font-medium">Dernière modification</h4>
                <p className="text-sm text-muted-foreground">
                  {new Date(client.updated_at).toLocaleDateString('fr-FR', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                type="submit"
                form="client-form"
                className="w-full justify-start"
                disabled={saving}
              >
                <Save className="mr-2 h-4 w-4" />
                {saving ? 'Enregistrement...' : 'Enregistrer'}
              </Button>
              
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => router.push(`/clients/${params.id}`)}
                disabled={saving}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Annuler
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}