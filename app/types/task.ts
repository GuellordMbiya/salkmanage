export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'ON_HOLD' | 'DONE';

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role?: string;
}

export interface Department {
  id: number;
  name: string;
  description?: string;
  location?: string;
}

export interface TaskComment {
  id: number;
  task: number;
  author: User;
  content: string;
  created_at: string;
  attachments: Array<{ name: string; url: string }>;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  assigned_to: User | null;
  created_by: User;
  department: Department | null;
  start_date: string;
  due_date: string;
  completion_date: string | null;
  estimated_hours: number | null;
  actual_hours: number | null;
  progress: number;
  is_offline_sync: boolean;
  created_at: string;
  updated_at: string;
  is_overdue: boolean;
  days_remaining: string;
  priority_color: string;
  comments?: TaskComment[];
}

export interface TaskCreateData {
  title: string;
  description: string;
  priority: TaskPriority;
  status?: TaskStatus;
  assigned_to?: number | null;
  department?: number | null;
  start_date: string;
  due_date: string;
  estimated_hours?: number | null;
  progress?: number;
}

export interface TaskUpdateData extends Partial<TaskCreateData> {
  completion_date?: string | null;
  actual_hours?: number | null;
}

export interface TaskFilters {
  status?: TaskStatus;
  priority?: TaskPriority;
  department?: number;
  assigned_to?: number;
  search?: string;
  ordering?: string;
}

export interface TaskStats {
  total: number;
  todo: number;
  in_progress: number;
  done: number;
  overdue: number;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  status: number;
}