// types/notification.ts (complété)
export type NotificationType = 
  | 'TASK_ASSIGNED'
  | 'TASK_OVERDUE'
  | 'ATTENDANCE_LATE'
  | 'ATTENDANCE_REMINDER'
  | 'SYSTEM_ALERT'
  | 'PERFORMANCE_UPDATE'
  | 'BADGE_AWARDED'
  | 'ANNOUNCEMENT';

export type PriorityLevel = 'low' | 'medium' | 'high';

export interface Notification {
  id: number;
  user: number;
  user_name: string;
  type: NotificationType;
  type_display: string;
  title: string;
  message: string;
  is_read: boolean;
  priority_level: PriorityLevel;
  data: Record<string, any>;
  created_at: string;
  expires_at: string | null;
  is_expired: boolean;
  email_sent: boolean;
  push_sent: boolean;
  time_since: string;
}

export interface NotificationSettings {
  notification_email: boolean;
  notification_push: boolean;
  notification_sms: boolean;
  task_assigned_email: boolean;
  task_overdue_email: boolean;
  attendance_late_email: boolean;
  system_alert_email: boolean;
  badge_awarded_email: boolean;
  task_assigned_push: boolean;
  task_overdue_push: boolean;
  attendance_late_push: boolean;
  system_alert_push: boolean;
  badge_awarded_push: boolean;
  language: 'fr' | 'en';
  quiet_hours_start?: string;
  quiet_hours_end?: string;
}

export interface NotificationCount {
  unread_count: number;
}

export interface NotificationCreatePayload {
  users?: number[];
  user?: number;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, any>;
  send_email?: boolean;
  send_push?: boolean;
  expires_in_hours?: number;
}

export interface BroadcastNotificationPayload {
  user_ids?: number[];
  department_ids?: number[];
  role_filters?: string[];
  type: NotificationType;
  title: string;
  message: string;
  is_urgent?: boolean;
}

export interface NotificationStats {
  period_days: number;
  total_count: number;
  unread_count: number;
  by_type: Record<NotificationType, number>;
  by_priority: Record<PriorityLevel, number>;
}