'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import {
  Save,
  Building,
  DollarSign,
  Mail,
  Shield,
  Bell,
  Globe,
  Users,
  FileText,
} from 'lucide-react'
import { toast } from 'sonner'

export default function SettingsPage() {
  const [loading, setLoading] = useState(false)
  const [settings, setSettings] = useState({
    company: {
      name: 'Cabinet de Transit & Dédouanement',
      address: '4b, chaussée LDK(Coin du parc) Q/Makomeno, Lubumbashi, RDC',
      phone: '+243 825032269',
      email: 'info@salkproduction.com',
      taxId: 'A22166911H',
      website: 'https://www.salkproduction.com',
    },
    taxes: {
      defaultVatRate: 16,
      statisticalFee: 1,
      currency: 'USD',
      exchangeRate: 1,
    },
    notifications: {
      emailQuotations: true,
      emailInvoices: true,
      dailyReports: false,
      paymentReminders: true,
    },
    security: {
      twoFactorAuth: false,
      sessionTimeout: 30,
      passwordPolicy: 'strong',
    },
    integrations: {
      emailService: 'smtp',
      smtpServer: 'smtp.gmail.com',
      smtpPort: 587,
      smtpUser: '',
      smtpPassword: '',
    },
  })

  const handleSave = async (section: string) => {
    setLoading(true)
    try {
      // Simuler une requête API
      await new Promise(resolve => setTimeout(resolve, 1000))
      toast.success(`Paramètres ${section} sauvegardés avec succès`)
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (section: string, field: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section as keyof typeof prev],
        [field]: value,
      },
    }))
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Paramètres</h1>
        <p className="text-muted-foreground">
          Configurez votre application selon vos besoins
        </p>
      </div>

      <Tabs defaultValue="company" className="space-y-6">
        <TabsList className="grid grid-cols-2 md:grid-cols-5 w-full">
          <TabsTrigger value="company" className="flex items-center gap-2">
            <Building className="h-4 w-4" />
            Entreprise
          </TabsTrigger>
          <TabsTrigger value="taxes" className="flex items-center gap-2">
            <DollarSign className="h-4 w-4" />
            Taxes
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Sécurité
          </TabsTrigger>
          <TabsTrigger value="integrations" className="flex items-center gap-2">
            <Globe className="h-4 w-4" />
            Intégrations
          </TabsTrigger>
        </TabsList>

        {/* Onglet Entreprise */}
        <TabsContent value="company">
          <Card>
            <CardHeader>
              <CardTitle>Informations de l'entreprise</CardTitle>
              <CardDescription>
                Ces informations apparaîtront sur vos factures et documents
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="company-name">Nom de l'entreprise *</Label>
                  <Input
                    id="company-name"
                    value={settings.company.name}
                    onChange={(e) => handleInputChange('company', 'name', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="company-email">Email *</Label>
                  <Input
                    id="company-email"
                    type="email"
                    value={settings.company.email}
                    onChange={(e) => handleInputChange('company', 'email', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="company-phone">Téléphone *</Label>
                  <Input
                    id="company-phone"
                    value={settings.company.phone}
                    onChange={(e) => handleInputChange('company', 'phone', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="company-taxId">Numéro fiscal</Label>
                  <Input
                    id="company-taxId"
                    value={settings.company.taxId}
                    onChange={(e) => handleInputChange('company', 'taxId', e.target.value)}
                  />
                </div>

                <div className="md:col-span-2 space-y-2">
                  <Label htmlFor="company-address">Adresse *</Label>
                  <Textarea
                    id="company-address"
                    rows={3}
                    value={settings.company.address}
                    onChange={(e) => handleInputChange('company', 'address', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="company-website">Site web</Label>
                  <Input
                    id="company-website"
                    value={settings.company.website}
                    onChange={(e) => handleInputChange('company', 'website', e.target.value)}
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={() => handleSave('entreprise')} disabled={loading}>
                  <Save className="mr-2 h-4 w-4" />
                  {loading ? 'Sauvegarde...' : 'Sauvegarder'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Onglet Taxes */}
        <TabsContent value="taxes">
          <Card>
            <CardHeader>
              <CardTitle>Paramètres fiscaux</CardTitle>
              <CardDescription>
                Configurez les taux de taxes par défaut
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="default-vat">TVA par défaut (%)</Label>
                  <Input
                    id="default-vat"
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={settings.taxes.defaultVatRate}
                    onChange={(e) => handleInputChange('taxes', 'defaultVatRate', parseFloat(e.target.value))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="statistical-fee">Redevance statistique (%)</Label>
                  <Input
                    id="statistical-fee"
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={settings.taxes.statisticalFee}
                    onChange={(e) => handleInputChange('taxes', 'statisticalFee', parseFloat(e.target.value))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="currency">Devise par défaut</Label>
                  <Select
                    value={settings.taxes.currency}
                    onValueChange={(value) => handleInputChange('taxes', 'currency', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">USD - Dollar américain</SelectItem>
                      <SelectItem value="EUR">EUR - Euro</SelectItem>
                      <SelectItem value="CDF">CDF - Franc congolais</SelectItem>
                      <SelectItem value="GBP">GBP - Livre sterling</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="exchange-rate">Taux de change (vs USD)</Label>
                  <Input
                    id="exchange-rate"
                    type="number"
                    min="0"
                    step="0.0001"
                    value={settings.taxes.exchangeRate}
                    onChange={(e) => handleInputChange('taxes', 'exchangeRate', parseFloat(e.target.value))}
                  />
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Taux de droits de douane</h3>
                <p className="text-sm text-muted-foreground">
                  Les taux de droits de douane sont gérés dans la base de données des codes SH.
                  Pour modifier les taux, utilisez l'interface de gestion des codes SH.
                </p>
                <Button variant="outline" asChild>
                  <a href="/hs-codes">
                    <FileText className="mr-2 h-4 w-4" />
                    Gérer les codes SH
                  </a>
                </Button>
              </div>

              <div className="flex justify-end">
                <Button onClick={() => handleSave('fiscaux')} disabled={loading}>
                  <Save className="mr-2 h-4 w-4" />
                  {loading ? 'Sauvegarde...' : 'Sauvegarder'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Onglet Notifications */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>Paramètres de notifications</CardTitle>
              <CardDescription>
                Configurez comment vous souhaitez recevoir les notifications
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="email-quotations">Notifications par email - Nouvelles cotations</Label>
                    <p className="text-sm text-muted-foreground">
                      Recevoir un email lorsqu'une nouvelle cotation est créée
                    </p>
                  </div>
                  <Switch
                    id="email-quotations"
                    checked={settings.notifications.emailQuotations}
                    onCheckedChange={(checked) => handleInputChange('notifications', 'emailQuotations', checked)}
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="email-invoices">Notifications par email - Nouvelles factures</Label>
                    <p className="text-sm text-muted-foreground">
                      Recevoir un email lorsqu'une facture est générée
                    </p>
                  </div>
                  <Switch
                    id="email-invoices"
                    checked={settings.notifications.emailInvoices}
                    onCheckedChange={(checked) => handleInputChange('notifications', 'emailInvoices', checked)}
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="daily-reports">Rapports quotidiens</Label>
                    <p className="text-sm text-muted-foreground">
                      Recevoir un rapport quotidien par email
                    </p>
                  </div>
                  <Switch
                    id="daily-reports"
                    checked={settings.notifications.dailyReports}
                    onCheckedChange={(checked) => handleInputChange('notifications', 'dailyReports', checked)}
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="payment-reminders">Rappels de paiement</Label>
                    <p className="text-sm text-muted-foreground">
                      Recevoir des rappels pour les factures en attente de paiement
                    </p>
                  </div>
                  <Switch
                    id="payment-reminders"
                    checked={settings.notifications.paymentReminders}
                    onCheckedChange={(checked) => handleInputChange('notifications', 'paymentReminders', checked)}
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={() => handleSave('notifications')} disabled={loading}>
                  <Save className="mr-2 h-4 w-4" />
                  {loading ? 'Sauvegarde...' : 'Sauvegarder'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Onglet Sécurité */}
        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle>Paramètres de sécurité</CardTitle>
              <CardDescription>
                Gérez la sécurité de votre compte et de l'application
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="two-factor">Authentification à deux facteurs</Label>
                    <p className="text-sm text-muted-foreground">
                      Ajoutez une couche de sécurité supplémentaire à votre compte
                    </p>
                  </div>
                  <Switch
                    id="two-factor"
                    checked={settings.security.twoFactorAuth}
                    onCheckedChange={(checked) => handleInputChange('security', 'twoFactorAuth', checked)}
                  />
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label htmlFor="session-timeout">Délai d'expiration de session (minutes)</Label>
                  <Select
                    value={settings.security.sessionTimeout.toString()}
                    onValueChange={(value) => handleInputChange('security', 'sessionTimeout', parseInt(value))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="15">15 minutes</SelectItem>
                      <SelectItem value="30">30 minutes</SelectItem>
                      <SelectItem value="60">1 heure</SelectItem>
                      <SelectItem value="120">2 heures</SelectItem>
                      <SelectItem value="240">4 heures</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label htmlFor="password-policy">Politique de mot de passe</Label>
                  <Select
                    value={settings.security.passwordPolicy}
                    onValueChange={(value) => handleInputChange('security', 'passwordPolicy', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="basic">Basique (6 caractères minimum)</SelectItem>
                      <SelectItem value="medium">Moyen (8 caractères, lettres et chiffres)</SelectItem>
                      <SelectItem value="strong">Fort (12 caractères, mélange complexe)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Gestion des utilisateurs</h3>
                <p className="text-sm text-muted-foreground">
                  Gérez les accès et permissions des utilisateurs de l'application
                </p>
                <Button variant="outline" asChild>
                  <a href="#">
                    <Users className="mr-2 h-4 w-4" />
                    Gérer les utilisateurs
                  </a>
                </Button>
              </div>

              <div className="flex justify-end">
                <Button onClick={() => handleSave('sécurité')} disabled={loading}>
                  <Save className="mr-2 h-4 w-4" />
                  {loading ? 'Sauvegarde...' : 'Sauvegarder'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Onglet Intégrations */}
        <TabsContent value="integrations">
          <Card>
            <CardHeader>
              <CardTitle>Intégrations</CardTitle>
              <CardDescription>
                Connectez votre application à d'autres services
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email-service">Service d'email</Label>
                  <Select
                    value={settings.integrations.emailService}
                    onValueChange={(value) => handleInputChange('integrations', 'emailService', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="smtp">SMTP</SelectItem>
                      <SelectItem value="sendgrid">SendGrid</SelectItem>
                      <SelectItem value="mailgun">Mailgun</SelectItem>
                      <SelectItem value="ses">Amazon SES</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {settings.integrations.emailService === 'smtp' && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="smtp-server">Serveur SMTP</Label>
                        <Input
                          id="smtp-server"
                          value={settings.integrations.smtpServer}
                          onChange={(e) => handleInputChange('integrations', 'smtpServer', e.target.value)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="smtp-port">Port SMTP</Label>
                        <Input
                          id="smtp-port"
                          type="number"
                          value={settings.integrations.smtpPort}
                          onChange={(e) => handleInputChange('integrations', 'smtpPort', parseInt(e.target.value))}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="smtp-user">Utilisateur SMTP</Label>
                        <Input
                          id="smtp-user"
                          type="email"
                          value={settings.integrations.smtpUser}
                          onChange={(e) => handleInputChange('integrations', 'smtpUser', e.target.value)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="smtp-password">Mot de passe SMTP</Label>
                        <Input
                          id="smtp-password"
                          type="password"
                          value={settings.integrations.smtpPassword}
                          onChange={(e) => handleInputChange('integrations', 'smtpPassword', e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="rounded-lg bg-muted p-4">
                      <p className="text-sm">
                        <strong>Note :</strong> Pour Gmail, vous devrez peut-être générer un mot de passe d'application.
                        Assurez-vous que votre compte autorise les applications moins sécurisées ou utilisez OAuth2.
                      </p>
                    </div>
                  </>
                )}
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">API et webhooks</h3>
                <p className="text-sm text-muted-foreground">
                  Configurez les webhooks pour intégrer avec vos autres systèmes
                </p>
                <div className="space-y-2">
                  <Label htmlFor="webhook-url">URL de webhook</Label>
                  <Input
                    id="webhook-url"
                    placeholder="https://votre-domaine.com/webhook"
                    disabled
                  />
                  <p className="text-xs text-muted-foreground">
                    Cette fonctionnalité sera disponible prochainement
                  </p>
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={() => handleSave('intégrations')} disabled={loading}>
                  <Save className="mr-2 h-4 w-4" />
                  {loading ? 'Sauvegarde...' : 'Sauvegarder'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}