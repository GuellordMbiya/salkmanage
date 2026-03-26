// 'use client'

// import { useState, useEffect } from 'react'
// import { Formik, Form, Field, ErrorMessage, useFormikContext } from 'formik'
// import * as Yup from 'yup'
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from '@/components/ui/select'
// import { Input } from '@/components/ui/input'
// import { Textarea } from '@/components/ui/textarea'
// import { Button } from '@/components/ui/button'
// import { Card, CardContent } from '@/components/ui/card'
// import { Badge } from '@/components/ui/badge'
// import { Search, Calculator, Eye } from 'lucide-react'
// import { hsCodeService } from '@/lib/api'
// import {  clientService  } from '@/services/clientService'

// import { calculateCustomsValue, calculateDuty } from '../../lib/utils'
// import { Client, HSCode } from '../../types'

// // Schéma de validation Yup
// const validationSchema = Yup.object({
//   client: Yup.string().required('Client requis'),
//   reference: Yup.string().optional(),
//   goods_description: Yup.string().required('Description requise'),
//   hs_code: Yup.string().required('Code SH requis'),
//   country_of_origin: Yup.string().required('Pays d\'origine requis'),
//   country_of_provenance: Yup.string().required('Pays de provenance requis'),
//   transport_mode: Yup.string()
//     .oneOf(['MARITIME', 'AERIEN', 'ROUTIER', 'FERROVIAIRE'], 'Mode de transport invalide')
//     .required('Mode de transport requis'),
//   incoterm: Yup.string()
//     .oneOf(['EXW', 'FOB', 'CIF', 'DDP'], 'Incoterm invalide')
//     .required('Incoterm requis'),
//   gross_weight: Yup.number()
//     .typeError('Poids doit être un nombre')
//     .positive('Poids doit être positif')
//     .min(0.01, 'Poids doit être supérieur à 0')
//     .required('Poids brut requis'),
//   goods_value: Yup.number()
//     .typeError('Valeur doit être un nombre')
//     .positive('Valeur doit être positive')
//     .min(0.01, 'Valeur doit être supérieure à 0')
//     .required('Valeur marchandise requise'),
//   currency: Yup.string().required('Devise requise'),
//   freight_cost: Yup.number()
//     .typeError('Fret doit être un nombre')
//     .min(0, 'Fret ne peut pas être négatif')
//     .default(0),
//   insurance_cost: Yup.number()
//     .typeError('Assurance doit être un nombre')
//     .min(0, 'Assurance ne peut pas être négative')
//     .default(0),
//   other_taxes: Yup.number()
//     .typeError('Autres taxes doivent être un nombre')
//     .min(0, 'Autres taxes ne peuvent pas être négatives')
//     .default(0),
//   valid_until: Yup.string().required('Date de validité requise'),
// })

// // Type pour les valeurs du formulaire
// export type QuotationFormValues = Yup.InferType<typeof validationSchema>

// interface QuotationFormProps {
//   onSubmit: (data: QuotationFormValues & {
//     customs_value?: number;
//     duty_amount?: number;
//     vat_amount?: number;
//     statistical_fee_amount?: number;
//     total_amount?: number;
//   }) => Promise<void>
//   onCalculate?: () => void
//   onPreview?: () => void
//   loading?: boolean
//   initialData?: Partial<QuotationFormValues>
// }

// // Composant pour les calculs en temps réel
// const CalculationPreview = () => {
//   const { values } = useFormikContext<QuotationFormValues>()
//   const [selectedHsCode, setSelectedHsCode] = useState<HSCode | null>(null)

//   useEffect(() => {
//     if (values.hs_code) {
//       // Charger les détails du code SH
//       const loadHsCode = async () => {
//         try {
//           const hsCodes = await hsCodeService.search(values.hs_code)
//           if (hsCodes.length > 0) {
//             setSelectedHsCode(hsCodes[0])
//           }
//         } catch (error) {
//           console.error('Error loading HS code:', error)
//         }
//       }
//       loadHsCode()
//     }
//   }, [values.hs_code])

