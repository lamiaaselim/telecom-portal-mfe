import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

import { Component, computed, inject, signal } from '@angular/core';

import { AuthService, SupabaseService } from '@telecom-portal/auth';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './settings.html',
})
export class Settings {
  router = inject(Router);
  auth = inject(AuthService);
  supabase = inject(SupabaseService);

  isDeleting = signal(false);
  showConfirm = signal(false);
  error = signal<string | null>(null);

  readonly user = this.auth.user;

  readonly fullName = computed(
    () =>
      (this.user()?.user_metadata as any)?.full_name ??
      (this.user()?.user_metadata as any)?.name ??
      'User',
  );

  readonly email = computed(() => this.user()?.email ?? '');

  readonly avatar = computed(
    () =>
      (this.user()?.user_metadata as any)?.avatar_url ??
      (this.user()?.user_metadata as any)?.picture,
  );

  readonly provider = computed(() => {
    const p = this.user()?.app_metadata?.provider;
    return p ? p.charAt(0).toUpperCase() + p.slice(1) : 'Unknown';
  });

  readonly memberSince = computed(() => {
    const date = this.user()?.created_at;
    return date
      ? new Date(date).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })
      : 'Unknown';
  });

  readonly lastSignIn = computed(() => {
    const date = this.user()?.last_sign_in_at;
    if (!date) return 'Unknown';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  });

  getInitials(): string {
    const name = this.fullName();
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  }

  toggleConfirm() {
    this.showConfirm.update((v) => !v);
    this.error.set(null);
  }

  async deleteAccount() {
    this.isDeleting.set(true);
    this.error.set(null);

    try {
      const user = this.user();
      if (!user) return;

      await this.supabase.client.from('user_profiles').delete().eq('user_id', user.id);

      await this.auth.logout();

      this.router.navigate(['/login']);
    } catch (err) {
      console.error('Error deleting account:', err);
      this.error.set('Failed to delete account. Please try again.');
      this.isDeleting.set(false);
    }
  }
}
