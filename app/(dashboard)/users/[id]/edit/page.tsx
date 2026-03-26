'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useAuth } from '@/hooks/useAuth';
import { userService } from '@/lib/api';
import { User, UserRole } from '@/types/user';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { useDepartments } from '@/hooks/useDepartments';
import { 
  ArrowLeft, 
  Save,
  UserCircle,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Building2,
  Hash,
  Upload,
  X
} from 'lucide-react';
import { getInitials } from '@/lib/user-utils';
import { toast } from 'sonner';

// Schéma de validation Yup
const UserEditSchema = Yup.object().shape({
  // Informations personnelles
  first_name: Yup.string().required('Le prénom est requis'),
  last_name: Yup.string().required('Le nom est requis'),
  email: Yup.string().email('Email invalide').required('L\'email est requis'),
  phone: Yup.string().nullable(),
  phone_number: Yup.string().nullable(),
  address: Yup.string().nullable(),
  
  // Informations professionnelles
  matricule: Yup.string().nullable(),
  role: Yup.mixed<UserRole>()
    .oneOf(['ADMIN', 'TEAM_LEAD', 'SUPERVISOR', 'AGENT', 'DECLARANT', 'COMMERCIAL', 'CLIENT', 'VIEWER'])
    .required('Le rôle est requis'),
  position: Yup.string().nullable(),
  department: Yup.number().nullable(),
  
  // Paramètres
  is_active_agent: Yup.boolean().required(),
  is_verified: Yup.boolean().required(),
  offline_mode_enabled: Yup.boolean().required(),
});

type UserEditFormData = Yup.InferType<typeof UserEditSchema>;



const roleOptions: { value: UserRole; label: string }[] = [
  { value: 'ADMIN', label: 'Administrateur' },
  { value: 'TEAM_LEAD', label: "Chef d'équipe" },
  { value: 'SUPERVISOR', label: 'Superviseur' },
  { value: 'AGENT', label: 'Agent de douane' },
  { value: 'DECLARANT', label: 'Déclarant' },
  { value: 'COMMERCIAL', label: 'Commercial' },
  { value: 'CLIENT', label: 'Client' },
  { value: 'VIEWER', label: 'Observateur' },
];