//   const goodsValue = values.goods_value || 0
//   const freightCost = values.freight_cost || 0
//   const insuranceCost = values.insurance_cost || 0
//   const otherTaxes = values.other_taxes || 0
//   const currency = values.currency || 'USD'

//   const customsValue = calculateCustomsValue(goodsValue, freightCost, insuranceCost)
//   const dutyRate = selectedHsCode?.duty_rate || 0
//   const dutyAmount = calculateDuty(customsValue, dutyRate)
//   const statisticalFee = (customsValue * (selectedHsCode?.statistical_fee || 1)) / 100
//   const vatRate = selectedHsCode?.vat_rate || 16
//   const vatBase = customsValue + dutyAmount + statisticalFee
//   const vatAmount = (vatBase * vatRate) / 100
//   const totalAmount = customsValue + dutyAmount + statisticalFee + vatAmount + otherTaxes

//   return (
//     <Card>
//       <CardContent className="p-6">
//         <h3 className="text-lg font-semibold mb-4">Calcul des droits et taxes</h3>
        
//         <div className="space-y-3">
//           <div className="flex justify-between items-center">
//             <span>Valeur marchandise</span>
//             <span className="font-medium">
//               {goodsValue.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {currency}
//             </span>
//           </div>
          
//           <div className="flex justify-between items-center">
//             <span>Fret + Assurance</span>
//             <span className="font-medium">
//               {(freightCost + insuranceCost).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {currency}
//             </span>
//           </div>
          
//           <div className="flex justify-between items-center pt-2 border-t">
//             <span className="font-medium">Valeur en douane</span>
//             <span className="font-bold">
//               {customsValue.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {currency}
//             </span>
//           </div>
          
//           {selectedHsCode && (
//             <>
//               <div className="flex justify-between items-center">
//                 <span>Droits de douane ({dutyRate}%)</span>
//                 <span className="font-medium">
//                   {dutyAmount.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {currency}
//                 </span>
//               </div>
              
//               <div className="flex justify-between items-center">
//                 <span>Redevance statistique ({selectedHsCode.statistical_fee}%)</span>
//                 <span className="font-medium">
//                   {statisticalFee.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {currency}
//                 </span>
//               </div>
              
//               <div className="flex justify-between items-center">
//                 <span>TVA ({vatRate}%)</span>
//                 <span className="font-medium">
//                   {vatAmount.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {currency}
//                 </span>
//               </div>
              
//               <div className="flex justify-between items-center">
//                 <span>Autres taxes ({currency})</span>
//                 <span className="font-medium">
//                   {otherTaxes.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {currency}
//                 </span>
//               </div>
              
//               <div className="flex justify-between items-center pt-4 border-t">
//                 <span className="text-lg font-bold">Total à payer</span>
//                 <span className="text-2xl font-bold text-primary">
//                   {totalAmount.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {currency}
//                 </span>
//               </div>
//             </>
//           )}
//         </div>
//       </CardContent>
//     </Card>
//   )
// }

// // Composant Select personnalisé pour Formik
// interface FormikSelectProps {
//   name: string
//   placeholder?: string
//   children: React.ReactNode
//   disabled?: boolean
// }

// const FormikSelect = ({ name, placeholder, children, disabled }: FormikSelectProps) => {
//   const { setFieldValue, values, errors, touched } = useFormikContext<any>()

//   return (
//     <div>
//       <Select
//         value={values[name] || ''}
//         onValueChange={(value) => setFieldValue(name, value)}
//         disabled={disabled}
//       >
//         <SelectTrigger className={touched[name] && errors[name] ? 'border-red-500' : ''}>
//           <SelectValue placeholder={placeholder} />
//         </SelectTrigger>
//         <SelectContent>{children}</SelectContent>
//       </Select>
//       {touched[name] && errors[name] && (
//         <p className="text-sm text-red-500 mt-1">{errors[name] as string}</p>
//       )}
//     </div>
//   )
// }

