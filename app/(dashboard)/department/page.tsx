// app/departments/page.tsx
'use client';
import { useState } from 'react';
import { useDepartments } from '@/hooks/useDepartments';
import { DepartmentCard } from '@/components/department/DepartmentCard';
import { CreateDepartmentModal } from '@/components/department/CreateDepartmentModal';
import { Search, PlusCircle, Building2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export default function DepartmentsPage() {
  const {
    departments,
    loading,
    error,
    filters, // On récupère filters au lieu de searchTerm et locationFilter
    setSearchTerm,
    setLocationFilter,
    fetchDepartments,
    deleteDepartment,
  } = useDepartments();

  const [showCreateModal, setShowCreateModal] = useState(false);

  const locations = ['Paris', 'Lyon', 'Marseille', 'Toulouse', 'Bordeaux', 'Lille'];

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Départements</h1>
        <Button 
          onClick={() => setShowCreateModal(true)}
          className="cursor-pointer"
        >
          <PlusCircle className="w-5 h-5" />
          <span>Nouveau département</span>
        </Button>
      </div>

      <div className="rounded-xl shadow-md p-6">
        <div className="grid md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Rechercher par nom, description ou localisation..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              value={filters.search || ''} // Utilisation de filters.search
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            value={filters.location || ''} // Utilisation de filters.location
            onChange={(e) => setLocationFilter(e.target.value)}
          >
            <option value="">Toutes les localisations</option>
            {locations.map(loc => (
              <option key={loc} value={loc}>{loc}</option>
            ))}
          </select>
          <Button
            onClick={fetchDepartments}
            className="cursor-pointer"
          >
            Appliquer les filtres
          </Button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
          <p className="text-red-700">{error}</p> {/* error est une string, pas un objet avec message */}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600"></div>
        </div>
      ) : departments.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <Building2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-700 mb-2">Aucun département</h3>
          <p className="text-gray-500">
            Commencez par créer votre premier département.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {departments.map(dept => (
            <DepartmentCard 
              key={dept.id} 
              department={dept} 
              onDelete={deleteDepartment}
            />
          ))}
        </div>
      )}

      <CreateDepartmentModal 
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
      />
    </div>
  );
}