'use client'
import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { dashboardService } from '@/lib/api'
// import { formatCurrency } from '@/lib/utils'
import {
  FileText,
  Users,
  Receipt,
  TrendingUp,
  Plus,
  Download,
  RefreshCw,
} from 'lucide-react'
import StatsCards from '@/components/dashboard/StatsCards'
import RecentQuotations from '@/components/dashboard/RecentQuotations'
// import DashboardCharts from '../../components/dashboard/Charts'
import Link from 'next/link'

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      const [statsData, recentQuotations] = await Promise.all([
        dashboardService.getStats(),
        dashboardService.getRecentQuotations(),
      ])
      setStats(statsData)
    } catch (error) {
      console.error('Error loading dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tableau de bord</h1>
          <p className="text-muted-foreground">
            Vue d'ensemble de votre activité de cotation
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={loadDashboardData}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Actualiser
          </Button>
          <Button asChild>
            <Link href="/quotations/new">
              <Plus className="mr-2 h-4 w-4" />
              Nouvelle cotation
            </Link>
          </Button>
        </div>
      </div>

      {/* Cartes de statistiques */}
      <StatsCards stats={stats} />

      {/* Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Activité mensuelle</CardTitle>
          </CardHeader>
          <CardContent>
            {/* <DashboardCharts /> */}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Statut des cotations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-blue-500"></div>
                  <span>Brouillons</span>
                </div>
                <span className="font-medium">12</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-yellow-500"></div>
                  <span>Envoyées</span>
                </div>
                <span className="font-medium">8</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-green-500"></div>
                  <span>Confirmées</span>
                </div>
                <span className="font-medium">15</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-purple-500"></div>
                  <span>Facturées</span>
                </div>
                <span className="font-medium">10</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Cotations récentes */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Cotations récentes</CardTitle>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/quotations">
              Voir tout
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          <RecentQuotations />
        </CardContent>
      </Card>

      {/* Actions rapides */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-dashed border-2">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center text-center">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <FileText className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-medium">Créer une cotation</h3>
              <p className="text-sm text-muted-foreground mt-1 mb-4">
                Commencez une nouvelle cotation pour un client
              </p>
              <Button asChild className="w-full">
                <Link href="/quotations/new">Commencer</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-dashed border-2">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center text-center">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-medium">Ajouter un client</h3>
              <p className="text-sm text-muted-foreground mt-1 mb-4">
                Enregistrez un nouveau client dans le système
              </p>
              <Button asChild variant="outline" className="w-full">
                <Link href="/clients/new">Ajouter</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-dashed border-2">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center text-center">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Download className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-medium">Exporter des données</h3>
              <p className="text-sm text-muted-foreground mt-1 mb-4">
                Exportez vos cotations et factures
              </p>
              <Button variant="outline" className="w-full">
                Exporter
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}