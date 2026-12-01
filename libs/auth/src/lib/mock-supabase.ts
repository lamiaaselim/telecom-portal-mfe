import { signal, WritableSignal } from '@angular/core';
import { AuthChangeEvent, Session, SupabaseClient, User } from '@supabase/supabase-js';
import { environment } from '../environments/environment';

const MOCK_SESSION_STORAGE_KEY = 'telecom_portal_mock_session';
const MOCK_USER_ID = '00000000-0000-0000-0000-000000000001';
const MOCK_DELAY_MS = 350;

type Row = Record<string, unknown>;

interface TableStore {
  plans: WritableSignal<Row[]>;
  user_subscriptions: WritableSignal<Row[]>;
  sims: WritableSignal<Row[]>;
  invoices: WritableSignal<Row[]>;
  user_profiles: WritableSignal<Row[]>;
}

function delay(ms = MOCK_DELAY_MS): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildMockUser(email: string): User {
  const now = new Date().toISOString();
  return {
    id: MOCK_USER_ID,
    aud: 'authenticated',
    role: 'authenticated',
    email,
    email_confirmed_at: '2024-01-15T09:00:00.000Z',
    phone: '',
    confirmed_at: '2024-01-15T09:00:00.000Z',
    last_sign_in_at: now,
    app_metadata: {
      provider: 'google',
      providers: ['google'],
    },
    user_metadata: {
      full_name: 'Alex Mercer',
      name: 'Alex Mercer',
      email,
      email_verified: true,
    },
    identities: [],
    created_at: '2024-01-15T09:00:00.000Z',
    updated_at: now,
    is_anonymous: false,
  };
}

function buildMockSession(user: User): Session {
  return {
    access_token: `mock-access-token-${MOCK_USER_ID}`,
    refresh_token: `mock-refresh-token-${MOCK_USER_ID}`,
    expires_in: 3600,
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    token_type: 'bearer',
    user,
  };
}

