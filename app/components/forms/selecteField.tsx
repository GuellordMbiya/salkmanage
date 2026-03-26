import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ErrorMessage, Field } from 'formik'

interface FieldSelectProps {
  name: string
  label: string
  options: { value: string; label: string }[]
}



export function FieldSelect({ name, label, options }: FieldSelectProps) {
  return (
    <div>
      <label className="block text-sm font-medium mb-2">{label}</label>

      <Field name={name}>
        {({ field, form }: any) => (
          <Select
            value={field.value}
            onValueChange={(value) => form.setFieldValue(name, value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Sélectionner..." />
            </SelectTrigger>

            <SelectContent>
              {options.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </Field>

      <ErrorMessage name={name}>
        {(msg) => <p className="text-sm text-red-500 mt-1">{msg}</p>}
      </ErrorMessage>
    </div>
  )
}
