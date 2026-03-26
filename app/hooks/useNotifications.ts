// hooks/useNotifications.ts
import { useState, useEffect, useCallback } from 'react';
import { Notification, NotificationSettings, NotificationCreatePayload } from '../types/notification';
import notificationService from '../services/notificationService';
import { toast } from 'sonner';
import { useAuth } from './useAuth'; // Import du hook d'authentification

export const useNotifications = () => {
  const { user, token, isLoading: isAuthLoading } = useAuth(); // Récupérer l'état d'authentification
  const isAuthenticated = !!user && !!token; // Vérifier si l'utilisateur est authentifié
  
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [settings, setSettings] = useState<NotificationSettings | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Charger les notifications
  const loadNotifications = useCallback(async (page = 1) => {
    // Ne charger que si l'utilisateur est authentifié
    if (!isAuthenticated) {
      setNotifications([]);
      setTotalCount(0);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await notificationService.getNotifications(page);
      if (page === 1) {
        setNotifications(data.results);
      } else {
        setNotifications(prev => [...prev, ...data.results]);
      }
      setTotalCount(data.count);
      setCurrentPage(page);
    } catch (err: any) {
      // Gérer spécifiquement les erreurs 401
      if (err.response?.status === 401) {
        console.log('Non authentifié, impossible de charger les notifications');
        setNotifications([]);
      } else {
        setError('Erreur lors du chargement des notifications');
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  // Charger le nombre de notifications non lues
  const loadUnreadCount = useCallback(async () => {
    // Ne charger que si l'utilisateur est authentifié
    if (!isAuthenticated) {
      setUnreadCount(0);
      return;
    }

    try {
      const count = await notificationService.getUnreadCount();
      setUnreadCount(count);
    } catch (err: any) {
      if (err.response?.status !== 401) {
        console.error('Erreur lors du chargement du compteur', err);
      }
    }
  }, [isAuthenticated]);

  // Charger les paramètres
  const loadSettings = useCallback(async () => {
    // Ne charger que si l'utilisateur est authentifié
    if (!isAuthenticated) {
      setSettings(null);
      return;
    }

    try {
      const data = await notificationService.getSettings();
      setSettings(data);
    } catch (err: any) {
      if (err.response?.status !== 401) {
        console.error('Erreur lors du chargement des paramètres', err);
      }
    }
  }, [isAuthenticated]);

  // Marquer une notification comme lue
  const markAsRead = useCallback(async (id: number) => {
    if (!isAuthenticated) {
      toast.error('Vous devez être connecté pour cette action');
      return;
    }

    try {
      await notificationService.markAsRead(id);
      setNotifications(prev =>
        prev.map(notif =>
          notif.id === id ? { ...notif, is_read: true } : notif
        )
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err: any) {
      if (err.response?.status === 401) {
        toast.error('Session expirée, veuillez vous reconnecter');
      } else {
        console.error('Erreur lors du marquage de la notification', err);
        toast.error('Erreur lors du marquage de la notification');
      }
    }
  }, [isAuthenticated]);

  // Marquer toutes les notifications comme lues
  const markAllAsRead = useCallback(async () => {
    if (!isAuthenticated) {
      toast.error('Vous devez être connecté pour cette action');
      return;
    }

    try {
      const response = await notificationService.markAllAsRead();
      setNotifications(prev =>
        prev.map(notif => ({ ...notif, is_read: true }))
      );
      setUnreadCount(0);
      toast.success(`${response.marked_read} notification(s) marquée(s) comme lue(s)`);
    } catch (err: any) {
      if (err.response?.status === 401) {
        toast.error('Session expirée, veuillez vous reconnecter');
      } else {
        console.error('Erreur lors du marquage de toutes les notifications', err);
        toast.error('Erreur lors du marquage des notifications');
      }
    }
  }, [isAuthenticated]);

  // Mettre à jour les paramètres
  const updateSettings = useCallback(async (newSettings: Partial<NotificationSettings>) => {
    if (!isAuthenticated) {
      toast.error('Vous devez être connecté pour cette action');
      throw new Error('Non authentifié');
    }

    try {
      const updated = await notificationService.updateSettings(newSettings);
      setSettings(updated);
      toast.success('Paramètres mis à jour avec succès');
      return updated;
    } catch (err: any) {
      if (err.response?.status === 401) {
        toast.error('Session expirée, veuillez vous reconnecter');
      } else {
        console.error('Erreur lors de la mise à jour des paramètres', err);
        toast.error('Erreur lors de la mise à jour des paramètres');
      }
      throw err;
    }
  }, [isAuthenticated]);

  // Créer une nouvelle notification (admin)
  const createNotification = useCallback(async (payload: NotificationCreatePayload) => {
    if (!isAuthenticated) {
      toast.error('Vous devez être connecté pour cette action');
      throw new Error('Non authentifié');
    }

    try {
      const result = await notificationService.createNotification(payload);
      toast.success(result.message);
      return result;
    } catch (err: any) {
      if (err.response?.status === 401) {
        toast.error('Session expirée, veuillez vous reconnecter');
      } else if (err.response?.status === 403) {
        toast.error('Vous n\'avez pas les droits pour effectuer cette action');
      } else {
        console.error('Erreur lors de la création de la notification', err);
        toast.error('Erreur lors de la création de la notification');
      }
      throw err;
    }
  }, [isAuthenticated]);

  // Supprimer une notification
  const deleteNotification = useCallback(async (id: number) => {
    if (!isAuthenticated) {
      toast.error('Vous devez être connecté pour cette action');
      return;
    }

    try {
      await notificationService.deleteNotification(id);
      setNotifications(prev => prev.filter(n => n.id !== id));
      toast.success('Notification supprimée');
    } catch (err: any) {
      if (err.response?.status === 401) {
        toast.error('Session expirée, veuillez vous reconnecter');
      } else if (err.response?.status === 403) {
        toast.error('Vous n\'avez pas les droits pour supprimer cette notification');
      } else {
        console.error('Erreur lors de la suppression', err);
        toast.error('Erreur lors de la suppression');
      }
      throw err;
    }
  }, [isAuthenticated]);

  // Charger plus de notifications
  const loadMore = useCallback(() => {
    if (isAuthenticated && notifications.length < totalCount) {
      loadNotifications(currentPage + 1);
    }
  }, [currentPage, notifications.length, totalCount, loadNotifications, isAuthenticated]);

  // Rafraîchir les données
  const refresh = useCallback(() => {
    if (isAuthenticated) {
      loadNotifications(1);
      loadUnreadCount();
    }
  }, [loadNotifications, loadUnreadCount, isAuthenticated]);

  // Effet pour charger les données initiales quand l'utilisateur est authentifié
  useEffect(() => {
    // Ne rien faire pendant le chargement initial de l'auth
    if (isAuthLoading) {
      return;
    }

    if (isAuthenticated) {
      // Charger les données seulement si authentifié
      loadNotifications();
      loadUnreadCount();
      loadSettings();

      // Configurer un intervalle pour rafraîchir le compteur toutes les 30 secondes
      const interval = setInterval(() => {
        if (isAuthenticated) {
          loadUnreadCount();
        }
      }, 30000);
      
      return () => clearInterval(interval);
    } else {
      // Réinitialiser les données quand l'utilisateur n'est pas authentifié
      setNotifications([]);
      setUnreadCount(0);
      setSettings(null);
      setTotalCount(0);
      setCurrentPage(1);
      setError(null);
      setLoading(false);
    }
  }, [isAuthenticated, isAuthLoading]); // Se déclenche quand l'état d'auth change

  return {
    notifications,
    unreadCount,
    settings,
    loading: loading || isAuthLoading, // Inclure le chargement de l'auth
    error,
    totalCount,
    hasMore: isAuthenticated ? notifications.length < totalCount : false,
    isAuthenticated, // Exposer l'état d'authentification
    markAsRead,
    markAllAsRead,
    updateSettings,
    createNotification,
    deleteNotification,
    loadMore,
    refresh
  };
};