function readStoredSession(): Session | null {
  try {
    const raw = localStorage.getItem(MOCK_SESSION_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

function writeStoredSession(session: Session | null): void {
  try {
    if (session) {
      localStorage.setItem(MOCK_SESSION_STORAGE_KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(MOCK_SESSION_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

function createInitialStore(): TableStore {
  return {
    plans: signal<Row[]>([
      {
        id: 'plan-starter',
        name: 'Starter',
        price: 49,
        sims_limit: 100,
        data_limit: '50 GB',
        popular: false,
        features: [
          'Up to 100 active IoT SIMs',
          '50 GB pooled cellular data',
          'Standard 4G LTE connectivity',
          'Email support & usage alerts',
        ],
      },
      {
        id: 'plan-pro',
        name: 'Pro',
        price: 199,
        sims_limit: 1000,
        data_limit: '1 TB',
        popular: false,
        features: [
          'Up to 1,000 active IoT SIMs',
          '1 TB pooled 4G/5G data',
          'Real-time SIM diagnostics & API',
          'Priority 24/7 technical support',
        ],
      },
      {
        id: 'plan-enterprise',
        name: 'Enterprise',
        price: 499,
        sims_limit: 10000,
        data_limit: 'Unlimited',
        popular: true,
        features: [
          'Up to 10,000 active IoT SIMs',
          'Unlimited global roaming data',
          'Dedicated private APN & VPN',
          '99.99% SLA & account manager',
        ],
      },
    ]),
    user_subscriptions: signal<Row[]>([
      {
        user_id: MOCK_USER_ID,
        plan_id: 'plan-pro',
        updated_at: '2024-03-01T10:00:00.000Z',
      },
    ]),
    sims: signal<Row[]>([
      {
        id: 'sim-1',
        sim_id: '8901-4103-2111-0042-881',
        device_name: 'Fleet-Truck-NY-042',
        status: 'active',
        data_used: '14.8 GB',
        last_active: '2 mins ago',
        created_at: '2024-03-18T14:20:00.000Z',
        updated_at: '2024-03-18T14:20:00.000Z',
      },
      {
        id: 'sim-2',
        sim_id: '8901-4103-2111-0098-114',
        device_name: 'Smart-Meter-Grid-109',
        status: 'active',
        data_used: '2.4 GB',
        last_active: '5 mins ago',
        created_at: '2024-03-16T09:10:00.000Z',
        updated_at: '2024-03-16T09:10:00.000Z',
      },
      {
        id: 'sim-3',
        sim_id: '8901-4103-2111-0127-309',
        device_name: 'ColdChain-Sensor-EU-17',
        status: 'active',
        data_used: '8.1 GB',
        last_active: '12 mins ago',
        created_at: '2024-03-14T11:45:00.000Z',
        updated_at: '2024-03-14T11:45:00.000Z',
      },
      {
        id: 'sim-4',
        sim_id: '8901-4103-2111-0185-622',
        device_name: 'EV-Charger-Hub-008',
        status: 'disabled',
        data_used: '0.6 GB',
        last_active: '3 days ago',
        created_at: '2024-03-10T08:00:00.000Z',
        updated_at: '2024-03-12T16:30:00.000Z',
      },
      {
        id: 'sim-5',
        sim_id: '8901-4103-2111-0219-450',
        device_name: 'POS-Terminal-Retail-31',
        status: 'active',
        data_used: '5.3 GB',
        last_active: '1 min ago',
        created_at: '2024-03-08T13:15:00.000Z',
        updated_at: '2024-03-08T13:15:00.000Z',
      },
      {
        id: 'sim-6',
        sim_id: '8901-4103-2111-0264-793',
        device_name: 'Solar-Inverter-TX-054',
        status: 'active',
        data_used: '3.9 GB',
        last_active: '18 mins ago',
        created_at: '2024-03-05T17:40:00.000Z',
        updated_at: '2024-03-05T17:40:00.000Z',
      },
      {
        id: 'sim-7',
        sim_id: '8901-4103-2111-0301-918',
        device_name: 'Warehouse-AGV-012',
        status: 'disabled',
        data_used: '1.1 GB',
        last_active: '6 days ago',
        created_at: '2024-03-02T10:05:00.000Z',
        updated_at: '2024-03-04T12:00:00.000Z',
      },
      {
        id: 'sim-8',
        sim_id: '8901-4103-2111-0349-507',
        device_name: 'Traffic-Cam-Node-077',
        status: 'active',
        data_used: '22.7 GB',
        last_active: 'Just now',
        created_at: '2024-02-28T07:30:00.000Z',
        updated_at: '2024-02-28T07:30:00.000Z',
      },
    ]),
    invoices: signal<Row[]>([
      {
        id: 'inv-1',
        invoice_number: 'INV-2024-004',
        amount: 3200.0,
        status: 'pending',
        due_date: '2024-04-15',
        created_at: '2024-04-01',
      },
      {
        id: 'inv-2',
        invoice_number: 'INV-2024-003',
        amount: 2450.0,
        status: 'paid',
        due_date: '2024-03-15',
        created_at: '2024-03-01',
      },
      {
        id: 'inv-3',
        invoice_number: 'INV-2024-002',
        amount: 1890.0,
        status: 'paid',
        due_date: '2024-02-15',
        created_at: '2024-02-01',
      },
      {
        id: 'inv-4',
        invoice_number: 'INV-2024-001',
        amount: 1990.0,
        status: 'paid',
        due_date: '2024-01-15',
        created_at: '2024-01-01',
      },
      {
        id: 'inv-5',
        invoice_number: 'INV-2023-012',
        amount: 1490.0,
        status: 'overdue',
        due_date: '2023-12-15',
        created_at: '2023-12-01',
      },
    ]),
    user_profiles: signal<Row[]>([
      {
        user_id: MOCK_USER_ID,
        email: environment.mockAuth.allowedUsername,
        full_name: 'Alex Mercer',
        updated_at: '2024-03-01T10:00:00.000Z',
      },
    ]),
  };
}

interface QueryResult {
  data: unknown;
  error: { message: string } | null;
  count?: number | null;
}

class MockQueryBuilder implements PromiseLike<QueryResult> {
  private operation: 'select' | 'insert' | 'update' | 'upsert' | 'delete' = 'select';
  private payload: Row | Row[] | null = null;
  private onConflictKey: string | null = null;
  private filters: Array<{ column: string; value: unknown }> = [];
  private sortOrder: { column: string; ascending: boolean } | null = null;
  private countMode: 'exact' | null = null;
  private headOnly = false;
  private singleMode: 'none' | 'single' | 'maybeSingle' = 'none';

  constructor(
    private readonly tableName: keyof TableStore,
    private readonly store: TableStore,
  ) {}

  select(_columns?: string, options?: { count?: 'exact' | 'planned' | 'estimated'; head?: boolean }) {
    if (this.operation === 'select') {
      this.countMode = options?.count ? 'exact' : null;
      this.headOnly = Boolean(options?.head);
    }
    return this;
  }

  insert(values: Row | Row[]) {
    this.operation = 'insert';
    this.payload = values;
    return this;
  }

  update(values: Row) {
    this.operation = 'update';
    this.payload = values;
    return this;
  }

  upsert(values: Row | Row[], options?: { onConflict?: string }) {
    this.operation = 'upsert';
    this.payload = values;
    this.onConflictKey = options?.onConflict ?? null;
    return this;
  }

  delete() {
    this.operation = 'delete';
    return this;
  }

  eq(column: string, value: unknown) {
    this.filters.push({ column, value });
    return this;
  }

  order(column: string, options?: { ascending?: boolean }) {
    this.sortOrder = { column, ascending: options?.ascending ?? true };
    return this;
  }

  single() {
    this.singleMode = 'single';
    return this;
  }

  maybeSingle() {
    this.singleMode = 'maybeSingle';
    return this;
  }

  then<TResult1 = QueryResult, TResult2 = never>(
    onfulfilled?: ((value: QueryResult) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ): Promise<TResult1 | TResult2> {
    return this.execute().then(onfulfilled, onrejected);
  }

  private async execute(): Promise<QueryResult> {
    await delay();

    const tableSignal = this.store[this.tableName];
    if (!tableSignal) {
      return { data: null, error: { message: `Table "${String(this.tableName)}" not found` } };
    }

    switch (this.operation) {
      case 'select':
        return this.executeSelect(tableSignal());
      case 'insert':
        return this.executeInsert(tableSignal);
      case 'update':
        return this.executeUpdate(tableSignal);
      case 'upsert':
        return this.executeUpsert(tableSignal);
      case 'delete':
        return this.executeDelete(tableSignal);
    }
  }

  private matchesFilters(row: Row): boolean {
    return this.filters.every((filter) => row[filter.column] === filter.value);
  }

  private executeSelect(rows: Row[]): QueryResult {
    let result = rows.filter((row) => this.matchesFilters(row)).map((row) => ({ ...row }));

    if (this.sortOrder) {
      const { column, ascending } = this.sortOrder;
      result.sort((a, b) => {
        const valA = a[column];
        const valB = b[column];
        if (valA === valB) return 0;
        if (valA === undefined || valA === null) return 1;
        if (valB === undefined || valB === null) return -1;
        const comparison = valA < valB ? -1 : 1;
        return ascending ? comparison : -comparison;
      });
    }

    const totalCount = this.countMode === 'exact' ? result.length : undefined;

    if (this.headOnly) {
      return { data: null, error: null, count: totalCount ?? null };
    }

    if (this.singleMode === 'single') {
      if (result.length === 0) {
        return { data: null, error: { message: 'No rows found' } };
      }
      return { data: result[0], error: null };
    }

    if (this.singleMode === 'maybeSingle') {
      return { data: result[0] ?? null, error: null };
    }

    return { data: result, error: null, count: totalCount };
  }

  private executeInsert(tableSignal: WritableSignal<Row[]>): QueryResult {
    const incoming = Array.isArray(this.payload) ? this.payload : this.payload ? [this.payload] : [];
    const inserted = incoming.map((item) => ({
      id: item['id'] ?? crypto.randomUUID(),
      ...item,
    }));
    tableSignal.update((rows) => [...rows, ...inserted]);
    return { data: inserted, error: null };
  }

  private executeUpdate(tableSignal: WritableSignal<Row[]>): QueryResult {
    const patch = (this.payload as Row) ?? {};
    const updatedRows: Row[] = [];
    tableSignal.update((rows) =>
      rows.map((row) => {
        if (!this.matchesFilters(row)) return row;
        const updated = { ...row, ...patch };
        updatedRows.push(updated);
        return updated;
      }),
    );
    return { data: updatedRows, error: null };
  }

  private executeUpsert(tableSignal: WritableSignal<Row[]>): QueryResult {
    const incoming = Array.isArray(this.payload) ? this.payload : this.payload ? [this.payload] : [];
    const conflictKey = this.onConflictKey;

    tableSignal.update((rows) => {
      const next = [...rows];
      for (const item of incoming) {
        const index = conflictKey
          ? next.findIndex((existing) => existing[conflictKey] === item[conflictKey])
          : -1;
        if (index >= 0) {
          next[index] = { ...next[index], ...item };
        } else {
          next.push({ ...item });
        }
      }
      return next;
    });

    return { data: incoming, error: null };
  }

  private executeDelete(tableSignal: WritableSignal<Row[]>): QueryResult {
    tableSignal.update((rows) => rows.filter((row) => !this.matchesFilters(row)));
    return { data: null, error: null };
  }
}

export function createMockSupabaseClient(): SupabaseClient {
  const store = createInitialStore();
  const authListeners = new Set<(event: AuthChangeEvent, session: Session | null) => void>();

  const notifyAuthListeners = (event: AuthChangeEvent, session: Session | null) => {
    authListeners.forEach((callback) => {
      callback(event, session);
    });
  };

  const mockClient = {
    auth: {
      async signInWithOAuth() {
        await delay();
        const user = buildMockUser(environment.mockAuth.allowedUsername);
        const session = buildMockSession(user);
        writeStoredSession(session);
        notifyAuthListeners('SIGNED_IN', session);
        return {
          data: { provider: 'google', url: '' },
          error: null,
        };
      },

      async signInWithPassword(credentials: { email?: string; password?: string }) {
        await delay();
        const identifier = (credentials.email ?? '').trim();
        const password = credentials.password ?? '';

        if (
          identifier === environment.mockAuth.allowedUsername &&
          password === environment.mockAuth.allowedPassword
        ) {
          const user = buildMockUser(environment.mockAuth.allowedUsername);
          const session = buildMockSession(user);
          writeStoredSession(session);
          notifyAuthListeners('SIGNED_IN', session);
          return {
            data: { user, session },
            error: null,
          };
        }

        return {
          data: { user: null, session: null },
          error: {
            message: 'Invalid login credentials',
            status: 400,
            name: 'AuthApiError',
          },
        };
      },

      async signOut() {
        await delay(300);
        writeStoredSession(null);
        notifyAuthListeners('SIGNED_OUT', null);
        return { error: null };
      },

      async getSession() {
        const session = readStoredSession();
        return {
          data: { session },
          error: null,
        };
      },

      async getUser() {
        const session = readStoredSession();
        return {
          data: { user: session?.user ?? null },
          error: null,
        };
      },

      onAuthStateChange(callback: (event: AuthChangeEvent, session: Session | null) => void) {
        authListeners.add(callback);
        return {
          data: {
            subscription: {
              id: crypto.randomUUID(),
              callback,
              unsubscribe: () => {
                authListeners.delete(callback);
              },
            },
          },
        };
      },
    },

    from(table: string) {
      return new MockQueryBuilder(table as keyof TableStore, store);
    },
  };

  return mockClient as unknown as SupabaseClient;
}
