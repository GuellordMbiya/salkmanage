'use client'

import { Card, CardContent } from '@/components/ui/card'
import { formatCurrency } from '../../lib/utils'
import {
  FileText,
  Users,
  Receipt,
  TrendingUp,
  DollarSign,
  Clock,
} from 'lucide-react'

interface StatsCardsProps {
  stats: any
}

const StatCard = ({ title, value, icon: Icon, change, color }: any) => (
  <Card className="card-hover">
    <CardContent className="p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <h3 className="text-2xl font-bold mt-2">{value}</h3>
          {change && (
            <p className={`text-sm mt-1 flex items-center ${change > 0 ? 'text-green-600' : 'text-red-600'}`}>
              <TrendingUp className="h-4 w-4 mr-1" />
              {change > 0 ? '+' : ''}{change}%
            </p>
          )}
        </div>
        <div className={`h-12 w-12 rounded-full ${color} flex items-center justify-center`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>
    </CardContent>
  </Card>
)

export default function StatsCards({ stats }: StatsCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        title="Total Cotations"
        value={stats?.total_quotations || 0}
        icon={FileText}
        change={12}
        color="bg-blue-500"
      />
      
      <StatCard
        title="Clients Actifs"
        value={stats?.total_clients || 0}
        icon={Users}
        change={8}
        color="bg-green-500"
      />
      
      <StatCard
        title="Factures Payées"
        value={stats?.paid_invoices || 0}
        icon={Receipt}
        change={15}
        color="bg-purple-500"
      />
      
      <StatCard
        title="Chiffre d'Affaires"
        value={formatCurrency(stats?.revenue_month || 0)}
        icon={DollarSign}
        change={23}
        color="bg-orange-500"
      />
      
      <StatCard
        title="Cotations en Attente"
        value={stats?.pending_quotations || 0}
        icon={Clock}
        change={-5}
        color="bg-yellow-500"
      />
      
      <StatCard
        title="Taux de Conversion"
        value="68%"
        icon={TrendingUp}
        change={4}
        color="bg-indigo-500"
      />
    </div>
  )
}

