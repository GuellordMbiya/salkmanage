// components/notifications/NotificationItem.tsx
import React from 'react';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Notification } from '../../types/notification';
import {
  BellIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon,
  UserGroupIcon,
  StarIcon,
  MegaphoneIcon
} from '@heroicons/react/24/outline';

interface NotificationItemProps {
  notification: Notification;
  onMarkAsRead: (id: number) => void;
}

const getIcon = (type: string) => {
  switch (type) {
    case 'TASK_OVERDUE':
      return <ExclamationTriangleIcon className="h-6 w-6 text-red-500" />;
    case 'TASK_ASSIGNED':
      return <CheckCircleIcon className="h-6 w-6 text-green-500" />;
    case 'ATTENDANCE_LATE':
      return <ClockIcon className="h-6 w-6 text-yellow-500" />;
    case 'ATTENDANCE_REMINDER':
      return <BellIcon className="h-6 w-6 text-blue-500" />;
    case 'SYSTEM_ALERT':
      return <ExclamationTriangleIcon className="h-6 w-6 text-red-600" />;
    case 'PERFORMANCE_UPDATE':
      return <StarIcon className="h-6 w-6 text-purple-500" />;
    case 'BADGE_AWARDED':
      return <StarIcon className="h-6 w-6 text-yellow-400" />;
    case 'ANNOUNCEMENT':
      return <MegaphoneIcon className="h-6 w-6 text-indigo-500" />;
    default:
      return <BellIcon className="h-6 w-6 text-gray-500" />;
  }
};

const getPriorityStyles = (priority: string) => {
  switch (priority) {
    case 'high':
      return 'border-l-4 border-red-500 bg-red-50';
    case 'medium':
      return 'border-l-4 border-yellow-500 bg-yellow-50';
    default:
      return 'border-l-4 border-gray-300';
  }
};

export const NotificationItem: React.FC<NotificationItemProps> = ({
  notification,
  onMarkAsRead
}) => {
  const handleClick = () => {
    if (!notification.is_read) {
      onMarkAsRead(notification.id);
    }
  };

  const timeAgo = formatDistanceToNow(new Date(notification.created_at), {
    addSuffix: true,
    locale: fr
  });

  return (
    <div
      onClick={handleClick}
      className={`
        p-4 cursor-pointer transition-colors hover:bg-gray-50
        ${!notification.is_read ? 'bg-blue-50/30' : ''}
        ${getPriorityStyles(notification.priority_level)}
      `}
    >
      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0">
          {getIcon(notification.type)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-900">
              {notification.title}
            </p>
            <span className="text-xs text-gray-500">
              {timeAgo}
            </span>
          </div>
          <p className="text-sm text-gray-600 mt-1">
            {notification.message}
          </p>
          <div className="mt-2 flex items-center space-x-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
              {notification.type_display}
            </span>
            {!notification.is_read && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                Nouveau
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};