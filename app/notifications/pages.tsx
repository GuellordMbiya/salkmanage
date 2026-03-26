// pages/notifications/index.tsx
import React, { useState } from 'react';
import { NextPage } from 'next';
import { Providers } from "@/components/layout/providers"
import { NotificationList } from '../components/notifications/NotificationList';
import { useNotifications } from '../hooks/useNotifications';
import { CheckIcon, FunnelIcon } from '@heroicons/react/24/outline';

const NotificationsPage: NextPage = () => {
  const {
    notifications,
    unreadCount,
    loading,
    hasMore,
    markAsRead,
    markAllAsRead,
    loadMore
  } = useNotifications();

  const [showUnreadOnly, setShowUnreadOnly] = useState(false);

  const filteredNotifications = showUnreadOnly
    ? notifications.filter(n => !n.is_read)
    : notifications;

  return (
    <Providers>
      <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* En-tête */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            Centre de notifications
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Gérez toutes vos notifications en un seul endroit
          </p>
        </div>

        {/* Barre d'actions */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setShowUnreadOnly(!showUnreadOnly)}
              className={`inline-flex items-center px-3 py-1.5 border rounded-md text-sm font-medium ${
                showUnreadOnly
                  ? 'border-blue-600 text-blue-600 bg-blue-50'
                  : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'
              }`}
            >
              <FunnelIcon className="h-4 w-4 mr-2" />
              Non lues uniquement
            </button>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="inline-flex items-center px-3 py-1.5 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                <CheckIcon className="h-4 w-4 mr-2" />
                Tout marquer comme lu
              </button>
            )}
          </div>
          <div className="text-sm text-gray-500">
            {unreadCount} notification{unreadCount > 1 ? 's' : ''} non lue{unreadCount > 1 ? 's' : ''}
          </div>
        </div>

        {/* Liste des notifications */}
        <div className="bg-white shadow overflow-hidden rounded-lg">
          <NotificationList
            notifications={filteredNotifications}
            onMarkAsRead={markAsRead}
            onLoadMore={loadMore}
            hasMore={hasMore}
            loading={loading}
          />
        </div>
      </div>
    </Providers>
  );
};

export default NotificationsPage;