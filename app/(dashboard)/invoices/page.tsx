// app/invoices/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Search,
  Plus,
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  Send,
  Ban,
  Copy,
  FileText,
  Calendar,
  DollarSign,
  AlertCircle,
} from 'lucide-react'
import { formatDate } from '@/app/lib/utils'
import { Invoice } from '@/types/invoice'
import { useInvoices, useDeleteInvoice, useSendInvoice, useCancelInvoice, useDuplicateInvoice } from '@/hooks/useInvoice'
import { toast } from 'sonner'
import Link from 'next/link'

const getStatusConfig = (status: string) => {
  const configs = {
    draft: { label: 'Brouillon', color: 'bg-gray-100 text-gray-700 border-gray-200' },
    sent: { label: 'Envoyé', color: 'bg-blue-100 text-blue-700 border-blue-200' },
    paid: { label: 'Payé', color: 'bg-green-100 text-green-700 border-green-200' },
    overdue: { label: 'En retard', color: 'bg-red-100 text-red-700 border-red-200' },
    cancelled: { label: 'Annulé', color: 'bg-gray-100 text-gray-700 border-gray-200' },
    partially_paid: { label: 'Partiellement payé', color: 'bg-orange-100 text-orange-700 border-orange-200' },
  }
  return configs[status as keyof typeof configs] || configs.draft
}

