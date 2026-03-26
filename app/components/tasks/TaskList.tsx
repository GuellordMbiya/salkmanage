// components/tasks/TaskList.tsx
import React from 'react';
import { Task } from '@/types/task';
import { TaskCard } from './TaskCard';
import { Inbox } from 'lucide-react';

interface TaskListProps {
  tasks: Task[];
  loading?: boolean;
  onProgressUpdate?: (id: number, progress: number) => void;
  onAcknowledge?: (id: number) => void;
  view?: 'mine' | 'agent' | 'all';
  userId?: number; // Assurez-vous que cette prop est présente
  emptyMessage?: string;
}

export const TaskList: React.FC<TaskListProps> = ({
  tasks,
  loading = false,
  onProgressUpdate,
  onAcknowledge,
  view = 'mine',
  userId, // Cette prop est utilisée ici
  emptyMessage = 'Aucune tâche trouvée',
}) => {
  // console.log(userId)
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 animate-pulse"
          >
            <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-4"></div>
            <div className="space-y-3">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-5/6"></div>
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-4/6"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
        <Inbox className="w-16 h-16 mx-auto text-gray-400 dark:text-gray-600 mb-4" />
        <p className="text-gray-500 dark:text-gray-400 text-lg">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onProgressUpdate={onProgressUpdate}
          onAcknowledge={onAcknowledge}
          view={view}
          userId={userId} // Passage de userId à TaskCard
        />
      ))}
    </div>
  );
};