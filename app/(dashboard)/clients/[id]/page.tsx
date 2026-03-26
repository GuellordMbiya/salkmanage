'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  ArrowLeft,
  Edit,
  Mail,
  Phone,
  MapPin,
  Hash,
  Calendar,
  FileText,
  User,
  Building,
} from 'lucide-react'
import { quotationService } from '@/lib/api'
import { clientService } from '@/services/clientService'
import { formatDate, formatCurrency } from '@/app/lib/utils'
import { Client, Quotation } from '@/types'
import Link from 'next/link'
import { toast } from 'sonner'

export default function ClientDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [client, setClient] = useState<Client | null>(null)
  const [quotations, setQuotations] = useState<Quotation[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('info')

  useEffect(() => {
    if (params.id) {
      loadClient()
      loadQuotations()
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

  const loadQuotations = async () => {
    try {
      const data = await quotationService.getAll({ client: params.id })
      setQuotations(data.results || data || [])
    } catch (error) {
      console.error('Error loading client quotations:', error)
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
    return null
  }

  const totalSpent = quotations.reduce((sum, q) => sum + (q.total_amount || 0), 0)
  const activeQuotations = quotations.filter(q => 
    q.status === 'CONFIRMED' || q.status === 'SENT'
  ).length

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
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">{client.name}</h1>
              <p className="text-muted-foreground">
                Client depuis le {formatDate(client.created_at)}
              </p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href={`/clients/${client.id}/edit`}>
              <Edit className="mr-2 h-4 w-4" />
              Modifier
            </Link>
          </Button>
          <Button size="sm" asChild>
            <Link href={`/quotations/new?client=${client.id}`}>
              <FileText className="mr-2 h-4 w-4" />
              Nouvelle cotation
            </Link>
          </Button>
        </div>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total cotations</p>
                <h3 className="text-2xl font-bold mt-2">{quotations.length}</h3>
              </div>
              <div className="h-12 w-12 rounded-full bg-blue-500/10 flex items-center justify-center">
                <FileText className="h-6 w-6 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total dépensé</p>
                <h3 className="text-2xl font-bold mt-2">
                  {formatCurrency(totalSpent, 'USD')}
                </h3>
              </div>
              <div className="h-12 w-12 rounded-full bg-green-500/10 flex items-center justify-center">
                <Building className="h-6 w-6 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Cotations actives</p>
                <h3 className="text-2xl font-bold mt-2">{activeQuotations}</h3>
              </div>
              <div className="h-12 w-12 rounded-full bg-orange-500/10 flex items-center justify-center">
                <Calendar className="h-6 w-6 text-orange-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-2 w-full md:w-auto">
          <TabsTrigger value="info">Informations</TabsTrigger>
          <TabsTrigger value="quotations">Cotations</TabsTrigger>
        </TabsList>

        <TabsContent value="info" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Informations de contact */}
            <Card>
              <CardHeader>
                <CardTitle>Coordonnées</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Email</p>
                    <p className="text-muted-foreground">{client.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Téléphone</p>
                    <p className="text-muted-foreground">{client.phone}</p>
                  </div>
                </div>

                {client.tax_id && (
                  <div className="flex items-center gap-3">
                    <Hash className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Numéro fiscal</p>
                      <p className="text-muted-foreground">{client.tax_id}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Adresse */}
            <Card>
              <CardHeader>
                <CardTitle>Adresse</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-muted-foreground mt-1" />
                  <div>
                    <p className="text-sm font-medium">Adresse complète</p>
                    <p className="text-muted-foreground whitespace-pre-line">
                      {client.address}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Métadonnées */}
          <Card>
            <CardHeader>
              <CardTitle>Métadonnées</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium">Date de création</p>
                  <p className="text-muted-foreground">
                    {formatDate(client.created_at)}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium">Dernière mise à jour</p>
                  <p className="text-muted-foreground">
                    {formatDate(client.updated_at)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="quotations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Cotations du client</CardTitle>
            </CardHeader>
            <CardContent>
              {quotations.length > 0 ? (
                <div className="space-y-4">
                  {quotations.map((quotation) => (
                    <div
                      key={quotation.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent"
                    >
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <FileText className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <Link
                            href={`/quotations/${quotation.id}`}
                            className="font-medium hover:text-primary hover:underline"
                          >
                            {quotation.quotation_number}
                          </Link>
                          <p className="text-sm text-muted-foreground">
                            {quotation.goods_description}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge variant={
                          quotation.status === 'PAID' ? 'success' :
                          quotation.status === 'CANCELLED' ? 'destructive' :
                          'secondary'
                        }>
                          {quotation.status_display}
                        </Badge>
                        <div className="text-right">
                          <p className="font-medium">
                            {formatCurrency(quotation.total_amount || 0, quotation.currency)}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {formatDate(quotation.created_at)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 mx-auto text-muted-foreground" />
                  <h3 className="mt-4 text-lg font-semibold">Aucune cotation</h3>
                  <p className="text-muted-foreground mt-2">
                    Ce client n'a pas encore de cotation
                  </p>
                  <Button className="mt-4" asChild>
                    <Link href={`/quotations/new?client=${client.id}`}>
                      <FileText className="mr-2 h-4 w-4" />
                      Créer une cotation
                    </Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}