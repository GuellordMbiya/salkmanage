// app/invoices/create/page.tsx
'use client'

import { useState, useCallback, useMemo, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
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
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import {
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  Copy,
  DollarSign,
  User,
  RefreshCw,
  FileText,
  Info,
  MoreVertical,
  Calendar,
  Tag,
} from 'lucide-react'
import { useCreateInvoice } from '@/hooks/useInvoice'
import { clientService } from '@/services/clientService'
import { InvoiceItem } from '@/types/invoice'
import { Client } from '@/types'
import { toast } from 'sonner'
import { formatCurrency } from '@/app/lib/utils'

// Types
interface TaxOption {
  value: number
  label: string
}

interface CurrencyOption {
  value: string
  label: string
  symbol: string
}

export default function InvoiceCreatePage() {
  const router = useRouter()

  // State
  const [formData, setFormData] = useState({
    client_id: '',
    title: '',
    description: '',
    invoice_date: new Date().toISOString().split('T')[0],
    due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    currency: 'CDF',
    customs_declaration_number: '',
    import_export_code: '',
    notes: '',
    payment_terms: '',
  })
  const [items, setItems] = useState<InvoiceItem[]>([])
  const [discount, setDiscount] = useState(0)
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage')
  const [showDiscount, setShowDiscount] = useState(false)
  const [clients, setClients] = useState<Client[]>([])
  const [loadingClients, setLoadingClients] = useState(false)
  const [searchClientText, setSearchClientText] = useState('')

  const createMutation = useCreateInvoice()

  // Load clients
  useEffect(() => {
    loadClients()
  }, [])

  const loadClients = async () => {
    setLoadingClients(true)
    try {
      const data = await clientService.getAll()
      setClients(data)
      if (data.length === 0) {
        toast.warning('Aucun client trouvé. Veuillez d\'abord créer un client.')
      }
    } catch (error) {
      console.error('Error loading clients:', error)
      toast.error('Erreur lors du chargement des clients')
    } finally {
      setLoadingClients(false)
    }
  }

  const handleRefreshClients = () => {
    loadClients()
  }

  // Tax options
  const taxOptions: TaxOption[] = [
    { value: 16, label: '16%' },
    { value: 0, label: '0%' },
    { value: 5.5, label: '5.5%' },
    { value: 10, label: '10%' },
    { value: 20, label: '20%' },
  ]

  const currencyOptions: CurrencyOption[] = [
    { value: 'CDF', label: 'CDF', symbol: 'FC' },
    { value: 'USD', label: 'USD', symbol: '$' },
    { value: 'EUR', label: 'EUR', symbol: '€' },
  ]

  // Calculations
  const calculateItemTotal = useCallback((quantity: number, unitPrice: number, taxRate: number) => {
    const subtotal = quantity * unitPrice
    const taxAmount = (subtotal * taxRate) / 100
    const total = subtotal + taxAmount
    return { subtotal, taxAmount, total }
  }, [])

  const calculateTotals = useCallback(() => {
    let subtotal = 0
    let taxAmount = 0

    items.forEach(item => {
      const itemSubtotal = item.quantity * item.unit_price
      const itemTax = (itemSubtotal * item.tax_rate) / 100
      subtotal += itemSubtotal
      taxAmount += itemTax
    })

    let totalAmount = subtotal + taxAmount
    let discountAmount = 0

    if (showDiscount && discount > 0) {
      if (discountType === 'percentage') {
        discountAmount = (totalAmount * discount) / 100
      } else {
        discountAmount = discount
      }
      totalAmount -= discountAmount
    }

    return { subtotal, taxAmount, totalAmount, discountAmount }
  }, [items, discount, discountType, showDiscount])

  const { subtotal, taxAmount, totalAmount, discountAmount } = calculateTotals()
  const currencySymbol = currencyOptions.find(c => c.value === formData.currency)?.symbol || 'FC'

  // Item handlers
  const handleAddItem = () => {
    setItems(prev => [
      ...prev,
      {
        id: Date.now(),
        description: '',
        quantity: 1,
        unit: '',
        unit_price: 0,
        tax_rate: 16,
        tax_amount: 0,
        total: 0,
      },
    ])
  }

  const handleRemoveItem = (index: number) => {
    setItems(prev => prev.filter((_, i) => i !== index))
  }

  const handleItemChange = (index: number, field: keyof InvoiceItem, value: any) => {
    setItems(prev => {
      const newItems = [...prev]
      newItems[index] = { ...newItems[index], [field]: value }

      const { subtotal, taxAmount, total } = calculateItemTotal(
        newItems[index].quantity,
        newItems[index].unit_price,
        newItems[index].tax_rate
      )
      newItems[index].subtotal = subtotal
      newItems[index].tax_amount = taxAmount
      newItems[index].total = total

      return newItems
    })
  }

  const handleDuplicateItem = (index: number) => {
    const itemToDuplicate = items[index]
    setItems(prev => [
      ...prev,
      { ...itemToDuplicate, id: Date.now() },
    ])
    toast.success('Article dupliqué')
  }

  // Form handlers
  const handleFormChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async () => {
    if (items.length === 0) {
      toast.warning('Veuillez ajouter au moins un article')
      return
    }

    if (!formData.client_id) {
      toast.warning('Veuillez sélectionner un client')
      return
    }

    if (!formData.title) {
      toast.warning('Veuillez saisir un titre')
      return
    }

    const itemsData = items.map(item => ({
      description: item.description,
      quantity: item.quantity,
      unit: item.unit,
      unit_price: item.unit_price,
      tax_rate: item.tax_rate,
      tax_amount: item.tax_amount,
      total: item.total,
    }))

    const invoiceData = {
      client: parseInt(formData.client_id),
      title: formData.title,
      description: formData.description,
      invoice_date: formData.invoice_date,
      due_date: formData.due_date,
      currency: formData.currency,
      customs_declaration_number: formData.customs_declaration_number,
      import_export_code: formData.import_export_code,
      notes: formData.notes,
      payment_terms: formData.payment_terms,
      items: itemsData,
      discount: showDiscount ? discount : 0,
      discount_type: discountType,
      subtotal: subtotal,
      tax_total: taxAmount,
      discount_amount: discountAmount,
      total: totalAmount,
      status: 'draft',
    }

    try {
      await createMutation.mutateAsync(invoiceData)
      toast.success('Facture créée avec succès')
      router.push('/invoices')
    } catch (error) {
      console.error('Error creating invoice:', error)
      toast.error('Erreur lors de la création de la facture')
    }
  }

  const filteredClients = useMemo(() => {
    if (!searchClientText) return clients
    return clients.filter(client =>
      client.name?.toLowerCase().includes(searchClientText.toLowerCase()) ||
      client.email?.toLowerCase().includes(searchClientText.toLowerCase()) ||
      client.phone?.includes(searchClientText)
    )
  }, [clients, searchClientText])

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
              <h1 className="text-3xl font-bold tracking-tight">Nouvelle Facture</h1>
              <p className="text-muted-foreground">
                Créez une nouvelle facture pour votre client
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Badge variant="secondary" className="bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400">
              Brouillon
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Client & Basic Info */}
            <Card>
              <CardHeader>
                <CardTitle>Informations générales</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Titre de la facture *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => handleFormChange('title', e.target.value)}
                    placeholder="Ex: Facture pour services de conseil"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="client">Client *</Label>
                    <Select
                      value={formData.client_id}
                      onValueChange={(value) => handleFormChange('client_id', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner un client" />
                      </SelectTrigger>
                      <SelectContent>
                        {loadingClients ? (
                          <div className="flex items-center justify-center p-4">
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                          </div>
                        ) : (
                          <>
                            {filteredClients.map(client => (
                              <SelectItem key={client.id} value={client.id.toString()}>
                                <div className="flex flex-col">
                                  <span className="font-medium">{client.name}</span>
                                  {client.email && (
                                    <span className="text-xs text-muted-foreground">{client.email}</span>
                                  )}
                                </div>
                              </SelectItem>
                            ))}
                            <div className="border-t pt-2 mt-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="w-full justify-start"
                                onClick={handleRefreshClients}
                              >
                                <RefreshCw className="mr-2 h-3 w-3" />
                                Rafraîchir
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="w-full justify-start"
                                onClick={() => router.push('/clients/create')}
                              >
                                <User className="mr-2 h-3 w-3" />
                                Nouveau client
                              </Button>
                            </div>
                          </>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Input
                      id="description"
                      value={formData.description}
                      onChange={(e) => handleFormChange('description', e.target.value)}
                      placeholder="Description générale de la facture"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="invoice_date">Date de facture *</Label>
                    <Input
                      id="invoice_date"
                      type="date"
                      value={formData.invoice_date}
                      onChange={(e) => handleFormChange('invoice_date', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="due_date">Date d'échéance *</Label>
                    <Input
                      id="due_date"
                      type="date"
                      value={formData.due_date}
                      onChange={(e) => handleFormChange('due_date', e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Items */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Articles et services</CardTitle>
                <Button size="sm" onClick={handleAddItem}>
                  <Plus className="mr-2 h-4 w-4" />
                  Ajouter
                </Button>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Description</TableHead>
                        <TableHead className="text-right">Qté</TableHead>
                        <TableHead>Unité</TableHead>
                        <TableHead className="text-right">Prix unit.</TableHead>
                        <TableHead className="text-right">TVA</TableHead>
                        <TableHead className="text-right">Total TTC</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {items.map((item, index) => (
                        <TableRow key={item.id}>
                          <TableCell>
                            <Input
                              value={item.description}
                              onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                              placeholder="Description"
                              className="min-w-[200px]"
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              step="0.01"
                              value={item.quantity}
                              onChange={(e) => handleItemChange(index, 'quantity', parseFloat(e.target.value))}
                              className="text-right w-24"
                            />
                          </TableCell>
                          <TableCell>
                            <Select
                              value={item.unit}
                              onValueChange={(value) => handleItemChange(index, 'unit', value)}
                            >
                              <SelectTrigger className="w-24">
                                <SelectValue placeholder="Unité" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pièce">Pièce</SelectItem>
                                <SelectItem value="heure">Heure</SelectItem>
                                <SelectItem value="jour">Jour</SelectItem>
                                <SelectItem value="mois">Mois</SelectItem>
                                <SelectItem value="kg">Kg</SelectItem>
                                <SelectItem value="litre">Litre</SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              step="0.01"
                              value={item.unit_price}
                              onChange={(e) => handleItemChange(index, 'unit_price', parseFloat(e.target.value))}
                              className="text-right w-32"
                            />
                          </TableCell>
                          <TableCell>
                            <Select
                              value={item.tax_rate?.toString()}
                              onValueChange={(value) => handleItemChange(index, 'tax_rate', parseFloat(value))}
                            >
                              <SelectTrigger className="w-20">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {taxOptions.map(opt => (
                                  <SelectItem key={opt.value} value={opt.value.toString()}>
                                    {opt.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell className="text-right font-medium text-green-600">
                            {formatCurrency(item.total || 0, formData.currency)}
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleDuplicateItem(index)}>
                                  <Copy className="mr-2 h-4 w-4" />
                                  Dupliquer
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onClick={() => handleRemoveItem(index)}
                                  className="text-red-600"
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Supprimer
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                      {items.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                            Aucun article. Cliquez sur "Ajouter" pour commencer
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            {/* Advanced Options */}
            <Card>
              <CardHeader>
                <CardTitle>Options avancées</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="customs_declaration_number">Numéro de déclaration en douane</Label>
                    <Input
                      id="customs_declaration_number"
                      value={formData.customs_declaration_number}
                      onChange={(e) => handleFormChange('customs_declaration_number', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="import_export_code">Code import/export</Label>
                    <Input
                      id="import_export_code"
                      value={formData.import_export_code}
                      onChange={(e) => handleFormChange('import_export_code', e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Notes internes</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => handleFormChange('notes', e.target.value)}
                    placeholder="Notes internes (non visibles par le client)"
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Summary */}
            <Card className="sticky top-6">
              <CardHeader>
                <CardTitle>Résumé</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Devise</Label>
                  <Select
                    value={formData.currency}
                    onValueChange={(value) => handleFormChange('currency', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {currencyOptions.map(opt => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label} ({opt.symbol})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2 pt-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Sous-total HT</span>
                    <span className="font-medium">{formatCurrency(subtotal, formData.currency)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">TVA</span>
                    <span className="font-medium">{formatCurrency(taxAmount, formData.currency)}</span>
                  </div>
                  
                  {showDiscount && discount > 0 && (
                    <div className="flex justify-between text-sm text-red-600">
                      <span>Remise ({discountType === 'percentage' ? `${discount}%` : 'Fixe'})</span>
                      <span>-{formatCurrency(discountAmount, formData.currency)}</span>
                    </div>
                  )}

                  <div className="border-t pt-2 mt-2">
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total TTC</span>
                      <span className="text-green-600">{formatCurrency(totalAmount, formData.currency)}</span>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <div className="flex items-center justify-between mb-3">
                    <Label className="cursor-pointer">Ajouter une remise</Label>
                    <Switch checked={showDiscount} onCheckedChange={setShowDiscount} />
                  </div>
                  
                  {showDiscount && (
                    <div className="flex gap-2">
                      <Select value={discountType} onValueChange={(v: any) => setDiscountType(v)}>
                        <SelectTrigger className="w-24">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="percentage">%</SelectItem>
                          <SelectItem value="fixed">Fixe</SelectItem>
                        </SelectContent>
                      </Select>
                      <Input
                        type="number"
                        value={discount}
                        onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                        placeholder="Montant"
                        className="flex-1"
                      />
                    </div>
                  )}
                </div>

                <div className="border-t pt-4">
                  <div className="space-y-2">
                    <Label htmlFor="payment_terms">Conditions de paiement</Label>
                    <Select
                      value={formData.payment_terms}
                      onValueChange={(value) => handleFormChange('payment_terms', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="net_30">Net 30 jours</SelectItem>
                        <SelectItem value="net_15">Net 15 jours</SelectItem>
                        <SelectItem value="net_7">Net 7 jours</SelectItem>
                        <SelectItem value="due_on_receipt">Dû à réception</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2 pt-4">
                  <Button onClick={handleSubmit} className="w-full" disabled={createMutation.isPending}>
                    <Save className="mr-2 h-4 w-4" />
                    {createMutation.isPending ? 'Création...' : 'Créer la facture'}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Info Alert */}
            {items.length === 0 && (
              <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <div className="flex gap-3">
                  <Info className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-blue-800 dark:text-blue-300">Conseil</p>
                    <p className="text-sm text-blue-700 dark:text-blue-400">
                      Ajoutez au moins un article pour créer la facture
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Clients Stats */}
            {clients.length > 0 && (
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                      <User className="h-6 w-6 text-green-600 dark:text-green-400" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Clients disponibles</p>
                      <p className="text-2xl font-bold">{clients.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}