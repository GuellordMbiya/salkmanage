// components/notifications/NotificationBadge.tsx
import React from 'react';
import { BellIcon } from '@heroicons/react/24/outline';

interface NotificationBadgeProps {
  count: number;
  onClick?: () => void;
}

export const NotificationBadge: React.FC<NotificationBadgeProps> = ({
  count,
  onClick
}) => {
  return (
    <button
      onClick={onClick}
      className="relative p-2 text-gray-600 hover:text-gray-900 focus:outline-none"
    >
      <BellIcon className="h-6 w-6" />
      {count > 0 && (
        <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full min-w-[1.25rem]">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </button>
  );
};