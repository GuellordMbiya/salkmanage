import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatDate = (date: string | Date) => {
  return new Date(date).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const getInitials = (firstName: string, lastName: string) => {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
};

export const getRoleLabel = (role: string): string => {
  const labels: Record<string, string> = {
    ADMIN: 'Administrateur',
    TEAM_LEAD: "Chef d'équipe",
    SUPERVISOR: 'Superviseur',
    AGENT: 'Agent de douane',
    DECLARANT: 'Déclarant',
    COMMERCIAL: 'Commercial',
    CLIENT: 'Client',
    VIEWER: 'Observateur',
  };
  return labels[role] || role;
};

export const getRoleColor = (role: string): string => {
  const colors: Record<string, string> = {
    ADMIN: 'bg-red-100 text-red-800',
    TEAM_LEAD: 'bg-purple-100 text-purple-800',
    SUPERVISOR: 'bg-blue-100 text-blue-800',
    AGENT: 'bg-green-100 text-green-800',
    DECLARANT: 'bg-yellow-100 text-yellow-800',
    COMMERCIAL: 'bg-indigo-100 text-indigo-800',
    CLIENT: 'bg-gray-100 text-gray-800',
    VIEWER: 'bg-gray-100 text-gray-800',
  };
  return colors[role] || 'bg-gray-100 text-gray-800';
};