'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Formik, Form, Field, ErrorMessage } from 'formik'
import Link from 'next/link';
import * as Yup from 'yup'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Calculator, Lock, Mail } from 'lucide-react'
import { authService } from '../../lib/api'
import { toast } from 'sonner'
// import Cookies from 'js-cookie'

// Schéma de validation Yup pour le login
const loginSchema = Yup.object({
  username: Yup.string().required('Nom d\'utilisateur requis'),
  password: Yup.string().required('Mot de passe requis'),
})

type LoginFormValues = Yup.InferType<typeof loginSchema>

export default function LoginPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const initialValues: LoginFormValues = {
    username: '',
    password: '',
  }

  const onSubmit = async (values: LoginFormValues) => {
    setLoading(true)
    try {
      const data = await authService.login(values.username, values.password)
      console.log(data.user)
      toast.success('Connexion réussie')
      router.push('/dashboard')
    } catch (error) {
      toast.error('Nom d\'utilisateur ou mot de passe incorrect')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="space-y-1">
          <div className="flex items-center justify-center mb-4">
            <div className="h-12 w-12 rounded-xl bg-primary flex items-center justify-center">
              <Calculator className="h-7 w-7 text-white" />
            </div>
          </div>
          <CardTitle className="text-2xl text-center">
            Salk<span className="text-primary">Production</span>
          </CardTitle>
          <CardDescription className="text-center">
            Connectez-vous à votre espace professionnel
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Formik
            initialValues={initialValues}
            validationSchema={loginSchema}
            onSubmit={onSubmit}
          >
            {({ isSubmitting }) => (
              <Form className="space-y-4">
                <div>
                  {/* <label className="block text-sm font-medium mb-2">Nom d'utilisateur</label> */}
                  <label className="block text-sm font-medium mb-2">Votre Mail</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Field name="username">
                      {({ field }: any) => (
                        <Input
                          placeholder="nom@exemple.com"
                          className="pl-10"
                          {...field}
                        />
                      )}
                    </Field>
                  </div>
                  <ErrorMessage name="username">
                    {(msg) => <p className="text-sm text-red-500 mt-1">{msg}</p>}
                  </ErrorMessage>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Mot de passe</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Field name="password">
                      {({ field }: any) => (
                        <Input
                          type="password"
                          placeholder="••••••••"
                          className="pl-10"
                          {...field}
                        />
                      )}
                    </Field>
                  </div>
                  <ErrorMessage name="password">
                    {(msg) => <p className="text-sm text-red-500 mt-1">{msg}</p>}
                  </ErrorMessage>
                </div>
                
                <Button type="submit" className="w-full" disabled={loading || isSubmitting}>
                  {loading || isSubmitting ? 'Connexion...' : 'Se connecter'}
                </Button>
                <p className="text-sm text-gray-600">
                  Pas encore de compte ?{' '}
                  <Link href="/register" className="text-primary hover:underline">
                    S'inscrire
                  </Link>
                </p>
              </Form>
            )}
          </Formik>
          
          <div className="mt-6 text-center text-sm">
            {/* <p className="text-muted-foreground">
              Application professionnelle de cotation douanière
            </p> */}
            <p className="text-xs text-muted-foreground mt-2">
              Version 1.0 • © 2026 Salk Production
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}