// export default function QuotationForm({
//   onSubmit,
//   onCalculate,
//   onPreview,
//   loading = false,
//   initialData,
// }: QuotationFormProps) {
//   const [clients, setClients] = useState<Client[]>([])
//   const [hsCodes, setHsCodes] = useState<HSCode[]>([])
//   const [searchQuery, setSearchQuery] = useState('')
//   const [selectedHsCode, setSelectedHsCode] = useState<HSCode | null>(null)

//   // Valeurs initiales
//   const initialValues: QuotationFormValues = {
//     client: '',
//     reference: '',
//     goods_description: '',
//     hs_code: '',
//     country_of_origin: '',
//     country_of_provenance: '',
//     transport_mode: 'MARITIME',
//     incoterm: 'CIF',
//     gross_weight: 0,
//     goods_value: 0,
//     currency: 'USD',
//     freight_cost: 0,
//     insurance_cost: 0,
//     other_taxes: 0,
//     valid_until: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
//     ...initialData,
//   }

//   useEffect(() => {
//     loadClients()
//   }, [])

//   useEffect(() => {
//     const timeoutId = setTimeout(() => {
//       if (searchQuery.length >= 2) {
//         searchHsCodes()
//       }
//     }, 300)

//     return () => clearTimeout(timeoutId)
//   }, [searchQuery])

//   const loadClients = async () => {
//     try {
//       const data = await clientService.getAll()
//       setClients(data)
//     } catch (error) {
//       console.error('Error loading clients:', error)
//     }
//   }

//   const searchHsCodes = async () => {
//     try {
//       const data = await hsCodeService.search(searchQuery)
//       setHsCodes(data)
//     } catch (error) {
//       console.error('Error searching HS codes:', error)
//     }
//   }

//   const handleSubmit = async (values: QuotationFormValues) => {
//     // Calculer les valeurs supplémentaires
//     const goodsValue = values.goods_value || 0
//     const freightCost = values.freight_cost || 0
//     const insuranceCost = values.insurance_cost || 0
//     const customsValue = calculateCustomsValue(goodsValue, freightCost, insuranceCost)
//     const dutyAmount = calculateDuty(customsValue, selectedHsCode?.duty_rate || 0)
//     const statisticalFee = (customsValue * (selectedHsCode?.statistical_fee || 1)) / 100
//     const vatRate = selectedHsCode?.vat_rate || 16
//     const vatBase = customsValue + dutyAmount + statisticalFee
//     const vatAmount = (vatBase * vatRate) / 100
//     const totalAmount = customsValue + dutyAmount + statisticalFee + vatAmount + (values.other_taxes || 0)

//     const submissionData = {
//       ...values,
//       client: parseInt(values.client, 10),
//       hs_code: parseInt(values.hs_code, 10),
//       customs_value: customsValue,
//       duty_amount: dutyAmount,
//       vat_amount: vatAmount,
//       statistical_fee_amount: statisticalFee,
//       total_amount: totalAmount,
//     }

//     await onSubmit(submissionData)
//   }

//   return (
//     <Formik
//       initialValues={initialValues}
//       validationSchema={validationSchema}
//       onSubmit={handleSubmit}
//       enableReinitialize
//     >
//       {({ values, setFieldValue, errors, touched, isSubmitting }) => (
//         <Form id="quotation-form" className="space-y-8">
//           {/* Section Client */}
//           <div className="space-y-4">
//             <h3 className="text-lg font-semibold">Informations client</h3>
            
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div>
//                 <label className="block text-sm font-medium mb-2">Client *</label>
//                 <FormikSelect name="client" placeholder="Sélectionnez un client">
//                   {clients.map((client) => (
//                     <SelectItem key={client.id} value={client.id.toString()}>
//                       {client.name}
//                     </SelectItem>
//                   ))}
//                 </FormikSelect>
//               </div>
              
//               <div>
//                 <label className="block text-sm font-medium mb-2">Référence</label>
//                 <Field name="reference">
//                   {({ field }: any) => (
//                     <div>
//                       <Input
//                         placeholder="Référence interne"
//                         {...field}
//                         value={field.value || ''}
//                       />
//                       <ErrorMessage name="reference">
//                         {(msg) => <p className="text-sm text-red-500 mt-1">{msg}</p>}
//                       </ErrorMessage>
//                     </div>
//                   )}
//                 </Field>
//               </div>
//             </div>
//           </div>

