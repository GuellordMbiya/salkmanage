// 'use client'

// import { useEffect, useRef, useState } from 'react'
// import { useParams, useRouter } from 'next/navigation'
// import Link from 'next/link'
// import { ArrowLeft, Download, Mail, Printer } from 'lucide-react'
// import { Button } from '@/components/ui/button'
// import { Badge } from '@/components/ui/Badge_'
// import { invoiceService } from '@/lib/api'
// import { formatCurrency, formatDate } from '@/app/lib/utils'
// import { Invoice } from '@/types/invoice'
// import { toast } from 'sonner'
// import Image from 'next/image'


// // import html2pdf from 'html2pdf-ts'

// /* -------------------- COMPONENTS -------------------- */

// const StatusBadge = ({ status, label }: { status: string; label: string }) => {
//   const map: any = {
//     paid: 'bg-green-100 text-green-700',
//     overdue: 'bg-red-100 text-red-700',
//     partially_paid: 'bg-yellow-100 text-yellow-700',
//     sent: 'bg-blue-100 text-blue-700',
//     default: 'bg-gray-100 text-gray-700',
//   }

//   return (
//     <span className={`px-3 py-1 rounded-full text-xs font-medium ${map[status] || map.default}`}>
//       {label}
//     </span>
//   )
// }
// const Logo = '/Logo_salk.png'
// const InvoiceHeader = ({ invoice }: { invoice: Invoice }) => (
  
//   <div className="flex justify-between items-start mb-8">
//     <div>
//       {/* LOGO */}
//       <div className="flex items-center gap-3 mb-3">
//         <div className="w-36 h-36 bg-black text-white flex items-center justify-center rounded-lg font-bold">
//            <Image
//               src="/images/Logo.png"
//               alt="Logo"
//               width={60}
//               height={60}
//               priority
//             />
//         </div>
//         <div>
//           {/* <h2 className="font-bold text-lg">Ma Société</h2> */}
         
//           <p className="text-xs text-gray-500">
//           RCCM : CD/LSHI/22-B-020705<br/>
//           NIF : A2216659H <br/>
//           ID NAT : 05-H5300-N05818D<br/>  
//           Siège Social : 4B, Avenue du Parc coin Chaussée LD Kabila,<br/>  
//           Commune Lubumbashi, Haut-Katanga.<br/> 
//           Tél: +243 819738633, +243 976161662
//           </p>
//         </div>
//       </div>
//     </div>

//     <div className="text-right">
//       <h1 className="text-2xl font-bold">FACTURE</h1>
//       <p className="text-sm text-gray-500">{invoice.invoice_number}</p>
//       <StatusBadge status={invoice.status} label={invoice.status_display} />
//     </div>
//   </div>
// )

// const InvoiceClient = ({ invoice }: { invoice: Invoice }) => (
//   <div className="grid grid-cols-2 gap-6 mb-8">
//     <div>
//       <p className="text-sm text-gray-500 mb-1">Facturé à</p>
//       <p className="font-semibold">{invoice.client_name}</p>
//     </div>
//     <div className="text-right text-sm">
//       <p>Date émission: {formatDate(invoice.issue_date)}</p>
//       <p>Échéance: {formatDate(invoice.due_date)}</p>
//       <p>Paiement: {invoice.payment_method_display}</p>
//     </div>
//   </div>
// )

// const InvoiceTable = ({ invoice }: { invoice: Invoice }) => (
//   <table className="w-full text-sm mb-8">
//     <thead>
//       <tr className="border-b text-gray-500">
//         <th className="text-left py-2">Description</th>
//         <th className="text-right py-2">Qté</th>
//         <th className="text-right py-2">Prix</th>
//         <th className="text-right py-2">TVA</th>
//         <th className="text-right py-2">Total</th>
//       </tr>
//     </thead>
//     <tbody>
//       {invoice.items?.map((item) => (
//         <tr key={item.id} className="border-b">
//           <td className="py-3">{item.description}</td>
//           <td className="text-right">{item.quantity}</td>
//           <td className="text-right">
//             {formatCurrency(item.unit_price, invoice.currency)}
//           </td>
//           <td className="text-right">{item.tax_rate || 0}%</td>
//           <td className="text-right font-medium">
//             {formatCurrency(item.total || 0, invoice.currency)}
//           </td>
//         </tr>
//       ))}
//     </tbody>
//   </table>
// )

// const InvoiceSummary = ({ invoice }: { invoice: Invoice }) => (
//   <div className="flex justify-end">
//     <div className="w-full max-w-xs text-sm space-y-2">
//       <div className="flex justify-between">
//         <span>Sous-total</span>
//         <span>{formatCurrency(invoice.subtotal, invoice.currency)}</span>
//       </div>
//       <div className="flex justify-between">
//         <span>Taxes</span>
//         <span>{formatCurrency(invoice.tax_amount, invoice.currency)}</span>
//       </div>
//       <div className="flex justify-between font-bold text-lg border-t pt-2">
//         <span>Total</span>
//         <span>{formatCurrency(invoice.total_amount, invoice.currency)}</span>
//       </div>
//       <div className="flex justify-between text-green-600">
//         <span>Payé</span>
//         <span>{formatCurrency(invoice.amount_paid, invoice.currency)}</span>
//       </div>
//       <div className="flex justify-between text-red-500">
//         <span>Reste</span>
//         <span>{formatCurrency(invoice.balance_due, invoice.currency)}</span>
//       </div>
//     </div>
//   </div>
// )

