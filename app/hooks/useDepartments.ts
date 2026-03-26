// hooks/useDepartments.ts
import { useState, useEffect, useCallback } from 'react'
import { departmentService } from '@/lib/api'
import { Department, DepartmentStats, DepartmentFilters, CreateDepartmentDto, DepartmentDetail } from '@/types/department'
import { toast } from 'sonner'

type UpdateDepartmentDto = Partial<CreateDepartmentDto>;
type CreateDepartmentResult =
  | { success: true }
  | { success: false; error: { message: string } };

export function useDepartments(initialFilters?: DepartmentFilters) {
  const [departments, setDepartments] = useState<Department[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filters, setFilters] = useState<DepartmentFilters>(initialFilters || {})
  const [pagination, setPagination] = useState({
    count: 0,
    next: null as string | null,
    previous: null as string | null,
  })

  const fetchDepartments = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await departmentService.getAll(filters)
      
      // Gestion de la pagination
      if (response && typeof response === 'object' && 'results' in response) {
        setDepartments(response.results)
        setPagination({
          count: response.count,
          next: response.next,
          previous: response.previous,
        })
      } else {
        setDepartments(response)
        // Reset pagination si pas de pagination
        setPagination({
          count: response?.length || 0,
          next: null,
          previous: null,
        })
      }
    } catch (err) {
      setError('Erreur lors du chargement des départements')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => {
    fetchDepartments()
  }, [fetchDepartments])

  const createDepartment = async (data: CreateDepartmentDto) => {
  // const createDepartment = async (
  //   data: Partial<CreateDepartmentDto>
  // ): Promise<CreateDepartmentResult> => {
    try {
      const newDepartment = await departmentService.create(data)
      setDepartments(prev => [newDepartment, ...prev])
      toast.success('Département créé avec succès')
      return { success: true, data: newDepartment }
    } catch (err) {
      toast.error('Erreur lors de la création du département')
      return { success: false, error: err }
    }
  }

  const updateDepartment = async (id: number, data: Partial<CreateDepartmentDto>) => {
    try {
      const payload = {
        ...data,
        description: data.description ?? '', // ✅ toujours string
      }

      const updatedDepartment = await departmentService.update(id, payload)

      setDepartments(prev =>
        prev.map(dept => (dept.id === id ? updatedDepartment : dept))
      )

      toast.success('Département mis à jour avec succès')
      return { success: true, data: updatedDepartment }
    } catch (err: any) {
      toast.error('Erreur lors de la mise à jour du département')
      return {
        success: false,
        error: {
          message: err?.response?.data?.message || err.message || 'Erreur serveur',
        },
      }
    }
}

  // const updateDepartment = async (id: number, data: Partial<CreateDepartmentDto>) => {
  //   try {
  //     const updatedDepartment = await departmentService.update(id, data)
  //     setDepartments(prev => prev.map(dept => 
  //       dept.id === id ? updatedDepartment : dept
  //     ))
  //     toast.success('Département mis à jour avec succès')
  //     return { success: true, data: updatedDepartment }
  //   } catch (err) {
  //     toast.error('Erreur lors de la mise à jour du département')
  //     return { success: false, error: err }
  //   }
  // }

  const deleteDepartment = async (id: number) => {
    try {
      await departmentService.delete(id)
      setDepartments(prev => prev.filter(dept => dept.id !== id))
      toast.success('Département supprimé avec succès')
      return { success: true }
    } catch (err) {
      toast.error('Erreur lors de la suppression du département')
      return { success: false, error: err }
    }
  }

  const setSearchTerm = (search: string) => {
    setFilters(prev => ({ ...prev, search }))
  }

  const setLocationFilter = (location: string) => {
    setFilters(prev => ({ ...prev, location }))
  }

  const setOrdering = (ordering: string) => {
    setFilters(prev => ({ ...prev, ordering }))
  }

  const nextPage = () => {
    if (pagination.next) {
      const url = new URL(pagination.next)
      const page = url.searchParams.get('page')
      setFilters(prev => ({ ...prev, page: page ? parseInt(page) : undefined }))
    }
  }

  const previousPage = () => {
    if (pagination.previous) {
      const url = new URL(pagination.previous)
      const page = url.searchParams.get('page')
      setFilters(prev => ({ ...prev, page: page ? parseInt(page) : undefined }))
    }
  }

  return {
    departments,
    loading,
    error,
    filters,
    setSearchTerm,
    setLocationFilter,
    setOrdering,
    fetchDepartments,
    createDepartment,
    updateDepartment,
    deleteDepartment,
    pagination,
    nextPage,
    previousPage,
  }
}


export function useDepartmentStats() {
  const [stats, setStats] = useState<DepartmentStats[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await departmentService.getStats()
      setStats(data)
    } catch (err) {
      setError('Erreur lors du chargement des statistiques')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchStats()
  }, [fetchStats])

  return { stats, loading, error, refetch: fetchStats }
}

export function useDepartmentDetail(id: number) {
  const [department, setDepartment] = useState<DepartmentDetail | null>(null)
  const [agents, setAgents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchDepartmentDetail = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const [deptData, agentsData] = await Promise.all([
        departmentService.getById(id),
        departmentService.getAgents(id),
      ])
      setDepartment({ ...deptData, agents: agentsData })
      setAgents(agentsData)
    } catch (err) {
      setError('Erreur lors du chargement des détails du département')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchDepartmentDetail()
  }, [fetchDepartmentDetail])

  return { department, agents, loading, error, refetch: fetchDepartmentDetail}
}