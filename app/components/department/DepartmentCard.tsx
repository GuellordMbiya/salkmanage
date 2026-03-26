// components/DepartmentCard.tsx
'use client';

import { Department } from '@/types';
import Link from 'next/link';
import { Users, MapPin, Calendar } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface DepartmentCardProps {
  department: Department;
  onDelete: (id: number) => Promise<{ success: boolean }>;
}

export function DepartmentCard({ department, onDelete }: DepartmentCardProps) {
  const handleDelete = async () => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer le département "${department.name}" ?`)) {
      await onDelete(department.id);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  return (
    <Card className="overflow-hidden hover:shadow-lg transition group">
      <CardHeader className="text-white pb-4">
        <div className="flex items-start justify-between">
          <CardTitle className="text-xl font-semibold truncate">
            {department.name}
          </CardTitle>
        </div>
        <div className="flex items-center space-x-1 text-indigo-100 text-sm">
          <MapPin className="w-4 h-4" />
          <span>{department.location}</span>
        </div>
      </CardHeader>
      
      <CardContent className="p-6">
        <p className="text-gray-600 mb-4 line-clamp-2">
          {department.description || 'Aucune description'}
        </p>
        
        <div className="flex items-center text-sm text-gray-500 mb-4">
          <Calendar className="w-4 h-4 mr-1" />
          <span>Créé le {formatDate(department.created_at)}</span>
        </div>
        
        <div className="flex justify-between items-center pt-4 border-t border-gray-100">
          <Link 
            href={`/department/${department.id}`}
            className="text-indigo-600 hover:text-indigo-800 font-medium flex items-center space-x-1 group"
          >
            <Users className="w-4 h-4 group-hover:scale-110 transition" />
            <span>Voir détails</span>
          </Link>
          
          <button
            onClick={handleDelete}
            className="text-red-600 hover:text-red-800 font-medium text-sm transition"
          >
            Supprimer
          </button>
        </div>
      </CardContent>
    </Card>
  );
}