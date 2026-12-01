import * as _supabase_auth_js from '@supabase/auth-js';
import * as i0 from '@angular/core';
import { Router } from '@angular/router';
import { SupabaseClient, User } from '@supabase/supabase-js';

declare class SupabaseService {
    client: SupabaseClient;
    signInWithGoogle(): Promise<_supabase_auth_js.OAuthResponse>;
    signInWithPassword(email: string, password: string): Promise<_supabase_auth_js.AuthTokenResponsePassword>;
    signOut(): Promise<{
        error: _supabase_auth_js.AuthError | null;
    }>;
    getUser(): Promise<_supabase_auth_js.UserResponse>;
    getSession(): Promise<{
        data: {
            session: _supabase_auth_js.Session;
        };
        error: null;
    } | {
        data: {
            session: null;
        };
        error: _supabase_auth_js.AuthError;
    } | {
        data: {
            session: null;
        };
        error: null;
    }>;
    onAuthStateChange(callback: Parameters<typeof this$1.client.auth.onAuthStateChange>[0]): {
        data: {
            subscription: _supabase_auth_js.Subscription;
        };
    };
    static ɵfac: i0.ɵɵFactoryDeclaration<SupabaseService, never>;
    static ɵprov: i0.ɵɵInjectableDeclaration<SupabaseService>;
}

declare class AuthService {
    router: Router;
    supabase: SupabaseService;
    readonly instanceId: `${string}-${string}-${string}-${string}-${string}`;
    readonly user: i0.WritableSignal<User | null>;
    readonly isAuthenticated: i0.Signal<boolean>;
    loginWithGoogle(): Promise<void>;
    loginWithCredentials(usernameOrEmail: string, password: string): Promise<{
        data: {
            user: User;
            session: _supabase_auth_js.Session;
            weakPassword?: _supabase_auth_js.WeakPassword;
        };
        error: null;
    }>;
    logout(): Promise<void>;
    loadUser(): Promise<boolean>;
    static ɵfac: i0.ɵɵFactoryDeclaration<AuthService, never>;
    static ɵprov: i0.ɵɵInjectableDeclaration<AuthService>;
}

export { AuthService, SupabaseService };
