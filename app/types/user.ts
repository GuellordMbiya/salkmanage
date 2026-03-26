export type UserRole = 'ADMIN' | 'TEAM_LEAD' | 'SUPERVISOR' | 'AGENT' | 'DECLARANT' | 'COMMERCIAL' | 'CLIENT' | 'VIEWER';

export interface WorkSchedule {
  [key: string]: {
    start: string;
    end: string;
  };
}

export interface Department {
  id: number;
  department_name?: string; 
  name: string;
  code: string;
}

export interface User {
  id: number;
  matricule: string;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  phone: string;
  phone_number: string;
  role: UserRole;
  department: Department | null;
  department_id: number
  department_name: string;
  is_verified: boolean;
  is_active: boolean;
  is_superuser: boolean;
  last_activity: string;
  address: string;
  profile_picture: string | null;
  position: string;
  work_schedule: WorkSchedule;
  is_active_agent: boolean;
  performance_score: number;
  current_attendance : number;
  active_tasks_count: number;
  offline_mode_enabled: boolean;
  date_joined: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  password: string;
  password2: string;
  role?: UserRole;
  matricule?: string;
}

export interface AuthResponse {
  user: User;
  refresh: string;
  access: string;
}

export interface ChangePasswordData {
  old_password: string;
  new_password: string;
  new_password2: string;
}