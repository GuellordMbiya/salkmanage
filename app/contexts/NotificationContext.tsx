// contexts/NotificationContext.tsx
import React, { createContext, useContext, ReactNode } from 'react';
import { useNotifications } from '../hooks/useNotifications';
import { Notification, NotificationSettings } from '../types/notification';

// interface NotificationContextType {
//   notifications: Notification[];
//   unreadCount: number;
//   settings: NotificationSettings | null;
//   loading: boolean;
//   error: string | null;
//   hasMore: boolean;
//   markAsRead: (id: number) => Promise<void>;
//   markAllAsRead: () => Promise<void>;
//   updateSettings: (settings: Partial<NotificationSettings>) => Promise<void>;
//   loadMore: () => void;
//   refresh: () => void;
// }
interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  settings: NotificationSettings | null;
  loading: boolean;
  error: string | null;
  totalCount: number;
  hasMore: boolean;
  isAuthenticated: boolean;

  markAsRead: (id: number) => Promise<void>;
  markAllAsRead: () => Promise<void>;

  updateSettings: (settings: Partial<NotificationSettings>) => Promise<NotificationSettings>;

  // createNotification: (payload: NotificationCreatePayload) => Promise<any>;
  deleteNotification: (id: number) => Promise<void>;

  loadMore: () => void;
  refresh: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotificationContext = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotificationContext must be used within NotificationProvider');
  }
  return context;
};

interface NotificationProviderProps {
  children: ReactNode;
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({ children }) => {
  const notificationsData = useNotifications();

  return (
    <NotificationContext.Provider value={notificationsData}>
      {children}
    </NotificationContext.Provider>
  );
};