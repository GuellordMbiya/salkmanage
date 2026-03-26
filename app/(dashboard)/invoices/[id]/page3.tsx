// 'use client'

// import { useState, useEffect } from 'react'
// import { useParams, useRouter } from 'next/navigation'
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
// import { Button } from '@/components/ui/button'
// import { Badge } from '@/components/ui/Badge_'
// import {
//   ArrowLeft,
//   Download,
//   Mail,
//   Printer,
// } from 'lucide-react'
// import { invoiceService } from '@/lib/api'
// import { formatCurrency, formatDate } from '@/app/lib/utils'
// import { Invoice } from '@/types/invoice'
// import Link from 'next/link'
// import { toast } from 'sonner'

// export default function InvoiceDetailPage() {
//   const params = useParams()
//   const router = useRouter()
//   const [invoice, setInvoice] = useState<Invoice | null>(null)
//   const [loading, setLoading] = useState(true)

//   useEffect(() => {
//     if (params.id) loadInvoice()
//   }, [params.id])

//   const loadInvoice = async () => {
//     try {
//       const data = await invoiceService.getById(Number(params.id))
//       setInvoice(data)
//     } catch (error) {
//       toast.error('Erreur lors du chargement')
//       router.push('/invoices')
//     } finally {
//       setLoading(false)
//     }
//   }

//   const getStatusVariant = (status: string) => {
//     switch (status) {
//       case 'paid':
//         return 'success'
//       case 'overdue':
//         return 'danger'
//       case 'partially_paid':
//         return 'warning'
//       case 'sent':
//         return 'info'
//       default:
//         return 'default'
//     }
//   }

//   if (loading) {
//     return <div className="flex justify-center py-20">Loading...</div>
//   }

//   if (!invoice) {
//     return <div>Facture introuvable</div>
//   }

//   return (
//     <div className="space-y-6">

//       {/* HEADER */}
//       <div className="flex justify-between items-center">
//         <div>
//           <Link href="/invoices">
//             <Button variant="ghost" size="sm">
//               <ArrowLeft className="mr-2 h-4 w-4" />
//               Retour
//             </Button>
//           </Link>

//           <h1 className="text-2xl font-bold mt-2">
//             {invoice.invoice_number}
//           </h1>

//           <Badge variant={getStatusVariant(invoice.status)}>
//             {invoice.status_display}
//           </Badge>

//           <p className="text-muted-foreground">
//             Émise le {formatDate(invoice.issue_date)}
//           </p>
//         </div>

//         <div className="flex gap-2">
//           <Button size="sm">
//             <Download className="mr-2 h-4 w-4" />
//             PDF
//           </Button>
//           <Button size="sm">
//             <Mail className="mr-2 h-4 w-4" />
//             Email
//           </Button>
//           <Button size="sm">
//             <Printer className="mr-2 h-4 w-4" />
//             Imprimer
//           </Button>
//         </div>
//       </div>

//       {/* INFOS */}
//       <div className="grid md:grid-cols-2 gap-6">
//         <Card>
//           <CardHeader>
//             <CardTitle>Client</CardTitle>
//           </CardHeader>
//           <CardContent>
//             <p className="font-medium">{invoice.client_name}</p>
//           </CardContent>
//         </Card>

//         <Card>
//           <CardHeader>
//             <CardTitle>Détails</CardTitle>
//           </CardHeader>
//           <CardContent className="space-y-2">
//             <p>Date échéance: {formatDate(invoice.due_date)}</p>
//             <p>Devise: {invoice.currency}</p>
//             <p>Mode paiement: {invoice.payment_method_display}</p>
//           </CardContent>
//         </Card>
//       </div>

//       {/* ITEMS */}
//       <Card>
//         <CardHeader>
//           <CardTitle>Lignes de facture</CardTitle>
//         </CardHeader>
//         <CardContent>
//           <div className="space-y-3">
//             {invoice.items?.map((item) => (
//               <div key={item.id} className="flex justify-between border-b pb-2">
//                 <div>
//                   <p className="font-medium">{item.description}</p>
//                   <p className="text-sm text-muted-foreground">
//                     {item.quantity} {item.unit} × {formatCurrency(item.unit_price, invoice.currency)}
//                   </p>
//                 </div>
//                 <p className="font-medium">
//                   {formatCurrency(item.total || 0, invoice.currency)}
//                 </p>
//               </div>
//             ))}
//           </div>
//         </CardContent>
//       </Card>

//       {/* TOTAL */}
//       <Card>
//         <CardHeader>
//           <CardTitle>Résumé</CardTitle>
//         </CardHeader>
//         <CardContent className="space-y-2">
//           <div className="flex justify-between">
//             <span>Sous-total</span>
//             <span>{formatCurrency(invoice.subtotal, invoice.currency)}</span>
//           </div>
//           <div className="flex justify-between">
//             <span>Taxes</span>
//             <span>{formatCurrency(invoice.tax_amount, invoice.currency)}</span>
//           </div>
//           <div className="flex justify-between font-bold text-lg border-t pt-2">
//             <span>Total</span>
//             <span>{formatCurrency(invoice.total_amount, invoice.currency)}</span>
//           </div>
//           <div className="flex justify-between text-green-600">
//             <span>Payé</span>
//             <span>{formatCurrency(invoice.amount_paid, invoice.currency)}</span>
//           </div>
//           <div className="flex justify-between text-red-500">
//             <span>Reste</span>
//             <span>{formatCurrency(invoice.balance_due, invoice.currency)}</span>
//           </div>
//         </CardContent>
//       </Card>

//       {/* PAIEMENTS */}
//       <Card>
//         <CardHeader>
//           <CardTitle>Paiements</CardTitle>
//         </CardHeader>
//         <CardContent className="space-y-3">
//           {invoice.payments?.length ? (
//             invoice.payments.map((p) => (
//               <div key={p.id} className="flex justify-between border-b pb-2">
//                 <div>
//                   <p className="font-medium">{p.payment_method}</p>
//                   <p className="text-sm text-muted-foreground">
//                     {formatDate(p.payment_date)}
//                   </p>
//                 </div>
//                 <p>{formatCurrency(p.amount, invoice.currency)}</p>
//               </div>
//             ))
//           ) : (
//             <p className="text-muted-foreground">Aucun paiement</p>
//           )}
//         </CardContent>
//       </Card>

//     </div>
//   )
// }