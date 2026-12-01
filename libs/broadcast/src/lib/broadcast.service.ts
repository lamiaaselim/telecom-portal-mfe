import { Injectable, OnDestroy, signal, computed } from '@angular/core';

export type BroadcastMessageType = 'PLAN_CHANGED' | 'SIM_CHANGED' | 'DATA_CHANGED';

export interface BroadcastMessage<T = unknown> {
  type: BroadcastMessageType;
  data?: T;
  timestamp: number;
}

export interface PlanChangedData {
  planId?: string;
  planName?: string;
  previousPlanName?: string;
  description?: string;
}

export interface Notification {
  id: string;
  type: BroadcastMessageType;
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
  data?: unknown;
}

@Injectable({
  providedIn: 'root',
})
export class BroadcastService implements OnDestroy {
  private readonly channel = new BroadcastChannel('telecom-app');

  private readonly _notifications = signal<Notification[]>([]);

  /**
   * Read-only notifications signal
   */
  readonly notifications = this._notifications.asReadonly();

  /**
   * Number of unread notifications
   */
  readonly unreadCount = computed(
    () => this._notifications().filter((notification) => !notification.read).length,
  );

  /**
   * Whether there are any notifications
   */
  readonly hasNotifications = computed(() => this._notifications().length > 0);

  /**
   * Whether there are unread notifications
   */
  readonly hasUnreadNotifications = computed(() => this.unreadCount() > 0);

  constructor() {
    this.channel.onmessage = (event: MessageEvent<BroadcastMessage>) => {
      const message = event.data;

      console.log('[BroadcastService] Received:', message);

      // Notify existing onMessage subscribers
      this.messageCallbacks.forEach((callback) => {
        callback(message);
      });

      // Handle notifications
      this.handleNotification(message);
    };
  }

  private readonly messageCallbacks = new Set<(message: BroadcastMessage) => void>();

  /**
   * Send a broadcast message to all microfrontends
   */
  send<T = unknown>(type: BroadcastMessageType, data?: T): void {
    const message: BroadcastMessage<T> = {
      type,
      data,
      timestamp: Date.now(),
    };

    console.log('[BroadcastService] Broadcasting:', message);

    this.channel.postMessage(message);
  }

  /**
   * Listen for broadcast messages
   */
  onMessage(callback: (message: BroadcastMessage) => void): () => void {
    this.messageCallbacks.add(callback);

    /**
     * Return unsubscribe function
     */
    return () => {
      this.messageCallbacks.delete(callback);
    };
  }

  private handleNotification(message: BroadcastMessage): void {
    switch (message.type) {
      case 'PLAN_CHANGED':
        this.addPlanNotification(message as BroadcastMessage<PlanChangedData>);
        break;

      case 'SIM_CHANGED':
        this.addNotification({
          ...message,
          title: 'SIM Changed',
          message: 'A SIM configuration was changed.',
        });
        break;

      case 'DATA_CHANGED':
        this.addNotification({
          ...message,
          title: 'Data Changed',
          message: 'Data configuration was changed.',
        });
        break;
    }
  }

  /**
   * Create notification for plan changes
   */
  private addPlanNotification(message: BroadcastMessage<PlanChangedData>): void {
    const data = message.data;

    const planName = data?.planName ?? 'your plan';

    const notification: Notification = {
      id: this.createNotificationId(),
      type: 'PLAN_CHANGED',
      title: 'Plan Changed',
      message: data?.previousPlanName
        ? `Plan changed from ${data.previousPlanName} to ${planName}.`
        : `Your plan was changed to ${planName}.`,
      timestamp: message.timestamp,
      read: false,
      data,
    };

    this.addNotificationItem(notification);
  }

  /**
   * Add generic notification
   */
  private addNotificationItem(notification: Notification): void {
    this._notifications.update((notifications) => [notification, ...notifications]);
  }

  /**
   * Generic notification helper
   */
  private addNotification(options: {
    type: BroadcastMessageType;
    title: string;
    message: string;
    timestamp: number;
    data?: unknown;
  }): void {
    const notification: Notification = {
      id: this.createNotificationId(),
      type: options.type,
      title: options.title,
      message: options.message,
      timestamp: options.timestamp,
      read: false,
      data: options.data,
    };

    this.addNotificationItem(notification);
  }

  /**
   * Mark one notification as read
   */
  markAsRead(id: string): void {
    this._notifications.update((notifications) =>
      notifications.map((notification) =>
        notification.id === id
          ? {
              ...notification,
              read: true,
            }
          : notification,
      ),
    );
  }

  /**
   * Mark all notifications as read
   */
  markAllAsRead(): void {
    this._notifications.update((notifications) =>
      notifications.map((notification) => ({
        ...notification,
        read: true,
      })),
    );
  }

  /**
   * Remove one notification
   */
  removeNotification(id: string): void {
    this._notifications.update((notifications) =>
      notifications.filter((notification) => notification.id !== id),
    );
  }

  /**
   * Clear all notifications
   */
  clearNotifications(): void {
    this._notifications.set([]);
  }

  private createNotificationId(): string {
    return `${Date.now()}-${crypto.randomUUID()}`;
  }

  ngOnDestroy(): void {
    this.messageCallbacks.clear();
    this.channel.close();
  }
}
