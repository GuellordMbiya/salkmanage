// components/tasks/TaskStats.tsx
import React from 'react';
import { TaskStats as Stats } from '@/types/task';
import { 
  ClipboardList, 
  Clock, 
  CheckCircle2,
  AlertTriangle,
  UserCheck,
  Users
} from 'lucide-react';

interface TaskStatsProps {
  stats: Stats | null;
  loading?: boolean;
  view?: 'all' | 'mine' | 'agent';
}

export const TaskStats: React.FC<TaskStatsProps> = ({ 
  stats, 
  loading = false,
  view = 'all' 
}) => {
  if (loading || !stats) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 animate-pulse">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-2"></div>
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
          </div>
        ))}
      </div>
    );
  }

  const statCards = [
    {
      title: view === 'mine' ? 'Mes tâches' : 'Total',
      value: stats.total,
      icon: view === 'mine' ? UserCheck : ClipboardList,
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50 dark:bg-blue-900/20',
      textColor: 'text-blue-600 dark:text-blue-400',
    },
    {
      title: 'À faire',
      value: stats.todo,
      icon: Clock,
      color: 'bg-yellow-500',
      bgColor: 'bg-yellow-50 dark:bg-yellow-900/20',
      textColor: 'text-yellow-600 dark:text-yellow-400',
    },
    {
      title: 'En cours',
      value: stats.in_progress,
      icon: Users,
      color: 'bg-purple-500',
      bgColor: 'bg-purple-50 dark:bg-purple-900/20',
      textColor: 'text-purple-600 dark:text-purple-400',
    },
    {
      title: 'Terminées',
      value: stats.done,
      icon: CheckCircle2,
      color: 'bg-green-500',
      bgColor: 'bg-green-50 dark:bg-green-900/20',
      textColor: 'text-green-600 dark:text-green-400',
    },
    {
      title: 'En retard',
      value: stats.overdue,
      icon: AlertTriangle,
      color: 'bg-red-500',
      bgColor: 'bg-red-50 dark:bg-red-900/20',
      textColor: 'text-red-600 dark:text-red-400',
    },
  ];

  return (
    <div className="grid md:grid-cols-5 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
      {statCards.map((card) => {
        const Icon = card.icon;
        return (
          <div 
            key={card.title} 
            className={`${card.bgColor} rounded-lg shadow-sm p-4 transition-transform hover:scale-105 duration-200`}
          >
            <div className="flex items-center">
              <div className={`${card.color} rounded-lg p-2 mr-3`}>
                <Icon className="w-5 h-5 text-white" />
              </div>
              <div className="p-3 text-center">
                <p className="text-sm text-gray-600 dark:text-gray-400">{card.title}</p>
                <p className={`text-2xl font-semibold ${card.textColor}`}>{card.value}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};