//           {/* Section Marchandise */}
//           <div className="space-y-4">
//             <h3 className="text-lg font-semibold">Informations marchandise</h3>
            
//             <div>
//               <label className="block text-sm font-medium mb-2">Description de la marchandise *</label>
//               <Field name="goods_description">
//                 {({ field }: any) => (
//                   <div>
//                     <Textarea
//                       placeholder="Décrivez la marchandise en détail..."
//                       className="min-h-[100px]"
//                       {...field}
//                       value={field.value || ''}
//                     />
//                     <ErrorMessage name="goods_description">
//                       {(msg) => <p className="text-sm text-red-500 mt-1">{msg}</p>}
//                     </ErrorMessage>
//                   </div>
//                 )}
//               </Field>
//             </div>
            
//             <div className="relative">
//               <label className="block text-sm font-medium mb-2">Code SH (HS Code) *</label>
//               <div className="relative">
//                 <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
//                 <Input
//                   placeholder="Rechercher un code SH..."
//                   className="pl-10"
//                   value={searchQuery}
//                   onChange={(e) => setSearchQuery(e.target.value)}
//                   onFocus={() => {
//                     if (hsCodes.length === 0 && searchQuery.length < 2) {
//                       setSearchQuery('')
//                     }
//                   }}
//                 />
//                 <Field type="hidden" name="hs_code" />
//               </div>
//               {touched.hs_code && errors.hs_code && (
//                 <p className="text-sm text-red-500 mt-1">{errors.hs_code as string}</p>
//               )}
              
//               {hsCodes.length > 0 && (
//                 <div className="absolute z-10 w-full mt-1 bg-white border rounded-md shadow-lg max-h-60 overflow-auto">
//                   {hsCodes.map((code) => (
//                     <div
//                       key={code.id}
//                       onClick={() => {
//                         setFieldValue('hs_code', code.id.toString())
//                         setFieldValue('country_of_origin', code.country_of_origin)
//                         setSelectedHsCode(code)
//                         setHsCodes([])
//                         setSearchQuery('')
//                       }}
//                       className="px-4 py-3 hover:bg-accent cursor-pointer border-b last:border-0"
//                     >
//                       <div className="flex items-center justify-between">
//                         <span className="font-medium">{code.code}</span>
//                         <Badge variant="outline">
//                           {code.duty_rate}%
//                         </Badge>
//                       </div>
//                       <p className="text-sm text-muted-foreground mt-1 truncate">
//                         {code.description}
//                       </p>
//                       <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
//                         <span>TVA: {code.vat_rate}%</span>
//                         <span>•</span>
//                         <span>Redevance: {code.statistical_fee}%</span>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               )}
//             </div>
            
//             {selectedHsCode && (
//               <Card className="bg-muted/50">
//                 <CardContent className="p-4">
//                   <div className="flex items-center justify-between">
//                     <div>
//                       <h4 className="font-medium">Code SH sélectionné</h4>
//                       <p className="text-sm text-muted-foreground">
//                         {selectedHsCode.description}
//                       </p>
//                     </div>
//                     <div className="text-right">
//                       <div className="font-bold">{selectedHsCode.code}</div>
//                       <div className="text-sm">
//                         Droits: {selectedHsCode.duty_rate}%
//                       </div>
//                     </div>
//                   </div>
//                 </CardContent>
//               </Card>
//             )}
            
//             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//               <div>
//                 <label className="block text-sm font-medium mb-2">Pays d'origine *</label>
//                 <Field name="country_of_origin">
//                   {({ field }: any) => (
//                     <div>
//                       <Input placeholder="Ex: Chine" {...field} value={field.value || ''} />
//                       <ErrorMessage name="country_of_origin">
//                         {(msg) => <p className="text-sm text-red-500 mt-1">{msg}</p>}
//                       </ErrorMessage>
//                     </div>
//                   )}
//                 </Field>
//               </div>
              
