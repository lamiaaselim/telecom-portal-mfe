export interface Plan {
  id: string;
  name: string;
  price: number;
  features: string[];
  sims_limit: number;
  data_limit: string;
  popular?: boolean;
}
