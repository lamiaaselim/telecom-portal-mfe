import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { DatePipe, TitleCasePipe } from '@angular/common';

import { AuthService } from '@telecom-portal/auth';
import { BroadcastService, Notification } from '@telecom-portal/broadcast';

@Component({
  selector: 'app-header',
  imports: [TitleCasePipe, DatePipe, RouterLink],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  router = inject(Router);
  auth = inject(AuthService);
  broadcast = inject(BroadcastService);

  readonly user = this.auth.user;

  showUserMenu = signal(false);
  showNotifications = signal(false);

  readonly notifications = this.broadcast.notifications;
  readonly unreadCount = this.broadcast.unreadCount;
  readonly hasUnreadNotifications = this.broadcast.hasUnreadNotifications;

  readonly fullName = computed(
    () =>
      (this.user()?.user_metadata as any)?.full_name ??
      (this.user()?.user_metadata as any)?.name ??
      'User',
  );

  readonly avatar = computed(
    () =>
      (this.user()?.user_metadata as any)?.avatar_url ??
      (this.user()?.user_metadata as any)?.picture,
  );

  readonly email = computed(() => this.user()?.email ?? '');

  readonly provider = computed(() => this.user()?.app_metadata?.provider ?? 'Unknown');

  readonly verified = computed(() => (this.user()?.user_metadata as any)?.email_verified ?? false);

  readonly createdAt = computed(() => this.user()?.created_at);

  readonly lastLogin = computed(() => this.user()?.last_sign_in_at);

  readonly shortId = computed(() => this.user()?.id?.substring(0, 8) ?? '');

  getInitials(): string {
    const name = this.fullName();
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  }

  toggleUserMenu() {
    this.showUserMenu.update((v) => !v);

    // Close notifications when user menu opens
    if (this.showUserMenu()) {
      this.showNotifications.set(false);
    }
  }

  toggleNotifications(): void {
    this.showNotifications.update((value) => !value);

    if (this.showNotifications()) {
      this.showUserMenu.set(false);
    }
  }

  markNotificationAsRead(notification: Notification): void {
    this.broadcast.markAsRead(notification.id);
  }

  markAllNotificationsAsRead(): void {
    this.broadcast.markAllAsRead();
  }

  clearNotifications(): void {
    this.broadcast.clearNotifications();
  }

  async logout() {
    this.showUserMenu.set(false);
    this.showNotifications.set(false);

    await this.auth.logout();
    await this.router.navigate(['/login']);
  }
}
