export const API_BASE = "/api";

export const endpoints = {
  health: `${API_BASE}/health/`,

  system: {
    health: `${API_BASE}/health/`, // reuse the same endpoint unless you add a separate one
  },

  jobs: {
    list: `${API_BASE}/jobs/`,
    runs: (id: string) => `${API_BASE}/jobs/${encodeURIComponent(id)}/runs/`,
  },

  odoo: {
    partners: `${API_BASE}/odoo/partners/`,
    products: `${API_BASE}/odoo/products/`,
    partnerById: (id: string) => `${API_BASE}/odoo/partners/${encodeURIComponent(id)}/`,
    productById: (id: string) => `${API_BASE}/odoo/products/${encodeURIComponent(id)}/`,
  },

  webhooks: {
    odoo: `${API_BASE}/webhooks/odoo/`,
    list: `${API_BASE}/webhooks/`,
    byId: (id: string) => `${API_BASE}/webhooks/${encodeURIComponent(id)}/`,
    retryUnprocessed: `${API_BASE}/webhooks/retry-unprocessed/`,
  },

  sync: {
    partners: `${API_BASE}/sync/partners/`,
    products: `${API_BASE}/sync/products/`,
    reconcile: `${API_BASE}/sync/reconcile/`,
  },
} as const;
