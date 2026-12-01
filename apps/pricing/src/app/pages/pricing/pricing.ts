import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';

import { BroadcastService } from '@telecom-portal/broadcast';
import { AuthService, SupabaseService } from '@telecom-portal/auth';

import { Plan } from '../../models/pricing.model';

@Component({
  selector: 'app-pricing',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pricing.html',
  styleUrl: './pricing.css',
})
export class Pricing {
  auth = inject(AuthService);
  supabase = inject(SupabaseService);
  router = inject(Router);
  broadcast = inject(BroadcastService);

  readonly user = this.auth.user;

  plans = signal<Plan[]>([]);
  isLoading = signal(true);
  isUpdating = signal(false);
  error = signal<string | null>(null);
  successMessage = signal<string | null>(null);
  currentPlanId = signal<string | null>(null);

  ngOnInit() {
    this.loadData();
  }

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

  getInitials(): string {
    const name = this.fullName();
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  }

  async loadData() {
    this.isLoading.set(true);
    try {
      await Promise.all([this.loadPlans(), this.loadCurrentSubscription()]);
    } catch (error) {
      console.error('Error loading data:', error);
      this.error.set('Failed to load plans. Please try again.');
    } finally {
      this.isLoading.set(false);
    }
  }

  async loadPlans() {
    const { data, error } = await this.supabase.client.from('plans').select('*').order('price');

    if (error) throw error;
    this.plans.set(data || []);
  }

  async loadCurrentSubscription() {
    const user = this.user();
    if (!user) return;

    const { data, error } = await this.supabase.client
      .from('user_subscriptions')
      .select('plan_id')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error) throw error;
    this.currentPlanId.set(data?.plan_id ?? null);
  }

  async selectPlan(plan: Plan) {
    const user = this.user();

    if (!user) return;

    const previousPlanId = this.currentPlanId();

    if (previousPlanId === plan.id) return;

    const previousPlan = this.plans().find((p) => p.id === previousPlanId);

    this.isUpdating.set(true);
    this.error.set(null);
    this.successMessage.set(null);

    try {
      const { error } = await this.supabase.client.from('user_subscriptions').upsert(
        {
          user_id: user.id,
          plan_id: plan.id,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: 'user_id',
        },
      );

      if (error) {
        throw error;
      }

      this.currentPlanId.set(plan.id);

      this.successMessage.set(`Successfully switched to ${plan.name} plan!`);

      this.broadcast.send('PLAN_CHANGED', {
        planId: plan.id,
        planName: plan.name,
        previousPlanName: previousPlan?.name,
      });

      setTimeout(() => {
        this.successMessage.set(null);
      }, 3000);
    } catch (error) {
      console.error('Error updating plan:', error);

      this.error.set('Failed to update plan. Please try again.');
    } finally {
      this.isUpdating.set(false);
    }
  }

  isCurrentPlan(planId: string): boolean {
    return this.currentPlanId() === planId;
  }

  isPopular(plan: Plan): boolean {
    return plan.popular || plan.name === 'Enterprise';
  }

  getCurrentPlanPrice(): number {
    const currentId = this.currentPlanId();
    if (!currentId) return 0;
    const plan = this.plans().find((p) => p.id === currentId);
    return plan?.price || 0;
  }
}
