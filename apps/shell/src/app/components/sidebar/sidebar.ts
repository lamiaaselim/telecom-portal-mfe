import { RouterLink, RouterLinkActive } from '@angular/router';
import { Component, inject, signal, effect } from '@angular/core';

import { BroadcastService } from '@telecom-portal/broadcast';
import { AuthService, SupabaseService } from '@telecom-portal/auth';

interface Plan {
  id: string;
  name: string;
  price: number;
  sims_limit: string;
  data_limit: string;
}

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrls: ['./sidebar.css'],
})
export class Sidebar {
  auth = inject(AuthService);
  supabase = inject(SupabaseService);
  broadcast = inject(BroadcastService);

  currentPlan = signal<Plan | null>(null);
  simsUsed = signal<number>(0);
  simsTotal = signal<number>(1000);
  usagePercent = signal<number>(0);

  menu = [
    {
      label: 'Dashboard',
      route: '/dashboard',
      icon: 'home',
    },
    {
      label: 'Pricing & Plans',
      route: '/pricing',
      icon: 'pricing',
    },
    {
      label: 'Billing',
      route: '/billing',
      icon: 'billing',
    },
    {
      label: 'Settings',
      route: '/settings',
      icon: 'settings',
    },
  ];

  constructor() {
    effect(() => {
      if (this.auth.isAuthenticated()) {
        this.loadPlanData();
        this.loadSimsCount();
      }
    });

    // Listen for broadcast messages from other microfrontends
    this.broadcast.onMessage((message) => {
      console.log('Sidebar received:', message);

      switch (message.type) {
        case 'PLAN_CHANGED':
          console.log('Plan changed - reloading plan data');
          this.loadPlanData();
          break;

        case 'SIM_CHANGED':
          console.log('SIMs changed - reloading SIM count');
          this.loadSimsCount();
          break;

        case 'DATA_CHANGED':
          console.log('Data changed - reloading all');
          this.loadPlanData();
          this.loadSimsCount();
          break;
      }
    });
  }

  async loadPlanData() {
    const user = this.auth.user();
    if (!user) return;

    try {
      // Get current subscription
      const { data: subscription } = await this.supabase.client
        .from('user_subscriptions')
        .select('plan_id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (subscription?.plan_id) {
        // Get plan details
        const { data: plan } = await this.supabase.client
          .from('plans')
          .select('*')
          .eq('id', subscription.plan_id)
          .single();

        if (plan) {
          this.currentPlan.set(plan);

          // Parse SIM limit
          const limitStr = plan.sims_limit;
          if (limitStr === 'Unlimited') {
            this.simsTotal.set(999999);
          } else {
            const limit = parseInt(limitStr);
            this.simsTotal.set(isNaN(limit) ? 1000 : limit);
          }
        }
      } else {
        // No active plan - set defaults
        this.currentPlan.set(null);
        this.simsTotal.set(100);
      }
    } catch (error) {
      console.error('Error loading plan:', error);
    }
  }

  async loadSimsCount() {
    try {
      const { count, error } = await this.supabase.client
        .from('sims')
        .select('*', { count: 'exact', head: true });

      if (error) throw error;

      const used = count || 0;
      this.simsUsed.set(used);

      // Calculate percentage
      const total = this.simsTotal();
      this.usagePercent.set(total > 0 ? Math.round((used / total) * 100) : 0);
    } catch (error) {
      console.error('Error loading SIM count:', error);
    }
  }

  getPlanName(): string {
    return this.currentPlan()?.name || 'Free';
  }

  getSimsUsage(): string {
    const used = this.simsUsed();
    const total = this.simsTotal();
    if (total >= 999999) return `${used} / Unlimited`;
    return `${used} / ${total} SIMs`;
  }
}
