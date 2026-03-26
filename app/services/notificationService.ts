// services/notificationService.ts
import { api } from '@/lib/api';
import { 
  Notification, 
  NotificationSettings, 
  NotificationCount,
  NotificationCreatePayload 
} from '../types/notification';

const NOTIFICATION_API = '/notifications/notifications/';

class NotificationService {
  /**
   * Récupérer toutes les notifications de l'utilisateur
   * GET /api/notifications/
   */
  // async getNotifications(page = 1): Promise<{ results: Notification[]; count: number }> {
  //   const response = await api.get(`${NOTIFICATION_API}?page=${page}`);
  //   // Gestion de la pagination (similaire aux autres services)
  //   if (response.data && typeof response.data === 'object' && 'results' in response.data) {
  //     //  console.log(response.data)
  //     return response.data;
     
  //   }
  //   return { results: response.data, count: response.data.length };
  // }
  async getNotifications(page = 1): Promise<{ results: Notification[]; count: number }>  {
    const token = localStorage.getItem('access_token');

    if (!token) {
      return { results: [], count: 0 }; // ⛔ pas d'appel API
    }

    const response = await api.get(`${NOTIFICATION_API}?page=${page}`);
    console.log(response)

    if (response.data && typeof response.data === 'object' && 'results' in response.data) {
      return response.data;
    }

    return { results: response.data, count: response.data.length };
  }

  /**
   * Récupérer les notifications non lues
   * GET /api/notifications/unread/
   */
  async getUnreadNotifications(): Promise<Notification[]> {
    const response = await api.get(`${NOTIFICATION_API}unread/`);
    // console.log(response)
    return response.data;
  }

  /**
   * Récupérer le nombre de notifications non lues
   * GET /api/notifications/count/
   */
  async getUnreadCount(): Promise<number> {
    const response = await api.get<NotificationCount>(`${NOTIFICATION_API}count/`);
    // console.log(response)
    return response.data.unread_count;
  }

  /**
   * Marquer une notification comme lue
   * POST /api/notifications/{id}/mark_read/
   */
  async markAsRead(id: number): Promise<{ status: string }> {
    const response = await api.post(`${NOTIFICATION_API}${id}/mark_read/`);
    // console.log(response)
    return response.data;
  }

  /**
   * Marquer toutes les notifications comme lues
   * POST /api/notifications/mark_all_read/
   */
  async markAllAsRead(): Promise<{ marked_read: number }> {
    const response = await api.post(`${NOTIFICATION_API}mark_all_read/`);
    return response.data;
  }

  /**
   * Récupérer les paramètres de notification
   * GET /api/notifications/settings/
   */
  async getSettings(): Promise<NotificationSettings> {
    const response = await api.get(`${NOTIFICATION_API}settings/`);
    return response.data;
  }

  /**
   * Mettre à jour les paramètres de notification
   * POST /api/notifications/settings/
   */
  async updateSettings(settings: Partial<NotificationSettings>): Promise<NotificationSettings> {
    const response = await api.post(`${NOTIFICATION_API}settings/`, settings);
    return response.data;
  }

  /**
   * Créer une nouvelle notification (admin)
   * POST /api/notifications/broadcast/
   */
  async createNotification(payload: NotificationCreatePayload): Promise<{ created_count: number; message: string }> {
    const response = await api.post(`${NOTIFICATION_API}broadcast/`, payload);
    return response.data;
  }

  /**
   * Supprimer une notification
   * DELETE /api/notifications/{id}/
   */
  async deleteNotification(id: number): Promise<void> {
    await api.delete(`${NOTIFICATION_API}${id}/`);
  }

  /**
   * Récupérer les notifications avec filtres
   * GET /api/notifications/?type=TASK_ASSIGNED&is_read=false
   */
  async getFilteredNotifications(filters?: {
    type?: string;
    is_read?: boolean;
    created_after?: string;
    created_before?: string;
  }): Promise<Notification[]> {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });
    }
    const response = await api.get(`${NOTIFICATION_API}?${params.toString()}`);
    if (response.data && typeof response.data === 'object' && 'results' in response.data) {
      return response.data.results;
    }
    return response.data;
  }

  /**
   * Récupérer les notifications par type
   * GET /api/notifications/?type=TASK_ASSIGNED
   */
  async getNotificationsByType(type: string): Promise<Notification[]> {
    return this.getFilteredNotifications({ type });
  }

  /**
   * Récupérer les notifications expirées
   * GET /api/notifications/?is_expired=true
   */
  async getExpiredNotifications(): Promise<Notification[]> {
    // Note: Cette fonctionnalité nécessiterait un filtre personnalisé dans votre API
    // Pour l'instant, on récupère toutes les notifications et on filtre côté client
    const notifications = await this.getNotifications(1);
    return notifications.results.filter(n => n.is_expired);
  }

  /**
   * Récupérer les notifications non expirées
   */
  async getNonExpiredNotifications(): Promise<Notification[]> {
    const notifications = await this.getNotifications(1);
    return notifications.results.filter(n => !n.is_expired);
  }
}

export default new NotificationService();