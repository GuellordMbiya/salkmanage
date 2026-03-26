// app/departments/[id]/page.tsx
'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useDepartmentDetail } from '@/hooks/useDepartments';
import { Users, MapPin, Calendar, ArrowLeft } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

type ErrorType = {
  message?: string;
} | string | null;

export default function DepartmentDetailPage() {
  const { id } = useParams();
  const { department, agents, loading, error } = useDepartmentDetail(Number(id));
  console.log(agents)

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (error || !department) {
    return (
      <Card className="p-8 text-center">
        <CardContent>
          {/* <p className="text-red-600">
            {error?.message || 'Département non trouvé'}
          </p> */}
          <p className="text-red-600">
            {typeof error === 'string'
              ? error
              : error|| 'Département non trouvé'}
          </p>
          <Link 
            href="/department"
            className="inline-block mt-4 text-indigo-600 hover:text-indigo-800"
          >
            ← Retour à la liste
          </Link>
        </CardContent>
      </Card>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      <Link 
        href="/department" 
        className="inline-flex items-center text-indigo-600 hover:text-indigo-800"
      >
        <ArrowLeft className="w-4 h-4 mr-1" />
        Retour à la liste
      </Link>
      
      <Card className="overflow-hidden">
        <CardHeader className=" text-white px-8 py-6">
          <CardTitle className="text-3xl font-bold">{department.name}</CardTitle>
          <div className="flex items-center space-x-4 mt-2 text-indigo-100">
            <div className="flex items-center space-x-1">
              <MapPin className="w-4 h-4" />
              <span>{department.location}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Calendar className="w-4 h-4" />
              <span>Créé le {formatDate(department.created_at)}</span>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="p-8">
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-400 mb-2">Description</h2>
            <p className="text-gray-400">
              {department.description || 'Aucune description fournie pour ce département.'}
            </p>
          </div>
          
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-gray-400">
                Agents ({agents.length})
              </h2>
              <span className="text-sm text-gray-500">
                {agents.filter(a => a.is_active_agent).length} actifs
              </span>
            </div>
            
            {agents.length === 0 ? (
              <Card className="bg-gray-600 p-8 text-center">
                <CardContent>
                  <Users className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-400">Aucun agent dans ce département</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {agents.map(agent => (
                  <Card 
                    key={agent.id} 
                    className="bg-gray-50 border border-gray-200 hover:border-indigo-300 transition"
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-3">
                        <div className="bg-indigo-100 rounded-full p-2">
                          <Users className="w-5 h-5 text-indigo-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="font-semibold text-gray-800 truncate block">
                            {agent.first_name} {agent.last_name}
                          </span>
                          <span className="text-sm text-gray-600 truncate block">
                            {agent.matricule}
                          </span>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                              {agent.role}
                            </span>
                            {!agent.is_active_agent && (
                              <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                                Inactif
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}