// components/notifications/NotificationSettings.tsx
import React, { useState, useEffect } from 'react';
import { useNotifications } from '../../hooks/useNotifications';
import { Switch } from '@headlessui/react';
import { NotificationSettings as SettingsType } from '../../types/notification';

interface SettingsSection {
  title: string;
  settings: {
    email: string;
    push: string;
    label: string;
  }[];
}

const notificationSections: SettingsSection[] = [
  {
    title: 'Tâches',
    settings: [
      { email: 'task_assigned_email', push: 'task_assigned_push', label: 'Assignation de tâche' },
      { email: 'task_overdue_email', push: 'task_overdue_push', label: 'Tâche en retard' },
    ]
  },
  {
    title: 'Présence',
    settings: [
      { email: 'attendance_late_email', push: 'attendance_late_push', label: 'Retard enregistré' },
    ]
  },
  {
    title: 'Système',
    settings: [
      { email: 'system_alert_email', push: 'system_alert_push', label: 'Alerte système' },
      { email: 'badge_awarded_email', push: 'badge_awarded_push', label: 'Badge obtenu' },
    ]
  }
];

export const NotificationSettings: React.FC = () => {
  const { settings, updateSettings } = useNotifications();
  const [localSettings, setLocalSettings] = useState<SettingsType | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings) {
      setLocalSettings(settings);
    }
  }, [settings]);


  const handleChange = <K extends keyof SettingsType>(
    key: K,
    value: SettingsType[K]
  ) => {
    if (localSettings) {
      setLocalSettings({ ...localSettings, [key]: value });
    }
  };

  const handleSave = async () => {
    if (localSettings) {
      setSaving(true);
      await updateSettings(localSettings);
      setSaving(false);
    }
  };

  if (!localSettings) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        Paramètres de notifications
      </h1>

      {/* Préférences générales */}
      <div className="bg-white shadow rounded-lg mb-6">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">
            Préférences générales
          </h2>
        </div>
        <div className="px-6 py-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-700">
                Notifications par email
              </p>
              <p className="text-xs text-gray-500">
                Recevoir les notifications par email
              </p>
            </div>
            <Switch
              checked={localSettings.notification_email}
              onChange={(checked) => handleChange('notification_email', checked)}
              className={`${
                localSettings.notification_email ? 'bg-blue-600' : 'bg-gray-200'
              } relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2`}
            >
              <span
                className={`${
                  localSettings.notification_email ? 'translate-x-6' : 'translate-x-1'
                } inline-block h-4 w-4 transform rounded-full bg-white transition-transform`}
              />
            </Switch>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-700">
                Notifications push
              </p>
              <p className="text-xs text-gray-500">
                Recevoir les notifications dans le navigateur
              </p>
            </div>
            <Switch
              checked={localSettings.notification_push}
              onChange={(checked) => handleChange('notification_push', checked)}
              className={`${
                localSettings.notification_push ? 'bg-blue-600' : 'bg-gray-200'
              } relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2`}
            >
              <span
                className={`${
                  localSettings.notification_push ? 'translate-x-6' : 'translate-x-1'
                } inline-block h-4 w-4 transform rounded-full bg-white transition-transform`}
              />
            </Switch>
          </div>
        </div>
      </div>

      {/* Paramètres par type */}
      {notificationSections.map((section) => (
        <div key={section.title} className="bg-white shadow rounded-lg mb-6">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">
              {section.title}
            </h2>
          </div>
          <div className="divide-y divide-gray-200">
            {section.settings.map((item) => (
              <div key={item.email} className="px-6 py-4">
                <p className="text-sm font-medium text-gray-700 mb-3">
                  {item.label}
                </p>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Email</span>
                    <Switch
                      checked={localSettings[item.email as keyof SettingsType] as boolean}
                      onChange={(checked) => handleChange(item.email as keyof SettingsType, checked)}
                      className={`${
                        localSettings[item.email as keyof SettingsType] ? 'bg-blue-600' : 'bg-gray-200'
                      } relative inline-flex h-5 w-10 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2`}
                    >
                      <span
                        className={`${
                          localSettings[item.email as keyof SettingsType] ? 'translate-x-5' : 'translate-x-1'
                        } inline-block h-3 w-3 transform rounded-full bg-white transition-transform`}
                      />
                    </Switch>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Push</span>
                    <Switch
                      checked={localSettings[item.push as keyof SettingsType] as boolean}
                      onChange={(checked) => handleChange(item.push as keyof SettingsType, checked)}
                      className={`${
                        localSettings[item.push as keyof SettingsType] ? 'bg-blue-600' : 'bg-gray-200'
                      } relative inline-flex h-5 w-10 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2`}
                    >
                      <span
                        className={`${
                          localSettings[item.push as keyof SettingsType] ? 'translate-x-5' : 'translate-x-1'
                        } inline-block h-3 w-3 transform rounded-full bg-white transition-transform`}
                      />
                    </Switch>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Langue */}
      <div className="bg-white shadow rounded-lg mb-6">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">
            Langue
          </h2>
        </div>
        <div className="px-6 py-4">
          <select
            value={localSettings.language}
            onChange={(e) => handleChange('language', e.target.value as 'fr' | 'en')}
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
          >
            <option value="fr">Français</option>
            <option value="en">English</option>
          </select>
        </div>
      </div>

      {/* Bouton de sauvegarde */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
        >
          {saving ? 'Enregistrement...' : 'Enregistrer les paramètres'}
        </button>
      </div>
    </div>
  );
};