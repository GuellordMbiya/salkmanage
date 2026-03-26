// types/department.ts
import { Department, DepartmentDetail, DepartmentStats } from '@/lib/api'

export type { Department, DepartmentDetail, DepartmentStats }

export interface DepartmentFilters {
  search?: string;
  location?: string;
  ordering?: string;
  page?: number;
  page_size?: number;
}

export interface CreateDepartmentDto {
  name?: string;
  department_name: string;
  description: string;
  location: string;
}

export interface UpdateDepartmentDto {
  name?: string;
  description?: string;
  location?: string;
}

export interface DepartmentAgent {
  id: number;
  name: string;
  email: string;
  role: string;
  is_active_agent: boolean;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}