export default function UserEditPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user: currentUser } = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('personal');
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [profileImagePreview, setProfileImagePreview] = useState<string | null>(null);

  // Données mockées pour les départements (à remplacer par un appel API)
 const {departments} = useDepartments();

  // Initialisation de Formik
  const formik = useFormik<UserEditFormData>({
    initialValues: {
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      phone_number: '',
      address: '',
      matricule: '',
      role: 'AGENT',
      position: '',
      department: null,
      is_active_agent: true,
      is_verified: false,
      offline_mode_enabled: false,
    },
    validationSchema: UserEditSchema,
    onSubmit: async (values) => {
      try {
        setSaving(true);
        
        // Préparer les données à envoyer
        const formData = new FormData();
        
        // Ajouter tous les champs du formulaire
        Object.entries(values).forEach(([key, value]) => {
          if (value !== null && value !== undefined) {
            if (key === 'department_id') {
              formData.append('department', value.toString());
            } else {
              formData.append(key, value.toString());
            }
          }
        });
        
        // Ajouter l'image si elle a été modifiée
        if (profileImage) {
          formData.append('profile_picture', profileImage);
        }
        
        // Appel API pour mettre à jour
        await userService.updateUser(parseInt(params.id), formData as any);
        
        toast.success('Profil mis à jour avec succès');
        router.push(`/users/${params.id}`);
      } catch (error) {
        toast.error("Erreur lors de la mise à jour du profil");
      } finally {
        setSaving(false);
      }
    },
  });

  useEffect(() => {
    if (currentUser?.role === 'ADMIN' || currentUser?.id === parseInt(params.id)) {
      loadUser();
    }
  }, [currentUser, params.id]);

  const loadUser = async () => {
    try {
      setLoading(true);
      const data = await userService.getUser(parseInt(params.id));
      console.log(data)
      setUser(data);
      
      // Remplir le formulaire avec les données existantes
      formik.setValues({
        first_name: data.first_name,
        last_name: data.last_name,
        email: data.email,
        phone: data.phone || '',
        phone_number: data.phone_number || '',
        address: data.address || '',
        matricule: data.matricule || '',
        role: data.role,
        position: data.position || '',
        department: data.department_id || null,
        is_active_agent: data.is_active_agent,
        is_verified: data.is_verified,
        offline_mode_enabled: data.offline_mode_enabled,
      });
      
      if (data.profile_picture) {
        setProfileImagePreview(data.profile_picture);
      }
    } catch (error) {
      toast.error("Erreur lors du chargement de l'utilisateur");
      router.push('/users');
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProfileImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setProfileImage(null);
    setProfileImagePreview(null);
  };

  const getFieldError = (fieldName: keyof UserEditFormData) => {
    return formik.touched[fieldName] && formik.errors[fieldName] ? (
      <p className="text-sm text-destructive">{formik.errors[fieldName]}</p>
    ) : null;
  };

  if (!currentUser) {
    return null;
  }

  const isOwnProfile = currentUser.id === parseInt(params.id);
  const canEdit = currentUser.role === 'ADMIN' || isOwnProfile;

  if (!canEdit) {
    return (
      <div className="container py-10">
        <Card>
          <CardContent className="py-10">
            <div className="text-center">
              <UserCircle className="h-12 w-12 mx-auto text-muted-foreground" />
              <h2 className="mt-4 text-2xl font-bold">Accès non autorisé</h2>
              <p className="mt-2 text-muted-foreground">
                Vous n'avez pas les droits pour modifier ce profil.
              </p>
              <Button className="mt-4" onClick={() => router.back()}>
                Retour
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container py-10">
        <div className="flex justify-center items-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container py-10">
        <Card>
          <CardContent className="py-10">
            <div className="text-center">
              <UserCircle className="h-12 w-12 mx-auto text-muted-foreground" />
              <h2 className="mt-4 text-2xl font-bold">Utilisateur non trouvé</h2>
              <Button className="mt-4" onClick={() => router.push('/users')}>
                Retour à la liste
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container py-6 space-y-6">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour
          </Button>
          <h1 className="text-3xl font-bold">
            {isOwnProfile ? 'Modifier mon profil' : `Modifier ${user.first_name} ${user.last_name}`}
          </h1>
        </div>
      </div>

      <form onSubmit={formik.handleSubmit}>
        {/* Photo de profil */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex items-start gap-6">
              <div className="relative">
                <Avatar className="h-24 w-24">
                  <AvatarImage src={profileImagePreview || undefined} />
                  <AvatarFallback className="text-lg">
                    {getInitials(user.first_name, user.last_name)}
                  </AvatarFallback>
                </Avatar>
                {profileImagePreview && (
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                    onClick={removeImage}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                )}
              </div>
              <div className="flex-1">
                <Label htmlFor="profile-picture">Photo de profil</Label>
                <div className="mt-2 flex items-center gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => document.getElementById('profile-picture')?.click()}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Choisir une image
                  </Button>
                  <input
                    id="profile-picture"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageChange}
                  />
                  <span className="text-sm text-muted-foreground">
                    PNG, JPG ou GIF (max. 2MB)
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs pour les différentes sections */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3 lg:w-[400px]">
            <TabsTrigger value="personal">Personnel</TabsTrigger>
            <TabsTrigger value="professional">Professionnel</TabsTrigger>
            <TabsTrigger value="settings">Paramètres</TabsTrigger>
          </TabsList>

          {/* Onglet Informations personnelles */}
          <TabsContent value="personal">
            <Card>
              <CardHeader>
                <CardTitle>Informations personnelles</CardTitle>
                <CardDescription>
                  Modifiez les informations personnelles de l'utilisateur
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="first_name">Prénom *</Label>
                    <Input
                      id="first_name"
                      name="first_name"
                      value={formik.values.first_name}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      placeholder="Jean"
                      className={formik.touched.first_name && formik.errors.first_name ? 'border-destructive' : ''}
                    />
                    {getFieldError('first_name')}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="last_name">Nom *</Label>
                    <Input
                      id="last_name"
                      name="last_name"
                      value={formik.values.last_name}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      placeholder="Dupont"
                      className={formik.touched.last_name && formik.errors.last_name ? 'border-destructive' : ''}
                    />
                    {getFieldError('last_name')}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email *</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        className={`pl-10 ${formik.touched.email && formik.errors.email ? 'border-destructive' : ''}`}
                        value={formik.values.email}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        placeholder="jean.dupont@exemple.com"
                      />
                    </div>
                    {getFieldError('email')}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Téléphone</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="phone"
                        name="phone"
                        className="pl-10"
                        value={formik.values.phone || ''}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        placeholder="+221 77 123 45 67"
                      />
                    </div>
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="address">Adresse</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Textarea
                        id="address"
                        name="address"
                        className="pl-10 min-h-[80px]"
                        value={formik.values.address || ''}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        placeholder="Adresse complète"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Onglet Informations professionnelles */}
          <TabsContent value="professional">
            <Card>
              <CardHeader>
                <CardTitle>Informations professionnelles</CardTitle>
                <CardDescription>
                  Gérez les informations liées au travail de l'utilisateur
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="matricule">Matricule</Label>
                    <div className="relative">
                      <Hash className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="matricule"
                        name="matricule"
                        className="pl-10"
                        value={formik.values.matricule || ''}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        placeholder="DOU-2024-001"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="role">Rôle *</Label>
                    <Select
                      name="role"
                      value={formik.values.role}
                      onValueChange={(value) => formik.setFieldValue('role', value)}
                    >
                      <SelectTrigger className={formik.touched.role && formik.errors.role ? 'border-destructive' : ''}>
                        <SelectValue placeholder="Sélectionner un rôle" />
                      </SelectTrigger>
                      <SelectContent>
                        {roleOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {getFieldError('role')}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="position">Poste</Label>
                    <div className="relative">
                      <Briefcase className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="position"
                        name="position"
                        className="pl-10"
                        value={formik.values.position || ''}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        placeholder="Agent principal"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="department">Département</Label>
                    <Select
                      name="department"
                      value={formik.values.department?.toString() || ''}
                      onValueChange={(value) => formik.setFieldValue('department', parseInt(value))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner un département" />
                      </SelectTrigger>
                      <SelectContent>
                        {departments.map((dept) => (
                          <SelectItem key={dept.id} value={dept.id.toString()}>
                            {dept.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Onglet Paramètres */}
          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle>Paramètres du compte</CardTitle>
                <CardDescription>
                  Gérez les paramètres et préférences de l'utilisateur
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="is_active_agent">Agent actif</Label>
                      <p className="text-sm text-muted-foreground">
                        L'utilisateur peut être assigné à des tâches
                      </p>
                    </div>
                    <Switch
                      id="is_active_agent"
                      checked={formik.values.is_active_agent}
                      onCheckedChange={(checked) => formik.setFieldValue('is_active_agent', checked)}
                    />
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="is_verified">Compte vérifié</Label>
                      <p className="text-sm text-muted-foreground">
                        L'email de l'utilisateur a été vérifié
                      </p>
                    </div>
                    <Switch
                      id="is_verified"
                      checked={formik.values.is_verified}
                      onCheckedChange={(checked) => formik.setFieldValue('is_verified', checked)}
                    />
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="offline_mode_enabled">Mode hors ligne</Label>
                      <p className="text-sm text-muted-foreground">
                        L'utilisateur peut travailler sans connexion
                      </p>
                    </div>
                    <Switch
                      id="offline_mode_enabled"
                      checked={formik.values.offline_mode_enabled}
                      onCheckedChange={(checked) => formik.setFieldValue('offline_mode_enabled', checked)}
                    />
                  </div>
                </div>

                {currentUser?.role === 'ADMIN' && !isOwnProfile && (
                  <>
                    <Separator />
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium">Actions administratives</h3>
                      <div className="flex gap-4">
                        <Button
                          type="button"
                          variant="outline"
                          className="text-destructive border-destructive hover:bg-destructive/10"
                          onClick={() => {
                            if (confirm('Voulez-vous réinitialiser le mot de passe de cet utilisateur ?')) {
                              toast.success('Email de réinitialisation envoyé');
                            }
                          }}
                        >
                          Réinitialiser le mot de passe
                        </Button>
                        <Button
                          type="button"
                          variant="destructive"
                          onClick={() => {
                            if (confirm('Êtes-vous sûr de vouloir désactiver ce compte ?')) {
                              toast.success('Compte désactivé');
                            }
                          }}
                        >
                          Désactiver le compte
                        </Button>
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Boutons de sauvegarde */}
        {/* Boutons de sauvegarde */}
<div className="flex justify-end gap-4 mt-6">
  <Button
    type="button"
    variant="outline"
    onClick={() => router.back()}
  >
    Annuler
  </Button>
  <Button 
    type="submit" 
    disabled={saving}
  >
    {saving ? (
      <>
        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
        Enregistrement...
      </>
    ) : (
      <>
        <Save className="h-4 w-4 mr-2" />
        Enregistrer les modifications
      </>
    )}
  </Button>
</div>
      </form>
    </div>
  );
}