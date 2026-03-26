'use client'

import { Formik, Form, Field, ErrorMessage } from 'formik'
import * as Yup from 'yup'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {FieldSelect} from "./selecteField"
import {
  User,
  Mail,
  Phone,
  MapPin,
  Hash,
  Building,
  Globe,
  FileText,
  DollarSign,
} from 'lucide-react'

export const TYPE_OPTIONS = [
  { value: 'INDIVIDUAL', label: 'Particulier' },
  { value: 'COMPANY', label: 'Entreprise' },
  { value: 'GOVERNMENT', label: 'Gouvernement' },
  { value: 'NGO', label: 'ONG' },
]

export const STATUS_OPTIONS = [
  { value: 'ACTIVE', label: 'Actif' },
  { value: 'INACTIVE', label: 'Inactif' },
  { value: 'SUSPENDED', label: 'Suspendu' },
  { value: 'BLACKLISTED', label: 'Blacklisté' },
]

/* =========================
   Validation Yup
========================= */
const clientSchema = Yup.object({
  name: Yup.string().required('Nom requis'),
  type: Yup.string().required('Type requis'),
  status: Yup.string().required('Statut requis'),
  email: Yup.string().email('Email invalide').required('Email requis'),
  phone: Yup.string().required('Téléphone requis'),
  alternate_phone: Yup.string().nullable(),
  address: Yup.string().required('Adresse requise'),
  city: Yup.string().required('Ville requise'),
  country: Yup.string().required('Pays requis'),
  tax_id: Yup.string().nullable(),
  registration_number: Yup.string().nullable(),
  website: Yup.string().url('URL invalide').nullable(),
  contact_person: Yup.string().nullable(),
  notes: Yup.string().nullable(),
  credit_limit: Yup.number().nullable(),
  payment_terms: Yup.string().nullable(),
  // assigned_to: Yup.string().nullable(),
})

export type ClientFormValues = Yup.InferType<typeof clientSchema>

interface ClientFormProps {
  onSubmit: (data: ClientFormValues) => Promise<void>
  loading?: boolean
  initialData?: Partial<ClientFormValues>
  submitLabel?: string
}

export default function ClientForm({
  onSubmit,
  loading = false,
  initialData,
  submitLabel = 'Enregistrer',
}: ClientFormProps) {
  const initialValues: ClientFormValues = {
    name: '',
    type: '',
    status: '',
    email: '',
    phone: '',
    alternate_phone: '',
    address: '',
    city: '',
    country: '',
    tax_id: '',
    registration_number: '',
    website: '',
    contact_person: '',
    notes: '',
    credit_limit: undefined,
    payment_terms: '',
    // assigned_to: '',
    ...initialData,
  }

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={clientSchema}
      onSubmit={onSubmit}
      enableReinitialize
    >
      {({ isSubmitting }) => (
        <Form className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informations du client</CardTitle>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* ===== Infos générales ===== */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FieldInput name="name" label="Nom *" icon={User} />
                
                {/* <FieldInput name="type" label="Type * (Entreprise / Particulier)" icon={Building} />
                <FieldInput name="status" label="Statut * (Actif / Inactif)" /> */}
                {/* <div className="grid grid-cols-1 md:grid-cols-2 gap-6"> */}
            <FieldInput name="name" label="Nom *" icon={User} />

            <FieldSelect
              name="type"
              label="Type *"
              options={TYPE_OPTIONS}
            />

            <FieldSelect
              name="status"
              label="Statut *"
              options={STATUS_OPTIONS}
            />
          {/* </div> */}
            <FieldInput name="contact_person" label="Personne de contact" icon={User} />
              </div>

              {/* ===== Contact ===== */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FieldInput name="email" label="Email *" icon={Mail} type="email" />
                <FieldInput name="phone" label="Téléphone *" icon={Phone} />
                <FieldInput name="alternate_phone" label="Téléphone alternatif" icon={Phone} />
                <FieldInput name="website" label="Site web" icon={Globe} />
              </div>

              {/* ===== Localisation ===== */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FieldInput name="city" label="Ville *" />
                <FieldInput name="country" label="Pays *" />
                <FieldInput name="address" label="Adresse *" icon={MapPin} textarea />
              </div>

              {/* ===== Informations légales ===== */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FieldInput name="tax_id" label="NIF" icon={Hash} />
                <FieldInput
                  name="registration_number"
                  label="Numéro d'enregistrement"
                  icon={FileText}
                />
              </div>

              {/* ===== Financier ===== */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FieldInput
                  name="credit_limit"
                  label="Limite de crédit"
                  icon={DollarSign}
                  type="number"
                />
                <FieldInput name="payment_terms" label="Conditions de paiement"  type="number"/>
                {/* <FieldInput name="assigned_to" label="Assigné à" /> */}
              </div>

              {/* ===== Notes ===== */}
              <FieldInput name="notes" label="Notes" textarea />

              {/* ===== Actions ===== */}
              <div className="flex justify-end pt-4 border-t">
                <Button type="submit" disabled={loading || isSubmitting}>
                  {loading || isSubmitting ? 'Enregistrement...' : submitLabel}
                </Button>
              </div>
            </CardContent>
          </Card>
        </Form>
      )}
    </Formik>
  )
}

/* =========================
   Composant Input réutilisable
========================= */
function FieldInput({
  name,
  label,
  icon: Icon,
  type = 'text',
  textarea = false,
}: any) {
  return (
    <div>
      <label className="block text-sm font-medium mb-2">{label}</label>
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        )}
        <Field name={name}>
          {({ field }: any) =>
            textarea ? (
              <Textarea {...field} className="pl-10 min-h-[100px]" />
            ) : (
              <Input {...field} type={type} className="pl-10" />
            )
          }
        </Field>
      </div>
      <ErrorMessage name={name}>
        {(msg) => <p className="text-sm text-red-500 mt-1">{msg}</p>}
      </ErrorMessage>
    </div>
  )
}
