import React from 'react';
import Link from 'next/link';
import { Task } from '@/types/task';
import { Badge } from '@/components/ui/Badge_';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PRIORITY_LABELS, STATUS_LABELS, PRIORITY_COLORS, STATUS_COLORS } from '@/lib/constants';
import { formatDate, calculateProgressColor, getStatusBadgeVariant } from '@/lib/helpers';
import { 
  CalendarIcon, 
  UserIcon, 
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ArrowPathIcon,
  PauseCircleIcon,
  HandRaisedIcon
} from '@heroicons/react/24/outline';
import { cn } from '@/lib/utils';

interface TaskCardProps {
  task: Task;
  onProgressUpdate?: (id: number, progress: number) => void;
  onAcknowledge?: (id: number) => void;
  view?: 'all' | 'mine' | 'agent';
  compact?: boolean;
  userId?: number; // Pour vérifier si la tâche est assignée à l'utilisateur connecté
}

export const TaskCard: React.FC<TaskCardProps> = ({ 
  task, 
  onProgressUpdate, 
  onAcknowledge,
  view = 'all',
  compact = false,
  userId 
}) => {
  const priorityColor = PRIORITY_COLORS[task.priority];
  const statusColor = STATUS_COLORS[task.status];
  const progressColor = calculateProgressColor(task.progress);
  const statusVariant = getStatusBadgeVariant(task.status);

  // Vérifier si la tâche est assignée à l'utilisateur connecté
  const isAssignedToMe = userId && task.assigned_to?.id === userId;
  
  // console.log(task.assigned_to)
  // Icône de statut
  const StatusIcon = () => {
    switch (task.status) {
      case 'DONE':
        return <CheckCircleIcon className="w-4 h-4 text-green-500 dark:text-green-400" />;
      case 'IN_PROGRESS':
        return <ArrowPathIcon className="w-4 h-4 text-blue-500 dark:text-blue-400 animate-spin-slow" />;
      case 'ON_HOLD':
        return <PauseCircleIcon className="w-4 h-4 text-purple-500 dark:text-purple-400" />;
      case 'TODO':
        return <ClockIcon className="w-4 h-4 text-gray-500 dark:text-gray-400" />;
      default:
        return null;
    }
  };

  const handleAcknowledge = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onAcknowledge) {
      onAcknowledge(task.id);
    }
  };

  const handleProgressUpdateClick = (e: React.MouseEvent, newProgress: number) => {
    e.preventDefault();
    e.stopPropagation();
    if (onProgressUpdate) {
      onProgressUpdate(task.id, newProgress);
    }
  };

  return (
    <Link href={`/tasks/${task.id}`} className="block group">
      <Card className={cn(
        "hover:shadow-xl transition-all duration-300 cursor-pointer border-l-4",
        task.priority === 'URGENT' && "border-l-red-500",
        task.priority === 'HIGH' && "border-l-orange-500",
        task.priority === 'MEDIUM' && "border-l-yellow-500",
        task.priority === 'LOW' && "border-l-green-500",
        task.is_overdue && "border-l-red-600 dark:border-l-red-500",
        "dark:bg-gray-800/50 dark:hover:bg-gray-800 dark:border-gray-700",
        compact ? "p-3" : "p-4"
      )}>
        <CardHeader className={cn("pb-2", compact && "p-0 mb-2")}>
          <div className="flex justify-between items-start gap-2">
            <CardTitle className={cn(
              "font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors",
              compact ? "text-base" : "text-lg"
            )}>
              {task.title}
            </CardTitle>
            <div className="flex items-center gap-2 shrink-0">
              <Badge variant={priorityColor.split('-')[1] as any} className="text-xs">
                {PRIORITY_LABELS[task.priority]}
              </Badge>
              <Badge variant={statusVariant} className="text-xs hidden sm:inline-flex">
                {STATUS_LABELS[task.status]}
              </Badge>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className={cn(compact && "p-0")}>
          {!compact && (
            <p className="text-gray-600 dark:text-gray-300 mb-4 line-clamp-2 text-sm">
              {task.description}
            </p>
          )}

          <div className={cn("space-y-2.5", compact ? "text-xs" : "text-sm")}>
            {/* Assigné à */}
            <div className="flex items-center text-gray-600 dark:text-gray-400">
              <UserIcon className="w-4 h-4 mr-2 shrink-0" />
              <span className="truncate">
                {task.assigned_to ? (
                  <>
                    <span className="font-medium text-gray-700 dark:text-gray-300">
                      {task.assigned_to.first_name} {task.assigned_to.last_name}
                    </span>
                    {view === 'all' && !compact && (
                      <span className="text-gray-500 dark:text-gray-500 ml-1">
                        ({task.assigned_to.email})
                      </span>
                    )}
                    {isAssignedToMe && (
                      <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                        Moi
                      </span>
                    )}
                  </>
                ) : (
                  <span className="italic text-gray-500 dark:text-gray-500">Non assigné</span>
                )}
              </span>
            </div>

            {/* Échéance */}
            <div className="flex items-center text-gray-600 dark:text-gray-400">
              <CalendarIcon className="w-4 h-4 mr-2 shrink-0" />
              <span className={cn(
                "truncate",
                task.is_overdue && "text-red-600 dark:text-red-400 font-medium"
              )}>
                {formatDate(task.due_date)}
                {task.is_overdue && !compact && (
                  <span className="ml-2 inline-flex items-center text-red-600 dark:text-red-400">
                    <ExclamationTriangleIcon className="w-3 h-3 mr-1" />
                    En retard
                  </span>
                )}
              </span>
            </div>

            {/* Heures estimées */}
            {task.estimated_hours && !compact && (
              <div className="flex items-center text-gray-600 dark:text-gray-400">
                <ClockIcon className="w-4 h-4 mr-2 shrink-0" />
                <span>{task.estimated_hours}h estimées</span>
                {task.actual_hours && (
                  <span className="ml-2 text-gray-500 dark:text-gray-500">
                    ({task.actual_hours}h réelles)
                  </span>
                )}
              </div>
            )}

            {/* Progression */}
            <div className="mt-3">
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                  Progression
                </span>
                <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  {task.progress}%
                </span>
              </div>
              <ProgressBar
                progress={task.progress}
                color={progressColor}
                height={compact ? 4 : 6}
              />
            </div>

            {/* Bouton d'acknowledge pour les nouvelles tâches */}
            {onAcknowledge && task.status === 'TODO' && isAssignedToMe && (
              <button
                onClick={handleAcknowledge}
                className="w-full mt-3 px-3 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 dark:bg-green-600 dark:hover:bg-green-700 rounded-md transition-colors flex items-center justify-center gap-2"
              >
                <HandRaisedIcon className="w-4 h-4" />
                Accuser réception
              </button>
            )}

            {/* Boutons de mise à jour rapide */}
            {onProgressUpdate && task.status !== 'DONE' && !compact && (
              <div className="mt-4 flex items-center justify-end gap-2 border-t border-gray-200 dark:border-gray-700 pt-3">
                <span className="text-xs text-gray-500 dark:text-gray-500 mr-auto">
                  Mise à jour rapide:
                </span>
                <button
                  onClick={(e) => handleProgressUpdateClick(e, Math.min(100, task.progress + 10))}
                  className="inline-flex items-center px-2.5 py-1.5 text-xs font-medium text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/30 rounded-md hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                  title="Augmenter la progression de 10%"
                >
                  +10%
                </button>
                <button
                  onClick={(e) => handleProgressUpdateClick(e, Math.max(0, task.progress - 10))}
                  className="inline-flex items-center px-2.5 py-1.5 text-xs font-medium text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                  title="Diminuer la progression de 10%"
                >
                  -10%
                </button>
              </div>
            )}

            {/* Version compacte avec juste l'icône de statut */}
            {compact && (
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center gap-2">
                  <StatusIcon />
                  <span className="text-xs text-gray-600 dark:text-gray-400">
                    {STATUS_LABELS[task.status]}
                  </span>
                </div>
                {task.is_overdue && (
                  <ExclamationTriangleIcon className="w-4 h-4 text-red-500 dark:text-red-400" />
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
};