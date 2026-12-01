export interface Sim {
  id: string;
  sim_id: string;
  device_name: string;
  status: 'active' | 'disabled';
  data_used: string;
  last_active: string;
}

export interface Plan {
  id: string;
  name: string;
  price: number;
  features: string[];
}
