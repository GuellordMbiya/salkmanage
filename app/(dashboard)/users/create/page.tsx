'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/hooks/useAuth';
import { userService } from '@/lib/api'
import { UserRole } from '@/types/user';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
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
  Lock,
  Upload,
  X,
  Eye,
  EyeOff,
  CheckCircle2
} from 'lucide-react';
import { getInitials } from '@/lib/user-utils';
import { toast } from 'sonner';
import Link from 'next/link';

// Schéma de validation pour la création
const userCreateSchema = z.object({
  // Informations personnelles
  first_name: z.string().min(1, 'Le prénom est requis'),
  last_name: z.string().min(1, 'Le nom est requis'),
  email: z.string().email('Email invalide'),
  username: z.string().min(3, "Le nom d'utilisateur doit contenir au moins 3 caractères"),
  phone: z.string().optional(),
  phone_number: z.string().optional(),
  address: z.string().optional(),
  
  // Informations professionnelles
  matricule: z.string().optional(),
  role: z.enum(['ADMIN', 'TEAM_LEAD', 'SUPERVISOR', 'AGENT', 'DECLARANT', 'COMMERCIAL', 'CLIENT', 'VIEWER']),
  position: z.string().optional(),
  department_id: z.number().nullable().optional(),
  
  // Mot de passe
  password: z.string().min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
  password_confirm: z.string().min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
  
  // Paramètres
  is_active_agent: z.boolean().default(true),
  is_verified: z.boolean().default(false),
  offline_mode_enabled: z.boolean().default(true),
  
}).refine((data) => data.password === data.password_confirm, {
  message: "Les mots de passe ne correspondent pas",
  path: ["password_confirm"],
});

// type UserCreateFormData = z.infer<typeof userCreateSchema>;
type UserCreateFormData = z.input<typeof userCreateSchema>;


const roleOptions: { value: UserRole; label: string; description: string }[] = [
  { 
    value: 'ADMIN', 
    label: 'Administrateur', 
    description: 'Accès complet à toutes les fonctionnalités' 
  },
  { 
    value: 'TEAM_LEAD', 
    label: "Chef d'équipe", 
    description: 'Gère une équipe et valide les tâches' 
  },
  { 
    value: 'SUPERVISOR', 
    label: 'Superviseur', 
    description: 'Supervise les opérations et les agents' 
  },
  { 
    value: 'AGENT', 
    label: 'Agent de douane', 
    description: 'Agent terrain, gère les dossiers courants' 
  },
  { 
    value: 'DECLARANT', 
    label: 'Déclarant', 
    description: 'Déclare les marchandises et suit les dossiers' 
  },
  { 
    value: 'COMMERCIAL', 
    label: 'Commercial', 
    description: 'Gère les relations clients et les prospects' 
  },
  { 
    value: 'CLIENT', 
    label: 'Client', 
    description: 'Accès limité pour suivre ses dossiers' 
  },
  { 
    value: 'VIEWER', 
    label: 'Observateur', 
    description: 'Accès en lecture seule' 
  },
];

