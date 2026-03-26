'use client';

import { useEffect, useState } from 'react';
import { useParams,  useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { userService } from '@/lib/api';
import { User } from '@/types/user';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { 
  ArrowLeft, 
  Mail, 
  Phone, 
  MapPin, 
  Briefcase, 
  Calendar,
  Clock,
  Award,
  Activity,
  Edit,
  UserCircle,
  Building2,
  Hash,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import { formatDate, getRoleLabel, getInitials } from '@/lib/user-utils';
import { toast } from 'sonner';
import Link from 'next/link';



export default function UserDetailPage() {

  
  const params = useParams<{id: string}>();
  
  const router = useRouter();
  const { user: currentUser } = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('info');

//   useEffect(() => {
//     if (params.id) {
//       loadClient()
//       loadQuotations()
//     }
//   }, [params.id])

  useEffect(() => {
    if (currentUser?.role === 'ADMIN' || currentUser?.id === parseInt(params.id)) {
      loadUser();
    }
  }, [currentUser, params.id]);

  const loadUser = async () => {
    try {
      setLoading(true);
      const data = await userService.getUser(parseInt(params.id));
      setUser(data);
    } catch (error) {
      toast.error("Erreur lors du chargement de l'utilisateur");
      router.push('/users');
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser) {
    return null;
  }

  if (currentUser.role !== 'ADMIN' && currentUser.id !== parseInt(params.id)) {
    return (
      <div className="container py-10">
        <Card>
          <CardContent className="py-10">
            <div className="text-center">
              <UserCircle className="h-12 w-12 mx-auto text-muted-foreground" />
              <h2 className="mt-4 text-2xl font-bold">Accès non autorisé</h2>
              <p className="mt-2 text-muted-foreground">
                Vous n'avez pas les droits pour voir ce profil.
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

  const isOwnProfile = currentUser.id === user.id;
  const canEdit = currentUser.role === 'ADMIN' || isOwnProfile;

  return (
    <div className="container py-6 space-y-6">
      {/* En-tête avec navigation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour
          </Button>
          <h1 className="text-3xl font-bold">
            {isOwnProfile ? 'Mon profil' : 'Profil utilisateur'}
          </h1>
        </div>
        {canEdit && (
          <Button asChild>
            <Link href={`/users/${user.id}/edit`}>
              <Edit className="h-4 w-4 mr-2" />
              Modifier
            </Link>
          </Button>
        )}
      </div>

      {/* Carte de profil principale */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-6 items-start">
            {/* Avatar */}
            <div className="flex-shrink-0">
              <Avatar className="h-24 w-24">
                <AvatarImage src={user.profile_picture || undefined} />
                <AvatarFallback className="text-lg">
                  {getInitials(user.first_name, user.last_name)}
                </AvatarFallback>
              </Avatar>
            </div>

            {/* Informations principales */}
            <div className="flex-1 space-y-4">
              <div>
                <h2 className="text-2xl font-bold">
                  {user.first_name} {user.last_name}
                </h2>
                <p className="text-muted-foreground">@{user.username}</p>
              </div>

              <div className="flex flex-wrap gap-4">
                <Badge variant={user.is_active_agent ? "default" : "secondary"} className="text-sm">
                  {user.is_active_agent ? 'Actif' : 'Inactif'}
                </Badge>
                <Badge variant="outline" className="text-sm">
                  {getRoleLabel(user.role)}
                </Badge>
                {user.is_verified && (
                  <Badge variant="success" className="text-sm bg-green-100 text-green-800">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    Vérifié
                  </Badge>
                )}
              </div>

              {/* Statistiques rapides */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
                <div className="text-center p-3 bg-muted rounded-lg">
                  <Award className="h-5 w-5 mx-auto mb-1 text-primary" />
                  <div className="text-lg font-semibold">{user.performance_score}%</div>
                  <div className="text-xs text-muted-foreground">Performance</div>
                </div>
                <div className="text-center p-3 bg-muted rounded-lg">
                  <Activity className="h-5 w-5 mx-auto mb-1 text-primary" />
                  <div className="text-lg font-semibold">{user.active_tasks_count || 0}</div>
                  <div className="text-xs text-muted-foreground">Tâches actives</div>
                </div>
                <div className="text-center p-3 bg-muted rounded-lg">
                  <Clock className="h-5 w-5 mx-auto mb-1 text-primary" />
                  <div className="text-lg font-semibold">
                    {user.current_attendance ? 'En cours' : 'Terminé'}
                  </div>
                  <div className="text-xs text-muted-foreground">Pointage</div>
                </div>
                <div className="text-center p-3 bg-muted rounded-lg">
                  <Calendar className="h-5 w-5 mx-auto mb-1 text-primary" />
                  <div className="text-lg font-semibold">
                    {formatDate(user.date_joined).split(' ')[0]}
                  </div>
                  <div className="text-xs text-muted-foreground">Inscrit le</div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs pour les différentes sections */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="info">Informations</TabsTrigger>
          <TabsTrigger value="work">Travail</TabsTrigger>
          <TabsTrigger value="schedule">Horaires</TabsTrigger>
          <TabsTrigger value="activity">Activité</TabsTrigger>
        </TabsList>

        {/* Onglet Informations personnelles */}
        <TabsContent value="info">
          <Card>
            <CardHeader>
              <CardTitle>Informations personnelles</CardTitle>
              <CardDescription>
                Détails personnels et coordonnées
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <Mail className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">Email</p>
                      <p className="text-sm text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Phone className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">Téléphone</p>
                      <p className="text-sm text-muted-foreground">
                        {user.phone || user.phone_number || 'Non renseigné'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">Adresse</p>
                      <p className="text-sm text-muted-foreground">
                        {user.address || 'Non renseignée'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <Hash className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">Matricule</p>
                      <p className="text-sm text-muted-foreground">
                        {user.matricule || 'Non assigné'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Building2 className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">Département</p>
                      <p className="text-sm text-muted-foreground">
                        {user.department_name || 'Non assigné'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Briefcase className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">Poste</p>
                      <p className="text-sm text-muted-foreground">
                        {user.position || 'Non renseigné'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Onglet Travail */}
        <TabsContent value="work">
          <Card>
            <CardHeader>
              <CardTitle>Informations professionnelles</CardTitle>
              <CardDescription>
                Détails liés au travail et performances
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-medium mb-3">Statistiques</h3>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Score de performance</span>
                        <span className="font-medium">{user.performance_score}%</span>
                      </div>
                      <div className="w-full bg-secondary rounded-full h-2">
                        <div
                          className="bg-primary rounded-full h-2"
                          style={{ width: `${user.performance_score}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Mode hors ligne</span>
                      <Badge variant={user.offline_mode_enabled ? "default" : "secondary"}>
                        {user.offline_mode_enabled ? 'Activé' : 'Désactivé'}
                      </Badge>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Agent actif</span>
                      <Badge variant={user.is_active_agent ? "default" : "secondary"}>
                        {user.is_active_agent ? 'Oui' : 'Non'}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-medium mb-3">Dates</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Inscription</span>
                      <span>{formatDate(user.date_joined)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Dernière activité</span>
                      <span>{formatDate(user.last_activity)}</span>
                    </div>
                    <Separator className="my-2" />
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Email vérifié</span>
                      {user.is_verified ? (
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-600" />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Onglet Horaires */}
        <TabsContent value="schedule">
          <Card>
            <CardHeader>
              <CardTitle>Horaires de travail</CardTitle>
              <CardDescription>
                Planning hebdomadaire de l'agent
              </CardDescription>
            </CardHeader>
            <CardContent>
              {user.work_schedule && Object.keys(user.work_schedule).length > 0 ? (
                <div className="space-y-3">
                  {Object.entries(user.work_schedule).map(([day, hours]) => (
                    <div key={day} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <span className="font-medium capitalize">{day}</span>
                      <span className="text-sm">
                        {hours.start} - {hours.end}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">
                  Aucun horaire défini
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Onglet Activité */}
        <TabsContent value="activity">
          <Card>
            <CardHeader>
              <CardTitle>Activité récente</CardTitle>
              <CardDescription>
                Dernières actions et tâches de l'utilisateur
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-center text-muted-foreground py-8">
                  Aucune activité récente à afficher
                </p>
                {/* Ici vous pourrez ajouter l'historique des activités quand l'API sera prête */}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}