//               <div>
//                 <label className="block text-sm font-medium mb-2">Pays de provenance *</label>
//                 <Field name="country_of_provenance">
//                   {({ field }: any) => (
//                     <div>
//                       <Input placeholder="Ex: Belgique" {...field} value={field.value || ''} />
//                       <ErrorMessage name="country_of_provenance">
//                         {(msg) => <p className="text-sm text-red-500 mt-1">{msg}</p>}
//                       </ErrorMessage>
//                     </div>
//                   )}
//                 </Field>
//               </div>
              
//               <div>
//                 <label className="block text-sm font-medium mb-2">Poids brut (kg) *</label>
//                 <Field name="gross_weight">
//                   {({ field }: any) => (
//                     <div>
//                       <Input 
//                         type="number" 
//                         step="0.01" 
//                         min="0.01"
//                         placeholder="0.00"
//                         {...field}
//                         value={field.value || ''}
//                         onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
//                           const value = parseFloat(e.target.value)
//                           setFieldValue('gross_weight', isNaN(value) ? 0 : value)
//                         }}
//                       />
//                       <ErrorMessage name="gross_weight">
//                         {(msg) => <p className="text-sm text-red-500 mt-1">{msg}</p>}
//                       </ErrorMessage>
//                     </div>
//                   )}
//                 </Field>
//               </div>
//             </div>
            
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div>
//                 <label className="block text-sm font-medium mb-2">Mode de transport *</label>
//                 <FormikSelect name="transport_mode" placeholder="Sélectionnez">
//                   <SelectItem value="MARITIME">Maritime</SelectItem>
//                   <SelectItem value="AERIEN">Aérien</SelectItem>
//                   <SelectItem value="ROUTIER">Routier</SelectItem>
//                   <SelectItem value="FERROVIAIRE">Ferroviaire</SelectItem>
//                 </FormikSelect>
//               </div>
              
//               <div>
//                 <label className="block text-sm font-medium mb-2">Incoterm *</label>
//                 <FormikSelect name="incoterm" placeholder="Sélectionnez">
//                   <SelectItem value="EXW">EXW - Ex Works</SelectItem>
//                   <SelectItem value="FOB">FOB - Free On Board</SelectItem>
//                   <SelectItem value="CIF">CIF - Cost, Insurance and Freight</SelectItem>
//                   <SelectItem value="DDP">DDP - Delivered Duty Paid</SelectItem>
//                 </FormikSelect>
//               </div>
//             </div>
//           </div>

//           {/* Section Valeurs */}
//           <div className="space-y-4">
//             <h3 className="text-lg font-semibold">Valeurs et frais</h3>
            
//             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//               <div>
//                 <label className="block text-sm font-medium mb-2">Valeur marchandise *</label>
//                 <Field name="goods_value">
//                   {({ field }: any) => (
//                     <div>
//                       <Input 
//                         type="number" 
//                         step="0.01" 
//                         min="0.01"
//                         placeholder="0.00"
//                         {...field}
//                         value={field.value || ''}
//                         onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
//                           const value = parseFloat(e.target.value)
//                           setFieldValue('goods_value', isNaN(value) ? 0 : value)
//                         }}
//                       />
//                       <ErrorMessage name="goods_value">
//                         {(msg) => <p className="text-sm text-red-500 mt-1">{msg}</p>}
//                       </ErrorMessage>
//                     </div>
//                   )}
//                 </Field>
//               </div>
              
//               <div>
//                 <label className="block text-sm font-medium mb-2">Devise *</label>
//                 <FormikSelect name="currency" placeholder="Sélectionnez">
//                   <SelectItem value="USD">USD</SelectItem>
//                   <SelectItem value="EUR">EUR</SelectItem>
//                   <SelectItem value="CDF">CDF</SelectItem>
//                   <SelectItem value="GBP">GBP</SelectItem>
//                 </FormikSelect>
//               </div>
              
