// pages/notifications/settings.tsx
import React from 'react';
import { NextPage } from 'next';
import { Providers } from '@/components/layout/providers';
import { NotificationSettings } from '@/components/notifications/NotificationSettings';

const NotificationSettingsPage: NextPage = () => {
  return (
    <Providers>
      <NotificationSettings />
    </Providers>
  );
};

export default NotificationSettingsPage;