export default function UserCreatePage() {
  const router = useRouter();
  const { user: currentUser } = useAuth();
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('personal');
  const [profile_picture, setProfileImage] = useState<File | null>(null);
  const [profileImagePreview, setProfileImagePreview] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const {departments} = useDepartments();


  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<UserCreateFormData>({
    resolver: zodResolver(userCreateSchema),
    defaultValues: {
      role: 'AGENT',
      is_active_agent: true,
      is_verified: false,
      offline_mode_enabled: true,
    },
  });
  
  

  const watchedPassword = watch('password');
  const watchedRole = watch('role');

  // Calculer la force du mot de passe
  const calculatePasswordStrength = (password: string) => {
    let strength = 0;
    if (password.length >= 8) strength += 25;
    if (password.match(/[a-z]+/)) strength += 25;
    if (password.match(/[A-Z]+/)) strength += 25;
    if (password.match(/[0-9]+/)) strength += 25;
    if (password.match(/[$@#&!]+/)) strength += 25;
    return Math.min(strength, 100);
  };

  // Mettre à jour la force du mot de passe quand il change


useEffect(() => {
  if (watchedPassword) {
    setPasswordStrength(calculatePasswordStrength(watchedPassword));
  } else {
    setPasswordStrength(0);
  }
}, [watchedPassword]);
  // useState(() => {
  //   if (watchedPassword) {
  //     setPasswordStrength(calculatePasswordStrength(watchedPassword));
  //   } else {
  //     setPasswordStrength(0);
  //   }
  // });

  const getPasswordStrengthColor = () => {
    if (passwordStrength < 50) return 'bg-red-500';
    if (passwordStrength < 75) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getPasswordStrengthText = () => {
    if (passwordStrength < 50) return 'Faible';
    if (passwordStrength < 75) return 'Moyen';
    return 'Fort';
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Vérifier la taille (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        toast.error('L\'image ne doit pas dépasser 2MB');
        return;
      }
      
      // Vérifier le type
      if (!file.type.startsWith('image/')) {
        toast.error('Le fichier doit être une image');
        return;
      }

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

  const generateUsername = () => {
    const firstName = watch('first_name');
    const lastName = watch('last_name');
    if (firstName && lastName) {
      const username = `${firstName.toLowerCase()}.${lastName.toLowerCase()}`;
      setValue('username', username);
    }
  };

  const generateMatricule = () => {
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    const matricule = `SALK-${year}-${random}`;
    setValue('matricule', matricule);
  };

  const onSubmit = async (data: UserCreateFormData) => {
    console.log(data)
    // Vérifier les permissions
    if (currentUser?.role !== 'ADMIN') {
      toast.error("Vous n'avez pas les droits pour créer un utilisateur");
      return;
    }

    try {
      setSaving(true);
      
      // Préparer les données à envoyer
      const formData = new FormData();
      // Ajouter tous les champs du formulaire Y COMPRIS password_confirm
      Object.entries(data).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
          if (key === 'department_id' && value) {
            formData.append('department', value.toString());
          } else {
            // Ne pas exclure password_confirm
            formData.append(key, value.toString());
          }
        }
      });
      
      // Ajouter l'image si elle a été sélectionnée
      if (profile_picture) {
        formData.append('profile_picture', profile_picture);
      }
      
      // Appel API pour créer l'utilisateur
      const newUser = await userService.createUser(formData as any);
      
      toast.success('Utilisateur créé avec succès');
      router.push(`/users/${newUser.id}`);
    } catch (error: any) {
      console.error('Erreur création utilisateur:', error);
      if (error.response?.data) {
        // Afficher les erreurs de validation
        const errors = error.response.data;
        Object.keys(errors).forEach((key) => {
          toast.error(`${key}: ${errors[key].join(', ')}`);
        });
      } else {
        toast.error("Erreur lors de la création de l'utilisateur");
      }
    } finally {
      setSaving(false);
    }
  };


  // Vérifier les permissions
  if (currentUser?.role !== 'ADMIN') {
    return (
      <div className="container py-10">
        <Card>
          <CardContent className="py-10">
            <div className="text-center">
              <UserCircle className="h-12 w-12 mx-auto text-muted-foreground" />
              <h2 className="mt-4 text-2xl font-bold">Accès non autorisé</h2>
              <p className="mt-2 text-muted-foreground">
                Vous devez être administrateur pour créer un utilisateur.
              </p>
              <Button className="mt-4" onClick={() => router.push('/dashboard')}>
                Retour au tableau de bord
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
          <h1 className="text-3xl font-bold">Créer un utilisateur</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        {/* Photo de profil */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex items-start gap-6">
              <div className="relative">
                <Avatar className="h-24 w-24">
                  {profileImagePreview ? (
                    <img src={profileImagePreview} alt="Prévisualisation" className="h-full w-full object-cover" />
                  ) : (
                    <AvatarFallback className="text-lg bg-primary/10">
                      <UserCircle className="h-12 w-12 text-muted-foreground" />
                    </AvatarFallback>
                  )}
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
                <p className="text-sm text-muted-foreground mb-2">
                  Optionnel. Format accepté : JPG, PNG, GIF. Max 2MB.
                </p>
                <div className="flex items-center gap-4">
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
            <TabsTrigger value="security">Sécurité</TabsTrigger>
          </TabsList>

          {/* Onglet Informations personnelles */}
          <TabsContent value="personal">
            <Card>
              <CardHeader>
                <CardTitle>Informations personnelles</CardTitle>
                <CardDescription>
                  Saisissez les informations personnelles du nouvel utilisateur
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="first_name">Prénom *</Label>
                    <Input
                      id="first_name"
                      {...register('first_name')}
                      placeholder="Jean"
                    />
                    {errors.first_name && (
                      <p className="text-sm text-destructive">{errors.first_name.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="last_name">Nom *</Label>
                    <Input
                      id="last_name"
                      {...register('last_name')}
                      placeholder="Dupont"
                    />
                    {errors.last_name && (
                      <p className="text-sm text-destructive">{errors.last_name.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email *</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        className="pl-10"
                        {...register('email')}
                        placeholder="jean.dupont@exemple.com"
                      />
                    </div>
                    {errors.email && (
                      <p className="text-sm text-destructive">{errors.email.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="username">Nom d'utilisateur *</Label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <UserCircle className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="username"
                          className="pl-10"
                          {...register('username')}
                          placeholder="jean.dupont"
                        />
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={generateUsername}
                      >
                        Générer
                      </Button>
                    </div>
                    {errors.username && (
                      <p className="text-sm text-destructive">{errors.username.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Téléphone</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="phone"
                        className="pl-10"
                        {...register('phone')}
                        placeholder="+221 77 123 45 67"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone_number">Téléphone (secondaire)</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="phone_number"
                        className="pl-10"
                        {...register('phone_number')}
                        placeholder="+221 76 123 45 67"
                      />
                    </div>
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="address">Adresse</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Textarea
                        id="address"
                        className="pl-10 min-h-[80px]"
                        {...register('address')}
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
                  Configurez le rôle et les informations professionnelles
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="matricule">Matricule</Label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Hash className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="matricule"
                          className="pl-10"
                          {...register('matricule')}
                          placeholder="DOU-2024-001"
                        />
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={generateMatricule}
                      >
                        Générer
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="role">Rôle *</Label>
                    <Select
                      onValueChange={(value) => setValue('role', value as UserRole)}
                      defaultValue="AGENT"
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner un rôle" />
                      </SelectTrigger>
                      <SelectContent>
                        {roleOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            <div>
                              <div>{option.label}</div>
                              <div className="text-xs text-muted-foreground">
                                {option.description}
                              </div>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.role && (
                      <p className="text-sm text-destructive">{errors.role.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="position">Poste / Titre</Label>
                    <div className="relative">
                      <Briefcase className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="position"
                        className="pl-10"
                        {...register('position')}
                        placeholder="Agent principal"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="department">Département</Label>
                    <Select
                      onValueChange={(value) => setValue('department_id', parseInt(value))}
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

                <Separator />

                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Paramètres du compte</h3>
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="is_active_agent">Agent actif</Label>
                      <p className="text-sm text-muted-foreground">
                        L'utilisateur peut être assigné à des tâches
                      </p>
                    </div>
                    <Switch
                      id="is_active_agent"
                      checked={watch('is_active_agent')}
                      onCheckedChange={(checked) => setValue('is_active_agent', checked)}
                    />
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="is_verified">Compte vérifié</Label>
                      <p className="text-sm text-muted-foreground">
                        L'email de l'utilisateur est vérifié
                      </p>
                    </div>
                    <Switch
                      id="is_verified"
                      checked={watch('is_verified')}
                      onCheckedChange={(checked) => setValue('is_verified', checked)}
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
                      checked={watch('offline_mode_enabled')}
                      onCheckedChange={(checked) => setValue('offline_mode_enabled', checked)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Onglet Sécurité */}
          <TabsContent value="security">
            <Card>
              <CardHeader>
                <CardTitle>Sécurité</CardTitle>
                <CardDescription>
                  Configurez le mot de passe du nouvel utilisateur
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="password">Mot de passe *</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        className="pl-10 pr-10"
                        {...register('password')}
                        placeholder="********"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-1 top-1 h-8 w-8 p-0"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                    {errors.password && (
                      <p className="text-sm text-destructive">{errors.password.message}</p>
                    )}
                    
                    {/* Indicateur de force du mot de passe */}
                    {watchedPassword && watchedPassword.length > 0 && (
                      <div className="mt-2 space-y-1">
                        <div className="flex justify-between items-center">
                          <span className="text-xs">Force du mot de passe :</span>
                          <span className="text-xs font-medium">{getPasswordStrengthText()}</span>
                        </div>
                        <div className="h-1 w-full bg-secondary rounded-full overflow-hidden">
                          <div 
                            className={`h-full ${getPasswordStrengthColor()} transition-all duration-300`}
                            style={{ width: `${passwordStrength}%` }}
                          />
                        </div>
                        <ul className="text-xs space-y-1 mt-2">
                          <li className="flex items-center">
                            <CheckCircle2 className={`h-3 w-3 mr-1 ${watchedPassword.length >= 8 ? 'text-green-500' : 'text-muted-foreground'}`} />
                            <span className={watchedPassword.length >= 8 ? 'text-green-600' : 'text-muted-foreground'}>
                              Au moins 8 caractères
                            </span>
                          </li>
                          <li className="flex items-center">
                            <CheckCircle2 className={`h-3 w-3 mr-1 ${/[a-z]/.test(watchedPassword) ? 'text-green-500' : 'text-muted-foreground'}`} />
                            <span className={/[a-z]/.test(watchedPassword) ? 'text-green-600' : 'text-muted-foreground'}>
                              Au moins une minuscule
                            </span>
                          </li>
                          <li className="flex items-center">
                            <CheckCircle2 className={`h-3 w-3 mr-1 ${/[A-Z]/.test(watchedPassword) ? 'text-green-500' : 'text-muted-foreground'}`} />
                            <span className={/[A-Z]/.test(watchedPassword) ? 'text-green-600' : 'text-muted-foreground'}>
                              Au moins une majuscule
                            </span>
                          </li>
                          <li className="flex items-center">
                            <CheckCircle2 className={`h-3 w-3 mr-1 ${/[0-9]/.test(watchedPassword) ? 'text-green-500' : 'text-muted-foreground'}`} />
                            <span className={/[0-9]/.test(watchedPassword) ? 'text-green-600' : 'text-muted-foreground'}>
                              Au moins un chiffre
                            </span>
                          </li>
                          <li className="flex items-center">
                            <CheckCircle2 className={`h-3 w-3 mr-1 ${/[$@#&!]/.test(watchedPassword) ? 'text-green-500' : 'text-muted-foreground'}`} />
                            <span className={/[$@#&!]/.test(watchedPassword) ? 'text-green-600' : 'text-muted-foreground'}>
                              Au moins un caractère spécial ($@#&!)
                            </span>
                          </li>
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password2">Confirmer le mot de passe *</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="password2"
                        type={showConfirmPassword ? 'text' : 'password'}
                        className="pl-10 pr-10"
                        {...register('password_confirm')}
                        placeholder="********"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-1 top-1 h-8 w-8 p-0"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                    {errors.password_confirm && (
                      <p className="text-sm text-destructive">{errors.password_confirm.message}</p>
                    )}
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
                    <h4 className="text-sm font-medium text-blue-800 mb-2">Information</h4>
                    <p className="text-sm text-blue-700">
                      Le nouvel utilisateur recevra un email avec ses identifiants de connexion. 
                      Il pourra changer son mot de passe à sa première connexion.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Boutons de création */}
        <div className="flex justify-end gap-4 mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push('/users')}
          >
            Annuler
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                Création en cours...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Créer l'utilisateur
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}