//               <div>
//                 <label className="block text-sm font-medium mb-2">Date de validité *</label>
//                 <Field name="valid_until">
//                   {({ field }: any) => (
//                     <div>
//                       <Input 
//                         type="date" 
//                         {...field}
//                         value={field.value || ''}
//                         min={new Date().toISOString().split('T')[0]}
//                       />
//                       <ErrorMessage name="valid_until">
//                         {(msg) => <p className="text-sm text-red-500 mt-1">{msg}</p>}
//                       </ErrorMessage>
//                     </div>
//                   )}
//                 </Field>
//               </div>
//             </div>
            
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div>
//                 <label className="block text-sm font-medium mb-2">Fret ({values.currency || 'USD'})</label>
//                 <Field name="freight_cost">
//                   {({ field }: any) => (
//                     <div>
//                       <Input 
//                         type="number" 
//                         step="0.01" 
//                         min="0"
//                         placeholder="0.00"
//                         {...field}
//                         value={field.value || ''}
//                         onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
//                           const value = parseFloat(e.target.value)
//                           setFieldValue('freight_cost', isNaN(value) ? 0 : value)
//                         }}
//                       />
//                       <ErrorMessage name="freight_cost">
//                         {(msg) => <p className="text-sm text-red-500 mt-1">{msg}</p>}
//                       </ErrorMessage>
//                     </div>
//                   )}
//                 </Field>
//               </div>
              
//               <div>
//                 <label className="block text-sm font-medium mb-2">Assurance ({values.currency || 'USD'})</label>
//                 <Field name="insurance_cost">
//                   {({ field }: any) => (
//                     <div>
//                       <Input 
//                         type="number" 
//                         step="0.01" 
//                         min="0"
//                         placeholder="0.00"
//                         {...field}
//                         value={field.value || ''}
//                         onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
//                           const value = parseFloat(e.target.value)
//                           setFieldValue('insurance_cost', isNaN(value) ? 0 : value)
//                         }}
//                       />
//                       <ErrorMessage name="insurance_cost">
//                         {(msg) => <p className="text-sm text-red-500 mt-1">{msg}</p>}
//                       </ErrorMessage>
//                     </div>
//                   )}
//                 </Field>
//               </div>
//             </div>
//           </div>

//           {/* Section Calculs */}
//           <CalculationPreview />

//           {/* Section Autres taxes */}
//           <div>
//             <label className="block text-sm font-medium mb-2">Autres taxes ({values.currency || 'USD'})</label>
//             <Field name="other_taxes">
//               {({ field }: any) => (
//                 <div>
//                   <Input 
//                     type="number"
//                     step="0.01"
//                     min="0"
//                     placeholder="0.00"
//                     className="w-32"
//                     {...field}
//                     value={field.value || ''}
//                     onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
//                       const value = parseFloat(e.target.value)
//                       setFieldValue('other_taxes', isNaN(value) ? 0 : value)
//                     }}
//                   />
//                   <ErrorMessage name="other_taxes">
//                     {(msg) => <p className="text-sm text-red-500 mt-1">{msg}</p>}
//                   </ErrorMessage>
//                 </div>
//               )}
//             </Field>
//           </div>

//           {/* Boutons d'action */}
//           <div className="flex justify-end gap-4 pt-6 border-t">
//             <Button
//               type="button"
//               variant="outline"
//               onClick={onCalculate}
//               disabled={loading || isSubmitting}
//             >
//               <Calculator className="mr-2 h-4 w-4" />
//               Calculer
//             </Button>
            
//             <Button
//               type="button"
//               variant="outline"
//               onClick={onPreview}
//               disabled={loading || isSubmitting}
//             >
//               <Eye className="mr-2 h-4 w-4" />
//               Prévisualiser
//             </Button>
            
//             <Button type="submit" disabled={loading || isSubmitting}>
//               {loading || isSubmitting ? 'Enregistrement...' : 'Enregistrer la cotation'}
//             </Button>
//           </div>
//         </Form>
//       )}
//     </Formik>
//   )
// }