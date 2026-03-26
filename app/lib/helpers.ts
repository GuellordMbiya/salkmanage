import { Task, TaskStatus } from '@/types/task';
import { format, formatDistanceToNow, isAfter, isBefore } from 'date-fns';
import { fr } from 'date-fns/locale';

export const formatDate = (date: string | Date): string => {
  return format(new Date(date), 'dd/MM/yyyy HH:mm', { locale: fr });
};

export const formatRelativeTime = (date: string | Date): string => {
  return formatDistanceToNow(new Date(date), { addSuffix: true, locale: fr });
};

export const getStatusBadgeColor = (status: TaskStatus): string => {
  const colors = {
    TODO: 'gray',
    IN_PROGRESS: 'blue',
    ON_HOLD: 'purple',
    DONE: 'green',
  };
  return colors[status];
};

export const calculateProgressColor = (progress: number): string => {
  if (progress < 25) return 'bg-red-500';
  if (progress < 50) return 'bg-orange-500';
  if (progress < 75) return 'bg-yellow-500';
  return 'bg-green-500';
};

export const validateTaskDates = (
  startDate: string,
  dueDate: string,
  completionDate?: string | null
): { valid: boolean; errors: Record<string, string> } => {
  const errors: Record<string, string> = {};
  const start = new Date(startDate);
  const due = new Date(dueDate);

  if (isAfter(start, due)) {
    errors.due_date = 'La date d\'échéance doit être postérieure à la date de début';
  }

  if (completionDate) {
    const completion = new Date(completionDate);
    if (isBefore(completion, start)) {
      errors.completion_date = 'La date d\'achèvement ne peut pas être antérieure à la date de début';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

// // lib/helpers.ts

// export const getStatusBadgeVariant = (status: TaskStatus): string => {
//   const variants = {
//     TODO: 'default',
//     IN_PROGRESS: 'info',
//     ON_HOLD: 'warning',
//     DONE: 'success',
//   };
//   return variants[status];
// };

// Ajoutez également cette classe utilitaire si elle n'existe pas
export const cn = (...classes: (string | undefined | false | null)[]) => {
  return classes.filter(Boolean).join(' ');
};

// lib/helpers.ts - Ajoutez cette fonction
export const getPriorityBadgeVariant = (priority: string): "default" | "success" | "warning" | "danger" | "info" => {
  const variants: Record<string, "default" | "success" | "warning" | "danger" | "info"> = {
    'LOW': 'success',
    'MEDIUM': 'warning',
    'HIGH': 'danger',
    'URGENT': 'danger',
  };
  return variants[priority] || 'default';
};

export const getStatusBadgeVariant = (status: string): "default" | "success" | "warning" | "danger" | "info" => {
  const variants: Record<string, "default" | "success" | "warning" | "danger" | "info"> = {
    'TODO': 'default',
    'IN_PROGRESS': 'info',
    'ON_HOLD': 'warning',
    'DONE': 'success',
  };
  return variants[status] || 'default';
};