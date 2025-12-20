export type Health = {
  ok?: boolean;
  status?: string;
  [k: string]: unknown;
};

export type Job = {
  id: string;
  name?: string;
  status?: string;
  created_at?: string;
  updated_at?: string;
  [k: string]: unknown;
};

export type JobRun = {
  id: string;
  job_id?: string;
  status?: string;
  started_at?: string;
  finished_at?: string;
  [k: string]: unknown;
};

export type Partner = {
  id: string | number;
  name?: string;
  email?: string;
  phone?: string;
  [k: string]: unknown;
};

export type Product = {
  id: string | number;
  name?: string;
  default_code?: string;
  list_price?: number;
  [k: string]: unknown;
};

export type WebhookEvent = {
  id: string | number;
  provider?: string;
  event_type?: string;
  status?: string;
  created_at?: string;
  payload?: unknown;
  [k: string]: unknown;
};
