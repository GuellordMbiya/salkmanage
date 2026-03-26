'use client';
import React, { useState, useEffect } from 'react';
import { ThemeProvider } from 'next-themes';
import { Toaster } from 'sonner';
import {QueryClientProvider} from '@/providers/QueryClientProvider'
import { useAuth } from '@/hooks/useAuth';
import { NotificationCenter } from '../notifications/NotificationCenter';
import { useNotifications } from '@/hooks/useNotifications';
// import { Providers } from '@/providers/index';

export function Providers({ children }: { children: React.ReactNode }) {
  const { fetchUser, token } = useAuth();

  useEffect(() => {
    if (token) {
      fetchUser();
    }
  }, [token, fetchUser]);
  const [isNotificationCenterOpen, setIsNotificationCenterOpen] = useState(false);
  const { unreadCount } = useNotifications();

  return (
    <QueryClientProvider>
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
      >

        {children}
        <NotificationCenter
          isOpen={isNotificationCenterOpen}
          onClose={() => setIsNotificationCenterOpen(false)}
        />
        <Toaster richColors position="top-right" />
      </ThemeProvider>
    </QueryClientProvider>
  );
}