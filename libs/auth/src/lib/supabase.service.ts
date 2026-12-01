import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../environments/environment';
import { createMockSupabaseClient } from './mock-supabase';

@Injectable({
  providedIn: 'root',
})
export class SupabaseService {
  client: SupabaseClient = environment.useMockData
    ? createMockSupabaseClient()
    : createClient(environment.supabase.url, environment.supabase.anonKey);

  signInWithGoogle() {
    return this.client.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });
  }

  signInWithPassword(email: string, password: string) {
    return this.client.auth.signInWithPassword({ email, password });
  }

  signOut() {
    return this.client.auth.signOut();
  }

  getUser() {
    return this.client.auth.getUser();
  }

  getSession() {
    return this.client.auth.getSession();
  }

  onAuthStateChange(callback: Parameters<typeof this.client.auth.onAuthStateChange>[0]) {
    return this.client.auth.onAuthStateChange(callback);
  }
}
