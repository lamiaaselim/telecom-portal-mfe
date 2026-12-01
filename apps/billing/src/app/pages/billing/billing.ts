import { CommonModule, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { AuthService, SupabaseService } from '@telecom-portal/auth';

import { Invoice } from '../../models/billing.model';

@Component({
  selector: 'app-billing',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './billing.html',
})
export class Billing {
  auth = inject(AuthService);
  supabase = inject(SupabaseService);

  readonly user = this.auth.user;

  isLoading = signal(true);
  invoices = signal<Invoice[]>([]);

  filterStatus = signal<'all' | 'paid' | 'pending' | 'overdue'>('all');

  ngOnInit() {
    this.loadInvoices();
  }

  readonly filteredInvoices = computed(() => {
    if (this.filterStatus() === 'all') return this.invoices();
    return this.invoices().filter((i) => i.status === this.filterStatus());
  });

  readonly totalPaid = computed(() =>
    this.invoices()
      .filter((i) => i.status === 'paid')
      .reduce((sum, i) => sum + i.amount, 0),
  );

  readonly totalPending = computed(() =>
    this.invoices()
      .filter((i) => i.status === 'pending')
      .reduce((sum, i) => sum + i.amount, 0),
  );

  readonly totalOverdue = computed(() =>
    this.invoices()
      .filter((i) => i.status === 'overdue')
      .reduce((sum, i) => sum + i.amount, 0),
  );

  async loadInvoices() {
    this.isLoading.set(true);
    try {
      const { data, error } = await this.supabase.client
        .from('invoices')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      this.invoices.set(data || []);
    } catch (error) {
      console.error('Error loading invoices:', error);
      this.invoices.set(this.getMockInvoices());
    } finally {
      this.isLoading.set(false);
    }
  }

  getMockInvoices(): Invoice[] {
    return [
      {
        id: '1',
        invoice_number: 'INV-2024-001',
        amount: 2450.0,
        status: 'paid',
        due_date: '2024-03-15',
        created_at: '2024-03-01',
      },
      {
        id: '2',
        invoice_number: 'INV-2024-002',
        amount: 1890.0,
        status: 'paid',
        due_date: '2024-02-15',
        created_at: '2024-02-01',
      },
      {
        id: '3',
        invoice_number: 'INV-2024-003',
        amount: 3200.0,
        status: 'pending',
        due_date: '2024-04-15',
        created_at: '2024-04-01',
      },
      {
        id: '4',
        invoice_number: 'INV-2023-012',
        amount: 1999.0,
        status: 'overdue',
        due_date: '2023-12-15',
        created_at: '2023-12-01',
      },
    ];
  }

  setFilter(status: 'all' | 'paid' | 'pending' | 'overdue') {
    this.filterStatus.set(status);
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'paid':
        return 'bg-emerald-50 text-emerald-600';
      case 'pending':
        return 'bg-amber-50 text-amber-600';
      case 'overdue':
        return 'bg-red-50 text-red-600';
      default:
        return 'bg-slate-100 text-slate-600';
    }
  }

  getStatusDot(status: string): string {
    switch (status) {
      case 'paid':
        return 'bg-emerald-500';
      case 'pending':
        return 'bg-amber-500';
      case 'overdue':
        return 'bg-red-500';
      default:
        return 'bg-slate-400';
    }
  }
}
