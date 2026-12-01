import { Router } from '@angular/router';
import { Injectable, signal, computed, inject } from '@angular/core';

import { User } from '@supabase/supabase-js';
import { environment } from '../environments/environment';
import { SupabaseService } from './supabase.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  router = inject(Router);
  supabase = inject(SupabaseService);

  readonly instanceId = crypto.randomUUID();

  readonly user = signal<User | null>(null);

  readonly isAuthenticated = computed(() => this.user() !== null);

  async loginWithGoogle() {
    await this.supabase.signInWithGoogle();

    if (environment.useMockData) {
      await this.loadUser();
      await this.router.navigate(['/dashboard']);
    }
  }

  async loginWithCredentials(usernameOrEmail: string, password: string) {
    const response = await this.supabase.signInWithPassword(usernameOrEmail, password);

    if (response.error) {
      throw response.error;
    }

    this.user.set(response.data.user ?? null);
    return response;
  }

  async logout() {
    await this.supabase.signOut();
    this.user.set(null);
  }

  async loadUser(): Promise<boolean> {
    const { data } = await this.supabase.getSession();

    this.user.set(data.session?.user ?? null);

    return !!data.session;
  }
}
