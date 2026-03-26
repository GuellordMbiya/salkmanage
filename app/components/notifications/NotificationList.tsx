// components/notifications/NotificationList.tsx
import React, { useEffect, useRef } from 'react';
import { NotificationItem } from './NotificationItem';
import { Notification } from '../../types/notification';

interface NotificationListProps {
  notifications: Notification[];
  onMarkAsRead: (id: number) => void;
  onLoadMore?: () => void;
  hasMore?: boolean;
  loading?: boolean;
}

export const NotificationList: React.FC<NotificationListProps> = ({
  notifications,
  onMarkAsRead,
  onLoadMore,
  hasMore = false,
  loading = false
}) => {
  const observerRef = useRef<IntersectionObserver | null>(null);
const loadMoreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (onLoadMore) {
      observerRef.current = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && hasMore && !loading) {
            onLoadMore();
          }
        },
        { threshold: 0.5 }
      );

      if (loadMoreRef.current) {
        observerRef.current.observe(loadMoreRef.current);
      }
    }

    return () => observerRef.current?.disconnect();
  }, [onLoadMore, hasMore, loading]);

  if (notifications.length === 0) {
    return (
      <div className="text-center py-12">
        <BellIcon className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">
          Aucune notification
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          Vous n'avez aucune notification pour le moment.
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-gray-200">
      {notifications.map((notification) => (
        <NotificationItem
          key={notification.id}
          notification={notification}
          onMarkAsRead={onMarkAsRead}
        />
      ))}
      
      {hasMore && (
        <div ref={loadMoreRef} className="p-4 text-center">
          {loading ? (
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600" />
            </div>
          ) : (
            <button
              onClick={onLoadMore}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              Charger plus
            </button>
          )}
        </div>
      )}
    </div>
  );
};

// Note: Importez BellIcon depuis heroicons
import { BellIcon } from '@heroicons/react/24/outline';