// const InvoicePayments = ({ invoice }: { invoice: Invoice }) => (
//   <div className="mt-8">
//     <h3 className="font-semibold mb-3">Paiements</h3>
//     {invoice.payments?.length ? (
//       invoice.payments.map((p) => (
//         <div key={p.id} className="flex justify-between text-sm border-b py-2">
//           <div>
//             <p>{p.payment_method}</p>
//             <p className="text-gray-500">{formatDate(p.payment_date)}</p>
//           </div>
//           <p>{formatCurrency(p.amount, invoice.currency)}</p>
//         </div>
//       ))
//     ) : (
//       <p className="text-gray-500 text-sm">Aucun paiement</p>
//     )}
//   </div>
// )

// /* -------------------- MAIN PAGE -------------------- */

// export default function InvoiceDetailPage() {
//   const params = useParams()
//   const router = useRouter()
//   const [invoice, setInvoice] = useState<Invoice | null>(null)
//   const [loading, setLoading] = useState(true)
//   const invoiceRef = useRef<HTMLDivElement>(null)

//   useEffect(() => {
//     if (params.id) loadInvoice()
//   }, [params.id])

//   const loadInvoice = async () => {
//     try {
//       const data = await invoiceService.getById(Number(params.id))
//       setInvoice(data)
//     } catch {
//       toast.error('Erreur')
//       router.push('/invoices')
//     } finally {
//       setLoading(false)
//     }
//   }

//   const handlePrint = () => window.print()
// //   const handleDownloadPDF = async () => {
// //   if (!invoiceRef.current || !invoice) return

// //   try {
// //     const exporter = new html2pdf(invoiceRef.current, {
// //       margin: 0,
// //       filename: `facture-${invoice.invoice_number}.pdf`,
// //       image: { type: 'jpeg', quality: 1 },
// //       html2canvas: {
// //         scale: 2,
// //         useCORS: true,
// //       },
// //       jsPDF: {
// //         unit: 'mm',
// //         format: 'a4',
// //         orientation: 'portrait',
// //       },
// //     })

// //     await exporter.save()
// //   } catch (error) {
// //     console.error(error)
// //     toast.error('Erreur lors de la génération du PDF')
// //   }
// // }

//   // const handleDownloadPDF = () => {
//   //   if (!invoiceRef.current) return

//   //   html2pdf()
//   //     .set({
//   //       margin: 0,
//   //       filename: `facture-${invoice?.invoice_number}.pdf`,
//   //       html2canvas: { scale: 2 },
//   //       jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
//   //     })
//   //     .from(invoiceRef.current)
//   //     .save()
//   // }


//   if (loading) return <div className="text-center py-20">Loading...</div>
//   if (!invoice) return <div>Introuvable</div>

//   return (
//     <div className="p-6 bg-gray-50 min-h-screen">
//       {/* ACTIONS */}
//       <div className="flex justify-between items-center mb-6 print:hidden">
//         <div>
//           <Link href="/invoices">
//             <Button variant="ghost" size="sm">
//               <ArrowLeft className="mr-2 h-4 w-4" />
//               Retour
//             </Button>
//           </Link>
//         </div>

//         <div className="flex gap-2">
//           <Button size="sm" onClick={handleDownloadPDF}>
//             <Download className="mr-2 h-4 w-4" />
//             PDF
//           </Button>

//           <Button size="sm">
//             <Mail className="mr-2 h-4 w-4" />
//             Email
//           </Button>

//           <Button size="sm" onClick={handlePrint}>
//             <Printer className="mr-2 h-4 w-4" />
//             Imprimer
//           </Button>
//         </div>
//       </div>

//       {/* A4 CONTAINER */}
//       <div className="page-break flex justify-center">
//         <div
//             ref={invoiceRef}
//             className="bg-white w-[794px] min-h-[1123px] p-10 shadow-lg relative print:shadow-none"
//             >
//           {/* WATERMARK */}
//           {invoice.status === 'paid' && (
//             <div className="absolute inset-0 flex items-center justify-center opacity-10 text-6xl font-bold rotate-[-30deg]">
//               PAID
//             </div>
//           )}

//           <InvoiceHeader invoice={invoice} />
//           <InvoiceClient invoice={invoice} />
//           <InvoiceTable invoice={invoice} />
//           <InvoiceSummary invoice={invoice} />
//           {/* <InvoicePayments invoice={invoice} /> */}
//           {/* NOTES */}
        
//           <div className="mt-10 ">
//              <p className='text-sm border-b-2 border-black'>
//               Notre facrure est payable dans 14 Jours dès la reception du camion des marchandises
//              </p> 
//              <p className='text-xs mb-1'>Intitulé du compte: <span className="">SALK PRODUCTION SARL</span></p>
//              <p className='text-xs mb-1'>N Compte: 05100-75130-00855501003-65</p>
//              <p className='text-xs mb-1'>Devise:  USD</p>
//              <p className='text-xs mb-1'>Swift: RAWBCDKI</p>
//              <p className='text-xs mb-1'>Bank:  RAWBANK</p>
//           </div>
//         </div>
//       </div>

//       {/* PRINT STYLE */}
//       <style jsx global>{`
//         @media print {
//           body {
//             background: white;
//           }
//         }
//       `}</style>
//     </div>
//   )
// }