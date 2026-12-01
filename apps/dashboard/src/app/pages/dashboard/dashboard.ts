import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Component, computed, inject, signal } from '@angular/core';

import { AuthService, SupabaseService } from '@telecom-portal/auth';

import { Plan, Sim } from '../../models/dashboard.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.html',
})
export class Dashboard {
  router = inject(Router);
  auth = inject(AuthService);
  supabase = inject(SupabaseService);

  readonly user = this.auth.user;

  sims = signal<Sim[]>([]);
  simsLoading = signal(false);
  showUserMenu = signal(false);
  updatingSimId = signal<string | null>(null);
  simFilter = signal<'all' | 'active' | 'disabled'>('all');

  currentPlan = signal<Plan | null>(null);
  planUsage = signal({ simsUsed: 0, simsTotal: 1000, dataUsed: '620 GB', dataTotal: '1 TB' });

  ngOnInit() {
    this.loadData();
  }
  readonly activeSimCount = computed(() => this.sims().filter((s) => s.status === 'active').length);
  readonly disabledSimCount = computed(
    () => this.sims().filter((s) => s.status === 'disabled').length,
  );
  readonly totalSims = computed(() => this.sims().length);

  readonly filteredSims = computed(() => {
    if (this.simFilter() === 'all') return this.sims();
    return this.sims().filter((s) => s.status === this.simFilter());
  });

  async loadData() {
    await Promise.all([this.loadSims(), this.loadCurrentPlan()]);
  }

  async loadSims() {
    this.simsLoading.set(true);
    try {
      const { data, error } = await this.supabase.client
        .from('sims')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      this.sims.set(data || []);
    } catch (error) {
      console.error('Error loading SIMs:', error);
    } finally {
      this.simsLoading.set(false);
    }
  }

  async loadCurrentPlan() {
    try {
      const user = this.user();
      if (!user) return;

      const { data: subscription } = await this.supabase.client
        .from('user_subscriptions')
        .select('plan_id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (subscription?.plan_id) {
        const { data: plan } = await this.supabase.client
          .from('plans')
          .select('*')
          .eq('id', subscription.plan_id)
          .single();

        if (plan) {
          this.currentPlan.set(plan);
        }
      }
    } catch (error) {
      console.error('Error loading plan:', error);
    }
  }

  async toggleSimStatus(sim: Sim) {
    this.updatingSimId.set(sim.id);
    const newStatus = sim.status === 'active' ? 'disabled' : 'active';

    try {
      const { error } = await this.supabase.client
        .from('sims')
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq('id', sim.id);

      if (error) throw error;

      this.sims.update((sims) =>
        sims.map((s) =>
          s.id === sim.id ? { ...s, status: newStatus as 'active' | 'disabled' } : s,
        ),
      );
    } catch (error) {
      console.error('Error updating SIM:', error);
    } finally {
      this.updatingSimId.set(null);
    }
  }

  setFilter(filter: 'all' | 'active' | 'disabled') {
    this.simFilter.set(filter);
  }

  isUpdating(simId: string): boolean {
    return this.updatingSimId() === simId;
  }

  get simsUsagePercent(): number {
    return Math.round((this.totalSims() / this.planUsage().simsTotal) * 100);
  }
}