export default function InvoicesPage() {
  const router = useRouter()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  const { data, isLoading } = useInvoices({
    page,
    status: statusFilter === 'all' ? undefined : statusFilter,
    search: debouncedSearch,
  })

  const deleteMutation = useDeleteInvoice()
  const sendMutation = useSendInvoice()
  const cancelMutation = useCancelInvoice()
  const duplicateMutation = useDuplicateInvoice()

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
      setPage(1)
    }, 500)
    return () => clearTimeout(timer)
  }, [search])

  const handleDelete = async (id: number, invoiceNumber: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer la facture "${invoiceNumber}" ?`)) {
      return
    }

    try {
      await deleteMutation.mutateAsync(id)
      toast.success('Facture supprimée avec succès')
    } catch (error) {
      toast.error('Erreur lors de la suppression de la facture')
    }
  }

  const handleSend = async (id: number) => {
    try {
      await sendMutation.mutateAsync(id)
      toast.success('Facture envoyée avec succès')
    } catch (error) {
      toast.error('Erreur lors de l\'envoi de la facture')
    }
  }

  const handleCancel = async (id: number) => {
    if (!confirm('Êtes-vous sûr de vouloir annuler cette facture ?')) {
      return
    }

    try {
      await cancelMutation.mutateAsync(id)
      toast.success('Facture annulée avec succès')
    } catch (error) {
      toast.error('Erreur lors de l\'annulation de la facture')
    }
  }

  const handleDuplicate = async (id: number) => {
    try {
      const newInvoice = await duplicateMutation.mutateAsync(id)
      toast.success('Facture dupliquée avec succès')
      router.push(`/invoices/${newInvoice.id}/edit`)
    } catch (error) {
      toast.error('Erreur lors de la duplication de la facture')
    }
  }

  if (isLoading && !data) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  const invoices = data?.results || []
  const total = data?.count || 0

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Factures</h1>
          <p className="text-muted-foreground">
            Gérez toutes vos factures et suivez leurs statuts
          </p>
        </div>
        <Button asChild>
          <Link href="/invoices/create">
            <Plus className="mr-2 h-4 w-4" />
            Nouvelle facture
          </Link>
        </Button>
      </div>

      {/* Filtres */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Rechercher par numéro, titre ou client..."
                  className="pl-10"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
            <div className="w-full md:w-48">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Tous les statuts" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="draft">Brouillon</SelectItem>
                  <SelectItem value="sent">Envoyé</SelectItem>
                  <SelectItem value="paid">Payé</SelectItem>
                  <SelectItem value="overdue">En retard</SelectItem>
                  <SelectItem value="cancelled">Annulé</SelectItem>
                  <SelectItem value="partially_paid">Partiellement payé</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tableau */}
      <Card>
        <CardHeader>
          <CardTitle>
            {total} facture{total > 1 ? 's' : ''} trouvée{total > 1 ? 's' : ''}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>N° Facture</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Titre</TableHead>
                  <TableHead>Dates</TableHead>
                  <TableHead>Montants</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoices.map((invoice: Invoice) => {
                  const statusConfig = getStatusConfig(invoice.status)
                  const isOverdue = invoice.status === 'overdue'
                  const balanceDue = invoice.total_amount - (invoice.amount_paid || 0)
                  
                  return (
                    <TableRow key={invoice.id} className="group">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <FileText className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <div className="font-medium">{invoice.invoice_number}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{invoice.client_name}</div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">{invoice.title}</div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-3 w-3 text-muted-foreground" />
                            <span className="text-sm">Émis: {formatDate(invoice.issue_date)}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <AlertCircle className="h-3 w-3 text-muted-foreground" />
                            <span className={`text-sm ${isOverdue ? 'text-red-600 font-medium' : ''}`}>
                              Échéance: {formatDate(invoice.due_date)}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <DollarSign className="h-3 w-3 text-muted-foreground" />
                            <span className="text-sm font-medium">
                              Total: {invoice.total_amount.toLocaleString()} {invoice.currency}
                            </span>
                          </div>
                          {balanceDue > 0 && invoice.status !== 'paid' && (
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-muted-foreground">
                                Solde: {balanceDue.toLocaleString()} {invoice.currency}
                              </span>
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusConfig.color}`}>
                          {statusConfig.label}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem asChild>
                              <Link href={`/invoices/${invoice.id}`}>
                                <Eye className="mr-2 h-4 w-4" />
                                Voir détails
                              </Link>
                            </DropdownMenuItem>
                            
                            {invoice.status === 'draft' && (
                              <>
                                <DropdownMenuItem asChild>
                                  <Link href={`/invoices/${invoice.id}/edit`}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Modifier
                                  </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleSend(invoice.id)}>
                                  <Send className="mr-2 h-4 w-4" />
                                  Envoyer
                                </DropdownMenuItem>
                              </>
                            )}
                            
                            {invoice.status !== 'cancelled' && invoice.status !== 'paid' && (
                              <DropdownMenuItem 
                                onClick={() => handleCancel(invoice.id)}
                                className="text-orange-600"
                              >
                                <Ban className="mr-2 h-4 w-4" />
                                Annuler
                              </DropdownMenuItem>
                            )}
                            
                            <DropdownMenuItem onClick={() => handleDuplicate(invoice.id)}>
                              <Copy className="mr-2 h-4 w-4" />
                              Dupliquer
                            </DropdownMenuItem>
                            
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => handleDelete(invoice.id, invoice.invoice_number)}
                              className="text-red-600"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Supprimer
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>

          {invoices.length === 0 && (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold">Aucune facture trouvée</h3>
              <p className="text-muted-foreground mt-2">
                {search || statusFilter !== 'all' 
                  ? 'Essayez de modifier vos critères de recherche' 
                  : 'Commencez par créer votre première facture'}
              </p>
              {!search && statusFilter === 'all' && (
                <Button className="mt-4" asChild>
                  <Link href="/invoices/create">
                    <Plus className="mr-2 h-4 w-4" />
                    Créer une facture
                  </Link>
                </Button>
              )}
            </div>
          )}

          {/* Pagination */}
          {total > 0 && (
            <div className="flex items-center justify-between mt-4">
              <div className="text-sm text-muted-foreground">
                Affichage de {((page - 1) * 20) + 1} à {Math.min(page * 20, total)} sur {total} factures
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  Précédent
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(p => p + 1)}
                  disabled={page * 20 >= total}
                >
                  Suivant
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}