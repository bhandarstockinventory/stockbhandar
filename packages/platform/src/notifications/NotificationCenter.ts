export interface Notification {
  id: string;
  type: 'INFO' | 'WARNING' | 'ERROR' | 'SUCCESS';
  title: string;
  message: string;
  actionUrl?: string;
  isRead: boolean;
  createdAt: number;
}

export class NotificationCenter {
  private notifications: Notification[] = [];
  private listeners: Set<(notifications: Notification[]) => void> = new Set();

  notify(notification: Omit<Notification, 'id' | 'isRead' | 'createdAt'>) {
    const newNotif: Notification = {
      ...notification,
      id: Math.random().toString(36).substr(2, 9),
      isRead: false,
      createdAt: Date.now()
    };
    this.notifications.unshift(newNotif);
    this.broadcast();
  }

  markAsRead(id: string) {
    const notif = this.notifications.find(n => n.id === id);
    if (notif) {
      notif.isRead = true;
      this.broadcast();
    }
  }

  subscribe(listener: (notifications: Notification[]) => void) {
    this.listeners.add(listener);
    listener(this.notifications);
    return () => this.listeners.delete(listener);
  }

  private broadcast() {
    this.listeners.forEach(listener => listener([...this.notifications]));
  }
}

export const notificationCenter = new NotificationCenter();
